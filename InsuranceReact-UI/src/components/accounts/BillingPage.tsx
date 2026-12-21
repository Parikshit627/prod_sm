import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store/store';
import { Button } from '../ui/button';
import { toast } from 'sonner@2.0.3';
import { QRCodeSVG } from 'qrcode.react';
import axios from 'axios';
import { miscIntimationService } from '../../MiscModule/services/misc-intimation-service';
import { miscReportService } from '../../MiscModule/services/misc-report-service';
import { miscBillingService } from '../../MiscModule/services/misc-billing-service';
import { downloadPdfFromBase64 } from '../../MiscModule/helperFunction/pdfGenerator';
import { updateFileBase64 } from '../../store/slices/fileInfoSlice';
import {
  ItemRow,
  StateInfo,
  AddressData,
  defaultInvoiceItems,
  billingConfig,
  consignerData,
  generateInvoiceNumber,
  sampleUserData,
  sampleSelectedCase,
  sampleFormData
} from '../DummyData/BillingDummyData';
import {
  formatVal,
  parseVal,
  calculateInvoiceTotals,
  recalculateItemTotals,
  toWordsIndian,
  createNewItemRow,
  recalculateAllItems,
  generateInvoiceCSV,
  downloadFile,
  generateInvoiceHTML,
  formatDateIndian,
  validateInvoiceItems,
  sanitizeFilename
} from '../helperFunctions/billingHelperFunctions';
// Import CSS as string constant - single source of truth for both UI and HTML export
import { BILLING_PAGE_CSS } from '../htmlStyles/BillingPageCSS';
import { miscInspectionService } from '../../MiscModule/services/misc-inspection-service';
interface BillingPageProps {
  onNavigate: (section: string) => void;
  user?: any; // Optional - will use sampleUserData if not provided
  selectedCase?: any; // Optional - will use sampleSelectedCase if not provided
  formData?: any; // Optional - will use sampleFormData if not provided
}

export function BillingPage({ onNavigate, user, selectedCase, formData }: BillingPageProps) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [currentTab, setCurrentTab] = useState('motor');
  const [taxEnabled, setTaxEnabled] = useState(true);
  const pageContainerRef = useRef<HTMLDivElement>(null);

  // Success modal state
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successInvoiceNo, setSuccessInvoiceNo] = useState('');
  const [invoiceReceiverPan, setInvoiceReceiverPan] = useState('');

  // Redux state for company logo
  const companyRegistration = useSelector((state: RootState) => state.companyRegistration);
  console.log('[BillingPage] Render - Redux companyRegistration:', companyRegistration);

  // Use dummy data if props are not provided (for standalone testing)
  const activeUser = user || sampleUserData;
  const activeCaseData = selectedCase || sampleSelectedCase;
  const activeFormData = formData || sampleFormData;

  const [intimationDetails, setIntimationDetails] = useState<any>(null);
  const [deputingOfficeDetails, setDeputingOfficeDetails] = useState<any>(null);
  const [underwritingOfficeDetails, setUnderwritingOfficeDetails] = useState<any>(null);
  const [registrationDetails, setRegistrationDetails] = useState<any>(null);
  const [invoiceNo, setInvoiceNo] = useState('');
  const [isInvoiceLoaded, setIsInvoiceLoaded] = useState(false);
  const [invoiceDate, setInvoiceDate] = useState('');



  // Fetch registration details (consigner and payment info) from localStorage
  useEffect(() => {
    const fetchRegistrationDetails = async () => {
      console.log('[BillingPage] fetchRegistrationDetails - Starting to fetch registration details');

      // Get userName and companyRegGenId from localStorage
      const userName = localStorage.getItem('userName') || '';
      const companyRegGenId = localStorage.getItem('companyGenId') || '';

      console.log('[BillingPage] userName from localStorage:', userName);
      console.log('[BillingPage] companyRegGenId from localStorage:', companyRegGenId);

      if (!userName || !companyRegGenId) {
        console.warn('[BillingPage] userName or companyRegGenId not found in localStorage');
        return;
      }

      try {
        console.log('[BillingPage] Calling findRegistrationDetails API');
        const registrationResponse = await miscReportService.findRegistrationDetails({
          userName,
          companyRegGenId,
        });

        console.log('[BillingPage] Registration Details Response:', registrationResponse);
        console.log('[BillingPage] Registration Details Response Type:', typeof registrationResponse);
        console.log('[BillingPage] Registration Details Response Keys:', Object.keys(registrationResponse || {}));

        if (registrationResponse && registrationResponse.data) {
          // Set state to registrationResponse.data (which contains registered and companyRegistered)
          setRegistrationDetails(registrationResponse.data);
          console.log('[BillingPage] State set with registrationDetails:', registrationResponse.data);
          console.log('[BillingPage] Registered User Details:', registrationResponse.data.registered);
          console.log('[BillingPage] Company Registered Details:', registrationResponse.data.companyRegistered);

          // Update consigner state code from registration details
          if (registrationResponse.data.companyRegistered?.stateCode) {
            const stateCode = String(registrationResponse.data.companyRegistered.stateCode).padStart(2, '0');
            setConsignerStateCode(stateCode);
            console.log('[BillingPage] ✓ Consigner State Code updated from registration:', stateCode);
          }
        } else {
          console.warn('[BillingPage] No registration response data received');
        }
      } catch (error) {
        console.error('[BillingPage] Error fetching registration details:', error);
        toast.error('Failed to load registration details');
      }
    };

    fetchRegistrationDetails();
  }, []);


  const getOfficeLabel = (type: string) => {
    switch (type) {
      case 'deputingOffice':
        return 'Deputing Office Name';
      case 'underwritingOffice':
        return 'Underwriting Office Name';
      case 'insured':
        return 'Insured Name';
      case 'headOffice':
        return 'Head Office Name';
      default:
        return 'Office Name';
    }
  };

  // Fetch cattle intimation details and office details on mount
  useEffect(() => {
    const fetchIntimationData = async () => {
      console.log('[BillingPage] fetchIntimationData - Starting to fetch API data');

      // Get cattleIntimationGenId and refNo from URL params
      const cattleIntimationGenId = searchParams.get('cattleIntimationGenId');
      const refNo = searchParams.get('refNo');

      // kishore 09-12-2026 - 
      const inspectionGenId = searchParams.get('inspectionGenId');

if (inspectionGenId) {
  try {
    const piDetailsResponse = await miscInspectionService.getInspectionDetails(
      Number(inspectionGenId)
    );

    if (piDetailsResponse?.data) {
      const d = piDetailsResponse.data;
      const savedForm = JSON.parse(localStorage.getItem('surveymaster_billing_form') || '{}');

      const insurerFullName =
        d.assigningBankName || d.insurerName || savedForm.companyName || '';
      const insurerOfficeAddress =
        d.assigningBankAddress || d.ownerAddress || '';

      setIntimationDetails({
        insurerName: insurerFullName,
        deputingOffice: d.deputingOffice || '',
        underwritingOffice: d.underwritingOffice || '',
        refNo: d.metaData?.referenceNo || d.referenceNo || refNo || '',
        insuredName: d.ownerName || '',
        insuredAddress: d.ownerAddress || '',
        policyNo: d.policyNo || '-',
        policyStart: d.policyStartDate || '',
        claimNo: d.claimNo || '-',
        dateLoss: d.assignmentDate || d.createdDtm || '',
        assetDetail:
          d.registrationNumber ||
          d.vehicleNo ||
          searchParams.get('assetDetail') ||
          '',
        estimatedAmount: 0,
        provisionalAmount: 0,
      });

      // If deputingOffice code exists on the record, fetch from master API dynamically
      if (d.deputingOffice) {
        const officeRes = await miscIntimationService.getAllClaimProcessingOffice({
          officeCode: d.deputingOffice,
        });
        if (officeRes?.data?.length > 0) {
          const office = officeRes.data[0];
          setDeputingOfficeDetails({
            insurerName: office.insurer_name || insurerFullName,
            office_code: office.office_code,
            office_name: office.office_name,
            pan: office.pan || '',
            address: office.address,
            gstn: office.gstn,
            state: office.state,
            state_code: String(office.state_code || '').padStart(2, '0'),
            city: office.city,
            pincode: office.pincode,
          });
          return;
        }
      }

      // Otherwise populate dynamically from the PI record + Review Details form + billingConfig
      const stateName = savedForm.state || '';
      const matchedState = Object.entries(billingConfig.stateCodes || {}).find(
        ([, info]: [string, any]) =>
          info?.name?.toLowerCase() === stateName.toLowerCase()
      );

      setDeputingOfficeDetails({
        insurerName: insurerFullName,
        office_code: d.assigningBank || '',
        office_name: savedForm.officeName || d.branch || '',
        pan: '',
        address: insurerOfficeAddress,
        gstn: savedForm.gstnNo || '',
        state: stateName,
        state_code: matchedState ? String(matchedState[0]).padStart(2, '0') : '',
        city: '',
        pincode: '',
      });
    }
  } catch (error) {
    console.error('[BillingPage] Error fetching PI inspection details:', error);
    toast.error('Failed to load PI/Valuation case details');
  }
  return;
}
      // kishore 09-12-2026 - end

      console.log('[BillingPage] cattleIntimationGenId from URL:', cattleIntimationGenId);
      console.log('[BillingPage] refNo from URL:', refNo);

      // If cattleIntimationGenId is null, use invoice data from getInvoiceByReference API
      if (!cattleIntimationGenId) {
        console.log('[BillingPage] No cattleIntimationGenId found - will fetch data from invoice API');

        if (!refNo) {
          console.warn('[BillingPage] No refNo found in URL params when cattleIntimationGenId is null');
          return;
        }

        // Get companyGenId from localStorage
        const companyGenId = localStorage.getItem('companyGenId') || '';
        console.log('[BillingPage] companyGenId from localStorage:', companyGenId);

        if (!companyGenId) {
          console.warn('[BillingPage] companyGenId not found in localStorage');
          toast.error('Company ID not found. Please login again.');
          return;
        }

        try {
          console.log('[BillingPage] Calling getInvoiceByReference API to fetch intimation data');
          const invoiceResponse = await miscBillingService.getInvoiceByReference({
            companyGenId,
            referenceNumber: refNo,
          });

          console.log('[BillingPage] Invoice API Response:', invoiceResponse);

          if (invoiceResponse.data &&
  invoiceResponse.data.invoices &&
  invoiceResponse.data.invoices.length > 0
) {
            const invoiceData = invoiceResponse.data.invoices[0];
            console.log('[BillingPage] Invoice Data (first element):', invoiceData);

            // Map invoice data to intimation details format
            const mappedIntimationDetails = {
              insurerName: invoiceData.receiver?.insurerName || '',
              deputingOffice: invoiceData.receiver?.officeCode || '',
              underwritingOffice: invoiceData.consignee?.officeCode || '',
              // Fields from insuranceInfo
              refNo: invoiceData.insuranceInfo?.reportRefNumber || invoiceData.referenceNumber || '',
              insuredName: invoiceData.insuranceInfo?.insuredName || '',
              policyNo: invoiceData.insuranceInfo?.policyNumber || '',
              policyStart: invoiceData.insuranceInfo?.policyStartDate || '',
              claimNo: invoiceData.insuranceInfo?.claimNumber || '',
              dateLoss: invoiceData.insuranceInfo?.dateOfLoss || '',
              // Fields from invoice top-level
              assetDetail: invoiceData.subjectMatter || '',
              estimatedAmount: invoiceData.estimate || 0,
              provisionalAmount: invoiceData.assessment || 0,
            };

            console.log('[BillingPage] Mapped intimation details from invoice:', mappedIntimationDetails);
            setIntimationDetails(mappedIntimationDetails);

            // Map receiver data to deputingOfficeDetails format
            if (invoiceData.receiver) {
              const mappedDeputingOffice = {
                insurerName: invoiceData.receiver.insurerName || '',
                office_code: invoiceData.receiver.officeCode || '',
                office_name: invoiceData.receiver.officeName || '',
                pan: invoiceData.receiver.pan || '',
                address: invoiceData.receiver.address || '',
                gstn: invoiceData.receiver.gstn || '',
                state: invoiceData.receiver.state || '',
                state_code: String(invoiceData.receiver.stateCode || '').padStart(2, '0'),
                city: '', // Not available in invoice data
                pincode: '', // Not available in invoice data
              };

              console.log('[BillingPage] Mapped deputing office from invoice receiver:', mappedDeputingOffice);
              setDeputingOfficeDetails(mappedDeputingOffice);
            }

            // Map consignee data to underwritingOfficeDetails format
            if (invoiceData.consignee) {
              const mappedUnderwritingOffice = {
                insurerName: invoiceData.consignee.insurerName || '',
                office_code: invoiceData.consignee.officeCode || '',
                office_name: invoiceData.consignee.officeName || '',
                address: invoiceData.consignee.address || '',
                pan: invoiceData.consignee.pan || '',
                gstn: invoiceData.consignee.gstn || '',
                state: invoiceData.consignee.state || '',
                state_code: invoiceData.consignee.stateCode || '',
                city: '', // Not available in invoice data
                pincode: '', // Not available in invoice data
              };

              console.log('[BillingPage] Mapped underwriting office from invoice consignee:', mappedUnderwritingOffice);
              setUnderwritingOfficeDetails(mappedUnderwritingOffice);
            }

            toast.success('Data loaded from invoice successfully!');
          } else {
            console.warn('[BillingPage] No invoice data found in response');
            toast.warning('No invoice data found');
          }
        } catch (error) {
          console.error('[BillingPage] Error fetching invoice data:', error);
          toast.error('Failed to load invoice data');
        }

        return;
      }
      try {
        const intimationResponse = await miscIntimationService.getCattleIntimationDetails({
          cattleIntimationGenId: Number(cattleIntimationGenId),
        });

        console.log('[BillingPage] Step 1 Response - Cattle Intimation Details:', intimationResponse);

        if (intimationResponse.data) {
          setIntimationDetails(intimationResponse.data);

          const deputingOffice = intimationResponse.data.deputingOffice;
          const underwritingOffice = intimationResponse.data.underwritingOffice;
          if (deputingOffice) {
            const deputingOfficeResponse = await miscIntimationService.getAllClaimProcessingOffice({
              officeCode: deputingOffice,
            });
            if (deputingOfficeResponse.data && deputingOfficeResponse.data.length > 0) {
              const officeDetail = deputingOfficeResponse.data[0];
              const mappedOffice = {
                insurerName: officeDetail.insurer_name,
                office_code: officeDetail.office_code,
                office_name: officeDetail.office_name,
                address: officeDetail.address,
                gstn: officeDetail.gstn,
                state: officeDetail.state,
                state_code: String(officeDetail.state_code).padStart(2, '0'),
                city: officeDetail.city,
                pincode: officeDetail.pincode,
              };

              setDeputingOfficeDetails(mappedOffice);
            }
          }
          if (underwritingOffice) {
            const underwritingOfficeResponse = await miscIntimationService.getAllUnderWritingOffice({
              officeCode: underwritingOffice,
            });
            if (underwritingOfficeResponse.data && underwritingOfficeResponse.data.length > 0) {
              const officeDetail = underwritingOfficeResponse.data[0];
              setUnderwritingOfficeDetails(officeDetail);
            }
          }
        }
      } catch (error) {
        console.error('[BillingPage] Error fetching intimation data:', error);
        toast.error('Failed to load case details');
      }
    };

    fetchIntimationData();
  }, [searchParams]);
  useEffect(() => {
    const fetchInvoiceData = async () => {
      const invoiceNo = searchParams.get('invoiceNo');
      const refNo = searchParams.get('refNo');
      if (!invoiceNo || invoiceNo.trim() === '') {
        return;
      }
      const companyGenId = localStorage.getItem('companyGenId') || '';
      if (!companyGenId) {
        console.warn('[BillingPage] companyGenId not found in localStorage');
        toast.error('Company ID not found. Please login again.');
        return;
      }

      try {
        const invoiceResponse = await miscBillingService.getInvoiceByReference({
          companyGenId,
          referenceNumber: refNo || undefined,
        });
        if (invoiceResponse.data && invoiceResponse.data.invoices && invoiceResponse.data.invoices.length > 0) {
          const invoiceData = invoiceResponse.data.invoices[0];
          setInvoiceDate(invoiceData.date || '');
console.log('Invoice Date =>', invoiceData.date);
          const mapApiFormatToType = (apiFormat: string): string => {
            switch (apiFormat) {
              case 'Deputing-office':
                return 'deputingOffice';
              case 'Underwriting-office':
                return 'underwritingOffice';
              case 'Insured':
                return 'insured';
              case 'Head-office':
                return 'headOffice';
              default:
                return 'deputingOffice';
            }
          };
          setBillToType(mapApiFormatToType(invoiceData.billToOption));
          setShipToType(mapApiFormatToType(invoiceData.shippedToOption));
          if (invoiceData.items && invoiceData.items.length > 0) {
            const formattedItems: ItemRow[] = invoiceData.items.map((item: any) => ({
              description: item.description || '',
              sac: item.hsn || '9971',
              qty: item.qty || 1,
              price: item.price || 0,
              taxable: item.taxable || 0,
              gst: `${item.gst || '18'}%`,
              amount: item.total || 0,
            }));
            setItems(formattedItems);
          }
          if (invoiceResponse.data && invoiceResponse.data.invoices && invoiceResponse.data.invoices.length > 0) {
            const invoiceData = invoiceResponse.data.invoices[0];

            setIsInvoiceLoaded(true); // ✅ IMPORTANT
          }
          if (invoiceData.receiver) {
            const receiverAddress: AddressData = {
              name: invoiceData.receiver.insurerName,
              officeName: invoiceData.receiver.officeName,
              officeCode: invoiceData.receiver.officeCode,
              address: invoiceData.receiver.address,
              district: `${invoiceData.receiver.state}`,
              pan: invoiceData.receiver.pan || 'NA',
              gstin: invoiceData.receiver.gstn,
              stateCode: invoiceData.receiver.stateCode.toString(),
            };
            setBillToAddress(receiverAddress);
            console.log('[BillingPage] Bill To Address set:', receiverAddress);
          }

          if (invoiceData.receiver) {
            setInvoiceReceiverPan(invoiceData.receiver.pan || '');

            const receiverAddress: AddressData = {
              name: invoiceData.receiver.insurerName,
              officeName: invoiceData.receiver.officeName,
              officeCode: invoiceData.receiver.officeCode,
              address: invoiceData.receiver.address,
              district: `${invoiceData.receiver.state}`,
              pan: invoiceData.receiver.pan || '',
              gstin: invoiceData.receiver.gstn,
              state: invoiceData.receiver.state,
              stateCode: invoiceData.receiver.stateCode.toString(),
            };

            setBillToAddress(receiverAddress);
          }

          if (invoiceData.consignee) {
            const consigneeAddress: AddressData = {
              name: invoiceData.consignee.insurerName,
              officeName: invoiceData.consignee.officeName,
              officeCode: invoiceData.consignee.officeCode,
              address: invoiceData.consignee.address,
              district: `${invoiceData.consignee.state}`,
              pan: invoiceData.consignee.pan || '',
              gstin: invoiceData.consignee.gstn,
              stateCode: invoiceData.consignee.stateCode.toString(),
            };
            setShipToAddress(consigneeAddress);
            console.log('[BillingPage] Ship To Address set:', consigneeAddress);
          }

          toast.success('Invoice data loaded successfully!');
        } else {
          console.warn('[BillingPage] No invoice data found in response');
          toast.warning('No invoice data found');
        }
      } catch (error) {
        console.error('[BillingPage] Error fetching invoice data:', error);
        toast.error('Failed to load invoice data');
      }
    };

    fetchInvoiceData();
  }, [searchParams]);

  const [items, setItems] = useState<ItemRow[]>(defaultInvoiceItems);
  const [showEnhancedFeatures, setShowEnhancedFeatures] = useState(false);
  const [billToType, setBillToType] = useState('deputingOffice');
  const [shipToType, setShipToType] = useState('deputingOffice');

  const [billToAddress, setBillToAddress] = useState(billingConfig.addressData.deputingOffice);
  const [shipToAddress, setShipToAddress] = useState(billingConfig.addressData.deputingOffice);
  const [consignerStateCode, setConsignerStateCode] = useState(billingConfig.defaultConsignerStateCode);

  // TODO: Generate from database sequence
  const [invoiceSequence] = useState(1); // This will come from database
  const [invNo] = useState(generateInvoiceNumber(billingConfig.defaultInvoicePrefix, invoiceSequence));
  const [invDate] = useState(() => {
  const date = new Date();
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
});

  const totals = calculateInvoiceTotals(items, taxEnabled, shipToAddress.stateCode, billToAddress.stateCode);
  const normalizeStateCode = (code: any) => {
    return String(code ?? '').trim().padStart(2, '0');
  };
  const isSameState =
    normalizeStateCode(billToAddress.stateCode) ===
    normalizeStateCode(shipToAddress.stateCode);

  const updateItem = (index: number, field: keyof ItemRow, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };

    // Recalculate
    const qty = parseVal(newItems[index].qty);
    const price = parseVal(newItems[index].price);
    const taxable = qty * price;
    const taxRate = taxEnabled ? billingConfig.taxRate : 0;
    const taxAmt = taxable * taxRate / 100;
    const lineTotal = taxable + taxAmt;

    newItems[index].taxable = taxable;
    newItems[index].gst = taxEnabled ? `${billingConfig.taxRate}%` : '0%';
    newItems[index].amount = lineTotal;

    setItems(newItems);
  };

  const addRow = () => {
    const newRow: ItemRow = createNewItemRow(taxEnabled);
    setItems([...items, newRow]);
    toast.success('New row added');
  };

  const deleteRow = (index: number) => {
    if (items.length === 1) {
      toast.error('At least one item is required');
      return;
    }
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
    toast.success('Row deleted');
  };

  const clearAllRows = () => {
    if (confirm('Are you sure you want to clear all items?')) {
      setItems([
        { description: '', sac: '9971', qty: 1, price: 0, taxable: 0, gst: taxEnabled ? '18%' : '0%', amount: 0 }
      ]);
      toast.success('All rows cleared');
    }
  };

  const toggleTax = () => {
    const newTaxEnabled = !taxEnabled;
    setTaxEnabled(newTaxEnabled);
    const updatedItems = recalculateAllItems(items, newTaxEnabled);

    setItems(updatedItems);
    toast.success(newTaxEnabled ? 'Tax enabled' : 'Tax disabled');
  };

  const handlePrint = () => {
    window.print();
    toast.info('Print dialog opened');
  };

  const downloadHTML = () => {
    if (!pageContainerRef.current) {
      toast.error('Invoice container not found!');
      return;
    }

    const clonedContainer = pageContainerRef.current.cloneNode(true) as HTMLElement;
    const noPrintElements = clonedContainer.querySelectorAll('.no-print');
    noPrintElements.forEach(el => el.remove());
    const inputs = clonedContainer.querySelectorAll('input');
    inputs.forEach(input => {
      const span = document.createElement('span');
      span.textContent = input.value;
      span.className = input.className;
      input.parentNode?.replaceChild(span, input);
    });

    // Build complete HTML document
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice ${invNo}</title>
  <style>
    ${BILLING_PAGE_CSS}
  </style>
</head>
<body>
  ${clonedContainer.outerHTML}
</body>
</html>`;

    // Create blob and download
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `invoice-${invNo.replace(/\//g, '-')}.html`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success('HTML file downloaded successfully!');
  };

  const generateAndDownloadPDF = async () => {
    if (!pageContainerRef.current) {
      toast.error('Invoice container not found!');
      return;
    }

    toast.info('Generating PDF... Please wait');

    try {
      // Clone the invoice container
      const clonedContainer = pageContainerRef.current.cloneNode(true) as HTMLElement;

      // Remove all no-print elements from cloned content
      const noPrintElements = clonedContainer.querySelectorAll('.no-print');
      noPrintElements.forEach(el => el.remove());

      // Convert input values to text content for static HTML
      const inputs = clonedContainer.querySelectorAll('input');
      inputs.forEach(input => {
        const span = document.createElement('span');
        span.textContent = input.value;
        span.className = input.className;
        input.parentNode?.replaceChild(span, input);
      });

      // Build complete HTML document
      const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice ${invNo}</title>
  <style>
    ${BILLING_PAGE_CSS}
  </style>
</head>
<body>
  ${clonedContainer.outerHTML}
</body>
</html>`;

      // Create HTML file blob
      const htmlBlob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });

      // Create FormData to send to backend
      const formData = new FormData();
      const htmlFile = new File([htmlBlob], `invoice-${invNo.replace(/\//g, '-')}.html`, { type: 'text/html' });
      formData.append('html_file', htmlFile);
      formData.append('output_name', `invoice-${invNo.replace(/\//g, '-')}`);

      // Send to backend for PDF conversion
      const response = await axios.post(
        'http://localhost:8000/html-to-pdf',
        formData,
        {
          responseType: 'blob', // Important: receive binary data
        }
      );

      // Create PDF blob from response
      const pdfBlob = new Blob([response.data], {
        type: 'application/pdf',
      });

      const url = window.URL.createObjectURL(pdfBlob);

      // Option 1: Open in new tab for viewing/printing
      window.open(url, '_blank');

      // Option 2: Auto-download the PDF
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${invNo.replace(/\//g, '-')}.pdf`;
      link.click();

      // Clean up
      window.URL.revokeObjectURL(url);

      toast.success('PDF generated and downloaded successfully!');
    } catch (error) {
      console.error('PDF generation failed:', error);

      if (axios.isAxiosError(error)) {
        if (error.code === 'ERR_NETWORK') {
          toast.error('Cannot connect to PDF service. Please ensure backend is running on http://localhost:8000');
        } else if (error.response?.status === 404) {
          toast.error('PDF conversion endpoint not found. Please check backend configuration.');
        } else {
          toast.error(`PDF generation failed: ${error.message}`);
        }
      } else {
        toast.error('An unexpected error occurred during PDF generation');
      }
    }
  };

  const downloadCSV = () => {
    const csvContent = generateInvoiceCSV(items);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `invoice-${invNo.replace(/\//g, '-')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('CSV file downloaded');
  };

  const generateInvoice = async () => {
    console.log('[BillingPage] generateInvoice - Starting invoice generation');

    // Validate that we have all required data
    if (!registrationDetails) {
      console.error('[BillingPage] No registration details available');
      toast.error('Registration details not loaded. Please refresh the page.');
      return;
    }

    if (!intimationDetails) {
      console.error('[BillingPage] No intimation details available');
      toast.error('Case details not loaded. Please refresh the page.');
      return;
    }

    try {
      // Get userId and companyGenId from localStorage
      const userId = localStorage.getItem('userName') || '';
      const companyGenId = localStorage.getItem('companyGenId') || '';
      const refNo = searchParams.get('refNo') || '';
      const mapTypeToApiFormat = (type: string): string => {
        console.log('[BillingPage] Mapping type:', type);
        switch (type) {
          case 'deputingOffice':
            return 'Deputing-office';
          case 'underwritingOffice':
            return 'Underwriting-office';
          case 'insured':
            return 'Insured';
          case 'headOffice':
            return 'Head-office';
          default:
            return 'Deputing-office';
        }
      };

      // Helper function to get office info for receiver/consignee
      const getOfficeInfo = (type: string, isConsignee: boolean = false) => {
        console.log('[BillingPage] Getting office info for type:', type, 'isConsignee:', isConsignee);

        if (type === 'deputingOffice' && deputingOfficeDetails) {
          // Receiver has pan and gst fields BEFORE city and pincode, consignee doesn't have them at all
          if (!isConsignee) {
            return {
              insurerName: deputingOfficeDetails.insurerName || '',
              officeCode: deputingOfficeDetails.office_code || '',
              officeName: deputingOfficeDetails.office_name || '',
              address: deputingOfficeDetails.address || '',
              gstn: deputingOfficeDetails.gstn || '',
              state: deputingOfficeDetails.state || '',
              stateCode: String(deputingOfficeDetails.state_code || '').padStart(2, '0'),
              pan: deputingOfficeDetails.pan || '',
              gst: '',
              city: deputingOfficeDetails.city || '',
              pincode: parseInt(deputingOfficeDetails.pincode) || 0,
            };
          }
          return {
            insurerName: deputingOfficeDetails.insurerName || '',
            officeCode: deputingOfficeDetails.office_code || '',
            officeName: deputingOfficeDetails.office_name || '',
            address: deputingOfficeDetails.address || '',
            pan: deputingOfficeDetails.pan || '',
            gstn: deputingOfficeDetails.gstn || '',
            state: deputingOfficeDetails.state || '',
            stateCode: String(deputingOfficeDetails.state_code || '').padStart(2, '0'),
            city: deputingOfficeDetails.city || '',
            pincode: parseInt(deputingOfficeDetails.pincode) || 0,
          };
        }

        if (type === 'underwritingOffice' && underwritingOfficeDetails) {
          // Receiver has pan and gst fields BEFORE city and pincode, consignee doesn't have them at all
          if (!isConsignee) {
            return {
              insurerName: underwritingOfficeDetails.insurerName || '',
              officeCode: underwritingOfficeDetails.office_code || '',
              officeName: underwritingOfficeDetails.office_name || '',
              address: underwritingOfficeDetails.address || '',
              gstn: underwritingOfficeDetails.gstn || '',
              state: underwritingOfficeDetails.state || '',
              stateCode: String(underwritingOfficeDetails.state_code || '').padStart(2, '0'),
              pan: underwritingOfficeDetails.pan || '',
              gst: '',
              city: underwritingOfficeDetails.city || '',
              pincode: parseInt(underwritingOfficeDetails.pincode) || 0,
            };
          }
          return {
            insurerName: underwritingOfficeDetails.insurerName || '',
            officeCode: underwritingOfficeDetails.office_code || '',
            officeName: underwritingOfficeDetails.office_name || '',
            address: underwritingOfficeDetails.address || '',
            gstn: underwritingOfficeDetails.gstn || '',
            state: underwritingOfficeDetails.state || '',
            stateCode: String(underwritingOfficeDetails.state_code || '').padStart(2, '0'),
            city: underwritingOfficeDetails.city || '',
            pincode: parseInt(underwritingOfficeDetails.pincode) || 0,
          };
        }
        if (!isConsignee) {
          return {
            insurerName: intimationDetails.insurerName || '',
            officeCode: '',
            officeName: intimationDetails.insuredName || '',
            address: intimationDetails.insuredAddress || '',
            gstn: intimationDetails.insuredGSTN || '',
            state: '',
            stateCode: '',
            pan: intimationDetails.insuredPAN || '',
            gst: '',
            city: '',
            pincode: 0,
          };
        }
        return {
          insurerName: intimationDetails.insurerName || '',
          officeCode: '',
          officeName: intimationDetails.insuredName || '',
          address: intimationDetails.insuredAddress || '',
          gstn: intimationDetails.insuredGSTN || '',
          state: '',
          stateCode: '',
          city: '',
          pincode: 0,
        };
      };
      const consigner = {
        name: registrationDetails.companyRegistered?.fullName || '',
        address: `${registrationDetails.companyRegistered?.location || ''}${registrationDetails.companyRegistered?.landMark ? `, ${registrationDetails.companyRegistered.landMark}` : ''}, ${registrationDetails.companyRegistered?.district || ''}, ${registrationDetails.companyRegistered?.state || ''}, ${registrationDetails.companyRegistered?.pinCode || ''}`,
        email: registrationDetails.companyRegistered?.emailId || '',
        contact: registrationDetails.registered?.fullName || '',
        phone: parseInt(registrationDetails.companyRegistered?.phoneNo) || 0,
        gstin: registrationDetails.companyRegistered?.gstNumber || '',
        state: registrationDetails.companyRegistered?.state || '',
        stateCode: String(registrationDetails.companyRegistered?.stateCode || '').padStart(2, '0'),
      };

      console.log('[BillingPage] Consigner data:', consigner);

      // Build receiver and consignee objects
      const receiver = getOfficeInfo(billToType, false);
      const consignee = getOfficeInfo(shipToType, true);

      console.log('[BillingPage] Receiver data:', receiver);
      console.log('[BillingPage] Consignee data:', consignee);

      // Helper function to format date to YYYY-MM-DD
      const formatDateForAPI = (dateString: string): string => {
        if (!dateString) return '';
        try {
          const date = new Date(dateString);
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          return `${year}-${month}-${day}`;
        } catch (error) {
          console.error('[BillingPage] Error formatting date:', error);
          return dateString;
        }
      };

      // Build insurance info object
      const insuranceInfo = {
        reportRefNumber: refNo,
        insuredName: intimationDetails.insuredName || '',
        policyNumber: intimationDetails.policyNo || '',
        policyStartDate: formatDateForAPI(intimationDetails.policyStart || ''),
        claimNumber: intimationDetails.claimNo || '',
        dateOfLoss: formatDateForAPI(intimationDetails.dateLoss || ''),
        surveyor: registrationDetails.registered?.fullName || '',
        asset: intimationDetails.assetDetail || '',
      };

      console.log('[BillingPage] Insurance info:', insuranceInfo);

      // Map items to API format (convert sac to hsn, remove gst %)
      const apiItems = items.map((item, index) => ({
        id: index + 1,
        description: item.description,
        hsn: item.sac,
        qty: item.qty,
        price: item.price,
        taxable: item.taxable,
        gst: item.gst.replace('%', ''),
        total: item.amount,
      }));

      const paymentInfo = `${registrationDetails.companyRegistered?.fullName || ''}<br>Account: ${registrationDetails.companyRegistered?.accountNumber || ''}<br>Bank: ${registrationDetails.companyRegistered?.bankName || ''}<br>IFSC: ${registrationDetails.companyRegistered?.ifscCode || ''}`;


      const inspectionGenId = searchParams.get('inspectionGenId');

      const invoiceRequest = {
        userId,
        companyGenId,
        invoiceNo: invoiceNo || null,
        date: invoiceDate || invDate,
        referenceNumber: refNo,
        subjectMatter: intimationDetails.assetDetail || '',
        billToOption: mapTypeToApiFormat(billToType),
        shippedToOption: mapTypeToApiFormat(shipToType),
        invoiceType: inspectionGenId ? 'pi' : 'cattle',
        consigner,
        receiver,
        consignee,
        insuranceInfo,
        estimate: parseFloat(intimationDetails?.estimatedAmount || '0') || 0,
        assessment: parseFloat(intimationDetails?.provisionalAmount || '0') || 0,
        items: apiItems,
        subtotal: totals.subtotal,
        sgst: totals.sgst,
        cgst: totals.cgst,
        igst: totals.igst,
        totalValue: totals.grand,
        roundoff: Math.round(totals.grand),
        totalValueWords: toWordsIndian(Math.round(totals.grand)),
        paymentInfo,
        fileData: null,
        letterType: 'Bill Invoice',
        insurenceGenId: inspectionGenId || searchParams.get('cattleIntimationGenId') || intimationDetails?.cattleIntimationGenId || '',
      };

      toast.info('Generating invoice... Please wait');

      const response = await miscBillingService.saveInvoice(invoiceRequest);

      if (response && response.httpStatus === 'OK') {
        if (inspectionGenId) {
          // ===== PI & VALUATION FLOW (EXACT MIRROR OF CATTLE DMS + PDF DOWNLOAD) =====
          try {
            await miscInspectionService.updateInspectionStatus({
              inspectionGenId: Number(inspectionGenId),
              referenceNo: refNo,
              status: 26, // CLOSED_STATUS
              updatedBy: userId,
            });

            if (!pageContainerRef.current) {
              console.error('[BillingPage] pageContainerRef is null, cannot generate HTML');
              toast.warning('Invoice saved but HTML generation failed');
            } else {
              const generatedNo = response.data?.invoiceNo || invNo;
              const clonedContainer = pageContainerRef.current.cloneNode(true) as HTMLElement;

              const noPrintElements = clonedContainer.querySelectorAll('.no-print');
              noPrintElements.forEach(el => el.remove());

              const inputs = clonedContainer.querySelectorAll('input');
              inputs.forEach(input => {
                const span = document.createElement('span');
                span.textContent = input.value;
                span.className = input.className;
                input.parentNode?.replaceChild(span, input);
              });

              const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice ${generatedNo}</title>
  <style>
    ${BILLING_PAGE_CSS}
  </style>
</head>
<body>
  ${clonedContainer.outerHTML}
</body>
</html>`;
              const htmlBlob = new Blob([htmlContent], { type: 'text/html' });

              toast.info('Uploading invoice HTML to server...', { duration: 2000 });

              const reportResponse = await miscInspectionService.saveInspectionReport({
                file: htmlBlob,
                inspectionGenId: Number(inspectionGenId),
                docName: 'Invoice_report',
              });

              if (reportResponse?.data?.docUuid) {
                const docUuid = reportResponse.data.docUuid;
                const referenceNo = reportResponse.data.referenceNo;
                toast.info('Fetching PDF from server...', { duration: 2000 });

                const pdfResponse = await miscReportService.getFileByReferenceNoAndUid({
                  uuid: docUuid,
                  referenceNo: referenceNo,
                  uploadType: 'report',
                });

                const base64Data = pdfResponse?.data?.base64Data;
                if (base64Data) {
                  const pdfFilename = `invoice-${generatedNo.replace(/\//g, '-')}.pdf`;
                  const base64WithPrefix = `data:application/pdf;base64,${base64Data}`;
                  downloadPdfFromBase64(base64WithPrefix, pdfFilename, true);
                  toast.success(`PDF downloaded: ${pdfFilename}`, { duration: 3000 });
                } else {
                  toast.warning('PDF fetched but no data available');
                }
              } else {
                toast.warning('Invoice saved, but PDF upload to DMS did not return a document ID');
              }
            }
          } catch (piError) {
            console.error('[BillingPage] Error closing/generating PDF for PI/Valuation case:', piError);
            toast.warning('Invoice saved, but PDF generation or status update failed');
          }
        } else {
          // ===== EXISTING CATTLE / MARINE / ENGINEERING FLOW (100% UNCHANGED) =====
          try {
            const cattleIntimationGenId = searchParams.get('cattleIntimationGenId');

            if (!cattleIntimationGenId) {
              console.warn('[BillingPage] cattleIntimationGenId not found in URL, skipping HTML upload');
              toast.warning('Invoice saved but HTML upload skipped (missing cattleIntimationGenId)');
            } else {
              console.log('[BillingPage] cattleIntimationGenId from URL:', cattleIntimationGenId);

              if (!pageContainerRef.current) {
                console.error('[BillingPage] pageContainerRef is null, cannot generate HTML');
                toast.warning('Invoice saved but HTML generation failed');
              } else {
                // Clone the invoice container
                const clonedContainer = pageContainerRef.current.cloneNode(true) as HTMLElement;

                // Remove all no-print elements from cloned content
                const noPrintElements = clonedContainer.querySelectorAll('.no-print');
                noPrintElements.forEach(el => el.remove());

                // Convert input values to text content for static HTML
                const inputs = clonedContainer.querySelectorAll('input');
                inputs.forEach(input => {
                  const span = document.createElement('span');
                  span.textContent = input.value;
                  span.className = input.className;
                  input.parentNode?.replaceChild(span, input);
                });

                // Build complete HTML document
                const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice ${invNo}</title>
  <style>
    ${BILLING_PAGE_CSS}
  </style>
</head>
<body>
  ${clonedContainer.outerHTML}
</body>
</html>`;
                const htmlBlob = new Blob([htmlContent], { type: 'text/html' });

                toast.info('Uploading invoice HTML to server...', { duration: 2000 });

                const reportRequest = {
                  file: htmlBlob,
                  cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
                  docName: 'Invoice_report'
                };

                const reportResponse = await miscReportService.saveCattleReport(reportRequest);
                toast.success(`Invoice HTML uploaded to server! Document ID: ${reportResponse.data.documentId}`, { duration: 3000 });

                try {
                  const docUuid = reportResponse.data.docUuid;
                  const referenceNo = reportResponse.data.referenceNo;
                  toast.info('Fetching PDF from server...', { duration: 2000 });
                  const pdfResponse = await miscReportService.getFileByReferenceNoAndUid({
                    uuid: docUuid,
                    referenceNo: referenceNo,
                    uploadType: 'report'
                  });
                  const base64Data = pdfResponse.data.base64Data;
                  if (base64Data) {
                    const pdfFilename = `invoice-${invNo.replace(/\//g, '-')}.pdf`;
                    const base64WithPrefix = `data:application/pdf;base64,${base64Data}`;
                    downloadPdfFromBase64(base64WithPrefix, pdfFilename, true);
                    toast.success(`PDF downloaded: ${pdfFilename}`, { duration: 3000 });
                    const fileSizeBytes = (base64Data.length * 3) / 4;
                    const fileSizeKB = (fileSizeBytes / 1024).toFixed(2);
                    dispatch(updateFileBase64({
                      page: 'Billing',
                      tab: 'Invoice',
                      fileBase64: base64WithPrefix,
                      fileSizeKB: fileSizeKB
                    }));
                  } else {
                    console.warn('[BillingPage] No base64 data in response');
                    toast.warning('PDF fetched but no data available');
                  }

                } catch (pdfFetchError) {
                  console.error('[BillingPage] PDF fetch/download error:', pdfFetchError);
                  if (pdfFetchError instanceof Error) {
                    console.error('[BillingPage] Error message:', pdfFetchError.message);
                    console.error('[BillingPage] Error stack:', pdfFetchError.stack);
                    toast.warning(`Invoice uploaded but PDF download failed: ${pdfFetchError.message}`);
                  } else {
                    toast.warning('Invoice uploaded but PDF download failed');
                  }
                }
              }
            }
          } catch (htmlUploadError) {
            console.error('[BillingPage] HTML upload error:', htmlUploadError);
            if (htmlUploadError instanceof Error) {
              toast.warning(`Invoice saved but HTML upload failed: ${htmlUploadError.message}`);
            } else {
              toast.warning('Invoice saved but HTML upload failed');
            }
          }
        }

        setSuccessInvoiceNo(response.data?.invoiceNo || invNo);
        setShowSuccessModal(true);

        setTimeout(() => {
          navigate(inspectionGenId ? '/misc/pi-dashboard' : '/misc/dashboard');
        }, 5000);
      } else {
        toast.warning('Invoice saved but response status unexpected');
        console.warn('[BillingPage] Unexpected response:', response);
      }
    } catch (error) {
      console.error('[BillingPage] Error generating invoice:', error);

      if (axios.isAxiosError(error)) {
        if (error.response) {
          toast.error(`Failed to generate invoice: ${error.response.data?.message || error.message}`);
          console.error('[BillingPage] API error response:', error.response.data);
        } else if (error.request) {
          toast.error('No response from server. Please check your connection.');
          console.error('[BillingPage] No response received:', error.request);
        } else {
          toast.error(`Error: ${error.message}`);
          console.error('[BillingPage] Error setting up request:', error.message);
        }
      } else {
        toast.error('An unexpected error occurred');
        console.error('[BillingPage] Unexpected error:', error);
      }
    }
  };

  const saveInvoice = () => {
    // TODO: Save invoice to database
    // const invoiceData = {
    //   invoiceNo: invNo,
    //   date: invDate,
    //   billTo: billToAddress,
    //   shipTo: shipToAddress,
    //   items: items,
    //   totals: totals,
    //   caseDetails: selectedCase
    // };
    // await fetch('/api/invoices/save', { method: 'POST', body: JSON.stringify(invoiceData) });

    toast.success('Invoice saved successfully!');

    // Navigate back to accounts after save
    setTimeout(() => {
      onNavigate('account-dashboard');
    }, 1500);
  };

  // Helper to map dynamic data to AddressData
  const getAddressData = (type: string): AddressData => {
    const safe = (val: any) => (val === null || val === undefined ? '' : val);

    if (type === 'deputingOffice' && deputingOfficeDetails) {
      return {
        // name: safe(deputingOfficeDetails.insurerName) || safe(deputingOfficeDetails.insurer_name),
        name: safe(deputingOfficeDetails?.insurerName) || safe(deputingOfficeDetails?.insurer_name),
        officeName: safe(deputingOfficeDetails.office_name),
        officeCode: safe(deputingOfficeDetails.office_code),
        address: safe(deputingOfficeDetails.address),
        district: `${safe(deputingOfficeDetails.city)}, ${safe(deputingOfficeDetails.state)} - ${safe(deputingOfficeDetails.pincode)}`,
        pan: safe(deputingOfficeDetails.pan),
        gstin: safe(deputingOfficeDetails.gstn),
        state: safe(deputingOfficeDetails.state),
        stateCode: safe(deputingOfficeDetails.state_code)
          ? String(deputingOfficeDetails.state_code).padStart(2, '0')
          : ''
      };
    }

    if (type === 'underwritingOffice' && underwritingOfficeDetails) {
      return {
        name: safe(underwritingOfficeDetails.insurer_name),
        officeName: safe(underwritingOfficeDetails.office_name),
        officeCode: safe(underwritingOfficeDetails.office_code),
        address: safe(underwritingOfficeDetails.address),
        district: `${safe(underwritingOfficeDetails.city)}, ${safe(underwritingOfficeDetails.state)} - ${safe(underwritingOfficeDetails.pincode)}`,
        pan: safe(underwritingOfficeDetails.pan),
        gstin: safe(underwritingOfficeDetails.gstn),
        state: safe(underwritingOfficeDetails.state),
        stateCode: safe(underwritingOfficeDetails.state_code)
          ? String(underwritingOfficeDetails.state_code).padStart(2, '0')
          : ''
      };
    }

    if (type === 'insured' && intimationDetails) {
      return {
        name: safe(deputingOfficeDetails.insurerName) || safe(deputingOfficeDetails.insurer_name),
        address: safe(intimationDetails.insuredAddress),
        district: '',
        pan: safe(intimationDetails.insuredPAN), // no 'NA'
        gstin: safe(intimationDetails.insuredGSTN),
        state: '',
        stateCode: ''
      };
    }

    // ❗ IMPORTANT: return EMPTY instead of dummy config
    return {
      name: '',
      officeName: '',
      officeCode: '',
      address: '',
      district: '',
      pan: '',
      gstin: '',
      state: '',
      stateCode: ''
    };
  };
  useEffect(() => {
    const fetchInvoiceNo = async () => {
      const companyGenId = localStorage.getItem('companyGenId') || '';
      const refNo = searchParams.get('refNo') || '';

      if (!companyGenId || !refNo) return;

      try {
        const response = await miscBillingService.getInvoiceByReference({
          companyGenId,
          referenceNumber: refNo,
        });

        if (response.data && response.data.invoices && response.data.invoices.length > 0) {
          const invoiceNo = response.data.invoices[0].invoiceNo;

          console.log('Invoice No:', invoiceNo);
          setInvoiceNo(invoiceNo);
        }
      } catch (error) {
        console.error('Error fetching invoiceNo:', error);
      }
    };

    fetchInvoiceNo();
  }, [searchParams]);

  useEffect(() => {
    if (isInvoiceLoaded) return; // ❌ stop overwrite

    const data = getAddressData(billToType);
    setBillToAddress(data);
  }, [billToType, deputingOfficeDetails, underwritingOfficeDetails, intimationDetails]);

  useEffect(() => {
    if (isInvoiceLoaded) return; // ❌ stop overwrite

    const data = getAddressData(shipToType);
    setShipToAddress(data);
  }, [shipToType, deputingOfficeDetails, underwritingOfficeDetails, intimationDetails]);


  // const isSameState =
  //   normalizeStateCode(billToAddress.stateCode) ===
  //   normalizeStateCode(shipToAddress.stateCode);
  // console.log('Bill State Code:', billToAddress.stateCode);
  // console.log('Ship State Code:', shipToAddress.stateCode);
  // console.log('Normalized Bill:', normalizeStateCode(billToAddress.stateCode));
  // console.log('Normalized Ship:', normalizeStateCode(shipToAddress.stateCode));
  // console.log('Bill:', billToAddress.stateCode, typeof billToAddress.stateCode);
  // console.log('Ship:', shipToAddress.stateCode, typeof shipToAddress.stateCode);
  // console.log('isSameState:', isSameState);
  console.log('Consigner State Code:', consignerStateCode);
  console.log('Bill State Code:', billToAddress.stateCode);
  console.log('Ship State Code:', shipToAddress.stateCode);

  return (
    <div className="min-h-screen bg-background">
      {/* Inject CSS styles for billing page */}
      <style dangerouslySetInnerHTML={{ __html: BILLING_PAGE_CSS }} />

      {/* Billing Content */}
      <div className="billing-page-wrapper">

        {/* Back Button */}
        <div className="back-button-container no-print">
          <button className="btn-back" onClick={() => onNavigate('account-dashboard')}>
            <i className="fas fa-arrow-left mr-2"></i>
            Back to Accounts
          </button>
        </div>

        {/* Navigation Tabs and CSV Buttons */}
        {/* <div className="tabs-container no-print">
          <div className="tabs">
            <div
              className={`tab ${currentTab === 'motor' ? 'active' : ''}`}
              onClick={() => setCurrentTab('motor')}
            >
              Motor
            </div>
            <div
              className={`tab ${currentTab === 'cattle' ? 'active' : ''}`}
              onClick={() => setCurrentTab('cattle')}
            >
              Cattle
            </div>
            <div
              className={`tab ${currentTab === 'misc' ? 'active' : ''}`}
              onClick={() => setCurrentTab('misc')}
            >
              Misc.
            </div>
          </div>
          <div className="csv-buttons">
            <button className="csv-button download-csv" title="Download CSV" onClick={downloadCSV}>
              <i className="fas fa-download"></i>
            </button>
            <button className="csv-button upload-csv" title="Upload CSV">
              <i className="fas fa-upload"></i>
            </button>
          </div>
        </div> */}
        {/* Rich Text Editor Toolbar */}
        {/* <div className="toolbar-container no-print">
          <div className="toolbar">
            <div className="toolbar-group">
              <select id="font-select">
                <option value="Arial">Arial</option>
                <option value="Times New Roman">Times New Roman</option>
                <option value="Courier New">Courier New</option>
                <option value="Georgia">Georgia</option>
                <option value="Verdana">Verdana</option>
              </select>
            </div>

            <div className="toolbar-group">
              <select id="font-size">
                <option value="1">8pt</option>
                <option value="2">10pt</option>
                <option value="3">12pt</option>
                <option value="4">14pt</option>
                <option value="5">18pt</option>
                <option value="6">24pt</option>
                <option value="7">36pt</option>
              </select>
            </div>

            <div className="toolbar-group">
              <button id="bold" title="Bold"><i className="fas fa-bold"></i></button>
              <button id="italic" title="Italic"><i className="fas fa-italic"></i></button>
              <button id="underline" title="Underline"><i className="fas fa-underline"></i></button>
            </div>

            <div className="toolbar-group">
              <select id="alignment-select">
                <option value="justifyLeft">Align Left</option>
                <option value="justifyCenter">Align Center</option>
                <option value="justifyRight">Align Right</option>
                <option value="justifyFull">Justify</option>
              </select>
            </div>

            <div className="toolbar-group">
              <input
                type="color"
                id="text-color"
                title="Text Color"
                defaultValue="#000000"
                style={{ width: '40px', height: '30px', padding: 0, border: '1px solid #ccc', cursor: 'pointer', borderRadius: '4px' }}
              />
            </div>

            <div className="toolbar-group">
              <button id="undo" title="Undo"><i className="fas fa-undo"></i></button>
              <button id="redo" title="Redo"><i className="fas fa-redo"></i></button>
            </div>

            <div className="toolbar-group">
              <button id="print" title="Print Document" onClick={handlePrint}><i className="fas fa-print"></i></button>
            </div>
          </div>
        </div> */}

        {/* Invoice Control Panel */}
        <div className="control-panel no-print">
          <h3>Invoice Control Panel</h3>
          <div className="control-buttons">
            <button className="btn" onClick={handlePrint}>Print Invoice</button>
            <button className="btn" onClick={downloadHTML}>Download HTML</button>
            <button className="btn ghost" onClick={() => setShowEnhancedFeatures(!showEnhancedFeatures)}>
              Enhanced Features
            </button>
            <button className="btn ghost" onClick={generateAndDownloadPDF}>Save as PDF</button>
            <button className="btn ghost" onClick={() => {
              if (confirm('Are you sure you want to reset the form?')) {
                window.location.reload();
              }
            }}>Reset Form</button>
          </div>
        </div>

        {/* Enhanced Features Panel */}
        <div className={`enhanced-features ${showEnhancedFeatures ? 'active' : ''} no-print`}>
          <div className="feature-section">
            <h4>Invoice Settings</h4>
            <div className="feature-grid">
              <div className="feature-item">
                <label htmlFor="billToType">Bill To</label>
                <select
                  id="billToType"
                  value={billToType}
                  onChange={(e) => setBillToType(e.target.value)}
                >
                  <option value="deputingOffice">Deputing Office</option>
                  <option value="underwritingOffice">Underwriting Office</option>
                  <option value="headOffice">Head Office</option>
                  <option value="insured">Insured</option>
                </select>
              </div>
              <div className="feature-item">
                <label htmlFor="shipToType">Ship To</label>
                <select
                  id="shipToType"
                  value={shipToType}
                  onChange={(e) => setShipToType(e.target.value)}
                >
                  <option value="deputingOffice">Deputing Office</option>
                  <option value="underwritingOffice">Underwriting Office</option>
                  <option value="headOffice">Head Office</option>
                  <option value="insured">Insured</option>
                </select>
              </div>
              <div className="feature-item">
                <label htmlFor="templateSelect">Invoice Template</label>
                <select id="templateSelect">
                  <option value="default">Default Template</option>
                  <option value="minimal">Minimal Template</option>
                  <option value="professional">Professional Template</option>
                </select>
              </div>
              <div className="feature-item">
                <label htmlFor="currencySelect">Currency</label>
                <select id="currencySelect">
                  <option value="INR">Indian Rupee (₹)</option>
                  <option value="USD">US Dollar ($)</option>
                  <option value="EUR">Euro (€)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Address Selection Controls */}
        <div className="address-controls no-print" style={{
          width: '210mm',
          margin: '0 auto 20px auto',
          padding: '15px',
          background: '#f8f9fa',
          borderRadius: '8px',
          border: '1px solid #e9ecef',
          display: 'flex',
          gap: '40px',
          justifyContent: 'center'
        }}>

          {/* Bill To Selection */}
          <div className="control-group">
            <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', fontWeight: '600', color: '#333' }}>Bill To:</h4>
            <div style={{ display: 'flex', gap: '15px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="billTo"
                  value="deputingOffice"
                  checked={billToType === 'deputingOffice'}
                  onChange={(e) => setBillToType(e.target.value)}
                />
                <span style={{ fontSize: '13px' }}>Deputing Office</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="billTo"
                  value="underwritingOffice"
                  checked={billToType === 'underwritingOffice'}
                  onChange={(e) => setBillToType(e.target.value)}
                />
                <span style={{ fontSize: '13px' }}>Underwriting Office</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="billTo"
                  value="insured"
                  checked={billToType === 'insured'}
                  onChange={(e) => setBillToType(e.target.value)}
                />
                <span style={{ fontSize: '13px' }}>Insured</span>
              </label>
            </div>
          </div>

          {/* Ship To Selection */}
          <div className="control-group">
            <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', fontWeight: '600', color: '#333' }}>Shipped To:</h4>
            <div style={{ display: 'flex', gap: '15px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="shipTo"
                  value="deputingOffice"
                  checked={shipToType === 'deputingOffice'}
                  onChange={(e) => setShipToType(e.target.value)}
                />
                <span style={{ fontSize: '13px' }}>Deputing Office</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="shipTo"
                  value="underwritingOffice"
                  checked={shipToType === 'underwritingOffice'}
                  onChange={(e) => setShipToType(e.target.value)}
                />
                <span style={{ fontSize: '13px' }}>Underwriting Office</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="shipTo"
                  value="insured"
                  checked={shipToType === 'insured'}
                  onChange={(e) => setShipToType(e.target.value)}
                />
                <span style={{ fontSize: '13px' }}>Insured</span>
              </label>
            </div>
          </div>
        </div>

        {/* Page Container */}
        <div className="page-container" ref={pageContainerRef}>
          <div className="safe-zone">
            <div className="bill-format-container">
              {/* Header with magenta top border */}
              <div className="header">
                <div className="logo">
                  {companyRegistration?.logoBase64 ? (
                    <img
                      src={`data:image/png;base64,${companyRegistration.logoBase64}`}
                      alt="Company Logo"
                      style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                    />
                  ) : (
                    <div className="logo-placeholder">
                      <span style={{ color: '#888', fontSize: '10px', textAlign: 'center' }}>
                        Company<br />Logo
                      </span>
                    </div>
                  )}
                </div>
                <div className="title-area">
                  <div className="title">TAX INVOICE</div>
                  {/* <div><a href="#">{invNo}</a></div> */}
                  <text style={{ display: 'flex', justifyContent: "flex-end", marginRight: "10px" }}>Invoice No: {invoiceNo}</text>
                  <div className="inv-meta">
                    {/* Invoice No.: <span className="inv-no">{invNo}</span><br /> */}
                    <span className="inv-date">Date: {invoiceDate || invDate}</span>
                  </div>
                </div>
              </div>

              <div className="divider-blue"></div>

              {/* Consigner and QR */}
              <div className="top-block">
                <div className="consigner">
                  <h3>Consigner</h3>
                  <div className="consigner-content">
                    <div><strong>Name:</strong> {registrationDetails?.companyRegistered?.fullName || 'Loading...'}</div>
                    <div><strong>Add:</strong> {registrationDetails?.companyRegistered?.location || 'Loading...'}{registrationDetails?.companyRegistered?.landMark ? `, ${registrationDetails.companyRegistered.landMark}` : ''}, {registrationDetails?.companyRegistered?.district || ''}, {registrationDetails?.companyRegistered?.state || ''}-{registrationDetails?.companyRegistered?.pinCode || ''}</div>
                    <div><strong>Email ID:</strong> {registrationDetails?.companyRegistered?.emailId || 'Loading...'}</div>
                    <div><strong>Phone No.:</strong> {registrationDetails?.companyRegistered?.phoneNo || 'Loading...'}</div>
                    <div><strong>Contact:</strong> {registrationDetails?.registered?.fullName || 'Loading...'} ({registrationDetails?.registered?.professionalType || ''})</div>
                    <div><strong>GSTIN:</strong> <span className="gst">{registrationDetails?.companyRegistered?.gstNumber || 'Loading...'}</span></div>
                    <div>
                      <strong>State:</strong> {registrationDetails?.companyRegistered?.state ? billingConfig.stateCodes[registrationDetails.companyRegistered.stateCode]?.name || registrationDetails.companyRegistered.state : 'Loading...'}{' '}
                      <div>
                        <span className="small-label">state Code:</span> {registrationDetails?.companyRegistered?.stateCode || consignerStateCode}
                      </div>
                    </div>
                  </div>
                </div>
                {/* QR CODE SECTION - COMMENTED OUT */}
                {/* <div className="qr-area">
                  <div className="qr-box">
                    <QRCodeSVG
                      value="http://localhost:3000/misc/SM0012%2FATLS%2F2026-27%2F141?cattleIntimationGenId=58"
                      size={100}
                      level="M"
                      includeMargin={false}
                      style={{ width: '100%', height: '100%' }}
                    />
                  </div>
                  <div className="qr-caption">Scan to verify invoice</div>
                </div> */}
              </div>
              <div className="to-ship">
                <div className="box">
                  <div className="head">Detail of Receiver (Bill to)</div>
                  <div className="content">
                    <div><span className="small-label">Name:</span> <a href="#">{billToAddress.name}</a></div>
                    {billToType !== 'insured' && (
                      <div>
                        <span className="small-label">
                          {getOfficeLabel(billToType)}:
                        </span>{" "}
                        <a href="#">{billToAddress?.officeName || ''}</a>
                      </div>
                    )}




                    <div>
                      <span className="small-label">Office Code:</span>{" "}
                      <a href="#">{billToAddress?.officeCode || ''}</a>
                    </div>
                    <div><span className="small-label">Add:</span> {billToAddress.address}</div>
                    <div><span className="small-label">State:</span> {billToAddress.district}</div>
                    <div>
                      <div>
                        <span className="small-label">State Code:</span>{billToAddress.stateCode}{' '}
                      </div>
                    </div>
                    <div><span className="small-label">PAN:</span> {billToAddress.pan}</div>
                    <div><span className="small-label">GSTN No:</span> <span className="gst">{billToAddress.gstin}</span></div>
                  </div>
                </div>

                <div className="box">
                  <div className="head">Detail of Consignee (Shipped To)</div>
                  <div className="content">
                    <div><span className="small-label">Name:</span> {shipToAddress.name}</div>
                    {shipToType !== 'insured' && (
                      <div>
                        <span className="small-label">
                          {getOfficeLabel(shipToType)}:
                        </span>
                        <a href="#"> {shipToAddress.officeName}</a>
                      </div>
                    )}
                    <div>
                      <span className="small-label">Office Code:</span>{" "}
                      <a href="#">{shipToAddress?.officeCode || ''}</a>
                    </div>
                    <div><span className="small-label">Add:</span> {shipToAddress.address}</div>
                    <div>
                      <span className="small-label">State:</span> {shipToAddress.district}{' '}
                      <div>
                        <span className="small-label">State Code:</span>{shipToAddress.stateCode}{' '}
                      </div>
                    </div>
                    <div><span className="small-label">PAN:</span> {shipToAddress.pan}</div>
                    <div><span className="small-label">GSTN No:</span> <span className="gst">{shipToAddress.gstin}</span></div>
                  </div>
                </div>
              </div>

              {/* Report details */}
              <div className="report">
                <ul>
                  <li><strong>Report Ref. Number</strong> <span className="dummy-data">{intimationDetails?.refNo || searchParams.get('refNo') || 'Loading...'}</span></li>
                  <li><strong>Insured Name</strong> <span className="dummy-data">{intimationDetails?.insuredName || 'Loading...'}</span></li>
                  <li><strong>Asset</strong> <span className="dummy-data">{intimationDetails?.assetDetail || 'Loading...'}</span></li>
                  <li><strong>Policy Number</strong> <span className="dummy-data">{intimationDetails?.policyNo || 'Loading...'}</span></li>
                  <li><strong>Claim Number</strong> <span className="dummy-data">{intimationDetails?.claimNo || 'Loading...'}</span></li>
                  <li><strong>Date of Loss</strong> <span className="date-loss">{intimationDetails?.dateLoss ? formatDateIndian(intimationDetails.dateLoss) : 'Loading...'}</span></li>
                </ul>
              </div>

              {/* Estimate / Assessment */}
              <div className="estimate-line">
                <div></div>
                <div className="estimate-box">Estimate: <strong>₹ {formatVal((intimationDetails?.estimatedAmount || 0).toString())}</strong></div>
                <div className="estimate-box">Assessment: <strong>₹ {formatVal((intimationDetails?.provisionalAmount || 0).toString())}</strong></div>
              </div>

              {/* Items table */}
              <div className="items">
                <div className="items-header no-print">
                  <div className="items-header-title">Bill Items</div>
                  <div className="items-header-actions">
                    <div className="tax-mode-label">Tax Mode:</div>
                    <button
                      className={`btn tax-toggle ${taxEnabled ? '' : 'inactive'}`}
                      onClick={toggleTax}
                    >
                      {taxEnabled ? `With Tax (${billingConfig.taxRate}%)` : 'Without Tax (0%)'}
                    </button>
                    <button className="btn" onClick={addRow}>+ Add row</button>
                    <button className="btn ghost" onClick={clearAllRows}>Clear All</button>
                  </div>
                </div>

                <table className="items-table">
                  <thead>
                    <tr>
                      <th style={{ width: '25px' }}>#</th>
                      <th style={{ textAlign: 'left' }}>Description</th>
                      <th style={{ width: '40px' }}>HSN</th>
                      <th style={{ width: '35px' }}>Qty</th>
                      <th style={{ width: '70px' }}>Price</th>
                      <th style={{ width: '80px' }}>Taxable</th>
                      <th style={{ width: '35px' }}>GST</th>
                      <th style={{ width: '85px' }}>Amount</th>
                      <th style={{ width: '30px' }} className="no-print">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, index) => (
                      <tr key={index}>
                        <td className="center">{index + 1}</td>
                        <td className="left">
                          <input
                            value={item.description}
                            onChange={(e) => updateItem(index, 'description', e.target.value)}
                            placeholder="Enter description"
                          />
                        </td>
                        <td>
                          <input
                            value={item.sac}
                            onChange={(e) => updateItem(index, 'sac', e.target.value)}
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            value={item.qty}
                            onChange={(e) => updateItem(index, 'qty', parseFloat(e.target.value) || 0)}
                            min="0"
                          />
                        </td>
                        <td className="price-col">
                          <input
                            type="number"
                            step="0.01"
                            value={item.price === 0 ? '' : item.price}
                            onChange={(e) => {
                              let val = e.target.value;
                              if (val) {
                                val = val.replace(/^0+(?=\d)/, '');
                              }

                              updateItem(index, 'price', val === '' ? '' : parseFloat(val));
                            }}
                            min="0"
                          />
                        </td>
                        <td className="right">{formatVal(item.taxable)}</td>
                        <td className="center">{item.gst}</td>
                        <td className="right">{formatVal(item.amount)}</td>
                        <td className="center no-print">
                          <button className="icon-btn" onClick={() => deleteRow(index)} title="Delete row">×</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={5} className="right"><strong>Total</strong></td>
                      <td className="right"><strong>{formatVal(totals.subtotal)}</strong></td>
                      <td></td>
                      <td className="right"><strong>{formatVal(totals.grand)}</strong></td>
                      <td className="no-print"></td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Totals & Payment */}
              <div className="totals">
                <div className="payment">
                  <strong>Payment Option</strong><br />
                  {registrationDetails?.companyRegistered?.fullName || 'Loading...'}<br />
                  Account: {registrationDetails?.companyRegistered?.accountNumber || 'Loading...'}<br />
                  Bank: {registrationDetails?.companyRegistered?.bankName || 'Loading...'}<br />
                  IFSC: {registrationDetails?.companyRegistered?.ifscCode || 'Loading...'}
                </div>

                <div className="summary">
                  <table>
                    <tbody>
                      <tr><td className="label">Subtotal</td><td className="value">{formatVal(totals.subtotal)}</td></tr>
                      {/* Show SGST and CGST only if same state (intra-state) */}
                      {isSameState && (
                        <>
                          <tr><td className="label">SGST @ 9%</td><td className="value">{formatVal(totals.sgst)}</td></tr>
                          <tr><td className="label">CGST @ 9%</td><td className="value">{formatVal(totals.cgst)}</td></tr>

                        </>
                      )}
                      {/* Show IGST only if different states (inter-state) */}
                      {!isSameState && (
                        <tr><td className="label">IGST @18%</td><td className="value">{formatVal(totals.igst)}</td></tr>
                      )}
                      <tr><td className="label grand">Total Invoice Value</td><td className="value grand">{formatVal(totals.grand)}</td></tr>
                      <tr><td className="label">Roundoff</td><td className="value round">{formatVal(Math.round(totals.grand))}</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="inwords">{toWordsIndian(Math.round(totals.grand))} Only</div>

              <div className="footer">
                <div className="auth-signatory">(Auth Signatory)</div>
                <div style={{ textAlign: 'left', fontSize: '12px' }}>
                  For <strong style={{ color: '#b21b23' }}>{registrationDetails?.companyRegistered?.fullName?.toUpperCase() || 'LOADING...'}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="action-buttons no-print">
          <button className="btn-back" onClick={() => onNavigate('account-dashboard')}>
            <i className="fas fa-arrow-left mr-2"></i>
            Cancel
          </button>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn-generate" onClick={generateInvoice}>
              <i className="fas fa-file-invoice mr-2"></i>
              Generate Invoice
            </button>
            <button className="btn-save" onClick={saveInvoice}>
              <i className="fas fa-save mr-2"></i>
              Save / Edit
            </button>
          </div>
        </div>
      </div>

      {/* Success Modal Overlay */}
      {showSuccessModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 9999,
            pointerEvents: 'all',
          }}
        >
          <div
            style={{
              backgroundColor: 'white',
              padding: '40px 60px',
              borderRadius: '12px',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
              textAlign: 'center',
              maxWidth: '500px',
              animation: 'fadeIn 0.3s ease-in',
            }}
          >
            <div style={{ fontSize: '64px', color: '#22c55e', marginBottom: '20px' }}>
              ✓
            </div>
            <h2 style={{ fontSize: '28px', fontWeight: '700', color: '#111', marginBottom: '10px' }}>
              Invoice Generated Successfully!
            </h2>
            <p style={{ fontSize: '16px', color: '#666', marginBottom: '20px' }}>
              Invoice Number:
            </p>
            <div
              style={{
                fontSize: '24px',
                fontWeight: '800',
                color: '#0f4a85',
                backgroundColor: '#f0f7ff',
                padding: '15px 25px',
                borderRadius: '8px',
                marginBottom: '30px',
                border: '2px solid #0f4a85',
              }}
            >
              {successInvoiceNo}
            </div>
            <p style={{ fontSize: '14px', color: '#888' }}>
              Redirecting to dashboard in 5 seconds...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}