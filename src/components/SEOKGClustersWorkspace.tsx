import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Network, 
  Search, 
  Sparkles, 
  Copy, 
  Check, 
  Download, 
  ExternalLink, 
  Share2, 
  Tag, 
  Layers, 
  ChevronRight,
  TrendingUp,
  Globe,
  Database,
  Code
} from 'lucide-react';

interface SEOKGClustersWorkspaceProps {
  initialPrompt?: string;
  onSendToMaster?: (prompt: string) => void;
}

export default function SEOKGClustersWorkspace({
  initialPrompt = '',
  onSendToMaster
}: SEOKGClustersWorkspaceProps) {
  const [seedKeyword, setSeedKeyword] = useState(
    initialPrompt || "Enterprise AI Prompt Engineering & High-Density Synthesis"
  );
  const [copiedSchema, setCopiedSchema] = useState(false);
  const [copiedKeywords, setCopiedKeywords] = useState(false);
  const [activeClusterTab, setActiveClusterTab] = useState<'visual' | 'schema' | 'keywords'>('visual');

  const clusters = [
    {
      category: 'Core Entity Nodes (Primary)',
      relevance: 0.98,
      color: 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300',
      entities: [
        { name: 'Neural Prompt Synthesis', volume: '14.2k/mo', intent: 'Commercial' },
        { name: 'Master Prompt Optimizer', volume: '8.4k/mo', intent: 'Transactional' },
        { name: 'WhisperFlow Voice Integration', volume: '6.1k/mo', intent: 'Informational' },
        { name: 'OBS Desktop Audio Capture', volume: '18.9k/mo', intent: 'Technical' }
      ]
    },
    {
      category: 'Semantic LSI Layer (Secondary)',
      relevance: 0.91,
      color: 'border-cyan-500/40 bg-cyan-950/20 text-cyan-300',
      entities: [
        { name: 'AST Code Decomposition', volume: '3.2k/mo', intent: 'Technical' },
        { name: 'Architecture Audit Guardrails', volume: '5.6k/mo', intent: 'Commercial' },
        { name: 'Multi-Tenant SaaS Schema', volume: '9.8k/mo', intent: 'Commercial' },
        { name: 'PostgreSQL Drizzle ORM', volume: '22.4k/mo', intent: 'Technical' }
      ]
    },
    {
      category: 'Search Intent Targets (Long-Tail)',
      relevance: 0.85,
      color: 'border-indigo-500/40 bg-indigo-950/20 text-indigo-300',
      entities: [
        { name: 'How to enrich prompts for code generation', volume: '2.4k/mo', intent: 'Informational' },
        { name: 'OBS system sound transcription in browser', volume: '4.8k/mo', intent: 'Transactional' },
        { name: 'Knowledge graph entity clusters for LLMs', volume: '1.9k/mo', intent: 'Informational' }
      ]
    }
  ];

  const jsonLdSchema = `{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "MindStorm Intelligence Engine",
  "applicationCategory": "DeveloperApplication",
  "operatingSystem": "Web",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD"
  },
  "keywords": "Prompt Engineering, Neural Synthesis, OBS Desktop Audio, Architecture Audit, Knowledge Graph Clusters",
  "featureList": [
    "Multimodal Audio Dictation with Speech Cleaning",
    "OBS Studio Desktop Audio Mixer",
    "Master Prompt Optimizer with 7 Sub-Workspaces",
    "Real-time Telemetry Stream Synthesis",
    "Knowledge Graph Entity Node Clustering"
  ]
}`;

  const handleCopySchema = () => {
    navigator.clipboard.writeText(jsonLdSchema);
    setCopiedSchema(true);
    setTimeout(() => setCopiedSchema(false), 2000);
  };

  const handleCopyKeywords = () => {
    const list = clusters.flatMap(c => c.entities.map(e => e.name)).join(', ');
    navigator.clipboard.writeText(list);
    setCopiedKeywords(true);
    setTimeout(() => setCopiedKeywords(false), 2000);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto h-full overflow-y-auto space-y-8 pb-24">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-2xl bg-slate-950/40 backdrop-blur-xl border border-emerald-500/30 shadow-[0_0_50px_rgba(16,185,129,0.12)] space-y-3 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-extrabold uppercase border border-emerald-400/40 flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                <Network className="w-3.5 h-3.5 animate-pulse" />
                SEO KG CLUSTERS WORKSPACE
              </span>
              <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">
                TOPICAL AUTHORITY & SEMANTIC ONTOLOGY
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
              Knowledge Graph Node Clusters & Semantic Search Engine
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl font-medium mt-1">
              Construct high-density Knowledge Graph entity networks, LSI keyword clusters, and Schema.org structured data from your synthesized master prompts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleCopyKeywords}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-200 text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-md"
            >
              {copiedKeywords ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copiedKeywords ? 'COPIED KEYWORDS' : 'COPY KEYWORD MATRIX'}
            </button>

            {onSendToMaster && (
              <button
                onClick={() => onSendToMaster(seedKeyword)}
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg"
              >
                <span>SEND TO MASTER OPTIMIZER</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Seed Query & Configuration */}
      <div className="p-5 rounded-2xl bg-slate-950/35 backdrop-blur-xl border border-white/15 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-slate-300 flex items-center gap-2">
            <Search className="w-4 h-4 text-emerald-400" />
            Seed Topic & Entity Cluster Configuration
          </span>
          <div className="flex gap-2">
            {(['visual', 'schema', 'keywords'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveClusterTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-all ${
                  activeClusterTab === tab
                    ? 'bg-emerald-500 text-slate-950 shadow-sm'
                    : 'bg-slate-900 border border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <input
          type="text"
          value={seedKeyword}
          onChange={(e) => setSeedKeyword(e.target.value)}
          placeholder="Enter seed topic, product category, or prompt target..."
          className="w-full bg-slate-900/60 rounded-xl px-4 py-3 border border-white/10 text-emerald-100 font-mono text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
        />
      </div>

      {/* Visual Knowledge Graph Canvas */}
      {activeClusterTab === 'visual' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {clusters.map((cluster, idx) => (
              <div 
                key={idx}
                className={`p-6 rounded-2xl border ${cluster.color} backdrop-blur-xl shadow-xl space-y-4`}
              >
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <h3 className="font-bold text-xs uppercase tracking-wider">{cluster.category}</h3>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-black/40 text-emerald-400">
                    Relevance: {cluster.relevance}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {cluster.entities.map((item, i) => (
                    <div 
                      key={i}
                      className="p-3 rounded-xl bg-slate-950/60 border border-white/10 flex justify-between items-center text-xs hover:border-emerald-400/50 transition-all"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span className="font-bold text-slate-200">{item.name}</span>
                      </div>
                      <div className="text-right font-mono text-[10px]">
                        <span className="text-emerald-400 font-bold block">{item.volume}</span>
                        <span className="text-slate-500">{item.intent}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Schema.org Structured Data */}
      {activeClusterTab === 'schema' && (
        <div className="p-6 rounded-2xl bg-slate-950 border border-white/15 shadow-xl space-y-4">
          <div className="flex justify-between items-center border-b border-white/10 pb-3">
            <span className="text-xs font-mono font-bold uppercase text-slate-300 flex items-center gap-2">
              <Code className="w-4 h-4 text-emerald-400" />
              Auto-Generated Schema.org (JSON-LD)
            </span>
            <button
              onClick={handleCopySchema}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold flex items-center gap-1.5 transition-all"
            >
              {copiedSchema ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedSchema ? 'COPIED JSON-LD' : 'COPY JSON-LD'}
            </button>
          </div>

          <pre className="p-4 bg-slate-900 rounded-xl text-xs font-mono text-emerald-300/90 leading-relaxed overflow-x-auto">
            {jsonLdSchema}
          </pre>
        </div>
      )}

      {/* Keywords Table */}
      {activeClusterTab === 'keywords' && (
        <div className="p-6 rounded-2xl bg-slate-950 border border-white/15 shadow-xl space-y-4">
          <div className="text-xs font-mono font-bold uppercase text-slate-300 border-b border-white/10 pb-3">
            Complete High-Density Entity Matrix
          </div>
          <div className="divide-y divide-white/10">
            {clusters.flatMap(c => c.entities).map((entity, i) => (
              <div key={i} className="py-2.5 flex justify-between items-center text-xs font-mono">
                <span className="text-slate-200 font-bold">{entity.name}</span>
                <div className="flex items-center gap-4">
                  <span className="text-emerald-400">{entity.volume}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400 uppercase">{entity.intent}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
