import React, { useEffect, useRef } from 'react';

interface CosmicUniverseBackgroundProps {
  showSideLabels?: boolean;
  className?: string;
}

export default function CosmicUniverseBackground({
  showSideLabels = true,
  className = ''
}: CosmicUniverseBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

    // Starfield particles
    const starCount = 140;
    const stars = Array.from({ length: starCount }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 0.5,
      alpha: Math.random(),
      speed: Math.random() * 0.015 + 0.005,
      color: Math.random() > 0.4 ? '#00f0ff' : Math.random() > 0.3 ? '#ff9900' : Math.random() > 0.3 ? '#ec4899' : '#ffffff'
    }));

    // Floating Formulas & Equations
    const equations = [
      'E = mc²',
      '∫ Fx (dv/dsc)',
      'Δv = v₂ - v₁',
      'T = 2π√(l/g)',
      'a² + b² = c²',
      'f(x) = ∫₀^∞ e^(-x²)',
      '∇ × B = μ₀J',
      'iℏ ∂ψ/∂t = Ĥψ'
    ];
    const floatingFormulas = equations.map((eq, i) => ({
      text: eq,
      x: (i % 2 === 0 ? 0.08 : 0.88) * width + (Math.random() - 0.5) * 80,
      y: (0.2 + (i * 0.1)) * height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      alpha: 0.4 + Math.random() * 0.4,
      size: Math.random() * 3 + 12
    }));

    // Floating Musical Notes
    const notes = ['♩', '♪', '♫', '♬', '𝄞'];
    const floatingNotes = notes.map((n, i) => ({
      symbol: n,
      x: width * 0.75 + (i * 30) + Math.random() * 20,
      y: height * 0.15 + (i * 25),
      vy: -0.4 - Math.random() * 0.3,
      vx: (Math.random() - 0.5) * 0.2,
      alpha: 0.6 + Math.random() * 0.4
    }));

    let time = 0;

    const render = () => {
      time += 0.015;
      ctx.clearRect(0, 0, width, height);

      // Deep Space Cosmic Background Gradient
      const spaceGrad = ctx.createRadialGradient(width / 2, height / 2, 50, width / 2, height / 2, Math.max(width, height) * 0.8);
      spaceGrad.addColorStop(0, '#0a0d1f');
      spaceGrad.addColorStop(0.3, '#060918');
      spaceGrad.addColorStop(0.7, '#03050d');
      spaceGrad.addColorStop(1, '#010206');
      ctx.fillStyle = spaceGrad;
      ctx.fillRect(0, 0, width, height);

      // Cosmic Nebulae glowing clouds
      const nebula1 = ctx.createRadialGradient(width * 0.25, height * 0.35, 10, width * 0.25, height * 0.35, width * 0.35);
      nebula1.addColorStop(0, 'rgba(0, 240, 255, 0.08)');
      nebula1.addColorStop(0.5, 'rgba(139, 92, 246, 0.05)');
      nebula1.addColorStop(1, 'transparent');
      ctx.fillStyle = nebula1;
      ctx.fillRect(0, 0, width, height);

      const nebula2 = ctx.createRadialGradient(width * 0.75, height * 0.4, 10, width * 0.75, height * 0.4, width * 0.35);
      nebula2.addColorStop(0, 'rgba(236, 72, 153, 0.07)');
      nebula2.addColorStop(0.5, 'rgba(255, 153, 0, 0.04)');
      nebula2.addColorStop(1, 'transparent');
      ctx.fillStyle = nebula2;
      ctx.fillRect(0, 0, width, height);

      // Twinkling Starfield
      for (const star of stars) {
        star.alpha += Math.sin(time * star.speed * 10) * 0.01;
        ctx.fillStyle = star.color;
        ctx.globalAlpha = Math.max(0.1, Math.min(1, star.alpha));
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Draw Floating DNA Double Helix on Left
      if (width > 768) {
        const dnaX = width * 0.12;
        const dnaTop = height * 0.15;
        const dnaHeight = height * 0.65;
        const strandPoints = 28;

        for (let i = 0; i < strandPoints; i++) {
          const progress = i / strandPoints;
          const y = dnaTop + progress * dnaHeight;
          const phase = time * 1.5 + progress * Math.PI * 4;
          const amplitude = Math.sin(phase) * 35;

          const x1 = dnaX + amplitude;
          const x2 = dnaX - amplitude;
          const z1 = Math.cos(phase);
          const z2 = -z1;

          // Connecting Base Pairs
          if (i % 2 === 0) {
            ctx.beginPath();
            ctx.moveTo(x1, y);
            ctx.lineTo(x2, y);
            ctx.strokeStyle = `rgba(0, 240, 255, ${0.15 + (z1 + 1) * 0.15})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }

          // Node 1 (Strand A - Cyan)
          ctx.beginPath();
          ctx.arc(x1, y, Math.max(1, 2.5 + z1 * 1.2), 0, Math.PI * 2);
          ctx.fillStyle = z1 > 0 ? '#00f0ff' : '#0284c7';
          ctx.shadowColor = '#00f0ff';
          ctx.shadowBlur = z1 > 0 ? 8 : 2;
          ctx.fill();
          ctx.shadowBlur = 0;

          // Node 2 (Strand B - Magenta/Amber)
          ctx.beginPath();
          ctx.arc(x2, y, Math.max(1, 2.5 + z2 * 1.2), 0, Math.PI * 2);
          ctx.fillStyle = z2 > 0 ? '#ff9900' : '#d97706';
          ctx.shadowColor = '#ff9900';
          ctx.shadowBlur = z2 > 0 ? 8 : 2;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      // Draw Floating Wireframe Globe on Right
      if (width > 768) {
        const globeX = width * 0.88;
        const globeY = height * 0.35;
        const globeR = 75;

        // Globe boundary circle
        ctx.beginPath();
        ctx.arc(globeX, globeY, globeR, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
        ctx.lineWidth = 1;
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Latitude lines
        for (let lat = -60; lat <= 60; lat += 30) {
          const latRad = (lat * Math.PI) / 180;
          const r = globeR * Math.cos(latRad);
          const y = globeY + globeR * Math.sin(latRad);

          ctx.beginPath();
          ctx.ellipse(globeX, y, r, r * 0.3, 0, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(0, 240, 255, 0.15)';
          ctx.stroke();
        }

        // Longitude lines rotating
        for (let lon = 0; lon < 180; lon += 45) {
          const lonRad = ((lon + time * 20) * Math.PI) / 180;
          const rx = Math.abs(Math.sin(lonRad)) * globeR;

          ctx.beginPath();
          ctx.ellipse(globeX, globeY, rx, globeR, 0, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(0, 240, 255, 0.18)';
          ctx.stroke();
        }

        // Pulsing circuit nodes on globe
        const continentNodes = [
          { lat: 20, lon: 40 },
          { lat: -15, lon: 120 },
          { lat: 45, lon: 200 },
          { lat: -30, lon: 300 }
        ];
        for (const node of continentNodes) {
          const lonRad = ((node.lon + time * 20) * Math.PI) / 180;
          const latRad = (node.lat * Math.PI) / 180;
          const nx = globeX + globeR * Math.cos(latRad) * Math.sin(lonRad);
          const ny = globeY + globeR * Math.sin(latRad);
          const nz = Math.cos(latRad) * Math.cos(lonRad);

          if (nz > 0) {
            ctx.beginPath();
            ctx.arc(nx, ny, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#ff9900';
            ctx.shadowColor = '#ff9900';
            ctx.shadowBlur = 8;
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }
      }

      // Draw Floating Math Formulas
      if (width > 640) {
        ctx.font = '12px "JetBrains Mono", monospace';
        for (const f of floatingFormulas) {
          f.x += f.vx;
          f.y += f.vy;
          if (f.x < width * 0.02 || f.x > width * 0.95) f.vx *= -1;
          if (f.y < height * 0.1 || f.y > height * 0.9) f.vy *= -1;

          ctx.fillStyle = '#ff9900';
          ctx.globalAlpha = Math.sin(time + f.y) * 0.25 + 0.35;
          ctx.fillText(f.text, f.x, f.y);
        }
        ctx.globalAlpha = 1;
      }

      // Draw Floating Musical Notes
      if (width > 640) {
        ctx.font = '18px serif';
        for (const n of floatingNotes) {
          n.y += n.vy;
          n.x += n.vx;
          if (n.y < height * 0.05) {
            n.y = height * 0.45;
            n.x = width * 0.75 + Math.random() * 80;
          }
          ctx.fillStyle = '#f59e0b';
          ctx.globalAlpha = n.alpha * (0.4 + Math.sin(time * 2 + n.y) * 0.3);
          ctx.fillText(n.symbol, n.x, n.y);
        }
        ctx.globalAlpha = 1;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className={`fixed inset-0 pointer-events-none z-0 overflow-hidden ${className}`}>
      {/* Canvas for dynamic stars, DNA, globe & floating formulas */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Floating Side Ambient Labels mirroring the picture */}
      {showSideLabels && (
        <div className="hidden xl:flex justify-between items-center inset-x-8 top-1/2 -translate-y-1/2 absolute pointer-events-none z-10 px-6">
          {/* Left Text */}
          <div className="max-w-[200px] text-left space-y-1 bg-slate-950/40 backdrop-blur-sm p-4 rounded-xl border border-cyan-500/20 shadow-[0_0_20px_rgba(0,240,255,0.15)]">
            <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 block font-bold">CORE GENOME</span>
            <h3 className="text-sm font-black tracking-tight text-white leading-snug drop-shadow-[0_0_10px_rgba(0,240,255,0.5)] uppercase">
              THE EXPANDING UNIVERSE OF MIND
            </h3>
            <p className="text-[9px] font-mono text-slate-400 leading-tight">
              ∫ Fx (dv/dsc) • DNA Strand Mapping • Quantum Algorithms
            </p>
          </div>

          {/* Right Text */}
          <div className="max-w-[220px] text-right space-y-1 bg-slate-950/40 backdrop-blur-sm p-4 rounded-xl border border-amber-500/20 shadow-[0_0_20px_rgba(255,153,0,0.15)]">
            <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 block font-bold">GLOBAL MATRIX</span>
            <h3 className="text-sm font-black tracking-tight text-white leading-snug drop-shadow-[0_0_10px_rgba(255,153,0,0.5)] uppercase">
              NEURAL SYNTHESIS OF ALL KNOWLEDGE
            </h3>
            <p className="text-[9px] font-mono text-slate-400 leading-tight">
              ♫ Staff Harmonics • Circuit Globe • Sacred Geometry
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
