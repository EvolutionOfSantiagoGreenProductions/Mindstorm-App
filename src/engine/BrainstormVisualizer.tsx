import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';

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

    // Floating neural nodes inside bulb
    const brainNodeCount = isEnriching ? 40 : 25;
    const brainNodes = Array.from({ length: brainNodeCount }).map(() => ({
      rx: (Math.random() - 0.5) * 70,
      ry: (Math.random() - 0.5) * 50 - 20,
      vx: (Math.random() - 0.5) * (isEnriching ? 1.5 : 0.5),
      vy: (Math.random() - 0.5) * (isEnriching ? 1.5 : 0.5),
      color: Math.random() > 0.4 ? '#ec4899' : Math.random() > 0.3 ? '#00f0ff' : '#ff9900',
      size: Math.random() * 2 + 1.5
    }));

    // Floating equations surrounding bulb
    const surroundingEquations = [
      { text: 'E = mc²', x: -160, y: -40, speed: 0.02 },
      { text: '∫ Fx (dv/dsc)', x: 120, y: -60, speed: 0.015 },
      { text: 'algorithms', x: -140, y: 30, speed: 0.025 },
      { text: 'Δv', x: 130, y: 20, speed: 0.018 },
      { text: 'a² + b² = c²', x: 110, y: 80, speed: 0.02 }
    ];

    let time = 0;

    const render = () => {
      time += isEnriching ? 0.03 : 0.015;
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2 - 10;

      // Dark Cosmic Glow
      const bgGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(width, height) * 0.7);
      bgGrad.addColorStop(0, 'rgba(15, 23, 42, 0.95)');
      bgGrad.addColorStop(0.5, 'rgba(6, 9, 24, 0.98)');
      bgGrad.addColorStop(1, 'rgba(2, 6, 23, 1)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Radial Aura around the lightbulb
      const auraGrad = ctx.createRadialGradient(cx, cy - 20, 20, cx, cy - 20, 150);
      auraGrad.addColorStop(0, isEnriching ? 'rgba(0, 240, 255, 0.25)' : 'rgba(139, 92, 246, 0.15)');
      auraGrad.addColorStop(0.5, isEnriching ? 'rgba(236, 72, 153, 0.12)' : 'rgba(255, 153, 0, 0.08)');
      auraGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(cx, cy - 20, 160, 0, Math.PI * 2);
      ctx.fill();

      // 1. Draw Brass Lightbulb Base
      const baseY = cy + 65;
      const baseWidth = 50;
      const baseHeight = 45;

      // Brass gradient
      const brassGrad = ctx.createLinearGradient(cx - baseWidth / 2, baseY, cx + baseWidth / 2, baseY + baseHeight);
      brassGrad.addColorStop(0, '#d97706');
      brassGrad.addColorStop(0.3, '#fef08a');
      brassGrad.addColorStop(0.7, '#b45309');
      brassGrad.addColorStop(1, '#78350f');

      // Screw threads
      for (let i = 0; i < 4; i++) {
        const threadY = baseY + i * 10;
        ctx.beginPath();
        ctx.ellipse(cx, threadY, baseWidth / 2, 6, 0, 0, Math.PI * 2);
        ctx.fillStyle = brassGrad;
        ctx.fill();
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Engraved Text on Base
      ctx.font = '8px "JetBrains Mono", monospace';
      ctx.fillStyle = '#1c1917';
      ctx.textAlign = 'center';
      ctx.fillText('HIGH VELOCITY • LOGIC • REASONING', cx, baseY + 18);
      ctx.fillText('CALM & COLLECTED', cx, baseY + 32);

      // Contact point bottom
      ctx.beginPath();
      ctx.arc(cx, baseY + baseHeight - 2, 10, 0, Math.PI);
      ctx.fillStyle = '#292524';
      ctx.fill();

      // 2. Draw Glass Lightbulb Contour
      ctx.beginPath();
      ctx.moveTo(cx - 20, baseY);
      // Curve up to bulb head
      ctx.bezierCurveTo(cx - 30, cy + 30, cx - 85, cy - 10, cx - 85, cy - 45);
      // Top round dome
      ctx.arc(cx, cy - 45, 85, Math.PI, 0, false);
      // Right curve down
      ctx.bezierCurveTo(cx + 85, cy - 10, cx + 30, cy + 30, cx + 20, baseY);
      ctx.closePath();

      // Glass fill
      const glassGrad = ctx.createRadialGradient(cx - 20, cy - 50, 10, cx, cy - 20, 90);
      glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
      glassGrad.addColorStop(0.6, 'rgba(0, 240, 255, 0.05)');
      glassGrad.addColorStop(1, 'rgba(139, 92, 246, 0.08)');
      ctx.fillStyle = glassGrad;
      ctx.fill();

      // Glass rim stroke
      ctx.strokeStyle = isEnriching ? 'rgba(0, 240, 255, 0.7)' : 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = isEnriching ? 2.5 : 1.5;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = isEnriching ? 20 : 8;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 3. Draw Inner Glowing Brain Lobes inside Bulb
      const brainY = cy - 45;
      // Left Lobe
      ctx.beginPath();
      ctx.ellipse(cx - 25, brainY, 32, 26, -0.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(236, 72, 153, 0.25)';
      ctx.fill();
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = '#ec4899';
      ctx.shadowBlur = 12;
      ctx.stroke();

      // Right Lobe
      ctx.beginPath();
      ctx.ellipse(cx + 25, brainY, 32, 26, 0.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 240, 255, 0.25)';
      ctx.fill();
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Inner Neural Synapses / Connections
      for (let i = 0; i < brainNodes.length; i++) {
        const bn = brainNodes[i];
        bn.rx += bn.vx;
        bn.ry += bn.vy;

        if (Math.abs(bn.rx) > 55) bn.vx *= -1;
        if (Math.abs(bn.ry) > 40) bn.vy *= -1;

        const nx = cx + bn.rx;
        const ny = brainY + bn.ry;

        ctx.beginPath();
        ctx.arc(nx, ny, bn.size, 0, Math.PI * 2);
        ctx.fillStyle = bn.color;
        ctx.shadowColor = bn.color;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Connect nearby nodes inside brain
        for (let j = i + 1; j < brainNodes.length; j++) {
          const bn2 = brainNodes[j];
          const dist = Math.hypot(bn.rx - bn2.rx, bn.ry - bn2.ry);
          if (dist < 40) {
            ctx.beginPath();
            ctx.moveTo(nx, ny);
            ctx.lineTo(cx + bn2.rx, brainY + bn2.ry);
            ctx.strokeStyle = bn.color;
            ctx.globalAlpha = (1 - dist / 40) * (isEnriching ? 0.8 : 0.4);
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }

      // Filament wires connecting base to brain
      ctx.beginPath();
      ctx.moveTo(cx - 10, baseY);
      ctx.lineTo(cx - 12, brainY + 30);
      ctx.moveTo(cx + 10, baseY);
      ctx.lineTo(cx + 12, brainY + 30);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = '#fef08a';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 4. Surrounding Equations Floating with Golden Glow
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      for (const eq of surroundingEquations) {
        const eqX = cx + eq.x + Math.sin(time * eq.speed * 10) * 10;
        const eqY = brainY + eq.y + Math.cos(time * eq.speed * 10) * 10;

        ctx.fillStyle = '#ff9900';
        ctx.shadowColor = '#ff9900';
        ctx.shadowBlur = 8;
        ctx.globalAlpha = 0.85;
        ctx.fillText(eq.text, eqX, eqY);
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }

      // 5. Left & Right Decorative Symbols (DNA, Sacred Geometry, Treble Clef)
      // Left: DNA Helix mini preview
      ctx.save();
      ctx.translate(cx - 220, cy - 30);
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 1.2;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      for (let t = -40; t <= 40; t += 5) {
        const sin = Math.sin((t / 15) + time);
        ctx.lineTo(sin * 12, t);
      }
      ctx.stroke();
      ctx.restore();

      // Right: Sacred Geometry / Cone & Wireframe
      ctx.save();
      ctx.translate(cx + 220, cy - 30);
      ctx.strokeStyle = '#ff9900';
      ctx.lineWidth = 1.2;
      ctx.shadowColor = '#ff9900';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.polygon = (x: number, y: number, radius: number, sides: number) => {
        const a = (Math.PI * 2) / sides;
        for (let i = 0; i < sides; i++) {
          const px = x + radius * Math.cos(a * i + time);
          const py = y + radius * Math.sin(a * i + time);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      };
      // Draw spinning pentagram / icosahedron wire
      for (let r = 10; r <= 25; r += 7) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isEnriching, mode]);

  return (
    <div className={`relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-slate-950/90 shadow-[0_0_40px_rgba(0,240,255,0.15)] ${className}`}>
      {/* Photogenic Mirrored Chrome Highlight Rim */}
      <div className="absolute inset-0 pointer-events-none rounded-2xl border border-white/20 bg-gradient-to-tr from-cyan-500/10 via-amber-500/5 to-pink-500/10 z-10" />

      {/* Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block min-h-[260px]" />

      {/* Floating Status Bar matching picture theme */}
      <div className="absolute bottom-3 left-4 right-4 z-20 flex flex-wrap gap-2 justify-between items-center bg-slate-950/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-cyan-500/30 text-[11px] font-mono shadow-xl">
        <div className="flex items-center gap-2">
          <motion.div
            animate={isEnriching ? { scale: [1, 1.4, 1], opacity: [0.6, 1, 0.6] } : { opacity: 0.9 }}
            transition={{ repeat: Infinity, duration: 0.8 }}
            className={`w-2.5 h-2.5 rounded-full ${isEnriching ? 'bg-cyan-400 shadow-[0_0_12px_#00F0FF]' : 'bg-amber-400 shadow-[0_0_10px_#ff9900]'}`}
          />
          <span className="text-slate-100 font-extrabold uppercase tracking-wider">
            {isEnriching ? 'NEURAL SYNTHESIS IN PROGRESS' : 'LIGHTBULB BRAIN CORE ACTIVE • MESH ONLINE'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-amber-400 font-extrabold">{densityMultiplier.toFixed(1)}x CONTEXT DENSITY</span>
          <span className="text-cyan-400 font-bold hidden sm:inline">HIGH VELOCITY • LOGIC</span>
        </div>
      </div>
    </div>
  );
}
