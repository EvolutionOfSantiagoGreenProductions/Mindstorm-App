import React, { useState } from 'react';
import { 
  Monitor, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Headphones, 
  Radio, 
  Square, 
  Download, 
  Sparkles, 
  Info, 
  AlertCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  AudioWaveform,
  Check
} from 'lucide-react';
import { useOBSAudio, AudioMeterData } from '../hooks/useOBSAudio';

interface OBSAudioMixerProps {
  onTranscribeInsert?: (transcript: string) => void;
  onEnrichAudioClip?: (transcript: string) => void;
  className?: string;
  defaultExpanded?: boolean;
}

// OBS-Style VU Meter Bar component
function VUMeterBar({ meter, isMuted, label }: { meter: AudioMeterData; isMuted: boolean; label: string }) {
  // Convert dB (-60 to 0) to percentage (0 to 100)
  const db = isMuted ? -60 : meter.db;
  const pct = isMuted ? 0 : Math.max(0, Math.min(100, ((db + 60) / 60) * 100));
  const peakPct = isMuted ? 0 : Math.max(0, Math.min(100, ((meter.peak * 60) / 60) * 100));

  // Determine color based on OBS scale:
  // Green: -60 to -20 dB (0% to 66%)
  // Yellow: -20 to -9 dB (66% to 85%)
  // Red: -9 to 0 dB (85% to 100%)
  const isClipping = db >= -3;

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center text-[9px] font-mono font-bold text-slate-400">
        <span className="truncate">{label}</span>
        <span className={`font-mono ${isClipping ? 'text-red-400 animate-pulse font-black' : db > -20 ? 'text-amber-400' : 'text-emerald-400'}`}>
          {isMuted ? 'MUTED' : db <= -59 ? '-inf dB' : `${db.toFixed(1)} dB`}
        </span>
      </div>

      {/* OBS Meter Track */}
      <div className="relative h-3 bg-slate-950 rounded border border-white/10 overflow-hidden shadow-inner flex items-center">
        {/* Background dB scale notches */}
        <div className="absolute inset-0 flex justify-between px-1 pointer-events-none opacity-20 z-10">
          <div className="border-r border-slate-500 h-full w-[20%]" />
          <div className="border-r border-slate-500 h-full w-[20%]" />
          <div className="border-r border-amber-400 h-full w-[26%]" />
          <div className="border-r border-red-500 h-full w-[15%]" />
        </div>

        {/* Dynamic Gradient VU Fill */}
        <div 
          className="h-full transition-all duration-75 rounded-l bg-gradient-to-r from-emerald-500 via-yellow-400 to-red-500"
          style={{ width: `${pct}%` }}
        />

        {/* Peak Hold Line */}
        {!isMuted && peakPct > 0 && (
          <div 
            className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_4px_#ffffff] z-20 transition-all duration-150"
            style={{ left: `${Math.min(99, peakPct)}%` }}
          />
        )}
      </div>

      {/* Numerical markers below meter */}
      <div className="flex justify-between text-[7px] text-slate-600 font-mono px-0.5 select-none">
        <span>-60</span>
        <span>-40</span>
        <span>-20</span>
        <span className="text-amber-500">-9</span>
        <span className="text-red-500">0</span>
      </div>
    </div>
  );
}

export default function OBSAudioMixer({
  onTranscribeInsert,
  onEnrichAudioClip,
  className = '',
  defaultExpanded = true
}: OBSAudioMixerProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [copiedTranscript, setCopiedTranscript] = useState(false);

  const {
    isDesktopAudioActive,
    desktopVolume,
    desktopMuted,
    desktopMeter,
    desktopTrackLabel,
    isMicActive,
    micVolume,
    micMuted,
    micMeter,
    micTrackLabel,
    masterMeter,
    isMonitoring,
    isRecordingClip,
    recordingDuration,
    recordedAudioUrl,
    recordedAudioBlob,
    isTranscribing,
    liveTranscript,
    error,
    infoMessage,
    startDesktopAudio,
    stopDesktopAudio,
    startMicAudio,
    stopMicAudio,
    setDesktopVolume,
    setMicVolume,
    toggleDesktopMute,
    toggleMicMute,
    toggleMonitoring,
    startRecordingClip,
    stopRecordingClip,
    clearRecordedClip,
    startTranscribing,
    stopTranscribing,
    clearError
  } = useOBSAudio((newText) => {
    if (onTranscribeInsert) {
      onTranscribeInsert(newText);
    }
  });

  const handleCopyTranscript = () => {
    if (!liveTranscript) return;
    navigator.clipboard.writeText(liveTranscript);
    setCopiedTranscript(true);
    setTimeout(() => setCopiedTranscript(false), 2000);
  };

  const handleEnrichRecordedSpeech = () => {
    if (liveTranscript && onEnrichAudioClip) {
      onEnrichAudioClip(liveTranscript);
    }
  };

  return (
    <div className={`bg-[#0d0f17]/95 border border-cyan-500/30 rounded-2xl p-4 shadow-[0_0_30px_rgba(0,0,0,0.8)] backdrop-blur-xl transition-all ${className}`}>
      {/* Mixer Header (OBS Studio Aesthetic) */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-500 via-indigo-600 to-amber-500 flex items-center justify-center shadow-[0_0_12px_rgba(0,240,255,0.4)]">
            <Radio className="w-4 h-4 text-slate-950 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-white">
                OBS Audio Mixer & Desktop Capture
              </span>
              <span className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 uppercase font-black">
                OBS v30 Stream Core
              </span>
            </div>
            <p className="text-[9px] text-slate-400 font-mono">
              Capture system audio, browser tabs, Discord, Zoom & Mic into MindStorm
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick status pill */}
          <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded bg-slate-900 border border-white/10 text-[9px] font-mono">
            <span className={`w-1.5 h-1.5 rounded-full ${isDesktopAudioActive ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`} />
            <span className={isDesktopAudioActive ? 'text-emerald-300 font-bold' : 'text-slate-500'}>
              DESKTOP: {isDesktopAudioActive ? 'ACTIVE' : 'OFF'}
            </span>
            <span className="text-slate-700">|</span>
            <span className={`w-1.5 h-1.5 rounded-full ${isMicActive ? 'bg-indigo-400 animate-pulse' : 'bg-slate-600'}`} />
            <span className={isMicActive ? 'text-indigo-300 font-bold' : 'text-slate-500'}>
              MIC: {isMicActive ? 'ACTIVE' : 'OFF'}
            </span>
          </div>

          <button
            onClick={() => setShowHelpModal(!showHelpModal)}
            title="How to capture desktop audio like OBS"
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-cyan-300 border border-white/10 text-xs transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-white/10 text-xs transition-colors"
          >
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Help Modal / Instructions Drawer */}
      {showHelpModal && (
        <div className="mb-4 p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-[11px] text-cyan-200 space-y-2">
          <div className="flex items-center gap-2 font-bold text-cyan-300 uppercase tracking-wider text-xs">
            <Info className="w-4 h-4 text-cyan-400" />
            How Desktop Audio Capture Works (OBS Style):
          </div>
          <ol className="list-decimal list-inside space-y-1 text-slate-300 font-medium pl-1">
            <li>Click <strong>&quot;Capture Desktop Audio&quot;</strong> below.</li>
            <li>In the browser screen sharing prompt:
              <ul className="list-disc list-inside pl-4 text-cyan-300/90 text-[10px] mt-0.5">
                <li><strong>To capture YouTube / Meeting / Game:</strong> Select <em>&quot;Entire Screen&quot;</em> and make sure the <strong>&quot;Also share system audio&quot;</strong> toggle at the bottom is checked!</li>
                <li><strong>To capture a specific Browser Tab:</strong> Select <em>&quot;Chrome Tab / Window&quot;</em> and make sure <strong>&quot;Share tab audio&quot;</strong> is checked.</li>
              </ul>
            </li>
            <li>Watch the OBS Green/Yellow/Red VU meter bounce as your computer plays audio!</li>
            <li>Mix your Microphone alongside Desktop Audio for meeting notes, video commentary, or multi-track dictation.</li>
          </ol>
        </div>
      )}

      {/* Error / Notification Banner */}
      {error && (
        <div className="mb-3 p-3 rounded-xl bg-red-950/60 border border-red-500/50 flex items-start justify-between gap-3 text-red-200 text-xs">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
          <button 
            onClick={clearError}
            className="text-[10px] font-mono uppercase font-bold text-red-400 hover:text-white underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {infoMessage && (
        <div className="mb-3 p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 flex items-center justify-between text-emerald-300 text-xs font-mono">
          <span>✨ {infoMessage}</span>
          <button onClick={clearError} className="text-emerald-400 hover:text-white text-[10px] uppercase font-bold">
            Dismiss
          </button>
        </div>
      )}

      {/* Collapsible Mixer Channels */}
      {isExpanded && (
        <div className="space-y-4">
          {/* Audio Channels Grid: Desktop Audio & Mic/Aux */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Channel 1: Desktop Audio */}
            <div className={`p-4 rounded-xl border transition-all ${
              isDesktopAudioActive 
                ? 'bg-slate-950/60 border-cyan-500/50 shadow-[0_0_20px_rgba(0,240,255,0.15)]' 
                : 'bg-slate-950/30 border-white/5 opacity-80'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-lg ${isDesktopAudioActive ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-800 text-slate-500'}`}>
                    <Monitor className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider text-slate-200 block">
                      Desktop Audio
                    </span>
                    <span className="text-[9px] font-mono text-slate-500 truncate max-w-[160px] block">
                      {desktopTrackLabel || 'System / Tab Audio'}
                    </span>
                  </div>
                </div>

                {/* Primary Action Button */}
                {isDesktopAudioActive ? (
                  <button
                    onClick={stopDesktopAudio}
                    className="px-2.5 py-1 rounded-lg bg-red-950/80 hover:bg-red-900 border border-red-500/40 text-red-300 text-[10px] font-mono font-bold transition-colors uppercase"
                  >
                    Stop Capture
                  </button>
                ) : (
                  <button
                    onClick={startDesktopAudio}
                    className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 text-[10px] font-mono font-extrabold shadow-md shadow-cyan-500/20 transition-all uppercase flex items-center gap-1.5"
                  >
                    <Radio className="w-3 h-3" /> Capture Desktop
                  </button>
                )}
              </div>

              {/* VU Meter */}
              <div className="mb-3">
                <VUMeterBar meter={desktopMeter} isMuted={desktopMuted || !isDesktopAudioActive} label="Level (RMS / Peak)" />
              </div>

              {/* Volume & Mute Controls */}
              <div className="flex items-center gap-3">
                <button
                  onClick={toggleDesktopMute}
                  disabled={!isDesktopAudioActive}
                  title={desktopMuted ? "Unmute Desktop Audio" : "Mute Desktop Audio"}
                  className={`p-1.5 rounded-lg transition-colors ${
                    desktopMuted 
                      ? 'bg-red-500/20 text-red-400 border border-red-500/40' 
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-white/10'
                  }`}
                >
                  {desktopMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>

                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="range"
                    min="0"
                    max="1.5"
                    step="0.01"
                    disabled={!isDesktopAudioActive}
                    value={desktopVolume}
                    onChange={(e) => setDesktopVolume(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                  />
                  <span className="text-[9px] font-mono text-slate-400 w-10 text-right">
                    {Math.round(desktopVolume * 100)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Channel 2: Mic / Aux */}
            <div className={`p-4 rounded-xl border transition-all ${
              isMicActive 
                ? 'bg-slate-950/60 border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.15)]' 
                : 'bg-slate-950/30 border-white/5 opacity-80'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-lg ${isMicActive ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-800 text-slate-500'}`}>
                    <Mic className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider text-slate-200 block">
                      Mic / Aux Audio
                    </span>
                    <span className="text-[9px] font-mono text-slate-500 truncate max-w-[160px] block">
                      {micTrackLabel || 'Built-in / USB Microphone'}
                    </span>
                  </div>
                </div>

                {isMicActive ? (
                  <button
                    onClick={stopMicAudio}
                    className="px-2.5 py-1 rounded-lg bg-red-950/80 hover:bg-red-900 border border-red-500/40 text-red-300 text-[10px] font-mono font-bold transition-colors uppercase"
                  >
                    Stop Mic
                  </button>
                ) : (
                  <button
                    onClick={startMicAudio}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-mono font-extrabold shadow-md transition-all uppercase flex items-center gap-1.5"
                  >
                    <Mic className="w-3 h-3" /> Enable Mic
                  </button>
                )}
              </div>

              {/* VU Meter */}
              <div className="mb-3">
                <VUMeterBar meter={micMeter} isMuted={micMuted || !isMicActive} label="Level (RMS / Peak)" />
              </div>

              {/* Volume & Mute Controls */}
              <div className="flex items-center gap-3">
                <button
                  onClick={toggleMicMute}
                  disabled={!isMicActive}
                  title={micMuted ? "Unmute Mic" : "Mute Mic"}
                  className={`p-1.5 rounded-lg transition-colors ${
                    micMuted 
                      ? 'bg-red-500/20 text-red-400 border border-red-500/40' 
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-white/10'
                  }`}
                >
                  {micMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                </button>

                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="range"
                    min="0"
                    max="1.5"
                    step="0.01"
                    disabled={!isMicActive}
                    value={micVolume}
                    onChange={(e) => setMicVolume(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-400"
                  />
                  <span className="text-[9px] font-mono text-slate-400 w-10 text-right">
                    {Math.round(micVolume * 100)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Master Bus & Action Bar (Record Clip, WhisperFlow Transcribe, Monitor) */}
          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-white/10 flex flex-wrap items-center justify-between gap-4">
            {/* Master Level Indicator & Headphone Monitor */}
            <div className="flex items-center gap-4 min-w-[220px] flex-1">
              <div className="flex-1">
                <VUMeterBar meter={masterMeter} isMuted={!isDesktopAudioActive && !isMicActive} label="Master OBS Mix Bus" />
              </div>

              <button
                onClick={toggleMonitoring}
                title={isMonitoring ? "Mute Headphone Monitor" : "Monitor Audio through Headphones/Speakers"}
                className={`p-2 rounded-xl flex items-center gap-1.5 text-xs font-mono font-bold transition-all border ${
                  isMonitoring 
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50 shadow-[0_0_12px_rgba(0,240,255,0.3)]' 
                    : 'bg-slate-900 text-slate-500 hover:text-slate-300 border-white/10'
                }`}
              >
                <Headphones className={`w-3.5 h-3.5 ${isMonitoring ? 'animate-pulse text-cyan-400' : ''}`} />
                <span className="hidden sm:inline text-[9px] uppercase">
                  {isMonitoring ? 'MONITOR ON' : 'MONITOR'}
                </span>
              </button>
            </div>

            {/* OBS Recording & WhisperFlow Transcribe Actions */}
            <div className="flex items-center gap-2">
              {/* Record Audio Clip */}
              {isRecordingClip ? (
                <button
                  onClick={() => stopRecordingClip()}
                  className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold font-mono flex items-center gap-2 animate-pulse shadow-lg shadow-red-500/30"
                >
                  <Square className="w-3.5 h-3.5 fill-white" />
                  <span>STOP REC ({recordingDuration}s)</span>
                </button>
              ) : (
                <button
                  onClick={startRecordingClip}
                  disabled={!isDesktopAudioActive && !isMicActive}
                  title="Record mixed audio clip (Desktop + Mic) for analysis"
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono flex items-center gap-1.5 border transition-all ${
                    isDesktopAudioActive || isMicActive
                      ? 'bg-slate-900 hover:bg-red-950/40 text-slate-300 hover:text-red-400 border-white/10 hover:border-red-500/40'
                      : 'bg-slate-950 text-slate-600 border-white/5 cursor-not-allowed'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  <span className="text-[10px] uppercase">Record Clip</span>
                </button>
              )}

              {/* WhisperFlow Live Speech Recognition Toggle */}
              <button
                onClick={() => {
                  if (isTranscribing) {
                    stopTranscribing();
                  } else {
                    startTranscribing();
                  }
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono flex items-center gap-1.5 border transition-all ${
                  isTranscribing
                    ? 'bg-gradient-to-r from-cyan-500/30 to-indigo-500/30 text-cyan-300 border-cyan-400/60 shadow-[0_0_15px_rgba(0,240,255,0.3)] animate-pulse'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-400 border-white/10'
                }`}
              >
                <AudioWaveform className={`w-3.5 h-3.5 ${isTranscribing ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span className="text-[10px] uppercase">
                  {isTranscribing ? 'Transcribing...' : 'Live Transcribe'}
                </span>
              </button>
            </div>
          </div>

          {/* Live Transcript / Clip Preview Drawer */}
          {(liveTranscript || recordedAudioUrl) && (
            <div className="p-3 rounded-xl bg-slate-950/90 border border-cyan-500/30 space-y-2">
              <div className="flex justify-between items-center text-[10px] font-mono font-bold text-slate-400">
                <span className="flex items-center gap-1.5 text-cyan-400 uppercase">
                  <Sparkles className="w-3.5 h-3.5" /> OBS Audio Stream Capture
                </span>
                <div className="flex items-center gap-2">
                  {liveTranscript && (
                    <button
                      onClick={handleCopyTranscript}
                      className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1 text-[9px] transition-colors"
                    >
                      {copiedTranscript ? <Check className="w-3 h-3 text-emerald-400" /> : null}
                      {copiedTranscript ? 'COPIED' : 'COPY TEXT'}
                    </button>
                  )}
                  {recordedAudioUrl && (
                    <a
                      href={recordedAudioUrl}
                      download={`obs-audio-clip-${Date.now()}.webm`}
                      className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1 text-[9px] transition-colors"
                    >
                      <Download className="w-3 h-3" /> EXPORT AUDIO
                    </a>
                  )}
                  {recordedAudioUrl && (
                    <button
                      onClick={clearRecordedClip}
                      className="text-[9px] text-slate-500 hover:text-red-400 uppercase"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {recordedAudioUrl && (
                <div className="pt-1">
                  <audio controls src={recordedAudioUrl} className="w-full h-8 rounded-lg" />
                </div>
              )}

              {liveTranscript && (
                <div className="p-2.5 rounded-lg bg-slate-900/60 border border-white/5 text-xs text-slate-200 font-mono leading-relaxed max-h-24 overflow-y-auto">
                  {liveTranscript}
                </div>
              )}

              {liveTranscript && onEnrichAudioClip && (
                <button
                  onClick={handleEnrichRecordedSpeech}
                  className="w-full py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 text-xs font-bold font-mono uppercase tracking-wider flex items-center justify-center gap-2 shadow-md"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Synthesize Master Prompt from OBS Audio
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
