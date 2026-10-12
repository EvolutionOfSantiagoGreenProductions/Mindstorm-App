import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  Sparkles, 
  Shield, 
  Copy, 
  Check, 
  Code2, 
  Network, 
  Cpu, 
  ArrowRight, 
  Layers, 
  RefreshCw,
  Search,
  BookOpen,
  Terminal,
  Share2,
  ExternalLink
} from 'lucide-react';
import BrainstormVisualizer from './BrainstormVisualizer';
import { runMindStormEnrichment } from './enrichment';
import { EnrichedPromptResult, EngineMode } from './types';

interface MindStormIntelligenceEngineProps {
  onNewChatWithPrompt?: (enrichedPrompt: string) => void;
  className?: string;
}

export default function MindStormIntelligenceEngine({
  onNewChatWithPrompt,
  className = ''
}: MindStormIntelligenceEngineProps) {
  const [activeMode, setActiveMode] = useState<EngineMode>('enrichment');
  const [inputPrompt, setInputPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<EnrichedPromptResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [showEmbedCode, setShowEmbedCode] = useState(false);
  const [embedCopied, setEmbedCopied] = useState(false);

  const samplePrompts: Record<EngineMode, string[]> = {
    enrichment: [
      "Explain Shor's quantum algorithm and its impact on modern RSA encryption.",
      "Design a real-time collaborative canvas with WebSockets, optimistic UI updates, and conflict resolution.",
      "Build a high-performance vector database indexing strategy for multimodal LLM search."
    ],
    audit: [
      "Audit this Express TypeScript middleware for memory leaks, slow async loops, and CORS vulnerabilities.",
      "Analyze a distributed microservices event bus for race conditions and data synchronization failures."
    ],
    synthesis: [
      "Synthesize user feedback logs and error trace telemetry into actionable weekly engineering sprints.",
      "Parse multi-threaded database transaction logs to isolate deadlocks and query latency spikes."
    ],
    seo_cluster: [
      "Generate a high-density Knowledge Graph node cluster and LSI keyword strategy for Quantum Computing SaaS.",
      "Create an authoritative technical SEO keyword architecture for AI Code Generation tools."
    ]
  };

  const handleRunEnrichment = async (textToEnrich?: string) => {
    const promptToUse = textToEnrich || inputPrompt;
    if (!promptToUse.trim()) return;

    setIsProcessing(true);
    setResult(null);

    try {
      const res = await runMindStormEnrichment(promptToUse, activeMode);
      setResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.enrichedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const embedSnippet = `// Injected Secondary MindStorm Layer
import { MindStormIntelligenceEngine, runMindStormEnrichment } from './engine';

export default function SecondaryAppModule() {
  return (
    <div className="secondary-app-container">
      <MindStormIntelligenceEngine 
        onNewChatWithPrompt={(enriched) => console.log('Enriched output:', enriched)} 
      />
    </div>
  );
}`;

  const handleCopyEmbed = () => {
    navigator.clipboard.writeText(embedSnippet);
    setEmbedCopied(true);
    setTimeout(() => setEmbedCopied(false), 2000);
  };

  return (
    <div className={`space-y-8 ${className}`}>
      {/* Cordoned Engine Header - Translucent Glass Frame */}
      <div className="relative p-6 sm:p-8 rounded-2xl bg-slate-950/30 backdrop-blur-md border border-cyan-500/30 shadow-[0_0_50px_rgba(0,240,255,0.12)] overflow-hidden">
        {/* Photogenic Mirrored Chrome Highlight Overlays */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
        <div className="absolute inset-0 rounded-2xl border border-white/20 pointer-events-none shadow-[inset_0_0_20px_rgba(255,255,255,0.05)]" />

        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 shadow-[0_0_15px_rgba(0,240,255,0.3)]">
              <Zap className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span className="text-[11px] font-extrabold uppercase tracking-widest">
                MindStorm Intelligence Engine v3.0
              </span>
              <span className="px-1.5 py-0.2 bg-cyan-400 text-slate-950 font-black rounded text-[9px]">
                STANDALONE CORE
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              MindStorm <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-indigo-300 to-violet-500">Intelligence Engine</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed font-medium">
              High-density prompt enrichment, deep architectural auditing, stream data synthesis, and instant SEO Knowledge Graph Node Cluster generation. Cordoned off as an independent secondary intelligence module for rapid extraction or injection into any application stack.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setShowEmbedCode(!showEmbedCode)}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-500/30 text-cyan-300 text-xs font-bold flex items-center gap-2 transition-all shadow-lg hover:shadow-cyan-500/20"
            >
              <Code2 className="w-4 h-4 text-cyan-400" />
              {showEmbedCode ? 'HIDE MODULE EMBED' : 'EXTRACT / INJECT MODULE'}
            </button>
          </div>
        </div>

        {/* Embed / Inject Code Drawer */}
        <AnimatePresence>
          {showEmbedCode && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 pt-6 border-t border-slate-800 space-y-3"
            >
              <div className="flex justify-between items-center text-xs font-mono font-bold text-slate-400">
                <span className="flex items-center gap-2 text-cyan-400">
                  <Terminal className="w-4 h-4" /> REUSABLE MODULE EXPORT SOURCE (`/src/engine/`)
                </span>
                <button
                  onClick={handleCopyEmbed}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded flex items-center gap-1.5 transition-colors"
                >
                  {embedCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {embedCopied ? 'COPIED INJECTION SNIPPET' : 'COPY CODE'}
                </button>
              </div>
              <pre className="p-4 bg-slate-950/40 backdrop-blur-md rounded-xl border border-white/10 text-[11px] font-mono text-cyan-300 overflow-x-auto leading-relaxed">
                {embedSnippet}
              </pre>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mode Selector - Mirrored Metallic Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { id: 'enrichment', label: 'Prompt Enrichment', icon: Sparkles, desc: 'High-Density Blueprint' },
          { id: 'audit', label: 'Code & Arch Audit', icon: Shield, desc: 'Structural Analysis' },
          { id: 'synthesis', label: 'Stream Synthesis', icon: Cpu, desc: 'Raw Data Parsing' },
          { id: 'seo_cluster', label: 'SEO KG Clusters', icon: Network, desc: 'Search Visibility' }
        ].map((tab) => {
          const isActive = activeMode === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveMode(tab.id as EngineMode)}
              className={`p-4 rounded-xl border text-left transition-all relative overflow-hidden group backdrop-blur-md ${
                isActive
                  ? 'bg-cyan-950/35 border-cyan-400 text-white shadow-[0_0_25px_rgba(0,240,255,0.25)]'
                  : 'bg-slate-950/25 border-white/10 text-slate-400 hover:border-slate-700 hover:bg-slate-900/35 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/15 via-indigo-500/15 to-transparent pointer-events-none" />
              )}
              <div className="flex items-center gap-2.5 mb-1.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400 animate-pulse' : 'text-slate-500 group-hover:text-slate-300'}`} />
                <span className="text-xs font-bold uppercase tracking-wider">{tab.label}</span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">{tab.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Main Interactive Interactive Sandbox */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Input Control & Brainstorm Canvas */}
        <div className="lg:col-span-6 space-y-6">
          {/* Brainstorm Animated Visualizer Canvas */}
          <BrainstormVisualizer
            isEnriching={isProcessing}
            densityMultiplier={result?.densityMultiplier || 2.4}
            mode={activeMode}
            className="h-64 sm:h-72"
          />

          {/* Interactive Input Box */}
          <div className="p-5 bg-slate-950/30 backdrop-blur-md rounded-xl border border-white/10 space-y-4 shadow-xl relative">
            <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-white/10 pb-2.5">
              <span className="flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                INPUT PROMPT // MODE: {activeMode.toUpperCase()}
              </span>
              <span className="text-cyan-400 font-mono">DENSITY OPTIMIZED</span>
            </div>

            <textarea
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder={`Enter prompt or topic for ${activeMode.replace('_', ' ')}...`}
              rows={4}
              className="w-full bg-slate-950/40 backdrop-blur-sm border border-white/10 rounded-lg p-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/50 resize-none font-mono leading-relaxed"
            />

            {/* Quick Sample Prompts */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Quick Sample Seeds:</span>
              <div className="flex flex-wrap gap-1.5">
                {samplePrompts[activeMode].map((sample, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setInputPrompt(sample);
                      handleRunEnrichment(sample);
                    }}
                    className="px-2.5 py-1 bg-slate-950/30 hover:bg-slate-900/50 border border-white/10 hover:border-cyan-500/40 rounded-lg text-[10px] text-slate-300 hover:text-cyan-300 transition-all text-left truncate max-w-full backdrop-blur-sm"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Trigger Button */}
            <button
              onClick={() => handleRunEnrichment()}
              disabled={isProcessing || !inputPrompt.trim()}
              className={`w-full py-3.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2.5 transition-all shadow-xl ${
                isProcessing || !inputPrompt.trim()
                  ? 'bg-slate-800 text-slate-600 cursor-not-allowed border border-slate-800'
                  : 'bg-gradient-to-r from-cyan-500 via-indigo-600 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-white border border-cyan-400/50 shadow-[0_0_25px_rgba(0,240,255,0.35)]'
              }`}
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  MINDSTORM NEURAL SYNTHESIS IN PROGRESS...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-cyan-300 fill-cyan-300" />
                  EXECUTE MINDSTORM ENRICHMENT
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Output Results & SEO KG Clusters */}
        <div className="lg:col-span-6 space-y-6">
          {result ? (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 bg-slate-950/35 backdrop-blur-md rounded-xl border border-cyan-500/30 space-y-6 shadow-2xl relative"
            >
              {/* Photogenic Chrome Header */}
              <div className="flex flex-wrap justify-between items-center gap-3 pb-4 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 bg-cyan-500/20 border border-cyan-400/40 rounded-lg flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">MINDSTORM SYNTHESIZED OUTPUT</h3>
                    <p className="text-[10px] text-slate-400 font-mono">LATENCY: {result.latencyMs}ms // DENSITY: {result.densityMultiplier}x</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="px-3 py-1.5 bg-slate-950/40 hover:bg-slate-900/60 border border-white/10 text-xs font-bold text-slate-200 rounded-lg flex items-center gap-1.5 transition-all backdrop-blur-sm"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
                    {copied ? 'COPIED' : 'COPY OUTPUT'}
                  </button>

                  {onNewChatWithPrompt && (
                    <button
                      onClick={() => onNewChatWithPrompt(result.enrichedPrompt)}
                      className="px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold rounded-lg flex items-center gap-1.5 transition-all shadow-md"
                    >
                      SEND TO WORKSPACE
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* High-Density SEO Knowledge Graph Node Cluster Strikes */}
              <div className="p-4 bg-indigo-950/30 backdrop-blur-md rounded-xl border border-indigo-500/30 space-y-3">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-indigo-300">
                  <span className="flex items-center gap-1.5">
                    <Network className="w-3.5 h-3.5 text-indigo-400" />
                    SEO Knowledge Graph Node Clusters
                  </span>
                  <span className="text-emerald-400 font-extrabold">SEO Headstart Strike</span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {result.seoKeywords.map((kw, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 bg-indigo-950/50 border border-indigo-500/30 rounded-md text-[10px] font-mono text-indigo-200 font-bold hover:border-cyan-400 transition-colors"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
              </div>

              {/* Readability Formatted Output Display */}
              <div className="p-4 bg-slate-950/40 backdrop-blur-md rounded-xl border border-white/10 text-xs text-slate-200 space-y-4 max-h-[380px] overflow-y-auto leading-relaxed font-sans">
                <div className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-slate-300">
                  {result.enrichedPrompt}
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="h-full min-h-[360px] p-8 bg-slate-950/30 backdrop-blur-md rounded-xl border border-dashed border-white/15 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <Cpu className="w-6 h-6 animate-pulse" />
              </div>
              <div className="space-y-1 max-w-sm">
                <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">NEURAL SYNTHESIS ENGINE READY</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Enter a raw prompt or select a quick seed above to execute high-density enrichment and instant SEO Knowledge Graph cluster generation.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
