import React, { useState } from 'react';

interface StaticLogoBackgroundProps {
  opacity?: number;
  customImageUrl?: string | null;
  className?: string;
}

export default function StaticLogoBackground({
  opacity = 1.0,
  customImageUrl = null,
  className = ''
}: StaticLogoBackgroundProps) {
  const [imageError, setImageError] = useState(false);

  // The user attached image (located at /mindstorm_bg.png)
  const activeImageSrc = customImageUrl || '/mindstorm_bg.png';

  return (
    <div 
      className={`absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden select-none ${className}`}
      style={{ opacity }}
    >
      {!imageError ? (
        <div className="relative w-full h-full flex items-center justify-center">
          <img 
            src={activeImageSrc} 
            alt="MindStorm Static Background"
            className="w-full h-full object-cover object-center filter brightness-105 contrast-105 transition-all duration-700"
            onError={() => setImageError(true)}
            referrerPolicy="no-referrer"
          />
          {/* Unobstructed: No dark vignettes or blackout masks so the image shines brilliantly at all times */}
        </div>
      ) : (
        /* High-fidelity vector SVG fallback in case of loading error */
        <div className="relative w-full h-full flex items-center justify-center bg-slate-950">
          <svg
            viewBox="0 0 1000 1000"
            className="w-full h-full max-w-[1200px] max-h-[1200px] object-contain drop-shadow-[0_0_60px_rgba(0,240,255,0.35)]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="goldLinear" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="25%" stopColor="#eab308" />
                <stop offset="50%" stopColor="#ca8a04" />
                <stop offset="75%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="#a16207" />
              </linearGradient>
              <linearGradient id="goldBevel" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fffbeb" />
                <stop offset="30%" stopColor="#fbbf24" />
                <stop offset="70%" stopColor="#b45309" />
                <stop offset="100%" stopColor="#78350f" />
              </linearGradient>
              <linearGradient id="cyanNeon" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#00f0ff" />
                <stop offset="50%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#818cf8" />
              </linearGradient>
              <radialGradient id="brainGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.8" />
                <stop offset="35%" stopColor="#818cf8" stopOpacity="0.5" />
                <stop offset="70%" stopColor="#0284c7" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
              </radialGradient>
            </defs>

            <circle cx="500" cy="500" r="350" fill="url(#brainGlow)" opacity="0.4" />
            
            {/* Arched banner */}
            <path d="M 200 480 Q 500 410 800 480" fill="none" stroke="url(#cyanNeon)" strokeWidth="6" />
            <text x="500" y="440" textAnchor="middle" fill="url(#goldBevel)" fontFamily="sans-serif" fontSize="56" fontWeight="900" letterSpacing="6">
              MINDSTORM
            </text>
            <text x="500" y="520" textAnchor="middle" fill="#38bdf8" fontFamily="sans-serif" fontSize="24" fontWeight="800" letterSpacing="8">
              INTELLIGENCE ENGINE
            </text>
          </svg>
        </div>
      )}
    </div>
  );
}
