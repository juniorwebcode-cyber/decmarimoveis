import React, { useEffect, useState } from 'react';

interface CinematicIntroProps {
  brokerName: string;
  creci: string;
  onComplete: () => void;
}

export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  brokerName,
  creci,
  onComplete,
}) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      const quickTimer = window.setTimeout(() => {
        setIsExiting(true);
        window.setTimeout(onComplete, 300);
      }, 900);
      return () => window.clearTimeout(quickTimer);
    }

    const exitTimer = window.setTimeout(() => {
      setIsExiting(true);
    }, 5400);

    const completeTimer = window.setTimeout(() => {
      onComplete();
    }, 6000);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(completeTimer);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setIsExiting(true);
    window.setTimeout(onComplete, 350);
  };

  return (
    <div
      role="presentation"
      aria-label="Abertura cinematográfica Decmar Andrade"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#FAF7F1] select-none transition-opacity duration-500 ease-out ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Open Architectural Elevation & Name Composition (No Box, No Circle, Pure GPU) */}
      <div className="relative z-10 w-full max-w-[1280px] px-4 sm:px-8 lg:px-12 flex flex-col items-center justify-center">
        <svg
          viewBox="0 0 1200 420"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full max-w-[1120px] h-auto"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="warmGlassGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E6C37A" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#A9743F" stopOpacity="0.06" />
            </linearGradient>
          </defs>

          {/* Soft Golden Interior Glow (fades in smoothly after lines) */}
          <g
            className="intro-wash"
            style={{ ['--wash-delay' as string]: '2.2s', ['--wash-dur' as string]: '1.2s' }}
          >
            <polygon points="445,232 600,110 755,232 755,355 445,355" fill="url(#warmGlassGlow)" />
            <rect x="208" y="246" width="198" height="109" fill="url(#warmGlassGlow)" />
            <rect x="765" y="185" width="225" height="76" fill="url(#warmGlassGlow)" />
          </g>

          {/* Group 1: Horizon & Reflection Lines (0.0s) */}
          <path
            pathLength={1}
            d="M 40 355 L 1160 355 M 200 368 L 960 368 M 320 382 L 820 382"
            stroke="#14161A"
            strokeWidth="1.25"
            strokeOpacity="0.7"
            strokeLinecap="round"
            className="intro-stroke"
            style={{ ['--draw-delay' as string]: '0s', ['--draw-dur' as string]: '1.3s' }}
          />

          {/* Group 2: Grand Alpine Gable Roofline & Chimney (0.3s) */}
          <path
            pathLength={1}
            d="M 384 236 L 600 72 L 816 236 M 408 236 L 600 92 L 792 236 M 470 170 L 470 92 L 506 92 L 506 142"
            stroke="#14161A"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="intro-stroke"
            style={{ ['--draw-delay' as string]: '0.3s', ['--draw-dur' as string]: '1.6s' }}
          />

          {/* Group 3: Central Cathedral Glass & Entry Portico (0.7s) */}
          <path
            pathLength={1}
            d="M 442 355 L 442 232 L 600 112 L 758 232 L 758 355 M 600 112 L 600 270 M 498 190 L 702 190 M 442 234 L 758 234 M 492 193 L 492 355 M 542 156 L 542 355 M 658 156 L 658 355 M 708 193 L 708 355"
            stroke="#14161A"
            strokeWidth="1.15"
            strokeLinejoin="round"
            className="intro-stroke"
            style={{ ['--draw-delay' as string]: '0.7s', ['--draw-dur' as string]: '1.6s' }}
          />

          {/* Group 4: Left & Right Modern Pavilions (1.0s) */}
          <path
            pathLength={1}
            d="M 170 232 L 434 232 L 434 244 L 185 244 L 185 232 M 196 244 L 196 355 M 208 244 L 208 355 M 406 244 L 406 355 M 208 256 L 406 256 M 248 256 L 248 355 M 300 256 L 300 355 M 352 256 L 352 355 M 744 174 L 1022 174 L 1022 184 L 744 184 M 765 184 L 765 262 L 995 262 L 995 184 M 822 184 L 822 262 M 880 184 L 880 262 M 938 184 L 938 262 M 758 272 L 1012 272 M 792 272 L 792 355 M 876 272 L 876 355 M 968 272 L 968 355"
            stroke="#14161A"
            strokeWidth="1.2"
            strokeLinejoin="round"
            className="intro-stroke"
            style={{ ['--draw-delay' as string]: '1.0s', ['--draw-dur' as string]: '1.7s' }}
          />

          {/* Group 5: Bronze Architectural Highlights, Portico & Serra Gaúcha Araucárias (1.5s) */}
          <path
            pathLength={1}
            d="M 556 355 L 556 270 L 644 270 L 644 355 M 574 355 L 574 282 L 626 282 L 626 355 M 600 282 L 600 355 M 118 355 L 118 192 M 118 202 C 102 202 90 198 84 192 M 118 202 C 134 202 146 198 152 192 M 118 220 C 98 220 82 215 74 208 M 118 220 C 138 220 152 215 160 208 M 1078 355 L 1078 176 M 1078 186 C 1060 186 1046 182 1038 174 M 1078 186 C 1096 186 1110 182 1118 174 M 1078 206 C 1054 206 1038 201 1028 192 M 1078 206 C 1102 206 1118 201 1128 192"
            stroke="#A9743F"
            strokeWidth="1.35"
            strokeLinecap="round"
            className="intro-stroke"
            style={{ ['--draw-delay' as string]: '1.5s', ['--draw-dur' as string]: '1.6s' }}
          />
        </svg>

        {/* Broker Name Reveal via Pure GPU Transform Curtain (Zero Clip-Path Repaints) */}
        <div className="mt-4 sm:mt-6 text-center relative max-w-4xl w-full flex flex-col items-center">
          <div className="relative inline-block overflow-hidden py-1 px-2">
            <h1
              className="font-serif-display font-normal tracking-wide text-[#14161A] whitespace-nowrap"
              style={{ fontSize: 'clamp(2.3rem, 6.2vw, 5.1rem)', lineHeight: 1.06 }}
            >
              {brokerName}
            </h1>
            {/* Ivory Curtain Mask Sweeping Right via GPU translate3d */}
            <div
              className="intro-ink-curtain pointer-events-none absolute inset-0 bg-[#FAF7F1] flex items-center"
              aria-hidden="true"
            >
              <div className="w-[2px] h-[75%] bg-gradient-to-b from-transparent via-[#A9743F] to-transparent" />
            </div>
          </div>

          {/* Calligraphic Bronze Underline Flourish */}
          <svg
            viewBox="0 0 460 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-52 sm:w-80 h-auto -mt-1"
            aria-hidden="true"
          >
            <path
              pathLength={1}
              d="M 18 20 C 95 12, 175 9, 255 14 C 325 18, 392 13, 442 7 C 390 17, 305 22, 195 25"
              stroke="#A9743F"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="intro-stroke"
              style={{ ['--draw-delay' as string]: '2.5s', ['--draw-dur' as string]: '1.8s' }}
            />
          </svg>

          {/* Clean Unboxed Subtitle */}
          <div
            className="intro-wash mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] sm:text-xs uppercase tracking-[0.24em] text-[#6B655B] font-medium"
            style={{ ['--wash-delay' as string]: '3.5s', ['--wash-dur' as string]: '0.8s' }}
          >
            <span>Imóveis de Médio e Alto Padrão</span>
            <span className="text-[#A9743F]" aria-hidden="true">·</span>
            <span>Gramado &amp; Canela</span>
            <span className="text-[#A9743F]" aria-hidden="true">·</span>
            <span className="text-[#14161A] font-semibold">{creci}</span>
          </div>
        </div>
      </div>

      {/* Bottom Progress Line & Skip Action */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#EFE7DA]">
        <div className="intro-progress-bar h-full w-full bg-[#A9743F]" />
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="btn-fx absolute bottom-5 right-6 z-20 rounded-full bg-[#FFFDF9] border border-[#E5DCC8] text-[11px] uppercase tracking-[0.2em] text-[#6B655B] hover:text-[#14161A] hover:border-[#A9743F] px-5 py-2 cursor-pointer"
      >
        Pular abertura
      </button>
    </div>
  );
};
