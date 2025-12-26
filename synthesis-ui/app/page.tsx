"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import {
    Sparkles,
    ArrowRight,
    Search,
    Compass,
    Scale,
    Users,
    Link as LinkIcon,
    Loader2,
    Copy,
    Check,
    Video,
    FileText,
    Linkedin,
    Twitter,
    Mail
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// --- UTILS ---
function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

// --- TYPES ---
type SynthesisMode = "DEEP_DIVE" | "HOW_TO" | "DECISION_BRIEF" | "ROUNDTABLE";

// --- MOCK DATA ---
const MOCK_REPORT = `
# The State of Generative AI: 2024 Analysis

## Executive Summary
The consensus across sources is that **Agentic Workflows** are replacing simple RAG pipelines as the dominant architecture.

### Key Insights
1. **Vertical Integration**: Models are becoming specialized tools (coding, writing) rather than generalists.
2. **Context Windows**: While 1M+ context is available, latency remains the bottleneck for real-time synthesis.
3. **Reasoning Capabilities**: Chain-of-Thought (CoT) is now a commodity, but "System 2" verify steps are the differentiator.

## Technical Implications
> "The future is not just generate; it is verify." - Source 2

When building LLM applications, move from *probabilistic* one-shot generation to *deterministic* multi-step verification loops.

## Action Plan
- [ ] Audit current RAG pipelines for "lost in the middle" phenomena.
- [ ] Experiment with "Reflection" agents that critique their own output.
- [ ] Evaluate small, specialized models (e.g., DeepSeek-Coder) for cost efficiency.
`;

const MOCK_REPURPOSED = {
    LINKEDIN: `🚀 The Agentic Shift is Here.\n\nRAG is dead. Long live Agents.\n\nI just analyzed 3 hours of expert breakdown on the state of GenAI. The verdict? Vertical Integration is the new moat.\n\nThree takeaways:\n1️⃣ Specialized tools > Generalists.\n2️⃣ Latency is the new bottleneck.\n3️⃣ "System 2" verification is key.\n\nDon't just generate. Verify.\n\n#AI #TechTrends #Agents`,
    X_THREAD: `1/6 The State of AI in 2024? It's all about AGENTS.\n\nI synthesized the top voices in the field. Here is what you need to know 🧵\n\n2/6 Vertical Integration.\nGone are the days of one model doing it all. We are seeing a split into coding specialists vs writing specialists.\n\n3/6 The Latency Bottleneck.\n1M context windows are cool, but if it takes 30s to answer, users leave. Speed is still king.\n\n4/6 "Verify, Don't Just Generate."\nThe biggest alpha right now is implementing reflection loops. Make the AI critique its own code.\n\n5/6 Action Plan:\n- Audit your RAG.\n- Test Reflection Agents.\n- Use small models for speed.\n\n6/6 Want the full breakdown?\n\nCheck out the full report here: [LINK]`,
    NEWSLETTER: `Subject: What I learned analyzing 3 hours of AI trends\n\nHey everyone,\n\nI've been going deep into the latest research on Agentic Workflows. It feels like we are at an inflection point.\n\nThe simple RAG pipelines we built in 2023 are starting to look archaic. The new meta is "System 2" thinking—forcing the model to pause and verify before responding.\n\nI found a quote that sums it up perfectly:\n"The future is not just generate; it is verify."\n\nBest,\n[Name]`
};

// --- COMPONENTS ---

const UrlInput = ({
    index,
    value,
    onChange,
    isActive
}: {
    index: number;
    value: string;
    onChange: (val: string) => void;
    isActive: boolean
}) => {
    const [status, setStatus] = useState<"idle" | "validating" | "valid">("idle");

    useEffect(() => {
        if (!value) {
            setStatus("idle");
            return;
        }
        setStatus("validating");
        const timer = setTimeout(() => setStatus("valid"), 600);
        return () => clearTimeout(timer);
    }, [value]);

    return (
        <div className={cn(
            "flex items-center gap-3 p-3 bg-slate-950 border border-slate-800 rounded-lg transition-all",
            isActive ? "opacity-100 ring-1 ring-slate-800" : "opacity-40 pointer-events-none"
        )}>
            <span className="font-mono text-xs text-slate-500 w-6 text-right">
                {index < 9 ? `0${index + 1}` : index + 1}
            </span>

            <div className="flex-1 relative">
                <input
                    type="text"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="Paste URL..."
                    className="w-full bg-transparent border-none text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none font-mono"
                />
            </div>

            <div className="w-24 flex justify-end">
                {status === "validating" && (
                    <span className="text-xs text-amber-500 animate-pulse font-mono">Validating...</span>
                )}
                {status === "valid" && (
                    <div className="flex items-center gap-2 px-2 py-0.5 bg-slate-900 border border-slate-700 rounded text-[10px] text-slate-400 font-mono">
                        <Video size={10} />
                        <span>12m 30s</span>
                    </div>
                )}
            </div>
        </div>
    );
};

const MethodCard = ({
    title,
    subtext,
    icon: Icon,
    isSelected,
    onClick
}: {
    title: string;
    subtext: string;
    icon: any;
    isSelected?: boolean;
    onClick: () => void;
}) => {
    return (
        <button
            onClick={onClick}
            className={cn(
                "flex flex-col gap-2 p-4 rounded-lg border text-left transition-all hover:bg-slate-900/50",
                isSelected
                    ? "bg-amber-950/10 border-amber-500/50 ring-1 ring-amber-500/20"
                    : "bg-slate-950 border-slate-800 text-slate-400"
            )}
        >
            <div className={cn(
                "p-2 rounded w-fit",
                isSelected ? "text-amber-500 bg-amber-500/10" : "text-slate-500 bg-slate-900"
            )}>
                <Icon size={18} />
            </div>
            <div>
                <div className={cn("font-medium text-sm mb-1", isSelected ? "text-slate-100" : "text-slate-300")}>
                    {title}
                </div>
                <div className="text-xs text-slate-500 leading-relaxed font-mono">
                    {subtext}
                </div>
            </div>
        </button>
    );
};

// --- MAIN PAGE ---

export default function SynthesisPage() {
    const [urls, setUrls] = useState(["", "", ""]);
    const [step, setStep] = useState<"INPUT" | "RESULT">("INPUT");
    const [activeTab, setActiveTab] = useState<"REPORT" | "REPURPOSE">("REPORT"); // Mobile/Tablet specific logic maybe, or just logical
    const [mode, setMode] = useState<SynthesisMode>("DEEP_DIVE");
    const [isSynthesizing, setIsSynthesizing] = useState(false);

    // Repurposing States
    const [repurposePlatform, setRepurposePlatform] = useState<"LINKEDIN" | "X_THREAD" | "NEWSLETTER" | null>(null);
    const [isRepurposing, setIsRepurposing] = useState(false);

    const handleRun = () => {
        setIsSynthesizing(true);
        setTimeout(() => {
            setIsSynthesizing(false);
            setStep("RESULT");
        }, 2500);
    };

    const handleRepurpose = (platform: "LINKEDIN" | "X_THREAD" | "NEWSLETTER") => {
        setIsRepurposing(true);
        setRepurposePlatform(platform);
        setTimeout(() => {
            setIsRepurposing(false);
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-amber-500/30">

            {/* Navbar */}
            <nav className="h-14 border-b border-slate-800 flex items-center px-6 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
                <div className="flex items-center gap-2 text-slate-100 font-semibold tracking-tight">
                    <div className="w-6 h-6 bg-amber-500 rounded-sm flex items-center justify-center text-slate-950">
                        <Sparkles size={14} />
                    </div>
                    <span>Unpack.video</span>
                </div>
                <div className="ml-auto flex items-center gap-4 text-xs font-mono text-slate-500">
                    <span>v2.0 (Beta)</span>
                    <div className="w-8 h-8 rounded-full bg-slate-800" />
                </div>
            </nav>

            <main className="max-w-7xl mx-auto p-6">

                {step === "INPUT" && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-2xl mx-auto mt-12 space-y-12"
                    >
                        <div className="space-y-4">
                            <h1 className="text-3xl font-semibold text-white tracking-tight">Workbench</h1>
                            <p className="text-slate-400 text-sm">Ingest videos, extract intelligence, and repurpose for social.</p>
                        </div>

                        {/* Source List */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between text-xs font-mono text-slate-500 uppercase tracking-wider mb-2">
                                <span>Sources (Max 3)</span>
                                <span>YT-DLP Ready</span>
                            </div>
                            {urls.map((u, i) => (
                                <UrlInput
                                    key={i}
                                    index={i}
                                    value={u}
                                    onChange={(val) => {
                                        const next = [...urls];
                                        next[i] = val;
                                        setUrls(next);
                                    }}
                                    isActive={i === 0 || urls[i - 1].length > 5}
                                />
                            ))}
                        </div>

                        {/* Methodology */}
                        <div className="space-y-4">
                            <div className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-2">
                                Methodology
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <MethodCard
                                    title="The Deep Dive"
                                    subtext="Investigate the truth. Consensus & hidden facts."
                                    icon={Search}
                                    isSelected={mode === "DEEP_DIVE"}
                                    onClick={() => setMode("DEEP_DIVE")}
                                />
                                <MethodCard
                                    title="The How-To Guide"
                                    subtext="Extract step-by-step SOPs."
                                    icon={Compass}
                                    isSelected={mode === "HOW_TO"}
                                    onClick={() => setMode("HOW_TO")}
                                />
                                <MethodCard
                                    title="The Decision Brief"
                                    subtext="Bull vs Bear. SWOT Analysis."
                                    icon={Scale}
                                    isSelected={mode === "DECISION_BRIEF"}
                                    onClick={() => setMode("DECISION_BRIEF")}
                                />
                                <MethodCard
                                    title="The Roundtable"
                                    subtext="Simulate a debate between speakers."
                                    icon={Users}
                                    isSelected={mode === "ROUNDTABLE"}
                                    onClick={() => setMode("ROUNDTABLE")}
                                />
                            </div>
                        </div>

                        <div className="pt-8 border-t border-slate-900">
                            <button
                                onClick={handleRun}
                                disabled={isSynthesizing || urls[0].length < 5}
                                className="w-full h-12 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isSynthesizing ? <Loader2 className="animate-spin" size={18} /> : "Start Synthesis"}
                            </button>
                        </div>
                    </motion.div>
                )}

                {step === "RESULT" && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-140px)]"
                    >
                        {/* LEFT PANEL: REPORT (70%) */}
                        <div className="lg:col-span-8 flex flex-col h-full bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
                            <div className="h-12 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between px-4">
                                <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                                    <FileText size={14} />
                                    <span>report_v1.md</span>
                                </div>
                                <button className="p-2 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors">
                                    <Copy size={14} />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-8 prose prose-invert prose-slate max-w-none prose-headings:font-semibold prose-h1:text-2xl prose-h2:text-xl prose-p:text-slate-300 prose-blockquote:border-amber-500 prose-blockquote:bg-amber-500/5 prose-blockquote:p-4 prose-blockquote:not-italic prose-li:text-slate-300">
                                <ReactMarkdown>{MOCK_REPORT}</ReactMarkdown>
                            </div>
                        </div>

                        {/* RIGHT DOCK: REPURPOSING (30%) */}
                        <div className="lg:col-span-4 flex flex-col gap-6">

                            <div className="bg-slate-950 border border-slate-800 rounded-xl p-6">
                                <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
                                    <Sparkles size={14} className="text-amber-500" />
                                    Repurposing Station
                                </h3>

                                <div className="space-y-3">
                                    <button
                                        onClick={() => handleRepurpose("LINKEDIN")}
                                        className={cn(
                                            "w-full flex items-center gap-3 p-3 rounded-lg border text-sm transition-all",
                                            repurposePlatform === "LINKEDIN"
                                                ? "bg-blue-950/20 border-blue-500/50 text-blue-200"
                                                : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-800"
                                        )}
                                    >
                                        <Linkedin size={16} />
                                        <span>Convert to LinkedIn</span>
                                    </button>

                                    <button
                                        onClick={() => handleRepurpose("X_THREAD")}
                                        className={cn(
                                            "w-full flex items-center gap-3 p-3 rounded-lg border text-sm transition-all",
                                            repurposePlatform === "X_THREAD"
                                                ? "bg-slate-800 border-slate-500 text-white"
                                                : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-800"
                                        )}
                                    >
                                        <Twitter size={16} />
                                        <span>Convert to X Thread</span>
                                    </button>

                                    <button
                                        onClick={() => handleRepurpose("NEWSLETTER")}
                                        className={cn(
                                            "w-full flex items-center gap-3 p-3 rounded-lg border text-sm transition-all",
                                            repurposePlatform === "NEWSLETTER"
                                                ? "bg-orange-950/20 border-orange-500/50 text-orange-200"
                                                : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-800"
                                        )}
                                    >
                                        <Mail size={16} />
                                        <span>Convert to Newsletter</span>
                                    </button>
                                </div>
                            </div>

                            {/* GENERATED CONTENT OUTPUT */}
                            <AnimatePresence>
                                {repurposePlatform && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="flex-1 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex flex-col shadow-2xl"
                                    >
                                        <div className="h-10 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between px-3">
                                            <span className="text-xs font-mono text-amber-500 uppercase tracking-wider">
                                                {isRepurposing ? "Generating..." : "Output_v1.txt"}
                                            </span>
                                            {!isRepurposing && (
                                                <button className="text-xs text-slate-400 hover:text-white flex items-center gap-1">
                                                    <Copy size={12} /> Copy
                                                </button>
                                            )}
                                        </div>
                                        <div className="flex-1 p-4 overflow-y-auto">
                                            {isRepurposing ? (
                                                <div className="flex items-center justify-center h-full text-slate-500 gap-2 text-sm">
                                                    <Loader2 size={16} className="animate-spin text-amber-500" />
                                                    Translating to {repurposePlatform}...
                                                </div>
                                            ) : (
                                                <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap leading-relaxed">
                                                    {MOCK_REPURPOSED[repurposePlatform]}
                                                </pre>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                        </div>
                    </motion.div>
                )}
            </main>
        </div>
    );
}
