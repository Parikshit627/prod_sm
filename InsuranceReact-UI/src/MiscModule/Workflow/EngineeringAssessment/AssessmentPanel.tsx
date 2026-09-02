import React, { useState, useEffect, useCallback, useRef } from 'react';

export interface EngineeringAssessmentValues {
  cost: number; // Sum Insured [SI]
  insurance: number; // Current Value
  freight: number; // Incidental [C]
  freightOthers: number; // Freight/Oth.
  excessPercent: number; // Policy Excess %
  minimumExcess: number; // Min Policy Excess
  grossLoss: number; // Gross Loss Arrived
  valuationLossInput: number; // Dep/Betterment
  salvage: number; // Salvage Value
  charges: number; // Add : Charges
  otherDeductible: number; // Less : Other Deductions
  lossType: string; // Basis of Settlement
  excessBase: 'claim' | 'si'; // Policy Excess base
  depMethod: string; // Depreciation method
  salvageMethod: string; // Salvage method
  lossMinMethod: string; // Special charges type
  averageClauseMode: 'Applicable' | 'Waived' | 'Adequate';
  otherDeductionType: string;
  notes: string;
}

export const defaultAssessmentValues: EngineeringAssessmentValues = {
  cost: 0,
  insurance: 0,
  freight: 0,
  freightOthers: 0,
  excessPercent: 0,
  minimumExcess: 0,
  grossLoss: 0,
  valuationLossInput: 0,
  salvage: 0,
  charges: 0,
  otherDeductible: 0,
  lossType: 'Reinstatement',
  excessBase: 'claim',
  depMethod: 'Age Wise',
  salvageMethod: 'By Quotation',
  lossMinMethod: 'Loss Minimisation',
  averageClauseMode: 'Applicable',
  otherDeductionType: 'Substandard',
  notes: 'Indemnity assessed is based on the material facts available till date, subject to the policy terms and conditions.',
};

function fmtIN(num: number): string {
  const abs = Math.abs(Math.round((num + Number.EPSILON) * 100) / 100);
  const [ip, dp] = abs.toFixed(2).split('.');
  let fmt = ip.length <= 3 ? ip : '';
  if (ip.length > 3) {
    const last3 = ip.slice(-3);
    let rem = ip.slice(0, -3);
    const groups: string[] = [];
    while (rem.length > 0) {
      groups.unshift(rem.slice(-2));
      rem = rem.slice(0, -2);
    }
    fmt = groups.join(',') + ',' + last3;
  }
  return (num < 0 ? '-' : '') + fmt + '.' + dp;
}

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function convertHundreds(n: number): string {
  let str = '';
  if (n > 99) {
    str += ONES[Math.floor(n / 100)] + ' Hundred ';
    n %= 100;
  }
  if (n > 19) {
    str += TENS[Math.floor(n / 10)] + ' ';
    n %= 10;
  }
  if (n > 0) {
    str += ONES[n] + ' ';
  }
  return str.trim();
}

function numberToIndianWords(num: number): string {
  if (num === 0) return 'Zero';
  const isNegative = num < 0;
  num = Math.abs(num);
  const rupees = Math.floor(num);
  const paise = Math.round((num - rupees) * 100);
  let words = '';
  if (rupees === 0) {
    words = 'Zero';
  } else {
    const crore = Math.floor(rupees / 10000000);
    const lakh = Math.floor((rupees % 10000000) / 100000);
    const thousand = Math.floor((rupees % 100000) / 1000);
    const hundred = rupees % 1000;
    if (crore > 0) words += convertHundreds(crore) + ' Crore ';
    if (lakh > 0) words += convertHundreds(lakh) + ' Lakh ';
    if (thousand > 0) words += convertHundreds(thousand) + ' Thousand ';
    if (hundred > 0) words += convertHundreds(hundred);
  }
  words = words.trim();
  if (isNegative) words = "Minus " + words;
  if (paise > 0) words += ' and ' + convertHundreds(paise) + ' Paise';
  return words;
}

// Numeric input component styled identically to the HTML inputLike specs
function NInput({
  value,
  onChange,
  right,
  center,
  isPercent,
  className,
  ariaLabel,
  style,
  onCommit,
  disabled,
}: {
  value: number;
  onChange: (v: number) => void;
  right?: boolean;
  center?: boolean;
  isPercent?: boolean;
  className?: string;
  ariaLabel?: string;
  style?: React.CSSProperties;
  onCommit?: () => void;
  disabled?: boolean;
}) {
  const [local, setLocal] = useState<string>(
    isPercent ? value.toFixed(2) : fmtIN(value)
  );
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setLocal(isPercent ? value.toFixed(2) : fmtIN(value));
    }
  }, [value, focused, isPercent]);

  const commit = () => {
    const n = parseFloat(local.replace(/,/g, '').trim());
    const v = Number.isFinite(n) ? n : 0;
    setLocal(isPercent ? v.toFixed(2) : fmtIN(v));
    onChange(v);
    setFocused(false);
    if (onCommit) onCommit();
  };

  return (
    <input
      aria-label={ariaLabel}
      autoComplete="off"
      inputMode="decimal"
      disabled={disabled}
      className={className || 'inputLike'}
      style={{
        width: '100%',
        height: '100%',
        border: 0,
        outline: 'none',
        background: focused ? 'rgba(52, 152, 219, 0.08)' : 'transparent',
        boxShadow: focused ? 'inset 0 0 0 2px #3498db' : 'none',
        font: 'inherit',
        fontWeight: 700,
        fontSize: '16px',
        color: '#1a2a3a',
        textAlign: center ? 'center' : right ? 'right' : 'left',
        padding: 0,
        margin: 0,
        borderRadius: 2,
        transition: 'background-color 0.15s, box-shadow 0.15s, color 0.15s',
        ...style,
      }}
      value={local}
      onFocus={(e) => {
        setFocused(true);
        e.target.select();
      }}
      onChange={(e) => setLocal(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          (e.target as HTMLInputElement).blur();
        }
        if (e.key === 'Escape') {
          setLocal(isPercent ? value.toFixed(2) : fmtIN(value));
          (e.target as HTMLInputElement).blur();
        }
      }}
    />
  );
}

interface AssessmentPanelProps {
  open: boolean;
  vals?: EngineeringAssessmentValues;
  onUpdate?: (patch: Partial<EngineeringAssessmentValues>) => void;
  dataIsReal?: boolean;
  readOnly?: boolean;
}

export function AssessmentPanel({
  open,
  vals: propVals,
  onUpdate,
  dataIsReal = false,
  readOnly = false,
}: AssessmentPanelProps) {
  // Internal state used if component is used standalone without parent state
  const [internalVals, setInternalVals] = useState<EngineeringAssessmentValues>(defaultAssessmentValues);
  
  const vals = propVals || internalVals;

  const update = useCallback(
    (patch: Partial<EngineeringAssessmentValues>) => {
      if (onUpdate) {
        onUpdate(patch);
      } else {
        setInternalVals((v) => ({ ...v, ...patch }));
      }
    },
    [onUpdate]
  );

  const [confirmedFields, setConfirmedFields] = useState<Record<string, boolean>>({});

  const netCellRef = useRef<HTMLTableCellElement>(null);

  const markConfirmed = useCallback((fieldKey: string) => {
    setConfirmedFields((prev) => ({ ...prev, [fieldKey]: true }));
  }, []);

  // Derived calculations mirroring HTML script logic
  const cif = vals.insurance + vals.freight + vals.freightOthers;
  const averagePercent = cif !== 0 ? (vals.cost / cif) * 100 : 0;
  const subtotal = vals.grossLoss - vals.valuationLossInput - vals.salvage + vals.charges;

  let averageClauseDeduction = 0;
  if (vals.averageClauseMode === 'Applicable' && cif > vals.cost) {
    averageClauseDeduction = subtotal * (1 - vals.cost / cif);
  }

  const afterAverage = subtotal - averageClauseDeduction;
  const isClaimBase = vals.excessBase === 'claim';
  const excessBaseAmount = isClaimBase ? afterAverage : vals.cost;
  const excessAmount = excessBaseAmount * (vals.excessPercent / 100);
  const excessDeduction = Math.max(excessAmount, vals.minimumExcess);
  const netAssessment = afterAverage - excessDeduction - vals.otherDeductible;

  // Visual background classes for RIV (CIF)
  let cifBgClass = 'bgLightYellow';
  if (cif > vals.cost) {
    cifBgClass = 'bgLightRed';
  } else if (cif < vals.cost) {
    cifBgClass = 'bgLightGreen';
  }

  const isFieldConfirmed = (fieldKey: string) => dataIsReal || confirmedFields[fieldKey];

  return (
    <>
      {/* Embedded CSS Styles from HTML spec */}
      <style>{`
        .sm-eng-sheet {
          --section1-bg: #eef3f9;
          --section1-hover: #e1e8f2;
          --section2-bg: #fefcf8;
          --section2-hover: #fbf5e8;
          font-family: 'Arial Narrow', 'Arial', sans-serif;
          font-weight: 700;
        }

        .sm-eng-sheet .wrap {
          width: 100%;
          margin: 0 auto;
          display: flex;
          align-items: stretch;
        }

        .sm-eng-sheet .separator-bar {
          flex: 0 0 90px;
          align-self: flex-start;
          height: 254px;
          background-color: #ffffff;
          background-image: linear-gradient(180deg, transparent 0, transparent 5px, #c8cdd4 5px, #c8cdd4 8px, transparent 8px, transparent 14px);
          background-repeat: repeat-y;
          background-position: center top;
          background-size: 2px 14px;
          border-left: 1.5px solid #c8cdd4;
          border-right: 1.5px solid #c8cdd4;
        }

        .sm-eng-sheet .table-frame {
          overflow: hidden;
          border-radius: 4px;
          border: 1px solid #d5dbe3;
          background: #ffffff;
          align-self: flex-start;
        }
        .sm-eng-sheet .table-frame.sheet-left { flex: 0 0 394px; }
        .sm-eng-sheet .table-frame.sheet-right { flex: 1 1 436px; }

        .sm-eng-sheet table.sheet {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
          background: #ffffff;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: -0.1px;
          font-family: 'Arial Narrow', 'Arial', sans-serif;
        }

        .sm-eng-sheet .sheet-left colgroup col:nth-child(1) { width: 100px; }
        .sm-eng-sheet .sheet-left colgroup col:nth-child(2) { width: 14px; }
        .sm-eng-sheet .sheet-left colgroup col:nth-child(3) { width: 120px; }
        .sm-eng-sheet .sheet-left colgroup col:nth-child(4) { width: 14px; }
        .sm-eng-sheet .sheet-left colgroup col:nth-child(5) { width: 78px; }
        .sm-eng-sheet .sheet-left colgroup col:nth-child(6) { width: 68px; }

        .sm-eng-sheet .sheet-right colgroup col:nth-child(1) { width: 28px; }
        .sm-eng-sheet .sheet-right colgroup col:nth-child(2) { width: 144px; }
        .sm-eng-sheet .sheet-right colgroup col:nth-child(3) { width: 130px; }
        .sm-eng-sheet .sheet-right colgroup col:nth-child(4) { width: 14px; }
        .sm-eng-sheet .sheet-right colgroup col:nth-child(5) { width: 120px; }

        .sm-eng-sheet .sheet td {
          border: 1px solid #dee3ea;
          height: 28px;
          padding: 0 2px;
          vertical-align: middle;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          font-size: 13px;
          font-weight: 700;
          line-height: 1.2;
          transition: background-color 0.25s ease, box-shadow 0.2s ease;
          position: relative;
        }

        .sm-eng-sheet .sheet-left td { background-color: var(--section1-bg); }
        .sm-eng-sheet .sheet-right td { background-color: var(--section2-bg); }

        .sm-eng-sheet .topBlue {
          background: linear-gradient(180deg, #1f6996 0%, #1a5f8a 100%) !important;
          font-weight: 700; font-size: 15px; color: #fff; text-align: left; padding-left: 6px;
          border-color: #165278 !important; text-shadow: 0 1px 2px rgba(0,0,0,0.15);
        }
        .sm-eng-sheet .topCream {
          background: linear-gradient(180deg, #f5e6c8 0%, #eedbb0 100%) !important;
          font-weight: 700; font-size: 13px; color: #3d2e0a; text-align: center; border-color: #d4bf8a !important;
        }
        .sm-eng-sheet .topCream.rightAlign { text-align: right !important; padding-right: 8px; }
        .sm-eng-sheet .topPeach {
          background: linear-gradient(180deg, #fde8d5 0%, #f9d9be 100%) !important;
          font-weight: 700; font-size: 17px; color: #3d1f08; text-align: right; padding-right: 8px; border-color: #e8c8a8 !important;
        }

        .sm-eng-sheet .label {
          font-weight: 700; font-size: 12px; color: #1e3648; background: var(--section1-bg) !important;
          padding-left: 7px; letter-spacing: -0.2px; white-space: normal; line-height: 1.15;
        }
        .sm-eng-sheet .labelRight {
          font-weight: 700; font-size: 12px; color: #1e3648; background: var(--section2-bg) !important; padding-left: 7px;
        }
        .sm-eng-sheet .colon { text-align: center; font-weight: 800; font-size: 16px; color: #1a2a3a; padding: 0 1px !important; }

        .sm-eng-sheet .valBox {
          background: #fffef9 !important; font-weight: 700; font-size: 17px; text-align: right;
          padding-right: 2px !important; border: 1.5px solid #d5dbe3 !important; border-radius: 2px;
        }
        .sm-eng-sheet .valBoxCream { background: #fff5d6 !important; }

        .sm-eng-sheet .resultBlue { font-weight: 700; color: #0b2f8a; font-size: 17px; text-align: right; padding-right: 2px !important; }
        .sm-eng-sheet .resultCream { background: #fff5d6 !important; }
        .sm-eng-sheet .resultRed { font-weight: 700; color: #b5302a; font-size: 17px; text-align: right; padding-right: 2px !important; }
        .sm-eng-sheet .resultGreen { font-weight: 700; color: #277a32; font-size: 17px; text-align: right; padding-right: 2px !important; }
        .sm-eng-sheet .resultGold { font-weight: 700; color: #8a6d00; font-size: 17px; text-align: right; padding-right: 2px !important; }

        .sm-eng-sheet .boxedSumInsured { border: 2.5px solid #1a5f8a !important; background: #dceeff !important; border-radius: 3px; font-size: 17px; font-weight: 700; text-align: right; padding-right: 2px !important; }
        .sm-eng-sheet .boxedGrossLoss { border: 2.5px solid #e8c8a8 !important; background: #fefaf5 !important; border-radius: 3px; font-size: 17px; font-weight: 700; text-align: right; padding-right: 2px !important; }
        .sm-eng-sheet .boxedSubtotal { border: 2.5px solid #277a32 !important; background: #f0fff0 !important; border-radius: 3px; font-size: 17px; font-weight: 700; text-align: right; padding-right: 2px !important; color: #0b2f8a; }

        .sm-eng-sheet .bgLightRed { background: #ffe0e0 !important; }
        .sm-eng-sheet .bgLightGreen { background: #e0ffe0 !important; }
        .sm-eng-sheet .bgLightYellow { background: #fffde4 !important; }

        .sm-eng-sheet .basisBlack { border: 2.5px solid #1a5f8a !important; font-weight: 700; font-size: 12px; background: #f6f9fc !important; border-radius: 3px; padding: 1px 4px; }
        .sm-eng-sheet .basisRed { border: 2.5px solid #c0392b !important; font-weight: 700; font-size: 12px; background: #f6f9fc !important; border-radius: 3px; padding: 1px 0; }

        .sm-eng-sheet .centerText { text-align: center; }
        .sm-eng-sheet .greenText { color: #277a32; font-weight: 700; }
        .sm-eng-sheet .redText { color: #b5302a; font-weight: 700; }
        .sm-eng-sheet .goldText { color: #8a6d00; font-weight: 700; }
        .sm-eng-sheet .smallItalic { font-style: italic; color: #5f6e7e; font-size: 11px; font-weight: 700; }

        .sm-eng-sheet .iconCell { text-align: center; font-weight: 700; font-size: 17px; background: var(--section2-bg) !important; user-select: none; color: #1a5f8a; padding: 0 1px !important; }
        .sm-eng-sheet .iconCell.greenIcon { color: #277a32 !important; }
        .sm-eng-sheet .iconCell.redIcon { color: #b5302a !important; }

        .sm-eng-sheet .netCell {
          background: #fff3cd !important; font-weight: 700; font-size: 23px; color: #0b2f8a; text-align: right; padding-right: 4px !important;
          border: 2.5px solid #d4a017 !important; border-radius: 2px; box-shadow: inset 0 1px 3px rgba(180, 130, 20, 0.12);
        }

        .sm-eng-sheet .currencyWrap { display: flex; align-items: center; justify-content: flex-end; width: 100%; height: 100%; }
        .sm-eng-sheet .currencySymbol { font-weight: 700; font-size: 17px; color: #6b7a8a; flex-shrink: 0; }
        .sm-eng-sheet .pctWrap { display: flex; align-items: center; justify-content: center; gap: 4px; width: 100%; height: 100%; }
        .sm-eng-sheet .pctSign { font-weight: 700; user-select: none; font-size: 14px; flex-shrink: 0; }
        .sm-eng-sheet .minWrap { display: flex; align-items: center; justify-content: center; gap: 5px; width: 100%; height: 100%; }
        .sm-eng-sheet .minWrap span { user-select: none; font-weight: 700; font-size: 12px; flex-shrink: 0; }

        .sm-eng-sheet select {
          width: 100%; height: 100%; border: none; background: transparent; font: inherit; font-weight: 700; font-size: 11px; color: #2d3a4a;
          padding: 0 3px; appearance: none; WebkitAppearance: none; cursor: pointer; outline: none; text-align: center;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'%3E%3Cpath d='M5 7L1 3h8z' fill='%235a6a7a'/%3E%3C/svg%3E");
          background-repeat: no-repeat; background-position: right 4px center; padding-right: 16px; border-radius: 2px;
        }

        .sm-eng-sheet .wordsCell {
          background: var(--section2-bg); font-weight: 700; font-size: 14px; color: #1e3648; text-align: right; padding: 6px 8px;
          white-space: normal; word-break: break-word; line-height: 1.4; border: none !important; height: 56px; vertical-align: middle;
        }

        .sm-eng-sheet .notes-cell { background: #ffffff !important; border: none !important; height: 56px !important; padding: 4px !important; vertical-align: middle; }
        .sm-eng-sheet .notes-textarea {
          width: 100%; height: 48px; border: 1.5px solid #c8d0db; border-radius: 3px; background: #ffffff;
          font-family: 'Arial Narrow', 'Arial', sans-serif; font-weight: 700; font-size: 14px; color: #1e3648;
          line-height: 1.3; text-align: center; white-space: normal; padding: 4px 10px; box-sizing: border-box;
          display: flex; align-items: center; justify-content: center; outline: none; word-break: break-word; overflow: hidden;
        }

        .dyn-value-dim { opacity: 0.5; filter: saturate(0.4) contrast(0.92); transition: opacity 0.28s, filter 0.28s; }
        .dyn-value-full { opacity: 1; filter: none; transition: opacity 0.28s, filter 0.28s; }
      `}</style>

      <div
        id="sm-assess-panel"
        aria-label="Engineering Insurance Loss Assessment Worksheet"
        role="dialog"
        aria-hidden={!open}
        style={{
          position: 'fixed',
          bottom: 47,
          left: '50%',
          transform: open ? 'translate(-50%, 0)' : 'translate(-50%, 112%)',
          width: 'min(297mm, 100vw)',
          maxWidth: '100vw',
          maxHeight: '86vh',
          background: '#fff',
          borderRadius: '16px 16px 0 0',
          boxShadow: '0 -20px 55px rgba(15, 30, 50, 0.24)',
          zIndex: 900,
          display: 'flex',
          flexDirection: 'column',
          transition: 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)',
          overflow: 'hidden',
          border: '1px solid #c8d4da',
          borderBottom: 'none',
        }}
      >
        {/* Accent Bar */}
        <div
          style={{
            height: 4,
            flexShrink: 0,
            background:
              'linear-gradient(90deg, #1a5f8a 0%, #2980b9 28%, #5b9ecf 48%, #d4a017 52%, #c89520 72%, #b8860b 100%)',
          }}
        />

        {/* Drag Handle Bar */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '9px 0 6px', flexShrink: 0 }}>
          <div style={{ width: 44, height: 5, background: '#d5dbe3', borderRadius: 3 }} />
        </div>

        {/* Panel Title & Status Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px 6px' }}>
          <span style={{ fontSize: 11.5, fontWeight: 700, color: '#5c6b75', letterSpacing: '.06em', textTransform: 'uppercase' }}>
            Engineering Insurance Loss Assessment
          </span>
          <div style={{ flex: 1, height: 1, background: '#dde2e6' }} />
          {!dataIsReal ? (
            <span style={{ fontSize: 10.5, color: '#b0bcc8', fontStyle: 'italic', background: '#f4f6f8', border: '1px solid #e2e6ed', borderRadius: 4, padding: '2px 8px' }}>
              Showing placeholder values — edit or fetch data to begin
            </span>
          ) : (
            <span style={{ fontSize: 10.5, color: '#8a9eaa', fontStyle: 'italic' }}>Values are loaded</span>
          )}
        </div>

        {/* Main Content Sheet Area */}
        <div className="sm-eng-sheet" style={{ padding: '4mm 15mm 10mm', flex: '1 1 auto', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          <div style={{ overflowX: 'auto', width: '100%', background: '#fff', borderRadius: 4 }}>
            <div className="wrap">
              {/* SECTION 1: Policy & Insured Details */}
              <div className="table-frame sheet-left">
                <table className="sheet" aria-label="Section 1: Policy & Insured Details">
                  <colgroup>
                    <col /><col /><col /><col /><col /><col />
                  </colgroup>
                  <tbody>
                    {/* Row 1: Headers */}
                    <tr>
                      <td className="topBlue">Insured Item</td>
                      <td />
                      <td className="topCream rightAlign">Amount (₹)</td>
                      <td />
                      <td colSpan={2} className="topCream">Basis of Settlement</td>
                    </tr>

                    {/* Row 2: Sum Insured [SI] */}
                    <tr>
                      <td className="label">[SI]</td>
                      <td className="colon">:</td>
                      <td className={`boxedSumInsured ${isFieldConfirmed('cost') ? 'dyn-value-full' : 'dyn-value-dim'}`}>
                        <div className="currencyWrap">
                          <span className="currencySymbol">₹</span>
                          <NInput
                            value={vals.cost}
                            onChange={(v) => update({ cost: v })}
                            onCommit={() => markConfirmed('cost')}
                            disabled={readOnly}
                            right
                            ariaLabel="Sum Insured"
                          />
                        </div>
                      </td>
                      <td />
                      <td colSpan={2} className="centerText">
                        <select
                          value={vals.lossType}
                          onChange={(e) => update({ lossType: e.target.value })}
                          disabled={readOnly}
                          aria-label="Basis of Settlement"
                        >
                          <option value="Reinstatement">Reinstatement</option>
                          <option value="Market value">Market value</option>
                          <option value="T/Loss">T/Loss</option>
                          <option value="CTL">CTL</option>
                          <option value="Other">Other</option>
                        </select>
                      </td>
                    </tr>

                    {/* Row 3: Current Value */}
                    <tr>
                      <td className="label">Current Value</td>
                      <td className="colon">:</td>
                      <td className={`valBox valBoxCream ${isFieldConfirmed('insurance') ? 'dyn-value-full' : 'dyn-value-dim'}`}>
                        <div className="currencyWrap">
                          <span className="currencySymbol">₹</span>
                          <NInput
                            value={vals.insurance}
                            onChange={(v) => update({ insurance: v })}
                            onCommit={() => markConfirmed('insurance')}
                            disabled={readOnly}
                            right
                            ariaLabel="Current Value"
                          />
                        </div>
                      </td>
                      <td />
                      <td colSpan={2} className="basisBlack centerText">Policy Excess Clause</td>
                    </tr>

                    {/* Row 4: Incidental [C] */}
                    <tr>
                      <td className="label">Incidental [C]</td>
                      <td className="colon">:</td>
                      <td className={`valBox valBoxCream ${isFieldConfirmed('freight') ? 'dyn-value-full' : 'dyn-value-dim'}`}>
                        <div className="currencyWrap">
                          <span className="currencySymbol">₹</span>
                          <NInput
                            value={vals.freight}
                            onChange={(v) => update({ freight: v })}
                            onCommit={() => markConfirmed('freight')}
                            disabled={readOnly}
                            right
                            ariaLabel="Incidental charges"
                          />
                        </div>
                      </td>
                      <td />
                      <td className="basisRed centerText">
                        <select
                          value={vals.excessBase}
                          onChange={(e) => update({ excessBase: e.target.value as 'claim' | 'si' })}
                          disabled={readOnly}
                          aria-label="Policy Excess base"
                        >
                          <option value="claim">Claim @</option>
                          <option value="si">S.I. @</option>
                        </select>
                      </td>
                      <td className={`basisRed ${isFieldConfirmed('excessPercent') ? 'dyn-value-full' : 'dyn-value-dim'}`}>
                        <div className="pctWrap">
                          <NInput
                            value={vals.excessPercent}
                            onChange={(v) => update({ excessPercent: v })}
                            onCommit={() => markConfirmed('excessPercent')}
                            disabled={readOnly}
                            center
                            isPercent
                            ariaLabel="Policy excess %"
                            style={{ width: 40, color: '#b5302a' }}
                          />
                          <span className="pctSign redText">%</span>
                        </div>
                      </td>
                    </tr>

                    {/* Row 5: Freight/Oth. */}
                    <tr>
                      <td className="label">Freight/Oth.</td>
                      <td className="colon">:</td>
                      <td className={`valBox valBoxCream ${isFieldConfirmed('freightOthers') ? 'dyn-value-full' : 'dyn-value-dim'}`}>
                        <div className="currencyWrap">
                          <span className="currencySymbol">₹</span>
                          <NInput
                            value={vals.freightOthers}
                            onChange={(v) => update({ freightOthers: v })}
                            onCommit={() => markConfirmed('freightOthers')}
                            disabled={readOnly}
                            right
                            ariaLabel="Freight/Others amount"
                          />
                        </div>
                      </td>
                      <td />
                      <td />
                      <td />
                    </tr>

                    {/* Row 6: RIV */}
                    <tr>
                      <td className="label">RIV</td>
                      <td className="colon">:</td>
                      <td className={`resultBlue resultCream ${cifBgClass}`}>₹{fmtIN(cif)}</td>
                      <td />
                      <td colSpan={2} className="basisRed centerText redText">₹{fmtIN(excessAmount)}</td>
                    </tr>

                    {/* Row 7: Average % */}
                    <tr>
                      <td className="label">Average %</td>
                      <td className="colon">:</td>
                      <td className="resultBlue">{averagePercent.toFixed(2)}%</td>
                      <td />
                      <td colSpan={2} className={`basisRed centerText redText ${isFieldConfirmed('minimumExcess') ? 'dyn-value-full' : 'dyn-value-dim'}`}>
                        <div className="minWrap">
                          <span>Min</span>
                          <NInput
                            value={vals.minimumExcess}
                            onChange={(v) => update({ minimumExcess: v })}
                            onCommit={() => markConfirmed('minimumExcess')}
                            disabled={readOnly}
                            center
                            ariaLabel="Minimum policy excess"
                            style={{ width: 100, color: '#b5302a' }}
                          />
                        </div>
                      </td>
                    </tr>

                    {/* Notes Row */}
                    <tr>
                      <td colSpan={6} className="notes-cell">
                        <div
                          className="notes-textarea"
                          contentEditable={!readOnly}
                          suppressContentEditableWarning
                          onBlur={(e) => update({ notes: e.currentTarget.textContent || '' })}
                          aria-label="Assessment notes"
                        >
                          {vals.notes}
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Separator Bar */}
              <div className="separator-bar" />

              {/* SECTION 2: Loss Assessment & Deductions */}
              <div className="table-frame sheet-right">
                <table className="sheet" aria-label="Section 2: Loss Assessment & Deductions">
                  <colgroup>
                    <col /><col /><col /><col /><col />
                  </colgroup>
                  <tbody>
                    {/* Row 1: Gross Loss Arrived */}
                    <tr>
                      <td />
                      <td colSpan={2} className="topPeach">Gross Loss Arrived</td>
                      <td className="colon">:</td>
                      <td className={`boxedGrossLoss ${isFieldConfirmed('grossLoss') ? 'dyn-value-full' : 'dyn-value-dim'}`}>
                        <div className="currencyWrap">
                          <span className="currencySymbol">₹</span>
                          <NInput
                            value={vals.grossLoss}
                            onChange={(v) => update({ grossLoss: v })}
                            onCommit={() => markConfirmed('grossLoss')}
                            disabled={readOnly}
                            right
                            ariaLabel="Gross Loss Arrived"
                          />
                        </div>
                      </td>
                    </tr>

                    {/* Row 2: Less : Dep/Betterment */}
                    <tr>
                      <td className="iconCell redIcon">[−]</td>
                      <td className="labelRight">Less : Dep/Betterment</td>
                      <td className="smallItalic centerText">
                        <select
                          value={vals.depMethod}
                          onChange={(e) => update({ depMethod: e.target.value })}
                          disabled={readOnly}
                          aria-label="Depreciation method"
                        >
                          <option value="Age Wise">Age Wise</option>
                          <option value="Limited Life">Limited Life</option>
                          <option value="Better Capacity">Better Capacity</option>
                          <option value="Other">Other</option>
                        </select>
                      </td>
                      <td className="colon">:</td>
                      <td className={`resultBlue ${isFieldConfirmed('valuationLossInput') ? 'dyn-value-full' : 'dyn-value-dim'}`}>
                        <div className="currencyWrap">
                          <span className="currencySymbol">₹</span>
                          <NInput
                            value={vals.valuationLossInput}
                            onChange={(v) => update({ valuationLossInput: v })}
                            onCommit={() => markConfirmed('valuationLossInput')}
                            disabled={readOnly}
                            right
                            ariaLabel="Dep/Betterment amount"
                          />
                        </div>
                      </td>
                    </tr>

                    {/* Row 3: Less : Salvage Value */}
                    <tr>
                      <td className="iconCell redIcon">[−]</td>
                      <td className="goldText">Less : Salvage Value</td>
                      <td className="smallItalic centerText">
                        <select
                          value={vals.salvageMethod}
                          onChange={(e) => update({ salvageMethod: e.target.value })}
                          disabled={readOnly}
                          aria-label="Salvage method"
                        >
                          <option value="By Quotation">By Quotation</option>
                          <option value="By Auction">By Auction</option>
                          <option value="By Insured">By Insured</option>
                          <option value="By Others">By Others</option>
                          <option value="Market practice">Market practice</option>
                        </select>
                      </td>
                      <td className="colon">:</td>
                      <td className={`resultGold ${isFieldConfirmed('salvage') ? 'dyn-value-full' : 'dyn-value-dim'}`}>
                        <div className="currencyWrap">
                          <span className="currencySymbol">₹</span>
                          <NInput
                            value={vals.salvage}
                            onChange={(v) => update({ salvage: v })}
                            onCommit={() => markConfirmed('salvage')}
                            disabled={readOnly}
                            right
                            ariaLabel="Salvage value"
                          />
                        </div>
                      </td>
                    </tr>

                    {/* Row 4: Add : Charges */}
                    <tr>
                      <td className="iconCell greenIcon">[+]</td>
                      <td className="greenText">Add : Charges</td>
                      <td className="smallItalic centerText">
                        <select
                          value={vals.lossMinMethod}
                          onChange={(e) => update({ lossMinMethod: e.target.value })}
                          disabled={readOnly}
                          aria-label="Special charges type"
                        >
                          <option value="Loss Minimisation">Loss Minimisation</option>
                          <option value="Protection Charges">Protection Charges</option>
                          <option value="Expediting Charges">Expediting Charges</option>
                          <option value="Professional Fees">Professional Fees</option>
                        </select>
                      </td>
                      <td className="colon">:</td>
                      <td className={`resultGreen ${isFieldConfirmed('charges') ? 'dyn-value-full' : 'dyn-value-dim'}`}>
                        <div className="currencyWrap">
                          <span className="currencySymbol">₹</span>
                          <NInput
                            value={vals.charges}
                            onChange={(v) => update({ charges: v })}
                            onCommit={() => markConfirmed('charges')}
                            disabled={readOnly}
                            right
                            ariaLabel="Charges amount"
                          />
                        </div>
                      </td>
                    </tr>

                    {/* Row 5: Subtotal */}
                    <tr>
                      <td className="iconCell">[=]</td>
                      <td colSpan={2} className="labelRight">Subtotal</td>
                      <td className="colon">:</td>
                      <td className="boxedSubtotal">₹{fmtIN(subtotal)}</td>
                    </tr>

                    {/* Row 6: Less : Average Clause */}
                    <tr>
                      <td className="iconCell redIcon">[−]</td>
                      <td className="labelRight">Less : Average Clause</td>
                      <td className="smallItalic centerText">
                        <select
                          value={vals.averageClauseMode}
                          onChange={(e) =>
                            update({
                              averageClauseMode: e.target.value as 'Applicable' | 'Waived' | 'Adequate',
                            })
                          }
                          disabled={readOnly}
                          aria-label="Average clause applicability"
                        >
                          <option value="Applicable">Applicable</option>
                          <option value="Waived">Waived</option>
                          <option value="Adequate">Adequate</option>
                        </select>
                      </td>
                      <td className="colon">:</td>
                      <td className="resultRed">₹{fmtIN(averageClauseDeduction)}</td>
                    </tr>

                    {/* Row 7: Less : Policy Excess */}
                    <tr>
                      <td className="iconCell redIcon">[−]</td>
                      <td className="redText">Less : Policy Excess</td>
                      <td className="smallItalic centerText">Which is Higher</td>
                      <td className="colon">:</td>
                      <td className="resultRed">₹{fmtIN(excessDeduction)}</td>
                    </tr>

                    {/* Row 8: Less : Other Deductions */}
                    <tr>
                      <td className="iconCell">[−]</td>
                      <td className="labelRight">Less : Other Deductions</td>
                      <td className="smallItalic centerText">
                        <select
                          value={vals.otherDeductionType}
                          onChange={(e) => update({ otherDeductionType: e.target.value })}
                          disabled={readOnly}
                          aria-label="Other deduction type"
                        >
                          <option value="Substandard">Substandard</option>
                          <option value="Other">Other</option>
                        </select>
                      </td>
                      <td className="colon">:</td>
                      <td className={`resultBlue ${isFieldConfirmed('otherDeductible') ? 'dyn-value-full' : 'dyn-value-dim'}`}>
                        <div className="currencyWrap">
                          <span className="currencySymbol">₹</span>
                          <NInput
                            value={vals.otherDeductible}
                            onChange={(v) => update({ otherDeductible: v })}
                            onCommit={() => markConfirmed('otherDeductible')}
                            disabled={readOnly}
                            right
                            ariaLabel="Other deductions amount"
                          />
                        </div>
                      </td>
                    </tr>

                    {/* Row 9: Net Adjusted Loss */}
                    <tr>
                      <td />
                      <td colSpan={2} className="labelRight" style={{ textAlign: 'right', paddingRight: 6 }}>
                        Net Adjusted Loss
                      </td>
                      <td className="colon">:</td>
                      <td ref={netCellRef} className="netCell">
                        ₹{fmtIN(netAssessment)}
                      </td>
                    </tr>

                    {/* Row 10: Amount in Words */}
                    <tr>
                      <td colSpan={5} className="wordsCell">
                        <span style={{ fontWeight: 'bold', fontStyle: 'italic' }}>
                          {numberToIndianWords(netAssessment)} Only
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}