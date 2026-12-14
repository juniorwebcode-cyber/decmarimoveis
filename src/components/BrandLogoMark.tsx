import React from 'react';

interface BrandLogoMarkProps {
  className?: string;
}

/**
 * Exclusive transparent architectural monogram emblem crafted for Decmar Andrade
 * (Gramado & Canela alpine gables + Araucaria crest + D·A architectural frame).
 */
export const BrandLogoMark: React.FC<BrandLogoMarkProps> = ({
  className = 'w-9 h-9',
}) => {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer Alpine Gable Roofline in Antique Bronze */}
      <path
        d="M8 34L32 10L56 34"
        stroke="#A9743F"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Secondary Architectural Ridge & Eaves */}
      <path
        d="M15 36L32 19L49 36"
        stroke="#14161A"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Subtle Serra Gaúcha Araucária Pinnacle */}
      <path
        d="M32 6V10M27 11.5C29 10.5 35 10.5 37 11.5"
        stroke="#A9743F"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      {/* Vertical Architectural Pillars */}
      <path
        d="M18 33V52M46 33V52"
        stroke="#14161A"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      {/* Stylized Central A-Frame Arch & Key Axis */}
      <path
        d="M25 52L32 29L39 52"
        stroke="#A9743F"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M28.5 43H35.5"
        stroke="#14424A"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Foundation Horizon Line */}
      <path
        d="M11 52H53"
        stroke="#14161A"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
};
