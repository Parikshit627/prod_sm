import React from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { aboutClaimFieldData, type AboutClaimFieldData } from '../../MISC_DUMMY_DATA/AboutClaimPageDummyData';
import { letterheadJsonData } from '../../MISC_DUMMY_DATA/letterheadJsonDummy';
import QRCode from 'qrcode';
import { RootState } from '../../store/store';
import { selectPolicyPeriod, selectFormattedDateOfIntimation } from '../../store/selectors/miscIntimationSelectors';
import { generatePdfFromElement } from '../helperFunction/pdfGenerator';
import { shortcutSwapper } from '../helperFunction/shortcutSwapper';
import { formatLicenseValidity } from '../helperFunction/dateFormatters';
import { buildOfficeAddress } from '../helperFunction/companyHelpers';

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

interface AboutClaimPageProps {
  fieldData?: AboutClaimFieldData;
  currentFocusedElement: HTMLElement | null;
  onFocus: (element: HTMLElement) => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFormatUpdate: () => void;
  surveyId?: string;
  readOnly?: boolean;
}

export interface AboutClaimPageRef {
  generatePdfBase64: () => Promise<string>;
}

const AboutClaimPage: React.FC<AboutClaimPageProps> = React.memo(React.forwardRef<AboutClaimPageRef, AboutClaimPageProps>((
  {
    fieldData = aboutClaimFieldData,
    onFocus,
    onFieldChange,
    onFormatUpdate,
    surveyId,
    readOnly = false,
  },
  ref
) => {
  const { refNo } = useParams<{ refNo: string }>();
  const decodedRefNo = refNo ? decodeURIComponent(refNo) : '';

  const [letterheadHtml, setLetterheadHtml] = React.useState('');

  // Get Redux state data
  const cattleIntimationDetails = useSelector((state: RootState) => state.miscIntimation.cattleIntimationDetails);
  const incidentFormData = useSelector((state: RootState) => state.incidentDetail.formData);
  const companyRegistration = useSelector((state: RootState) => state.companyRegistration);
  const policyPeriod = useSelector(selectPolicyPeriod); // Use selector for formatted policy period
  const formattedDateOfIntimation = useSelector(selectFormattedDateOfIntimation); // Use selector for formatted date of intimation

  console.log('[AboutClaimPage] Component rendering');
  console.log('[AboutClaimPage] Survey ID from URL:', surveyId);
  console.log('[AboutClaimPage] Cattle Intimation Details from Redux:', cattleIntimationDetails);
  console.log('[AboutClaimPage] Incident Form Data from Redux:', incidentFormData);
  console.log('[AboutClaimPage] Company Registration from Redux:', companyRegistration);
  console.log('[AboutClaimPage] Policy Period from Redux:', policyPeriod);
  console.log('[AboutClaimPage] Formatted Date of Intimation from Redux:', formattedDateOfIntimation);

  React.useImperativeHandle(ref, () => ({
    generatePdfBase64: async () => {
      console.log('[AboutClaimPage] === PDF GENERATION START (Safe Clone) ===');

      const container = document.querySelector('[data-tab="about-claim"]');
      if (!container) {
        throw new Error("About Claim container not found");
      }

      // Create A4 wrapper with 17mm margins for the content
      const wrapper = document.createElement("div");
      wrapper.style.position = "fixed";
      wrapper.style.top = "-10000px";
      wrapper.style.left = "-10000px";
      wrapper.style.width = "210mm";
      wrapper.style.height = "297mm";
      wrapper.style.backgroundColor = "#ffffff";
      wrapper.style.display = "flex";
      wrapper.style.justifyContent = "center";
      wrapper.style.alignItems = "flex-start";
      wrapper.style.boxSizing = "border-box";
      wrapper.style.overflow = "hidden";

      // Clone container off-screen
      const clone = container.cloneNode(true) as HTMLElement;
      clone.style.position = "static";
      clone.style.width = "176mm";
      clone.style.height = "100%";
      clone.style.backgroundColor = "transparent";

      wrapper.appendChild(clone);
      document.body.appendChild(wrapper);

      try {
        const result = await generatePdfFromElement({
          element: wrapper,
          scale: 2,
          quality: 0.95,
          margins: { top: 0, right: 0, bottom: 0, left: 0 },
          orientation: 'p',
          format: 'a4',
          enableLogging: true,
          logPrefix: '[AboutClaimPage]',
          fitToWidth: true
        });

        console.log('[AboutClaimPage] PDF generation completed using helper function');
        console.log('[AboutClaimPage] Result:', {
          fileSizeKB: result.fileSizeKB,
          fileSizeMB: result.fileSizeMB,
          pageCount: result.pageCount
        });
        console.log('[AboutClaimPage] === PDF GENERATION COMPLETE ===');

        return result.base64;
      } finally {
        document.body.removeChild(wrapper);
      }
    }
  }));
  const editableProps = {
  contentEditable: !readOnly,
  suppressContentEditableWarning: true,
};
  // Get current date in DD/MM/YYYY format
  const getCurrentDate = (): string => {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const formatted = `${day}/${month}/${year}`;
    console.log('[AboutClaimPage] Current date formatted:', formatted);
    return formatted;
  };

  // Use surveyId from URL, fallback to letterhead data
  // Use surveyId from URL parameter (decoded refNo), fallback to surveyId prop, then default
  const referenceNumber = decodedRefNo || surveyId || letterheadJsonData.data.referenceNo;
  const reportDate = getCurrentDate();

  // Merge Redux data with field data - Priority: GET API (fieldData prop) > Redux > default
  const mergedFieldData: AboutClaimFieldData = React.useMemo(() => {
    console.log('[AboutClaimPage] Creating merged field data');
    console.log('[AboutClaimPage] Priority: GET API (fieldData prop) > Redux state > default');

    const merged = { ...aboutClaimFieldData }; // Start with default data

    // First, apply Redux data if available (lower priority - fallback)
    if (cattleIntimationDetails) {
      console.log('[AboutClaimPage] Using cattle intimation details from Redux');

      // 1. Deputing Office
      if (cattleIntimationDetails.insurerName) {
        merged['deputing-office'] = cattleIntimationDetails.insurerName;
        console.log('[AboutClaimPage] Set deputing-office from Redux:', cattleIntimationDetails.insurerName);
      }

      // 2. Address (Deputing Office Address)
      if (cattleIntimationDetails.deputingAddress) {
        merged['deputing-office-address'] = cattleIntimationDetails.deputingAddress;
        console.log('[AboutClaimPage] Set deputing-office-address from Redux:', cattleIntimationDetails.deputingAddress);
      }

      // 3. Underwriting Office
      if (cattleIntimationDetails.underwritingOfficeName) {
        merged['underwriting-office'] = cattleIntimationDetails.underwritingOfficeName;
        console.log('[AboutClaimPage] Set underwriting-office from Redux:', cattleIntimationDetails.underwritingOfficeName);
      }

      // 5. Policy No
      if (cattleIntimationDetails.policyNo) {
        merged['policy-no'] = cattleIntimationDetails.policyNo;
        console.log('[AboutClaimPage] Set policy-no from Redux:', cattleIntimationDetails.policyNo);
      }

      // 6. Claim No
      if (cattleIntimationDetails.claimNo) {
        merged['claim-no'] = cattleIntimationDetails.claimNo;
        console.log('[AboutClaimPage] Set claim-no from Redux:', cattleIntimationDetails.claimNo);
      }

      // ===== NEW: Fields from cattleIntimationDetails (intimationData) =====

      // Policy Holder - from insuredName
      if (cattleIntimationDetails.insuredName) {
        merged['policy-holder'] = cattleIntimationDetails.insuredName;
        console.log('[AboutClaimPage] Set policy-holder from Redux (insuredName):', cattleIntimationDetails.insuredName);
      }

      // Policy Holder Address - from insuredAddress
      if (cattleIntimationDetails.insuredAddress) {
        merged['policy-holder-address'] = cattleIntimationDetails.insuredAddress;
        console.log('[AboutClaimPage] Set policy-holder-address from Redux (insuredAddress):', cattleIntimationDetails.insuredAddress);
      }

      // Intimation Received - from formatted date of intimation selector
      if (formattedDateOfIntimation) {
        merged['intimation-received'] = formattedDateOfIntimation;
        console.log('[AboutClaimPage] Set intimation-received from Redux (formatted dateIntimation):', formattedDateOfIntimation);
      }

    }

    // Use incident form data for policy type, endorsement, finance, and subject-matter
    if (incidentFormData) {
      console.log('[AboutClaimPage] Using incident form data from Redux');

      // 4. Type of Policy
      if (incidentFormData.policyType) {
        merged['policy-type'] = incidentFormData.policyType;
        console.log('[AboutClaimPage] Set policy-type from Redux:', incidentFormData.policyType);
      }

      // 7. Endorsement
      if (incidentFormData.endorsement) {
        merged['endorsement'] = incidentFormData.endorsement;
        console.log('[AboutClaimPage] Set endorsement from Redux:', incidentFormData.endorsement);
      }

      // E. Finance if any?
      if (incidentFormData.financeBank) {
        merged['finance'] = incidentFormData.financeBank;
        console.log('[AboutClaimPage] Set finance from Redux:', incidentFormData.financeBank);
      }

      // F. Subject-Matter?
      if (incidentFormData.subjectMatter) {
        merged['subject-matter'] = incidentFormData.subjectMatter;
        console.log('[AboutClaimPage] Set subject-matter from Redux:', incidentFormData.subjectMatter);
      }

      // ===== NEW: Additional fields from incident form data =====

      // Sum Insured - from totalSumInsured
      if (incidentFormData.totalSumInsured) {
        merged['sum-insured'] = incidentFormData.totalSumInsured;
        console.log('[AboutClaimPage] Set sum-insured from Redux (totalSumInsured):', incidentFormData.totalSumInsured);
      }

      // Relevant (SI) - from relevantSumInsured
      if (incidentFormData.relevantSumInsured) {
        merged['relevant-si'] = incidentFormData.relevantSumInsured;
        console.log('[AboutClaimPage] Set relevant-si from Redux (relevantSumInsured):', incidentFormData.relevantSumInsured);
      }

      // Person? - from personAtLoss
      if (incidentFormData.personAtLoss) {
        merged['person-loss'] = incidentFormData.personAtLoss;
        console.log('[AboutClaimPage] Set person-loss from Redux (personAtLoss):', incidentFormData.personAtLoss);
      }

      // LOSS & SURVEY DETAILS fields

      // A. Date (Loss Revealed)
      if (incidentFormData.lossRevealedDate) {
        merged['loss-revealed-date'] = incidentFormData.lossRevealedDate;
        console.log('[AboutClaimPage] Set loss-revealed-date from Redux:', incidentFormData.lossRevealedDate);
      }

      // C. Place of Loss / Location of Loss - from surveyLocation
      if (incidentFormData.surveyLocation) {
        merged['place-loss'] = incidentFormData.surveyLocation;
        merged['location-loss'] = incidentFormData.surveyLocation;
        console.log('[AboutClaimPage] Set place-loss and location-loss from Redux (surveyLocation):', incidentFormData.surveyLocation);
      }

      // G. Representative at Survey
      if (incidentFormData.representativeAtSurvey) {
        merged['representative-survey'] = incidentFormData.representativeAtSurvey;
        console.log('[AboutClaimPage] Set representative-survey from Redux:', incidentFormData.representativeAtSurvey);
      }
    }

    // Period - from formatted policy period selector
    if (policyPeriod) {
      merged['period'] = policyPeriod;
      console.log('[AboutClaimPage] Set period from Redux (selectPolicyPeriod):', policyPeriod);
    }

    // Second, apply fieldData prop (GET API data) - this overwrites Redux data (higher priority)
    console.log('[AboutClaimPage] Merging fieldData prop (GET API data)');
    Object.keys(fieldData).forEach((key) => {
      const value = fieldData[key as keyof AboutClaimFieldData];
      // Only overwrite if the GET API has actual data (not empty string or default value)
      if (value && value !== aboutClaimFieldData[key as keyof AboutClaimFieldData]) {
        merged[key as keyof AboutClaimFieldData] = value;
        console.log('[AboutClaimPage] Set', key, 'from GET API:', value);
      }
    });

    console.log('[AboutClaimPage] Final merged field data:', merged);
    return merged;
  }, [fieldData, cattleIntimationDetails, incidentFormData, policyPeriod, formattedDateOfIntimation]);

  // Track fields populated from Intimation / Incident Details
const autoFilledFieldKeys = React.useMemo(() => {
  const fields = new Set<string>();

  const addIfValue = (key: string, value: unknown) => {
    if (value !== null && value !== undefined && String(value).trim() !== '') {
      fields.add(key);
    }
  };

  // Intimation Details fields
  addIfValue('deputing-office', cattleIntimationDetails?.insurerName);
  addIfValue('deputing-office-address', cattleIntimationDetails?.deputingAddress);
  addIfValue('underwriting-office', cattleIntimationDetails?.underwritingOfficeName);
  addIfValue('policy-no', cattleIntimationDetails?.policyNo);
  addIfValue('claim-no', cattleIntimationDetails?.claimNo);
  addIfValue('policy-holder', cattleIntimationDetails?.insuredName);
  addIfValue('policy-holder-address', cattleIntimationDetails?.insuredAddress);
  addIfValue('intimation-received', formattedDateOfIntimation);

  // Incident Details fields
  addIfValue('policy-type', incidentFormData?.policyType);
  addIfValue('endorsement', incidentFormData?.endorsement);
  addIfValue('finance', incidentFormData?.financeBank);
  addIfValue('subject-matter', incidentFormData?.subjectMatter);
  addIfValue('sum-insured', incidentFormData?.totalSumInsured);
  addIfValue('relevant-si', incidentFormData?.relevantSumInsured);
  addIfValue('person-loss', incidentFormData?.personAtLoss);
  addIfValue('loss-revealed-date', incidentFormData?.lossRevealedDate);
  addIfValue('place-loss', incidentFormData?.surveyLocation);
  addIfValue('location-loss', incidentFormData?.surveyLocation);
  addIfValue('representative-survey', incidentFormData?.representativeAtSurvey);

  // Policy period
  addIfValue('period', policyPeriod);

  return fields;
}, [
  cattleIntimationDetails,
  incidentFormData,
  formattedDateOfIntimation,
  policyPeriod
]);

const getFieldHighlightClass = (fieldKey: string) => {
  return autoFilledFieldKeys.has(fieldKey)
    ? 'bg-blue-100'
    : 'bg-white';
};
  // Generate QR code and inject into letterhead HTML
  React.useEffect(() => {
    console.log('[AboutClaimPage] Generating QR code and injecting dynamic data into letterhead');

    const generateDynamicLetterhead = async () => {
      try {
        console.log('[AboutClaimPage] === LETTERHEAD DYNAMIC DATA INJECTION START ===');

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
          registeredOffice: buildOfficeAddress(companyRegistration, '[AboutClaimPage]') || 'NA',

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

        console.log('[AboutClaimPage] Letterhead dynamic data extracted:');
        console.log('  - Name:', letterheadData.name);
        console.log('  - Title:', letterheadData.title);
        console.log('  - Service Type:', letterheadData.serviceType);
        console.log('  - License:', letterheadData.licenseNumber, 'Validity:', letterheadData.licenseValidity);
        console.log('  - Registered Office:', letterheadData.registeredOffice);
        console.log('  - Mobile:', letterheadData.mobile);
        console.log('  - Email:', letterheadData.email);
        console.log('  - Website:', letterheadData.website);

        // Step 2: Generate QR code with proper URL
        // URL format: https://motosurvey.in/survey?assetNumber=CATTLE-TAG-8130&companyGenId=admin@allied.co.in&referenceNo=SM0012/ATLS/2026-27/131&insuranceGenId=46

        console.log('[AboutClaimPage] Building QR code URL from multiple sources...');

        // Always stay on the current local origin (no external motosurvey/surveymaster host)
        const isProduction = window.location.hostname.includes('surveymaster');
        const baseUrl = window.location.origin;

        console.log('[AboutClaimPage] Environment detection:');
        console.log('  - Hostname:', window.location.hostname);
        console.log('  - Is Production:', isProduction);
        console.log('  - Base URL:', baseUrl);

        // Get parameters from different sources
        // assetNumber - from cattleIntimationDetails (Redux)
        const assetNumber = cattleIntimationDetails?.assetDetail || '';
        console.log('[AboutClaimPage] assetNumber from Redux:', assetNumber);

        // companyGenId - from localStorage
        const companyGenId = localStorage.getItem('companyGenId') || '';
        console.log('[AboutClaimPage] companyGenId from localStorage:', companyGenId);

        // referenceNo - from URL parameter (decoded), surveyId prop, or cattleIntimationDetails (metaData)
        const referenceNo = decodedRefNo || surveyId || cattleIntimationDetails?.metaData?.referenceNo || cattleIntimationDetails?.referenceNo || '';
        console.log('[AboutClaimPage] referenceNo from URL/Redux:', referenceNo);

        // insuranceGenId - from cattleIntimationDetails or URL params
        // Try to get from URL first, then from Redux
        const urlParams = new URLSearchParams(window.location.search);
        const insuranceGenId = urlParams.get('cattleIntimationGenId') || urlParams.get('insuranceGenId') || cattleIntimationDetails?.metaData?.cattleIntimationGenId?.toString() || '';
        console.log('[AboutClaimPage] insuranceGenId from URL/Redux:', insuranceGenId);

        // Build the QR code URL with environment-specific base URL
        const qrCodeUrl = `${baseUrl}/misc/photowizardView?assetNumber=${encodeURIComponent(assetNumber)}&companyGenId=${encodeURIComponent(companyGenId)}&referenceNo=${encodeURIComponent(referenceNo)}&insuranceGenId=${encodeURIComponent(insuranceGenId)}`;

        console.log('[AboutClaimPage] === QR CODE URL CONSTRUCTED ===');
        console.log('[AboutClaimPage] Final QR Code URL:', qrCodeUrl);
        console.log('[AboutClaimPage] URL Parameters:');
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
        console.log('[AboutClaimPage] ✓ QR Code generated successfully');

        // Step 3: Start with original HTML
        let updatedHtml = letterheadJsonData.data.letterheadHtml;

        // Step 4: Replace QR code placeholder
        // The placeholder text is: <span ...>QR Code<br />(130x130px)</span>
        const qrPlaceholderRegex = /<span[^>]*>QR Code<br \/>\(130x130px\)<\/span>/i;
        const qrImageTag = `<img src="${qrCodeDataUrl}" alt="QR Code" style="width: 130px; height: 130px; display: block;" />`;

        console.log('[AboutClaimPage] Attempting to replace QR code placeholder...');
        console.log('[AboutClaimPage] Placeholder regex:', qrPlaceholderRegex);

        const beforeReplace = updatedHtml.includes('QR Code');
        updatedHtml = updatedHtml.replace(qrPlaceholderRegex, qrImageTag);
        const afterReplace = updatedHtml.includes('data:image/png;base64');

        console.log('[AboutClaimPage] QR Code placeholder found before replace:', beforeReplace);
        console.log('[AboutClaimPage] QR Code image found after replace:', afterReplace);

        if (afterReplace) {
          console.log('[AboutClaimPage] ✓ QR Code injected successfully');
        } else {
          console.error('[AboutClaimPage] ✗ QR Code replacement failed - trying alternative method...');
          // Alternative: try to find and replace with a simpler pattern
          updatedHtml = updatedHtml.replace(
            /QR Code<br \/>\(130x130px\)/i,
            qrImageTag
          );
        }

        console.log('[AboutClaimPage] QR Code image tag length:', qrImageTag.length);

        // Step 5: Replace logo placeholder with company logo from Redux
        console.log('[AboutClaimPage] Attempting to replace logo placeholder...');

        const logoBase64 = companyRegistration.logoBase64;
        console.log('[AboutClaimPage] Logo base64 available:', !!logoBase64);
        console.log('[AboutClaimPage] Logo base64 length:', logoBase64 ? logoBase64.length : 0);

        if (logoBase64) {
          const logoPlaceholderRegex = /<span[^>]*>Company Logo<br \/>\(130x130px\)<\/span>/i;
          const logoImageTag = `
    <img
      src="data:image/png;base64,${logoBase64}"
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

          console.log('[AboutClaimPage] Logo placeholder regex:', logoPlaceholderRegex);

          const beforeLogoReplace = updatedHtml.includes('Company Logo');
          updatedHtml = updatedHtml.replace(logoPlaceholderRegex, logoImageTag);
          const afterLogoReplace = updatedHtml.match(/data:image\/png;base64.*Company Logo.*alt/i) === null && updatedHtml.includes('Company Logo<br />') === false;

          console.log('[AboutClaimPage] Logo placeholder found before replace:', beforeLogoReplace);
          console.log('[AboutClaimPage] Logo image injected (no placeholder remaining):', afterLogoReplace);

          if (!beforeLogoReplace || afterLogoReplace) {
            console.log('[AboutClaimPage] ✓ Company logo injected successfully');
          } else {
            console.error('[AboutClaimPage] ✗ Logo replacement failed - trying alternative method...');
            updatedHtml = updatedHtml.replace(
              /Company Logo<br \/>\(130x130px\)/i,
              logoImageTag
            );
          }
        } else {
          console.warn('[AboutClaimPage] ⚠ No logo base64 data available in Redux - keeping placeholder');
        }

        // Step 6: Replace dynamic data placeholders

        // Line 1 - Company/User Name
        console.log('[AboutClaimPage] Replacing name: "COMPANY_NAME" → "' + letterheadData.name + '"');
        updatedHtml = updatedHtml.replace('COMPANY_NAME', letterheadData.name);

        // Line 2 - Suffix/Title  
        console.log('[AboutClaimPage] Replacing title: "Surveyor & Loss Assessor" → "' + letterheadData.title + '"');
        updatedHtml = updatedHtml.replace(/Surveyor & Loss Assessor/g, letterheadData.title);

        // Line 3 - Service Type/Departments
        console.log('[AboutClaimPage] Replacing service type: "MISCELLANEOUS" → "' + letterheadData.serviceType + '"');
        updatedHtml = updatedHtml.replace(/MISCELLANEOUS/g, letterheadData.serviceType.toUpperCase());

        // Line 4 - IRDA License
        const licenseText = `${letterheadData.licenseNumber} Validity: ${letterheadData.licenseValidity}`;
        console.log('[AboutClaimPage] Replacing license: "432432 Validity: December 9, 2025" → "' + licenseText + '"');
        updatedHtml = updatedHtml.replace('432432 Validity: December 9, 2025', licenseText);

        // Line 5 - Registered Office Address
        console.log('[AboutClaimPage] Replacing address: "Reg. Off: 126, Gate 10, Pocket 1, Jasola Vohar" → "Reg. Off: ' + letterheadData.registeredOffice + '"');
        updatedHtml = updatedHtml.replace('Reg. Off: 126, Gate 10, Pocket 1, Jasola Vohar', 'Reg. Off: ' + letterheadData.registeredOffice);

        // Line 6 - Mobile Number
        console.log('[AboutClaimPage] Replacing mobile: "Mob: +918448601233" → "Mob: ' + letterheadData.mobile + '"');
        updatedHtml = updatedHtml.replace('Mob: +918448601233', 'Mob: ' + letterheadData.mobile);

        // Line 7 - Email
        console.log('[AboutClaimPage] Replacing email: "Email: atazir2018@gmail.com" → "Email: ' + letterheadData.email + '"');
        updatedHtml = updatedHtml.replace('Email: atazir2018@gmail.com', 'Email: ' + letterheadData.email);

        // Website (if exists)
        if (letterheadData.website) {
          console.log('[AboutClaimPage] Replacing website: "www.yourwebsite.com" → "' + letterheadData.website + '"');
          updatedHtml = updatedHtml.replace('www.yourwebsite.com', letterheadData.website);
        }

        console.log('[AboutClaimPage] === ALL DYNAMIC DATA INJECTED SUCCESSFULLY ===');
        setLetterheadHtml(updatedHtml);

      } catch (error) {
        console.error('[AboutClaimPage] ✗ Error generating dynamic letterhead:', error);
        // Fallback to original HTML if generation fails
        setLetterheadHtml(letterheadJsonData.data.letterheadHtml);
      }
    };

    generateDynamicLetterhead();
  }, [companyRegistration]);

  // Console log for debugging
  console.log('AboutClaimPage: Rendering with letterhead data', letterheadJsonData);

  const nonMotorType = useSelector(
    (state: any) => state.miscIntimation.nonMotorType
  );

  console.log("Selected Type:", nonMotorType);
  const titleMap: Record<string, string> = {
    cattle: "Misc.(Cattle) SURVEY REPORT",
    shopkeeper: "Misc.(ShopKeeper) SURVEY REPORT",
    burglary: "Misc.(Burglary) SURVEY REPORT",
    property: "Misc.(Property) SURVEY REPORT",
    liability: "Misc.(Engineering) SURVEY REPORT",
    marine: "Misc.(Marine) SURVEY REPORT"
  };

  return (
    <div
      className="w-full h-full"
      data-tab="about-claim"
      style={{ width: "176mm", margin: "0 auto" }}
    >
      <fieldset disabled={readOnly}>
      <div className="w-full h-full flex flex-col bg-white relative overflow-hidden">

        {/* CRITICAL: Inline Print Styles to Force Single Page */}
        <style dangerouslySetInnerHTML={{
          __html: `
            @media print {
              /* Force A4 dimensions */
              @page {
                size: A4 portrait;
                margin: 0;
              }
              
              /* Lock body and HTML to exact A4 height */
              html, body {
                width: 210mm !important;
                height: 297mm !important;
                max-height: 297mm !important;
                overflow: hidden !important;
                margin: 0 !important;
                padding: 0 !important;
                background: white !important;
              }
              
              /* Force this component to stay within one page */
              [data-tab="about-claim"] {
                width: 100% !important;
                height: 297mm !important;
                max-height: 297mm !important;
                overflow: hidden !important;
                page-break-after: avoid !important;
                page-break-inside: avoid !important;
                position: relative !important;
              }
              
              /* Lock the inner container */
              [data-tab="about-claim"] > div {
                width: 100% !important;
                height: 297mm !important;
                max-height: 297mm !important;
                overflow: hidden !important;
                page-break-after: avoid !important;
                page-break-inside: avoid !important;
              }
              
              /* Prevent all child elements from causing page breaks */
              [data-tab="about-claim"] * {
                page-break-after: avoid !important;
                page-break-before: avoid !important;
                page-break-inside: avoid !important;
                orphans: 999 !important;
                widows: 999 !important;
              }
              
              /* Remove all backgrounds except content */
              * {
                background: transparent !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              
              /* Ensure tables don't cause breaks */
              table {
                page-break-inside: avoid !important;
              }
              
              /* Remove transitions and animations */
              * {
                transition: none !important;
                animation: none !important;
              }
              
              /* NUCLEAR OPTION: Force single page by cutting off overflow */
              body {
                position: relative !important;
                display: block !important;
              }
              
              /* Hide anything that might extend beyond page 1 */
              body::after {
                content: "";
                display: block;
                height: 0 !important;
                clear: both !important;
              }
            }
          `
        }} />

        {/* Header Section */}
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

          <div className="flex justify-between mb-2 text-[11pt] font-roboto-condensed">
            <div>{referenceNumber}</div>
            <div>Dated: {reportDate}</div>
          </div>

          <div
            className="text-[16pt] font-semibold text-center mb-1 py-0 px-1 bg-gray-0 rounded focus:outline-blue-500 focus:outline-1 font-roboto"
            contentEditable={!readOnly}
            suppressContentEditableWarning
            onFocus={(e) => onFocus(e.target as HTMLElement)}
            onBlur={(e) => onFieldChange('report-title', e.target.textContent || '')}
            onInput={onFormatUpdate}
          >
            {titleMap[nonMotorType || ""] ||
              (cattleIntimationDetails?.metaData?.cattleIntimationGenId
                ? titleMap.cattle
                : "Select Insurance Type")}
          </div>
        </div>

        {/* Confidential Box */}
        <div className="border border-gray-400 py-1 px-2 text-[10pt] mb-2 text-right leading-tight font-roboto-condensed">
          <span className="font-semibold">[Strictly Confidential & privileged for the use of concerned insurer & their legal advisors only]</span><br />
          This survey report is issued by us as licenced corporate surveyor without prejudice & bais,<br />
          In respect of cause, nature & extent of loss and subject to the terms & conditions of the issued insurance Policy.
        </div>

        {/* Policy Information Table */}
        <table className="w-full border-collapse mb-[7.62mm] border border-gray-400">
          <tbody>
            <tr className="border-b border-gray-400">
              <td className="font-semibold whitespace-nowrap w-1/5 border-r border-gray-400 px-1.5 text-[12pt] font-['Times_New_Roman']">POLICY NO</td>
              <td
                className={`w-[30%] border-r border-gray-400 px-1.5 text-[11pt] ${getFieldHighlightClass('policy-no')} focus:outline-blue-500 font-roboto font-semibold`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('policy-no', e.target.textContent || '')}
                onInput={onFormatUpdate}
                style={{ color: '#003D82' }}
              >
                {mergedFieldData['policy-no']}
              </td>
              <td className="font-semibold whitespace-nowrap w-1/5 border-r border-gray-400 px-1.5 text-[12pt] text-right font-['Times_New_Roman']">CLAIM NO</td>
              <td
                className={`w-[30%] px-1.5 text-[11pt] text-right ${getFieldHighlightClass('claim-no')} focus:outline-blue-500 font-roboto font-semibold`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('claim-no', e.target.textContent || '')}
                onInput={onFormatUpdate}
                style={{ color: '#800020' }}
              >
                {mergedFieldData['claim-no']}
              </td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="font-semibold whitespace-nowrap w-1/5 border-r border-gray-400 px-1.5 text-[12pt] font-['Times_New_Roman']">Period</td>
              <td
               className={`w-[30%] border-r border-gray-400 px-1.5 text-[11pt] ${getFieldHighlightClass('period')} focus:outline-blue-500 font-roboto`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('period', e.target.textContent || '')}
                onInput={onFormatUpdate}
              >
                {mergedFieldData['period']}
              </td>
              <td className="font-semibold whitespace-nowrap w-1/5 border-r border-gray-400 px-1.5 text-[12pt] text-right font-['Times_New_Roman']">Sum Insured</td>
              <td
               className={`w-[30%] px-1.5 text-[11pt] text-right ${getFieldHighlightClass('sum-insured')} focus:outline-blue-500 font-mono font-roboto`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('sum-insured', e.target.textContent || '')}
                onInput={onFormatUpdate}
              >
                {mergedFieldData['sum-insured']}
              </td>
            </tr>
            <tr>
              <td className="font-semibold whitespace-nowrap w-1/5 border-r border-gray-400 px-1.5 text-[12pt] font-['Times_New_Roman']">Endorsement</td>
              <td
               className={`w-[30%] border-r border-gray-400 px-1.5 text-[11pt] ${getFieldHighlightClass('endorsement')} focus:outline-blue-500 font-roboto`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('endorsement', e.target.textContent || '')}
                onInput={onFormatUpdate}
              >
                {mergedFieldData['endorsement']}
              </td>
              <td className="font-semibold whitespace-nowrap w-1/5 border-r border-gray-400 px-1.5 text-[12pt] text-right font-['Times_New_Roman']">Relevent (SI)</td>
              <td
               className={`w-[30%] px-1.5 text-[11pt] text-right ${getFieldHighlightClass('relevant-si')} focus:outline-blue-500 font-mono font-roboto font-semibold`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('relevant-si', e.target.textContent || '')}
                onInput={onFormatUpdate}
                style={{ color: '#006400' }}
              >
                {mergedFieldData['relevant-si']}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Insurance Details Section */}
        <table className="w-full border-collapse mb-0 border border-gray-400 text-[11pt]">
          <tbody>
            <tr className="border-b border-gray-400">
              <td className="font-semibold whitespace-nowrap w-[5%] border-r border-gray-400 px-2 text-center font-roboto-condensed" style={{ color: '#404040' }}>A.</td>
              <td className="font-semibold whitespace-nowrap w-1/4 border-r border-gray-400 px-2 font-roboto-condensed" style={{ color: '#404040' }}>Deputing Office</td>
              <td className="w-[2%] border-r border-gray-400 text-center font-semibold font-roboto-condensed" style={{ color: '#404040' }}>:</td>
              <td
                className={`w-[68%] px-2 ${getFieldHighlightClass('deputing-office')} focus:outline-blue-500 font-semibold text-[11pt] font-roboto`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('deputing-office', e.target.textContent || '')}
                onInput={onFormatUpdate}
              >
                {mergedFieldData['deputing-office']}
              </td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="border-r border-gray-400"></td>
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed" style={{ color: '#404040' }}>Address:</td>
              <td className="border-r border-gray-400"></td>
              <td
               className={`px-2 ${getFieldHighlightClass('deputing-office-address')} focus:outline-blue-500 text-[11pt] font-roboto-condensed`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('deputing-office-address', e.target.textContent || '')}
                onInput={onFormatUpdate}
              >
                {mergedFieldData['deputing-office-address']}
              </td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed" style={{ color: '#404040' }}>B.</td>
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed" style={{ color: '#404040' }}>Underwriting Off.</td>
              <td className="border-r border-gray-400 text-center font-semibold font-roboto-condensed" style={{ color: '#404040' }}>:</td>
              <td
               className={`px-2 ${getFieldHighlightClass('underwriting-office')} focus:outline-blue-500 text-[11pt] font-roboto-condensed`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('underwriting-office', e.target.textContent || '')}
                onInput={onFormatUpdate}
              >
                {mergedFieldData['underwriting-office']}
              </td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed" style={{ color: '#404040' }}>C.</td>
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed" style={{ color: '#404040' }}>Policy Holder</td>
              <td className="border-r border-gray-400 text-center font-semibold font-roboto-condensed" style={{ color: '#404040' }}>:</td>
              <td
                className={`px-2 ${getFieldHighlightClass('policy-holder')} focus:outline-blue-500 font-semibold text-[11pt] font-roboto`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('policy-holder', e.target.textContent || '')}
                onInput={onFormatUpdate}
              >
                {mergedFieldData['policy-holder']}
              </td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="border-r border-gray-400"></td>
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed" style={{ color: '#404040' }}>Address:</td>
              <td className="border-r border-gray-400"></td>
              <td
               className={`px-2 ${getFieldHighlightClass('policy-holder-address')} focus:outline-blue-500 font-semibold text-[11pt] font-roboto`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('policy-holder-address', e.target.textContent || '')}
                onInput={onFormatUpdate}
              >
                {mergedFieldData['policy-holder-address']}
              </td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed" style={{ color: '#404040' }}>D.</td>
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed" style={{ color: '#404040' }}>Type of Policy ?</td>
              <td className="border-r border-gray-400 text-center font-semibold font-roboto-condensed" style={{ color: '#404040' }}>:</td>
              <td
                className={`px-2 ${getFieldHighlightClass('policy-type')} focus:outline-blue-500 text-[11pt] font-roboto`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('policy-type', e.target.textContent || '')}
                onInput={onFormatUpdate}
              >
                {mergedFieldData['policy-type']}
              </td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed" style={{ color: '#404040' }}>E.</td>
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed" style={{ color: '#404040' }}>Finance if any ?</td>
              <td className="border-r border-gray-400 text-center font-semibold font-roboto-condensed" style={{ color: '#404040' }}>:</td>
              <td
                className={`px-2 ${getFieldHighlightClass('finance')} focus:outline-blue-500 text-[11pt] font-roboto`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('finance', e.target.textContent || '')}
                onInput={onFormatUpdate}
              >
                {mergedFieldData['finance']}
              </td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed" style={{ color: '#404040' }}>F.</td>
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed" style={{ color: '#404040' }}><strong>Subject-Matter</strong> ?</td>
              <td className="border-r border-gray-400 text-center font-semibold font-roboto-condensed" style={{ color: '#404040' }}>:</td>
              <td
               className={`px-2 ${getFieldHighlightClass('subject-matter')} focus:outline-blue-500 font-semibold text-[11pt] font-roboto`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('subject-matter', e.target.textContent || '')}
                onInput={onFormatUpdate}
                style={{ color: '#800020' }}
              >
                {mergedFieldData['subject-matter']}
              </td>
            </tr>
            <tr>
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed" style={{ color: '#404040' }}>G.</td>
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed" style={{ color: '#404040' }}>Claimant/Beneficiary ?</td>
              <td className="border-r border-gray-400 text-center font-semibold font-roboto-condensed" style={{ color: '#404040' }}>:</td>
              <td
                className="px-2 bg-gray-0 focus:outline-blue-500 text-[11pt] font-roboto"
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('claimant', e.target.textContent || '')}
                onInput={onFormatUpdate}
              >
                {fieldData['claimant']}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Additional Box */}
        <div
          className="w-full border border-gray-400 my-2 px-2 py-[2mm] text-[13pt] bg-gray-0 min-h-[50px] text-justify focus:outline-blue-500 font-['Times_New_Roman']"
          contentEditable={!readOnly}
          suppressContentEditableWarning
          onFocus={(e) => onFocus(e.target as HTMLElement)}
          onBlur={(e) => onFieldChange('additional-box-1', e.target.textContent || '')}
          onInput={onFormatUpdate}
          style={{ lineHeight: 1 }}
          dangerouslySetInnerHTML={{
            __html: shortcutSwapper(fieldData['additional-box-1']).replace('24 March 2025', '<strong>24 March 2025</strong>')
          }}
        />

        {/* Loss & Survey Details Section */}
        <div className="font-semibold text-[13pt] mb-1 mt-[4mm] font-roboto-condensed">1. LOSS & SURVEY DETAILS: Particulars</div>

        <table className="w-full border-collapse mb-1 border border-gray-400 text-[11pt]">
          <tbody>
            <tr className="border-b border-gray-400">
              <td className="font-semibold whitespace-nowrap w-[5%] border-r border-gray-400 px-2 text-center font-roboto-condensed" style={{ color: '#404040' }}>A.</td>
              <td className="font-semibold whitespace-nowrap w-[35%] border-r border-gray-400 px-2 font-roboto-condensed" style={{ color: '#404040' }}>Date (Loss Revealed)</td>
              <td className="w-[2%] border-r border-gray-400 text-center font-semibold font-roboto-condensed" style={{ color: '#404040' }}>:</td>
              <td
                className={`w-[58%] px-2 ${getFieldHighlightClass('loss-revealed-date')} focus:outline-blue-500 font-roboto`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('loss-revealed-date', e.target.textContent || '')}
                onInput={onFormatUpdate}
              >
                {mergedFieldData['loss-revealed-date']}
              </td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed" style={{ color: '#404040' }}>B.</td>
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed" style={{ color: '#404040' }}>Actual Time of Loss</td>
              <td className="border-r border-gray-400 text-center font-semibold font-roboto-condensed" style={{ color: '#404040' }}>:</td>
              <td
                className="px-2 bg-gray-0 focus:outline-blue-500 font-semibold font-roboto"
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('actual-time-loss', e.target.textContent || '')}
                onInput={onFormatUpdate}
                style={{ color: '#800020' }}
              >
                {fieldData['actual-time-loss']}
              </td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed" style={{ color: '#404040' }}>C.</td>
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed" style={{ color: '#404040' }}>Place of Loss ?</td>
              <td className="border-r border-gray-400 text-center font-semibold font-roboto-condensed" style={{ color: '#404040' }}>:</td>
              <td
               className={`px-2 ${getFieldHighlightClass('place-loss')} focus:outline-blue-500 font-roboto`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('place-loss', e.target.textContent || '')}
                onInput={onFormatUpdate}
              >
                {mergedFieldData['place-loss']}
              </td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed" style={{ color: '#404040' }}>D.</td>
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed" style={{ color: '#404040' }}>Person ?</td>
              <td className="border-r border-gray-400 text-center font-semibold font-roboto-condensed" style={{ color: '#404040' }}>:</td>
              <td
                className={`px-2 ${getFieldHighlightClass('person-loss')} focus:outline-blue-500 font-roboto`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('person-loss', e.target.textContent || '')}
                onInput={onFormatUpdate}
              >
                {mergedFieldData['person-loss']}
              </td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed" style={{ color: '#404040' }}>E.</td>
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed" style={{ color: '#404040' }}><strong>Intimation Received</strong></td>
              <td className="border-r border-gray-400 text-center font-semibold font-roboto-condensed" style={{ color: '#404040' }}>:</td>
              <td
                className={`px-2 ${getFieldHighlightClass('intimation-received')} focus:outline-blue-500 font-semibold font-roboto`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('intimation-received', e.target.textContent || '')}
                onInput={onFormatUpdate}
                style={{ color: '#800020' }}
              >
                {mergedFieldData['intimation-received']}
              </td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed" style={{ color: '#404040' }}>F.</td>
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed" style={{ color: '#404040' }}>Survey Conducted</td>
              <td className="border-r border-gray-400 text-center font-semibold font-roboto-condensed" style={{ color: '#404040' }}>:</td>
              <td
                className={`px-2 ${getFieldHighlightClass('survey-conducted')} focus:outline-blue-500 font-roboto`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('survey-conducted', e.target.textContent || '')}
                onInput={onFormatUpdate}
              >
                {mergedFieldData['survey-conducted']}
              </td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed" style={{ color: '#404040' }}>G.</td>
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed" style={{ color: '#404040' }}>Representative at Survey</td>
              <td className="border-r border-gray-400 text-center font-semibold font-roboto-condensed" style={{ color: '#404040' }}>:</td>
              <td
                className={`px-2 ${getFieldHighlightClass('representative-survey')} focus:outline-blue-500 font-roboto`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('representative-survey', e.target.textContent || '')}
                onInput={onFormatUpdate}
              >
                {mergedFieldData['representative-survey']}
              </td>
            </tr>
            <tr className="border-b border-gray-400">
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed" style={{ color: '#404040' }}>H.</td>
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed" style={{ color: '#404040' }}>Location of Loss</td>
              <td className="border-r border-gray-400 text-center font-semibold font-roboto-condensed" style={{ color: '#404040' }}>:</td>
              <td
                className={`px-2 ${getFieldHighlightClass('location-loss')} focus:outline-blue-500 font-roboto`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('location-loss', e.target.textContent || '')}
                onInput={onFormatUpdate}
              >
                {mergedFieldData['location-loss']}
              </td>
            </tr>
            <tr>
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed" style={{ color: '#404040' }}>I.</td>
              <td className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed" style={{ color: '#404040' }}>Nature of loss</td>
              <td className="border-r border-gray-400 text-center font-semibold font-roboto-condensed" style={{ color: '#404040' }}>:</td>
              <td
                className={`px-2 ${getFieldHighlightClass('nature-loss')} focus:outline-blue-500 font-semibold font-roboto`}
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) => onFieldChange('nature-loss', e.target.textContent || '')}
                onInput={onFormatUpdate}
                style={{ color: '#800020' }}
              >
                {mergedFieldData['nature-loss']}
              </td>
            </tr>
          </tbody>
        </table>

        <div
          className="w-full border border-gray-400 mt-1 px-1.5 py-[2mm] text-[11pt] bg-gray-0 min-h-[50px] focus:outline-blue-500 font-['Times_New_Roman']"
          contentEditable={!readOnly}
          suppressContentEditableWarning
          onFocus={(e) => onFocus(e.target as HTMLElement)}
          onBlur={(e) => onFieldChange('notes-box-1', e.target.textContent || '')}
          onInput={onFormatUpdate}
          style={{ whiteSpace: 'pre-wrap', lineHeight: 1, color: '#505050' }}
          dangerouslySetInnerHTML={{
            __html: mergedFieldData['notes-box-1']
              .replace(/'Subject-Matter'/g, '<strong>\'Subject-Matter\'</strong>')
              .replace(/'Peril'/g, '<strong>\'Peril\'</strong>')
              .replace(/'Loss'/g, '<strong>\'Loss\'</strong>')
              .replace(/warranties & clauses/g, '<strong>warranties & clauses</strong>')
              .replace(/6 P's/g, '<strong>6 P\'s</strong>')
          }}
        />

        {/* Watermark - Bottom Left (17mm from left edge) */}
        <div className="absolute bottom-1 left-0">
        </div>

        {/* Page Number - Bottom Right */}
        {/* <div className="absolute bottom-1 right-1 text-[10pt] font-semibold font-roboto-condensed">Page-1</div> */}
      
      </div>
      </fieldset>
    </div>
  );
}));

AboutClaimPage.displayName = 'AboutClaimPage';

export default AboutClaimPage;