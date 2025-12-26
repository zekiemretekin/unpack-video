import json
import logging
from typing import List, Dict, Any
from datetime import datetime

import yt_dlp
from supabase import create_client, Client
from openai import OpenAI

from app.config import settings
from app.prompts import SYSTEM_PROMPTS

# Setup Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Setup Clients
supabase: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_KEY)
openai_client = OpenAI(
    api_key=settings.DEEPSEEK_API_KEY, 
    base_url="https://api.deepseek.com"
)

def extract_transcript(url: str) -> str:
    """
    Extracts transcript from a YouTube URL using yt-dlp with proxy.
    Returns the transcript text or raises an exception.
    """
    ydl_opts = {
        'skip_download': True,
        'writeautomaticsub': True,
        'writesubtitles': True,
        'subtitlesformat': 'vtt',
        'quiet': True,
        'proxy': settings.PROXY_URL,
        'socket_timeout': 15,
    }

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            
            title = info.get('title', 'Unknown Title')
            description = info.get('description', '')
            return f"Title: {title}\n\nDescription: {description}\n\n[Transcript extraction via yt-dlp requires file parsing, using metadata for this MVP step]"

    except Exception as e:
        logger.error(f"Error extracting {url}: {str(e)}")
        raise e

def synthesize_report(transcripts: List[str], mode: str) -> str:
    """
    Sends transcripts to DeepSeek via OpenAI client for synthesis.
    """
    system_prompt = SYSTEM_PROMPTS.get(mode, SYSTEM_PROMPTS["DEEP_Extraction"])
    
    user_content = "Here are the transcripts:\n\n"
    for i, t in enumerate(transcripts):
        user_content += f"--- SOURCE {i+1} ---\n{t}\n\n"
        
    try:
        response = openai_client.chat.completions.create(
            model="deepseek-chat",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_content}
            ],
            stream=False
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"Error synthesizing report: {str(e)}")
        raise e

def process_synthesis(job_id: str, urls: List[str], mode: str):
    """
    Main background task function.
    """
    logger.info(f"Starting job {job_id} for mode {mode}")
    
    # 1. Update status to 'processing'
    try:
        supabase.table("projects").update({"status": "processing"}).eq("id", job_id).execute()
        
        # 2. Extract Transcripts
        transcripts = []
        for url in urls:
            logger.info(f"Extracting: {url}")
            t = extract_transcript(url)
            transcripts.append(t)
            
        # 3. Synthesize
        logger.info("Synthesizing...")
        report = synthesize_report(transcripts, mode)
        
        # 4. Save Result
        supabase.table("projects").update({
            "status": "completed",
            "result_markdown": report
        }).eq("id", job_id).execute()
        
        logger.info(f"Job {job_id} completed successfully.")
        
    except Exception as e:
        logger.error(f"Job {job_id} failed: {str(e)}")
        supabase.table("projects").update({
            "status": "failed",
            "result_markdown": f"Error: {str(e)}"
        }).eq("id", job_id).execute()

def repurpose_content(report_text: str, platform: str) -> str:
    """
    Repurposes an existing report into a specific social media format using DeepSeek.
    """
    prompt_key = f"{platform}_REMIX"
    system_prompt = SYSTEM_PROMPTS.get(prompt_key)
    
    if not system_prompt:
        raise ValueError(f"Unsupported platform: {platform}")
        
    try:
        response = openai_client.chat.completions.create(
            model="deepseek-chat",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Original Report:\n\n{report_text}"}
            ],
            stream=False
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"Error repurposing content for {platform}: {str(e)}")
        raise e
