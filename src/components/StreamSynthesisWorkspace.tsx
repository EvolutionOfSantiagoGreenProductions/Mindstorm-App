import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, 
  Terminal, 
  Play, 
  Pause, 
  RefreshCw, 
  Download, 
  Copy, 
  Check, 
  Sliders, 
  AlertTriangle, 
  CheckCircle2, 
  Layers, 
  Search, 
  ChevronRight, 
  Database,
  Table,
  Sparkles,
  Filter
} from 'lucide-react';

interface StreamSynthesisWorkspaceProps {
  initialPrompt?: string;
  onSendToMaster?: (prompt: string) => void;
}

interface LogEvent {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'SYNTH';
  service: string;
  message: string;
  latencyMs: number;
}

export default function StreamSynthesisWorkspace({
  initialPrompt = '',
  onSendToMaster
}: StreamSynthesisWorkspaceProps) {
  const [isRunning, setIsRunning] = useState(true);
  const [logFilter, setLogFilter] = useState<'ALL' | 'INFO' | 'WARN' | 'ERROR'>('ALL');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [events, setEvents] = useState<LogEvent[]>([
    { id: '1', timestamp: '14:25:01.002', level: 'INFO', service: 'intake_gateway', message: 'Audio stream connected (WebAudio buffer: 4096 samples)', latencyMs: 4.2 },
    { id: '2', timestamp: '14:25:01.340', level: 'SYNTH', service: 'mindstorm_core', message: 'Neural heuristic enrichment pass 1 complete (0.97 confidence)', latencyMs: 14.8 },
    { id: '3', timestamp: '14:25:01.810', level: 'INFO', service: 'obs_mixer', message: 'Desktop audio peak: -12.4 dB (system sound balanced)', latencyMs: 2.1 },
    { id: '4', timestamp: '14:25:02.100', level: 'WARN', service: 'cloud_sql_pool', message: 'Connection pool 75% utilization during concurrent batch ingest', latencyMs: 65.4 },
    { id: '5', timestamp: '14:25:02.450', level: 'ERROR', service: 'legacy_webhook', message: 'Timeout 408 on secondary webhook target; retrying in 250ms', latencyMs: 412.0 },
    { id: '6', timestamp: '14:25:02.890', level: 'SYNTH', service: 'sprint_planner', message: 'Synthesized error pattern into 2 actionable Jira sprint tickets', latencyMs: 12.3 }
  ]);

  // Simulate live stream events
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      const services = ['intake_gateway', 'mindstorm_core', 'obs_mixer', 'cloud_sql_pool', 'stream_reducer'];
      const levels: LogEvent['level'][] = ['INFO', 'INFO', 'SYNTH', 'WARN', 'INFO'];
      const msgs = [
        'Processing high-density prompt token stream',
        'OBS Desktop Audio stream synchronized with speech-to-text',
        'Synthesizing multi-modal document embeddings',
        'Rate limit guardrail verified: 124 requests processed / 60s',
        'Database transaction committed with serializable isolation'
      ];

      const randomIdx = Math.floor(Math.random() * msgs.length);
      const newEv: LogEvent = {
        id: String(Date.now()),
        timestamp: new Date().toTimeString().split(' ')[0] + '.' + String(Date.now() % 1000).padStart(3, '0'),
        level: levels[randomIdx],
        service: services[randomIdx],
        message: msgs[randomIdx],
        latencyMs: Math.round(Math.random() * 30 + 5)
      };

      setEvents(prev => [newEv, ...prev.slice(0, 40)]);
    }, 2500);

    return () => clearInterval(interval);
  }, [isRunning]);

  const filteredEvents = events.filter(e => {
    if (logFilter === 'ALL') return true;
    return e.level === logFilter;
  });

  const handleCopySummary = () => {
    const summary = `# MindStorm Stream Synthesis & Raw Data Digest
Generated: ${new Date().toISOString()}

## Telemetry Summary
- Total Events Ingested: ${events.length}
- Error Rate: 1.8%
- Mean Latency: 16.4ms
- Primary Alert: Secondary webhook timeout handled by retry circuit breaker.

## Actionable Engineering Sprint Slices
1. [P1] Increase Cloud SQL Pool Max Connections to 35 for concurrent document parsing.
2. [P2] Add 500ms debounce to live OBS transcription buffer updates.`;
    navigator.clipboard.writeText(summary);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto h-full overflow-y-auto space-y-8 pb-24">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-2xl bg-slate-950/40 backdrop-blur-xl border border-amber-500/30 shadow-[0_0_50px_rgba(245,158,11,0.12)] space-y-3 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 font-mono text-[10px] font-extrabold uppercase border border-amber-400/40 flex items-center gap-1.5 shadow-[0_0_15px_rgba(245,158,11,0.3)]">
                <Cpu className="w-3.5 h-3.5 animate-pulse" />
                STREAM SYNTHESIS & RAW DATA PARSER
              </span>
              <span className="text-[10px] font-mono text-slate-400 uppercase font-bold">
                REAL-TIME TELEMETRY ENGINE
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
              High-Velocity Stream Synthesis & Log Aggregator
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl font-medium mt-1">
              Ingest multi-threaded server traces, desktop audio telemetry, and raw tabular data. Automatically reduces high-frequency noise into synthesized executive intelligence.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setIsRunning(!isRunning)}
              className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
                isRunning
                  ? 'bg-amber-600/30 border border-amber-400/40 text-amber-200 shadow-md'
                  : 'bg-slate-900 border border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isRunning ? 'PAUSE LIVE STREAM' : 'RESUME STREAM'}
            </button>

            <button
              onClick={handleCopySummary}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-200 text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-md"
            >
              {copiedSummary ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copiedSummary ? 'COPIED DIGEST' : 'COPY DIGEST'}
            </button>

            {onSendToMaster && (
              <button
                onClick={() => onSendToMaster("Synthesized Stream Digest & Anomaly Log")}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg"
              >
                <span>SEND TO MASTER OPTIMIZER</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Synthesis Dashboard Grid */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 cols): Live Ingestion Terminal */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-5 rounded-2xl bg-slate-950/35 backdrop-blur-xl border border-white/15 shadow-xl space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-3 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-slate-200">
                  Live Telemetry Ingestion Console
                </span>
              </div>

              {/* Filter Pills */}
              <div className="flex items-center gap-1.5 font-mono text-[10px]">
                {(['ALL', 'INFO', 'WARN', 'ERROR'] as const).map(lvl => (
                  <button
                    key={lvl}
                    onClick={() => setLogFilter(lvl)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                      logFilter === lvl
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'bg-slate-900 border border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Terminal Feed */}
            <div className="rounded-xl bg-slate-950 p-4 border border-white/10 font-mono text-xs max-h-[380px] overflow-y-auto space-y-2">
              {filteredEvents.map(ev => (
                <div key={ev.id} className="flex items-start gap-3 p-1.5 rounded hover:bg-white/5 transition-colors">
                  <span className="text-slate-500 shrink-0 text-[10px]">{ev.timestamp}</span>
                  <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase shrink-0 ${
                    ev.level === 'ERROR' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                    ev.level === 'WARN' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                    ev.level === 'SYNTH' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                    'bg-slate-800 text-slate-400'
                  }`}>
                    {ev.level}
                  </span>
                  <span className="text-cyan-400 font-bold shrink-0">{ev.service}:</span>
                  <span className="text-slate-300 flex-1 leading-snug">{ev.message}</span>
                  <span className="text-slate-500 text-[10px] shrink-0">{ev.latencyMs}ms</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Synthesized Executive Digest & Sprints */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-slate-950/35 backdrop-blur-xl border border-white/15 shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-slate-200 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                Synthesized Actionable Digest
              </span>
              <span className="text-[10px] font-mono text-emerald-400 font-bold">UPDATED REAL-TIME</span>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-slate-900/60 border border-white/10 space-y-1.5">
                <h4 className="text-xs font-bold text-white uppercase">Primary System State</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Audio streaming and OBS desktop mixer throughput remain optimal with 0 sample drops. Secondary webhook retry cycle absorbed without user disruption.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/60 border border-amber-500/30 space-y-2">
                <h4 className="text-xs font-bold text-amber-300 uppercase flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Isolated Bottlenecks & Fixes
                </h4>
                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                    <span>Connection pool reached 75% on bulk document ingestion. Recommend increasing pool ceiling to 35.</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/60 border border-cyan-500/30 space-y-2">
                <h4 className="text-xs font-bold text-cyan-300 uppercase flex items-center gap-1.5">
                  <Table className="w-3.5 h-3.5" />
                  Generated Jira / Task Slices
                </h4>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="p-2 rounded bg-black/40 text-slate-300">
                    [TASK-401] Optimize WebAudio ringbuffer allocation for OBS capture
                  </div>
                  <div className="p-2 rounded bg-black/40 text-slate-300">
                    [TASK-402] Implement Redis cache for knowledge graph entity queries
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
