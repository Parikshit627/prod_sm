/**
 * Watermark Component
 * 
 * Displays "SURVEYMASTER" with "Rc" inside a circle
 * Used at the bottom left of each page
 * Imported from Figma design - scaled to match original watermark size
 * 
 * Structure: SURVEYMASTER text + Circle with Rc inside
 * Original size maintained: height approximately 13px to match page layout
 */

import React from 'react';
import svgPathsSurveymaster from '../imports/svg-nya64jqh2l';
import svgPathsCircle from '../imports/svg-j7airbliso';

const Watermark: React.FC = React.memo(() => {
  return (
    <div className="flex items-center" style={{ height: '13px', opacity: 0.35 }}>
      {/* SURVEYMASTER Text */}
      <div className="relative" style={{ width: '105px', height: '13px' }}>
        <svg
          className="block size-full"
          fill="none"
          preserveAspectRatio="xMinYMid meet"
          viewBox="0 0 1657 154"
          style={{ filter: 'drop-shadow(0 0.5px 1px rgba(0,0,0,0.05))' }}
        >
          <g>
            <path d={svgPathsSurveymaster.p2045ae40} fill="#D9D9D9" stroke="#65637D" strokeWidth="3.21491" />
            <path d={svgPathsSurveymaster.p2b2bc980} fill="#D9D9D9" stroke="#65637D" strokeWidth="3.21491" />
            <path d={svgPathsSurveymaster.p23d9a780} fill="#D9D9D9" stroke="#65637D" strokeWidth="3.21491" />
            <path d={svgPathsSurveymaster.p1a93c280} fill="#D9D9D9" stroke="#65637D" strokeWidth="3.21491" />
            <path d={svgPathsSurveymaster.p25ce5a00} fill="#D9D9D9" stroke="#65637D" strokeWidth="3.21491" />
            <path d={svgPathsSurveymaster.p32cca880} fill="#D9D9D9" stroke="#65637D" strokeWidth="3.21491" />
            <path d={svgPathsSurveymaster.p125bf580} fill="#D9D9D9" stroke="#65637D" strokeWidth="3.21491" />
            <path d={svgPathsSurveymaster.p1f08c100} fill="#D9D9D9" stroke="#65637D" strokeWidth="3.21491" />
            <path d={svgPathsSurveymaster.pf04fb00} fill="#D9D9D9" stroke="#65637D" strokeWidth="3.21491" />
            <path d={svgPathsSurveymaster.pee6f820} fill="#D9D9D9" stroke="#65637D" strokeWidth="3.21491" />
            <path d={svgPathsSurveymaster.p24953800} fill="#D9D9D9" stroke="#65637D" strokeWidth="3.21491" />
            <path d={svgPathsSurveymaster.p14d3900} fill="#D9D9D9" stroke="#65637D" strokeWidth="3.21491" />
          </g>
        </svg>
      </div>

      {/* Circle with Rc inside - matching Figma structure */}
      <div className="relative ml-[1px]" style={{ width: '13px', height: '13px' }}>
        <svg
          className="block size-full"
          fill="none"
          preserveAspectRatio="xMidYMid meet"
          viewBox="0 0 281 281"
        >
          <g>
            {/* Circle with concentric rings */}
            <mask fill="white" id="watermark-circle-mask">
              <path d={svgPathsCircle.p2bcac570} />
            </mask>
            <path d={svgPathsCircle.p2bcac570} fill="#D9D9D9" />
            <path d={svgPathsCircle.p35518240} fill="black" mask="url(#watermark-circle-mask)" />

            {/* Rc text inside the circle - positioned as per Figma design */}
            <g transform="translate(49.3, 71.8)">
              <svg
                width="182.842"
                height="123.969"
                viewBox="0 0 189 130"
                fill="none"
                preserveAspectRatio="xMidYMid meet"
              >
                <path
                  d={svgPathsCircle.p12bb2e00}
                  fill="#D9D9D9"
                  stroke="black"
                  strokeWidth="3"
                />
              </svg>
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
});

Watermark.displayName = 'Watermark';

export default Watermark;
