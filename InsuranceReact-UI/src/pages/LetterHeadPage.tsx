import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { 
  ArrowLeft, 
  FileText, 
  Plus, 
  Trash2, 
  Download, 
  Save,
  Printer
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { billInvoiceService } from '../services/bill-invoice-service';
import { userSettingsService } from '../services/user-settings-service';
import apiService from '../services/api-service';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// TypeScript Interfaces
interface InvoiceItem {
  id?: number;
  description: string;
  hsn: string;
  qty: number;
  price: number | string;
  taxable: number;
  gstRate: string;
  gst: number;
  total: number;
}

interface OfficeData {
  office_name: string;
  office_code: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  gstn: string;
  state_code: number | string;
}

interface InvoiceData {
  logoUrl: string;
  qrCodeUrl: string;
  consigner: {
    name: string;
    address: string;
    email: string;
    contact: string;
    phone: string;
    gstin: string;
    state: string;
    stateCode: string;
  };
  invoiceNo: string;
  date: string;
  receiver: {
    address: string;
    pan: string;
    stateCode: string;
  };
  consignee: {
    address: string;
    gstin: string;
    stateCode: string;
  };
  estimate: number;
  assessment: number;
  paymentInfo: string;
  subtotal: number;
  sgst: number;
  cgst: number;
  igst: number;
  totalValue: number;
  roundoff: number;
  totalValueWords: string;
}

export function LetterHeadPage() {
  console.log('[LetterHeadPage] Component mounted');
  
  const { reportRef } = useParams<{ reportRef: string }>();
  const navigate = useNavigate();
  const pdfTableRef = useRef<HTMLDivElement>(null);

  // Decode the URL-encoded reportRef to restore the original value
  const actualReportRef = reportRef ? decodeURIComponent(reportRef) : '';
  
  console.log('[LetterHeadPage] Report Reference:', actualReportRef);
  console.log('[LetterHeadPage] URL param (encoded):', reportRef);

  // Get user data from localStorage
  const userName = localStorage.getItem('userName') || '';
  const fullName = localStorage.getItem('fullName') || '';
  const companyGenId = localStorage.getItem('companyGenId') || '';
  const logoUUID = localStorage.getItem('logoUUID') || '';
  const surveyor = localStorage.getItem('surveyor') || '';

  // State
  const [loading, setLoading] = useState(true);
  const [referenceNumber, setReferenceNumber] = useState(actualReportRef);
  const [subjectMatter, setSubjectMatter] = useState('');
  const [billToOption, setBillToOption] = useState('Deputing-office');
  const [shippedToOption, setShippedToOption] = useState('Deputing-office');
  const [selectedLetterType, setSelectedLetterType] = useState('Bill Invoice');
  const [showInvoiceBox, setShowInvoiceBox] = useState(true);
  const [isPdfSaved, setIsPdfSaved] = useState(false);
  const [isIgst, setIsIgst] = useState(false);
  
  // Data states
  const [items, setItems] = useState<InvoiceItem[]>([
    { description: ' ', hsn: '9971', qty: 1, price: '', taxable: 0, gstRate: '18', gst: 0, total: 0 }
  ]);
  
  const [invoiceData, setInvoiceData] = useState<InvoiceData>({
    logoUrl: 'assets/logo.png',
    qrCodeUrl: 'assets/qr.png',
    consigner: { name: '', address: '', email: '', contact: '', phone: '', gstin: '', state: '', stateCode: '' },
    invoiceNo: '',
    date: '',
    receiver: { address: '', pan: '', stateCode: '' },
    consignee: { address: '', gstin: '', stateCode: '' },
    estimate: 150000,
    assessment: 75000,
    paymentInfo: ', ',
    subtotal: 0,
    sgst: 0,
    cgst: 0,
    igst: 0,
    totalValue: 0,
    roundoff: 0,
    totalValueWords: 'Zero'
  });

  // Report/Office data
  const [insurerName, setInsurerName] = useState('');
  const [refrenceNo, setRefrenceNo] = useState('');
  const [insuredName, setInsuredName] = useState('');
  const [policyType, setPolicyType] = useState('');
  const [policyStartDate, setPolicyStartDate] = useState('');
  const [claimNo, setClaimNo] = useState('');
  const [dateOfloss, setDateOfloss] = useState('');
  const [asset, setAsset] = useState('');
  const [pan, setPan] = useState('');
  const [gst, setGst] = useState('');
  const [deputingOfficeCode, setDeputingOfficeCode] = useState('');
  const [underwritingOfficeCode, setUnderwritingOfficeCode] = useState('');
  
  const [claimProcessData, setClaimProcessData] = useState<OfficeData | null>(null);
  const [underWritingData, setUnderWritingData] = useState<OfficeData | null>(null);
  const [registeredData, setRegisteredData] = useState<any>(null);
  const [companyData, setCompanyData] = useState<any>(null);
  const [logoImage, setLogoImage] = useState<string | null>(null);
  const [fileData, setFileData] = useState<string | null>(null);

  // Initialize
  useEffect(() => {
    console.log('[LetterHeadPage] Initializing...');
    loadRegistrationData();
    generateCurrentDate();
    if (actualReportRef) {
      loadInvoiceData();
    }
    loadLogoImage();
  }, []);

  // Load registration details
  const loadRegistrationData = async () => {
    console.log('[LetterHeadPage] Loading registration data...');
    try {
      const response = await userSettingsService.getRegistrationDetails({
        userName,
        companyRegGenId: companyGenId
      });
      
      console.log('[LetterHeadPage] Registration data response:', response);
      
      if (response.httpStatus === 'OK') {
        setRegisteredData(response.data.registered);
        setCompanyData(response.data.companyRegistered);
      }
    } catch (error) {
      console.error('[LetterHeadPage] Error loading registration data:', error);
    }
  };

  // Load logo image
  const loadLogoImage = async () => {
    console.log('[LetterHeadPage] Loading logo image...');
    if (!logoUUID) {
      console.log('[LetterHeadPage] No logo UUID found');
      return;
    }
    
    try {
      const response = await apiService.alfresco_dms_get({ uuid: logoUUID });
      console.log('[LetterHeadPage] Logo image response:', response);
      
      if (response?.base64Data) {
        const blob = base64ToBlob(response.base64Data, 'image/jpeg');
        const reader = new FileReader();
        reader.onload = () => setLogoImage(reader.result as string);
        reader.readAsDataURL(blob);
      }
    } catch (error) {
      console.error('[LetterHeadPage] Error loading logo image:', error);
    }
  };

  // Generate current date
  const generateCurrentDate = () => {
    console.log('[LetterHeadPage] Generating current date...');
    const date = new Date();
    const formattedDate = `${('0' + date.getDate()).slice(-2)}/${('0' + (date.getMonth() + 1)).slice(-2)}/${date.getFullYear()}`;
    setInvoiceData(prev => ({ ...prev, date: formattedDate }));
  };

  // Load invoice data from API
  const loadInvoiceData = async () => {
    console.log('[LetterHeadPage] Loading invoice data for reportRef:', actualReportRef);
    setLoading(true);
    
    try {
      const response = await billInvoiceService.getAccountDashboardDetails({
        referenceNumber: actualReportRef,
        companyGenId
      });
      
      console.log('[LetterHeadPage] Invoice data response:', response);
      
      if (response.httpStatus === 'OK' && response.data && response.data.length > 0) {
        const invoiceDataItem = response.data.find((item: any) => item.referenceNumber === actualReportRef) 
          || response.data.reduce((latest: any, current: any) => 
              !latest || current.id > latest.id ? current : latest, null);
        
        if (invoiceDataItem) {
          mapInvoiceData(invoiceDataItem);
          setIsPdfSaved(true);
        } else {
          initializeDefaults();
        }
      } else {
        initializeDefaults();
      }
    } catch (error) {
      console.error('[LetterHeadPage] Error loading invoice data:', error);
      initializeDefaults();
    } finally {
      setLoading(false);
    }
  };

  // Map invoice data from API response
  const mapInvoiceData = (data: any) => {
    console.log('[LetterHeadPage] Mapping invoice data:', data);
    
    setInsurerName(data.receiver?.insurerName || '');
    setDeputingOfficeCode(data.receiver?.officeCode || '');
    setUnderwritingOfficeCode(data.consignee?.officeCode || '');
    setPan(data.receiver?.pan || '');
    setGst(data.receiver?.gst || '');
    setRefrenceNo(data.insuranceInfo?.reportRefNumber || '');
    setPolicyType(data.insuranceInfo?.policyNumber || '');
    setPolicyStartDate(data.insuranceInfo?.policyStartDate || '');
    setClaimNo(data.insuranceInfo?.claimNumber || '');
    setDateOfloss(data.insuranceInfo?.dateOfLoss || '');
    setInsuredName(data.insuranceInfo?.insuredName || '');
    setBillToOption(data.billToOption || 'Deputing-office');
    setShippedToOption(data.shippedToOption || 'Deputing-office');
    setSelectedLetterType(data.letterType || 'Bill Invoice');
    setSubjectMatter(data.insuranceInfo?.insuredName || '');
    
    setInvoiceData(prev => ({
      ...prev,
      invoiceNo: data.invoiceNo || prev.invoiceNo,
      date: data.date || prev.date,
      estimate: data.estimate || 150000,
      assessment: data.assessment || 75000,
      subtotal: data.subtotal || 0,
      sgst: data.sgst || 0,
      cgst: data.cgst || 0,
      igst: data.igst || 0,
      totalValue: data.totalValue || 0,
      roundoff: data.roundoff || 0,
      totalValueWords: data.totalValueWords || 'Zero',
      receiver: {
        address: data.receiver?.address || '',
        pan: data.receiver?.pan || '',
        stateCode: data.receiver?.stateCode || ''
      },
      consignee: {
        address: data.consignee?.address || '',
        gstin: data.consignee?.gstn || '',
        stateCode: data.consignee?.stateCode || ''
      }
    }));
    
    setClaimProcessData(buildOfficeData(data.receiver));
    setUnderWritingData(buildOfficeData(data.consignee, true));
    
    if (data.items && data.items.length > 0) {
      const mappedItems = data.items.map((item: any) => ({
        id: item.id,
        description: item.description || ' ',
        hsn: item.hsn || '9971',
        qty: item.qty || 1,
        price: item.price || 0,
        taxable: item.taxable || 0,
        gstRate: item.gst || '18',
        gst: (item.taxable || 0) * (parseFloat(item.gst || '18') / 100),
        total: item.total || 0
      }));
      setItems(mappedItems);
    }
    
    findIgst();
  };

  const buildOfficeData = (source: any, isUnderwriting = false): OfficeData => {
    return {
      office_name: source?.officeName || '',
      office_code: source?.officeCode || '',
      address: source?.address || '',
      city: source?.address?.split(', ')[1] || '',
      state: source?.state || '',
      pincode: source?.address?.split(', ').pop() || '',
      gstn: source?.gstn || '',
      state_code: Number(source?.stateCode) || (isUnderwriting ? 9 : '')
    };
  };

  const initializeDefaults = () => {
    console.log('[LetterHeadPage] Initializing defaults...');
    setSelectedLetterType('Bill Invoice');
    setBillToOption('Deputing-office');
    setShippedToOption('Deputing-office');
    setInsurerName('');
    setRefrenceNo('');
    setInsuredName('');
    setPolicyType('');
    setPolicyStartDate('');
    setClaimNo('');
    setDateOfloss('');
    setAsset('');
    setPan('');
    setGst('');
    setDeputingOfficeCode('');
    setUnderwritingOfficeCode('');
    
    setClaimProcessData({
      office_name: '', office_code: '', address: '', city: '', state: '', 
      pincode: '', gstn: '', state_code: ''
    });
    
    setUnderWritingData({
      office_name: '', office_code: '', address: '', city: '', state: '', 
      pincode: '', gstn: '', state_code: 9
    });
    
    setItems([{ description: '', hsn: '9971', qty: 1, price: 0, taxable: 0, gstRate: '18', gst: 0, total: 0 }]);
    setShowInvoiceBox(true);
    updateSummary();
  };

  const findIgst = () => {
    console.log('[LetterHeadPage] Finding IGST...');
    const consignerStateCode = String(companyData?.stateCode || '').padStart(2, '0');
    const receiverStateCode = getReceiverStateCode();
    
    console.log('[LetterHeadPage] Consigner state code:', consignerStateCode);
    console.log('[LetterHeadPage] Receiver state code:', receiverStateCode);
    
    const igst = consignerStateCode !== receiverStateCode;
    setIsIgst(igst);
    
    console.log('[LetterHeadPage] IGST applies:', igst);
    
    updateSummary();
  };

  const getReceiverStateCode = (): string => {
    const stateCodeMap: any = {
      'Deputing-office': claimProcessData?.state_code,
      'Underwriting-office': underWritingData?.state_code,
      'Insured': invoiceData.receiver?.stateCode
    };
    
    const code = stateCodeMap[billToOption] || companyData?.stateCode;
    
    if (!code) {
      toast.warning(`Receiver state code not available for ${billToOption}. Defaulting to consigner state for tax calculation.`);
    }
    
    return String(code || '').padStart(2, '0');
  };

  const addRow = () => {
    console.log('[LetterHeadPage] Adding new row');
    setItems([...items, { description: '', hsn: '', qty: 1, price: '', taxable: 0, gstRate: '18', gst: 0, total: 0 }]);
    updateSummary();
  };

  const removeRow = (index: number) => {
    console.log('[LetterHeadPage] Removing row:', index);
    if (items.length > 1) {
      const newItems = items.filter((_, i) => i !== index);
      setItems(newItems);
      updateSummary();
      
      if (refrenceNo) {
        deleteItem(index);
      }
    }
  };

  const calculateRow = (index: number) => {
    console.log('[LetterHeadPage] Calculating row:', index);
    const newItems = [...items];
    const item = newItems[index];
    
    item.taxable = (item.qty || 0) * (parseFloat(String(item.price)) || 0);
    item.gst = item.taxable * (parseFloat(item.gstRate || '18') / 100);
    item.total = item.taxable + item.gst;
    
    setItems(newItems);
    updateSummary();
  };

  const formatPrice = (index: number) => {
    const newItems = [...items];
    const item = newItems[index];
    
    if (item.price !== null && item.price !== undefined && item.price !== '') {
      const num = parseFloat(String(item.price));
      item.price = isNaN(num) ? 0 : num.toFixed(2);
    }
    
    setItems(newItems);
  };

  const getTotalQty = (): number => items.reduce((sum, item) => sum + (item.qty || 0), 0);
  const getTotalPrice = (): number => items.reduce((sum, item) => sum + (parseFloat(String(item.price)) || 0), 0);
  const getTotalTaxableAmount = (): number => items.reduce((sum, item) => sum + (item.taxable || 0), 0);
  const getTotalGST = (): number => items.reduce((sum, item) => sum + (item.gst || 0), 0);
  const getTotalAmount = (): number => items.reduce((sum, item) => sum + (item.total || 0), 0);

  const updateSummary = () => {
    console.log('[LetterHeadPage] Updating summary...');
    
    const subtotal = getTotalTaxableAmount();
    const sgst = isIgst ? 0 : subtotal * 0.09;
    const cgst = isIgst ? 0 : subtotal * 0.09;
    const igst = isIgst ? subtotal * 0.18 : 0;
    const totalValue = subtotal + (isIgst ? igst : sgst + cgst);
    const roundoff = Math.round(totalValue) - totalValue;
    const finalTotalValue = Math.round(totalValue);
    const totalValueWords = numberToWords(finalTotalValue);
    
    setInvoiceData(prev => ({
      ...prev,
      subtotal,
      sgst,
      cgst,
      igst,
      totalValue: finalTotalValue,
      roundoff,
      totalValueWords
    }));
  };

  const numberToWords = (num: number): string => {
    if (num === 0) return 'Zero Rupees';
    
    const units = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
    const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const thousands = ['', 'Thousand', 'Lakh', 'Crore'];
    
    const convert = (n: number): string => {
      if (n === 0) return '';
      if (n < 10) return units[n];
      if (n < 20) return teens[n - 10];
      if (n < 100) return `${tens[Math.floor(n / 10)]} ${units[n % 10]}`.trim();
      return `${units[Math.floor(n / 100)]} Hundred ${convert(n % 100)}`.trim();
    };
    
    const parts: string[] = [];
    let i = 0;
    
    while (num > 0) {
      const divisor = (i === 0 || i === 1) ? 1000 : 100;
      const chunk = num % divisor;
      if (chunk > 0) parts.unshift(`${convert(chunk)} ${thousands[i]}`.trim());
      num = Math.floor(num / divisor);
      i++;
    }
    
    return parts.length > 0 ? `${parts.join(' ')} Rupees` : 'Zero Rupees';
  };

  const handleSaveInvoice = async () => {
    console.log('[LetterHeadPage] Saving invoice...');
    
    if (!referenceNumber || !subjectMatter) {
      toast.error('Please fill all required fields: Reference Number and Subject Matter.');
      return;
    }
    
    const invalidItems = items.filter(item => !item.description || !item.price || parseFloat(String(item.price)) <= 0);
    if (invalidItems.length > 0) {
      toast.warning('Some items are missing description or valid price. Using defaults for submission.');
    }
    
    try {
      const payload = {
        userId: userName,
        companyGenId,
        invoiceNo: invoiceData.invoiceNo,
        date: invoiceData.date,
        referenceNumber,
        subjectMatter,
        billToOption,
        shippedToOption,
        consigner: {
          name: companyData?.fullName || '',
          address: `${companyData?.location || ''} , ${companyData?.district || ''} , ${companyData?.state || ''} , ${companyData?.pinCode || ''}`,
          email: companyData?.emailId || '',
          contact: surveyor,
          phone: companyData?.phoneNo || '',
          gstin: companyData?.gstNumber || '',
          state: companyData?.state || '',
          stateCode: companyData?.stateCode || ''
        },
        receiver: buildPartyPayload('billToOption'),
        consignee: buildPartyPayload('shippedToOption'),
        insuranceInfo: {
          reportRefNumber: refrenceNo,
          insuredName,
          policyNumber: policyType,
          policyStartDate,
          claimNumber: claimNo,
          dateOfLoss: dateOfloss,
          surveyor,
          asset
        },
        estimate: invoiceData.estimate,
        assessment: invoiceData.assessment,
        items: items.map(item => ({
          id: item.id,
          description: item.description,
          hsn: item.hsn,
          qty: item.qty,
          price: parseFloat(String(item.price)),
          taxable: item.taxable,
          gst: item.gstRate,
          total: item.total
        })),
        subtotal: invoiceData.subtotal,
        sgst: invoiceData.sgst,
        cgst: invoiceData.cgst,
        igst: invoiceData.igst,
        totalValue: invoiceData.totalValue,
        roundoff: invoiceData.totalValue,
        totalValueWords: invoiceData.totalValueWords,
        paymentInfo: `${companyData?.fullName || ''}<br>Account: ${companyData?.accountNumber || ''}<br>Bank: ${companyData?.bankName || ''}<br>IFSC: ${companyData?.ifscCode || ''}`,
        fileData,
        letterType: selectedLetterType
      };
      
      console.log('[LetterHeadPage] Save payload:', payload);
      
      const response = await billInvoiceService.saveInvoice(payload);
      
      console.log('[LetterHeadPage] Save response:', response);
      
      if (response.httpStatus === 'OK') {
        setIsPdfSaved(true);
        toast.success('Invoice saved successfully!');
      } else {
        toast.error('Failed to save invoice. Please try again.');
      }
    } catch (error) {
      console.error('[LetterHeadPage] Error saving invoice:', error);
      toast.error('Something went wrong while saving the invoice.');
    }
  };

  const buildPartyPayload = (optionField: string): any => {
    const option = optionField === 'billToOption' ? billToOption : shippedToOption;
    const data = option === 'Deputing-office' ? claimProcessData : 
                 option === 'Underwriting-office' ? underWritingData : null;
    const isBillTo = optionField === 'billToOption';
    
    return {
      insurerName,
      officeCode: data?.office_code || '',
      officeName: data?.office_name || '',
      address: data ? `${data.address}, ${data.city}, ${data.state}, ${data.pincode}` : 
               (isBillTo ? invoiceData.receiver.address : invoiceData.consignee.address),
      gstn: data?.gstn || (isBillTo ? '' : invoiceData.consignee.gstin),
      state: data?.state || '',
      stateCode: data ? String(data.state_code).padStart(2, '0') : 
                 (isBillTo ? String(invoiceData.receiver.stateCode).padStart(2, '0') : 
                  String(invoiceData.consignee.stateCode).padStart(2, '0')),
      pan: option === 'Insured' && isBillTo ? invoiceData.receiver.pan : pan,
      gst: option === 'Insured' ? '' : gst,
      city: data?.city || '',
      pincode: data?.pincode || ''
    };
  };

  const deleteItem = async (index: number) => {
    console.log('[LetterHeadPage] Deleting item from backend:', index);
    try {
      await billInvoiceService.deleteItemByReference({
        referenceId: refrenceNo,
        companyGenId,
        sNo: index
      });
      toast.success('Item deleted successfully!');
    } catch (error) {
      console.error('[LetterHeadPage] Error deleting item:', error);
      toast.error('Failed to delete item.');
    }
  };

  const downloadAsPDF = () => {
    console.log('[LetterHeadPage] Generating PDF...');
    
    const pdfTable = pdfTableRef.current;
    if (!pdfTable) {
      toast.error('Failed to generate PDF: Table element not found.');
      return;
    }
    
    html2canvas(pdfTable).then((canvas) => {
      const pdf = new jsPDF('p', 'pt', 'letter');
      const imgData = canvas.toDataURL('image/png');
      const imgWidth = pdf.internal.pageSize.getWidth();
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save('TaxInvoice.pdf');
      
      const fileDataString = pdf.output('datauristring').replace(/^data:application\/pdf;filename=generated\.pdf;base64,/, '');
      setFileData(fileDataString);
      
      toast.success('PDF generated successfully!');
    }).catch(error => {
      console.error('[LetterHeadPage] PDF generation error:', error);
      toast.error('Failed to generate PDF.');
    });
  };

  const handleBack = () => {
    console.log('[LetterHeadPage] Navigating back to accounts');
    navigate('/accounts');
  };

  const getStateFromAddress = (address: string | undefined): string => {
    const stateMap: { [key: string]: string } = {
      'Uttar-Pradesh': 'Uttar Pradesh', 'UP': 'Uttar Pradesh', 'Maharashtra': 'Maharashtra', 
      'Tamil Nadu': 'Tamil Nadu', 'Karnataka': 'Karnataka', 'Gujarat': 'Gujarat'
    };
    const addressParts = (address || '').split(', ');
    const state = addressParts.find(part => Object.keys(stateMap).some(key => part.includes(key))) || 'Unknown';
    return stateMap[state] || state;
  };

  function base64ToBlob(base64Data: string, contentType: string = 'application/octet-stream'): Blob {
    try {
      const byteCharacters = atob(base64Data.replace(/^data:[^;]+;base64,/, ''));
      const byteArray = new Uint8Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteArray[i] = byteCharacters.charCodeAt(i);
      }
      return new Blob([byteArray], { type: contentType });
    } catch (error) {
      console.error('Error converting base64 to Blob:', error);
      throw new Error('Invalid base64 string');
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading invoice data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-8">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm px-6 py-4">
        <div className="flex items-center justify-between max-w-[1400px] mx-auto">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back
            </Button>
            <div className="flex items-center gap-3">
              <FileText className="w-8 h-8 text-purple-600" />
              <h1 className="text-xl text-gray-900 dark:text-gray-100">Invoice Module</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-[1400px] mx-auto px-6 py-6">
        {/* Letter Type Selection */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
          <div className="flex items-center gap-6">
            <Label className="text-base font-semibold text-gray-900 dark:text-gray-100">Generate Letterhead:</Label>
            <RadioGroup value={selectedLetterType} onValueChange={(value) => {
              setSelectedLetterType(value);
              setShowInvoiceBox(value === 'Bill Invoice');
            }} className="flex gap-6">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Bill Invoice" id="bill-invoice" />
                <Label htmlFor="bill-invoice" className="cursor-pointer">Bill Invoice</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="GST Invoice" id="gst-invoice" />
                <Label htmlFor="gst-invoice" className="cursor-pointer">GST Invoice</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Other" id="other" />
                <Label htmlFor="other" className="cursor-pointer">Other</Label>
              </div>
            </RadioGroup>
          </div>
        </div>

        {/* Bill Invoice Section */}
        {selectedLetterType === 'Bill Invoice' && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl mb-6 text-gray-900 dark:text-gray-100">Bill Invoice Report</h2>

            {/* Search Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <Label htmlFor="referenceNumber" className="mb-2 block">Reference Number *</Label>
                <Input
                  id="referenceNumber"
                  value={referenceNumber}
                  onChange={(e) => setReferenceNumber(e.target.value)}
                  placeholder="Enter Reference Number"
                  readOnly={actualReportRef !== ''}
                  className="w-full"
                />
              </div>
              
              <div>
                <Label htmlFor="subjectMatter" className="mb-2 block">Subject Matter *</Label>
                <Input
                  id="subjectMatter"
                  value={subjectMatter}
                  onChange={(e) => setSubjectMatter(e.target.value.toUpperCase())}
                  placeholder="Enter Subject Matter"
                  readOnly={actualReportRef !== ''}
                  className="w-full"
                />
              </div>
            </div>

            {/* Bill To and Shipped To Radio Groups */}
            {showInvoiceBox && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="text-base font-semibold mb-3 block text-gray-900 dark:text-gray-100">Bill To:</Label>
                  <RadioGroup value={billToOption} onValueChange={(value) => {
                    setBillToOption(value);
                    findIgst();
                  }} className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Deputing-office" id="bill-deputing" />
                      <Label htmlFor="bill-deputing" className="cursor-pointer">Deputing Office</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Underwriting-office" id="bill-underwriting" />
                      <Label htmlFor="bill-underwriting" className="cursor-pointer">Underwriting Office</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Insured" id="bill-insured" />
                      <Label htmlFor="bill-insured" className="cursor-pointer">Insured</Label>
                    </div>
                  </RadioGroup>
                </div>
                
                <div>
                  <Label className="text-base font-semibold mb-3 block text-gray-900 dark:text-gray-100">Shipped To:</Label>
                  <RadioGroup value={shippedToOption} onValueChange={(value) => {
                    setShippedToOption(value);
                    findIgst();
                  }} className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Deputing-office" id="ship-deputing" />
                      <Label htmlFor="ship-deputing" className="cursor-pointer">Deputing Office</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Underwriting-office" id="ship-underwriting" />
                      <Label htmlFor="ship-underwriting" className="cursor-pointer">Underwriting Office</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Insured" id="ship-insured" />
                      <Label htmlFor="ship-insured" className="cursor-pointer">Insured</Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Invoice Box */}
        {showInvoiceBox && (
          <div ref={pdfTableRef} className="bg-white dark:bg-gray-800 rounded-lg shadow p-8">
            {/* Header with Logo */}
            <div className="flex justify-between items-start mb-4 pb-4 border-b border-gray-300 dark:border-gray-600">
              <div>
                {logoImage && (
                  <img src={logoImage} alt="Company Logo" className="h-20 mb-2" />
                )}
              </div>
              <div className="text-right">
                <h2 className="text-3xl text-gray-900 dark:text-gray-100">TAX INVOICE</h2>
              </div>
            </div>

            {/* Consigner and Invoice Info */}
            <div className="flex justify-between mb-4 pb-4 border-b border-gray-300 dark:border-gray-600">
              <div className="flex-1">
                <h5 className="mb-2 text-gray-900 dark:text-gray-100">Consigner:</h5>
                <div className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                  <p><strong>{companyData?.fullName || 'NA'}</strong></p>
                  <p><strong>Address:</strong> {companyData?.location}, {companyData?.district}, {companyData?.state}, {companyData?.pinCode}</p>
                  <p><strong>Email:</strong> {companyData?.emailId}</p>
                  <p><strong>Contact:</strong> {surveyor}</p>
                  <p><strong>Phone:</strong> {companyData?.phoneNo}</p>
                  <p><strong>GSTIN:</strong> <span className="text-purple-600">{companyData?.gstNumber}</span></p>
                  <p><strong>State:</strong> {companyData?.state} <strong>State Code:</strong> {companyData?.stateCode}</p>
                </div>
              </div>
              <div className="text-right text-sm text-gray-700 dark:text-gray-300">
                {invoiceData?.invoiceNo && invoiceData.invoiceNo.trim() !== '' && (
                  <p className="mb-2"><strong>Invoice No.</strong> {invoiceData.invoiceNo}</p>
                )}
                <p><strong>Date:</strong> {invoiceData.date}</p>
              </div>
            </div>

            {/* Receiver and Consignee Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 pb-4 border-b border-gray-300 dark:border-gray-600">
              {/* Bill To */}
              <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded">
                <h6 className="mb-2 text-gray-900 dark:text-gray-100">Details of Receiver (Bill To):</h6>
                <div className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                  <p><strong>Name:</strong> {insurerName || 'No insurance company selected'}</p>
                  
                  {billToOption === 'Deputing-office' && claimProcessData && (
                    <>
                      <p><strong>{billToOption} Name:</strong> [{claimProcessData.office_code}] {claimProcessData.office_name}</p>
                      <p><strong>Add:</strong> {claimProcessData.address}, {claimProcessData.city}, {claimProcessData.state}, {claimProcessData.pincode}</p>
                      <p><strong>GSTN:</strong> {claimProcessData.gstn}</p>
                      <p><strong>State:</strong> {claimProcessData.state}</p>
                      <p><strong>State Code:</strong> {String(claimProcessData.state_code).padStart(2, '0')}</p>
                    </>
                  )}
                  
                  {billToOption === 'Underwriting-office' && underWritingData && (
                    <>
                      <p><strong>{billToOption} Name:</strong> [{underWritingData.office_code}] {underWritingData.office_name}</p>
                      <p><strong>Add:</strong> {underWritingData.address}, {underWritingData.city}, {underWritingData.state}, {underWritingData.pincode}</p>
                      <p><strong>GSTN:</strong> {underWritingData.gstn}</p>
                      <p><strong>State:</strong> {underWritingData.state}</p>
                      <p><strong>State Code:</strong> {String(underWritingData.state_code).padStart(2, '0')}</p>
                    </>
                  )}
                  
                  {billToOption === 'Insured' && (
                    <>
                      <p><strong>Add:</strong> {invoiceData.receiver?.address || 'Unknown'}</p>
                      <p><strong>PAN:</strong> {invoiceData.receiver?.pan || 'Unknown'}</p>
                      <p><strong>State:</strong> {getStateFromAddress(invoiceData.receiver?.address)}</p>
                      <p><strong>State Code:</strong> {String(invoiceData.receiver?.stateCode).padStart(2, '0')}</p>
                    </>
                  )}
                </div>
              </div>

              {/* Shipped To */}
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded">
                <h6 className="mb-2 text-gray-900 dark:text-gray-100">Details of Consignee (Shipped To):</h6>
                <div className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                  <p><strong>Name:</strong> {insurerName || 'No insurance company selected'}</p>
                  
                  {shippedToOption === 'Deputing-office' && claimProcessData && (
                    <>
                      <p><strong>{shippedToOption} Name:</strong> [{claimProcessData.office_code}] {claimProcessData.office_name}</p>
                      <p><strong>Add:</strong> {claimProcessData.address}, {claimProcessData.city}, {claimProcessData.state}, {claimProcessData.pincode}</p>
                      <p><strong>GSTN:</strong> {claimProcessData.gstn}</p>
                      <p><strong>State:</strong> {claimProcessData.state}</p>
                      <p><strong>State Code:</strong> {String(claimProcessData.state_code).padStart(2, '0')}</p>
                    </>
                  )}
                  
                  {shippedToOption === 'Underwriting-office' && underWritingData && (
                    <>
                      <p><strong>{shippedToOption} Name:</strong> [{underWritingData.office_code}] {underWritingData.office_name}</p>
                      <p><strong>Add:</strong> {underWritingData.address}, {underWritingData.city}, {underWritingData.state}, {underWritingData.pincode}</p>
                      <p><strong>GSTN:</strong> {underWritingData.gstn}</p>
                      <p><strong>State:</strong> {underWritingData.state}</p>
                      <p><strong>State Code:</strong> {String(underWritingData.state_code).padStart(2, '0')}</p>
                    </>
                  )}
                  
                  {shippedToOption === 'Insured' && (
                    <>
                      <p><strong>Add:</strong> {invoiceData.consignee?.address || 'Unknown'}</p>
                      <p><strong>GSTIN:</strong> {invoiceData.consignee?.gstin || 'Unknown'}</p>
                      <p><strong>State:</strong> {getStateFromAddress(invoiceData.consignee?.address)}</p>
                      <p><strong>State Code:</strong> {String(invoiceData.consignee?.stateCode).padStart(2, '0')}</p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Insurance and Claim Information */}
            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded mb-4 pb-4 border-b border-gray-300 dark:border-gray-600">
              <h6 className="mb-3 text-gray-900 dark:text-gray-100">Insurance and Claim Information</h6>
              <ul className="grid grid-cols-2 gap-2 text-sm text-gray-700 dark:text-gray-300">
                <li><strong>Report Ref. Number:</strong> {refrenceNo}</li>
                <li><strong>Insured Name:</strong> {insuredName}</li>
                <li><strong>Policy Number:</strong> {policyType}</li>
                <li><strong>Claim Number:</strong> {claimNo}</li>
                <li><strong>Asset:</strong> {actualReportRef !== '' ? subjectMatter : asset}</li>
                <li><strong>Date of Loss:</strong> {dateOfloss}</li>
              </ul>
            </div>

            {/* Items Table */}
            <div className="overflow-x-auto mb-4">
              <table className="w-full border-collapse border border-gray-300 dark:border-gray-600 text-sm">
                <thead className="bg-gray-100 dark:bg-gray-700">
                  <tr>
                    <th className="border border-gray-300 dark:border-gray-600 p-2">ID</th>
                    <th className="border border-gray-300 dark:border-gray-600 p-2" style={{width: '70%'}}>Description</th>
                    <th className="border border-gray-300 dark:border-gray-600 p-2" style={{width: '5%'}}>HSN</th>
                    <th className="border border-gray-300 dark:border-gray-600 p-2" style={{width: '8%'}}>Qty</th>
                    <th className="border border-gray-300 dark:border-gray-600 p-2" style={{width: '10%'}}>Price</th>
                    <th className="border border-gray-300 dark:border-gray-600 p-2" style={{width: '5%'}}>Taxable</th>
                    <th className="border border-gray-300 dark:border-gray-600 p-2" style={{width: '10%'}}>GST</th>
                    <th className="border border-gray-300 dark:border-gray-600 p-2" style={{width: '5%'}}>Total</th>
                    <th className="border border-gray-300 dark:border-gray-600 p-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr key={index}>
                      <td className="border border-gray-300 dark:border-gray-600 p-2 text-center">{index + 1}</td>
                      <td className="border border-gray-300 dark:border-gray-600 p-1">
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => {
                            const newItems = [...items];
                            newItems[index].description = e.target.value;
                            setItems(newItems);
                          }}
                          placeholder="Enter description"
                          className="w-full px-2 py-1 border-0 bg-transparent"
                        />
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 p-1">
                        <input
                          type="text"
                          value={item.hsn}
                          onChange={(e) => {
                            const newItems = [...items];
                            newItems[index].hsn = e.target.value;
                            setItems(newItems);
                          }}
                          placeholder="HSN"
                          className="w-full px-2 py-1 border-0 bg-transparent"
                        />
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 p-1">
                        <input
                          type="text"
                          value={item.qty}
                          onChange={(e) => {
                            const newItems = [...items];
                            newItems[index].qty = parseInt(e.target.value) || 0;
                            setItems(newItems);
                            calculateRow(index);
                          }}
                          className="w-full px-2 py-1 border-0 bg-transparent"
                        />
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 p-1">
                        <input
                          type="text"
                          value={item.price}
                          onChange={(e) => {
                            const newItems = [...items];
                            newItems[index].price = e.target.value;
                            setItems(newItems);
                          }}
                          onBlur={() => {
                            formatPrice(index);
                            calculateRow(index);
                          }}
                          placeholder="0.00"
                          className="w-full px-2 py-1 border-0 bg-transparent"
                        />
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 p-2 text-right">{item.taxable.toFixed(2)}</td>
                      <td className="border border-gray-300 dark:border-gray-600 p-1">
                        <select
                          value={item.gstRate}
                          onChange={(e) => {
                            const newItems = [...items];
                            newItems[index].gstRate = e.target.value;
                            setItems(newItems);
                            calculateRow(index);
                          }}
                          className="w-full px-2 py-1 border-0 bg-transparent"
                        >
                          <option value="18">18%</option>
                        </select>
                      </td>
                      <td className="border border-gray-300 dark:border-gray-600 p-2 text-right">{item.total.toFixed(2)}</td>
                      <td className="border border-gray-300 dark:border-gray-600 p-2 text-center">
                        <button
                          onClick={() => removeRow(index)}
                          disabled={items.length <= 1}
                          className="text-red-600 hover:text-red-700 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-100 dark:bg-gray-700">
                  <tr>
                    <td colSpan={3} className="border border-gray-300 dark:border-gray-600 p-2"><strong>Total</strong></td>
                    <td className="border border-gray-300 dark:border-gray-600 p-2"><strong>{getTotalQty()}</strong></td>
                    <td className="border border-gray-300 dark:border-gray-600 p-2 text-right"><strong>{getTotalTaxableAmount().toFixed(2)}</strong></td>
                    <td className="border border-gray-300 dark:border-gray-600 p-2 text-right"><strong>{getTotalTaxableAmount().toFixed(2)}</strong></td>
                    <td className="border border-gray-300 dark:border-gray-600 p-2 text-right"><strong>{getTotalGST().toFixed(2)}</strong></td>
                    <td className="border border-gray-300 dark:border-gray-600 p-2 text-right"><strong>{getTotalAmount().toFixed(2)}</strong></td>
                    <td className="border border-gray-300 dark:border-gray-600 p-2"></td>
                  </tr>
                </tfoot>
              </table>
              <Button onClick={addRow} className="mt-3" variant="outline">
                Add Row ➕
              </Button>
            </div>

            {/* Payment and Totals */}
            <div className="flex justify-between mb-4 pb-4 border-b border-gray-300 dark:border-gray-600">
              <div className="flex-1">
                <h6 className="mb-2 text-gray-900 dark:text-gray-100">Payment Option</h6>
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  <p>{companyData?.fullName}</p>
                  <p>Account: {companyData?.accountNumber}</p>
                  <p>Bank: {companyData?.bankName}</p>
                  <p>IFSC: {companyData?.ifscCode}</p>
                </div>
              </div>
              <div className="text-right text-sm text-gray-700 dark:text-gray-300">
                <p className="mb-1"><strong>Subtotal:</strong> ₹{invoiceData.subtotal.toFixed(2)}</p>
                {!isIgst && <p className="mb-1"><strong>SGST 9%:</strong> ₹{invoiceData.sgst.toFixed(2)}</p>}
                {!isIgst && <p className="mb-1"><strong>CGST 9%:</strong> ₹{invoiceData.cgst.toFixed(2)}</p>}
                {isIgst && <p className="mb-1"><strong>IGST 18%:</strong> ₹{invoiceData.igst.toFixed(2)}</p>}
                <h5 className="mt-3 text-base text-gray-900 dark:text-gray-100"><strong>Total Invoice Value: ₹{invoiceData.totalValue.toFixed(2)}</strong></h5>
                <h5 className="text-base text-gray-900 dark:text-gray-100"><strong>Roundoff: ₹{invoiceData.totalValue.toFixed(2)}</strong></h5>
                <h5 className="text-base text-gray-900 dark:text-gray-100"><strong>Total in Words: {invoiceData.totalValueWords}</strong></h5>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 justify-center">
              <Button onClick={handleSaveInvoice} className="bg-purple-600 hover:bg-purple-700">
                <Save className="w-4 h-4 mr-2" />
                Save
              </Button>
              <Button 
                onClick={downloadAsPDF} 
                disabled={!isPdfSaved}
                className="bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4 mr-2" />
                Generate PDF
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
