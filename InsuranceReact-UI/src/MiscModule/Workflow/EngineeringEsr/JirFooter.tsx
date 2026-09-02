import React, { useRef } from 'react';
import { toggleChk, chkKey, onFieldChange, openSignaturePad, triggerPhotoCapture } from './surveyLogic';

interface FooterProps {
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
}

function DynInput({
  dataKey,
  value,
  onChange,
  style,
}: {
  dataKey: string;
  value: string;
  onChange?: (val: string) => void;
  style?: React.CSSProperties;
}) {
  return (
    <input
      type="text"
      className="dyn-field"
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

function ChkPair({
  dataKey,
  label,
  checked = false,
  readOnly = false,
  onChange,
}: {
  dataKey: string;
  label: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  readOnly?: boolean;
}) {
  return (
    <div className="chk-pair" style={{ position: 'static' }}>
      <div
        className={`chk cond${checked ? ' checked' : ''}`}
        data-key={dataKey}
        role="checkbox"
        aria-checked={checked}
        tabIndex={readOnly ? -1 : 0}
        onClick={(e) => { if (readOnly) return;
          toggleChk(e.currentTarget, 'cond');
          if (onChange) onChange(!checked);}}
        onKeyDown={(e) => {
            if (readOnly) return;
            chkKey(e, e.currentTarget);
            if ((e.key === ' ' || e.key === 'Enter') && onChange) {
            onChange(!checked);}
        }}
        style={{ position: 'relative', left: 'auto', top: 'auto', width: '12pt', height: '12pt' }}
      >
        <span className="mark cross" />
        <span className="mark tick" />
      </div>
      <span className="chk-pair-label" style={{ fontSize: '10pt', fontWeight: 600, color: '#1a2a5a' }}>
        {label}
      </span>
    </div>
  );
}

export default function JirFooter({ formData, setFormData , readOnly = false,}: FooterProps&{readOnly?: boolean;}) {
  const photoInputRef = useRef<HTMLInputElement>(null);

  const updateField = (key: string, val: any) => {
    setFormData((prev: any) => ({ ...prev, [key]: val }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const base64 = evt.target?.result as string;
        updateField('representativePhoto', base64);
        onFieldChange('representativePhoto', base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePhotoBoxClick = () => {
    if (photoInputRef.current) {
      photoInputRef.current.click();
    } else {
      triggerPhotoCapture();
    }
  };

  return (
    <div className="jir-footer-block" id="jirFooterBlock">
      {/* Background fill */}
      <div className="bg-fill" style={{ left: '14.173pt', top: 0, width: '813.543pt', height: '207.4pt' }} />
      {/* Colour fills */}
      <div className="el" style={{ left: '14.173pt', top: '0pt', width: '813.543pt', height: '8pt', background: '#e8eef8' }} />
      <div className="el" style={{ left: '14.173pt', top: '36pt', width: '119.786pt', height: '25pt', background: '#093a7d' }} />
      <div className="el" style={{ left: '133.46pt', top: '36pt', width: '693.758pt', height: '25pt', background: '#eef4fb' }} />
      <div className="el" style={{ left: '14.173pt', top: '61pt', width: '115.793pt', height: '80pt', background: '#fdeaea', borderRadius: '2pt' }} />
      <div className="el" style={{ left: '129.467pt', top: '61pt', width: '146.737pt', height: '80pt', background: '#fafcff', border: '0.8pt solid #9a9a9a', borderRadius: '1pt' }} />
      <div className="el" style={{ left: '647.539pt', top: '61pt', width: '177.682pt', height: '80pt', background: '#fafcff', border: '0.8pt solid #9a9a9a', borderRadius: '1pt' }} />
      {/* Border lines */}
      <div className="el ln" style={{ left: '14.173pt', top: '0pt', width: '813.544pt', borderTop: '1.2pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '14.173pt', top: '0pt', height: '180pt', borderLeft: '1.2pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '827.717pt', top: '0pt', height: '180pt', borderLeft: '1.2pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '14.173pt', top: '180pt', width: '813.544pt', borderTop: '1.2pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '14.173pt', top: '36pt', width: '813.544pt', borderTop: '1.1pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '14.173pt', top: '61pt', width: '813.544pt', borderTop: '1.1pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '14.173pt', top: '141pt', width: '813.544pt', borderTop: '1pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '14.173pt', top: '163pt', width: '813.544pt', borderTop: '0.8pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '129.467pt', top: '61pt', height: '80pt', borderLeft: '0.8pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '647.539pt', top: '61pt', height: '80pt', borderLeft: '0.8pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '176.383pt', top: '0pt', height: '36pt', borderLeft: '0.6pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '647.539pt', top: '141pt', height: '22pt', borderLeft: '0.8pt solid #9a9a9a' }} />
      {/* Middle inspection box */}
      <div className="el" style={{ left: '278.204pt', top: '61pt', width: '365.335pt', height: '80pt', background: '#fafcff', border: '0.8pt solid #9a9a9a', borderRadius: '1pt' }} />
      <div className="el ln" style={{ left: '426.934pt', top: '61pt', height: '80pt', borderLeft: '0.7pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '286pt', top: '78.3pt', width: '350pt', borderTop: '0.6pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '286pt', top: '95.3pt', width: '350pt', borderTop: '0.6pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '286pt', top: '110.3pt', width: '350pt', borderTop: '0.6pt solid #9a9a9a' }} />
      <div className="el ln" style={{ left: '286pt', top: '126.3pt', width: '350pt', borderTop: '0.6pt solid #9a9a9a' }} />

      {/* Labels */}
      <div className="lbl" style={{ left: '20pt', top: '43.4pt', fontSize: '10pt', fontWeight: 'bold', color: '#ffffff' }}>Documents #</div>

      {/* Approval stamp */}
      <div className="stamp-box not-approved" id="jirApprovedStamp" style={{ left: '34.137pt', top: '71pt', width: '76pt', height: '60pt' }}>
        <span className="stamp-line1">Damages</span><span className="stamp-line2">Not Approved</span>
      </div>

      {/* Right-column labels */}
      <div className="lbl" style={{ left: '424.938pt', top: '65.925pt', fontSize: '9.5pt', fontWeight: 'normal', color: '#093a7d', transform: 'translateX(-100%)' }}>Est. Repair Cost (₹):</div>
      <div className="lbl" style={{ left: '424.938pt', top: '82.925pt', fontSize: '9.5pt', fontWeight: 'normal', color: '#093a7d', transform: 'translateX(-100%)' }}>Temporary Repair ?:</div>
      <div className="lbl" style={{ left: '424.938pt', top: '97.925pt', fontSize: '9.5pt', fontWeight: 'normal', color: '#093a7d', transform: 'translateX(-100%)' }}>Other Charges ?:</div>
      <div className="lbl" style={{ left: '424.938pt', top: '113.925pt', fontSize: '9.5pt', fontWeight: 'normal', color: '#093a7d', transform: 'translateX(-100%)' }}>Date of Inspection ?:</div>
      <div className="lbl" style={{ left: '424.938pt', top: '128.925pt', fontSize: '9.5pt', fontWeight: 'normal', color: '#093a7d', transform: 'translateX(-100%)' }}>Place of Inspection ?:</div>

      {/* Section labels */}
      <div className="fx-lbl" style={{ left: '207.727pt', top: '123.1pt', width: '67pt', height: '10.9pt', justifyContent: 'flex-start', fontSize: '9pt', fontWeight: 400, color: '#093a7d', zIndex: 6 }}><span>Surveyor/Insp.</span></div>
      <div className="fx-lbl" style={{ left: '727.496pt', top: '123.8pt', width: '99pt', height: '10.9pt', justifyContent: 'flex-start', fontSize: '9pt', fontWeight: 400, color: '#093a7d', zIndex: 6 }}><span>Sign of Insured/Rep.</span></div>
      <div className="fx-lbl" style={{ left: '35.036pt', top: '147.4pt', width: '94.83pt', height: '12pt', justifyContent: 'flex-start', fontSize: '8.5pt', fontWeight: 700, color: '#1b2a4a' }}><span>Survey/Inspection by :</span></div>
      <div className="fx-lbl" style={{ left: '583.953pt', top: '147.4pt', width: '69.875pt', height: '12pt', justifyContent: 'flex-start', fontSize: '8.5pt', fontWeight: 700, color: '#1b2a4a' }}><span>Representative :</span></div>
      <div className="lbl" style={{ left: '125.473pt', top: '167.35pt', fontSize: '9pt', fontWeight: 'normal', color: '#093a7d' }}>☏</div>
      <div className="lbl" style={{ left: '652.53pt', top: '167.35pt', fontSize: '9pt', fontWeight: 'normal', color: '#093a7d' }}>☏</div>

      {/* Note */}
      <div className="note-box" style={{ left: '26.651pt', top: '186pt', width: '800.567pt', height: '20pt' }}>
        <b>Note:</b> Engineering Survey Report (ESR) only quantifies the loss and does not guarantee claim acceptance. Any indemnification is subject to the terms and conditions of the policy.
      </div>

      {/* Surveyor comment */}
      <div className="fx-lbl" style={{ left: '20pt', top: '0pt', width: '150pt', height: '36pt', justifyContent: 'flex-start', fontSize: '10.5pt', fontWeight: 700, color: '#000' }}><span>Surveyor Comment:</span></div>
      <textarea
        className="dyn-field" data-key="surveyorComment"
        style={{ left: '180pt', top: '0pt', width: '643pt', height: '36pt', textAlign: 'left', fontFamily: "Georgia,'Times New Roman',serif", fontSize: '9.3pt', fontStyle: 'italic', color: '#093a7d', lineHeight: 1.4 }}
        readOnly={readOnly}
        onChange={(e) => {
          onFieldChange('surveyorComment', e.target.value);
          updateField('surveyorComment', e.target.value);
        }}
        value={formData.surveyorComment || ''}
      />

      {/* Inspection detail inputs */}
      <DynInput dataKey="estRepairCost" value={formData.estRepairCost || ''} onChange={(v) => updateField('estRepairCost', v)} style={{ left: '438.274pt', top: '65.9pt', width: '149.732pt', height: '13pt', textAlign: 'left', fontSize: '9.5pt', fontWeight: 'normal', color: '#093a7d', background: '#fcfbf9' }} />
      <DynInput dataKey="temporaryRepair" value={formData.temporaryRepair || ''} onChange={(v) => updateField('temporaryRepair', v)} style={{ left: '438.274pt', top: '82.9pt', width: '149.732pt', height: '13pt', textAlign: 'left', fontSize: '9.5pt', fontWeight: 'normal', color: '#093a7d', background: '#fcfbf9' }} />
      <DynInput dataKey="otherCharges" value={formData.otherCharges || ''} onChange={(v) => updateField('otherCharges', v)} style={{ left: '438.274pt', top: '97.9pt', width: '149.732pt', height: '13pt', textAlign: 'left', fontSize: '9.5pt', fontWeight: 'normal', color: '#093a7d', background: '#fcfbf9' }} />
      <DynInput dataKey="dateOfInspection" value={formData.dateOfInspection || ''} onChange={(v) => updateField('dateOfInspection', v)} style={{ left: '438.274pt', top: '113.9pt', width: '149.732pt', height: '13pt', textAlign: 'left', fontSize: '9.5pt', fontWeight: 'bold', color: '#093a7d', background: '#fcfbf9' }} />
      <DynInput dataKey="placeOfInspection" value={formData.placeOfInspection || ''} onChange={(v) => updateField('placeOfInspection', v)} style={{ left: '438.274pt', top: '129.9pt', width: '149.732pt', height: '13pt', textAlign: 'left', fontSize: '9.5pt', fontWeight: 'bold', color: '#093a7d', background: '#fcfbf9' }} />
      <DynInput dataKey="surveyInspectionBy" value={formData.surveyInspectionBy || ''} onChange={(v) => updateField('surveyInspectionBy', v)} style={{ left: '131.463pt', top: '147.4pt', width: '159.714pt', height: '12pt', textAlign: 'left', fontSize: '10pt', fontWeight: 'normal', color: '#222222', background: '#fcfbf9', fontFamily: "Georgia,'Times New Roman',serif", fontStyle: 'italic' } as React.CSSProperties} />
      <DynInput dataKey="representative" value={formData.representative || ''} onChange={(v) => updateField('representative', v)} style={{ left: '655.525pt', top: '147.4pt', width: '169.696pt', height: '12pt', textAlign: 'left', fontSize: '10pt', fontWeight: 'normal', color: '#222222', background: '#fcfbf9', fontFamily: "Georgia,'Times New Roman',serif", fontStyle: 'italic' } as React.CSSProperties} />
      <DynInput dataKey="phone1" value={formData.phone1 || ''} onChange={(v) => updateField('phone1', v)} style={{ left: '144.24pt', top: '165.5pt', width: '94.83pt', height: '12pt', textAlign: 'left', fontSize: '9.5pt', fontWeight: 'normal', color: '#000000', background: '#fcfbf9' }} />
      <DynInput dataKey="phone2" value={formData.phone2 || ''} onChange={(v) => updateField('phone2', v)} style={{ left: '671.297pt', top: '164.8pt', width: '94.83pt', height: '12pt', textAlign: 'left', fontSize: '9.5pt', fontWeight: 'normal', color: '#000000', background: '#fcfbf9' }} />

      {/* Surveyor signature box */}
      <div
        className="sig-box" data-key="surveyorSignature"
        style={{ left: '129.467pt', top: '61pt', width: '146.737pt', height: '80pt' }}
        onClick={() => {if (readOnly) return;openSignaturePad( 'surveyorSignature', 'Sign as Surveyor / Inspector');}}
        onKeyDown={(e) => chkKey(e, e.currentTarget)}
        title="Click to sign" role="button"
        aria-label="Sign as Surveyor / Inspector" tabIndex={readOnly ? -1 : 0}
      >
        {formData.surveyorSignature && (
          <img src={formData.surveyorSignature} alt="Surveyor Signature" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        )}
      </div>

      {/* Rep photo + signature */}
      <div className="el ln" style={{ left: '710.427pt', top: '61pt', height: '80pt', borderLeft: '0.8pt solid #9a9a9a' }} />
      <input
        type="file"
        ref={photoInputRef}
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={handlePhotoUpload}
      />
      <div
        className="photo-box" data-key="representativePhoto"
        style={{ left: '647.539pt', top: '61pt', width: '62.888pt', height: '80pt', cursor: 'pointer' }}
        onClick={() => {if (readOnly) return;handlePhotoBoxClick();}}
        onKeyDown={(e) => {
          chkKey(e, e.currentTarget);
          if (!readOnly && (e.key === ' ' || e.key === 'Enter')) handlePhotoBoxClick();
        }}
        title="Click to capture or upload photo of the signer" role="button"
        aria-label="Capture photo of representative" tabIndex={readOnly ? -1 : 0}
      >
        {formData.representativePhoto ? (
          <img src={formData.representativePhoto} alt="Representative Photo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <span className="cam-icon">&#128247;</span>
        )}
      </div>
      <div
        className="sig-box" data-key="representativeSignature"
        style={{ left: '710.427pt', top: '61pt', width: '114.794pt', height: '80pt' }}
        onClick={() => {if (readOnly) return;openSignaturePad('representativeSignature', 'Sign as Insured / Representative')}}
        onKeyDown={(e) => chkKey(e, e.currentTarget)}
        title="Click to sign" role="button"
        aria-label="Sign as Insured / Representative" tabIndex={readOnly ? -1 : 0}
      >
        {formData.representativeSignature && (
          <img src={formData.representativeSignature} alt="Representative Signature" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        )}
      </div>

      {/* Document checkboxes row */}
      <div style={{ position: 'absolute', left: '137pt', top: '36pt', width: '689pt', height: '25pt', display: 'flex', alignItems: 'center', gap: '18pt', zIndex: 4, boxSizing: 'border-box' }}>
        <ChkPair dataKey="invoiceDoc" label="Invoice(s)" checked={formData.invoiceDoc} readOnly={readOnly} onChange={(v) => updateField('invoiceDoc', v)} />
        <ChkPair dataKey="farDoc" label="FAR?" checked={formData.farDoc} readOnly={readOnly} onChange={(v) => updateField('farDoc', v)} />
        <ChkPair dataKey="enggReportDoc" label="Engg. Report?" checked={formData.enggReportDoc} readOnly={readOnly} onChange={(v) => updateField('enggReportDoc', v)} />
        <ChkPair dataKey="amcServiceDoc" label="AMC/Service" checked={formData.amcServiceDoc} readOnly={readOnly} onChange={(v) => updateField('amcServiceDoc', v)} />
        <ChkPair dataKey="logDoc" label="Log?" checked={formData.logDoc} readOnly={readOnly} onChange={(v) => updateField("logDoc", v)} />
        <ChkPair dataKey="firDoc" label="FIR?" checked={formData.firDoc} readOnly={readOnly} onChange={(v) => updateField("firDoc", v)} />
        <ChkPair dataKey="oemReportDoc" label="OEM Rpt?" checked={formData.oemReportDoc} readOnly={readOnly} onChange={(v) => updateField("oemReportDoc", v)} />
        <ChkPair dataKey="repairEstDoc" label="Repair Est.?" checked={formData.repairEstDoc} readOnly={readOnly} onChange={(v) => updateField("repairEstDoc", v)} />
        <ChkPair dataKey="testReportDoc" label="Test Report ?" checked={formData.testReportDoc} readOnly={readOnly} onChange={(v) => updateField("testReportDoc", v)} />
      </div>
    </div>
  );
}