import React, { useState, useEffect } from 'react';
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
  RefreshCw,
  Terminal,
  Mic,
  MicOff,
  FileText,
  Sliders,
  Wand2,
  Share2,
  Radio,
  Monitor
} from 'lucide-react';
import BrainstormVisualizer from './BrainstormVisualizer';
import { runMindStormEnrichment, extractMasterPrompt, cleanVoiceRambling, runMindStormPromptVariations } from './enrichment';
import { EnrichedPromptResult, EngineMode } from './types';
import { useVoice } from '../hooks/useVoice';
import OBSAudioMixer from '../components/OBSAudioMixer';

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
  const [copiedMaster, setCopiedMaster] = useState(false);
  const [copiedBlueprint, setCopiedBlueprint] = useState(false);
  const [showEmbedCode, setShowEmbedCode] = useState(false);
  const [embedCopied, setEmbedCopied] = useState(false);
  const [showOBSMixer, setShowOBSMixer] = useState(false);
  const [outputTab, setOutputTab] = useState<'master' | 'blueprint' | 'seo' | 'variations'>('master');
  
  // Style variations state
  const [activeVariation, setActiveVariation] = useState<string | null>(null);
  const [isGeneratingVariation, setIsGeneratingVariation] = useState(false);
  const [variationContent, setVariationContent] = useState<string | null>(null);

  // WhisperFlow Voice integration
  const { isListening, transcript, startListening, stopListening, setTranscript } = useVoice();

  // Sync voice transcript to input prompt
  useEffect(() => {
    if (transcript) {
      setInputPrompt(transcript);
    }
  }, [transcript]);

  const samplePrompts: Record<EngineMode, string[]> = {
    enrichment: [
      "Write a high-converting landing page for a B2B SaaS startup with pricing tiers, customer testimonials, and interactive ROI calculator.",
      "Explain Shor's quantum algorithm and its impact on modern RSA encryption.",
      "Design a real-time collaborative canvas with WebSockets, optimistic UI updates, and conflict resolution.",
      "um so basically build an app that takes customer receipts, extracts the tax with OCR, and saves to CSV."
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

    if (isListening) {
      stopListening();
    }

    setIsProcessing(true);
    setResult(null);
    setVariationContent(null);
    setActiveVariation(null);

    try {
      const res = await runMindStormEnrichment(promptToUse, activeMode);
      setResult(res);
      setOutputTab('master'); // Default directly to the Optimized Master Prompt!
    } catch {
      // Graceful error state handled inside runMindStormEnrichment fallback
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCleanSpeech = () => {
    if (!inputPrompt.trim()) return;
    const cleaned = cleanVoiceRambling(inputPrompt);
    setInputPrompt(cleaned);
  };

  const handleCopyMasterPrompt = () => {
    if (!result) return;
    const master = result.masterPrompt || extractMasterPrompt(result.enrichedPrompt);
    navigator.clipboard.writeText(master);
    setCopiedMaster(true);
    setTimeout(() => setCopiedMaster(false), 2000);
  };

  const handleCopyBlueprint = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.enrichedPrompt);
    setCopiedBlueprint(true);
    setTimeout(() => setCopiedBlueprint(false), 2000);
  };

  const handleSelectVariation = async (style: 'technical' | 'creative' | 'concise' | 'executive' | 'seo_extreme') => {
    if (!result) return;
    setIsGeneratingVariation(true);
    setActiveVariation(style);
    try {
      const base = result.masterPrompt || result.enrichedPrompt;
      const variation = await runMindStormPromptVariations(base, style);
      setVariationContent(variation);
    } catch {
      // Fallback
    } finally {
      setIsGeneratingVariation(false);
    }
  };

  const embedSnippet = `// Injected Secondary MindStorm / WhisperFlow Layer
import { MindStormIntelligenceEngine, runMindStormEnrichment } from './engine';

export default function SecondaryAppModule() {
  return (
    <div className="secondary-app-container">
      <MindStormIntelligenceEngine 
        onNewChatWithPrompt={(enriched) => console.log('Enriched master output:', enriched)} 
      />
    </div>
  );
}`;

  const handleCopyEmbed = () => {
    navigator.clipboard.writeText(embedSnippet);
    setEmbedCopied(true);
    setTimeout(() => setEmbedCopied(false), 2000);
  };

  const currentMasterPrompt = result ? (result.masterPrompt || extractMasterPrompt(result.enrichedPrompt)) : '';
  const wordCount = currentMasterPrompt ? currentMasterPrompt.trim().split(/\s+/).length : 0;
  const tokenEstimate = Math.round(wordCount * 1.35);

  return (
    <div className={`space-y-8 ${className}`}>
      {/* Engine Header - Translucent Glass Frame */}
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
                MindStorm Intelligence Engine v3.5
              </span>
              <span className="px-1.5 py-0.2 bg-gradient-to-r from-cyan-400 to-indigo-400 text-slate-950 font-black rounded text-[9px]">
                WHISPERFLOW ON STEROIDS
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              MindStorm <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-indigo-300 to-violet-500">Master Prompt Optimizer</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed font-medium">
              Transform raw rambling thoughts, messy voice dictation, or brief instructions into high-octane, production-grade AI Master Prompts and Knowledge Graph clusters designed for frontier LLMs.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setShowOBSMixer(!showOBSMixer)}
              className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all shadow-lg ${
                showOBSMixer
                  ? 'bg-gradient-to-r from-cyan-500/30 to-indigo-500/30 border-cyan-400 text-cyan-200 shadow-cyan-500/25 ring-1 ring-cyan-400/50'
                  : 'bg-slate-900 hover:bg-slate-800 border-cyan-500/30 text-cyan-300 hover:shadow-cyan-500/20'
              }`}
            >
              <Radio className={`w-4 h-4 ${showOBSMixer ? 'text-cyan-400 animate-pulse' : 'text-cyan-400'}`} />
              {showOBSMixer ? 'HIDE OBS MIXER' : 'OBS DESKTOP AUDIO'}
            </button>

            <button
              onClick={() => setShowEmbedCode(!showEmbedCode)}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-cyan-300 text-xs font-bold flex items-center gap-2 transition-all shadow-lg hover:shadow-cyan-500/20"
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
          { id: 'enrichment', label: 'Master Prompt Optimizer', icon: Sparkles, desc: 'WhisperFlow on Steroids' },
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

      {/* Main Interactive Sandbox */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Input Control & Brainstorm Canvas */}
        <div className="lg:col-span-6 space-y-6">
          {/* Brainstorm Animated Visualizer Canvas */}
          <BrainstormVisualizer
            isEnriching={isProcessing}
            densityMultiplier={result?.densityMultiplier || 2.4}
            mode={activeMode}
            className="h-60 sm:h-64"
          />

          {/* OBS Desktop Audio Mixer Drawer */}
          <AnimatePresence>
            {showOBSMixer && (
              <motion.div
                initial={{ opacity: 0, height: 0, scale: 0.98 }}
                animate={{ opacity: 1, height: 'auto', scale: 1 }}
                exit={{ opacity: 0, height: 0, scale: 0.98 }}
                className="overflow-hidden"
              >
                <OBSAudioMixer
                  onTranscribeInsert={(text) => {
                    setInputPrompt(text);
                  }}
                  onEnrichAudioClip={(speechText) => {
                    setInputPrompt(speechText);
                    handleRunEnrichment(speechText);
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Interactive Input Box with WhisperFlow Voice Dictation */}
          <div className="p-5 bg-slate-950/30 backdrop-blur-md rounded-xl border border-white/10 space-y-4 shadow-xl relative">
            <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-white/10 pb-2.5">
              <span className="flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                INPUT PROMPT // MODE: {activeMode.toUpperCase()}
              </span>
              <div className="flex items-center gap-2">
                {isListening && (
                  <span className="inline-flex items-center gap-1 text-red-400 font-mono animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    REC LIVE VOICE
                  </span>
                )}
                {showOBSMixer && (
                  <span className="inline-flex items-center gap-1 text-cyan-400 font-mono animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    OBS CAPTURE
                  </span>
                )}
                <span className="text-cyan-400 font-mono">DENSITY OPTIMIZED</span>
              </div>
            </div>

            {/* Input Textarea Container */}
            <div className="relative">
              <textarea
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                placeholder={isListening ? "Listening to your voice... Speak your raw thoughts, ideas, or requirements..." : `Enter prompt, dictate thoughts, or paste topic for ${activeMode.replace('_', ' ')}...`}
                rows={4}
                className={`w-full bg-slate-950/40 backdrop-blur-sm border rounded-lg p-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none resize-none font-mono leading-relaxed transition-all ${
                  isListening 
                    ? 'border-red-500/50 ring-1 ring-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.2)]' 
                    : 'border-white/10 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/50'
                }`}
              />

              {/* In-Box Voice, OBS & Cleanup Controls */}
              <div className="absolute right-2.5 bottom-3 flex items-center gap-1.5">
                {inputPrompt.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={handleCleanSpeech}
                    title="Clean conversational rambling & speech filler tokens"
                    className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-amber-300 border border-white/10 text-[10px] font-mono flex items-center gap-1 transition-all"
                  >
                    <Wand2 className="w-3 h-3 text-amber-400" />
                    <span className="text-[9px] uppercase font-bold hidden sm:inline">Clean Voice</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowOBSMixer(!showOBSMixer)}
                  title="OBS Desktop Audio & Mic Capture"
                  className={`p-2 rounded-lg transition-all flex items-center gap-1.5 shadow-md ${
                    showOBSMixer 
                      ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-400/60 shadow-[0_0_10px_rgba(0,240,255,0.25)]' 
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-400 border border-white/10'
                  }`}
                >
                  <Radio className={`w-3.5 h-3.5 ${showOBSMixer ? 'animate-pulse text-cyan-400' : ''}`} />
                  <span className="text-[9px] font-bold uppercase tracking-wider hidden sm:inline">
                    OBS AUDIO
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (isListening) {
                      stopListening();
                    } else {
                      setTranscript('');
                      startListening();
                    }
                  }}
                  title={isListening ? "Stop Voice Dictation" : "Start WhisperFlow Voice Dictation"}
                  className={`p-2 rounded-lg transition-all flex items-center gap-1.5 shadow-md ${
                    isListening 
                      ? 'bg-red-500 text-white animate-pulse' 
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-400 border border-white/10'
                  }`}
                >
                  {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  <span className="text-[9px] font-bold uppercase tracking-wider">
                    {isListening ? 'STOP' : 'VOICE'}
                  </span>
                </button>
              </div>
            </div>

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
                  OPTIMIZE MASTER PROMPT (WHISPERFLOW ON STEROIDS)
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Output Results with Dedicated Master Prompt Tab */}
        <div className="lg:col-span-6 space-y-6">
          {result ? (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 bg-slate-950/35 backdrop-blur-md rounded-xl border border-cyan-500/30 space-y-5 shadow-2xl relative"
            >
              {/* Output Header with Stats */}
              <div className="flex flex-wrap justify-between items-center gap-3 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 bg-cyan-500/20 border border-cyan-400/40 rounded-lg flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">MINDSTORM MASTER OUTPUT</h3>
                    <p className="text-[10px] text-slate-400 font-mono">
                      LATENCY: {result.latencyMs}ms // DENSITY: {result.densityMultiplier}x // {tokenEstimate} TOKENS
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyMasterPrompt}
                    className="px-3 py-1.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-black text-xs rounded-lg flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)]"
                  >
                    {copiedMaster ? <Check className="w-3.5 h-3.5 text-slate-950 stroke-[3]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedMaster ? 'COPIED MASTER PROMPT' : 'COPY MASTER PROMPT'}
                  </button>

                  {onNewChatWithPrompt && (
                    <button
                      onClick={() => onNewChatWithPrompt(result.masterPrompt || result.enrichedPrompt)}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-cyan-500/30 text-cyan-300 text-xs font-extrabold rounded-lg flex items-center gap-1.5 transition-all shadow-md"
                    >
                      SEND TO WORKSPACE
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Output Sub-Tabs */}
              <div className="flex border-b border-white/10 gap-1">
                {[
                  { id: 'master', label: '🚀 Optimized Master Prompt', badge: 'Frontier Ready' },
                  { id: 'blueprint', label: '📋 Full Blueprint', badge: null },
                  { id: 'seo', label: '🌐 SEO & KG Clusters', badge: `${result.seoKeywords.length} tags` },
                  { id: 'variations', label: '⚡ Variations', badge: null }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setOutputTab(tab.id as any)}
                    className={`px-3 py-2 text-xs font-bold transition-all relative flex items-center gap-1.5 ${
                      outputTab === tab.id
                        ? 'text-cyan-400 border-b-2 border-cyan-400 bg-cyan-950/20'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.badge && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 font-mono">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Tab 1: Optimized Master Prompt View */}
              {outputTab === 'master' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 px-1">
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      100% PRODUCTION MASTER PROMPT READY TO RUN
                    </span>
                    <span>{wordCount} Words • ~{tokenEstimate} Tokens</span>
                  </div>

                  <div className="p-4 bg-slate-950/60 backdrop-blur-md rounded-xl border border-cyan-500/30 text-xs text-slate-200 max-h-[380px] overflow-y-auto leading-relaxed font-mono shadow-inner">
                    <pre className="whitespace-pre-wrap text-[11px] leading-relaxed text-cyan-100 font-mono">
                      {currentMasterPrompt}
                    </pre>
                  </div>
                </div>
              )}

              {/* Tab 2: Full System Blueprint */}
              {outputTab === 'blueprint' && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[10px] font-mono uppercase text-slate-400">Complete Architectural Document</span>
                    <button
                      onClick={handleCopyBlueprint}
                      className="text-[10px] font-bold text-cyan-400 hover:underline flex items-center gap-1"
                    >
                      {copiedBlueprint ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      {copiedBlueprint ? 'Copied' : 'Copy Full Blueprint'}
                    </button>
                  </div>
                  <div className="p-4 bg-slate-950/40 backdrop-blur-md rounded-xl border border-white/10 text-xs text-slate-200 max-h-[380px] overflow-y-auto leading-relaxed font-sans">
                    <div className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-slate-300">
                      {result.enrichedPrompt}
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 3: SEO Knowledge Graph Node Clusters */}
              {outputTab === 'seo' && (
                <div className="space-y-4">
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
                        <button
                          key={idx}
                          onClick={() => {
                            navigator.clipboard.writeText(kw);
                          }}
                          title="Click to copy keyword"
                          className="px-2.5 py-1 bg-indigo-950/50 border border-indigo-500/30 rounded-md text-[10px] font-mono text-indigo-200 font-bold hover:border-cyan-400 hover:text-white transition-all"
                        >
                          #{kw}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 bg-slate-950/40 rounded-xl border border-white/10 text-[11px] font-mono text-slate-300 space-y-2">
                    <div className="text-cyan-400 font-bold text-xs uppercase tracking-wider">Search Intent & Authority Targeting:</div>
                    <p className="text-slate-400 leading-relaxed">
                      Optimized to rank for high-intent technical documentation, solution architecture queries, and enterprise conversion workflows.
                    </p>
                  </div>
                </div>
              )}

              {/* Tab 4: Rapid Style Variations */}
              {outputTab === 'variations' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'technical', label: '⚡ Technical Spec' },
                      { id: 'creative', label: '🎨 Creative Vision' },
                      { id: 'concise', label: '⚡ 1-Paragraph Razor' },
                      { id: 'executive', label: '👔 Executive Brief' },
                      { id: 'seo_extreme', label: '🌐 SEO Extreme' }
                    ].map((v) => (
                      <button
                        key={v.id}
                        disabled={isGeneratingVariation}
                        onClick={() => handleSelectVariation(v.id as any)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-bold transition-all ${
                          activeVariation === v.id
                            ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                            : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>

                  {isGeneratingVariation ? (
                    <div className="p-8 text-center text-cyan-400 font-mono text-xs flex items-center justify-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Generating variation blueprint...
                    </div>
                  ) : variationContent ? (
                    <div className="p-4 bg-slate-950/60 rounded-xl border border-cyan-500/30 max-h-[300px] overflow-y-auto font-mono text-[11px] text-cyan-200 whitespace-pre-wrap leading-relaxed">
                      {variationContent}
                    </div>
                  ) : (
                    <div className="p-6 text-center text-slate-500 font-mono text-xs border border-dashed border-white/10 rounded-xl">
                      Select a variation style above to instantly generate alternative technical, creative, or executive prompt specifications.
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ) : (
            <div className="h-full min-h-[360px] p-8 bg-slate-950/30 backdrop-blur-md rounded-xl border border-dashed border-white/15 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <Cpu className="w-6 h-6 animate-pulse" />
              </div>
              <div className="space-y-1 max-w-sm">
                <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">WHISPERFLOW ON STEROIDS ENGINE READY</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Enter a raw prompt, dictate your rambling ideas by voice, or select a sample seed to synthesize a production-grade AI Master Prompt.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
