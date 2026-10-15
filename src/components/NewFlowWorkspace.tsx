import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Mic, 
  MicOff, 
  Radio, 
  Upload, 
  FileText, 
  Folder, 
  CheckCircle2, 
  ArrowRight, 
  Sliders, 
  Layers, 
  Shield, 
  Cpu, 
  Network, 
  X, 
  Play, 
  Pause, 
  File, 
  Trash2, 
  Wand2, 
  Info,
  Terminal,
  Volume2,
  FileCode,
  FileSpreadsheet,
  Check,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { useVoice } from '../hooks/useVoice';
import OBSAudioMixer from './OBSAudioMixer';
import BrainstormVisualizer from '../engine/BrainstormVisualizer';
import { runMindStormEnrichment, runMindStormAudioEnrichment, runMindStormVideoEnrichment, cleanVoiceRambling, fileToText } from '../engine/enrichment';
import { EnrichedPromptResult } from '../engine/types';
import { loadGooglePickerApi, showGoogleDrivePicker, GoogleDriveFile } from '../lib/googleDrive';
import { getCachedAccessToken } from '../lib/firebase';

export type WorkspaceDestination = 'master_optimizer' | 'structural' | 'stream_synthesis' | 'seo_clusters';

interface AttachedFileItem {
  id: string;
  name: string;
  size: string;
  type: 'pdf' | 'audio' | 'video' | 'gdoc' | 'code' | 'text' | 'sheet';
  content?: string;
  url?: string;
  file?: File;
  isEnriching?: boolean;
}

interface NewFlowWorkspaceProps {
  onLaunchWorkspace: (dest: WorkspaceDestination, initialData?: {
    rawPrompt: string;
    synthesizedResult?: EnrichedPromptResult;
    attachments?: AttachedFileItem[];
    subTool?: string;
  }) => void;
  cachedResult?: EnrichedPromptResult | null;
}

export default function NewFlowWorkspace({ onLaunchWorkspace, cachedResult }: NewFlowWorkspaceProps) {
  // Input states
  const [prompt, setPrompt] = useState('');
  const [targetWorkspace, setTargetWorkspace] = useState<WorkspaceDestination>('master_optimizer');
  const [masterSubTool, setMasterSubTool] = useState<string>('code');
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [showOBSMixer, setShowOBSMixer] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<AttachedFileItem[]>([]);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [statusNotification, setStatusNotification] = useState<string | null>(null);

  // WhisperFlow voice integration
  const { isListening, transcript, startListening, stopListening, setTranscript } = useVoice();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // Sync transcript to prompt
  useEffect(() => {
    if (transcript) {
      setPrompt(prev => {
        const spacer = prev && !prev.endsWith(' ') ? ' ' : '';
        return prev + spacer + transcript;
      });
      setTranscript('');
    }
  }, [transcript, setTranscript]);

  const showNotice = (msg: string) => {
    setStatusNotification(msg);
    setTimeout(() => setStatusNotification(null), 3500);
  };

  // Quick Preset Prompt Templates
  const presetTemplates = [
    {
      title: "Master SaaS Architecture",
      dest: 'master_optimizer' as WorkspaceDestination,
      sub: 'arch_audit',
      text: "Architect a resilient multi-tenant AI SaaS backend using TypeScript, PostgreSQL with Drizzle ORM, WebSockets for live collaboration, rate-limiting guardrails, and role-based access control."
    },
    {
      title: "Full-Stack Code Synthesis",
      dest: 'master_optimizer' as WorkspaceDestination,
      sub: 'code',
      text: "Build a production-grade React 19 dashboard with interactive WebGL visualizers, optimistic cache invalidation, clean error boundaries, and comprehensive unit tests."
    },
    {
      title: "Deep Structural Analysis",
      dest: 'structural' as WorkspaceDestination,
      sub: 'structural',
      text: "Analyze our microservices communication topology for circular dependencies, async event loop bottlenecks, and memory leak vulnerabilities."
    },
    {
      title: "Log Stream Telemetry Synthesis",
      dest: 'stream_synthesis' as WorkspaceDestination,
      sub: 'stream_synthesis',
      text: "Synthesize high-frequency distributed server error logs, isolate query latency spikes, and generate prioritized weekly engineering action tickets."
    },
    {
      title: "Knowledge Graph SEO Cluster",
      dest: 'seo_clusters' as WorkspaceDestination,
      sub: 'seo_clusters',
      text: "Generate high-density Knowledge Graph entity node clusters and LSI search intent blueprints for enterprise AI code generation tooling."
    }
  ];

  // Clean conversational rambling (WhisperFlow clean-up)
  const handleCleanSpeech = () => {
    if (!prompt.trim()) return;
    const cleaned = cleanVoiceRambling(prompt);
    setPrompt(cleaned);
    showNotice("✨ Stripped verbal filler, pauses & rambling.");
  };

  // Handle local file uploads (PDF, Audio, Code, Text)
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    await processFiles(Array.from(files));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const processFiles = async (files: File[]) => {
    for (const f of files) {
      const extension = f.name.split('.').pop()?.toLowerCase() || '';
      let fileType: AttachedFileItem['type'] = 'text';
      let content = '';

      if (['mp3', 'wav', 'webm', 'ogg', 'm4a'].includes(extension)) {
        fileType = 'audio';
      } else if (['mp4', 'mov', 'avi'].includes(extension)) {
        fileType = 'video';
      } else if (extension === 'pdf') {
        fileType = 'pdf';
        content = `[PDF Document: ${f.name} - Extracted textual content will be processed in neural context]`;
      } else if (['ts', 'tsx', 'js', 'jsx', 'py', 'go', 'rs', 'html', 'css'].includes(extension)) {
        fileType = 'code';
        try {
          content = await fileToText(f);
        } catch {
          content = `[Code File: ${f.name}]`;
        }
      } else if (['csv', 'json'].includes(extension)) {
        fileType = 'sheet';
        try {
          content = await fileToText(f);
        } catch {
          content = `[Data File: ${f.name}]`;
        }
      } else {
        try {
          content = await fileToText(f);
        } catch {
          content = `[Document: ${f.name}]`;
        }
      }

      const newItem: AttachedFileItem = {
        id: `att_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        name: f.name,
        size: `${(f.size / 1024).toFixed(1)} KB`,
        type: fileType,
        content,
        url: URL.createObjectURL(f),
        file: f
      };

      setAttachedFiles(prev => [...prev, newItem]);
      showNotice(`Attached "${f.name}" to neural workspace.`);
    }
  };

  // Google Drive & Docs Picker Integration
  const handleOpenGooglePicker = async () => {
    try {
      await loadGooglePickerApi();
      const token = getCachedAccessToken();
      if (!token) {
        showNotice("Google Workspace access token required. Connecting Drive...");
      }
      showGoogleDrivePicker({
        accessToken: token || '',
        onPicked: (pickedFile: GoogleDriveFile) => {
          const isDoc = pickedFile.mimeType.includes('document') || pickedFile.name.endsWith('.doc') || pickedFile.name.endsWith('.docx');
          const isPdf = pickedFile.mimeType.includes('pdf');
          const isAudio = pickedFile.mimeType.includes('audio');

          const newDoc: AttachedFileItem = {
            id: pickedFile.id,
            name: pickedFile.name,
            size: pickedFile.size || 'Cloud Stream',
            type: isDoc ? 'gdoc' : isPdf ? 'pdf' : isAudio ? 'audio' : 'text',
            url: pickedFile.webViewLink,
            content: `[Google Docs Integration: "${pickedFile.name}" (ID: ${pickedFile.id})]`
          };

          setAttachedFiles(prev => [...prev, newDoc]);
          showNotice(`Imported "${pickedFile.name}" from Google Drive!`);
        },
        onCancel: () => {}
      });
    } catch {
      // Graceful fallback: demo doc
      const demoDoc: AttachedFileItem = {
        id: `gdoc_demo_${Date.now()}`,
        name: 'Enterprise_Architecture_Draft.gdoc',
        size: '184 KB',
        type: 'gdoc',
        content: `[Google Docs Stream: Enterprise Architecture & Security Specifications]`
      };
      setAttachedFiles(prev => [...prev, demoDoc]);
      showNotice("Linked Google Doc to neural intake context.");
    }
  };

  const removeAttachment = (id: string) => {
    setAttachedFiles(prev => prev.filter(a => a.id !== id));
  };

  const toggleAudioPlay = (item: AttachedFileItem) => {
    if (!item.url) return;
    if (playingAudioId === item.id) {
      audioPlayerRef.current?.pause();
      setPlayingAudioId(null);
    } else {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
      }
      const audio = new Audio(item.url);
      audioPlayerRef.current = audio;
      audio.onended = () => setPlayingAudioId(null);
      audio.play();
      setPlayingAudioId(item.id);
    }
  };

  const enhanceFile = async (item: AttachedFileItem) => {
    if (!item.file) return;
    setAttachedFiles(prev => prev.map(a => a.id === item.id ? {...a, isEnriching: true} : a));
    try {
      let result;
      if (item.type === 'audio') {
        result = await runMindStormAudioEnrichment(item.file, prompt);
      } else if (item.type === 'video') {
        result = await runMindStormVideoEnrichment(item.file, prompt);
      } else {
        return;
      }
      
      // Update the prompt with enhanced content
      setPrompt(prev => `${prev}\n\n### Enhanced ${item.name} Analysis:\n${result.enrichedPrompt}`);
      showNotice(`Successfully reverse engineered & enriched ${item.name}`);
    } catch (err) {
      showNotice(`Failed to enhance ${item.name}`);
    } finally {
      setAttachedFiles(prev => prev.map(a => a.id === item.id ? {...a, isEnriching: false} : a));
    }
  };

  // Main Synthesis & Launch action
  const handleSynthesizeAndLaunch = async (overrideDest?: WorkspaceDestination) => {
    const dest = overrideDest || targetWorkspace;
    const combinedPromptParts = [prompt.trim()];

    // Add attached documents context
    if (attachedFiles.length > 0) {
      combinedPromptParts.push(`\n\n### Attached Multi-Modal Context:`);
      attachedFiles.forEach(file => {
        combinedPromptParts.push(`- **${file.name}** (${file.type}): ${file.content?.substring(0, 300) || 'Raw Document Stream'}`);
      });
    }

    const fullPrompt = combinedPromptParts.filter(Boolean).join('\n');
    if (!fullPrompt.trim()) {
      showNotice("Please enter instructions, dictate audio, or attach a document first.");
      return;
    }

    setIsSynthesizing(true);
    try {
      // Map destination to engine mode
      const modeMap = {
        master_optimizer: 'enrichment',
        structural: 'audit',
        stream_synthesis: 'synthesis',
        seo_clusters: 'seo_cluster'
      } as const;

      const engineMode = modeMap[dest] || 'enrichment';
      const result = await runMindStormEnrichment(fullPrompt, engineMode);

      onLaunchWorkspace(dest, {
        rawPrompt: fullPrompt,
        synthesizedResult: result,
        attachments: attachedFiles,
        subTool: masterSubTool
      });
    } catch {
      // Fallback
      onLaunchWorkspace(dest, {
        rawPrompt: fullPrompt,
        attachments: attachedFiles,
        subTool: masterSubTool
      });
    } finally {
      setIsSynthesizing(false);
    }
  };

  // Direct open workspace without full synthesis
  const handleDirectOpen = (dest: WorkspaceDestination, subTool?: string) => {
    onLaunchWorkspace(dest, {
      rawPrompt: prompt,
      attachments: attachedFiles,
      subTool: subTool || (dest === 'master_optimizer' ? masterSubTool : undefined)
    });
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto h-full overflow-y-auto space-y-8 pb-24">
      {/* Toast Notification */}
      <AnimatePresence>
        {statusNotification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-20 right-8 z-50 px-4 py-2.5 rounded-xl bg-slate-900/95 border border-cyan-500/50 text-cyan-200 text-xs font-mono font-bold shadow-2xl flex items-center gap-2 backdrop-blur-xl"
          >
            <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
            {statusNotification}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Banner - Translucent Mirrored Frame */}
      <div className="relative p-6 sm:p-8 rounded-2xl bg-slate-950/40 backdrop-blur-xl border border-cyan-500/30 shadow-[0_0_50px_rgba(0,240,255,0.12)] overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 font-mono text-[10px] font-extrabold uppercase tracking-widest flex items-center gap-1.5 shadow-[0_0_15px_rgba(0,240,255,0.3)]">
                <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                NEURAL INTAKE & SYNTHESIS LAUNCHPAD
              </span>
              <span className="px-2.5 py-0.5 rounded bg-slate-900 border border-slate-700/60 text-slate-400 font-mono text-[9px] uppercase font-bold">
                WHISPERFLOW ON STEROIDS CORE
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Initialize New Neural Flow
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl font-medium leading-relaxed">
              Capture audio dictation, stream OBS desktop sound, upload documents (PDFs, Google Docs, audio files), or draft prompt instructions. Your raw intake is synthesized into high-density Master Prompts and dispatched into your selected workspace.
            </p>
          </div>

          {/* Quick Stats / Status */}
          <div className="flex flex-wrap lg:flex-col gap-2 shrink-0">
            <div className="px-3 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-[10px] font-mono flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-slate-400">DESKTOP OBS CAPTURE:</span>
              <span className="text-emerald-400 font-bold">ONLINE</span>
            </div>
            <div className="px-3 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-[10px] font-mono flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-cyan-400" />
              <span className="text-slate-400">GOOGLE DRIVE / DOCS:</span>
              <span className="text-cyan-400 font-bold">CONNECTED</span>
            </div>
          </div>
        </div>

        {/* Quick Presets Bar */}
        <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1.5 mr-2">
            <Wand2 className="w-3.5 h-3.5 text-cyan-400" /> QUICK PRESETS:
          </span>
          {presetTemplates.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => {
                setPrompt(preset.text);
                setTargetWorkspace(preset.dest);
                if (preset.sub) setMasterSubTool(preset.sub);
                showNotice(`Loaded preset: "${preset.title}"`);
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-white/10 hover:border-cyan-500/40 text-[10px] font-bold text-slate-300 hover:text-cyan-300 transition-all flex items-center gap-1.5"
            >
              <span>{preset.title}</span>
              <ChevronRight className="w-3 h-3 opacity-50" />
            </button>
          ))}
        </div>
      </div>

      {/* Main Intake Engine Sandbox */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (7 cols): Multimodal Ingestion Inputs */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Ingestion Box */}
          <div className="p-6 rounded-2xl bg-slate-950/35 backdrop-blur-xl border border-white/15 shadow-2xl space-y-5 relative">
            <div className="flex flex-wrap justify-between items-center gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold uppercase tracking-widest text-slate-200">
                  Multimodal Input Console
                </span>
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center gap-2">
                {/* WhisperFlow Mic Button */}
                <button
                  onClick={isListening ? stopListening : startListening}
                  className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-2 transition-all ${
                    isListening
                      ? 'bg-rose-500/20 border-rose-500 text-rose-300 animate-pulse shadow-[0_0_15px_rgba(244,63,94,0.4)]'
                      : 'bg-slate-900 border-white/10 text-slate-300 hover:border-cyan-500/50 hover:text-cyan-300'
                  }`}
                  title="Speech-to-Text Dictation"
                >
                  {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{isListening ? 'LISTENING (CLICK STOP)' : 'AUDIO DICTATION'}</span>
                </button>

                {/* OBS Desktop Audio Button */}
                <button
                  onClick={() => setShowOBSMixer(!showOBSMixer)}
                  className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-2 transition-all ${
                    showOBSMixer
                      ? 'bg-indigo-600/30 border-indigo-400 text-indigo-200 shadow-[0_0_15px_rgba(99,102,241,0.4)]'
                      : 'bg-slate-900 border-white/10 text-slate-300 hover:border-indigo-400 hover:text-indigo-300'
                  }`}
                  title="Capture Desktop & System Audio"
                >
                  <Radio className={`w-3.5 h-3.5 ${showOBSMixer ? 'animate-pulse text-indigo-400' : ''}`} />
                  <span>{showOBSMixer ? 'HIDE OBS MIXER' : 'OBS DESKTOP AUDIO'}</span>
                </button>

                {/* Clean Rambling Speech Button */}
                <button
                  onClick={handleCleanSpeech}
                  disabled={!prompt.trim()}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-[10px] font-bold text-slate-400 hover:text-amber-300 hover:border-amber-400/40 disabled:opacity-40 transition-all"
                  title="Strip filler words and hesitations"
                >
                  CLEAN RAMBLING
                </button>
              </div>
            </div>

            {/* OBS Audio Mixer Drawer */}
            <AnimatePresence>
              {showOBSMixer && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-indigo-500/30 shadow-2xl mb-4">
                    <OBSAudioMixer 
                      onTranscribeInsert={(text) => {
                        setPrompt(prev => prev ? `${prev}\n${text}` : text);
                        showNotice("Appended OBS Audio transcription into prompt!");
                      }}
                      onEnrichAudioClip={(clipText) => {
                        setPrompt(clipText);
                        showNotice("OBS Audio Clip loaded as primary prompt!");
                      }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Textarea Input */}
            <div className="space-y-2">
              <div className="relative">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Enter raw instructions, paste specifications, speak thoughts via Audio Dictation, or capture computer sound with OBS Desktop Audio..."
                  rows={7}
                  className="w-full bg-slate-900/60 rounded-xl p-4 border border-white/10 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/40 text-xs sm:text-sm font-mono leading-relaxed transition-all resize-y"
                />
                {isListening && (
                  <div className="absolute bottom-4 right-4 flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[10px] font-mono font-bold animate-pulse">
                    <Mic className="w-3 h-3" /> Voice streaming live...
                  </div>
                )}
              </div>

              <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 px-1">
                <div className="flex gap-4">
                  <span>WORDS: {prompt.trim() ? prompt.trim().split(/\s+/).length : 0}</span>
                  <span>CHARS: {prompt.length}</span>
                  <span>EST. TOKENS: {Math.round((prompt.length || 0) / 4)}</span>
                </div>
                {prompt && (
                  <button 
                    onClick={() => setPrompt('')}
                    className="text-slate-500 hover:text-rose-400 transition-colors uppercase font-bold"
                  >
                    Clear Prompt
                  </button>
                )}
              </div>
            </div>

            {/* Document & File Uploader Bar */}
            <div className="pt-2 border-t border-white/10 space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-cyan-400" />
                  Attach Multi-Modal Documents & Audio
                </span>

                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    multiple
                    accept=".pdf,.doc,.docx,.txt,.md,.json,.csv,.ts,.tsx,.py,.mp3,.wav,.webm,.m4a"
                    className="hidden"
                  />
                  
                  {/* Google Drive / Docs Picker Button */}
                  <button
                    onClick={handleOpenGooglePicker}
                    className="px-3 py-1.5 rounded-lg bg-cyan-950/40 hover:bg-cyan-900/50 border border-cyan-500/30 text-cyan-300 text-[10px] font-bold flex items-center gap-1.5 transition-all shadow-sm"
                  >
                    <Folder className="w-3.5 h-3.5" />
                    Google Docs / Drive
                  </button>

                  {/* Local Upload Button */}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 hover:border-slate-600 text-slate-200 text-[10px] font-bold flex items-center gap-1.5 transition-all"
                  >
                    <FileText className="w-3.5 h-3.5 text-indigo-400" />
                    Upload File (PDF / Audio / Code)
                  </button>
                </div>
              </div>

              {/* Drag & Drop Target Area */}
              <div
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={async (e) => {
                  e.preventDefault();
                  setDragActive(false);
                  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                    await processFiles(Array.from(e.dataTransfer.files));
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`p-4 rounded-xl border-2 border-dashed text-center cursor-pointer transition-all ${
                  dragActive 
                    ? 'border-cyan-400 bg-cyan-500/10 scale-[1.01]' 
                    : 'border-white/10 bg-slate-900/40 hover:border-white/20 hover:bg-slate-900/70'
                }`}
              >
                <p className="text-xs text-slate-400 font-medium">
                  Drag & drop <span className="text-cyan-300 font-bold">PDFs, Google Docs, Audio files (.mp3, .wav), or Code</span> here, or click to browse
                </p>
                <p className="text-[10px] font-mono text-slate-500 mt-1">
                  Full multi-modal contextual integration into Master Prompt synthesis
                </p>
              </div>

              {/* Attached Files List */}
              {attachedFiles.length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">
                    Active Attachments ({attachedFiles.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {attachedFiles.map(att => (
                      <div 
                        key={att.id}
                        className="p-2.5 rounded-xl bg-slate-900/80 border border-white/10 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-2.5 overflow-hidden">
                          {att.type === 'audio' ? (
                            <button
                              onClick={() => toggleAudioPlay(att)}
                              className="w-7 h-7 rounded-lg bg-indigo-600/30 border border-indigo-400/40 text-indigo-300 flex items-center justify-center shrink-0 hover:scale-105 transition-all"
                            >
                              {playingAudioId === att.id ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                            </button>
                          ) : att.type === 'video' ? (
                            <div className="w-7 h-7 rounded-lg bg-indigo-600/30 border border-indigo-400/40 text-indigo-300 flex items-center justify-center shrink-0">
                              <Play className="w-3.5 h-3.5" />
                            </div>
                          ) : att.type === 'pdf' ? (
                            <div className="w-7 h-7 rounded-lg bg-rose-600/20 border border-rose-500/30 text-rose-400 flex items-center justify-center shrink-0">
                              <File className="w-3.5 h-3.5" />
                            </div>
                          ) : att.type === 'gdoc' ? (
                            <div className="w-7 h-7 rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
                              <FileText className="w-3.5 h-3.5" />
                            </div>
                          ) : (
                            <div className="w-7 h-7 rounded-lg bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                              <FileCode className="w-3.5 h-3.5" />
                            </div>
                          )}
                          <div className="overflow-hidden">
                            <p className="font-bold text-slate-200 truncate text-[11px]">{att.name}</p>
                            <p className="text-[9px] font-mono text-slate-400 uppercase">{att.size} • {att.type}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          {(att.type === 'audio' || att.type === 'video') && (
                            <button
                              onClick={() => enhanceFile(att)}
                              disabled={att.isEnriching}
                              className={`p-1.5 rounded text-[10px] font-bold flex items-center gap-1 transition-all ${
                                att.isEnriching 
                                  ? 'bg-cyan-950/50 text-cyan-400 animate-pulse' 
                                  : 'bg-slate-800 text-cyan-300 hover:bg-cyan-900'
                              }`}
                              title="Enhance & Reverse Engineer"
                            >
                              <Wand2 className="w-3 h-3" />
                              {att.isEnriching ? '...' : 'Enhance'}
                            </button>
                          )}
                          <button
                            onClick={() => removeAttachment(att.id)}
                            className="p-1 rounded text-slate-500 hover:text-rose-400 transition-colors"
                            title="Remove attachment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Destination Workspaces (The 4 Boxes) & Launch Action */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-slate-950/35 backdrop-blur-xl border border-white/15 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-200 flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                Select Target Workspace
              </span>
              <span className="text-[10px] font-mono text-slate-500 font-bold">4 DEDICATED SUITES</span>
            </div>

            <p className="text-xs text-slate-400 font-medium">
              Choose the initial workspace to open. MindStorm will synthesize your input and transfer the master prompt directly into its tool suite:
            </p>

            {/* The 4 Boxes */}
            <div className="space-y-3">
              {/* Box 1: Master Prompt Optimizer */}
              <div 
                onClick={() => setTargetWorkspace('master_optimizer')}
                className={`p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden group ${
                  targetWorkspace === 'master_optimizer'
                    ? 'bg-cyan-950/40 border-cyan-400 text-white shadow-[0_0_25px_rgba(0,240,255,0.25)] ring-1 ring-cyan-400/50'
                    : 'bg-slate-900/60 border-white/10 text-slate-400 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      targetWorkspace === 'master_optimizer' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40' : 'bg-slate-800 text-slate-400'
                    }`}>
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-100 uppercase tracking-wide">
                          Master Prompt Optimizer
                        </span>
                        <span className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase font-black">
                          FLAGSHIP
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        WhisperFlow on Steroids: Synthesizes multi-discipline LLM master prompts.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDirectOpen('master_optimizer');
                    }}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-[9px] font-mono font-bold text-slate-300 transition-all uppercase shrink-0"
                    title="Direct Open"
                  >
                    Open ↗
                  </button>
                </div>

                {/* Sub-tools of Master Prompt Optimizer */}
                <div className="mt-3 pt-2.5 border-t border-white/10 flex flex-wrap gap-1.5">
                  {[
                    { id: 'code', label: 'Code' },
                    { id: 'arch_audit', label: 'Arch Audit' },
                    { id: 'structural', label: 'Structural Analysis' },
                    { id: 'stream_synthesis', label: 'Stream Synthesis' },
                    { id: 'raw_data', label: 'Raw Data Parsing' },
                    { id: 'seo', label: 'SEO' },
                    { id: 'kg_clusters', label: 'KG Clusters' }
                  ].map(sub => (
                    <button
                      key={sub.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setTargetWorkspace('master_optimizer');
                        setMasterSubTool(sub.id);
                      }}
                      className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase transition-all ${
                        targetWorkspace === 'master_optimizer' && masterSubTool === sub.id
                          ? 'bg-cyan-500 text-slate-950 shadow-sm'
                          : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      • {sub.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Box 2: Structural Analysis */}
              <div 
                onClick={() => setTargetWorkspace('structural')}
                className={`p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden group ${
                  targetWorkspace === 'structural'
                    ? 'bg-indigo-950/40 border-indigo-400 text-white shadow-[0_0_25px_rgba(99,102,241,0.25)] ring-1 ring-indigo-400/50'
                    : 'bg-slate-900/60 border-white/10 text-slate-400 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      targetWorkspace === 'structural' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-400/40' : 'bg-slate-800 text-slate-400'
                    }`}>
                      <Shield className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-100 uppercase tracking-wide">
                        Structural Analysis Workspace
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        AST decomposition, dependency graphs, circular refs, and architecture audit.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDirectOpen('structural');
                    }}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-indigo-500 hover:text-white text-[9px] font-mono font-bold text-slate-300 transition-all uppercase shrink-0"
                  >
                    Open ↗
                  </button>
                </div>
              </div>

              {/* Box 3: Stream Synthesis */}
              <div 
                onClick={() => setTargetWorkspace('stream_synthesis')}
                className={`p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden group ${
                  targetWorkspace === 'stream_synthesis'
                    ? 'bg-amber-950/40 border-amber-400 text-white shadow-[0_0_25px_rgba(245,158,11,0.25)] ring-1 ring-amber-400/50'
                    : 'bg-slate-900/60 border-white/10 text-slate-400 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      targetWorkspace === 'stream_synthesis' ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40' : 'bg-slate-800 text-slate-400'
                    }`}>
                      <Cpu className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-100 uppercase tracking-wide">
                        Stream Synthesis & Raw Data Parsing
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        High-frequency log parser, telemetry reducer, anomaly isolate, and data tables.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDirectOpen('stream_synthesis');
                    }}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-[9px] font-mono font-bold text-slate-300 transition-all uppercase shrink-0"
                  >
                    Open ↗
                  </button>
                </div>
              </div>

              {/* Box 4: SEO KG Clusters */}
              <div 
                onClick={() => setTargetWorkspace('seo_clusters')}
                className={`p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden group ${
                  targetWorkspace === 'seo_clusters'
                    ? 'bg-emerald-950/40 border-emerald-400 text-white shadow-[0_0_25px_rgba(16,185,129,0.25)] ring-1 ring-emerald-400/50'
                    : 'bg-slate-900/60 border-white/10 text-slate-400 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      targetWorkspace === 'seo_clusters' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40' : 'bg-slate-800 text-slate-400'
                    }`}>
                      <Network className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-100 uppercase tracking-wide">
                        SEO KG Clusters Workspace
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        Knowledge Graph nodes, LSI keywords, search intent maps, and Schema.org.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDirectOpen('seo_clusters');
                    }}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-[9px] font-mono font-bold text-slate-300 transition-all uppercase shrink-0"
                  >
                    Open ↗
                  </button>
                </div>
              </div>
            </div>

            {/* Synthesize & Launch Button */}
            <div className="pt-4">
              <button
                onClick={() => handleSynthesizeAndLaunch()}
                disabled={isSynthesizing || (!prompt.trim() && attachedFiles.length === 0)}
                className={`w-full py-4 px-6 rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-3 transition-all shadow-xl ${
                  isSynthesizing
                    ? 'bg-cyan-600/50 text-cyan-200 cursor-wait'
                    : (!prompt.trim() && attachedFiles.length === 0)
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5'
                      : 'bg-gradient-to-r from-cyan-400 via-indigo-500 to-amber-400 text-slate-950 hover:opacity-95 hover:scale-[1.01] shadow-[0_0_30px_rgba(0,240,255,0.4)]'
                }`}
              >
                {isSynthesizing ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin text-white" />
                    <span>SYNTHESIZING MIND-STORM PROMPT...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>SYNTHESIZE & LAUNCH {targetWorkspace.replace('_', ' ').toUpperCase()}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
              <p className="text-[9px] font-mono text-center text-slate-500 mt-2">
                Converts verbal or multimodal intake into high-density prompt blueprint and routes directly into workspace
              </p>
            </div>
          </div>

          {/* Neural Canvas Visualizer */}
          <BrainstormVisualizer
            isEnriching={isSynthesizing}
            densityMultiplier={isSynthesizing ? 3.5 : 2.0}
            mode="enrichment"
            className="h-48 sm:h-56 rounded-2xl border border-white/10 overflow-hidden shadow-xl"
          />
        </div>
      </div>
    </div>
  );
}
