import React, { useEffect, useRef, useState } from 'react';
import StaticLogoBackground from './StaticLogoBackground';
import { Sliders, Upload, RefreshCw, Eye, EyeOff, Zap, Sparkles } from 'lucide-react';

interface CosmicUniverseBackgroundProps {
  showSideLabels?: boolean;
  className?: string;
  defaultOpacity?: number;
}

export default function CosmicUniverseBackground({
  showSideLabels = false,
  className = '',
  defaultOpacity = 1.0
}: CosmicUniverseBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // User customizable background controls with localStorage persistence
  const [backgroundOpacity, setBackgroundOpacity] = useState<number>(() => {
    const saved = localStorage.getItem('mindstorm_bg_opacity');
    return saved !== null ? parseFloat(saved) : defaultOpacity;
  });

  const [customImageUrl, setCustomImageUrl] = useState<string | null>(() => {
    return localStorage.getItem('mindstorm_custom_bg_url') || null;
  });

  const [showDnaHelix, setShowDnaHelix] = useState<boolean>(() => {
    const saved = localStorage.getItem('mindstorm_show_dna');
    return saved !== null ? saved === 'true' : true;
  });

  const [showLightbulb, setShowLightbulb] = useState<boolean>(() => {
    const saved = localStorage.getItem('mindstorm_show_lightbulb');
    return saved !== null ? saved === 'true' : true;
  });

  const [showControlPanel, setShowControlPanel] = useState<boolean>(false);
  const [surgeTrigger, setSurgeTrigger] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Handle custom image file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          setCustomImageUrl(result);
          try {
            localStorage.setItem('mindstorm_custom_bg_url', result);
          } catch (err) {
            console.warn('Storage limit reached for local background image', err);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResetToDefault = () => {
    setCustomImageUrl(null);
    localStorage.removeItem('mindstorm_custom_bg_url');
    setBackgroundOpacity(1.0);
    localStorage.setItem('mindstorm_bg_opacity', '1.0');
    setShowDnaHelix(true);
    localStorage.setItem('mindstorm_show_dna', 'true');
    setShowLightbulb(true);
    localStorage.setItem('mindstorm_show_lightbulb', 'true');
  };

  const handleOpacityChange = (val: number) => {
    setBackgroundOpacity(val);
    localStorage.setItem('mindstorm_bg_opacity', val.toString());
  };

  const toggleDna = () => {
    setShowDnaHelix(prev => {
      const next = !prev;
      localStorage.setItem('mindstorm_show_dna', String(next));
      return next;
    });
  };

  const toggleLightbulb = () => {
    setShowLightbulb(prev => {
      const next = !prev;
      localStorage.setItem('mindstorm_show_lightbulb', String(next));
      return next;
    });
  };

  const triggerSurge = () => {
    setSurgeTrigger(Date.now());
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Subtle starfield particles (gentle stardust that doesn't block the background)
    const starCount = 65;
    const stars = Array.from({ length: starCount }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.5 + 0.2,
      speed: Math.random() * 0.015 + 0.005,
      color: Math.random() > 0.5 ? '#00f0ff' : Math.random() > 0.3 ? '#fbbf24' : '#ffffff'
    }));

    // Neural nodes inside modernized brain lightbulb
    const neuralNodes = Array.from({ length: 18 }).map((_, i) => ({
      angle: (i / 18) * Math.PI * 2,
      dist: Math.random() * 22 + 6,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      color: i % 3 === 0 ? '#00f0ff' : i % 3 === 1 ? '#818cf8' : '#fbbf24',
      size: Math.random() * 1.8 + 1.2,
      pulse: Math.random() * Math.PI
    }));

    let time = 0;
    let surgeEnergy = 0;

    const render = () => {
      time += 0.016;
      // Complete clear - 100% transparent canvas so static background shines through with ZERO obstruction
      ctx.clearRect(0, 0, width, height);

      // Decay surge
      if (surgeEnergy > 0.01) {
        surgeEnergy *= 0.94;
      } else {
        surgeEnergy = 0;
      }

      // 1. Subtle Twinkling Ambient Stardust (Unobtrusive)
      for (const star of stars) {
        star.alpha += Math.sin(time * star.speed * 10) * 0.008;
        const currentAlpha = Math.max(0.1, Math.min(0.65, star.alpha));
        ctx.fillStyle = star.color;
        ctx.globalAlpha = currentAlpha;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 2. ANIMATED DNA DOUBLE HELIX ON THE SIDES (Left and Right margins)
      if (showDnaHelix && width > 640) {
        const strandPoints = 38;
        const dnaTop = height * 0.08;
        const dnaHeight = height * 0.82;

        const drawSideHelix = (centerX: number, phaseOffset: number, label: string) => {
          for (let i = 0; i < strandPoints; i++) {
            const progress = i / strandPoints;
            const y = dnaTop + progress * dnaHeight;
            const phase = time * 2.2 + progress * Math.PI * 5.4 + phaseOffset;
            const amplitude = Math.sin(phase) * 34;

            const x1 = centerX + amplitude;
            const x2 = centerX - amplitude;
            const z1 = Math.cos(phase); // 3D depth

            // Hydrogen bond connection rung
            ctx.beginPath();
            ctx.moveTo(x1, y);
            ctx.lineTo(x2, y);
            const bondAlpha = 0.2 + (z1 + 1) * 0.28;
            ctx.strokeStyle = i % 2 === 0 ? `rgba(0, 240, 255, ${bondAlpha})` : `rgba(251, 191, 36, ${bondAlpha})`;
            ctx.lineWidth = 1.4;
            ctx.stroke();

            // Traveling nucleotide energy pulse
            const pulsePhase = (time * 3 - progress * 8) % (Math.PI * 2);
            const isPulseActive = Math.cos(pulsePhase) > 0.85;

            // Strand A (Quantum Cyan Nucleotide)
            ctx.beginPath();
            const r1 = Math.max(2.2, 3.6 + z1 * 1.8 + (isPulseActive ? 1.2 : 0));
            ctx.arc(x1, y, r1, 0, Math.PI * 2);
            ctx.fillStyle = z1 > 0 ? (isPulseActive ? '#ffffff' : '#00f0ff') : '#0284c7';
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = z1 > 0 ? (isPulseActive ? 18 : 10) : 2;
            ctx.fill();
            ctx.shadowBlur = 0;

            // Strand B (Quantum Amber / Gold Nucleotide)
            ctx.beginPath();
            const r2 = Math.max(2.2, 3.6 - z1 * 1.8 + (isPulseActive ? 1.2 : 0));
            ctx.arc(x2, y, r2, 0, Math.PI * 2);
            ctx.fillStyle = z1 < 0 ? (isPulseActive ? '#ffffff' : '#fbbf24') : '#d97706';
            ctx.shadowColor = '#fbbf24';
            ctx.shadowBlur = z1 < 0 ? (isPulseActive ? 18 : 10) : 2;
            ctx.fill();
            ctx.shadowBlur = 0;
          }

          // Subtle side helix label
          ctx.font = 'bold 9px "JetBrains Mono", monospace';
          ctx.fillStyle = 'rgba(56, 189, 248, 0.75)';
          ctx.textAlign = 'center';
          ctx.fillText(label, centerX, dnaTop - 12);
        };

        // Left Side Double Helix (docked safely in margin)
        const leftX = Math.min(width * 0.05, 80);
        drawSideHelix(leftX, 0, '🧬 HELIX • L');

        // Right Side Double Helix (docked safely in margin)
        const rightX = width - Math.min(width * 0.05, 80);
        drawSideHelix(rightX, Math.PI / 2, '🧬 HELIX • R');
      }

      // 3. MODERNIZED BRAIN LIGHTBULB (High-Tech Cognitive Core)
      if (showLightbulb && width > 768) {
        // Positioned gracefully at top-right quadrant
        const bulbX = width > 1280 ? width * 0.88 : width - 95;
        const bulbY = height * 0.20;
        const bulbScale = 0.62;

        ctx.save();
        ctx.translate(bulbX, bulbY);
        ctx.scale(bulbScale, bulbScale);

        // A. Modern Holographic Quantum Aura
        const pulse = 0.25 + Math.sin(time * 3.5) * 0.12 + surgeEnergy * 0.5;
        const auraGrad = ctx.createRadialGradient(0, -30, 10, 0, -30, 120);
        auraGrad.addColorStop(0, `rgba(0, 240, 255, ${pulse * 0.6})`);
        auraGrad.addColorStop(0.4, `rgba(129, 140, 248, ${pulse * 0.4})`);
        auraGrad.addColorStop(0.7, `rgba(251, 191, 36, ${pulse * 0.25})`);
        auraGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(0, -30, 120, 0, Math.PI * 2);
        ctx.fill();

        // B. Modernized Aerospace Cyber-Titanium Base (Replacing antique brass Edison screw)
        const baseY = 42;
        const baseWidth = 44;
        const baseHeight = 36;

        // Brushed titanium chassis
        const baseGrad = ctx.createLinearGradient(-baseWidth / 2, baseY, baseWidth / 2, baseY + baseHeight);
        baseGrad.addColorStop(0, '#0f172a');
        baseGrad.addColorStop(0.3, '#334155');
        baseGrad.addColorStop(0.7, '#1e293b');
        baseGrad.addColorStop(1, '#090d16');

        ctx.fillStyle = baseGrad;
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-baseWidth / 2, baseY, baseWidth, baseHeight, [4, 4, 10, 10]);
        ctx.fill();
        ctx.stroke();

        // Micro-cooling cyber vents & LED status bus
        for (let v = 0; v < 3; v++) {
          const vy = baseY + 8 + v * 9;
          ctx.beginPath();
          ctx.moveTo(-baseWidth / 2 + 6, vy);
          ctx.lineTo(baseWidth / 2 - 6, vy);
          ctx.strokeStyle = v === 1 ? '#00f0ff' : 'rgba(56, 189, 248, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Magnetic Levitation Collar Ring
        ctx.beginPath();
        ctx.ellipse(0, baseY, baseWidth / 2 + 4, 6, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 240, 255, 0.35)';
        ctx.fill();
        ctx.strokeStyle = '#00f0ff';
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 12;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // C. Modernized Crystal Quantum Capsule Contour
        ctx.beginPath();
        ctx.moveTo(-18, baseY);
        // Aerodynamic laser-cut curves
        ctx.bezierCurveTo(-34, 18, -68, -10, -68, -48);
        ctx.arc(0, -48, 68, Math.PI, 0, false);
        ctx.bezierCurveTo(68, -10, 34, 18, 18, baseY);
        ctx.closePath();

        // Multi-refractive glass fill
        const glassGrad = ctx.createLinearGradient(0, -116, 0, baseY);
        glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
        glassGrad.addColorStop(0.3, 'rgba(0, 240, 255, 0.08)');
        glassGrad.addColorStop(0.7, 'rgba(129, 140, 248, 0.05)');
        glassGrad.addColorStop(1, 'rgba(255, 255, 255, 0.04)');
        ctx.fillStyle = glassGrad;
        ctx.fill();

        // Holographic crystal rim stroke with neon luminescence
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 2.2;
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 18 + surgeEnergy * 25;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Secondary inner prismatic edge
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // D. Modernized 3D Neural Brain Cortex (Sculpted biological lobes & quantum synapsing)
        const brainY = -48;

        // Left Cerebral Hemisphere (Cyan Logic Core)
        ctx.beginPath();
        ctx.ellipse(-16, brainY, 20, 28, -0.25, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 240, 255, 0.22)';
        ctx.fill();
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 1.6;
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Right Cerebral Hemisphere (Electric Violet Creative Core)
        ctx.beginPath();
        ctx.ellipse(16, brainY, 20, 28, 0.25, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(129, 140, 248, 0.22)';
        ctx.fill();
        ctx.strokeStyle = '#818cf8';
        ctx.lineWidth = 1.6;
        ctx.shadowColor = '#818cf8';
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Sulcal convolutions inside lobes (Brain folds)
        ctx.beginPath();
        ctx.moveTo(-24, brainY - 10);
        ctx.bezierCurveTo(-14, brainY - 14, -8, brainY + 4, -18, brainY + 12);
        ctx.moveTo(24, brainY - 10);
        ctx.bezierCurveTo(14, brainY - 14, 8, brainY + 4, 18, brainY + 12);
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.7)';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Central Quantum Photon Emitter (Center Core of Intelligence)
        ctx.beginPath();
        const coreRadius = 9 + Math.sin(time * 5) * 2 + surgeEnergy * 6;
        ctx.arc(0, brainY, coreRadius, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 20 + surgeEnergy * 20;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Interconnected Neural Synapse Graph
        for (let i = 0; i < neuralNodes.length; i++) {
          const node = neuralNodes[i];
          node.pulse += 0.05;
          const nodeX = Math.cos(node.angle + time * 0.8) * (node.dist + Math.sin(node.pulse) * 4);
          const nodeY = brainY + Math.sin(node.angle + time * 0.8) * (node.dist * 0.8 + Math.cos(node.pulse) * 4);

          // Synaptic node point
          ctx.beginPath();
          ctx.arc(nodeX, nodeY, node.size + (surgeEnergy > 0.1 ? 1 : 0), 0, Math.PI * 2);
          ctx.fillStyle = node.color;
          ctx.shadowColor = node.color;
          ctx.shadowBlur = 8;
          ctx.fill();
          ctx.shadowBlur = 0;

          // Synaptic firing connection to photon core
          if (i % 2 === 0) {
            ctx.beginPath();
            ctx.moveTo(nodeX, nodeY);
            ctx.lineTo(0, brainY);
            ctx.strokeStyle = `rgba(0, 240, 255, ${0.15 + Math.sin(time * 4 + i) * 0.25})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }

        // Dynamic High-Velocity Synaptic Spark Bursts
        for (let s = 0; s < 6; s++) {
          const sparkAngle = time * 3.8 + (s * Math.PI * 2) / 6;
          const sparkDist = 34 + Math.sin(time * 8 + s) * 14 + surgeEnergy * 28;
          const sx = Math.cos(sparkAngle) * sparkDist;
          const sy = brainY + Math.sin(sparkAngle) * (sparkDist * 0.85);

          ctx.beginPath();
          ctx.arc(sx, sy, 2.4, 0, Math.PI * 2);
          ctx.fillStyle = s % 2 === 0 ? '#00f0ff' : '#fbbf24';
          ctx.shadowColor = s % 2 === 0 ? '#00f0ff' : '#fbbf24';
          ctx.shadowBlur = 14;
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        ctx.restore();

        // Modern Cyber HUD Label
        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        ctx.fillStyle = '#00f0ff';
        ctx.textAlign = 'center';
        ctx.fillText('⚡ QUANTUM COGNITIVE CORE', bulbX, bulbY - 60);

        ctx.font = '8px "JetBrains Mono", monospace';
        ctx.fillStyle = '#fbbf24';
        ctx.fillText('SYNAPTIC SYNTHESIS • ACTIVE', bulbX, bulbY - 48);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [showDnaHelix, showLightbulb, surgeTrigger]);

  return (
    <div className={`fixed inset-0 pointer-events-none z-0 overflow-hidden ${className}`}>
      {/* Static Logo Background - The attached image shining brilliantly with 100% clarity */}
      <StaticLogoBackground 
        opacity={backgroundOpacity} 
        customImageUrl={customImageUrl} 
      />

      {/* Interactive & Animated Canvas (Starfield, Dual Side DNA Helixes, Modernized Brain Lightbulb Core) */}
      <canvas ref={canvasRef} className="w-full h-full block relative z-10" />

      {/* Ambient Quick FX / Background Control Widget */}
      <div className="fixed bottom-4 right-4 z-40 pointer-events-auto">
        {!showControlPanel ? (
          <div className="flex items-center gap-2">
            <button
              onClick={triggerSurge}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/70 hover:bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 backdrop-blur-md text-[11px] font-mono transition-all shadow-lg hover:shadow-[0_0_20px_rgba(0,240,255,0.4)]"
              title="Trigger Synaptic Surge in Modernized Brain Core"
            >
              <Zap className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>Synaptic Pulse</span>
            </button>
            <button
              onClick={() => setShowControlPanel(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/70 hover:bg-slate-900/80 text-slate-300 hover:text-cyan-400 border border-slate-700/60 backdrop-blur-md text-[11px] font-mono transition-all shadow-lg hover:border-cyan-500/50"
              title="Adjust Static Logo Background & Animated Layers"
            >
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              <span>Visual FX</span>
            </button>
          </div>
        ) : (
          <div className="w-72 p-4 rounded-2xl bg-slate-950/85 border border-cyan-500/40 backdrop-blur-xl shadow-2xl space-y-3.5 text-xs text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
              <span className="font-black text-cyan-400 font-mono flex items-center gap-1.5 uppercase text-[11px]">
                <Sparkles className="w-3.5 h-3.5" /> Visual FX Controls
              </span>
              <button
                onClick={() => setShowControlPanel(false)}
                className="text-slate-400 hover:text-white text-xs px-1.5 py-0.5 rounded hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            {/* Static Background Opacity Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-mono">
                <span className="text-slate-300">Static Background Opacity</span>
                <span className="text-amber-400 font-bold">{Math.round(backgroundOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="1.0"
                step="0.05"
                value={backgroundOpacity}
                onChange={(e) => handleOpacityChange(parseFloat(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
            </div>

            {/* Toggles for Animated Layers */}
            <div className="space-y-2 pt-1 border-t border-slate-800/80">
              <div className="flex items-center justify-between">
                <span className="text-[11px] flex items-center gap-1.5">
                  🧬 <span>DNA Helix on Sides</span>
                </span>
                <button
                  onClick={toggleDna}
                  className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-all ${
                    showDnaHelix
                      ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300'
                      : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}
                >
                  {showDnaHelix ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  <span className="text-[10px] font-bold">{showDnaHelix ? 'ACTIVE' : 'OFF'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[11px] flex items-center gap-1.5">
                  💡 <span>Modern Brain Core</span>
                </span>
                <button
                  onClick={toggleLightbulb}
                  className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-all ${
                    showLightbulb
                      ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                      : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}
                >
                  {showLightbulb ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  <span className="text-[10px] font-bold">{showLightbulb ? 'ACTIVE' : 'OFF'}</span>
                </button>
              </div>
            </div>

            {/* Quick Synaptic Surge button */}
            <button
              onClick={triggerSurge}
              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-amber-500/20 border border-cyan-500/40 text-cyan-300 hover:text-white flex items-center justify-center gap-2 text-xs font-bold transition-all shadow-md"
            >
              <Zap className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>Fire Synaptic Surge</span>
            </button>

            {/* Upload or Reset Custom Image */}
            <div className="pt-2 border-t border-slate-800/80 space-y-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-1.5 px-3 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-slate-300 hover:text-white flex items-center justify-center gap-1.5 text-[11px] transition-all"
              >
                <Upload className="w-3 h-3 text-cyan-400" />
                <span>Upload Custom Image</span>
              </button>

              <button
                onClick={handleResetToDefault}
                className="w-full py-1 px-2 rounded bg-slate-900/60 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-cyan-300 text-[10px] flex items-center justify-center gap-1 transition-all"
              >
                <RefreshCw className="w-2.5 h-2.5 text-cyan-400" />
                <span>Reset to Attached MindStorm Logo</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
