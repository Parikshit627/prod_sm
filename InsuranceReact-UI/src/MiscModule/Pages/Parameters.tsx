/**
 * About Loss Page Component (Parameters)
 * 
 * Parameters page (Page 2) of the survey report containing:
 * - Assessment Parameters for Cattle/Livestock Policy
 * - Pre-valuation of Asset information
 * 
 * TODO: When integrating with backend:
 * - Implement auto-save for contentEditable fields
 */

import React from 'react';
import { SurveyFieldData } from '../../MISC_DUMMY_DATA/SurveyFieldData';

interface AboutLossPageProps {
  fieldData: SurveyFieldData;
  currentFocusedElement: HTMLElement | null;
  onFocus: (element: HTMLElement) => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFormatUpdate: (element: HTMLElement) => void;
  readOnly?: boolean;
}

const AboutLossPage: React.FC<AboutLossPageProps> = React.memo(({
  fieldData,
  onFocus,
  onFieldChange,
  onFormatUpdate,
  readOnly = false
}) => {
  return (
    <div className="w-full h-full" data-tab="parameters">
      <div className="w-full h-full flex flex-col bg-white relative overflow-hidden">

        {/* Document Title */}
        <div className="text-right mb-0 pb-2.5 border-b border-[#e6e6e6]">
          <h1 className="text-[18pt] m-0" style={{ fontFamily: 'Roboto, sans-serif', fontWeight: '700', color: '#2c5aa0' }}>
            Assessment-Parameters
          </h1>
        </div>

        {/* Parameters Section */}
        <div className="mt-3.5 mb-0 text-[13pt]" style={{ fontFamily: 'Times New Roman, serif', fontWeight: '700', color: '#5a0f1c' }}>
          Parameters
        </div>

        <div
          contentEditable={!readOnly}
          suppressContentEditableWarning
          onFocus={(e) => onFocus(e.target as HTMLElement)}
          onBlur={(e) => onFieldChange('parameters-content', e.target.innerHTML || '')}
          onInput={() => onFormatUpdate(document.activeElement as HTMLElement)}
          className="border border-[#ddd] p-3 mt-2.5 mb-0 bg-white text-justify outline-none rounded-[2px] min-h-[150px] focus:border-[#0066cc] focus:bg-[#f9fbff]"
          style={{ lineHeight: '1.5', fontFamily: 'Times New Roman, serif', fontSize: '13pt' }}
          dangerouslySetInnerHTML={{
            __html: fieldData['parameters-content'] || `<p><strong>Cattle/Livestock Policy — Scope of Indemnity:</strong></p>
<p><strong>Cattle/livestock Policy</strong> indemnifies the Insured for the <em>death of the insured animal</em> caused by disease or accident occurring during the period of insurance, subject to payment up to the <strong>Sum Insured</strong> or the animal's <em>market value at the time of loss</em> (whichever is less). Liability may be limited (for example, to <strong>50%</strong>) where the animal was not in milk or not pregnant at the time of loss. <em>Excluded perils</em> include pre-existing diseases, disease contracted within the initial <strong>15‑day waiting period</strong>, willful or malicious injury, neglect, misuse or unskilled treatment, intentional slaughter (except where humane euthanasia is certified by a qualified veterinarian or as ordered by law), theft/clandestine sale or disappearance, war/hostilities and nuclear risks, and losses during unauthorised air/sea transit. <strong>Permanent Total Disability (PTD)</strong> is not payable unless specifically endorsed by separate premium and then only as per the endorsement limits.</p>
<p><strong>Material Conditions:</strong> Each animal must be sound and healthy at inception and properly identified (ear‑tag). The carcass and tag should be preserved for inspection and prompt veterinary treatment must be provided. Immediate written intimation to the insurer and submission of veterinary/post‑mortem and ownership proofs are required; non‑disclosure, mis‑representation or breach of these obligations may render the policy voidable and may forfeit claims.</p>`
          }}
        />

        {/* Pre-valuation Section */}
        <div className="mt-3.5 mb-0 text-[13pt]" style={{ fontFamily: 'Times New Roman, serif', fontWeight: '700', color: '#5a0f1c' }}>
          Pre-valuation of Asset
        </div>

        <div
          contentEditable={!readOnly}
          suppressContentEditableWarning
          onFocus={(e) => onFocus(e.target as HTMLElement)}
          onBlur={(e) => onFieldChange('pre-valuation-content', e.target.innerHTML || '')}
          onInput={() => onFormatUpdate(document.activeElement as HTMLElement)}
          className="border border-[#ddd] p-3 mt-2.5 mb-0 bg-white text-justify outline-none rounded-[2px] min-h-[150px] focus:border-[#0066cc] focus:bg-[#f9fbff]"
          style={{ lineHeight: '1.5', fontFamily: 'Times New Roman, serif', fontSize: '13pt' }}
          dangerouslySetInnerHTML={{
            __html: fieldData['pre-valuation-content'] || `<p><strong>Valuation, Indemnity & Excess:</strong></p>
<p>The <strong>Sum Insured</strong> of each animal is prima facie fixed on the basis of its market value (or an expressly agreed value) at the time of inception, determined by reference to <em>breed, age, condition</em> and local realisable rates; valuation may be supported by veterinary appraisal, purchase bills or official rate charts. Upon a valid loss (death or covered Permanent Total Disability where endorsed), the Insurer's liability is limited to the <em>pre‑loss market value</em> or the <strong>Sum Insured</strong>, whichever is less. <strong>PTD benefits</strong> — if insured — are payable only to the extent and percentage (for example, <em>75%</em>) expressly provided in the policy endorsement.</p>
<p>Notwithstanding the absence of a conventional monetary "deductible," the policy operates with effective limits and reductions — inter alia sub‑limits for PTD, salvage/value‑of‑remains deductions, age/condition based reductions where stipulated, and rateable adjustments for multiple insurance. The contract is subject to conditions precedent (ear‑tag/identification, animals being sound and disease‑free at inception, observance of waiting periods for disease, prompt veterinary treatment and production of post‑mortem/veterinary certificates); failure to comply with these conditions may result in partial or total repudiation of indemnity.</p>`
          }}
        />



        {/* Page Number - Bottom Right */}
        <div className="absolute bottom-1 right-1 text-[10pt] font-semibold font-roboto-condensed">Page 2</div>
      </div>
    </div>
  );
});

AboutLossPage.displayName = 'AboutLossPage';

export default AboutLossPage;
