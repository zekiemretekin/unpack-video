from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from redis import Redis
from rq import Queue
from supabase import create_client, Client
import json

from app.config import settings
from app.tasks import process_synthesis

app = FastAPI(title="Synthesis Engine API")

# Setup Clients
redis_conn = Redis.from_url(settings.REDIS_URL)
queue = Queue('default', connection=redis_conn)
supabase: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_KEY)

class SubmitRequest(BaseModel):
    urls: List[str]
    mode: Optional[str] = "DEEP_EXTRACTION"

class RepurposeRequest(BaseModel):
    job_id: str
    platform: str # LINKEDIN, X_THREAD, NEWSLETTER

@app.post("/submit")
async def submit_job(request: SubmitRequest):
    # 1. Create entry in Supabase
    try:
        response = supabase.table("projects").insert({
            "status": "pending",
            "inputs": {"urls": request.urls, "mode": request.mode},
            "result_markdown": None
        }).execute()
        
        # Get the ID of the new row
        if not response.data:
             raise HTTPException(status_code=500, detail="Failed to create project in database")
        
        job_id = response.data[0]['id']
        
        # 2. Enqueue Job
        queue.enqueue(
            process_synthesis,
            job_id=job_id,
            urls=request.urls,
            mode=request.mode,
            job_timeout='1h' # Long timeout for video processing
        )
        
        return {"job_id": job_id, "status": "queued"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/repurpose")
async def repurpose_project(request: RepurposeRequest):
    from app.tasks import repurpose_content # Import here to avoid circulars if any, though not expected
    
    try:
        # 1. Fetch Project
        response = supabase.table("projects").select("*").eq("id", request.job_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="Job not found")
        
        project = response.data[0]
        
        # Check if completed
        if project['status'] != 'completed' or not project.get('result_markdown'):
            raise HTTPException(status_code=400, detail="Job not completed or missing result")
            
        # 2. Check cache (optional but recommended in prompt to "not re-generate")
        # In this MVP, we will regen if requested or user can check client side. 
        # But Prompt says: "This will store the generated social content to avoid re-generating it every time."
        repurposed_assets = project.get('repurposed_assets') or {}
        platform_key = request.platform.lower()
        
        if platform_key in repurposed_assets:
             return {"job_id": request.job_id, "platform": request.platform, "content": repurposed_assets[platform_key], "cached": True}

        # 3. Generate
        new_content = repurpose_content(project['result_markdown'], request.platform)
        
        # 4. Update DB
        repurposed_assets[platform_key] = new_content
        supabase.table("projects").update({
            "repurposed_assets": repurposed_assets
        }).eq("id", request.job_id).execute()
        
        return {"job_id": request.job_id, "platform": request.platform, "content": new_content, "cached": False}
        
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/status/{job_id}")
async def get_status(job_id: str):
    try:
        response = supabase.table("projects").select("*").eq("id", job_id).execute()
        
        if not response.data:
            raise HTTPException(status_code=404, detail="Job not found")
            
        project = response.data[0]
        
        return {
            "job_id": project['id'],
            "status": project['status'],
            "result_markdown": project['result_markdown'],
            "created_at": project['created_at']
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
async def root():
    return {"message": "Synthesis Engine API is running"}
