import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Volume2, 
  VolumeX, 
  Play, 
  Pause, 
  RotateCcw, 
  X, 
  Zap, 
  Sparkles, 
  CheckCircle,
  ChevronRight,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';

interface DemoStep {
  title: string;
  subtitle: string;
  narration: string;
}

const DEMO_STEPS: DemoStep[] = [
  {
    title: "1. Raw Prompt Input",
    subtitle: "Simulating classical human query entry",
    narration: "Welcome to the MindStorm Cognitive Core. Let's begin the live demonstration. In the input stage, the operator feeds a simple, unrefined classical instruction into the interface. Let's watch the system capture the initial raw prompt: 'Explain Shor's algorithm and cryptography vulnerability.'"
  },
  {
    title: "2. Heuristic Prompt Enrichment",
    subtitle: "Contextual density boost of 80%",
    narration: "Immediately, MindStorm's enrichment protocol intercepts the instruction. It automatically scans cybersecurity domains, identifies mathematical targets like prime factorization, and enriches technical constraints. This converts the simple query into a high-density, multi-threaded instruction blueprint."
  },
  {
    title: "3. Neural Synthesis",
    subtitle: "Polished high-density knowledge stream",
    narration: "Finally, the neural synthesis cycle completes. The cluster processes the optimized prompt and streams a highly structured, accurate knowledge stream with a latency of just fourteen milliseconds. The system achieves complete clarity, bypassing classical prompt engineering."
  }
];

export default function CognitiveCoreDemo({ onClose }: { onClose: () => void, key?: string }) {
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(() => localStorage.getItem('mindstorm_demo_voice') !== 'false');
  const [typedInput, setTypedInput] = useState('');
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);

  const fullPromptToType = "Explain Shor's algorithm and cryptography vulnerability.";

  // Sync voice settings persistence
  useEffect(() => {
    localStorage.setItem('mindstorm_demo_voice', String(isVoiceEnabled));
  }, [isVoiceEnabled]);

  // Voice narration function
  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    if (!isVoiceEnabled) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  // Typist simulator for Step 1
  useEffect(() => {
    if (activeStep === 0) {
      setTypedInput('');
      let currentIdx = 0;
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
      
      typingTimerRef.current = setInterval(() => {
        if (currentIdx < fullPromptToType.length) {
          setTypedInput(fullPromptToType.slice(0, currentIdx + 1));
          currentIdx++;
        } else {
          if (typingTimerRef.current) clearInterval(typingTimerRef.current);
        }
      }, 70);
    } else {
      setTypedInput('');
    }
    return () => {
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    };
  }, [activeStep]);

  // Handle active step changes & narration triggering
  useEffect(() => {
    speak(DEMO_STEPS[activeStep].narration);
    setProgress(0);
  }, [activeStep, isVoiceEnabled]);

  // Auto progression & progress bar updater
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!isPlaying) return;

    const stepDuration = activeStep === 0 ? 8000 : activeStep === 1 ? 9500 : 9000;
    const intervalMs = 100;
    const increment = (intervalMs / stepDuration) * 100;

    timerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          // Move to next step or finish
          if (activeStep < DEMO_STEPS.length - 1) {
            setActiveStep((prevStep) => prevStep + 1);
            return 0;
          } else {
            setIsPlaying(false);
            return 100;
          }
        }
        return prev + increment;
      });
    }, intervalMs);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeStep, isPlaying]);

  const handleNext = () => {
    if (activeStep < DEMO_STEPS.length - 1) {
      setActiveStep(activeStep + 1);
    }
  };

  const handlePrev = () => {
    if (activeStep > 0) {
      setActiveStep(activeStep - 1);
    }
  };

  const handleReset = () => {
    setActiveStep(0);
    setProgress(0);
    setIsPlaying(true);
  };

  return (
    <div id="demo_container" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4 overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-4xl bg-slate-950/85 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-5 border-b border-white/10 flex justify-between items-center bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.4)]">
              <Zap className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <span className="text-xs font-extrabold text-indigo-400 uppercase tracking-widest block">MindStorm Cognitive Core</span>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">LIVE SIMULATED DEMONSTRATION</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Audio Toggle */}
            <button 
              onClick={() => {
                if (isVoiceEnabled) {
                  window.speechSynthesis.cancel();
                }
                setIsVoiceEnabled(!isVoiceEnabled);
              }}
              className={`p-2 rounded-lg border transition-all flex items-center gap-2 text-xs font-bold ${
                isVoiceEnabled 
                  ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400' 
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
              }`}
              title={isVoiceEnabled ? "Mute Voice Narration" : "Unmute Voice Narration"}
            >
              {isVoiceEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-indigo-400" />
                  <span className="text-[10px] tracking-wider uppercase hidden sm:inline">NARRATION ON</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-slate-400" />
                  <span className="text-[10px] tracking-wider uppercase hidden sm:inline">NARRATION OFF</span>
                </>
              )}
            </button>

            {/* Exit button */}
            <button 
              onClick={() => {
                window.speechSynthesis.cancel();
                onClose();
              }} 
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Timeline / Progress Indicator */}
        <div className="px-6 py-4 bg-slate-950/20 border-b border-slate-800/50 flex gap-4 items-center">
          <div className="flex-1 grid grid-cols-3 gap-2">
            {DEMO_STEPS.map((step, idx) => (
              <div key={idx} className="space-y-1">
                <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 transition-all duration-100" 
                    style={{ 
                      width: `${idx < activeStep ? 100 : idx === activeStep ? progress : 0}%`,
                      boxShadow: idx === activeStep ? '0 0 8px rgba(99, 102, 241, 0.6)' : 'none'
                    }} 
                  />
                </div>
                <div className="flex justify-between items-center">
                  <span className={`text-[9px] font-bold tracking-wider uppercase ${idx === activeStep ? 'text-indigo-400' : 'text-slate-600'}`}>
                    STAGE {idx + 1}
                  </span>
                  {idx < activeStep && <CheckCircle className="w-3 h-3 text-green-500" />}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Content Stages Area */}
        <div className="flex-1 p-6 overflow-y-auto bg-slate-950/10 min-h-[300px] flex flex-col justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Step info banner */}
              <div className="text-center max-w-xl mx-auto space-y-2">
                <h3 className="text-xl font-bold tracking-tight text-white">{DEMO_STEPS[activeStep].title}</h3>
                <p className="text-xs text-indigo-400 font-medium tracking-wide uppercase">{DEMO_STEPS[activeStep].subtitle}</p>
                <p className="text-xs text-slate-400 leading-relaxed max-w-lg mx-auto">{DEMO_STEPS[activeStep].narration}</p>
              </div>

              {/* Dynamic Interactive Panel depending on step */}
              <div className="max-w-2xl mx-auto bg-slate-950/50 backdrop-blur-md border border-white/10 rounded-xl p-6 relative overflow-hidden font-mono shadow-2xl">
                {/* Simulated Laser Scan Beam for Enrichment step */}
                {activeStep === 1 && isPlaying && (
                  <motion.div 
                    animate={{ y: ["0%", "100%", "0%"] }}
                    transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }}
                    className="absolute inset-x-0 h-[2px] bg-indigo-500/50 shadow-[0_0_10px_rgba(99,102,241,0.8)] z-10 pointer-events-none" 
                  />
                )}

                {/* Stage 1 Render: Human Prompt Simulator */}
                {activeStep === 0 && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-[10px] text-slate-500 pb-2 border-b border-slate-800">
                      <span>CONSOLE // INPUT_STREAM</span>
                      <span className="animate-pulse flex items-center gap-1">
                        <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full" /> CAPTURING_KEYBOARD
                      </span>
                    </div>
                    <div className="h-20 flex items-start text-xs text-slate-200">
                      <span className="text-indigo-500 mr-2 font-extrabold">&gt;</span>
                      <span className="leading-relaxed">
                        {typedInput}
                        <motion.span 
                          animate={{ opacity: [1, 0, 1] }} 
                          transition={{ repeat: Infinity, duration: 0.8 }}
                          className="inline-block w-1.5 h-3.5 bg-indigo-500 ml-0.5 align-middle"
                        />
                      </span>
                    </div>
                  </div>
                )}

                {/* Stage 2 Render: Heuristic Expansion Engine */}
                {activeStep === 1 && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-[10px] text-slate-500 pb-2 border-b border-slate-800">
                      <span>HEURISTIC INTEGRATION CORE</span>
                      <span className="text-indigo-400 font-bold uppercase tracking-wider animate-pulse">ENRICHMENT_PROTOCOL: RUNNING</span>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4 text-[11px]">
                      <div className="space-y-2 bg-slate-900/50 p-3 rounded border border-slate-800">
                        <span className="text-slate-500 font-bold block">CLASSICAL_RAW_INPUT</span>
                        <p className="text-slate-400 font-medium">"Explain Shor's algorithm and cryptography vulnerability."</p>
                      </div>
                      <div className="space-y-2 bg-indigo-950/20 p-3 rounded border border-indigo-500/20 text-slate-300">
                        <span className="text-indigo-400 font-bold block">MINDSTORM_REFINED_BLUEPRINT</span>
                        <div className="space-y-1 text-[10px] text-slate-400 font-medium">
                          <p><span className="text-indigo-300">@Domain:</span> Quantum Cryptanalysis, Factorization</p>
                          <p><span className="text-indigo-300">@Focus:</span> Period-finding, Quantum Fourier Transform, RSA Collapse</p>
                          <p><span className="text-indigo-300">@Format:</span> Structured breakdown, Quantum Analogy</p>
                          <p><span className="text-indigo-300">@Directives:</span> Omit generic intro, ensure mathematical rigor</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/50">
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">DENSITY: 1.8x</span>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-green-500/10 text-green-400 border border-green-500/20">OPTIMIZATION: 80% SPEEDUP</span>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">VULNERABILITY_INDEX: CRITICAL</span>
                    </div>
                  </div>
                )}

                {/* Stage 3 Render: Neural Synthesis complete */}
                {activeStep === 2 && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-[10px] text-slate-500 pb-2 border-b border-slate-800">
                      <span>SYNTHESIS COMPLETE // SYSTEM_STREAM</span>
                      <span className="text-green-500 font-bold uppercase tracking-wider flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full" /> SHIELD_LINK_SECURE
                      </span>
                    </div>
                    <div className="space-y-3 text-xs leading-relaxed max-h-[140px] overflow-y-auto text-slate-300 pr-1">
                      <p className="font-extrabold text-white text-sm">Shor's Algorithm & Quantum Decryption Vulnerability</p>
                      <p>Shor's algorithm is a quantum-computing algorithm designed to find the prime factors of an integer <span className="text-indigo-400 font-bold font-mono">N</span> in polynomial time, specifically <span className="text-indigo-300">O((log N)³)</span>.</p>
                      <p className="border-l-2 border-indigo-500 pl-3 italic bg-indigo-950/10 py-1 rounded-r">
                        <strong>The Classical Cryptography Vulnerability:</strong> Modern secure systems like RSA rely on the absolute difficulty of prime factorization. Under classical computing, it takes billions of years. Shor's algorithm solves this in minutes, breaking modern security entirely.
                      </p>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-slate-800/50 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      <span>LATENCY: 14ms</span>
                      <span>THREADS: 128_SYNTHESIZED</span>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Controls footer */}
        <div className="p-5 border-t border-slate-800 flex justify-between items-center bg-slate-950/30">
          <div className="flex gap-2">
            <button 
              onClick={handlePrev}
              disabled={activeStep === 0}
              className={`p-2.5 rounded-lg border transition-all flex items-center gap-1 text-xs font-bold ${
                activeStep === 0 
                  ? 'bg-transparent border-transparent text-slate-700 cursor-not-allowed' 
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              <ArrowLeft className="w-4 h-4" /> PREV
            </button>
            <button 
              onClick={handleNext}
              disabled={activeStep === DEMO_STEPS.length - 1}
              className={`p-2.5 rounded-lg border transition-all flex items-center gap-1 text-xs font-bold ${
                activeStep === DEMO_STEPS.length - 1 
                  ? 'bg-transparent border-transparent text-slate-700 cursor-not-allowed' 
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              NEXT <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
              title={isPlaying ? "Pause Autoplay" : "Play Autoplay"}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-green-400" />}
            </button>
            <button 
              onClick={handleReset}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
              title="Restart Demo"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button 
              onClick={() => {
                window.speechSynthesis.cancel();
                onClose();
              }}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg shadow-lg shadow-indigo-600/35 transition-all"
            >
              EXIT SIMULATION
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
