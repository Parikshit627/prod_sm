/**
 * Watermark Component
 * 
 * Displays a watermark with "Rc" text inside a circle
 * Positioned at bottom-left of each page
 */

import React from 'react';

const Watermark: React.FC = () => {
  return (
    <div className="relative inline-block">
      {/* Circle */}
      <svg width="40" height="40" viewBox="0 0 40 40" className="opacity-30">
        <circle
          cx="20"
          cy="20"
          r="18"
          fill="none"
          stroke="#000000"
          strokeWidth="2"
        />
        {/* "Rc" text inside circle */}
        <text
          x="20"
          y="25"
          fontSize="16"
          fontWeight="bold"
          fontFamily="Arial, sans-serif"
          textAnchor="middle"
          fill="#000000"
        >
          Rc
        </text>
      </svg>
    </div>
  );
};

export default Watermark;
