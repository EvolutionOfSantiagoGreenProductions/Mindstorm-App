import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Zap, Sparkles, Activity } from 'lucide-react';

interface BrainstormVisualizerProps {
  isEnriching?: boolean;
  densityMultiplier?: number;
  className?: string;
  mode?: string;
}

export default function BrainstormVisualizer({
  isEnriching = false,
  densityMultiplier = 2.4,
  className = '',
  mode = 'enrichment'
}: BrainstormVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [synapticPulse, setSynapticPulse] = useState(0);

  const handlePulse = () => {
    setSynapticPulse(Date.now());
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.offsetWidth || 700);
    let height = (canvas.height = canvas.offsetHeight || 320);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth || 700;
      height = canvas.height = canvas.offsetHeight || 320;
    };

    window.addEventListener('resize', handleResize);

    // Floating neural nodes inside modernized brain core
    const brainNodeCount = isEnriching ? 38 : 26;
    const brainNodes = Array.from({ length: brainNodeCount }).map(() => ({
      rx: (Math.random() - 0.5) * 72,
      ry: (Math.random() - 0.5) * 52 - 24,
      vx: (Math.random() - 0.5) * (isEnriching ? 1.6 : 0.7),
      vy: (Math.random() - 0.5) * (isEnriching ? 1.6 : 0.7),
      color: Math.random() > 0.4 ? '#00f0ff' : Math.random() > 0.3 ? '#818cf8' : '#fbbf24',
      size: Math.random() * 2 + 1.6
    }));

    // Floating scientific harmonic formulas
    const surroundingEquations = [
      { text: 'E = mc²', x: -160, y: -40, speed: 0.02 },
      { text: '∫ Fx (dv/dsc)', x: 120, y: -60, speed: 0.015 },
      { text: 'algorithms', x: -140, y: 30, speed: 0.025 },
      { text: 'Δv', x: 130, y: 20, speed: 0.018 },
      { text: 'a² + b² = c²', x: 110, y: 80, speed: 0.02 }
    ];

    let time = 0;
    let burstIntensity = 0;

    const render = () => {
      time += isEnriching ? 0.028 : 0.016;
      // 100% transparent clear so the static background image shines through!
      ctx.clearRect(0, 0, width, height);

      if (burstIntensity > 0.01) {
        burstIntensity *= 0.93;
      } else {
        burstIntensity = 0;
      }

      const cx = width / 2;
      const cy = height / 2 - 10;

      // Ultra-subtle radiant aura around the modernized lightbulb (non-obstructive)
      const auraGrad = ctx.createRadialGradient(cx, cy - 24, 15, cx, cy - 24, 160);
      const pulse = 0.2 + Math.sin(time * 3.4) * 0.1 + burstIntensity * 0.4;
      auraGrad.addColorStop(0, isEnriching ? `rgba(0, 240, 255, ${pulse * 0.7})` : `rgba(129, 140, 248, ${pulse * 0.5})`);
      auraGrad.addColorStop(0.5, isEnriching ? `rgba(236, 72, 153, ${pulse * 0.3})` : `rgba(251, 191, 36, ${pulse * 0.25})`);
      auraGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(cx, cy - 24, 160, 0, Math.PI * 2);
      ctx.fill();

      // 1. MODERNIZED AEROSPACE CYBER-TITANIUM BASE (Replacing old brass Edison screw)
      const baseY = cy + 58;
      const baseWidth = 54;
      const baseHeight = 44;

      // Brushed titanium & carbon-composite gradient
      const baseGrad = ctx.createLinearGradient(cx - baseWidth / 2, baseY, cx + baseWidth / 2, baseY + baseHeight);
      baseGrad.addColorStop(0, '#0f172a');
      baseGrad.addColorStop(0.3, '#334155');
      baseGrad.addColorStop(0.7, '#1e293b');
      baseGrad.addColorStop(1, '#090d16');

      ctx.fillStyle = baseGrad;
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(cx - baseWidth / 2, baseY, baseWidth, baseHeight, [6, 6, 12, 12]);
      ctx.fill();
      ctx.stroke();

      // Quantum Bus Lines & Status LED slots
      for (let i = 0; i < 3; i++) {
        const slotY = baseY + 9 + i * 11;
        ctx.beginPath();
        ctx.moveTo(cx - baseWidth / 2 + 8, slotY);
        ctx.lineTo(cx + baseWidth / 2 - 8, slotY);
        ctx.strokeStyle = i === 1 ? '#00f0ff' : 'rgba(129, 140, 248, 0.6)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Magnetic Levitation Collar Ring
      ctx.beginPath();
      ctx.ellipse(cx, baseY, baseWidth / 2 + 5, 7, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 240, 255, 0.3)';
      ctx.fill();
      ctx.strokeStyle = '#00f0ff';
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 14 + burstIntensity * 16;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Engraved Cybernetic Status Text on Base
      ctx.font = 'bold 7.5px "JetBrains Mono", monospace';
      ctx.fillStyle = '#38bdf8';
      ctx.textAlign = 'center';
      ctx.fillText('QUANTUM NEURAL ENGINE', cx, baseY + 20);
      ctx.fillStyle = '#fbbf24';
      ctx.fillText('SYNAPSE FREQ: 144 GHz', cx, baseY + 33);

      // 2. MODERNIZED AERODYNAMIC CRYSTAL CAPSULE CONTOUR
      ctx.beginPath();
      ctx.moveTo(cx - 22, baseY);
      // Precision laser-cut curves
      ctx.bezierCurveTo(cx - 38, cy + 24, cx - 88, cy - 12, cx - 88, cy - 48);
      // Geodesic top dome
      ctx.arc(cx, cy - 48, 88, Math.PI, 0, false);
      // Symmetrical right curve down
      ctx.bezierCurveTo(cx + 88, cy - 12, cx + 38, cy + 24, cx + 22, baseY);
      ctx.closePath();

      // Crystal glass fill
      const glassGrad = ctx.createRadialGradient(cx - 24, cy - 54, 12, cx, cy - 24, 96);
      glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.15)');
      glassGrad.addColorStop(0.5, 'rgba(0, 240, 255, 0.06)');
      glassGrad.addColorStop(1, 'rgba(129, 140, 248, 0.08)');
      ctx.fillStyle = glassGrad;
      ctx.fill();

      // Prismatic crystal rim stroke
      ctx.strokeStyle = isEnriching ? '#00f0ff' : 'rgba(0, 240, 255, 0.7)';
      ctx.lineWidth = isEnriching ? 2.8 : 2.0;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = isEnriching ? 24 : 14 + burstIntensity * 20;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Secondary fine laser contour
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // 3. MODERNIZED 3D NEURAL BRAIN CORTEX (Dual Hemispheres & Synaptic Lattice)
      const brainY = cy - 48;

      // Left Hemisphere (Cyan Logic Core)
      ctx.beginPath();
      ctx.ellipse(cx - 26, brainY, 34, 28, -0.22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 240, 255, 0.2)';
      ctx.fill();
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Right Hemisphere (Electric Violet Creative Core)
      ctx.beginPath();
      ctx.ellipse(cx + 26, brainY, 34, 28, 0.22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(129, 140, 248, 0.2)';
      ctx.fill();
      ctx.strokeStyle = '#818cf8';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = '#818cf8';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Anatomical Sulcal Folds
      ctx.beginPath();
      ctx.moveTo(cx - 40, brainY - 10);
      ctx.bezierCurveTo(cx - 26, brainY - 18, cx - 14, brainY + 8, cx - 30, brainY + 16);
      ctx.moveTo(cx + 40, brainY - 10);
      ctx.bezierCurveTo(cx + 26, brainY - 18, cx + 14, brainY + 8, cx + 30, brainY + 16);
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Central Quantum Photon Emitter (Center of illumination)
      ctx.beginPath();
      const photonR = 10 + Math.sin(time * 5.2) * 2.5 + burstIntensity * 8;
      ctx.arc(cx, brainY, photonR, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 24 + burstIntensity * 25;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Active Neural Synapse Graph
      for (let i = 0; i < brainNodes.length; i++) {
        const bn = brainNodes[i];
        bn.rx += bn.vx;
        bn.ry += bn.vy;

        if (Math.abs(bn.rx) > 58) bn.vx *= -1;
        if (Math.abs(bn.ry) > 42) bn.vy *= -1;

        const nx = cx + bn.rx;
        const ny = brainY + bn.ry;

        ctx.beginPath();
        ctx.arc(nx, ny, bn.size, 0, Math.PI * 2);
        ctx.fillStyle = bn.color;
        ctx.shadowColor = bn.color;
        ctx.shadowBlur = 9;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Dynamic synaptic firing lines
        for (let j = i + 1; j < brainNodes.length; j++) {
          const bn2 = brainNodes[j];
          const dist = Math.hypot(bn.rx - bn2.rx, bn.ry - bn2.ry);
          if (dist < 44) {
            ctx.beginPath();
            ctx.moveTo(nx, ny);
            ctx.lineTo(cx + bn2.rx, brainY + bn2.ry);
            ctx.strokeStyle = bn.color;
            ctx.globalAlpha = (1 - dist / 44) * (isEnriching ? 0.85 : 0.45);
            ctx.lineWidth = 1.1;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }

      // Quantum Bus Conduits connecting base to brain core
      ctx.beginPath();
      ctx.moveTo(cx - 14, baseY);
      ctx.lineTo(cx - 16, brainY + 34);
      ctx.moveTo(cx + 14, baseY);
      ctx.lineTo(cx + 16, brainY + 34);
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 2.2;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 4. Surrounding Scientific Formulas (Subtle Luminescence)
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      for (const eq of surroundingEquations) {
        const eqX = cx + eq.x + Math.sin(time * eq.speed * 10) * 8;
        const eqY = brainY + eq.y + Math.cos(time * eq.speed * 10) * 8;

        ctx.fillStyle = '#fbbf24';
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 8;
        ctx.globalAlpha = 0.85;
        ctx.fillText(eq.text, eqX, eqY);
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isEnriching, densityMultiplier, synapticPulse]);

  return (
    <div className={`relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-slate-950/20 backdrop-blur-md shadow-[0_0_40px_rgba(0,240,255,0.15)] ${className}`}>
      {/* Photogenic Mirrored Chrome Highlight Rim */}
      <div className="absolute inset-0 pointer-events-none rounded-2xl border border-white/10" />

      {/* Modernized Interactive Canvas */}
      <canvas 
        ref={canvasRef} 
        onClick={handlePulse}
        className="w-full h-full block cursor-pointer select-none" 
        title="Click to fire neural synaptic pulse"
      />

      {/* Floating Status Bar - Translucent Glass */}
      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[10px] font-mono bg-slate-950/30 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/10 text-slate-300">
        <div className="flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span className="font-bold text-cyan-300">MODERN COGNITIVE CORE</span>
          <span className="text-slate-500 hidden sm:inline">• 128 NEURAL NODES</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handlePulse}
            className="flex items-center gap-1 text-[9px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border border-cyan-400/40 uppercase font-bold transition-all"
          >
            <Zap className="w-2.5 h-2.5" /> PULSE CORE
          </button>
          <span className="text-green-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-ping" />
            SYNCHRONIZED
          </span>
        </div>
      </div>
    </div>
  );
}
