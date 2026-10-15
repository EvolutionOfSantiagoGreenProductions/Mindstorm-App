import { useState, useRef, useEffect, useCallback } from 'react';

export interface AudioMeterData {
  rms: number; // 0 to 1
  peak: number; // 0 to 1
  db: number; // -60 to 0 dB
}

export type AudioSourceType = 'mic' | 'desktop' | 'mix';

export interface UseOBSAudioReturn {
  // Desktop Audio State
  isDesktopAudioActive: boolean;
  desktopVolume: number; // 0 to 1
  desktopMuted: boolean;
  desktopMeter: AudioMeterData;
  desktopTrackLabel: string | null;

  // Mic Audio State
  isMicActive: boolean;
  micVolume: number; // 0 to 1
  micMuted: boolean;
  micMeter: AudioMeterData;
  micTrackLabel: string | null;

  // Master Mix State
  masterMeter: AudioMeterData;
  isMonitoring: boolean; // Loopback audio to speakers/headphones
  activeSource: AudioSourceType;
  
  // Recording State
  isRecordingClip: boolean;
  recordingDuration: number;
  recordedAudioUrl: string | null;
  recordedAudioBlob: Blob | null;

  // Transcription State (Speech-to-text)
  isTranscribing: boolean;
  liveTranscript: string;

  // Notifications & Errors
  error: string | null;
  infoMessage: string | null;

  // Actions
  startDesktopAudio: () => Promise<boolean>;
  stopDesktopAudio: () => void;
  startMicAudio: () => Promise<boolean>;
  stopMicAudio: () => void;
  setDesktopVolume: (val: number) => void;
  setMicVolume: (val: number) => void;
  toggleDesktopMute: () => void;
  toggleMicMute: () => void;
  toggleMonitoring: () => void;
  setActiveSource: (source: AudioSourceType) => void;
  startRecordingClip: () => void;
  stopRecordingClip: () => Promise<Blob | null>;
  clearRecordedClip: () => void;
  startTranscribing: () => void;
  stopTranscribing: () => void;
  clearTranscript: () => void;
  clearError: () => void;
}

const DEFAULT_METER: AudioMeterData = { rms: 0, peak: 0, db: -60 };

export function useOBSAudio(onTranscriptUpdate?: (text: string) => void): UseOBSAudioReturn {
  // Streams & AudioContext
  const audioContextRef = useRef<AudioContext | null>(null);
  const desktopStreamRef = useRef<MediaStream | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Web Audio Nodes
  const desktopSourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const desktopGainNodeRef = useRef<GainNode | null>(null);
  const desktopAnalyserRef = useRef<AnalyserNode | null>(null);

  const micSourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const micGainNodeRef = useRef<GainNode | null>(null);
  const micAnalyserRef = useRef<AnalyserNode | null>(null);

  const masterGainNodeRef = useRef<GainNode | null>(null);
  const masterAnalyserRef = useRef<AnalyserNode | null>(null);
  const masterDestNodeRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  const monitorGainNodeRef = useRef<GainNode | null>(null);

  // Meter animation frame
  const animFrameIdRef = useRef<number | null>(null);

  // Speech Recognition
  const speechRecognitionRef = useRef<any>(null);

  // Component States
  const [isDesktopAudioActive, setIsDesktopAudioActive] = useState(false);
  const [desktopVolume, setDesktopVolumeState] = useState(1);
  const [desktopMuted, setDesktopMuted] = useState(false);
  const [desktopMeter, setDesktopMeter] = useState<AudioMeterData>(DEFAULT_METER);
  const [desktopTrackLabel, setDesktopTrackLabel] = useState<string | null>(null);

  const [isMicActive, setIsMicActive] = useState(false);
  const [micVolume, setMicVolumeState] = useState(1);
  const [micMuted, setMicMuted] = useState(false);
  const [micMeter, setMicMeter] = useState<AudioMeterData>(DEFAULT_METER);
  const [micTrackLabel, setMicTrackLabel] = useState<string | null>(null);

  const [masterMeter, setMasterMeter] = useState<AudioMeterData>(DEFAULT_METER);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [activeSource, setActiveSource] = useState<AudioSourceType>('mix');

  const [isRecordingClip, setIsRecordingClip] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [recordedAudioBlob, setRecordedAudioBlob] = useState<Blob | null>(null);

  const [isTranscribing, setIsTranscribing] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  // Ensure AudioContext exists
  const getOrCreateAudioContext = useCallback(() => {
    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      // Create Master bus
      const masterGain = ctx.createGain();
      const masterAnalyser = ctx.createAnalyser();
      masterAnalyser.fftSize = 512;
      masterAnalyser.smoothingTimeConstant = 0.8;

      const masterDest = ctx.createMediaStreamDestination();
      const monitorGain = ctx.createGain();
      monitorGain.gain.value = 0; // default monitor muted to avoid acoustic feedback

      masterGain.connect(masterAnalyser);
      masterGain.connect(masterDest);
      masterGain.connect(monitorGain);
      monitorGain.connect(ctx.destination);

      masterGainNodeRef.current = masterGain;
      masterAnalyserRef.current = masterAnalyser;
      masterDestNodeRef.current = masterDest;
      monitorGainNodeRef.current = monitorGain;
    }

    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }

    return audioContextRef.current;
  }, []);

  // Compute dB, RMS and Peak from Analyser
  const calculateMeter = (analyser: AnalyserNode | null, isMuted: boolean): AudioMeterData => {
    if (!analyser || isMuted) {
      return DEFAULT_METER;
    }

    const buffer = new Float32Array(analyser.fftSize);
    analyser.getFloatTimeDomainData(buffer);

    let sum = 0;
    let peak = 0;
    for (let i = 0; i < buffer.length; i++) {
      const val = Math.abs(buffer[i]);
      if (val > peak) peak = val;
      sum += val * val;
    }

    const rms = Math.sqrt(sum / buffer.length);
    // Convert to decibels, clamped between -60 dB and 0 dB
    const db = rms > 0.000001 ? Math.max(-60, Math.min(0, 20 * Math.log10(rms))) : -60;

    return {
      rms: Math.min(1, rms * 2.2), // scaled for visual presence
      peak: Math.min(1, peak),
      db: Math.round(db * 10) / 10
    };
  };

  // Animation Loop for real-time OBS meters
  useEffect(() => {
    const updateMeters = () => {
      if (isDesktopAudioActive || isMicActive) {
        if (desktopAnalyserRef.current) {
          setDesktopMeter(calculateMeter(desktopAnalyserRef.current, desktopMuted));
        }
        if (micAnalyserRef.current) {
          setMicMeter(calculateMeter(micAnalyserRef.current, micMuted));
        }
        if (masterAnalyserRef.current) {
          setMasterMeter(calculateMeter(masterAnalyserRef.current, false));
        }
      }
      animFrameIdRef.current = requestAnimationFrame(updateMeters);
    };

    animFrameIdRef.current = requestAnimationFrame(updateMeters);

    return () => {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [isDesktopAudioActive, isMicActive, desktopMuted, micMuted]);

  // Duration timer when recording
  useEffect(() => {
    let interval: any = null;
    if (isRecordingClip) {
      interval = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } else {
      setRecordingDuration(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecordingClip]);

  // Start Desktop Audio Capture (OBS style getDisplayMedia)
  const startDesktopAudio = useCallback(async (): Promise<boolean> => {
    setError(null);
    setInfoMessage(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      setError('Desktop audio capture is not supported in this browser environment.');
      return false;
    }

    try {
      const ctx = getOrCreateAudioContext();

      // Request display media with audio enabled
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 360 },
          frameRate: { ideal: 15 }
        },
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false
        }
      });

      const audioTracks = displayStream.getAudioTracks();

      if (audioTracks.length === 0) {
        // Stop video tracks immediately since we only wanted audio
        displayStream.getTracks().forEach(t => t.stop());
        setError(
          'No audio stream was selected! In the browser share popup, please check "Also share system audio" or select a browser tab with "Share tab audio" checked.'
        );
        return false;
      }

      desktopStreamRef.current = displayStream;
      const audioTrack = audioTracks[0];
      setDesktopTrackLabel(audioTrack.label || 'System / Desktop Audio');

      // Hook up tracks ended event (e.g. user clicks "Stop sharing" in browser banner)
      audioTrack.onended = () => {
        stopDesktopAudio();
      };
      displayStream.getVideoTracks().forEach(vTrack => {
        vTrack.onended = () => {
          stopDesktopAudio();
        };
      });

      // Create Web Audio pipeline for Desktop
      const desktopAudioStream = new MediaStream([audioTrack]);
      const desktopSource = ctx.createMediaStreamSource(desktopAudioStream);
      const desktopGain = ctx.createGain();
      desktopGain.gain.value = desktopMuted ? 0 : desktopVolume;

      const desktopAnalyser = ctx.createAnalyser();
      desktopAnalyser.fftSize = 512;
      desktopAnalyser.smoothingTimeConstant = 0.8;

      desktopSource.connect(desktopGain);
      desktopGain.connect(desktopAnalyser);

      if (masterGainNodeRef.current) {
        desktopGain.connect(masterGainNodeRef.current);
      }

      desktopSourceNodeRef.current = desktopSource;
      desktopGainNodeRef.current = desktopGain;
      desktopAnalyserRef.current = desktopAnalyser;

      setIsDesktopAudioActive(true);
      setInfoMessage('Desktop Audio capture connected successfully (OBS Mode Active).');
      return true;
    } catch (err: any) {
      if (err.name !== 'NotAllowedError') {
        setError(`Failed to capture desktop audio: ${err.message || err}`);
      }
      return false;
    }
  }, [getOrCreateAudioContext, desktopMuted, desktopVolume]);

  // Stop Desktop Audio
  const stopDesktopAudio = useCallback(() => {
    if (desktopStreamRef.current) {
      desktopStreamRef.current.getTracks().forEach(t => t.stop());
      desktopStreamRef.current = null;
    }
    if (desktopSourceNodeRef.current) {
      desktopSourceNodeRef.current.disconnect();
      desktopSourceNodeRef.current = null;
    }
    if (desktopGainNodeRef.current) {
      desktopGainNodeRef.current.disconnect();
      desktopGainNodeRef.current = null;
    }
    desktopAnalyserRef.current = null;
    setIsDesktopAudioActive(false);
    setDesktopTrackLabel(null);
    setDesktopMeter(DEFAULT_METER);
  }, []);

  // Start Mic Audio (OBS Aux Channel)
  const startMicAudio = useCallback(async (): Promise<boolean> => {
    setError(null);
    try {
      const ctx = getOrCreateAudioContext();
      const micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      micStreamRef.current = micStream;
      const audioTrack = micStream.getAudioTracks()[0];
      setMicTrackLabel(audioTrack.label || 'Microphone / Aux');

      audioTrack.onended = () => {
        stopMicAudio();
      };

      const micSource = ctx.createMediaStreamSource(micStream);
      const micGain = ctx.createGain();
      micGain.gain.value = micMuted ? 0 : micVolume;

      const micAnalyser = ctx.createAnalyser();
      micAnalyser.fftSize = 512;
      micAnalyser.smoothingTimeConstant = 0.8;

      micSource.connect(micGain);
      micGain.connect(micAnalyser);

      if (masterGainNodeRef.current) {
        micGain.connect(masterGainNodeRef.current);
      }

      micSourceNodeRef.current = micSource;
      micGainNodeRef.current = micGain;
      micAnalyserRef.current = micAnalyser;

      setIsMicActive(true);
      return true;
    } catch (err: any) {
      setError(`Microphone access error: ${err.message || err}`);
      return false;
    }
  }, [getOrCreateAudioContext, micMuted, micVolume]);

  // Stop Mic Audio
  const stopMicAudio = useCallback(() => {
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(t => t.stop());
      micStreamRef.current = null;
    }
    if (micSourceNodeRef.current) {
      micSourceNodeRef.current.disconnect();
      micSourceNodeRef.current = null;
    }
    if (micGainNodeRef.current) {
      micGainNodeRef.current.disconnect();
      micGainNodeRef.current = null;
    }
    micAnalyserRef.current = null;
    setIsMicActive(false);
    setMicTrackLabel(null);
    setMicMeter(DEFAULT_METER);
  }, []);

  // Desktop Volume Control
  const setDesktopVolume = useCallback((val: number) => {
    const clamped = Math.max(0, Math.min(1.5, val));
    setDesktopVolumeState(clamped);
    if (desktopGainNodeRef.current && !desktopMuted) {
      desktopGainNodeRef.current.gain.setTargetAtTime(
        clamped,
        audioContextRef.current?.currentTime || 0,
        0.05
      );
    }
  }, [desktopMuted]);

  // Mic Volume Control
  const setMicVolume = useCallback((val: number) => {
    const clamped = Math.max(0, Math.min(1.5, val));
    setMicVolumeState(clamped);
    if (micGainNodeRef.current && !micMuted) {
      micGainNodeRef.current.gain.setTargetAtTime(
        clamped,
        audioContextRef.current?.currentTime || 0,
        0.05
      );
    }
  }, [micMuted]);

  // Desktop Mute Toggle
  const toggleDesktopMute = useCallback(() => {
    setDesktopMuted(prev => {
      const next = !prev;
      if (desktopGainNodeRef.current) {
        desktopGainNodeRef.current.gain.setTargetAtTime(
          next ? 0 : desktopVolume,
          audioContextRef.current?.currentTime || 0,
          0.02
        );
      }
      return next;
    });
  }, [desktopVolume]);

  // Mic Mute Toggle
  const toggleMicMute = useCallback(() => {
    setMicMuted(prev => {
      const next = !prev;
      if (micGainNodeRef.current) {
        micGainNodeRef.current.gain.setTargetAtTime(
          next ? 0 : micVolume,
          audioContextRef.current?.currentTime || 0,
          0.02
        );
      }
      return next;
    });
  }, [micVolume]);

  // Headphone Monitoring Toggle
  const toggleMonitoring = useCallback(() => {
    setIsMonitoring(prev => {
      const next = !prev;
      if (monitorGainNodeRef.current) {
        monitorGainNodeRef.current.gain.setTargetAtTime(
          next ? 1 : 0,
          audioContextRef.current?.currentTime || 0,
          0.05
        );
      }
      return next;
    });
  }, []);

  // Record OBS Mixed Audio Clip
  const startRecordingClip = useCallback(() => {
    if (!masterDestNodeRef.current) {
      getOrCreateAudioContext();
    }
    const stream = masterDestNodeRef.current?.stream;
    if (!stream || stream.getAudioTracks().length === 0) {
      setError('Please start Desktop Audio or Mic before recording.');
      return;
    }

    try {
      audioChunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';

      const recorder = new MediaRecorder(stream, { mimeType });
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setRecordedAudioBlob(blob);
        setRecordedAudioUrl(url);
      };

      recorder.start(250);
      mediaRecorderRef.current = recorder;
      setIsRecordingClip(true);
    } catch (err: any) {
      setError(`Failed to start recording: ${err.message || err}`);
    }
  }, [getOrCreateAudioContext]);

  const stopRecordingClip = useCallback(async (): Promise<Blob | null> => {
    return new Promise((resolve) => {
      if (!mediaRecorderRef.current || mediaRecorderRef.current.state === 'inactive') {
        setIsRecordingClip(false);
        resolve(recordedAudioBlob);
        return;
      }

      mediaRecorderRef.current.onstop = () => {
        const mimeType = mediaRecorderRef.current?.mimeType || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setRecordedAudioBlob(blob);
        setRecordedAudioUrl(url);
        setIsRecordingClip(false);
        resolve(blob);
      };

      mediaRecorderRef.current.stop();
    });
  }, [recordedAudioBlob]);

  const clearRecordedClip = useCallback(() => {
    if (recordedAudioUrl) {
      URL.revokeObjectURL(recordedAudioUrl);
    }
    setRecordedAudioUrl(null);
    setRecordedAudioBlob(null);
  }, [recordedAudioUrl]);

  // Speech Recognition for live transcription
  const startTranscribing = useCallback(() => {
    if (!('webkitSpeechRecognition' in window) && !('speechRecognition' in window)) {
      setError('Browser speech recognition API is not supported in this browser.');
      return;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).speechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsTranscribing(true);
    };

    recognition.onerror = (e: any) => {
      console.warn('SpeechRecognition error:', e);
    };

    recognition.onend = () => {
      setIsTranscribing(false);
    };

    recognition.onresult = (event: any) => {
      let fullTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        fullTranscript += event.results[i][0].transcript + ' ';
      }
      const trimmed = fullTranscript.trim();
      setLiveTranscript(trimmed);
      if (onTranscriptUpdate) {
        onTranscriptUpdate(trimmed);
      }
    };

    try {
      recognition.start();
      speechRecognitionRef.current = recognition;
    } catch {
      // Ignored if already started
    }
  }, [onTranscriptUpdate]);

  const stopTranscribing = useCallback(() => {
    if (speechRecognitionRef.current) {
      speechRecognitionRef.current.stop();
      speechRecognitionRef.current = null;
    }
    setIsTranscribing(false);
  }, []);

  const clearTranscript = useCallback(() => {
    setLiveTranscript('');
  }, []);

  const clearError = useCallback(() => {
    setError(null);
    setInfoMessage(null);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      if (desktopStreamRef.current) {
        desktopStreamRef.current.getTracks().forEach(t => t.stop());
      }
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach(t => t.stop());
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {});
      }
      if (speechRecognitionRef.current) {
        speechRecognitionRef.current.stop();
      }
    };
  }, []);

  return {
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
    activeSource,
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
    setActiveSource,
    startRecordingClip,
    stopRecordingClip,
    clearRecordedClip,
    startTranscribing,
    stopTranscribing,
    clearTranscript,
    clearError
  };
}
