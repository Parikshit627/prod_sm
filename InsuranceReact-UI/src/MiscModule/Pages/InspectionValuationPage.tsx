import React from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { letterheadJsonData } from '../../MISC_DUMMY_DATA/letterheadJsonDummy';
import QRCode from 'qrcode';
import { RootState } from '../../store/store';
import { generatePdfFromElement } from '../helperFunction/pdfGenerator';
import { formatLicenseValidity } from '../helperFunction/dateFormatters';
import { buildOfficeAddress } from '../helperFunction/companyHelpers';
import { toWords } from "number-to-words";

/**
 * Interface for letterhead dynamic data
 */
interface LetterheadDynamicData {
  name: string;
  title: string;
  serviceType: string;
  licenseNumber: string;
  licenseValidity: string;
  registeredOffice: string;
  mobile: string;
  email: string;
  website?: string;
}

/**
 * Field map for the Valuation Report — rebuilt to mirror the PDF 1:1
 * (Ref/Dated -> Title -> Bank -> Vehicle identity -> Verification -> RC table
 *  -> Insurance table -> Accidental table -> Notes -> Comment/IDV -> Valuation -> Signature)
 */
export interface ValuationFieldData {
  // Top strip (Ref/Date sit inside the letterhead block itself, kept editable here)
  'ref-no': string;
  'dated': string;

  'report-title': string;
"assignmentSource": string;
  // To / Bank block
  'to-bank-name': string;
  'assigningBankAddress': string;
  'to-branch': string;
  'subject-line': string;
  'inspected-at': string;
  'date-of-inspection': string;
  'intro-paragraph': string;

  // Vehicle identity strip (bullet rows)
  'vehicle-reg-no': string;
  'dor': string;
  'owner-name': string;
  'owner-address': string;
  'make-variant': string;
  'hpa-finance': string;

  // Verification line + status table
  'verification-note': string;
  'status-value': string;
  'fitness-valid-upto': string;
  'endorsement': string;
  'verification-comment': string;

  // General details as per RC
  'general-details-owner': string;
  'gd-reg-no': string; 'gd-model': string;
  'gd-dor': string; 'gd-color': string;
  'gd-variant': string; 'gd-use-of-veh': string;
  'gd-chassis-no': string; 'gd-seating': string;
  'gd-motor-no': string; 'gd-unladen-wt': string;
  'gd-power-cc': string; 'gd-laden-wt': string;
  'gd-fuel': string; 'gd-odometer': string;
  'gd-note': string;

  // Insurance check
  'ins-company': string; 'ins-idv': string;
  'ins-policy-no': string; 'ins-ncb': string;
  'ins-type-of-policy': string; 'ins-claim-made': string;
  'ins-start-date': string; 'ins-premium': string;
  'ins-end-date': string; 'ins-addon-covers': string;
  'ins-note': string;

  // Page 2 — Accidental / Alteration
  'acc-bodyshell': string;
  'acc-cabin-body': string;
  'acc-mechanical': string;
  'acc-elec-installation': string;
  'acc-miscellaneous': string;
  'acc-note': string;

  // Notes list (fixed a-e) + dynamically added extra notes
  'note-a': string; 'note-b': string; 'note-c': string; 'note-d': string; 'note-e': string;
  // JSON-stringified array of additional note strings, appended via the "+ Add Note" button
  'notes-extra': string;

  'comment-accident': string;
  'idv-value': string;
  'recommendation': string;
  'valuation-amount-figure': string;
  'valuation-amount-words': string;

  'closing-line-1': string;
  'closing-line-2': string;

  'regards-name': string;
  'firm-name': string;
  'firm-type': string;
  'enclosures': string;

  [key: string]: string;
}

const defaultValuationFieldData: ValuationFieldData = {
  'ref-no': 'TISLA/VAL/29052025/1',
  'dated': '29/05/2025',

  'report-title': 'VALUATION REPORT',
  'assignmentSource': '',
  'to-bank-name': 'M/s Indian Overseas Bank',
  'assigningBankAddress': '',
  'to-branch': 'Branch -- DN College Meerut-250001',
  'subject-line': 'Valuation of the subject vehicle which was inspected by TILSA.',
  'inspected-at': '',
  'date-of-inspection': '29/05/2025 at 06:00 PM',
  'intro-paragraph': 'As per the request of the client we visited the said vehicle on dated on 29/05/2025, we conducted a thorough inspection of the said vehicle for valuation purpose.',

  'vehicle-reg-no': 'UP-16EH-1147',
  'dor': '01/05/2024',
  'owner-name': 'M/s Sagar Motors',
  'owner-address': 'Add.: B-123, SEC-05 NOIDA, Gautam Budh Nagar, -201301 (UP) India',
  'make-variant': 'TATA ALTROZ CNG BS-6 /2023',
  'hpa-finance': '',

  'verification-note': 'The registration certificate (RC) was verified online on parivahan site by us.',
  'status-value': 'Active',
  'fitness-valid-upto': 'dd/mm/yyyy',
  'endorsement': '',
  'verification-comment': 'No discrepancy found while verification of the vehicle.',

  'general-details-owner': 'M/s Sagar Motors',
  'gd-reg-no': 'UP-16EH-1147', 'gd-model': '2023',
  'gd-dor': '01/05/2024', 'gd-color': 'Arcade-Grey',
  'gd-variant': 'TATA ALTROZ CNG BS-6 /2023', 'gd-use-of-veh': 'Private Car',
  'gd-chassis-no': 'MAT632254PPD64861', 'gd-seating': '',
  'gd-motor-no': 'REVTRN16DWXM74982', 'gd-unladen-wt': '',
  'gd-power-cc': '', 'gd-laden-wt': '',
  'gd-fuel': 'Petrol/CNG', 'gd-odometer': '',
  'gd-note': 'All the details from RC observed with the online details and status of the vehicle checked.',

  'ins-company': 'M/s THE ORIENTAL INS. CO. LTD.', 'ins-idv': '',
  'ins-policy-no': '', 'ins-ncb': '-',
  'ins-type-of-policy': 'Comprehensive', 'ins-claim-made': 'To Check',
  'ins-start-date': 'dd/mm/yyyy', 'ins-premium': '',
  'ins-end-date': 'dd/mm/yyyy', 'ins-addon-covers': '',
  'ins-note': 'All the details from Insurance Policy.',

  'acc-bodyshell': 'Bodyshell of the vehicle ok.',
  'acc-cabin-body': 'Vehicle is hardtop saloon car with average condition with age.',
  'acc-mechanical': 'All the mechanical system found average with time.',
  'acc-elec-installation': 'Electrical installation found ok and satisfactory.',
  'acc-miscellaneous': 'Undercarriage/Seats/Monograms/Paint condition fine. CNG working.',
  'acc-note': 'No major accidental loss observed prima facie. The wear and tear losses with time and age found are normal and found maintained by the owner.',

  'note-a': 'Vehicle ownership checked by us & were found intact.',
  'note-b': 'The vehicle parts (Tool/Stepny) found kept in the car. Vehicle in running condition.',
  'note-c': 'The car was found in working and roadworthy condition on the date of inspection.',
  'note-d': 'The Manufacturer is manufacturing this variant of car presently. Not Obsolete.',
  'note-e': 'The report is valid only for fifteen days from its issuance.',
  'notes-extra': '[]',

  'comment-accident': 'Prima-Facie no major accident was observed by the undersigned. Replacements due to regular wear and tear, bumper/windshield losses might be faced by the vehicle.',
  'idv-value': "The age 1-2 Years @ 20% less of purchase value. According to the Tariff of Motor Vehicle Act. A certain tabled percentage is the value. Therefore, today's market value will be equal to or less than tariff value, according to the market scenario and keeping in view the vehicle present condition, resale price keeping in view the obsolete or regular variant following is the value in our opinion.",
  'recommendation': 'Considering the age and wear and tear as per valuation we arrive at & recommend the net maximum value of said vehicle variant with fittings & accessories for the above vehicle keeping in view the resale value.',
  'valuation-amount-figure': 'Rs 0/-',
  'valuation-amount-words': 'Zero Only.',

  'closing-line-1': 'This report is issued without prejudice.',
  'closing-line-2': 'Thanking & assuring for our best services always.',

  'regards-name': 'Rajiv Chauhan (SLA-72735)',
  'firm-name': 'TASK Insurance',
  'firm-type': 'Surveyors & Loss Assessors.',
  'enclosures': 'Copy of RC, Copy of Insurance Policy & Photos',
};

interface InspectionValuationPageProps {
  fieldData?: Partial<ValuationFieldData>;
  currentFocusedElement: HTMLElement | null;
  onFocus: (element: HTMLElement) => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFormatUpdate: () => void;
  surveyId?: string;
  signatureBase64?: string;
}

export interface InspectionValuationPageRef {
  generatePdfBase64: () => Promise<string>;
  getMergedFieldData: () => ValuationFieldData;
}

/**
 * IMPORTANT: this must live OUTSIDE InspectionValuationPage (module scope),
 * not be redefined inside the component body. Previously "KV" was declared
 * with `const KV = (...) => (...)` *inside* InspectionValuationPage's render.
 * That gave it a brand-new identity on every re-render. React treats a
 * changed component reference as a different element type and unmounts +
 * remounts the whole subtree — which for a contentEditable <span> means the
 * DOM node (and focus/cursor) is destroyed the instant the field re-renders.
 * Since focusing a field itself triggers a re-render (currentFocusedElement
 * changes), the cell lost focus immediately on click — i.e. it looked
 * completely uneditable. Keeping KVCell stable at module scope fixes this;
 * only props update on re-render, the DOM node itself is preserved.
 */
interface KVCellProps {
  label: string;
  value: string;
  bold?: boolean;
  onFocusField: (el: HTMLElement) => void;
  onChangeField: (value: string) => void;
  onInputField: () => void;
}

const KVCell: React.FC<KVCellProps> = React.memo(({ label, value, bold, onFocusField, onChangeField, onInputField }) => (
  <td className="vr-kv">
    <span className="vr-kv-label">{label}</span>
    <span className="vr-kv-colon">:</span>
    <span
      className={`vr-kv-value ${bold ? 'vr-bold' : ''}`}
      contentEditable
      suppressContentEditableWarning
      onFocus={(e) => onFocusField(e.target as HTMLElement)}
      onBlur={(e) => onChangeField(e.target.textContent || '')}
      onInput={onInputField}
    >
      {value}
    </span>
  </td>
));
KVCell.displayName = 'KVCell';

const InspectionValuationPage: React.FC<InspectionValuationPageProps> = React.memo(React.forwardRef<InspectionValuationPageRef, InspectionValuationPageProps>((
  {
    fieldData = {},
    onFocus,
    onFieldChange,
    onFormatUpdate,
    surveyId,
    signatureBase64
  },
  ref
) => {
  const { refNo } = useParams<{ refNo: string }>();
  const decodedRefNo = refNo ? decodeURIComponent(refNo) : '';

  const [letterheadHtml, setLetterheadHtml] = React.useState('');
const [showValuation, setShowValuation] = React.useState(true);
  const cattleIntimationDetails = useSelector((state: RootState) => state.miscIntimation.cattleIntimationDetails);
  const companyRegistration = useSelector((state: RootState) => state.companyRegistration);

  const mergedFieldData: ValuationFieldData = React.useMemo(() => {
    // IMPORTANT: don't let an empty string from the parent's fieldData wipe
    // out a perfectly good default. The parent's fieldData object (backed by
    // SurveyFieldData / the inspection-details API fetch) sets many of these
    // same keys to '' when it has no real data for them. A plain object
    // spread ({...defaultValuationFieldData, ...fieldData}) treats '' as a
    // valid override and blanks the field — which is why unedited fields
    // were saving empty instead of keeping their sensible default text.
    // Only override a default when the incoming value is actually non-empty.
    const merged: ValuationFieldData = { ...defaultValuationFieldData };
    Object.keys(fieldData).forEach((key) => {
      const incoming = (fieldData as Record<string, string>)[key];
      if (incoming !== undefined && incoming !== null && incoming !== '') {
        (merged as Record<string, string>)[key] = incoming;
      }
    });
    return merged;
  }, [fieldData]);

  // ---- PDF export: captures BOTH pages back to back -----------------------
  React.useImperativeHandle(ref, () => ({
    generatePdfBase64: async () => {
      const container = document.querySelector('[data-tab="about-claim"]');
      if (!container) {
        throw new Error("Valuation Report container not found");
      }

      const wrapper = document.createElement("div");
      wrapper.style.position = "fixed";
      wrapper.style.top = "-10000px";
      wrapper.style.left = "-10000px";
      wrapper.style.width = "210mm";
      wrapper.style.backgroundColor = "#ffffff";
      wrapper.style.boxSizing = "border-box";

      const clone = container.cloneNode(true) as HTMLElement;
      clone.style.position = "static";
      clone.style.width = "210mm";
      clone.style.backgroundColor = "transparent";

      wrapper.appendChild(clone);
      document.body.appendChild(wrapper);

      try {
        // NOTE: this exports a single tall capture. If your generatePdfFromElement
        // helper supports multi-page splitting, pass pageHeight: '297mm' so it
        // slices the two .valuation-page blocks onto separate PDF pages.
        const result = await generatePdfFromElement({
          element: wrapper,
          scale: 2,
          quality: 0.95,
          margins: { top: 0, right: 0, bottom: 0, left: 0 },
          orientation: 'p',
          format: 'a4',
          enableLogging: true,
          logPrefix: '[InspectionValuationPage]',
          fitToWidth: true
        });

        return result.base64;
      } finally {
        document.body.removeChild(wrapper);
      }
    },
    getMergedFieldData: () => mergedFieldData, 
  }));

  // ---- Letterhead / QR generation (unchanged logic) ------------------------
  React.useEffect(() => {
    const generateDynamicLetterhead = async () => {
      try {
        const sanitizeName = (value: string | null) =>
          value
            ? value.replace(/\bSurveyors\s*(?:&|and)\s*Loss\s*Assessors\b/gi, '').trim()
            : null;

        const letterheadData: LetterheadDynamicData = {
          name:
            sanitizeName(companyRegistration.fullName) ||
            sanitizeName(localStorage.getItem('fullName')) ||
            'NA',
          title: 'Surveyors & Loss Assessors',
          serviceType:
            (companyRegistration.service && companyRegistration.service.length > 0)
              ? companyRegistration.service.map(s => s.toUpperCase()).join(' | ')
              : (localStorage.getItem('service') || 'MOTOR | MARINE CARGO | FIRE | ENGG | MISC'),
          licenseNumber: companyRegistration.licenseNumber || 'NA',
          licenseValidity: formatLicenseValidity(companyRegistration.licenseValidity) || 'NA',
          registeredOffice: buildOfficeAddress(companyRegistration, '[InspectionValuationPage]') || 'NA',
          mobile: [
  companyRegistration.phoneNo
    ? `+91${companyRegistration.phoneNo}`
    : localStorage.getItem('phoneNo')
      ? `+91${localStorage.getItem('phoneNo')}`
      : null,

  companyRegistration.otherPhoneNo
    ? `+91${companyRegistration.otherPhoneNo}`
    : null
]
  .filter(Boolean)
  .join(' / '),
          email:
            companyRegistration.emailId ||
            localStorage.getItem('emailId') ||
            localStorage.getItem('userName') ||
            'NA',
          website: ' ',
        };

        const isProduction = window.location.hostname.includes('surveymaster');
        const baseUrl = window.location.origin;

        const assetNumber = cattleIntimationDetails?.assetDetail || '';
        const companyGenId = localStorage.getItem('companyGenId') || '';
        const referenceNo = decodedRefNo || surveyId || cattleIntimationDetails?.metaData?.referenceNo || cattleIntimationDetails?.referenceNo || '';
        const urlParams = new URLSearchParams(window.location.search);
        const insuranceGenId = urlParams.get('cattleIntimationGenId') || urlParams.get('insuranceGenId') || cattleIntimationDetails?.metaData?.cattleIntimationGenId?.toString() || '';

        const qrCodeUrl = `${baseUrl}/misc/photowizardView?assetNumber=${encodeURIComponent(assetNumber)}&companyGenId=${encodeURIComponent(companyGenId)}&referenceNo=${encodeURIComponent(referenceNo)}&insuranceGenId=${encodeURIComponent(insuranceGenId)}`;

        const qrCodeDataUrl = await QRCode.toDataURL(qrCodeUrl, {
          width: 90,
          margin: 1,
          color: { dark: '#000000', light: '#FFFFFF' }
        });

        let updatedHtml = letterheadJsonData.data.letterheadHtml;

        const qrPlaceholderRegex = /<span[^>]*>QR Code<br \/>\(130x130px\)<\/span>/i;
        const qrImageTag = `<img src="${qrCodeDataUrl}" alt="QR Code" style="width: 90px; height: 90px; display: block;" />`;
        updatedHtml = updatedHtml.replace(qrPlaceholderRegex, qrImageTag);
        if (!updatedHtml.includes('data:image/png;base64')) {
          updatedHtml = updatedHtml.replace(/QR Code<br \/>\(130x130px\)/i, qrImageTag);
        }

        const logoBase64 = companyRegistration.logoBase64;
        if (logoBase64) {
          const logoPlaceholderRegex = /<span[^>]*>Company Logo<br \/>\(130x130px\)<\/span>/i;
          const logoImageTag = `
    <img
      src="data:image/png;base64,${logoBase64}"
      alt="Company Logo"
      style="width: 130px; height: 130px; display: block; object-fit: contain; border-radius: 4px; margin-left: 5px;"
    />
  `;
          const beforeLogoReplace = updatedHtml.includes('Company Logo');
          updatedHtml = updatedHtml.replace(logoPlaceholderRegex, logoImageTag);
          if (beforeLogoReplace && updatedHtml.includes('Company Logo<br />')) {
            updatedHtml = updatedHtml.replace(/Company Logo<br \/>\(130x130px\)/i, logoImageTag);
          }
        }

        updatedHtml = updatedHtml.replace('COMPANY_NAME', letterheadData.name);
        updatedHtml = updatedHtml.replace(/Surveyor & Loss Assessor/g, letterheadData.title);
        updatedHtml = updatedHtml.replace(/MISCELLANEOUS/g, letterheadData.serviceType.toUpperCase());
        updatedHtml = updatedHtml.replace('432432 Validity: December 9, 2025', `${letterheadData.licenseNumber} Validity: ${letterheadData.licenseValidity}`);
        updatedHtml = updatedHtml.replace('Reg. Off: 126, Gate 10, Pocket 1, Jasola Vohar', 'Reg. Off: ' + letterheadData.registeredOffice);
        updatedHtml = updatedHtml.replace('Mob: +918448601233', 'Mob: ' + letterheadData.mobile);
        updatedHtml = updatedHtml.replace('Email: atazir2018@gmail.com', 'Email: ' + letterheadData.email);
        if (letterheadData.website) {
          updatedHtml = updatedHtml.replace('www.yourwebsite.com', letterheadData.website);
        }

        setLetterheadHtml(updatedHtml);
      } catch (error) {
        console.error('[InspectionValuationPage] Error generating dynamic letterhead:', error);
        setLetterheadHtml(letterheadJsonData.data.letterheadHtml);
      }
    };

    generateDynamicLetterhead();
  }, [companyRegistration]);

  const editableProps = (id: keyof ValuationFieldData) => ({
    contentEditable: true,
    suppressContentEditableWarning: true,
    onFocus: (e: React.FocusEvent<HTMLElement>) => onFocus(e.target as HTMLElement),
    onBlur: (e: React.FocusEvent<HTMLElement>) => onFieldChange(id as string, e.target.textContent || ''),
    onInput: onFormatUpdate,
  });

  const f = mergedFieldData;
  

  // Small helper to wire a field id up to the stable KVCell component below.
  const kv = (id: keyof ValuationFieldData) => ({
    value: f[id],
    onFocusField: onFocus,
    onChangeField: (val: string) => onFieldChange(id as string, val),
    onInputField: onFormatUpdate,
  });

  // ---- Dynamic "extra" notes (added via the + Add Note button) ------------
  const extraNotes: string[] = React.useMemo(() => {
    try {
      const parsed = JSON.parse(f['notes-extra'] || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [f['notes-extra']]);

  const updateExtraNote = (index: number, value: string) => {
    const updated = [...extraNotes];
    updated[index] = value;
    onFieldChange('notes-extra', JSON.stringify(updated));
  };

  const addExtraNote = () => {
    const updated = [...extraNotes, ''];
    onFieldChange('notes-extra', JSON.stringify(updated));
  };

  const removeExtraNote = (index: number) => {
    const updated = extraNotes.filter((_, i) => i !== index);
    onFieldChange('notes-extra', JSON.stringify(updated));
  };
const handleValuationAmount = (value: string) => {
  const amount = parseInt(value.replace(/[^\d]/g, ""), 10);

  if (!isNaN(amount)) {
    onFieldChange(
      "valuation-amount-words",
      `${toWords(amount)} Only`
    );
  } else {
    onFieldChange("valuation-amount-words", "");
  }
};
  return (
    <div className="w-full h-full" data-tab="about-claim">
      <style dangerouslySetInnerHTML={{
        __html: `
          @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&family=Roboto+Condensed:wght@300;400;700&display=swap');

          .valuation-doc { font-family: 'Roboto Condensed', sans-serif; color: #111; max-width: 100%; }
          .valuation-page {
            width: 210mm;
            max-width: 210mm;
            height: 297mm;
            background: #fff;
            position: relative;
            overflow: hidden;
            box-sizing: border-box;
            padding: 4mm 11mm 3mm 11mm;
            margin: 0 auto 5mm auto;
            box-shadow: 0 0 4px rgba(0,0,0,0.15);
            
          }
          .valuation-page * { box-sizing: border-box; min-width: 0; }
          .valuation-page table { table-layout: fixed; width: 100%; }
          .valuation-page td, .valuation-page span, .valuation-page div {
            overflow-wrap: break-word; word-break: break-word;
          }
          .valuation-page:last-child { margin-bottom: 0; }
          .vr-letterhead { width: 100%; margin-bottom: 0.5mm; flex-shrink: 0; }
          .vr-title {
            font-family: 'Roboto', sans-serif;
            font-size: 14pt; font-weight: 700; text-align: center;
            text-decoration: underline; color: #0e0157;  margin:0.5mm 0 1.5mm 0;
          }
          .vr-section-red {
            font-weight: 700; font-size: 10.5pt; color: #5C0A0A;   margin: 1mm 0 0.5mm 0; 
          }
          .vr-para { font-size: 10pt; line-height: 1.2;margin: 0.5mm 0 1mm 0;  text-align: justify; }
          .vr-small { font-size: 10pt; line-height: 1.2; }
          .vr-bold { font-weight: 700; }

          .vr-bullets { margin-bottom: 1mm; }
          .vr-bullet-row { display: flex; font-size: 10pt; line-height: 1.25; }
          .vr-bullet-arrow { width: 5mm; flex-shrink: 0; color: #1a56db; font-weight: 700; }
          .vr-bullet-label { width: 40mm; flex-shrink: 0; color: #1a56db; font-weight: 600; }
          
.vr-bullet-value {
  flex: 1;
  border: 1px solid #cfd8e3;
  padding: 0.8mm 3mm !important;
  min-height: 4.2mm;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  line-height: 1.25;
}

          .vr-bullet-value.hl { background: #fdf3cf; }
          .vr-bullet-sub { font-size: 9.5pt; color: #888; padding-left: 40mm; margin-top: -0.5mm; }

          .vr-table { width: 100%; border-collapse: collapse; font-size: 10pt; margin-bottom: 0.5mm; }


/* Compact tables on Page 1 to fit within A4 */
.valuation-page:first-child .vr-page1-table {
  margin-bottom: 0.3mm !important;
}

.valuation-page:first-child .vr-page1-table td,
.valuation-page:first-child .vr-page1-table th {
  padding: 0.8mm 1.5mm !important;
  line-height: 1.2 !important;
  vertical-align: middle;
}

/* General Details */
.valuation-page:first-child .vr-page1-table .vr-kv {
  padding: 0.5mm 1.5mm !important;
}

/* Page 1 - Add proper spacing before section headings */
.valuation-page:first-child .vr-section-red {
  margin: 2.5mm 0 1mm 0 !important;
  padding-top: 0.5mm !important;
  padding-bottom: 0.5mm !important;
}

/* Reduce spacing around letterhead */
.valuation-page:first-child .vr-letterhead {
  margin-bottom: 0;
}

          .vr-table td, .vr-table th { border: 1px solid #9aa7b5; padding: 0.8mm 1mm; vertical-align: top; }
          .vr-table-head td { font-weight: 700; background: #eef3fa; }

          .vr-kv { width: 16%; }
          .vr-kv-label { font-weight: 600; color: #1f2937; }
          .vr-kv-colon { margin: 0 1mm; }
          .vr-kv-value { outline-offset: 1px; }
          .vr-kv-value[contenteditable]:focus,
          .vr-bullet-value[contenteditable]:focus,
          span[contenteditable]:focus { outline: 1.5px solid #3b82f6; background: #eff6ff; }

          .vr-note { font-size: 9pt; font-style: italic; color: #444; margin: -0.5mm 0 2.5mm 0; }

          .vr-box { border: 1px solid #7fb3e0; border-radius: 2px; margin-bottom: 2.5mm; }
          .vr-box-row { padding: 1.3mm 2mm; font-size: 10.5pt; }
          .vr-box-row + .vr-box-row { border-top: 1px solid #7fb3e0; }
          .vr-box-title { font-weight: 700; }
          .vr-box-text { font-style: italic; color: #5C0A0A; }

          .vr-valuation-table { width: 100%; border-collapse: collapse; border: 1px solid #7fb3e0; margin-bottom: 2.5mm; }
          .vr-valuation-table td { border-right: 1px solid #7fb3e0; padding: 1.6mm 2mm; font-size: 11pt; }
          .vr-valuation-table td:last-child { border-right: none; }
          .vr-valuation-label { font-weight: 700; width: 20%; }
          .vr-valuation-figure { font-weight: 700; width: 25%; }
          .vr-valuation-words { font-weight: 700; text-decoration: underline; color: #8B0000; }

          .vr-notes-list { border: 1px solid #9aa7b5; margin-bottom: 1.5mm; font-size: 11pt; }
          .vr-notes-row { display: flex; align-items: flex-start; padding: 0.8mm 1.6mm; }
          .vr-notes-row + .vr-notes-row { border-top: 1px solid #d5dce4; }
          .vr-notes-mark {
            width: 5mm; flex-shrink: 0; font-weight: 700; color: #5C0A0A;
             text-align: center; height: 4mm; line-height: 4mm; margin-right: 2mm;
          }
          .vr-notes-remove {
            border: none; background: transparent; color: #5C0A0A; cursor: pointer;
            font-size: 11pt; font-weight: 700; margin-left: 2mm; line-height: 1; padding: 0 1mm; flex-shrink: 0;
          }
          .vr-notes-add {
            display: inline-block; margin: 1.5mm 0 2.5mm 0; padding: 1mm 3mm; font-size: 9pt; font-weight: 600;
            border: 1px dashed #1a56db; color: #1a56db; background: #f0f6ff; border-radius: 3px; cursor: pointer;
          }
          .vr-notes-add:hover { background: #e0edff; }

          .vr-footer { margin-top: 5px;
    page-break-inside: avoid;}
          .vr-closing { font-size: 10.5pt; }
          .vr-closing .l1 { font-weight: 700; }
          .vr-closing .l2 { font-style: italic; color: #555; margin-bottom: 2mm; }
          .vr-sign-block { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 2mm; }
          .vr-sign-left { font-size: 10pt; line-height: 1.5; }
          .vr-sign-img { height: 22mm; object-fit: contain; }
          .vr-sign-placeholder {
            width: 30mm; height: 20mm; border: 1px dashed #999; display: flex;
            align-items: center; justify-content: center; font-size: 8.5pt; color: #999; text-align: center;
          }
            .valuation-blur {
  filter: blur(6px);
  user-select: none;
  pointer-events: none;
}

/* ==========================================
   PAGE 2 - PROPER INTERNAL PADDING
   ========================================== */

/* Outer page spacing */
.valuation-doc > .valuation-page:nth-child(2) {
  padding: 7mm 13mm 6mm 13mm !important;
}

/* Section headings */
.valuation-doc > .valuation-page:nth-child(2) .vr-section-red {
  padding: 1.5mm 1mm !important;
  margin: 1mm 0 !important;
}

/* Accidental comments table */
.valuation-doc > .valuation-page:nth-child(2) .vr-table {
  margin-bottom: 2mm !important;
}

.valuation-doc > .valuation-page:nth-child(2) .vr-table td {
  padding: 1.5mm 2mm !important;
  line-height: 1.35 !important;
  vertical-align: middle !important;
}

/* Notes section */
.valuation-doc > .valuation-page:nth-child(2) .vr-notes-list {
  margin-bottom: 2mm !important;
}

.valuation-doc > .valuation-page:nth-child(2) .vr-notes-row {
  padding: 1.5mm 2mm !important;
  line-height: 1.35 !important;
  gap: 1mm;
}

/* Comment and IDV boxes */
.valuation-doc > .valuation-page:nth-child(2) .vr-box {
  margin: 2mm 0 !important;
}

.valuation-doc > .valuation-page:nth-child(2) .vr-box-row {
  padding: 2mm 3mm !important;
  line-height: 1.4 !important;
}

/* Recommendation */
.valuation-doc > .valuation-page:nth-child(2) .vr-small {
  padding: 1mm 1.5mm !important;
  line-height: 1.4 !important;
}

/* Valuation table */
.valuation-doc > .valuation-page:nth-child(2) .vr-valuation-table td {
  padding: 2.5mm 3mm !important;
  line-height: 1.4 !important;
}

/* Footer and signature */
.valuation-doc > .valuation-page:nth-child(2) .vr-footer {
  margin-top: 3mm !important;
  padding: 1mm 1.5mm !important;
}

.valuation-doc > .valuation-page:nth-child(2) .vr-sign-block {
  margin-top: 3mm !important;
}


          @media print {
            @page { size: A4; margin: 0; }
            html, body { margin: 0 !important; padding: 0 !important; background: white !important; }
            .valuation-page {
              box-shadow: none !important; margin: 0 !important;
              page-break-after: always; page-break-inside: avoid;
            }
            .valuation-page:last-child { page-break-after: auto; }
            .vr-notes-add, .vr-notes-remove { display: none !important; }
            * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          }
        `
      }} />

      <div className="valuation-doc">
        {/* ============================= PAGE 1 ============================= */}
        <div className="valuation-page">
           <div className="vr-content">
          <div className="vr-letterhead" dangerouslySetInnerHTML={{ __html: letterheadHtml }} />
{/* Reference No. & Date — locked, not editable (set automatically from inspection data) */}
<div
  style={{
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "11pt",
    fontWeight: "bold",
    marginBottom: "8px"
  }}
>
  <div>
    Ref. No.:
    <span> {f["ref-no"]}</span>
  </div>

  <div>
    Dated:
     <span {...editableProps("dated")}>
    {f["dated"]}
  </span>
  </div>
</div>
          {/* Report title — locked, not editable */}
          <div className="vr-title">{f['report-title']}</div>

          <div className="vr-small" style={{ marginBottom: '2mm' }}>
            <div>To,</div>
            <div
  className="vr-bold"
  {...editableProps(
    f['assignmentSource'] === 'Own'
      ? 'owner-name'
      : 'to-bank-name'
  )}
>
  {f['assignmentSource'] === 'Own'
    ? f['owner-name']
    : f['to-bank-name']}
</div>
            <div
  className="vr-bold"
  style={{ color: '#1a56db' }}
  {...editableProps(
    f['assignmentSource'] === 'Own'
      ? 'owner-address'
      : 'assigningBankAddress'
  )}
>
  {f['assignmentSource'] === 'Own'
    ? f['owner-address']
    : f['assigningBankAddress']}
</div>
          </div>

          <div className="vr-small" style={{ fontSize: '10.5pt', lineHeight: 1.3, marginBottom: '1mm' }}>
            <span className="vr-bold">Sub: </span>
            <span {...editableProps('subject-line')}>{f['subject-line']}</span>
          </div>
          <div className="vr-small">
            <span className="vr-bold" style={{ fontSize: '10.5pt', lineHeight: 1.3 ,textDecoration: 'underline' }}>Inspected at: </span>
            <span style={{ textDecoration: 'underline', color: '#1a56db' }} {...editableProps('inspected-at')}>{f['inspected-at']}</span>
          </div>
          <div className="vr-small" style={{ fontSize: '10.5pt', lineHeight: 1.3,marginBottom: '2mm' }}>
            <span className="vr-bold" style={{ textDecoration: 'underline' }}>Date of Inspection (DOI): </span>
            <span {...editableProps('date-of-inspection')}>{f['date-of-inspection']}</span>
          </div>

          <div className="vr-para" style={{ fontSize: '10.5pt', lineHeight: 1.3,}} {...editableProps('intro-paragraph')}>{f['intro-paragraph']}</div>

          <div className="vr-bullets">
            <div className="vr-bullet-row">
              <div className="vr-bullet-arrow">➢</div>
              <div className="vr-bullet-label">Vehicle Reg. No.</div>
              <div className="vr-bullet-value vr-bold" {...editableProps('vehicle-reg-no')}>{f['vehicle-reg-no']}</div>
              <div style={{ width: '10mm', textAlign: 'center', fontWeight: 700, fontSize: '9pt', padding: '0.5mm' }}>DOR</div>
              <div className="vr-bullet-value vr-bold" style={{ flex: '0 0 25mm' }} {...editableProps('dor')}>{f['dor']}</div>
            </div>
            <div className="vr-bullet-row">
              <div className="vr-bullet-arrow">➢</div>
              <div className="vr-bullet-label">Owner as per RC</div>
              <div className="vr-bullet-value hl vr-bold" {...editableProps('owner-name')}>{f['owner-name']}</div>
            </div>
            <div className="vr-bullet-row">
              <div className="vr-bullet-arrow">➢</div>
              <div className="vr-bullet-label">Owner Address as per RC</div>
              <div className="vr-bullet-value hl vr-bold" {...editableProps('owner-address')}>{f['owner-address']}</div>
            </div>
            
            <div className="vr-bullet-row" style={{ marginTop: '1mm' }}>
              <div className="vr-bullet-arrow">➢</div>
              <div className="vr-bullet-label">Make &amp; Variant</div>
              <div className="vr-bullet-value vr-bold" {...editableProps('make-variant')}>{f['make-variant']}</div>
            </div>
            <div className="vr-bullet-row">
              <div className="vr-bullet-arrow">➢</div>
              <div className="vr-bullet-label">HPA/Finance?</div>
              <div className="vr-bullet-value hl vr-bold" {...editableProps('hpa-finance')}>{f['hpa-finance']}</div>
            </div>
          </div>

          <div className="vr-small" style={{ marginBottom: '1mm' }}>
            <span className="vr-bold" style={{ color: '#1a56db' }}>Verification: </span>
            <span {...editableProps('verification-note')}>{f['verification-note']}</span>
          </div>

          <table className="vr-table vr-page1-table">
            <tbody>
              <tr>
                <td style={{ width: '4%' }} className="vr-bold">A.</td>
                <td style={{ width: '21%' }} className="vr-bold">Status</td>
                <td {...editableProps('status-value')}>{f['status-value']}</td>
              </tr>
              <tr>
                <td className="vr-bold">B.</td>
                <td className="vr-bold">Fitness Valid up-to?</td>
                <td {...editableProps('fitness-valid-upto')}>{f['fitness-valid-upto']}</td>
              </tr>
              <tr>
                <td className="vr-bold">C.</td>
                <td className="vr-bold">Any Endorsement?</td>
                <td {...editableProps('endorsement')}>{f['endorsement']}</td>
              </tr>
              <tr>
                <td colSpan={3}>
                  <span className="vr-bold">Comment: </span>
                  <span {...editableProps('verification-comment')}>{f['verification-comment']}</span>
                </td>
              </tr>
            </tbody>
          </table>

          <div className="vr-section-red">
            GENERAL DETAILS AS PER RC: Owner: <span {...editableProps('general-details-owner')}>{f['general-details-owner']}</span>
          </div>
          <table className="vr-table vr-page1-table">
            <tbody>
              <tr><KVCell label="Reg. No." bold {...kv('gd-reg-no')} /><KVCell label="Model." {...kv('gd-model')} /></tr>
              <tr><KVCell label="DOR" {...kv('gd-dor')} /><KVCell label="Color" bold {...kv('gd-color')} /></tr>
              <tr><KVCell label="Variant/make" bold {...kv('gd-variant')} /><KVCell label="Use of Veh." {...kv('gd-use-of-veh')} /></tr>
              <tr><KVCell label="Chassis no." bold {...kv('gd-chassis-no')} /><KVCell label="Seating (C)" {...kv('gd-seating')} /></tr>
              <tr><KVCell label="Motor No." bold {...kv('gd-motor-no')} /><KVCell label="Unladen Wt." {...kv('gd-unladen-wt')} /></tr>
              <tr><KVCell label="Power/CC" bold {...kv('gd-power-cc')} /><KVCell label="Laden Wt." {...kv('gd-laden-wt')} /></tr>
              <tr><KVCell label="Fuel" bold {...kv('gd-fuel')} /><KVCell label="Odometer" {...kv('gd-odometer')} /></tr>
              
<tr>
  <td colSpan={2} style={{ fontStyle: 'italic', color: '#5C0A0A', fontSize: '9pt' }}>
    ** <span {...editableProps('gd-note')}>{f['gd-note']}</span>
  </td>
</tr>
            </tbody>
          </table>
          

          <div className="vr-section-red">INSURANCE CHECK:</div>
          <table className="vr-table vr-page1-table">
            <tbody>
              <tr><KVCell label="Insurance Co." bold {...kv('ins-company')} /><KVCell label="IDV" bold {...kv('ins-idv')} /></tr>
              <tr><KVCell label="Policy No." bold {...kv('ins-policy-no')} /><KVCell label="NCB %" {...kv('ins-ncb')} /></tr>
              <tr><KVCell label="Type of Policy" bold {...kv('ins-type-of-policy')} /><KVCell label="Claim made" {...kv('ins-claim-made')} /></tr>
              <tr><KVCell label="Start Date" {...kv('ins-start-date')} /><KVCell label="Premium" {...kv('ins-premium')} /></tr>
              <tr><KVCell label="End Date" {...kv('ins-end-date')} /><KVCell label="Add-On Covers" bold {...kv('ins-addon-covers')} /></tr>
             {/*  <tr><td></td></tr> */}
              <tr>
  <td colSpan={2} style={{ fontStyle: 'italic', color: '#5C0A0A', fontSize: '9pt' }}>
    ** <span {...editableProps('ins-note')}>{f['ins-note']}</span>
  </td>
</tr>
            </tbody>
          </table>
           </div>
        </div>

        {/* ============================= PAGE 2 ============================= */}
        <div className="valuation-page">
          <div className="vr-section-red">1. ACCIDENTAL, ALTERATION NON-ACCIDENTAL COMMENT:</div>
          <table className="vr-table">
            <tbody>
              <tr>
                <td style={{ width: '22%' }}>Bodyshell</td>
                <td style={{ width: '4%', textAlign: 'center' }}>:</td>
                <td {...editableProps('acc-bodyshell')}>{f['acc-bodyshell']}</td>
              </tr>
              <tr>
                <td>Cabin and Body</td><td style={{ textAlign: 'center' }}>:</td>
                <td {...editableProps('acc-cabin-body')}>{f['acc-cabin-body']}</td>
              </tr>
              <tr>
                <td>Mechanical</td><td style={{ textAlign: 'center' }}>:</td>
                <td {...editableProps('acc-mechanical')}>{f['acc-mechanical']}</td>
              </tr>
              <tr>
                <td>Elec. Installation</td><td style={{ textAlign: 'center' }}>:</td>
                <td {...editableProps('acc-elec-installation')}>{f['acc-elec-installation']}</td>
              </tr>
              <tr>
                <td>Miscellaneous</td><td style={{ textAlign: 'center' }}>:</td>
                <td {...editableProps('acc-miscellaneous')}>{f['acc-miscellaneous']}</td>
              </tr>
              <tr>
                <td colSpan={3} style={{ fontStyle: 'italic', color: '#5C0A0A' }}>
                  ** <span {...editableProps('acc-note')}>{f['acc-note']}</span>
                </td>
              </tr>
            </tbody>
          </table>

          <div className="vr-section-red">2. NOTES:</div>
          <div className="vr-notes-list">
            <div className="vr-notes-row"><div className="vr-notes-mark">a.</div><div {...editableProps('note-a')}>{f['note-a']}</div></div>
            <div className="vr-notes-row"><div className="vr-notes-mark">b.</div><div {...editableProps('note-b')}>{f['note-b']}</div></div>
            <div className="vr-notes-row"><div className="vr-notes-mark">c.</div><div {...editableProps('note-c')}>{f['note-c']}</div></div>
            <div className="vr-notes-row"><div className="vr-notes-mark">d.</div><div {...editableProps('note-d')}>{f['note-d']}</div></div>
            <div className="vr-notes-row"><div className="vr-notes-mark">e.</div><div {...editableProps('note-e')}>{f['note-e']}</div></div>
            {extraNotes.map((note, idx) => (
              <div className="vr-notes-row" key={`extra-note-${idx}`}>
                <div className="vr-notes-mark">{String.fromCharCode(102 + idx)}.</div>
                <div
                  contentEditable
                  suppressContentEditableWarning
                  onFocus={(e) => onFocus(e.target as HTMLElement)}
                  onBlur={(e) => updateExtraNote(idx, e.target.textContent || '')}
                  onInput={onFormatUpdate}
                  style={{ flex: 1 }}
                >
                  {note}
                </div>
                <button
                  type="button"
                  className="vr-notes-remove"
                  onClick={() => removeExtraNote(idx)}
                  aria-label="Remove note"
                  title="Remove this note"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <button type="button" className="vr-notes-add" onClick={addExtraNote}>
            + Add Note
          </button>

          <div className="vr-box">
            <div className="vr-box-row">
              <span className="vr-box-title">Comment on Accident etc: </span>
              <span className="vr-box-text" {...editableProps('comment-accident')}>{f['comment-accident']}</span>
            </div>
            <div className="vr-box-row">
              <span className="vr-box-title" style={{ textDecoration: 'underline' }}>IDV value: </span>
              <span className="vr-box-text" {...editableProps('idv-value')}>{f['idv-value']}</span>
            </div>
          </div>

          <div className="vr-small" style={{ marginBottom: '2.5mm' }}>
            <span className="vr-bold">Recommendation: </span>
            <span {...editableProps('recommendation')}>{f['recommendation']}</span>
          </div>
<div
  style={{
    display: "flex",
    justifyContent: "flex-end",
    marginBottom: "4px"
  }}
>
  <button
  type="button"
  onClick={() => setShowValuation(!showValuation)}
  style={{
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: "18px"
  }}
  title={showValuation ? "Hide Valuation" : "Show Valuation"}
>
  {showValuation ? "✕" : "✓"}
</button>
</div>
          <table className="vr-valuation-table">
            <tbody>
              <tr>
                <td className="vr-valuation-label">VALUATION</td>
                <td
   className={`vr-valuation-figure ${!showValuation ? "valuation-blur" : ""}`}
   contentEditable={showValuation}
  suppressContentEditableWarning
  onFocus={(e) => onFocus(e.target as HTMLElement)}
  onBlur={(e) => handleValuationAmount(e.target.textContent || "")}
  onInput={(e) => {
  onFormatUpdate();

  const value = e.currentTarget.textContent || "";

  handleValuationAmount(value);
}}
>
  {f['valuation-amount-figure']}
</td>
                <td  className={`vr-valuation-words ${!showValuation ? "valuation-blur" : ""}`}>
  {f['valuation-amount-words']}
</td>
              </tr>
            </tbody>
          </table>

          <div className="vr-footer">
            <div className="vr-closing">
              <div className="l1" {...editableProps('closing-line-1')}>{f['closing-line-1']}</div>
              <div className="l2" {...editableProps('closing-line-2')}>{f['closing-line-2']}</div>
            </div>
            <div className="vr-sign-block">
              <div className="vr-sign-left">
                <div>With Regards</div>
                <div className="vr-bold" {...editableProps('regards-name')}>{f['regards-name']}</div>
                <div>
                  For <span className="vr-bold" {...editableProps('firm-name')}>{f['firm-name']}</span>{' '}
                  <span {...editableProps('firm-type')}>{f['firm-type']}</span>
                </div>
                <div style={{ marginTop: '1mm' }}>
                  <span className="vr-bold">Encls.: </span>
                  <span style={{ color: '#1a56db' }} {...editableProps('enclosures')}>{f['enclosures']}</span>
                </div>
              </div>
              <div style={{ width: '35%', textAlign: 'center' }}>
  <div
    style={{
      border: '1px solid #cccccc',
      height: '100px',
      marginBottom: '5px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}
  >
    {signatureBase64 ? (
      <img
        src={signatureBase64}
        alt="Digital Signature"
        style={{
          maxHeight: '100%',
          maxWidth: '100%',
          objectFit: 'contain'
        }}
      />
    ) : (
      '[Digital Signature]'
    )}
  </div>

  <div style={{ fontWeight: 'bold' }}>
    (Signature)
  </div>
</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}));

InspectionValuationPage.displayName = 'InspectionValuationPage';

export default InspectionValuationPage;