/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mic, 
  Send, 
  Sparkles, 
  MessageSquare, 
  Settings, 
  User as UserIcon, 
  Menu, 
  X,
  History,
  LogOut,
  Zap,
  Shield,
  Layers,
  Loader2,
  Trash2,
  Volume2,
  VolumeX,
  MicOff,
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  FileVideo,
  FileText,
  Copy,
  Check,
  Upload,
  BookOpen,
  Sliders,
  Folder,
  CheckSquare,
  Radio,
  Cpu,
  Network,
  ArrowUpRight
} from 'lucide-react';

import { Message, ChatSession, MessageAttachment } from './types';
import { useChat } from './hooks/useChat';
import { useVoice } from './hooks/useVoice';
import { useAuth } from './contexts/AuthContext';
import CognitiveCoreDemo from './components/CognitiveCoreDemo';
import { 
  MindStormIntelligenceEngine, 
  runMindStormVideoEnrichment, 
  runMindStormDocumentEnrichment, 
  runMindStormPromptVariations,
  runMindStormEnrichment,
  enhancePromptText,
  extractMasterPrompt
} from './engine';
import CosmicUniverseBackground from './components/CosmicUniverseBackground';
import BrainstormVisualizer from './engine/BrainstormVisualizer';
import DocsView from './components/DocsView';
import TaskManager from './components/TaskManager';
import GoogleDriveManager from './components/GoogleDriveManager';
import OBSAudioMixer from './components/OBSAudioMixer';

import NewFlowWorkspace from './components/NewFlowWorkspace';
import MasterPromptOptimizerWorkspace, { MasterSubTool } from './components/MasterPromptOptimizerWorkspace';
import StructuralAnalysisWorkspace from './components/StructuralAnalysisWorkspace';
import StreamSynthesisWorkspace from './components/StreamSynthesisWorkspace';
import SEOKGClustersWorkspace from './components/SEOKGClustersWorkspace';
import { EnrichedPromptResult } from './engine/types';

export type AppView = 
  | 'landing' 
  | 'new_flow' 
  | 'master_optimizer' 
  | 'structural' 
  | 'stream_synthesis' 
  | 'seo_clusters' 
  | 'dashboard' 
  | 'chat' 
  | 'docs' 
  | 'drive' 
  | 'tasks';

export default function App() {
  const { user, loading, login, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [pendingWorkspacePrompt, setPendingWorkspacePrompt] = useState<{ raw: string; enriched: string } | null>(null);
  const [activeSynthesizedResult, setActiveSynthesizedResult] = useState<EnrichedPromptResult | null>(null);
  const [activeMasterSubTool, setActiveMasterSubTool] = useState<MasterSubTool>('code');
  const [activePromptText, setActivePromptText] = useState<string>('');

  useEffect(() => {
    if (user && currentView === 'landing') {
      setCurrentView('new_flow');
    }
  }, [user, currentView]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <Zap className="w-12 h-12 text-blue-600 animate-pulse" />
      </div>
    );
  }

  const handleStart = async () => {
    if (!user) {
      await login();
    }
    setCurrentView('new_flow');
  };

  return (
    <div className="min-h-screen bg-transparent text-[#F5F5F5] font-sans selection:bg-cyan-500/30 relative">
      {/* Persistent Static Logo Background & Animated Helixes & Modernized Brain Core */}
      <CosmicUniverseBackground />

      <AnimatePresence mode="wait">
        {currentView === 'landing' && (
          <LandingView key="landing" onGetStarted={handleStart} user={user} />
        )}
        {currentView !== 'landing' && (
          <AppShell 
            key="app-shell"
            isSidebarOpen={isSidebarOpen}
            setIsSidebarOpen={setIsSidebarOpen}
            currentView={currentView}
            setCurrentView={setCurrentView}
            user={user}
            logout={logout}
            activeSessionId={activeSessionId}
            setActiveSessionId={setActiveSessionId}
          >
            {currentView === 'new_flow' ? (
              <NewFlowWorkspace
                cachedResult={activeSynthesizedResult}
                onLaunchWorkspace={(dest, initialData) => {
                  if (initialData?.synthesizedResult) {
                    setActiveSynthesizedResult(initialData.synthesizedResult);
                  }
                  if (initialData?.rawPrompt) {
                    setActivePromptText(initialData.rawPrompt);
                  }
                  if (initialData?.subTool) {
                    setActiveMasterSubTool(initialData.subTool as MasterSubTool);
                  }
                  setCurrentView(dest as AppView);
                }}
              />
            ) : currentView === 'master_optimizer' ? (
              <MasterPromptOptimizerWorkspace
                initialPrompt={activePromptText}
                synthesizedResult={activeSynthesizedResult}
                activeSubTool={activeMasterSubTool}
                onSendToChat={(prompt) => {
                  setPendingWorkspacePrompt({ raw: 'Master Prompt Execution', enriched: prompt });
                  setActiveSessionId(null);
                  setCurrentView('chat');
                }}
                onNavigateToDedicated={(dedicatedView) => {
                  setCurrentView(dedicatedView as AppView);
                }}
              />
            ) : currentView === 'structural' ? (
              <StructuralAnalysisWorkspace
                initialPrompt={activeSynthesizedResult?.masterPrompt || activePromptText}
                onSendToMaster={(spec) => {
                  setActivePromptText(spec);
                  setActiveMasterSubTool('structural');
                  setCurrentView('master_optimizer');
                }}
              />
            ) : currentView === 'stream_synthesis' ? (
              <StreamSynthesisWorkspace
                initialPrompt={activeSynthesizedResult?.masterPrompt || activePromptText}
                onSendToMaster={(spec) => {
                  setActivePromptText(spec);
                  setActiveMasterSubTool('stream_synthesis');
                  setCurrentView('master_optimizer');
                }}
              />
            ) : currentView === 'seo_clusters' ? (
              <SEOKGClustersWorkspace
                initialPrompt={activeSynthesizedResult?.seoKeywords?.join(', ') || activePromptText}
                onSendToMaster={(spec) => {
                  setActivePromptText(spec);
                  setActiveMasterSubTool('seo');
                  setCurrentView('master_optimizer');
                }}
              />
            ) : currentView === 'dashboard' ? (
              <DashboardView 
                onNavigateToWorkspace={(view, subTool) => {
                  if (subTool) setActiveMasterSubTool(subTool as MasterSubTool);
                  setCurrentView(view);
                }}
                onNewChat={() => {
                  setActiveSessionId(null);
                  setCurrentView('new_flow');
                }} 
                onNewChatWithPrompt={(enriched) => {
                  setPendingWorkspacePrompt({ raw: 'MindStorm Synthesized Blueprint', enriched });
                  setActivePromptText(enriched);
                  setActiveSessionId(null);
                  setCurrentView('master_optimizer');
                }}
                onSelectSession={(id) => {
                  setActiveSessionId(id);
                  setCurrentView('chat');
                }}
                userId={user?.uid}
              />
            ) : currentView === 'drive' ? (
              <div className="p-4 sm:p-6 max-w-7xl mx-auto h-full overflow-y-auto pb-20">
                <GoogleDriveManager />
              </div>
            ) : currentView === 'tasks' ? (
              <div className="p-4 sm:p-6 max-w-7xl mx-auto h-full overflow-y-auto pb-20">
                <TaskManager />
              </div>
            ) : currentView === 'docs' ? (
              <DocsView />
            ) : (
              <ChatView 
                userId={user?.uid} 
                sessionId={activeSessionId} 
                onSessionCreated={setActiveSessionId}
                initialPendingPrompt={pendingWorkspacePrompt}
                onClearPendingPrompt={() => setPendingWorkspacePrompt(null)}
              />
            )}
          </AppShell>
        )}
      </AnimatePresence>
      <HelpAssistant />
    </div>
  );
}

function HelpAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(() => localStorage.getItem('mindstorm_guide_voice') === 'true');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const { isListening, transcript, startListening, stopListening, setTranscript } = useVoice();
  const [messages, setMessages] = useState<{role: 'ai' | 'user', text: string}[]>([
    { role: 'ai', text: "Hello! I'm your MindStorm guide. Ready to explore neural synthesis? Click any feature shortcut below to hear a detailed narration." }
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const tips = [
    "🎙️ Voice Mode: MindStorm supports real-time voice-to-text. Simply tap the mic icon in the prompt input field to dictate your raw ideas, which are then enriched on the fly.",
    "🧠 Enrichment: Heuristic Prompt Enrichment takes your simple classical ideas and adds dense context, mathematical targets, and optimization goals instantly.",
    "⚙️ Diagnostics: The Diagnostics panel shows active processing speed, heuristic neural webs, system latency, and memory allocations in real-time.",
    "🌀 Neural Flows: You can create separate, independent sessions by clicking 'New Flow'. All conversation histories are automatically stored inside your MindStorm Intelligence Engine Dashboard."
  ];

  // Sync state with localStorage
  useEffect(() => {
    localStorage.setItem('mindstorm_guide_voice', String(isVoiceEnabled));
    if (!isVoiceEnabled) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [isVoiceEnabled]);

  // Cancel speech when Guide is closed
  useEffect(() => {
    if (!isOpen) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [isOpen]);

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    if (!isVoiceEnabled) {
      setIsSpeaking(false);
      return;
    }
    const cleanText = text.replace(/[🎙️🧠⚙️🌀]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.05;
    utterance.pitch = 1;
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim()) return;
    
    setMessages(prev => [...prev, { role: 'user', text: textToSend }]);
    if (!textOverride) setInput('');
    
    setTimeout(() => {
      let response = "I can guide you through MindStorm. Tap 'Voice Mode', 'Enrichment', 'Diagnostics', or 'Neural Flows' to learn more about the engine.";
      const low = textToSend.toLowerCase();
      if (low.includes('voice')) response = tips[0];
      else if (low.includes('enrich')) response = tips[1];
      else if (low.includes('diag')) response = tips[2];
      else if (low.includes('flow')) response = tips[3];
      
      setMessages(prev => [...prev, { role: 'ai', text: response }]);
      speak(response);
    }, 600);
  };

  useEffect(() => {
    if (transcript && isListening) {
      setInput(transcript);
    }
  }, [transcript, isListening]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const toggleListen = () => {
    if (isListening) {
      stopListening();
      handleSend(transcript);
      setTranscript('');
    } else {
      setTranscript('');
      startListening();
    }
  };

  const narrationChips = [
    { label: "🎙️ Voice Mode", value: "Tell me about Voice Mode" },
    { label: "🧠 Enrichment", value: "Tell me about Prompt Enrichment" },
    { label: "⚙️ Diagnostics", value: "Tell me about Diagnostics" },
    { label: "🌀 Neural Flows", value: "Tell me about Neural Flows" }
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="mb-4 w-80 bg-slate-950/85 backdrop-blur-xl border border-white/15 rounded-xl shadow-2xl overflow-hidden flex flex-col h-[450px]"
          >
            <div className="p-4 bg-indigo-600 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-white" />
                <span className="text-xs font-bold text-white uppercase tracking-widest">MindStorm Guide</span>
                {isSpeaking && (
                  <div className="flex items-center gap-[2px] h-3 ml-2">
                    {[0.6, 0.4, 0.8, 0.5, 0.7].map((delay, idx) => (
                      <motion.div
                        key={idx}
                        animate={{ height: ["20%", "100%", "20%"] }}
                        transition={{ repeat: Infinity, duration: delay, ease: "easeInOut" }}
                        className="w-[2.5px] bg-indigo-200 rounded-full"
                        style={{ height: '100%' }}
                      />
                    ))}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
                  className={`p-1 rounded transition-colors ${isVoiceEnabled ? 'text-white' : 'text-white/40'}`}
                  title={isVoiceEnabled ? "Disable Voice Output" : "Enable Voice Output"}
                >
                  {isVoiceEnabled ? <Volume2 className="w-4 h-4 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <button onClick={() => setIsOpen(false)} className="text-white opacity-60 hover:opacity-100 transition-opacity">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            {/* Messages Body */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 font-medium scroll-smooth">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3 rounded-lg text-[11px] leading-relaxed ${
                    m.role === 'user' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'bg-slate-800 text-slate-300'
                  }`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Narration Suggestion Chips */}
            <div className="px-4 py-2 bg-slate-950/40 border-t border-slate-800/50 flex flex-wrap gap-1.5 justify-center">
              {narrationChips.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(chip.value)}
                  className="px-2 py-1 bg-slate-800 hover:bg-indigo-600/30 hover:border-indigo-500/40 border border-slate-700/50 rounded-full text-[9px] font-bold text-slate-300 hover:text-indigo-200 transition-all"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Input Footer */}
            <div className="p-3 border-t border-white/10 bg-slate-950/80 backdrop-blur-md space-y-2">
              {isListening && (
                <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest animate-pulse flex items-center gap-2">
                  <Mic className="w-3 h-3" /> Listening...
                </div>
              )}
              <div className="flex gap-2">
                <button 
                  onClick={toggleListen}
                  className={`p-1.5 rounded border transition-all ${isListening ? 'bg-red-500/10 border-red-500/50 text-red-500' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'}`}
                >
                  {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                </button>
                <input 
                  type="text" 
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                  placeholder={isListening ? "Listening..." : "Ask for tips..."}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
                <button 
                  onClick={() => handleSend()}
                  className="p-1.5 bg-indigo-600 rounded text-white hover:bg-indigo-500 transition-colors"
                  title="Send"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-12 h-12 rounded-full flex items-center justify-center shadow-2xl transition-all hover:scale-110 active:scale-95 ${
          isOpen ? 'bg-slate-800 text-white' : 'bg-indigo-600 text-white animate-bounce shadow-[0_0_20px_rgba(79,70,229,0.5)]'
        }`}
      >
        <div className="relative">
          <MessageSquare className="w-6 h-6" />
          {isVoiceEnabled && (
            <motion.div 
              animate={{ scale: [1, 1.2, 1] }} 
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full border border-slate-950" 
            />
          )}
        </div>
      </button>
    </div>
  );
}

// ... LandingView and DashboardView remain mostly same but can be tweaked ...
// (I will keep them for brevity but focus on ChatView integration)

function LandingView({ onGetStarted, user }: { onGetStarted: () => void, user: any, key?: string }) {
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative overflow-hidden min-h-screen flex flex-col bg-transparent text-slate-100 selection:bg-cyan-500/30"
    >

      {/* Navigation */}
      <nav className="relative z-20 flex justify-between items-center px-6 py-6 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-tr from-cyan-500 via-indigo-600 to-amber-500 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(0,240,255,0.4)]">
            <Zap className="w-5 h-5 text-slate-950 fill-slate-950" />
          </div>
          <div>
            <span className="text-xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-cyan-200 to-amber-300">
              MindStorm
            </span>
            <span className="ml-2 text-[9px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 uppercase font-extrabold">
              v3.0 Universe Core
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={onGetStarted}
            className="px-6 py-2.5 bg-gradient-to-r from-cyan-400 via-indigo-500 to-amber-400 text-slate-950 rounded-xl text-xs font-black tracking-wider hover:scale-105 transition-all shadow-[0_0_25px_rgba(0,240,255,0.4)] uppercase"
          >
            {user ? 'ACCESS DASHBOARD' : 'LAUNCH ENGINE'}
          </button>
        </div>
      </nav>

      {/* Hero Section echoing the picture layout */}
      <main className="relative z-20 max-w-7xl mx-auto px-6 pt-6 pb-20 flex-1 flex flex-col justify-center space-y-10">
        {/* Top Header Text */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-cyan-500/10 border border-cyan-400/30 rounded-full shadow-[0_0_15px_rgba(0,240,255,0.2)]">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span className="text-[11px] font-mono uppercase tracking-widest font-black text-cyan-300">
              THE EXPANDING UNIVERSE OF MIND • HIGH DENSITY SYNTHESIS
            </span>
          </div>
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] text-white">
            Neural <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-amber-300 to-pink-500">Synthesis</span> Of All Knowledge
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto font-medium leading-relaxed">
            Where quantum mathematics, genome mapping, musical staff harmonics, and digital wireframes merge inside a high-velocity neural brain core.
          </p>
        </div>

        {/* Visual Triptych: Left (Genome/Universe of Mind) - Center (Brain in Lightbulb Core) - Right (Synthesis of All Knowledge) */}
        <div className="grid lg:grid-cols-12 gap-6 items-center">
          {/* Left Column Card: The Expanding Universe of Mind */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-3 p-5 rounded-2xl bg-slate-950/25 border border-cyan-500/30 shadow-[0_0_30px_rgba(0,240,255,0.15)] space-y-4 backdrop-blur-md"
          >
            <div className="flex items-center gap-2.5 text-cyan-400 border-b border-cyan-500/20 pb-3">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/20 flex items-center justify-center font-mono font-bold text-xs">🧬</div>
              <span className="text-xs font-black uppercase tracking-widest text-cyan-300">GENOME MATRIX</span>
            </div>
            <h2 className="text-lg font-black tracking-tight text-white uppercase leading-snug">
              THE EXPANDING UNIVERSE OF MIND
            </h2>
            <div className="text-[11px] font-mono text-slate-300 space-y-2 leading-relaxed">
              <p className="text-amber-400 font-bold">∫ Fx (dv/dsc) • T = 2</p>
              <p className="text-slate-400">Contextual DNA strand mapping with quantum prime factorization targets.</p>
              <div className="pt-2 flex flex-wrap gap-1">
                <span className="px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/30 rounded text-[9px] text-cyan-300 font-bold">☯ Yin-Yang</span>
                <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/30 rounded text-[9px] text-amber-300 font-bold">🔑 Key Node</span>
                <span className="px-2 py-0.5 bg-pink-500/10 border border-pink-500/30 rounded text-[9px] text-pink-300 font-bold">🌀 Fibonacci</span>
              </div>
            </div>
          </motion.div>

          {/* Center Column: Animated Brain Lightbulb Interactive Core */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-6 space-y-4"
          >
            <BrainstormVisualizer isEnriching={false} densityMultiplier={3.2} className="h-80 sm:h-96" />

            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <button 
                onClick={onGetStarted}
                className="group px-8 py-4 bg-gradient-to-r from-cyan-500 via-indigo-600 to-amber-500 rounded-xl font-black text-sm text-slate-950 flex items-center gap-3 hover:scale-105 transition-all shadow-[0_0_35px_rgba(0,240,255,0.5)] uppercase tracking-wider"
              >
                INITIALIZE NEURAL FLOW
                <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => setIsDemoOpen(true)}
                className="px-8 py-4 bg-slate-950/90 border border-amber-500/40 rounded-xl font-black text-sm text-amber-300 hover:bg-amber-500/10 hover:border-amber-400 transition-all shadow-lg uppercase tracking-wider"
              >
                ENGAGE COGNITIVE DEMO
              </button>
            </div>
          </motion.div>

          {/* Right Column Card: Neural Synthesis of All Knowledge */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-3 p-5 rounded-2xl bg-slate-950/25 border border-amber-500/30 shadow-[0_0_30px_rgba(255,153,0,0.15)] space-y-4 backdrop-blur-md"
          >
            <div className="flex items-center gap-2.5 text-amber-400 border-b border-amber-500/20 pb-3">
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 flex items-center justify-center font-mono font-bold text-xs">𝄞</div>
              <span className="text-xs font-black uppercase tracking-widest text-amber-300">HARMONIC GLOBE</span>
            </div>
            <h2 className="text-lg font-black tracking-tight text-white uppercase leading-snug">
              NEURAL SYNTHESIS OF ALL KNOWLEDGE
            </h2>
            <div className="text-[11px] font-mono text-slate-300 space-y-2 leading-relaxed">
              <p className="text-cyan-400 font-bold">♩♪♫♬ • Digital Circuit Globe</p>
              <p className="text-slate-400">Synthesizing audio harmonics, sacred geometry, and worldwide node clusters.</p>
              <div className="pt-2 flex flex-wrap gap-1">
                <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/30 rounded text-[9px] text-amber-300 font-bold">🌐 Wireframe Globe</span>
                <span className="px-2 py-0.5 bg-purple-500/10 border border-purple-500/30 rounded text-[9px] text-purple-300 font-bold">📐 Icosahedron</span>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      <AnimatePresence>
        {isDemoOpen && (
          <CognitiveCoreDemo key="cognitive-demo" onClose={() => setIsDemoOpen(false)} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function AppShell({ 
  children, 
  isSidebarOpen, 
  setIsSidebarOpen,
  currentView,
  setCurrentView,
  user,
  logout,
  activeSessionId,
  setActiveSessionId
}: { 
  children: React.ReactNode;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (b: boolean) => void;
  currentView: AppView;
  setCurrentView: (s: AppView) => void;
  user: any;
  logout: () => void;
  activeSessionId: string | null;
  setActiveSessionId: (id: string | null) => void;
  key?: string;
}) {
  const { sessions } = useChat(user?.uid, activeSessionId);

  return (
    <div className="flex h-screen overflow-hidden bg-transparent text-slate-200 relative">
      {/* Sidebar: Left */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 256 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="w-64 flex-none border-r border-white/10 bg-slate-950/30 backdrop-blur-md flex flex-col transition-all duration-300 z-20"
      >
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-gradient-to-tr from-cyan-500 via-indigo-600 to-amber-500 rounded flex items-center justify-center shadow-[0_0_15px_rgba(0,240,255,0.4)]">
              <Zap className="w-5 h-5 text-slate-950 fill-slate-950" />
            </div>
            <span className="font-bold text-sm tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">MindStorm v3</span>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="hover:bg-slate-800 p-1 rounded transition-colors text-slate-500">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex-1 space-y-6">
          <section>
            <button 
              onClick={() => {
                setActiveSessionId(null);
                setCurrentView('new_flow');
              }}
              className={`w-full mb-4 flex items-center gap-3 px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(0,240,255,0.2)] ${currentView === 'new_flow' ? 'bg-gradient-to-r from-cyan-400 to-indigo-600 text-slate-950 shadow-cyan-500/30' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'}`}
            >
              <Sparkles className="w-4 h-4" />
              NEW FLOW
            </button>
            
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Workspaces Matrix</h3>
            <div className="space-y-1">
              <button 
                onClick={() => setCurrentView('new_flow')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition-all text-left ${currentView === 'new_flow' ? 'bg-cyan-500/15 text-cyan-300 font-bold border border-cyan-500/30' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                <Sparkles className="w-4 h-4 shrink-0 text-cyan-400" />
                New Flow (Intake)
              </button>
              <button 
                onClick={() => setCurrentView('master_optimizer')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition-all text-left ${currentView === 'master_optimizer' ? 'bg-cyan-500/15 text-cyan-300 font-bold border border-cyan-500/30' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                <Layers className="w-4 h-4 shrink-0 text-cyan-400" />
                Master Optimizer (7 Tools)
              </button>
              <button 
                onClick={() => setCurrentView('structural')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition-all text-left ${currentView === 'structural' ? 'bg-indigo-500/15 text-indigo-300 font-bold border border-indigo-500/30' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                <Shield className="w-4 h-4 shrink-0 text-indigo-400" />
                Structural Analysis
              </button>
              <button 
                onClick={() => setCurrentView('stream_synthesis')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition-all text-left ${currentView === 'stream_synthesis' ? 'bg-amber-500/15 text-amber-300 font-bold border border-amber-500/30' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                <Cpu className="w-4 h-4 shrink-0 text-amber-400" />
                Stream Synthesis & Logs
              </button>
              <button 
                onClick={() => setCurrentView('seo_clusters')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition-all text-left ${currentView === 'seo_clusters' ? 'bg-emerald-500/15 text-emerald-300 font-bold border border-emerald-500/30' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                <Network className="w-4 h-4 shrink-0 text-emerald-400" />
                SEO KG Clusters
              </button>
              <button 
                onClick={() => setCurrentView('dashboard')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition-all text-left ${currentView === 'dashboard' ? 'bg-indigo-500/10 text-indigo-400 font-bold border border-indigo-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                <History className="w-4 h-4 shrink-0" />
                Analytics Tab
              </button>
              <button 
                onClick={() => setCurrentView('drive')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition-all text-left ${currentView === 'drive' ? 'bg-cyan-500/10 text-cyan-400 font-bold border border-cyan-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                <Folder className="w-4 h-4 shrink-0" />
                Google Drive & Docs
              </button>
              <button 
                onClick={() => setCurrentView('tasks')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition-all text-left ${currentView === 'tasks' ? 'bg-indigo-500/10 text-indigo-400 font-bold border border-indigo-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
              >
                <CheckSquare className="w-4 h-4 shrink-0" />
                Google Tasks
              </button>
              <div className="mt-4 space-y-1">
                {sessions.map(session => (
                  <button 
                    key={session.id}
                    onClick={() => {
                      setActiveSessionId(session.id);
                      setCurrentView('chat');
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded text-xs border transition-all text-left truncate ${activeSessionId === session.id ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300 font-bold' : 'border-transparent text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                  >
                    <MessageSquare className="w-4 h-4 shrink-0 opacity-50" />
                    {session.title}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Engine Context</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2 px-3 py-1 text-[10px] text-slate-400">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                <span>Status: Optimized</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1 text-[10px] text-slate-400">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                <span>Latency: 14ms</span>
              </div>
            </div>
          </section>
        </div>

        <div className="p-4 border-t border-white/10 bg-slate-950/30">
          <div className="flex items-center gap-3 mb-4">
             <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-[10px] font-bold text-white shadow-lg overflow-hidden">
                {user?.photoURL ? <img src={user.photoURL} alt="" /> : 'US'}
             </div>
             <div className="text-[10px] overflow-hidden">
                <p className="font-bold text-slate-200 truncate">{user?.displayName || 'Operator'}</p>
                <p className="text-indigo-400 font-medium">Enterprise Access</p>
             </div>
          </div>
          <div className="flex gap-1">
            <button className="flex-1 p-2 bg-slate-900 hover:bg-slate-800 rounded transition-colors text-slate-500 hover:text-slate-200" title="Settings">
              <Settings className="w-4 h-4 mx-auto" />
            </button>
            <button 
              onClick={logout}
              className="flex-1 p-2 bg-slate-900 hover:bg-red-900/20 rounded transition-colors text-slate-500 hover:text-red-400"
              title="Terminate"
            >
              <LogOut className="w-4 h-4 mx-auto" />
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        <header className="h-14 flex items-center justify-between px-6 border-b border-white/10 bg-slate-950/25 backdrop-blur-md z-20">
          <div className="flex items-center gap-4 sm:gap-6 overflow-hidden">
            {!isSidebarOpen && (
              <button onClick={() => setIsSidebarOpen(true)} className="p-1 hover:bg-slate-800 rounded text-indigo-500 mr-2 shrink-0">
                <Menu className="w-5 h-5" />
              </button>
            )}
            <nav className="flex gap-4 sm:gap-6 text-[10px] uppercase tracking-widest font-bold text-slate-500 overflow-x-auto no-scrollbar py-1">
              <span 
                className={`cursor-pointer transition-colors pb-4 mt-4 border-b-2 whitespace-nowrap ${currentView === 'new_flow' ? 'text-white border-cyan-400 font-black' : 'border-transparent hover:text-white'}`} 
                onClick={() => setCurrentView('new_flow')}
              >
                ✨ New Flow
              </span>
              <span 
                className={`cursor-pointer transition-colors pb-4 mt-4 border-b-2 whitespace-nowrap ${currentView === 'master_optimizer' ? 'text-cyan-300 border-cyan-400 font-black' : 'border-transparent hover:text-white'}`} 
                onClick={() => setCurrentView('master_optimizer')}
              >
                Master Optimizer
              </span>
              <span 
                className={`cursor-pointer transition-colors pb-4 mt-4 border-b-2 whitespace-nowrap ${currentView === 'structural' ? 'text-indigo-300 border-indigo-400 font-black' : 'border-transparent hover:text-white'}`} 
                onClick={() => setCurrentView('structural')}
              >
                Structural Analysis
              </span>
              <span 
                className={`cursor-pointer transition-colors pb-4 mt-4 border-b-2 whitespace-nowrap ${currentView === 'stream_synthesis' ? 'text-amber-300 border-amber-400 font-black' : 'border-transparent hover:text-white'}`} 
                onClick={() => setCurrentView('stream_synthesis')}
              >
                Stream Synthesis
              </span>
              <span 
                className={`cursor-pointer transition-colors pb-4 mt-4 border-b-2 whitespace-nowrap ${currentView === 'seo_clusters' ? 'text-emerald-300 border-emerald-400 font-black' : 'border-transparent hover:text-white'}`} 
                onClick={() => setCurrentView('seo_clusters')}
              >
                SEO KG Clusters
              </span>
              <span 
                className={`cursor-pointer transition-colors pb-4 mt-4 border-b-2 whitespace-nowrap ${currentView === 'dashboard' ? 'text-white border-indigo-500 font-black' : 'border-transparent hover:text-white'}`} 
                onClick={() => setCurrentView('dashboard')}
              >
                Analytics
              </span>
              <span 
                className={`cursor-pointer transition-colors pb-4 mt-4 border-b-2 whitespace-nowrap ${currentView === 'drive' ? 'text-cyan-400 border-cyan-400' : 'border-transparent hover:text-white'}`} 
                onClick={() => setCurrentView('drive')}
              >
                Google Drive
              </span>
              <span 
                className={`cursor-pointer transition-colors pb-4 mt-4 border-b-2 whitespace-nowrap ${currentView === 'tasks' ? 'text-indigo-400 border-indigo-500' : 'border-transparent hover:text-white'}`} 
                onClick={() => setCurrentView('tasks')}
              >
                Google Tasks
              </span>
              <span 
                className={`cursor-pointer transition-colors pb-4 mt-4 border-b-2 whitespace-nowrap ${currentView === 'docs' ? 'text-white border-indigo-500' : 'border-transparent hover:text-white'}`} 
                onClick={() => setCurrentView('docs')}
              >
                Docs
              </span>
            </nav>
          </div>
          <div className="flex items-center gap-3 shrink-0">
             <div className="text-[10px] bg-slate-900 px-2.5 py-1 rounded border border-slate-800 text-slate-400 font-mono hidden sm:block">
               SYS_UPTIME: <span className="text-green-400">99.9%</span>
             </div>
             <button 
               onClick={() => {
                setActiveSessionId(null);
                setCurrentView('new_flow');
               }}
               className="px-3.5 py-1.5 bg-gradient-to-r from-cyan-400 to-indigo-600 hover:opacity-90 rounded-xl text-xs font-black text-slate-950 transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)] uppercase tracking-wider"
              >
                NEW FLOW
              </button>
          </div>
        </header>

        <div className="flex-1 overflow-hidden">
          {children}
        </div>
      </main>

      {/* Sidebar: Right (Diagnostics) */}
      <aside className="w-72 flex-none border-l border-white/10 bg-slate-950/25 backdrop-blur-md hidden lg:flex flex-col overflow-hidden z-20">
        <div className="p-4 border-b border-white/10">
           <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Engine Diagnostics</h2>
        </div>
        <div className="flex-1 p-4 space-y-6 overflow-y-auto">
          {/* Performance Metric */}
          <div className="bg-slate-950/30 backdrop-blur-md border border-white/10 rounded-lg p-4">
            <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Synthesis Speed</p>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-mono font-bold text-indigo-400">+80%</span>
              <span className="text-[10px] text-green-500 pb-1">▲ peak</span>
            </div>
            <div className="mt-3 h-1 w-full bg-slate-700 rounded-full overflow-hidden">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: "80%" }}
                 className="h-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]" 
               />
            </div>
          </div>

          {/* Grid Viz */}
          <div>
            <p className="text-[10px] text-slate-500 uppercase font-bold mb-3">Heuristic Web</p>
            <div className="grid grid-cols-6 gap-1 h-32">
              {Array.from({ length: 18 }).map((_, i) => (
                <div 
                  key={i} 
                  className="rounded border border-indigo-500/20"
                  style={{ 
                    backgroundColor: `rgba(79, 70, 229, ${Math.random() * 0.4 + 0.1})`,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Feature List */}
          <div className="space-y-4">
            <div className="flex gap-3 items-start">
              <div className="mt-1 w-4 h-4 rounded bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
              </div>
              <div className="text-[10px]">
                <p className="font-bold text-slate-200 uppercase tracking-tight">Contextual Refinement</p>
                <p className="text-slate-500">Recursive logic mapping engaged.</p>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <div className="mt-1 w-4 h-4 rounded bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
              </div>
              <div className="text-[10px]">
                <p className="font-bold text-slate-200 uppercase tracking-tight">Sonic Transcription</p>
                <p className="text-slate-500">Real-time voice-to-enrichment active.</p>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <div className="mt-1 w-4 h-4 rounded bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
              </div>
              <div className="text-[10px]">
                <p className="font-bold text-cyan-300 uppercase tracking-tight">OBS Desktop Audio</p>
                <p className="text-slate-500">System sound & tab capture mixer online.</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-4 bg-indigo-900/10 border-t border-slate-800">
           <div className="flex justify-between text-[10px] text-slate-500 font-bold mb-2">
             <span>TOKEN USAGE</span>
             <span>2.4k / 50k</span>
           </div>
           <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-slate-600 w-[5%]" />
           </div>
        </div>
      </aside>
    </div>
  );
}

function DashboardView({ 
  onNavigateToWorkspace,
  onNewChat, 
  onNewChatWithPrompt, 
  onSelectSession, 
  userId 
}: { 
  onNavigateToWorkspace?: (dest: AppView, subTool?: string) => void;
  onNewChat: () => void;
  onNewChatWithPrompt?: (enriched: string) => void;
  onSelectSession: (id: string) => void;
  userId?: string;
}) {
  const { sessions } = useChat(userId, null);

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto h-full overflow-y-auto space-y-10 pb-20">
      {/* 4 Dedicated Workspace Launch Boxes */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <h2 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              MindStorm Neural Workspaces // Launchpad Matrix
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Access each dedicated workspace with specialized tool functions.
            </p>
          </div>
          <span className="text-[10px] font-mono text-cyan-400 font-bold px-2.5 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/40 shadow-sm">
            4 DEDICATED WORKSPACES
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Box 1: Master Prompt Optimizer */}
          <div className="p-5 rounded-2xl bg-slate-950/40 backdrop-blur-md border border-cyan-500/30 hover:border-cyan-400/60 shadow-xl transition-all space-y-3 relative group">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-400/30">
                FLAGSHIP
              </span>
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Master Prompt Optimizer</h3>
              <p className="text-[10px] text-slate-400 mt-1">
                WhisperFlow on steroids: Synthesizes production prompts across 7 sub-disciplines:
              </p>
            </div>
            {/* The 7 sub-modules */}
            <div className="flex flex-wrap gap-1 text-[9px] font-mono text-slate-400 pt-1">
              {[
                { id: 'code', label: 'Code' },
                { id: 'arch_audit', label: 'Arch Audit' },
                { id: 'structural', label: 'Structural' },
                { id: 'stream_synthesis', label: 'Stream' },
                { id: 'raw_data', label: 'Raw Data' },
                { id: 'seo', label: 'SEO' },
                { id: 'kg_clusters', label: 'KG Clusters' }
              ].map(sub => (
                <button
                  key={sub.id}
                  onClick={() => onNavigateToWorkspace?.('master_optimizer', sub.id)}
                  className="px-1.5 py-0.5 bg-slate-900 hover:bg-cyan-500 hover:text-slate-950 rounded border border-white/5 transition-colors"
                >
                  • {sub.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => onNavigateToWorkspace?.('master_optimizer')}
              className="w-full py-2 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md group-hover:shadow-[0_0_15px_rgba(0,240,255,0.4)]"
            >
              <span>OPEN WORKSPACE</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Box 2: Structural Analysis */}
          <div className="p-5 rounded-2xl bg-slate-950/40 backdrop-blur-md border border-indigo-500/30 hover:border-indigo-400/60 shadow-xl transition-all space-y-3 relative group">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-400/40 flex items-center justify-center">
                <Shield className="w-4 h-4" />
              </div>
              <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-400/30">
                AUDIT
              </span>
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Structural Analysis</h3>
              <p className="text-[10px] text-slate-400 mt-1">
                Deconstructs AST component trees, cyclomatic complexity, and security guardrails.
              </p>
            </div>
            <div className="text-[10px] font-mono text-indigo-300 pt-1">
              Topological health score: 95%
            </div>
            <button
              onClick={() => onNavigateToWorkspace?.('structural')}
              className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md group-hover:shadow-[0_0_15px_rgba(99,102,241,0.4)]"
            >
              <span>OPEN WORKSPACE</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Box 3: Stream Synthesis */}
          <div className="p-5 rounded-2xl bg-slate-950/40 backdrop-blur-md border border-amber-500/30 hover:border-amber-400/60 shadow-xl transition-all space-y-3 relative group">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/40 flex items-center justify-center">
                <Cpu className="w-4 h-4" />
              </div>
              <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-400/30">
                TELEMETRY
              </span>
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Stream Synthesis</h3>
              <p className="text-[10px] text-slate-400 mt-1">
                Real-time multi-threaded log reducer, anomaly isolate, and raw data parser.
              </p>
            </div>
            <div className="text-[10px] font-mono text-amber-300 pt-1">
              Throughput: 1.4k events/sec
            </div>
            <button
              onClick={() => onNavigateToWorkspace?.('stream_synthesis')}
              className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md group-hover:shadow-[0_0_15px_rgba(245,158,11,0.4)]"
            >
              <span>OPEN WORKSPACE</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Box 4: SEO KG Clusters */}
          <div className="p-5 rounded-2xl bg-slate-950/40 backdrop-blur-md border border-emerald-500/30 hover:border-emerald-400/60 shadow-xl transition-all space-y-3 relative group">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 flex items-center justify-center">
                <Network className="w-4 h-4" />
              </div>
              <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-400/30">
                ONTOLOGY
              </span>
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">SEO KG Clusters</h3>
              <p className="text-[10px] text-slate-400 mt-1">
                Knowledge Graph node clusters, semantic search intent, and Schema.org builder.
              </p>
            </div>
            <div className="text-[10px] font-mono text-emerald-300 pt-1">
              Topical Density: 3 Clusters
            </div>
            <button
              onClick={() => onNavigateToWorkspace?.('seo_clusters')}
              className="w-full py-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md group-hover:shadow-[0_0_15px_rgba(16,185,129,0.4)]"
            >
              <span>OPEN WORKSPACE</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Cordoned Off MindStorm Intelligence Engine Module */}
      <MindStormIntelligenceEngine 
        onNewChatWithPrompt={(enriched) => {
          if (onNewChatWithPrompt) {
            onNewChatWithPrompt(enriched);
          } else {
            onNewChat();
          }
        }} 
      />

      {/* Google Drive & Picker Explorer */}
      <GoogleDriveManager />

      {/* Task Manager Module */}
      <TaskManager />

      {/* Knowledge Base History */}
      <div className="chrome-card rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
            <History className="w-4 h-4 text-cyan-400" />
            MindStorm Session History & Knowledge Base
          </h3>
          <span className="text-[10px] text-slate-500 font-mono">Sessions: {sessions.length}</span>
        </div>
        <div className="space-y-2.5">
          {sessions.length === 0 ? (
            <div className="text-center py-10 text-slate-400 font-mono text-[10px] uppercase tracking-widest bg-slate-950/30 backdrop-blur-md rounded-xl border border-white/10">
              No active session streams logged in neural memory.
            </div>
          ) : (
            sessions.slice(0, 8).map(session => (
              <div key={session.id} className="flex items-center justify-between p-3.5 bg-slate-950/30 backdrop-blur-md rounded-xl border border-white/10 hover:border-cyan-500/40 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="w-9 h-9 rounded-lg bg-slate-800/80 border border-slate-700/60 flex items-center justify-center text-slate-400 group-hover:text-cyan-400 group-hover:border-cyan-500/40 transition-all">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-200 group-hover:text-white transition-colors">{session.title}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[8px] bg-cyan-500/10 text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-500/20 uppercase tracking-wider font-extrabold">Encrypted Stream</span>
                      <span className="text-[9px] text-slate-500 font-mono">{new Date(session.updatedAt).toLocaleDateString()} // {new Date(session.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => onSelectSession(session.id)}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-cyan-500 text-slate-200 hover:text-slate-950 rounded-lg text-[10px] font-extrabold transition-all uppercase tracking-wider shadow-md"
                >
                  Resume Flow
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function ChatView({ 
  userId, 
  sessionId, 
  onSessionCreated,
  initialPendingPrompt,
  onClearPendingPrompt
}: { 
  userId?: string, 
  sessionId: string | null, 
  onSessionCreated: (id: string) => void,
  initialPendingPrompt?: { raw: string; enriched: string } | null,
  onClearPendingPrompt?: () => void
}) {
  const { messages, sendMessage, isLoading, isEnriching, clearChat } = useChat(userId, sessionId);
  const { isListening, transcript, startListening, stopListening, setTranscript } = useVoice();
  const [input, setInput] = useState('');
  const [autoEnrich, setAutoEnrich] = useState(true);
  const [isEnhancingInput, setIsEnhancingInput] = useState(false);
  const [enhancedNotification, setEnhancedNotification] = useState<string | null>(null);
  const [showOBSMixer, setShowOBSMixer] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  
  const [isChatVoiceEnabled, setIsChatVoiceEnabled] = useState(() => localStorage.getItem('mindstorm_chat_voice') === 'true');
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [attachedFileType, setAttachedFileType] = useState<'video' | 'document' | null>(null);
  const [processingMedia, setProcessingMedia] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [generatingVariationForId, setGeneratingVariationForId] = useState<string | null>(null);

  const prevMessagesLength = useRef(messages.length);

  // Handle incoming enriched prompt from Dashboard MindStorm module
  useEffect(() => {
    if (initialPendingPrompt && userId) {
      sendMessage(
        initialPendingPrompt.raw,
        sessionId,
        false,
        undefined,
        initialPendingPrompt.enriched
      );
      onClearPendingPrompt?.();
    }
  }, [initialPendingPrompt, userId, sessionId, sendMessage, onClearPendingPrompt]);

  useEffect(() => {
    localStorage.setItem('mindstorm_chat_voice', String(isChatVoiceEnabled));
    if (!isChatVoiceEnabled) {
      window.speechSynthesis.cancel();
    }
  }, [isChatVoiceEnabled]);

  useEffect(() => {
    if (messages.length > prevMessagesLength.current) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === 'assistant' && isChatVoiceEnabled && !isLoading && !isEnriching) {
        window.speechSynthesis.cancel();
        // Speak response conversational summary cleanly
        const textToSpeak = lastMessage.content.replace(/```[\s\S]*?```/g, '').slice(0, 300);
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.rate = 1.05;
        utterance.pitch = 1;
        window.speechSynthesis.speak(utterance);
      }
    }
    prevMessagesLength.current = messages.length;
  }, [messages, isChatVoiceEnabled, isLoading, isEnriching]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isEnriching, isLoading, processingMedia]);

  useEffect(() => {
    if (transcript) {
      setInput(transcript);
    }
  }, [transcript]);

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAttachedFile(file);
      setAttachedFileType('video');
    }
  };

  const handleDocSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAttachedFile(file);
      setAttachedFileType('document');
    }
  };

  const removeAttachment = () => {
    setAttachedFile(null);
    setAttachedFileType(null);
    if (videoInputRef.current) videoInputRef.current.value = '';
    if (docInputRef.current) docInputRef.current.value = '';
  };

  const handleEnhanceCurrentInput = async () => {
    if (!input.trim() || isEnhancingInput) return;
    setIsEnhancingInput(true);
    try {
      const enhanced = await enhancePromptText(input);
      setInput(enhanced);
      setEnhancedNotification("MASTER PROMPT OPTIMIZED (WHISPERFLOW ON STEROIDS)");
      setTimeout(() => setEnhancedNotification(null), 3500);
    } catch {
      // Graceful fallback
    } finally {
      setIsEnhancingInput(false);
    }
  };

  const handleSend = async (overrideContent?: string) => {
    const rawContent = overrideContent || input;
    if (!rawContent.trim() && !attachedFile) return;

    const content = rawContent;
    const fileToProcess = attachedFile;
    const typeToProcess = attachedFileType;

    setInput('');
    setTranscript('');
    removeAttachment();

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    if (fileToProcess && typeToProcess === 'video') {
      setProcessingMedia(true);
      try {
        const videoResult = await runMindStormVideoEnrichment(fileToProcess, content);
        const attachmentMeta: MessageAttachment = {
          name: fileToProcess.name,
          type: 'video',
          sizeFormatted: `${(fileToProcess.size / (1024 * 1024)).toFixed(1)}MB`
        };

        const newSessionId = await sendMessage(
          content || `Analyze video: ${fileToProcess.name}`,
          sessionId,
          false,
          attachmentMeta,
          videoResult.enrichedPrompt
        );

        if (newSessionId && !sessionId) {
          onSessionCreated(newSessionId);
        }
      } catch {
        // Fallback already handled within processing pipeline
      } finally {
        setProcessingMedia(false);
      }
    } else if (fileToProcess && typeToProcess === 'document') {
      setProcessingMedia(true);
      try {
        const docResult = await runMindStormDocumentEnrichment(fileToProcess, content);
        const attachmentMeta: MessageAttachment = {
          name: fileToProcess.name,
          type: fileToProcess.type === 'application/pdf' ? 'pdf' : 'document',
          sizeFormatted: `${(fileToProcess.size / 1024).toFixed(1)}KB`
        };

        const newSessionId = await sendMessage(
          content || `Analyze document: ${fileToProcess.name}`,
          sessionId,
          false,
          attachmentMeta,
          docResult.enrichedPrompt
        );

        if (newSessionId && !sessionId) {
          onSessionCreated(newSessionId);
        }
      } catch {
        // Fallback already handled within processing pipeline
      } finally {
        setProcessingMedia(false);
      }
    } else {
      const newSessionId = await sendMessage(content, sessionId, autoEnrich);
      if (newSessionId && !sessionId) {
        onSessionCreated(newSessionId);
      }
    }
  };

  const handleGenerateVariation = async (
    messageId: string, 
    originalPromptContent: string, 
    style: 'technical' | 'creative' | 'concise' | 'seo_extreme' | 'executive'
  ) => {
    setGeneratingVariationForId(messageId);
    try {
      const variationResult = await runMindStormPromptVariations(originalPromptContent, style);
      const styleLabels = {
        technical: '⚡ Technical Architecture',
        creative: '🎨 Creative Conceptual',
        concise: '⚡ Concise 1-Paragraph',
        executive: '👔 Executive 1-Pager',
        seo_extreme: '🌐 SEO & KG Extreme Strike'
      };

      await sendMessage(
        `Generate Variation: ${styleLabels[style]}`,
        sessionId,
        false,
        undefined,
        variationResult
      );
    } catch {
      // Graceful fallback
    } finally {
      setGeneratingVariationForId(null);
    }
  };

  const handleCopyPromptText = (text: string, id: string) => {
    // Extract master prompt or code block if available
    const master = extractMasterPrompt(text);
    const codeMatch = text.match(/```[\s\S]*?\n([\s\S]*?)```/);
    const cleanText = master || (codeMatch ? codeMatch[1].trim() : text);
    navigator.clipboard.writeText(cleanText);
    setCopiedMessageId(id);
    setTimeout(() => setCopiedMessageId(null), 2000);
  };

  const toggleVoice = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="flex flex-col h-full bg-transparent relative">
      {/* Hidden File Inputs */}
      <input 
        type="file" 
        ref={videoInputRef}
        accept=".mp4,video/mp4,video/*"
        onChange={handleVideoSelect}
        className="hidden"
      />
      <input 
        type="file" 
        ref={docInputRef}
        accept=".pdf,.txt,.md,.doc,.docx,.csv,.json"
        onChange={handleDocSelect}
        className="hidden"
      />

      {/* Messages Scroll Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scroll-smooth"
      >
        <div className="max-w-4xl mx-auto space-y-6 pb-24">
          {messages.length === 0 && !isEnriching && !isLoading && !processingMedia && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-12 text-center p-8 rounded-3xl bg-slate-900/40 border border-slate-800 shadow-[0_0_50px_rgba(0,0,0,0.5)] max-w-xl mx-auto space-y-4"
            >
              <div className="w-16 h-16 bg-indigo-600/20 border border-indigo-500/30 rounded-2xl flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(99,102,241,0.3)]">
                <Sparkles className="w-8 h-8 text-indigo-400 animate-pulse" />
              </div>
              <h2 className="text-2xl font-black tracking-tight text-white uppercase">MindStorm Neural Studio</h2>
              <p className="text-slate-400 text-xs font-medium leading-relaxed">
                Welcome to your conversational prompt workspace. Ask questions, dictate ideas by voice, or attach <span className="text-cyan-400 font-bold">.MP4 video files</span> and <span className="text-amber-400 font-bold">PDF/documents</span> for instant deep multimodal prompt enrichment.
              </p>
              
              <div className="pt-2 flex flex-wrap justify-center gap-2">
                <button 
                  onClick={() => videoInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold flex items-center gap-2 hover:bg-cyan-500/20 transition-all shadow-md"
                >
                  <FileVideo className="w-4 h-4 text-cyan-400" /> Upload Video (.mp4)
                </button>
                <button 
                  onClick={() => docInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-2 hover:bg-amber-500/20 transition-all shadow-md"
                >
                  <FileText className="w-4 h-4 text-amber-400" /> Upload PDF / Document
                </button>
              </div>

              {/* Instant Prompt Seeds */}
              <div className="pt-4 border-t border-slate-800/60 max-w-lg mx-auto">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2.5">
                  ⚡ Instant Prompt Enrichment Seeds:
                </span>
                <div className="grid sm:grid-cols-2 gap-2 text-left">
                  {[
                    { 
                      label: "⚡ Shor's Algorithm & RSA", 
                      desc: "Quantum Cryptanalysis Blueprint", 
                      prompt: "Explain Shor's quantum algorithm and its impact on modern RSA encryption." 
                    },
                    { 
                      label: "🌐 WebSockets Realtime Canvas", 
                      desc: "CRDTs & Sub-16ms State Sync", 
                      prompt: "Design a real-time collaborative canvas with WebSockets, optimistic UI updates, and conflict resolution." 
                    },
                    { 
                      label: "🧠 Neural Vector Indexing", 
                      desc: "HNSW & Hybrid RAG Retrieval", 
                      prompt: "Build a high-performance vector database indexing strategy for multimodal LLM search." 
                    },
                    { 
                      label: "🛡️ Microservices Concurrency", 
                      desc: "Deadlock Hazards & Fault Tolerance", 
                      prompt: "Audit this distributed microservices event bus for race conditions, deadlock hazards, and memory leaks." 
                    }
                  ].map((seed, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setInput(seed.prompt);
                        handleSend(seed.prompt);
                      }}
                      className="p-2.5 rounded-xl bg-slate-950/40 hover:bg-slate-900/80 border border-white/10 hover:border-cyan-500/40 transition-all text-left group backdrop-blur-sm shadow-md"
                    >
                      <div className="text-[11px] font-bold text-slate-200 group-hover:text-cyan-300 transition-colors">
                        {seed.label}
                      </div>
                      <div className="text-[9px] text-slate-500 font-mono truncate">
                        {seed.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {messages.map((m) => (
            <motion.div 
              key={m.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 350, damping: 26 }}
              className={`flex gap-4 group ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'assistant' && (
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-700 flex-none flex items-center justify-center text-white font-black text-xs shadow-[0_0_15px_rgba(99,102,241,0.4)]">
                  <Zap className="w-5 h-5" />
                </div>
              )}
              
              <div className={`space-y-3 max-w-3xl ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                {m.role === 'assistant' && (
                  <div className="flex items-center gap-2.5">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 uppercase tracking-widest font-black">
                      MindStorm Neural Synthesis
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">LATENCY: 14ms</span>
                  </div>
                )}
                
                <div className={`p-5 rounded-2xl border text-sm leading-relaxed shadow-xl ${
                  m.role === 'user' 
                    ? 'bg-indigo-950/40 border-indigo-500/40 text-slate-100 rounded-tr-none backdrop-blur-md' 
                    : 'bg-slate-950/35 border-white/10 text-slate-200 rounded-tl-none backdrop-blur-md'
                }`}>
                  {/* File Attachment Chip in User Message */}
                  {m.attachment && (
                    <div className="mb-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/60 backdrop-blur-sm border border-cyan-500/40 text-cyan-300 font-mono text-xs font-bold shadow-inner">
                      {m.attachment.type === 'video' ? <FileVideo className="w-4 h-4 text-cyan-400" /> : <FileText className="w-4 h-4 text-amber-400" />}
                      <span>{m.attachment.name}</span>
                      <span className="text-[9px] opacity-60">({m.attachment.sizeFormatted})</span>
                    </div>
                  )}

                  {/* Message Content */}
                  <div className="whitespace-pre-wrap space-y-3">
                    {m.content}
                  </div>
                </div>

                {/* Assistant Toolbar & Rapid Variations */}
                {m.role === 'assistant' && (
                  <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider mr-1 flex items-center gap-1">
                        <Sliders className="w-3 h-3 text-cyan-400" /> Rapid Variations:
                      </span>
                      
                      {(['technical', 'creative', 'concise', 'executive', 'seo_extreme'] as const).map((style) => (
                        <button
                          key={style}
                          disabled={generatingVariationForId === m.id}
                          onClick={() => handleGenerateVariation(m.id, m.content, style)}
                          className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-slate-300 text-[10px] font-mono font-bold uppercase transition-all flex items-center gap-1"
                        >
                          {style === 'technical' && '⚡ Tech'}
                          {style === 'creative' && '🎨 Creative'}
                          {style === 'concise' && '⚡ Concise'}
                          {style === 'executive' && '👔 Executive'}
                          {style === 'seo_extreme' && '🌐 SEO'}
                        </button>
                      ))}
                    </div>

                    <button 
                      onClick={() => handleCopyPromptText(m.content, m.id)}
                      className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-cyan-500 text-slate-300 hover:text-slate-950 border border-slate-800 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all"
                    >
                      {copiedMessageId === m.id ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedMessageId === m.id ? 'COPIED MASTER PROMPT' : 'COPY PROMPT'}
                    </button>
                  </div>
                )}
              </div>

              {m.role === 'user' && (
                <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex-none flex items-center justify-center text-slate-300 font-bold text-xs shadow-md">
                  US
                </div>
              )}
            </motion.div>
          ))}

          {(isEnriching || isLoading || processingMedia) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-4 items-center"
            >
              <div className="w-9 h-9 rounded-xl bg-indigo-950 border border-indigo-500/40 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-indigo-300 font-black uppercase tracking-widest animate-pulse">
                  {processingMedia 
                    ? "Processing Multimodal Video/Doc Stream..." 
                    : isEnriching 
                    ? "Enriching Logic Cluster..." 
                    : "Synthesizing Neural Result..."}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">128_NEURAL_NODES // MULTIMODAL_STREAM_ACTIVE</span>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Input Area */}
      <div className="p-4 sm:p-6 relative bg-slate-950/25 backdrop-blur-md border-t border-white/10">
        <div className="max-w-4xl mx-auto space-y-3">
          {/* Active File Attachment Chip */}
          {attachedFile && (
            <div className="flex items-center justify-between p-2.5 px-4 rounded-xl bg-slate-950/50 backdrop-blur-sm border border-cyan-500/50 text-cyan-300 text-xs font-mono font-bold shadow-lg">
              <div className="flex items-center gap-2">
                {attachedFileType === 'video' ? <FileVideo className="w-4 h-4 text-cyan-400 animate-pulse" /> : <FileText className="w-4 h-4 text-amber-400 animate-pulse" />}
                <span>ATTACHED {attachedFileType?.toUpperCase()}: <span className="text-white">{attachedFile.name}</span></span>
                <span className="text-[10px] text-slate-400">({(attachedFile.size / (1024 * 1024)).toFixed(2)} MB)</span>
              </div>
              <button onClick={removeAttachment} className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="bg-slate-950/35 border border-white/15 rounded-2xl p-2.5 shadow-2xl backdrop-blur-xl">
             <div className="flex items-center justify-between mb-2 px-2">
                <div className="flex flex-wrap gap-2 items-center">
                  <span className="text-[9px] bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider shadow-sm">
                    Studio Active
                  </span>
                  <button
                    onClick={() => setAutoEnrich(!autoEnrich)}
                    className={`text-[9px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full flex items-center gap-1 transition-all ${
                      autoEnrich 
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-[0_0_12px_rgba(0,240,255,0.25)]' 
                        : 'bg-slate-900 text-slate-500 border border-slate-800'
                    }`}
                    title="Toggle auto-enrichment on prompt submission"
                  >
                    <Zap className={`w-3 h-3 ${autoEnrich ? 'text-cyan-400 animate-pulse' : 'text-slate-500'}`} />
                    {autoEnrich ? 'AUTO-ENRICH: ON' : 'AUTO-ENRICH: OFF'}
                  </button>
                  {enhancedNotification && (
                    <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30 animate-pulse">
                      ✨ {enhancedNotification}
                    </span>
                  )}
                </div>
                
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setIsChatVoiceEnabled(!isChatVoiceEnabled)}
                    className={`text-[9px] font-bold transition-colors uppercase tracking-widest flex items-center gap-1.5 ${
                      isChatVoiceEnabled ? 'text-indigo-400 hover:text-indigo-300' : 'text-slate-500 hover:text-slate-400'
                    }`}
                  >
                    {isChatVoiceEnabled ? <Volume2 className="w-3 h-3 animate-pulse" /> : <VolumeX className="w-3 h-3" />}
                    {isChatVoiceEnabled ? 'VOICE READOUT ON' : 'READOUT OFF'}
                  </button>
                  <span className="text-slate-800 text-[10px]">|</span>
                  <button 
                    onClick={clearChat}
                    className="text-[9px] font-bold text-slate-500 hover:text-red-400 transition-colors uppercase tracking-widest flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3 h-3" /> Clear Buffer
                  </button>
                </div>
             </div>

             {/* OBS Audio Mixer Drawer */}
             <AnimatePresence>
               {showOBSMixer && (
                 <motion.div
                   initial={{ opacity: 0, height: 0, y: 10 }}
                   animate={{ opacity: 1, height: 'auto', y: 0 }}
                   exit={{ opacity: 0, height: 0, y: 10 }}
                   className="mb-3 overflow-hidden"
                 >
                   <OBSAudioMixer
                     onTranscribeInsert={(text) => {
                       setInput(text);
                       if (textareaRef.current) {
                         textareaRef.current.style.height = 'auto';
                         textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
                       }
                     }}
                     onEnrichAudioClip={async (speechText) => {
                       if (!speechText.trim()) return;
                       setInput(speechText);
                       handleSend(speechText);
                     }}
                   />
                 </motion.div>
               )}
             </AnimatePresence>

             <div className="flex items-center gap-2 bg-slate-950/40 rounded-xl p-2 border border-white/10 focus-within:border-indigo-500/50 transition-all backdrop-blur-sm">
                <button 
                  onClick={toggleVoice}
                  title="Voice Input (Mic)"
                  className={`p-2.5 rounded-lg transition-all ${isListening ? 'bg-red-900/30 text-red-400 border border-red-500/40' : 'text-slate-400 hover:text-white hover:bg-slate-900'}`}
                >
                  <Mic className={`w-4 h-4 ${isListening ? 'animate-pulse' : ''}`} />
                </button>

                {/* OBS Desktop Audio Capture Toggle */}
                <button 
                  onClick={() => setShowOBSMixer(!showOBSMixer)}
                  title="OBS Desktop Audio Mixer (Capture System Audio, Browser Tabs, Discord & Mic)"
                  className={`p-2.5 rounded-lg transition-all ${
                    showOBSMixer 
                      ? 'bg-cyan-500/25 text-cyan-300 border border-cyan-400/50 shadow-[0_0_15px_rgba(0,240,255,0.3)]' 
                      : 'text-slate-400 hover:text-cyan-400 hover:bg-slate-900'
                  }`}
                >
                  <Radio className={`w-4 h-4 ${showOBSMixer ? 'animate-pulse text-cyan-400' : ''}`} />
                </button>

                {/* Video Upload Trigger */}
                <button 
                  onClick={() => videoInputRef.current?.click()}
                  title="Upload Video (.mp4) for Analysis"
                  className="p-2.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-900 transition-all"
                >
                  <FileVideo className="w-4 h-4" />
                </button>

                {/* PDF/Doc Upload Trigger */}
                <button 
                  onClick={() => docInputRef.current?.click()}
                  title="Upload PDF or Document for Enrichment"
                  className="p-2.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-900 transition-all"
                >
                  <FileText className="w-4 h-4" />
                </button>
                
                <textarea 
                  ref={textareaRef}
                  rows={1}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder={isListening ? "Listening..." : "Type instruction, speak, or upload .mp4 video / document..."}
                  className="flex-1 bg-transparent border-none focus:ring-0 resize-none py-2 px-1 text-sm placeholder:text-slate-600 text-slate-100"
                  style={{ height: 'auto', minHeight: '38px' }}
                  onInput={(e) => {
                    const target = e.target as HTMLTextAreaElement;
                    target.style.height = 'auto';
                    target.style.height = `${target.scrollHeight}px`;
                  }}
                />

                {/* In-Place Enhance Draft Prompt Button */}
                <button
                  onClick={handleEnhanceCurrentInput}
                  disabled={!input.trim() || isEnhancingInput}
                  title="Optimize this prompt into an elite AI Master Prompt (WhisperFlow on Steroids)"
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
                    input.trim() && !isEnhancingInput
                      ? 'bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 hover:from-cyan-500/30 hover:to-indigo-500/30 text-cyan-300 border border-cyan-400/50 shadow-[0_0_15px_rgba(0,240,255,0.2)]'
                      : 'text-slate-600 bg-slate-900/50 cursor-not-allowed border border-white/5'
                  }`}
                >
                  {isEnhancingInput ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                  )}
                  <span className="hidden sm:inline text-[10px] uppercase font-mono font-bold">
                    {isEnhancingInput ? 'Optimizing...' : 'Optimize Master Prompt'}
                  </span>
                </button>
                
                <button 
                  onClick={() => handleSend()}
                  disabled={(!input.trim() && !attachedFile) || isLoading || processingMedia}
                  className={`p-2.5 rounded-xl transition-all ${
                    (input.trim() || attachedFile) && !isLoading && !processingMedia 
                      ? 'bg-gradient-to-r from-cyan-400 to-indigo-600 text-slate-950 font-black hover:opacity-90 shadow-lg shadow-cyan-500/20' 
                      : 'text-slate-700 bg-slate-900 cursor-not-allowed'
                  }`}
                >
                  <Send className="w-4 h-4" />
                </button>
             </div>
          </div>
          
          <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono font-bold uppercase tracking-widest px-2">
            <div className="flex gap-4">
              <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" /> Multimodal Video/Doc Parsing Active</span>
              <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-indigo-500 rounded-full" /> MindStorm Studio</span>
            </div>
            <span>Encrypted Session</span>
          </div>
        </div>
      </div>
    </div>
  );
}

