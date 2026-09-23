import React from 'react';
import { toggleChk, chkKey, onFieldChange } from './surveyLogic';

interface HeaderProps {
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  readOnly?: boolean;
}

function Chk({
  dataKey,
  group,
  checked = false,
  onChange,
  style,
  readOnly = false,
}: {
  dataKey: string;
  group: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  readOnly?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`chk ${group}${checked ? ' checked' : ''}`}
      data-key={dataKey}
      role="checkbox"
      aria-checked={checked}
      tabIndex={0}
      onClick={(e) => {if (readOnly) return;
        toggleChk(e.currentTarget, group);
        if (onChange) onChange(!checked);
      }}
      onKeyDown={(e) => {
        if (readOnly) return;
        chkKey(e, e.currentTarget);
        if ((e.key === ' ' || e.key === 'Enter') && onChange) {
          onChange(!checked);
        }
      }}
      style={style}
    >
      <span className="mark cross" />
      <span className="mark tick" />
    </div>
  );
}

function DynInput({
  dataKey,
  value,
  onChange,
  style,
  className = '',
  type = 'text',
}: {
  dataKey: string;
  value: string;
  onChange?: (val: string) => void;
  style?: React.CSSProperties;
  className?: string;
  type?: string;
}) {
  return (
    <input
      type={type}
      className={`dyn-field ${className}`.trim()}
      data-key={dataKey}
      value={value || ''}
      style={style}
      onChange={(e) => {
        onFieldChange(dataKey, e.target.value);
        if (onChange) onChange(e.target.value);
      }}
    />
  );
}

function DynSelect({
  dataKey,
  value,
  options,
  onChange,
  style,
}: {
  dataKey: string;
  value: string;
  options: string[];
  onChange?: (val: string) => void;
  style?: React.CSSProperties;
}) {
  return (
    <select
      className="dyn-field"
      data-key={dataKey}
      value={value || options[0] || 'No'}
      style={style}
      onChange={(e) => {
        onFieldChange(dataKey, e.target.value);
        if (onChange) onChange(e.target.value);
      }}
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

export default function JirHeader({ formData, setFormData, readOnly = false, }: HeaderProps) {
  const updateField = (key: string, val: any) => {
    setFormData((prev: any) => ({ ...prev, [key]: val }));
  };

  const updatePolicyType = (selectedKey: string) => {
    setFormData((prev: any) => ({
      ...prev,
      mb: selectedKey === 'mb',
      cpm: selectedKey === 'cpm',
      eei: selectedKey === 'eei',
      car: selectedKey === 'car',
      otherPolicyType: selectedKey === 'otherPolicyType',
    }));
  };

  return (
    <div className="jir-header-block" id="jirHeaderBlock">
      {/* Background fill */}
      <div className="bg-fill" style={{ left: '14.173pt', top: 0, width: '813.543pt', height: '233pt' }} />
      {/* Colour fills */}
      <div className="el" style={{ left: '14.173pt', top: '15pt', width: '41.925pt', height: '25pt', background: '#093a7d' }} />
      <div className="el" style={{ left: '14.173pt', top: '160.7pt', width: '56pt', height: '21.3pt', background: '#093a7d', borderRadius: '1pt' }} />
      <div className="el" style={{ left: '278.2pt', top: '15pt', width: '227.592pt', height: '23pt', background: '#a5dff4', borderRadius: '3pt' }} />
      <div className="el" style={{ left: '14.173pt', top: '217pt', width: '813.543pt', height: '16pt', background: '#eef4fb' }} />
      <div className="el" style={{ left: '673.493pt', top: '61.5pt', width: '154.723pt', height: '17.3pt', background: '#fff0f0' }} />
      <div className="el" style={{ left: '505.793pt', top: '15pt', width: '167.7pt', height: '22pt', background: '#d8eaf9' }} />
      <div className="el" style={{ left: '505.793pt', top: '70pt', width: '167.7pt', height: '20pt', background: '#d8eaf9' }} />
      <div className="el" style={{ left: '505.793pt', top: '120pt', width: '167.7pt', height: '20pt', background: '#d8eaf9' }} />
      {/* Outer border boxes */}
      <div className="el" style={{ left: '14.173pt', top: '15pt', width: '813.543pt', height: '167pt', border: '1.3pt solid #9a9a9a' }} />
      <div className="el" style={{ left: '14.173pt', top: '182pt', width: '813.543pt', height: '35pt', border: '1pt solid #9a9a9a' }} />
      <div className="el" style={{ left: '14.173pt', top: '217pt', width: '813.543pt', height: '16pt', border: '1pt solid #9a9a9a' }} />
      {/* Vertical dividers */}
      <div className="el ln" style={{ left: '505.793pt', top: '15pt', height: '167pt', borderLeft: '1.1pt solid #9a9a9a' }} />
      {/* Horizontal lines – left section */}
      {[40, 62, 79.3, 95.8, 111.8, 127.5, 144.2, 160.7].map((top) => (
        <div key={top} className="el ln" style={{ left: '14.173pt', top: `${top}pt`, width: '387.806pt', borderTop: '0.8pt solid #9a9a9a' }} />
      ))}
      {/* Horizontal lines – right section */}
      {[31.5, 47.4, 80.2, 96.7, 113.3, 129.9, 146.5, 162.6].map((top) => (
        <div key={top} className="el ln" style={{ left: '673.493pt', top: `${top}pt`, width: '154.224pt', borderTop: '0.8pt solid #9a9a9a' }} />
      ))}
      {/* Red date-of-loss line */}
      <div className="el ln" style={{ left: '673.493pt', top: '63.8pt', width: '154.224pt', borderTop: '1pt solid #c0392b' }} />
      {/* Middle section horizontal lines */}
      <div className="el ln" style={{ left: '505.793pt', top: '70pt', width: '167.7pt', borderTop: '1pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '505.793pt', top: '120pt', width: '167.7pt', borderTop: '1pt solid #9a9a9a' }} />
      {/* Short vertical dividers */}
      <div className="el ln" style={{ left: '198.343pt', top: '127.5pt', height: '33.2pt', borderLeft: '0.6pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '264.243pt', top: '111.8pt', height: '48.9pt', borderLeft: '0.6pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '401.979pt', top: '15pt', height: '167pt', borderLeft: '1.1pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '673.493pt', top: '15pt', height: '167pt', borderLeft: '1.1pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '761.835pt', top: '15pt', height: '167pt', borderLeft: '1.1pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '176.383pt', top: '182pt', height: '35pt', borderLeft: '0.6pt solid #9a9a9a' }} />
      {/* Bottom row dividers */}
      {[122.479, 267.22, 389.002, 508.788, 645.543, 785.292].map((left) => (
        <div key={left} className="el ln" style={{ left: `${left}pt`, top: '217pt', height: '16pt', borderLeft: '0.6pt solid #9a9a9a' }} />
      ))}

      {/* Static labels */}
      <div className="lbl" style={{ left: '20pt', top: '17.4pt', fontSize: '10pt', fontWeight: 'bold', color: '#ffffff' }}>ESR #</div>
      <div style={{ position: 'absolute', left: '278.2pt', top: '15pt', width: '227.592pt', height: '23pt', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1pt', zIndex: 2 }}>
        <span style={{ fontFamily: 'var(--font-jir)', fontSize: '14pt', fontWeight: 700, color: '#093a7d', letterSpacing: '.8px', lineHeight: 1 }}>ENGINEERING SURVEY REPORT</span>
        <span style={{ fontFamily: 'var(--font-jir)', fontSize: '8.5pt', fontStyle: 'italic', color: '#444', lineHeight: 1 }}>Indemnifying without Prejudice</span>
      </div>

      {/* Transport mode labels */}
      {[
        ['44.994pt', 'MB'],
        ['117.394pt', 'CPM'],
        ['189.794pt', 'EEI'],
        ['262.194pt', 'CAR'],
        ['334.594pt', 'Other'],
      ].map(([left, text]) => (
        <div key={text} className="lbl" style={{ left, top: '47.3pt', fontSize: '11pt', fontWeight: 700, color: '#093a7d' }}>{text}</div>
      ))}

      {/* fx-lbl labels */}
      <div className="fx-lbl" style={{ left: '412.66pt', top: '63.8pt', width: '89.639pt', height: '13pt', justifyContent: 'flex-start', fontSize: '8.5pt', fontWeight: 700, color: '#1a2a5a' }}><span>Damaged Can Be ?</span></div>
      <div className="fx-lbl" style={{ left: '55.3pt', top: '218.2pt', width: '52pt', height: '12pt', justifyContent: 'flex-start', fontSize: '9pt', fontWeight: 400, color: '#1a2a5a' }}><span>Invoice(s)</span></div>
      <div className="fx-lbl" style={{ left: '214.215pt', top: '218.5pt', width: '32pt', height: '12pt', justifyContent: 'flex-start', fontSize: '9pt', fontWeight: 400, color: '#1a2a5a' }}><span>Dated</span></div>
      <div className="fx-lbl" style={{ left: '341.188pt', top: '219.2pt', width: '32.642pt', height: '11.3pt', justifyContent: 'flex-start', fontSize: '8pt', fontWeight: 400, color: '#1a2a5a' }}><span>Invoice Value</span></div>
      <div className="fx-lbl" style={{ left: '730.291pt', top: '217.4pt', width: '82.652pt', height: '14.2pt', justifyContent: 'flex-start', fontSize: '8pt', fontWeight: 400, color: '#093a7d' }}><span>Multiple Invoice?</span></div>
      <div className="fx-lbl" style={{ left: '27.466pt', top: '64.93pt', width: '71.903pt', height: '14pt', justifyContent: 'flex-start', fontSize: '9pt', fontWeight: 700, color: '#1a2a5a' }}><span>Insurer</span></div>
      <div className="fx-lbl" style={{ left: '27.466pt', top: '81.144pt', width: '76.67pt', height: '14pt', justifyContent: 'flex-start', fontSize: '9pt', fontWeight: 700, color: '#1a2a5a' }}><span>Insured</span></div>
      <div className="fx-lbl" style={{ left: '28.379pt', top: '97.65pt', width: '69.865pt', height: '14pt', justifyContent: 'flex-start', fontSize: '9pt', fontWeight: 700, color: '#1a2a5a' }}><span>Manufacturer</span></div>
      <div className="fx-lbl" style={{ left: '28.724pt', top: '112.954pt', width: '62.501pt', height: '14pt', justifyContent: 'flex-start', fontSize: '9pt', fontWeight: 700, color: '#1a2a5a' }}><span>Asset</span></div>
      <div className="fx-lbl" style={{ left: '28.073pt', top: '130.037pt', width: '79.55pt', height: '14pt', justifyContent: 'flex-start', fontSize: '9pt', fontWeight: 700, color: '#1a2a5a' }}><span>Sum Insured #</span></div>
      <div className="fx-lbl" style={{ left: '29.073pt', top: '145.959pt', width: '74.35pt', height: '14pt', justifyContent: 'flex-start', fontSize: '9pt', fontWeight: 700, color: '#1a2a5a' }}><span>Policy No.</span></div>
      <div className="fx-lbl" style={{ left: '230.064pt', top: '113.153pt', width: '40.836pt', height: '14pt', justifyContent: 'flex-end', fontSize: '8.5pt', fontWeight: 600, color: '#222', paddingRight: '14pt' }}><span>Model:</span></div>
      <div className="fx-lbl" style={{ left: '214.157pt', top: '128.905pt', width: '57.328pt', height: '14pt', justifyContent: 'flex-end', fontSize: '8.5pt', fontWeight: 600, color: '#222', paddingRight: '16.5pt' }}><span>Purchase (₹)?</span></div>
      <div className="fx-lbl" style={{ left: '205.836pt', top: '146.284pt', width: '65.551pt', height: '14pt', justifyContent: 'flex-end', fontSize: '8.5pt', fontWeight: 600, color: '#222', paddingRight: '16.4pt' }}><span>Validity:</span></div>
      <div className="fx-lbl" style={{ left: '191.158pt', top: '163.618pt', width: '82.558pt', height: '14pt', justifyContent: 'flex-end', fontSize: '8.5pt', fontWeight: 600, color: '#222', paddingRight: '17.2pt' }}><span>Other ID</span></div>
      <div className="fx-lbl" style={{ left: '20pt', top: '163.6pt', width: '90pt', height: '14.6pt', justifyContent: 'flex-start', fontSize: '10.5pt', fontWeight: 'bold', color: '#ffffff' }}><span>Plate #</span></div>

      {/* Right column labels */}
      {[
        ['588.844pt', '15.158pt', 'PI Conducted ?:'],
        ['588.844pt', '31.851pt', 'Critical Machine ?:'],
        ['588.844pt', '47.59pt', 'Installed on ?:'],
        ['588.844pt', '80.823pt', 'Any Spot ?:'],
        ['588.844pt', '96.246pt', 'In Operation ?:'],
        ['588.844pt', '113.73pt', 'Witness ?:'],
        ['588.844pt', '129.433pt', 'Intimated On ?:'],
        ['588.844pt', '146.964pt', 'Any Delay ?:'],
        ['588.844pt', '163.061pt', 'Reinstatement ?:'],
      ].map(([left, top, label]) => (
        <div key={label} className="fx-lbl" style={{ left, top, width: '169.696pt', height: '14pt', justifyContent: 'flex-end', fontSize: '10.2pt', fontWeight: 700, color: '#1a2a5a' }}><span>{label}</span></div>
      ))}

      {/* Date of Loss — special red styling */}
      <div className="fx-lbl" style={{ left: '588.844pt', top: '63.8pt', width: '169.696pt', height: '14.9pt', justifyContent: 'flex-end', whiteSpace: 'nowrap', fontSize: '10.2pt', fontWeight: 700 }}>
        <span style={{ display: 'inline-flex', whiteSpace: 'nowrap', flexShrink: 0, overflow: 'visible' }}>
          <span style={{ color: '#c0000a' }}>Date&nbsp;of&nbsp;Loss</span>&nbsp;<span style={{ color: '#1a2a5a' }}>?:</span>
        </span>
      </div>

      {/* Middle section labels */}
      <div className="fx-lbl" style={{ left: '508.215pt', top: '20.304pt', width: '169.696pt', height: '14pt', justifyContent: 'center', fontSize: '11.5pt', fontWeight: 'bold', color: '#1a2a5a' }}><span>Peril ?</span></div>
      <div className="fx-lbl" style={{ left: '508.586pt', top: '70.117pt', width: '169.696pt', height: '14pt', justifyContent: 'center', fontSize: '11.5pt', fontWeight: 'bold', color: '#1a2a5a' }}><span>Nature of Damage ?</span></div>
      <div className="fx-lbl" style={{ left: '512.784pt', top: '119.996pt', width: '169.696pt', height: '14pt', justifyContent: 'center', fontSize: '11.5pt', fontWeight: 'bold', color: '#1a2a5a' }}><span>Recovery Right ?</span></div>

      {/* Dynamic input fields */}
      <DynInput dataKey="esrNo" value={formData.esrNo || ''} onChange={(v) => updateField('esrNo', v)} style={{ left: '60pt', top: '15pt', width: '213pt', height: '25pt', textAlign: 'left', fontSize: '11pt', fontWeight: 'bold', color: '#093a7d', background: '#ffffff' }} />
      <DynInput dataKey="insurer" value={formData.insurer || ''} onChange={(v) => updateField('insurer', v)} style={{ left: '89.538pt', top: '64.4pt', width: '312.141pt', height: '14.9pt', textAlign: 'left', fontSize: '10.2pt', fontWeight: 'normal', color: '#093a7d', background: '#ffffff' }} />
      <DynInput dataKey="insured" value={formData.insured || ''} onChange={(v) => updateField('insured', v)} style={{ left: '89.538pt', top: '80.5pt', width: '312.241pt', height: '15.3pt', textAlign: 'left', fontSize: '10.2pt', fontWeight: 'normal', color: '#093a7d', background: '#ffffff' }} />
      <DynInput dataKey="manufacturer" value={formData.manufacturer || ''} onChange={(v) => updateField('manufacturer', v)} style={{ left: '89.438pt', top: '96.6pt', width: '312.341pt', height: '15.2pt', textAlign: 'left', fontSize: '10.2pt', fontWeight: 'normal', color: '#093a7d', background: '#ffffff' }} />
      <DynInput dataKey="asset" value={formData.asset || ''} onChange={(v) => updateField('asset', v)} style={{ left: '89.538pt', top: '112.6pt', width: '137.238pt', height: '14.9pt', textAlign: 'left', fontSize: '10.2pt', fontWeight: 'normal', color: '#093a7d', background: '#ffffff' }} />
      <DynInput dataKey="model" value={formData.model || ''} onChange={(v) => updateField('model', v)} style={{ left: '276pt', top: '113.3pt', width: '125pt', height: '14.9pt', textAlign: 'left', fontSize: '9.5pt', fontWeight: 'normal', color: '#093a7d', background: '#ffffff' }} />
      <DynInput dataKey="sumInsured" value={formData.sumInsured || ''} onChange={(v) => updateField('sumInsured', v)} style={{ left: '90.237pt', top: '129.3pt', width: '99.5pt', height: '14.9pt', textAlign: 'left', fontSize: '10.2pt', fontWeight: 700, color: '#600909', background: '#ffffff' }} />
      <DynInput dataKey="purchasePrice" value={formData.purchasePrice || ''} onChange={(v) => updateField('purchasePrice', v)} style={{ left: '272pt', top: '129.3pt', width: '129pt', height: '14.9pt', textAlign: 'left', fontSize: '9.5pt', fontWeight: 'normal', color: '#093a7d', background: '#ffffff' }} />
      <DynInput dataKey="policyNo" value={formData.policyNo || ''} onChange={(v) => updateField('policyNo', v)} style={{ left: '90.237pt', top: '145.8pt', width: '99.5pt', height: '14.9pt', textAlign: 'left', fontSize: '10.2pt', fontWeight: 700, color: '#600909', background: '#ffffff' }} />
      <DynInput dataKey="validity" value={formData.validity || ''} onChange={(v) => updateField('validity', v)} style={{ left: '272pt', top: '145.8pt', width: '129pt', height: '14.9pt', textAlign: 'left', fontSize: '8pt', fontWeight: 'normal', color: '#093a7d', background: '#ffffff' }} />
      <DynInput dataKey="plateNo" value={formData.plateNo || ''} onChange={(v) => updateField('plateNo', v)} style={{ left: '74pt', top: '162.7pt', width: '140.638pt', height: '19.3pt', textAlign: 'center', fontSize: '10.5pt', fontWeight: 'bold', color: '#860505', background: '#ffffff' }} />
      <DynInput dataKey="otherId" value={formData.otherId || ''} onChange={(v) => updateField('otherId', v)} style={{ left: '258.935pt', top: '163.3pt', width: '142.046pt', height: '14.9pt', textAlign: 'center', fontSize: '9.5pt', fontWeight: 'bold', color: '#093a7d', background: '#ffffff' }} />
      <DynInput dataKey="peril" value={formData.peril || ''} onChange={(v) => updateField('peril', v)} style={{ left: '505.793pt', top: '37pt', width: '167.7pt', height: '33pt', textAlign: 'center', fontSize: '12pt', fontWeight: 'normal', color: '#000', background: '#ffffff' }} />
      <DynInput dataKey="natureOfDamage" value={formData.natureOfDamage || ''} onChange={(v) => updateField('natureOfDamage', v)} style={{ left: '505.793pt', top: '90pt', width: '167.7pt', height: '30pt', textAlign: 'center', fontSize: '12pt', fontWeight: 'normal', color: '#000', background: '#ffffff' }} />
      <DynInput dataKey="recoveryRight" value={formData.recoveryRight || ''} onChange={(v) => updateField('recoveryRight', v)} style={{ left: '505.793pt', top: '140pt', width: '167.7pt', height: '42pt', textAlign: 'center', fontSize: '12pt', fontWeight: 'normal', color: '#000', background: '#ffffff' }} />
      <DynInput dataKey="installedOn" value={formData.installedOn || ''} onChange={(v) => updateField('installedOn', v)} style={{ left: '761.835pt', top: '47.4pt', width: '66.88pt', height: '14.9pt', textAlign: 'center', fontSize: '11.5pt', fontWeight: 'normal', color: '#093a7d', background: '#ffffff' }} />
      <DynInput dataKey="dateOfLoss" value={formData.dateOfLoss || ''} onChange={(v) => updateField('dateOfLoss', v)} style={{ left: '761.835pt', top: '63.8pt', width: '66.88pt', height: '14.9pt', textAlign: 'center', fontSize: '11.5pt', fontWeight: 'bold', color: '#093a7d', background: '#ffffff' }} />
      <DynInput dataKey="intimatedOn" value={formData.intimatedOn || ''} onChange={(v) => updateField('intimatedOn', v)} style={{ left: '761.835pt', top: '129.9pt', width: '66.88pt', height: '14.9pt', textAlign: 'center', fontSize: '11.5pt', fontWeight: 'normal', color: '#093a7d', background: '#ffffff' }} />

      {/* Select fields */}
      <DynSelect dataKey="piConducted" value={formData.piConducted} options={['No', 'Yes']} onChange={(v) => updateField('piConducted', v)} style={{ left: '761.835pt', top: '15pt', width: '66.88pt', height: '14.9pt', textAlign: 'center', fontSize: '11.5pt', fontWeight: 'normal', color: '#093a7d', background: '#ffffff' }} />
      <DynSelect dataKey="criticalMachine" value={formData.criticalMachine} options={['No', 'Yes']} onChange={(v) => updateField('criticalMachine', v)} style={{ left: '761.835pt', top: '31.5pt', width: '66.88pt', height: '14.9pt', textAlign: 'center', fontSize: '11.5pt', fontWeight: 'normal', color: '#093a7d', background: '#ffffff' }} />
      <DynSelect dataKey="anySpot" value={formData.anySpot} options={['No', 'Yes']} onChange={(v) => updateField('anySpot', v)} style={{ left: '761.835pt', top: '80.2pt', width: '66.88pt', height: '14.9pt', textAlign: 'center', fontSize: '11.5pt', fontWeight: 'normal', color: '#093a7d', background: '#ffffff' }} />
      <DynSelect dataKey="inOperation" value={formData.inOperation} options={['No', 'Yes']} onChange={(v) => updateField('inOperation', v)} style={{ left: '761.835pt', top: '96.7pt', width: '66.88pt', height: '14.9pt', textAlign: 'center', fontSize: '11.5pt', fontWeight: 'normal', color: '#093a7d', background: '#ffffff' }} />
      <DynSelect dataKey="witness" value={formData.witness} options={['Yes', 'No']} onChange={(v) => updateField('witness', v)} style={{ left: '761.835pt', top: '113.3pt', width: '66.88pt', height: '14.9pt', textAlign: 'center', fontSize: '11.5pt', fontWeight: 'normal', color: '#093a7d', background: '#ffffff' }} />
      <DynSelect dataKey="anyDelay" value={formData.anyDelay} options={['No', 'Yes']} onChange={(v) => updateField('anyDelay', v)} style={{ left: '761.835pt', top: '146.5pt', width: '66.88pt', height: '14.9pt', textAlign: 'center', fontSize: '11.5pt', fontWeight: 'normal', color: '#093a7d', background: '#ffffff' }} />
      <DynSelect dataKey="reinstatement" value={formData.reinstatement} options={['Yes', 'No']} onChange={(v) => updateField('reinstatement', v)} style={{ left: '761.835pt', top: '162.6pt', width: '66.88pt', height: '14.9pt', textAlign: 'center', fontSize: '11.5pt', fontWeight: 'normal', color: '#093a7d', background: '#ffffff' }} />

      {/* Invoice row fields */}
      <DynInput dataKey="invoiceNo" value={formData.invoiceNo || ''} onChange={(v) => updateField('invoiceNo', v)} style={{ left: '122.479pt', top: '219.5pt', width: '87.843pt', height: '13.2pt', textAlign: 'center', fontSize: '9.5pt', fontWeight: 'normal', color: '#093a7d', background: '#d7f5ff' }} />
      <DynInput dataKey="invoiceDate" value={formData.invoiceDate || ''} onChange={(v) => updateField('invoiceDate', v)} style={{ left: '267.22pt', top: '219.5pt', width: '71.871pt', height: '13.2pt', textAlign: 'center', fontSize: '9.5pt', fontWeight: 'normal', color: '#093a7d', background: '#d7f5ff' }} />
      <DynInput dataKey="invoiceValue" value={formData.invoiceValue || ''} onChange={(v) => updateField('invoiceValue', v)} style={{ left: '389.002pt', top: '219.5pt', width: '119.786pt', height: '13.2pt', textAlign: 'center', fontSize: '9.5pt', fontWeight: 'normal', color: '#093a7d', background: '#d7f5ff' }} />

      {/* Damage Comment textarea */}
      <div className="fx-lbl" style={{ left: '20pt', top: '182pt', width: '150pt', height: '35pt', justifyContent: 'flex-start', fontSize: '10.5pt', fontWeight: 700, color: '#000' }}><span>Damage Comment:</span></div>
      <textarea
        className="dyn-field" data-key="damageComment"
        style={{ left: '180pt', top: '182pt', width: '643pt', height: '35pt', textAlign: 'left', fontFamily: "Georgia,'Times New Roman',serif", fontSize: '9.3pt', fontStyle: 'italic', color: '#093a7d', lineHeight: 1.4 }}
        onChange={(e) => {
          onFieldChange('damageComment', e.target.value);
          updateField('damageComment', e.target.value);
        }}
        value={formData.damageComment || ''}
      />

      {/* Transport mode checkboxes */}
      <Chk dataKey="mb" group="mode"  readOnly={readOnly} onChange={() => updatePolicyType('mb')} style={{ left: '24.994pt', top: '44.81pt', width: '18.038pt', height: '16.3pt' }} />
      <Chk dataKey="cpm" group="mode" checked={formData.cpm}readOnly={readOnly} onChange={() => updatePolicyType('cpm')} style={{ left: '97.394pt', top: '44.81pt', width: '18.038pt', height: '16.3pt' }} />
      <Chk dataKey="eei" group="mode" checked={formData.eei} readOnly={readOnly} onChange={() => updatePolicyType('eei')} style={{ left: '169.794pt', top: '44.44pt', width: '18.038pt', height: '16.31pt' }} />
      <Chk dataKey="car" group="mode" checked={formData.car} readOnly={readOnly} onChange={() => updatePolicyType('car')} style={{ left: '242.194pt', top: '44.25pt', width: '18.038pt', height: '16.31pt' }} />
      <Chk dataKey="otherPolicyType" group="mode" readOnly={readOnly} checked={formData.otherPolicyType} onChange={() => updatePolicyType('otherPolicyType')} style={{ left: '314.594pt', top: '44.25pt', width: '18.038pt', height: '16.31pt' }} />

      {/* Condition checkboxes with labels */}
      <div className="fx-lbl" style={{ left: '412.66pt', top: '80.2pt', width: '45.518pt', height: '12.7pt', justifyContent: 'flex-start', fontSize: '9pt', fontWeight: 400, color: '#1a2a5a' }}><span>Repairable ?</span></div>
      <Chk dataKey="repaired" group="cond" checked={formData.repaired} readOnly={readOnly} onChange={(v) => updateField('repaired', v)} style={{ left: '484.981pt', top: '82.89pt', width: '12.448pt', height: '10.82pt' }} />
      <div className="fx-lbl" style={{ left: '412.66pt', top: '94.3pt', width: '65.782pt', height: '12.7pt', justifyContent: 'flex-start', fontSize: '9pt', fontWeight: 400, color: '#1a2a5a' }}><span>Total Loss ?</span></div>
      <Chk dataKey="totalLoss" group="cond" checked={formData.totalLoss}readOnly={readOnly} onChange={(v) => updateField('totalLoss', v)} style={{ left: '484.981pt', top: '97.01pt', width: '12.448pt', height: '10.82pt' }} />
      <div className="fx-lbl" style={{ left: '412.66pt', top: '108.9pt', width: '73.369pt', height: '12.6pt', justifyContent: 'flex-start', fontSize: '8.5pt', fontWeight: 400, color: '#1a2a5a' }}><span>Re-Conditioned ?</span></div>
      <Chk dataKey="reConditioned" group="cond" checked={formData.reConditioned} readOnly={readOnly} onChange={(v) => updateField('reConditioned', v)} style={{ left: '484.981pt', top: '111.57pt', width: '12.448pt', height: '10.82pt' }} />
      <div className="fx-lbl" style={{ left: '412.66pt', top: '123.0pt', width: '62.588pt', height: '12.7pt', justifyContent: 'flex-start', fontSize: '9pt', fontWeight: 400, color: '#1a2a5a' }}><span>Cannibalised ?</span></div>
      <Chk dataKey="cannibalised" group="cond" checked={formData.cannibalised}readOnly={readOnly} onChange={(v) => updateField('cannibalised', v)} style={{ left: '484.981pt', top: '125.69pt', width: '12.448pt', height: '10.82pt' }} />
      <div className="fx-lbl" style={{ left: '411.162pt', top: '144.3pt', width: '74.566pt', height: '14.2pt', justifyContent: 'flex-start', fontSize: '9pt', fontWeight: 700, color: '#1a2a5a' }}><span>Under Warranty ?</span></div>
      <Chk dataKey="underWarranty" group="cond" checked={formData.underWarranty}readOnly={readOnly} onChange={(v) => updateField('underWarranty', v)} style={{ left: '485.73pt', top: '144.94pt', width: '12.827pt', height: '13.61pt' }} />
      <div className="fx-lbl" style={{ left: '412.66pt', top: '162.5pt', width: '27.351pt', height: '15.3pt', justifyContent: 'flex-start', fontSize: '9pt', fontWeight: 700, color: '#1a2a5a' }}><span>AMC ?</span></div>
      <Chk dataKey="amc" group="cond" checked={formData.amc} onChange={(v) => updateField('amc', v)} style={{ left: '485.73pt', top: '162.31pt', width: '12.827pt', height: '13.61pt' }} />
      <Chk dataKey="multipleInvoice" group="cond" checked={formData.multipleInvoice}readOnly={readOnly} onChange={(v) => updateField('multipleInvoice', v)} style={{ left: '814.909pt', top: '218.84pt', width: '12.827pt', height: '13.61pt' }} />
    </div>
  );
}