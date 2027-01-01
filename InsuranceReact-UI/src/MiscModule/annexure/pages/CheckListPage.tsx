/**
 * Check-List Page Component
 * 
 * Enhanced cattle claim checklist with A4 perfect sizing
 * All text in brackets is italic, no scrollbars, optimized layout
 */

import React, { useState, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AnnexureFieldData } from '../data/annexure-data';
import { generatePdfFromElement } from '../../helperFunction/pdfGenerator';
import { letterheadJsonData } from '../../../MISC_DUMMY_DATA/letterheadJsonDummy';
import QRCode from 'qrcode';
import { RootState } from '../../store/store';
import { formatLicenseValidity } from '../../helperFunction/dateFormatters';
import { buildOfficeAddress } from '../../helperFunction/companyHelpers';

/**
 * Interface for letterhead dynamic data
 * This data will be used to replace placeholders in the letterhead HTML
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

interface CheckListPageProps {
  fieldData: AnnexureFieldData;
  currentFocusedElement: HTMLElement | null;
  onFocus: (element: HTMLElement) => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFormatUpdate: () => void;
  readOnly?: boolean; // ADD THIS
  moduleType?: "cattle" | "fire";
}

export interface CheckListPageRef {
  generatePdfBase64: () => Promise<string>;
  getCheckListData: () => {
    insuredName: string;
    address: string;
    contactNo: string;
    dateTimeOfLoss: string;
    investigator: string;
    officeUse: string;
    rows: ChecklistRow[];
  };
  loadCheckListData: (data: any) => void;
}

// Default checklist items
const defaultRows = [
  ["Claim Intimation", "दावा सूचना"],
  ["Policy", "पॉलिसी", "(Complete)", "(पूर्ण)"],
  ["Health-Certificate", "स्वास्थ्य प्रमाणपत्र"],
  ["Insured-Statement", "बीमित का ब्यान"],
  ["KYC", "KYC", "(PAN / AADHAAR)", "(PAN / आधार)"],
  ["NEFT", "NEFT", "(Bank A/c No. & IFSC)", "(बैंक खाता संख्या एवं IFSC)"],
  ["Bank-Letter", "बैंक पत्र", "(Loan Case)", "(ऋण मामले के लिए)"],
  ["Claim-Form", "दावे का फॉर्म"],
  ["Treatment History", "उपचार का इतिहास", "(Above 2 days)", "(2 दिनों से अधिक)"],
  ["Post-Mortem Report", "पोस्ट-मार्टेम रिपोर्ट"],
  ["Valuation-Report", "मूल्यांकन रिपोर्ट"],
  ["Panchnama", "पंचनामा", "(Aadhaar & Mob. No.)", "(आधार व मोबाइल नंबर)"],
  ["FIR", "FIR", "(if any)", "(यदि कोई हो)"],
  ["Discharge Voucher", "डिस्चार्ज वाउचर"],
  ["SC Certificate", "SC प्रमाणपत्र"],
  ["Tag No.", "टैग संख्या", "(Physical)", "(भौतिक)"],
  ["Photo / Video of Carcass", "मृत पशु की फोटो / वीडियो"],
  ["Relevant Evidence / Documents", "संबंधित प्रमाण / दस्तावेज़"]
];

const fireDefaultRows = [
  ["Claim Intimation", "दावा सूचना"],
  ["Policy Copy", "पॉलिसी प्रति", "(Complete)", "(पूर्ण)"],
  ["Claim Form", "दावा फॉर्म"],
  ["FIR / Fire Brigade Report", "एफआईआर / फायर ब्रिगेड रिपोर्ट", "(if any)", "(यदि कोई हो)"],
  ["Panchnama / Loss Assessment", "पंचनामा / हानि मूल्यांकन"],
  ["Survey Report / FSR", "सर्वे रिपोर्ट / एफएसआर"],
  ["Stock Register / Books of Accounts", "स्टॉक रजिस्टर / लेखा पुस्तकें"],
  ["Purchase Invoices / Bills", "खरीद चालान / बिल"],
  ["Balance Sheet / Profit & Loss", "बैलेंस शीट / लाभ-हानि खाता"],
  ["Property / Asset Valuation Report", "संपत्ति / परिसंपत्ति मूल्यांकन रिपोर्ट"],
  ["Photographs / Video of Loss", "हानि के फोटो / वीडियो"],
  ["Salvage Statement", "साल्वेज विवरण"],
  ["Repair / Reinstatement Estimate", "मरम्मत / पुनर्स्थापन अनुमान"],
  ["KYC", "KYC", "(PAN / AADHAAR)", "(PAN / आधार)"],
  ["NEFT", "NEFT", "(Bank A/c No. & IFSC)", "(बैंक खाता संख्या एवं IFSC)"],
  ["Discharge Voucher", "डिस्चार्ज वाउचर"],
  ["Subrogation / Recovery Documents", "सबरोगेशन / रिकवरी दस्तावेज", "(if any)", "(यदि कोई हो)"],
  ["Relevant Evidence / Documents", "संबंधित प्रमाण / दस्तावेज़"],
];

interface ChecklistRow {
  index: number;
  english: string;
  hindi: string;
  englishNote?: string;
  hindiNote?: string;
  state: 0 | 1 | 2; // 0: blank, 1: tick, 2: cross
}

const CheckListPage: React.FC<CheckListPageProps> = React.memo(React.forwardRef<CheckListPageRef, CheckListPageProps>((
  { onFieldChange, onFocus, currentFocusedElement, readOnly = false, moduleType = "cattle" },
  ref
) => {
  const isFire = moduleType === "fire";
  // ===== GET URL PARAMS =====
  const { refNo } = useParams<{ refNo: string }>();
  const decodedRefNo = refNo ? decodeURIComponent(refNo) : '';

  // ===== GET REDUX STATE DATA FIRST =====
  const companyRegistration = useSelector((state: RootState) => state.companyRegistration);
  const cattleIntimationDetails = useSelector((state: RootState) => state.miscIntimation.cattleIntimationDetails);
  const incidentFormData = useSelector((state: RootState) => state.incidentDetail.formData);

  console.log('[CheckListPage] Component rendering');
  console.log('[CheckListPage] Company Registration from Redux:', companyRegistration);
  console.log('[CheckListPage] Cattle Intimation Details from Redux:', cattleIntimationDetails);
  console.log('[CheckListPage] Incident Form Data from Redux:', incidentFormData);

  // ===== STATE MANAGEMENT - Initialize from Redux =====
  const [insuredName, setInsuredName] = useState(() => {
    const name = cattleIntimationDetails?.insuredName || '';
    console.log('[CheckListPage] Initial Insured Name from Redux:', name);
    return name;
  });

  const [address, setAddress] = useState(() => {
    const addr = cattleIntimationDetails?.insuredAddress || '';
    console.log('[CheckListPage] Initial Address from Redux:', addr);
    return addr;
  });

  const [contactNo, setContactNo] = useState(() => {
    const contact = cattleIntimationDetails?.insuredMobile || '';
    console.log('[CheckListPage] Initial Contact No from Redux:', contact);
    return contact;
  });

  const [dateTimeOfLoss, setDateTimeOfLoss] = useState(() => {
    const lossDate = incidentFormData?.lossRevealedDate || '';
    console.log('[CheckListPage] Initial Date & Time of Loss from Redux:', lossDate);
    return lossDate;
  });

  const [investigator, setInvestigator] = useState('');
  const [officeUse, setOfficeUse] = useState(
    isFire ? '' : '1. Claim verified by: John Smith',
  );

  // Letterhead HTML state
  const [letterheadHtml, setLetterheadHtml] = useState('');

  // Checklist rows state
  const [rows, setRows] = useState<ChecklistRow[]>(() => {
    return (isFire ? fireDefaultRows : defaultRows).map((row, index) => ({
      index: index + 1,
      english: row[0],
      hindi: row[1],
      englishNote: row[2],
      hindiNote: row[3],
      state: 0
    }));
  });

  // Update state when Redux data changes
  React.useEffect(() => {
    console.log('[CheckListPage] Redux data changed, updating form fields...');

    if (cattleIntimationDetails?.insuredName && !insuredName) {
      console.log('[CheckListPage] Setting Insured Name from Redux:', cattleIntimationDetails.insuredName);
      setInsuredName(cattleIntimationDetails.insuredName);
    }

    if (cattleIntimationDetails?.insuredAddress && !address) {
      console.log('[CheckListPage] Setting Address from Redux:', cattleIntimationDetails.insuredAddress);
      setAddress(cattleIntimationDetails.insuredAddress);
    }

    if (cattleIntimationDetails?.insuredMobile && !contactNo) {
      console.log('[CheckListPage] Setting Contact No from Redux:', cattleIntimationDetails.insuredMobile);
      setContactNo(cattleIntimationDetails.insuredMobile);
    }

    if (incidentFormData?.lossRevealedDate && !dateTimeOfLoss) {
      console.log('[CheckListPage] Setting Date & Time of Loss from Redux:', incidentFormData.lossRevealedDate);
      setDateTimeOfLoss(incidentFormData.lossRevealedDate);
    }
  }, [cattleIntimationDetails, incidentFormData, insuredName, address, contactNo, dateTimeOfLoss]);

  // Expose generatePdfBase64 method to parent via ref
  React.useImperativeHandle(ref, () => ({
    generatePdfBase64: async () => {
      console.log('[CheckListPage] === PDF GENERATION START ===');

      // Use the reusable PDF generator function
      const result = await generatePdfFromElement({
        element: '[data-tab=\"check-list\"]',
        scale: 2,
        quality: 0.95,
        margins: { top: 8, right: 8, bottom: 8, left: 8 },
        orientation: 'p',
        format: 'a4',
        enableLogging: true,
        logPrefix: '[CheckListPage]'
      });

      console.log('[CheckListPage] PDF generation completed');
      console.log('[CheckListPage] Result:', {
        fileSizeKB: result.fileSizeKB,
        fileSizeMB: result.fileSizeMB,
        pageCount: result.pageCount
      });
      console.log('[CheckListPage] === PDF GENERATION COMPLETE ===');

      return result.base64;
    },
    getCheckListData: () => {
      console.log('[CheckListPage] getCheckListData() called');
      console.log('[CheckListPage] Current state:', {
        insuredName,
        address,
        contactNo,
        dateTimeOfLoss,
        investigator,
        officeUse,
        rowsCount: rows.length
      });

      return {
        insuredName,
        address,
        contactNo,
        dateTimeOfLoss,
        investigator,
        officeUse,
        rows
      };
    },
    loadCheckListData: (data) => {
      console.log('[CheckListPage] loadCheckListData() called');
      console.log('[CheckListPage] Data to load:', data);

      setInsuredName(data.insuredName ?? '');
      setAddress(data.address ?? '');
      setContactNo(data.contactNo ?? '');
      setDateTimeOfLoss(data.dateTimeOfLoss ?? '');
      setInvestigator(data.investigator ?? '');
      setOfficeUse(data.officeUse ?? data.officeContent ?? '');

      if (Array.isArray(data.rows)) {
        setRows((prevRows) => {
          if (prevRows.length === data.rows.length) {
            return prevRows.map((row, i) => ({
              ...row,
              english: data.rows[i]?.english ?? row.english,
              hindi: data.rows[i]?.hindi ?? row.hindi,
              englishNote: data.rows[i]?.englishNote ?? row.englishNote,
              hindiNote: data.rows[i]?.hindiNote ?? row.hindiNote,
              state: ([0, 1, 2].includes(Number(data.rows[i]?.state))
                ? Number(data.rows[i].state)
                : 0) as 0 | 1 | 2,
            }));
          }
          return data.rows.map((row: any, i: number) => ({
            index: i + 1,
            english: row.english || '',
            hindi: row.hindi || '',
            englishNote: row.englishNote,
            hindiNote: row.hindiNote,
            state: ([0, 1, 2].includes(Number(row.state))
              ? Number(row.state)
              : 0) as 0 | 1 | 2,
          }));
        });
        return;
      }

      // Map checklist row names to API field names (camelCase format)
      const fieldNameMap: Record<string, keyof typeof data> = {
        'Claim Intimation': 'claimIntimation',
        'Policy': 'policy',
        'Health-Certificate': 'healthCertificate',
        'Insured-Statement': 'insuredStatement',
        'KYC': 'kyc',
        'NEFT': 'neft',
        'Bank-Letter': 'bankLetter',
        'Claim-Form': 'claimForm',
        'Treatment History': 'treatmentHistory',
        'Post-Mortem Report': 'postMortemReport',
        'Valuation-Report': 'valuationReport',
        'Panchnama': 'panchnama',
        'FIR': 'fir',
        'Discharge Voucher': 'dischargeVoucher',
        'SC Certificate': 'scCertificate',
        'Tag No.': 'tagNo',
        'Photo / Video of Carcass': 'photoVideoCarcass',
        'Relevant Evidence / Documents': 'relevantEvidenceDocuments'
      };

      // Update checklist rows based on provided data
      setRows(prevRows => prevRows.map(row => {
        const fieldName = fieldNameMap[row.english];

        let newState: 0 | 1 | 2 = 0;
        if (fieldName && data[fieldName] === true) {
          newState = 1; // Tick
          console.log(`[CheckListPage] Setting ${row.english} to TICK (state: 1)`);
        } else if (fieldName && data[fieldName] === false) {
          newState = 0; // Blank (or could be 2 for cross if needed)
          console.log(`[CheckListPage] Setting ${row.english} to BLANK (state: 0)`);
        }

        return { ...row, state: newState };
      }));

      console.log('[CheckListPage] ✓ All checklist data loaded successfully');
    }
  }));

  // Handle checkbox state toggle
  const toggleCheckbox = useCallback((index: number) => {
    setRows(prevRows => prevRows.map(row => {
      if (row.index === index) {
        const newState = ((row.state + 1) % 3) as 0 | 1 | 2;
        return { ...row, state: newState };
      }
      return row;
    }));
  }, []);

  // Navigate to photo wizard
  const navigateToPhotoWizard = useCallback((index: number, itemName: string) => {
    alert(`Navigating to Document Gallery for:\nItem ${index}: ${itemName}\n\nThis would open the document gallery in Survey Master's Photo Wizard.`);
  }, []);

  // Handle field changes
  const handleInsuredNameChange = (value: string) => {
    setInsuredName(value);
    onFieldChange('check-list-insured-name', value);
  };

  const handleAddressChange = (value: string) => {
    setAddress(value);
    onFieldChange('check-list-address', value);
  };

  const handleContactNoChange = (value: string) => {
    setContactNo(value);
    onFieldChange('check-list-contact-no', value);
  };

  const handleDateTimeOfLossChange = (value: string) => {
    setDateTimeOfLoss(value);
    onFieldChange('check-list-date-time-loss', value);
  };

  const handleInvestigatorChange = (value: string) => {
    setInvestigator(value);
    onFieldChange('check-list-investigator', value);
  };

  const handleOfficeUseChange = (value: string) => {
    setOfficeUse(value);
    onFieldChange('check-list-office-use', value);
  };

  // Handle contentEditable blur for syncing
  const handleContentBlur = useCallback((e: React.FocusEvent<HTMLDivElement>, handler: (value: string) => void) => {
    const value = e.currentTarget.textContent || '';
    handler(value);
  }, []);

  // Handle contentEditable focus
  const handleContentFocus = useCallback((e: React.FocusEvent<HTMLDivElement>) => {
    onFocus(e.currentTarget);
  }, [onFocus]);

  // Reference to the checklist content element
  const checklistContentRef = useRef<HTMLDivElement>(null);

  // Generate QR code and inject into letterhead HTML
  React.useEffect(() => {
    console.log('[CheckListPage] Generating QR code and injecting dynamic data into letterhead');

    const generateDynamicLetterhead = async () => {
      try {
        console.log('[CheckListPage] === LETTERHEAD DYNAMIC DATA INJECTION START ===');

        // Step 1: Get dynamic letterhead data from Redux companyRegistration state (priority) and localStorage (fallback)
        const sanitizeName = (value: string | null) =>
          value
            ? value.replace(/\bSurveyors\s*(?:&|and)\s*Loss\s*Assessors\b/gi, '').trim()
            : null;

        const letterheadData: LetterheadDynamicData = {
          // Name - Priority: Redux > localStorage > fallback
          name:
            sanitizeName(companyRegistration.fullName) ||
            sanitizeName(localStorage.getItem('fullName')) ||
            'NA',
          title: 'Surveyors & Loss Assessors',

          serviceType:
            (companyRegistration.service && companyRegistration.service.length > 0)
              ? companyRegistration.service.map(s => s.toUpperCase()).join(' | ')
              : (localStorage.getItem('service') || 'MISCELLANEOUS'),

          licenseNumber: companyRegistration.licenseNumber || 'NA',
          licenseValidity: formatLicenseValidity(companyRegistration.licenseValidity) || 'NA',
          registeredOffice: buildOfficeAddress(companyRegistration, '[CheckListPage]') || 'NA',

          mobile: companyRegistration.phoneNo
            ? `+91${companyRegistration.phoneNo}`
            : (localStorage.getItem('phoneNo') ? `+91${localStorage.getItem('phoneNo')}` : 'NA'),

          email:
            companyRegistration.emailId ||
            localStorage.getItem('emailId') ||
            localStorage.getItem('userName') ||
            'NA',

          website: ' ',
        };


        console.log('[CheckListPage] Letterhead dynamic data extracted:');
        console.log('  - Name:', letterheadData.name);
        console.log('  - Title:', letterheadData.title);
        console.log('  - Service Type:', letterheadData.serviceType);
        console.log('  - License:', letterheadData.licenseNumber, 'Validity:', letterheadData.licenseValidity);
        console.log('  - Registered Office:', letterheadData.registeredOffice);
        console.log('  - Mobile:', letterheadData.mobile);
        console.log('  - Email:', letterheadData.email);

        // Step 2: Generate QR code
        console.log('[CheckListPage] Building QR code URL from multiple sources...');

        // Always stay on the current local origin (no external motosurvey/surveymaster host)
        const isProduction = window.location.hostname.includes('surveymaster');
        const baseUrl = window.location.origin;

        console.log('[CheckListPage] Environment detection:');
        console.log('  - Hostname:', window.location.hostname);
        console.log('  - Is Production:', isProduction);
        console.log('  - Base URL:', baseUrl);

        // Get parameters from different sources
        const assetNumber = cattleIntimationDetails?.assetDetail || '';
        console.log('[CheckListPage] assetNumber from Redux:', assetNumber);

        const companyGenId = localStorage.getItem('companyGenId') || '';
        console.log('[CheckListPage] companyGenId from localStorage:', companyGenId);

        const referenceNo = decodedRefNo || cattleIntimationDetails?.referenceNo || '';
        console.log('[CheckListPage] referenceNo from URL (decoded):', decodedRefNo);
        console.log('[CheckListPage] referenceNo final value:', referenceNo);

        const urlParams = new URLSearchParams(window.location.search);
        const insuranceGenId = urlParams.get('cattleIntimationGenId') || urlParams.get('insuranceGenId') || cattleIntimationDetails?.metaData?.cattleIntimationGenId?.toString() || cattleIntimationDetails?.insuranceGenId || '';
        console.log('[CheckListPage] insuranceGenId from URL/Redux:', insuranceGenId);

        // Build the QR code URL with environment-specific base URL
        const qrCodeUrl = `${baseUrl}/misc/photowizardView?assetNumber=${encodeURIComponent(assetNumber)}&companyGenId=${encodeURIComponent(companyGenId)}&referenceNo=${encodeURIComponent(referenceNo)}&insuranceGenId=${encodeURIComponent(insuranceGenId)}`;

        console.log('[CheckListPage] === QR CODE URL CONSTRUCTED ===');
        console.log('[CheckListPage] Final QR Code URL:', qrCodeUrl);
        console.log('[CheckListPage] URL Parameters:');
        console.log('  - assetNumber:', assetNumber);
        console.log('  - companyGenId:', companyGenId);
        console.log('  - referenceNo:', referenceNo);
        console.log('  - insuranceGenId:', insuranceGenId);

        const qrCodeDataUrl = await QRCode.toDataURL(qrCodeUrl, {
          width: 130,
          margin: 1,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          }
        });
        console.log('[CheckListPage] ✓ QR Code generated successfully');

        // Step 3: Start with original HTML
        let updatedHtml = letterheadJsonData.data.letterheadHtml;

        // Step 4: Replace QR code placeholder
        const qrPlaceholderRegex = /<span[^>]*>QR Code<br \/>\(130x130px\)<\/span>/i;
        const qrImageTag = `<img src="${qrCodeDataUrl}" alt="QR Code" style="width: 130px; height: 130px; display: block;" />`;

        console.log('[CheckListPage] Attempting to replace QR code placeholder...');
        const beforeReplace = updatedHtml.includes('QR Code');
        updatedHtml = updatedHtml.replace(qrPlaceholderRegex, qrImageTag);
        const afterReplace = updatedHtml.includes('data:image/png;base64');

        console.log('[CheckListPage] QR Code placeholder found before replace:', beforeReplace);
        console.log('[CheckListPage] QR Code image found after replace:', afterReplace);

        if (afterReplace) {
          console.log('[CheckListPage] ✓ QR Code injected successfully');
        } else {
          console.error('[CheckListPage] ✗ QR Code replacement failed - trying alternative method...');
          updatedHtml = updatedHtml.replace(
            /QR Code<br \/>\(130x130px\)/i,
            qrImageTag
          );
        }

        // Step 5: Replace logo placeholder with company logo from Redux
        console.log('[CheckListPage] Attempting to replace logo placeholder...');

        const logoBase64 = companyRegistration.logoBase64;
        console.log('[CheckListPage] Logo base64 available:', !!logoBase64);
        console.log('[CheckListPage] Logo base64 length:', logoBase64 ? logoBase64.length : 0);

        //kishore start 21-12-2026
        if (logoBase64) {
          const logoSrc = logoBase64.startsWith('data:')
            ? logoBase64
            : `data:image/png;base64,${logoBase64}`;
          const logoPlaceholderRegex = /<span[^>]*>Company Logo<br\s*\/?>\(130x130px\)<\/span>/i;
          const logoImageTag = `
    <img
      src="${logoSrc}"
      alt="Company Logo"
      style="
        width: 130px;
        height: 130px;
        display: block;
        object-fit: contain;
        border-radius: 4px;
      "
    />
  `;
          console.log('[CheckListPage] Logo placeholder regex:', logoPlaceholderRegex);

          const beforeLogoReplace = updatedHtml.includes('Company Logo');
          updatedHtml = updatedHtml.replace(logoPlaceholderRegex, logoImageTag);
          const afterLogoReplace = updatedHtml.match(/data:image\/png;base64.*Company Logo.*alt/i) === null && updatedHtml.includes('Company Logo<br />') === false;

          console.log('[CheckListPage] Logo placeholder found before replace:', beforeLogoReplace);
          console.log('[CheckListPage] Logo image injected (no placeholder remaining):', afterLogoReplace);

          if (!beforeLogoReplace || afterLogoReplace) {
            console.log('[CheckListPage] ✓ Company logo injected successfully');
          } else {
            console.error('[CheckListPage] ✗ Logo replacement failed - trying alternative method...');
            updatedHtml = updatedHtml.replace(
              /Company Logo<br \/>\(130x130px\)/i,
              logoImageTag
            );
          }
        } else {
          console.warn('[CheckListPage] ⚠ No logo base64 data available in Redux - keeping placeholder');
        }

        // Step 6: Replace dynamic data placeholders
        console.log('[CheckListPage] Replacing name: "COMPANY_NAME" → "' + letterheadData.name + '"');
        updatedHtml = updatedHtml.replace('COMPANY_NAME', letterheadData.name);

        console.log('[CheckListPage] Replacing title: "Surveyor & Loss Assessor" → "' + letterheadData.title + '"');
        updatedHtml = updatedHtml.replace(/Surveyor & Loss Assessor/g, letterheadData.title);

        console.log('[CheckListPage] Replacing service type: "MISCELLANEOUS" → "' + letterheadData.serviceType + '"');
        updatedHtml = updatedHtml.replace(/MISCELLANEOUS/g, letterheadData.serviceType.toUpperCase());

        const licenseText = `${letterheadData.licenseNumber} Validity: ${letterheadData.licenseValidity}`;
        console.log('[CheckListPage] Replacing license: "432432 Validity: December 9, 2025" → "' + licenseText + '"');
        updatedHtml = updatedHtml.replace('432432 Validity: December 9, 2025', licenseText);

        console.log('[CheckListPage] Replacing address: "Reg. Off: 126, Gate 10, Pocket 1, Jasola Vohar" → "Reg. Off: ' + letterheadData.registeredOffice + '"');
        updatedHtml = updatedHtml.replace('Reg. Off: 126, Gate 10, Pocket 1, Jasola Vohar', 'Reg. Off: ' + letterheadData.registeredOffice);

        console.log('[CheckListPage] Replacing mobile: "Mob: +918448601233" → "Mob: ' + letterheadData.mobile + '"');
        updatedHtml = updatedHtml.replace('Mob: +918448601233', 'Mob: ' + letterheadData.mobile);

        console.log('[CheckListPage] Replacing email: "Email: atazir2018@gmail.com" → "Email: ' + letterheadData.email + '"');
        updatedHtml = updatedHtml.replace('Email: atazir2018@gmail.com', 'Email: ' + letterheadData.email);

        if (letterheadData.website) {
          console.log('[CheckListPage] Replacing website: "www.yourwebsite.com" → "' + letterheadData.website + '"');
          updatedHtml = updatedHtml.replace('www.yourwebsite.com', letterheadData.website);
        }

        console.log('[CheckListPage] === ALL DYNAMIC DATA INJECTED SUCCESSFULLY ===');
        setLetterheadHtml(updatedHtml);

      } catch (error) {
        console.error('[CheckListPage] ✗ Error generating dynamic letterhead:', error);
        // Fallback to original HTML if generation fails
        setLetterheadHtml(letterheadJsonData.data.letterheadHtml);
      }
    };

    generateDynamicLetterhead();
  }, [companyRegistration, cattleIntimationDetails]);

  return (
    <div className="w-full h-full" data-tab="check-list" style={{ width: '210mm', minHeight: '297mm', padding: '4mm 17mm', background: 'white' }}>
      <style>{`
        /* Enhanced Check-List Page Styles - No Scrollbars */
        .checklist-page-wrapper {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          color: #333;
          font-size: 10pt;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .checklist-content {
          width: 100%;
          padding-top: 2mm;
        }

        /* Information Table - Compact */
        .info-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 3mm;
          font-size: 9.5pt;
        }

        .info-table td {
          border: 1px solid #666;
          padding: 3px 6px;
          vertical-align: middle;
          height: 22px;
        }

        .info-label {
          width: 42%;
          background: linear-gradient(to right, #f8f9fa 0%, #f0f0f0 100%);
          font-weight: 600;
          color: #2c3e50;
          font-size: 11pt;
        }

        .info-field {
          width: 58%;
          background: white;
        }

        .info-field input {
          width: 100%;
          border: none;
          background: transparent;
          outline: none;
          font-family: inherit;
          font-size: 11.5pt;
          padding: 1px 3px;
          color: #1a1a1a;
        }

        .info-field input:focus {
          background: #fffbf0;
        }

        /* Title - No Border */
        .checklist-title {
          text-align: center;
          font-size: 14pt;
          font-weight: 700;
          margin: 3mm 0 3mm 0;
          color: #1a1a1a;
          text-transform: uppercase;
          letter-spacing: 1.2px;
        }

        /* Checklist Table - Compact */
        .checklist-table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
        }

        .checklist-table th,
        .checklist-table td {
          border: 1px solid #666;
          padding: 0;
          vertical-align: middle;
          height: 24px;
        }

        .checklist-table th {
          background: linear-gradient(to bottom, #f5f5f5 0%, #e8e8e8 100%);
          font-weight: 600;
          font-size: 10pt;
          color: #1a1a1a;
          text-align: center;
          padding: 3px;
        }

        /* Column widths - Optimized */
        .checkbox-col {
          width: 42px;
          text-align: center;
        }

        .number-col {
          width: 36px;
          text-align: center;
          font-weight: 600;
          font-size: 9.5pt;
        }

        .english-col {
          width: calc((100% - 120px) * 0.5);
          padding: 2px 6px !important;
        }

        .hindi-col {
          width: calc((100% - 120px) * 0.5);
          padding: 2px 6px !important;
        }

        .eye-col {
          width: 42px;
          text-align: center;
        }

        /* Checkbox styling - Enhanced */
        .tri-checkbox {
          width: 22px;
          height: 22px;
          border: 1.8px solid #555;
          border-radius: 3px;
          background: white;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 12px;
          cursor: pointer;
          margin: 0;
          padding: 0;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        }

        .tri-checkbox:hover {
          border-color: #2563eb;
          transform: scale(1.08);
          box-shadow: 0 2px 4px rgba(37, 99, 235, 0.2);
        }

        .tri-checkbox.blank {
          color: transparent;
        }

        .tri-checkbox.tick {
          color: #16a34a;
          border-color: #16a34a;
          background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
        }

        .tri-checkbox.cross {
          color: #dc2626;
          border-color: #dc2626;
          background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
        }

        /* Eye Icon - Enhanced */
        .eye-icon {
          width: 22px;
          height: 22px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #4b5563;
          cursor: pointer;
          border: none;
          background: transparent;
          font-size: 14px;
          padding: 0;
          border-radius: 3px;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .eye-icon:hover {
          color: #2563eb;
          background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
          transform: scale(1.15);
        }

        /* Row content - Enhanced */
        .row-content {
          display: inline-block;
          line-height: 1.3;
          font-size: 9.5pt;
        }

        .main-text {
          color: #1a1a1a;
          font-weight: 500;
        }

        .bracket-note {
          font-style: italic;
          color: #4b5563;
          font-size: 8.5pt;
          font-weight: 400;
        }

        /* Office Use Area - Compact */
        .office-use {
          width: 100%;
          min-height: 65px;
          border: 1.5px solid #666;
          margin-top: 3mm;
          position: relative;
          background: #fafafa;
          padding: 6px;
          padding-top: 20px;
          display: flex;
          flex-direction: column;
        }

        .office-label {
          position: absolute;
          top: 5px;
          left: 6px;
          font-size: 9.5pt;
          font-weight: 600;
          color: #1a1a1a;
          background: #fafafa;
          padding: 0 3px;
          z-index: 2;
        }

        .office-content {
          width: 100%;
          min-height: 40px;
          border: none;
          background: transparent;
          font-family: inherit;
          font-size: 9.5pt;
          color: #1a1a1a;
          resize: vertical;
          outline: none;
          line-height: 1.4;
          padding: 2px;
          overflow-y: auto;
        }

        /* Remove all scrollbars */
        * {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        
        *::-webkit-scrollbar {
          display: none;
        }

        /* Print styles */
        @media print {
          .office-content {
            border: none !important;
            background: transparent !important;
            box-shadow: none !important;
          }

          .info-field input {
            border: none !important;
            background: transparent !important;
          }
          
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }

        /* Enhanced visual polish */
        .checklist-table tbody tr:hover {
          background: rgba(59, 130, 246, 0.02);
        }

        /* Fire-only compact sizing (Cattle stays 100% original) */
        .fire-compact .checklist-content {
          padding-top: 1mm;
        }

        .fire-compact .info-table {
          margin-bottom: 1.5mm;
          font-size: 8.5pt;
        }

        .fire-compact .info-table td {
          padding: 1.5px 5px;
          height: 18px;
        }

        .fire-compact .info-label {
          font-size: 9pt;
        }

        .fire-compact .info-field input {
          font-size: 9.5pt;
          padding: 0 3px;
        }

        .fire-compact .checklist-title {
          font-size: 12.5pt;
          margin: 1.5mm 0;
        }

        .fire-compact .checklist-table th,
        .fire-compact .checklist-table td {
          height: 19px;
        }

        .fire-compact .english-col,
        .fire-compact .hindi-col {
          padding: 1px 5px !important;
        }

        .fire-compact .row-content {
          line-height: 1.1;
          font-size: 8.2pt;
        }

        .fire-compact .tri-checkbox {
          width: 17px;
          height: 17px;
          font-size: 10px;
        }

        .fire-compact .office-use {
          min-height: 44px;
          margin-top: 1.5mm;
          padding: 4px 6px;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .fire-compact .office-label {
          position: static;
          white-space: nowrap;
          font-size: 9pt;
          line-height: 1.2;
          padding: 0;
          margin: 0;
        }

        .fire-compact .office-content {
          min-height: 24px;
          font-size: 9pt;
          line-height: 1.25;
          padding: 0;
        }

        .info-table tr:hover .info-field {
          background: #fffbf0;
        }
      `}</style>

      <div className="w-full h-full flex flex-col bg-white">
        {/* Header Section - Letterhead */}
        <div className="mb-1">
          {/* Letter Head - Rendered from Backend HTML */}
          <div
            className="w-full mb-1"
            style={{
              all: 'initial',
              display: 'block',
              width: '100%',
              marginBottom: '4px'
            }}
            dangerouslySetInnerHTML={{
              __html: letterheadHtml
            }}
          />
        </div>

        {/* Checklist Content */}
        <div className={`checklist-page-wrapper ${isFire ? 'fire-compact' : ''}`}>
          <div className="checklist-content" ref={checklistContentRef}>
            {/* Information Table */}
            <table className="info-table">
              <tbody>
                <tr>
                  <td className="info-label">Insured Name / बीमाधारक का नाम:</td>
                  <td className="info-field">
                    <input
                      type="text"
                      value={insuredName}
                      onChange={(e) => handleInsuredNameChange(e.target.value)}
                      placeholder="Enter insured name"
                    />
                  </td>
                </tr>
                <tr>
                  <td className="info-label">Address / पता:</td>
                  <td className="info-field">
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => handleAddressChange(e.target.value)}
                      placeholder="Enter address"
                    />
                  </td>
                </tr>
                <tr>
                  <td className="info-label">Contact No. / संपर्क नंबर:</td>
                  <td className="info-field">
                    <input
                      type="text"
                      value={contactNo}
                      onChange={(e) => handleContactNoChange(e.target.value)}
                      placeholder="Enter contact number"
                    />
                  </td>
                </tr>
                <tr>
                  <td className="info-label">Date & Time of Loss / तिथि एवं समय:</td>
                  <td className="info-field">
                    <input
                      type="text"
                      value={dateTimeOfLoss}
                      onChange={(e) => handleDateTimeOfLossChange(e.target.value)}
                      placeholder="Enter date and time"
                    />
                  </td>
                </tr>
                <tr>
                  <td className="info-label">Investigator / जाँचकर्ता का नाम:</td>
                  <td className="info-field">
                    <input
                      type="text"
                      value={investigator}
                      onChange={(e) => handleInvestigatorChange(e.target.value)}
                      placeholder="Enter investigator name"
                    />
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Title - No Border Below */}
            <div className="checklist-title">
              {isFire ? 'FIRE-CLAIM CHECKLIST' : 'CATTLE-CLAIM CHECKLIST'}
            </div>

            {/* Checklist Table */}
            <table className="checklist-table">
              <thead>
                <tr>
                  <th className="checkbox-col">State</th>
                  <th className="number-col">No.</th>
                  <th className="english-col">English</th>
                  <th className="hindi-col">Hindi</th>
                  {/* <th className="eye-col"></th> */}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.index}>
                    {/* Checkbox Cell */}
                    <td className="checkbox-col">
                      <button
                        type="button"
                        className={`tri-checkbox ${row.state === 0 ? 'blank' : row.state === 1 ? 'tick' : 'cross'
                          }`}
                        onClick={() => toggleCheckbox(row.index)}
                        title="Click to cycle: Blank → Tick → Cross"
                      >
                        {row.state === 1 ? '✓' : row.state === 2 ? '✕' : ''}
                      </button>
                    </td>

                    {/* Number Cell */}
                    <td className="number-col">{row.index}</td>

                    {/* English Cell */}
                    <td className="english-col">
                      <div className="row-content">
                        <span className="main-text">{row.english}</span>
                        {row.englishNote && (
                          <span className="bracket-note"> {row.englishNote}</span>
                        )}
                      </div>
                    </td>

                    {/* Hindi Cell */}
                    <td className="hindi-col">
                      <div className="row-content">
                        <span className="main-text">{row.hindi}</span>
                        {row.hindiNote && (
                          <span className="bracket-note"> {row.hindiNote}</span>
                        )}
                      </div>
                    </td>

                    {/* Eye Icon Cell */}
                    {/* <td className="eye-col">
                      <button
                        className="eye-icon"
                        onClick={() => navigateToPhotoWizard(row.index, row.english)}
                        title={`View documents for item ${row.index}`}
                      >
                        👁️
                      </button>
                    </td> */}
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Office Use Area */}
            <div className="office-use">
              <div className="office-label">For office use only.</div>
              <div
                className="office-content"
                contentEditable
                suppressContentEditableWarning
                onFocus={handleContentFocus}
                onBlur={(e) => handleContentBlur(e, handleOfficeUseChange)}
                dangerouslySetInnerHTML={{ __html: officeUse }}
                data-placeholder="Enter office notes here..."
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}));

CheckListPage.displayName = 'CheckListPage';

export default CheckListPage;