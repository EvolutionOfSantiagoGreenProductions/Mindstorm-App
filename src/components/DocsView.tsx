import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  BookOpen, 
  Code, 
  Terminal, 
  Sparkles, 
  Zap, 
  FileVideo, 
  FileText, 
  Copy, 
  Check, 
  Layers, 
  Cpu, 
  ShieldCheck, 
  ExternalLink 
} from 'lucide-react';

export default function DocsView() {
  const [activeTab, setActiveTab] = useState<'overview' | 'multimodal' | 'variations' | 'api'>('overview');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const tsCode = `import { runMindStormEnrichment } from './engine';

// Raw user prompt to enrich
const rawPrompt = "Design an automated trading algorithm for cryptocurrency volatility";

// Execute MindStorm High-Density Enrichment
const enrichedResult = await runMindStormEnrichment(rawPrompt);

console.log("Conversational Summary:", enrichedResult.conversationalSummary);
console.log("Master Prompt for AI:", enrichedResult.masterPrompt);
console.log("Optimization Target:", enrichedResult.target);
console.log("Complexity Score:", enrichedResult.complexity);`;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto h-full overflow-y-auto space-y-8 pb-20">
      {/* Docs Header Banner - Transparent Glass */}
      <div className="relative p-6 sm:p-8 rounded-3xl bg-slate-950/25 backdrop-blur-md border border-indigo-500/30 shadow-[0_0_40px_rgba(99,102,241,0.15)] overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-500/10 border border-cyan-400/30 rounded-full text-cyan-300 text-[10px] font-black uppercase tracking-widest">
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
              MindStorm Documentation & Specification Core
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Neural <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-amber-300 to-indigo-400">Documentation</span> & API Standard
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl font-medium leading-relaxed">
              Learn how to leverage MindStorm's high-density prompt enrichment, multimodal video parsing (.mp4), PDF text analysis, and 1-click prompt variations.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['overview', 'multimodal', 'variations', 'api'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all border ${
                  activeTab === tab 
                    ? 'bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 border-cyan-300 shadow-[0_0_15px_rgba(0,240,255,0.4)]'
                    : 'bg-slate-950/30 border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Areas - Transparent Glass */}
      {activeTab === 'overview' && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-slate-950/25 backdrop-blur-md border border-white/10 hover:border-cyan-500/40 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-base font-black tracking-tight text-white uppercase">Conversational Synthesis</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Converts raw instructions into warm, relatable conversational summaries backed by structured AI master prompts.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-950/25 backdrop-blur-md border border-white/10 hover:border-amber-500/40 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold">
                <FileVideo className="w-5 h-5" />
              </div>
              <h3 className="text-base font-black tracking-tight text-white uppercase">Multimodal Video & PDF</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Upload `.mp4` video files or PDF/text documents directly into the chat flow for instant multimodal frame analysis and prompt enrichment.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-950/25 backdrop-blur-md border border-white/10 hover:border-purple-500/40 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400 font-bold">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-black tracking-tight text-white uppercase">Rapid 1-Click Variations</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Instantly morph enriched prompts into Technical, Creative, Concise, Executive, or SEO Extreme styles with a single click.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'multimodal' && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="p-6 rounded-2xl bg-slate-950/25 backdrop-blur-md border border-cyan-500/30 space-y-6">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <FileVideo className="w-6 h-6 text-cyan-400" />
            <div>
              <h2 className="text-lg font-black text-white uppercase">Multimodal Video (.mp4) & PDF Analysis Pipeline</h2>
              <p className="text-xs text-slate-400">Direct Gemini-3-Flash multimodal inline data extraction architecture</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 text-xs text-slate-300 font-mono">
            <div className="p-4 rounded-xl bg-slate-950/30 backdrop-blur-md border border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-cyan-400 font-bold">
                <FileVideo className="w-4 h-4" /> 1. Video Analysis (.mp4)
              </div>
              <p className="text-slate-400 leading-relaxed">
                When an `.mp4` video is selected, MindStorm converts the stream to base64 inline data and passes it to Gemini 3 Flash. It extracts visual composition, frame rates, lighting aesthetics, and movement dynamics to create a video-to-prompt blueprint.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/30 backdrop-blur-md border border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-amber-400 font-bold">
                <FileText className="w-4 h-4" /> 2. PDF & Document Analysis
              </div>
              <p className="text-slate-400 leading-relaxed">
                PDFs, markdown, text, CSV, and code files are parsed inline. MindStorm extracts key domain models, structural rules, and system constraints to output a high-density enriched prompt.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'variations' && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="p-6 rounded-2xl bg-slate-950/25 backdrop-blur-md border border-purple-500/30 space-y-6">
          <h2 className="text-lg font-black text-white uppercase flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" /> Rapid Enriched Prompt Variations Guide
          </h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs font-mono">
            <div className="p-3 bg-slate-950/30 backdrop-blur-md border border-cyan-500/20 rounded-xl space-y-1">
              <span className="text-cyan-400 font-bold">⚡ TECHNICAL</span>
              <p className="text-slate-400 text-[11px]">Strict focus on architecture, type safety, API parameters, and code accuracy.</p>
            </div>
            <div className="p-3 bg-slate-950/30 backdrop-blur-md border border-pink-500/20 rounded-xl space-y-1">
              <span className="text-pink-400 font-bold">🎨 CREATIVE</span>
              <p className="text-slate-400 text-[11px]">Expansive visual imagery, innovative conceptual framing, and narrative flair.</p>
            </div>
            <div className="p-3 bg-slate-950/30 backdrop-blur-md border border-amber-500/20 rounded-xl space-y-1">
              <span className="text-amber-400 font-bold">⚡ CONCISE</span>
              <p className="text-slate-400 text-[11px]">Zero fluff, single-paragraph razor sharp master directive.</p>
            </div>
            <div className="p-3 bg-slate-950/30 backdrop-blur-md border border-purple-500/20 rounded-xl space-y-1">
              <span className="text-purple-400 font-bold">👔 EXECUTIVE</span>
              <p className="text-slate-400 text-[11px]">Strategic 1-pager focusing on ROI, business logic, and milestone deliverables.</p>
            </div>
            <div className="p-3 bg-slate-950/30 backdrop-blur-md border border-green-500/20 rounded-xl space-y-1">
              <span className="text-green-400 font-bold">🌐 SEO EXTREME</span>
              <p className="text-slate-400 text-[11px]">Maximum LSI entity density, Knowledge Graph indexing, and search intent alignment.</p>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'api' && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="p-6 rounded-2xl bg-slate-950/25 backdrop-blur-md border border-white/10 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-black text-white uppercase flex items-center gap-2">
              <Terminal className="w-5 h-5 text-cyan-400" /> TypeScript Module Integration
            </h2>
            <button
              onClick={() => handleCopyCode(tsCode, 'ts')}
              className="px-3 py-1.5 bg-slate-900/80 hover:bg-cyan-500 text-slate-300 hover:text-slate-950 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all border border-white/10"
            >
              {copiedCode === 'ts' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedCode === 'ts' ? 'COPIED' : 'COPY API CODE'}
            </button>
          </div>
          <pre className="p-4 rounded-xl bg-slate-950/40 backdrop-blur-md text-cyan-300 font-mono text-xs overflow-x-auto border border-white/10">
            {tsCode}
          </pre>
        </motion.div>
      )}
    </div>
  );
}
