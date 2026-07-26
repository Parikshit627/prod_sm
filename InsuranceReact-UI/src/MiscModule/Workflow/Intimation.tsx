import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form@7.55.0';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Button } from '../../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { ChevronDown, ChevronUp, AlertTriangle, Clock, Download, Save, Edit, RotateCcw } from 'lucide-react';
import { Separator } from '../../components/ui/separator';
import { Textarea } from '../../components/ui/textarea';
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../../components/ui/alert-dialog';
import {
  insurers,
  deputingOffices,
  underwritingOffices,
  branches,
  surveyors,
  backOfficers,
  existingCases,
  sampleCattleData,
  defaultIntimationData,
  type IntimationFormData,
  type IntimationComment,
} from '../../MISC_DUMMY_DATA/IntimationDummyData';

/**
 * Intimation - Form Component with react-hook-form
 * 
 * This component manages Non-Motor claim intimation with full form validation
 * and structured data submission.
 */
export function Intimation() {
  const { register, handleSubmit, control, watch, reset, formState: { errors } } = useForm<IntimationFormData>({
    defaultValues: sampleCattleData,
  });

  // UI State
  const [insurerExpanded, setInsurerExpanded] = useState(false);
  const [insuredExpanded, setInsuredExpanded] = useState(false);
  const [workshopExpanded, setWorkshopExpanded] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Alert states
  const [showDuplicateAlert, setShowDuplicateAlert] = useState(false);
  const [duplicateMessage, setDuplicateMessage] = useState('');
  const [showProximityAlert, setShowProximityAlert] = useState(false);
  const [proximityMessage, setProximityMessage] = useState('');

  // Comments state
  const [comments, setComments] = useState<IntimationComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);

  // Watch form values for validation
  const watchedValues = watch();

  // Format date to DD/MM/YYYY
  const formatDateForDisplay = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Check for date proximity warnings
  const checkDateProximity = (dateLoss: string, policyStart: string, policyEnd: string) => {
    console.log('  - Checking date proximity...', { dateLoss, policyStart, policyEnd });
    if (!dateLoss || !policyStart || !policyEnd) return;

    const lossDate = new Date(dateLoss);
    const startDate = new Date(policyStart);
    const endDate = new Date(policyEnd);

    // Check if loss date is within policy period
    if (lossDate >= startDate && lossDate <= endDate) {
      // Check proximity to policy start (within 15 days)
      const daysDiffFromStart = Math.abs((lossDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

      // Check proximity to policy end (within 15 days)
      const daysDiffFromEnd = Math.abs((endDate.getTime() - lossDate.getTime()) / (1000 * 60 * 60 * 24));

      if (daysDiffFromStart <= 15) {
        setProximityMessage(`⚠️ Close Proximity Alert: Date of Loss is within ${Math.ceil(daysDiffFromStart)} days of Policy Start Date. Please verify the loss details carefully.`);
        setShowProximityAlert(true);
      } else if (daysDiffFromEnd <= 15) {
        setProximityMessage(`⚠️ Close Proximity Alert: Date of Loss is within ${Math.ceil(daysDiffFromEnd)} days of Policy End Date. Please verify the loss details carefully.`);
        setShowProximityAlert(true);
      }
    }
  };

  // Check for duplicate cases
  const checkDuplicateCase = (data: IntimationFormData) => {
    console.log('  - Checking for duplicate cases...');
    const duplicateByPolicy = existingCases.find(
      (case_) => case_.policyNo === data.policyNo && case_.dateLoss === data.dateLoss
    );

    const duplicateByClaim = existingCases.find(
      (case_) => case_.claimNo === data.claimNo && case_.dateLoss === data.dateLoss
    );

    const duplicateByAsset = existingCases.find(
      (case_) => case_.assetDetail === data.assetDetail && case_.dateLoss === data.dateLoss
    );

    if (duplicateByPolicy) {
      const message = `A case already exists for Policy No. ${data.policyNo} with the same date of loss (${formatDateForDisplay(data.dateLoss)}). Cannot create duplicate case.`;
      setDuplicateMessage(message);
      setShowDuplicateAlert(true);
      return true;
    }

    if (duplicateByClaim) {
      const message = `A case already exists for Claim No. ${data.claimNo} with the same date of loss (${formatDateForDisplay(data.dateLoss)}). Cannot create duplicate case.`;
      setDuplicateMessage(message);
      setShowDuplicateAlert(true);
      return true;
    }

    if (duplicateByAsset) {
      const message = `A case already exists for Asset Detail ${data.assetDetail} with the same date of loss (${formatDateForDisplay(data.dateLoss)}). Cannot create duplicate case.`;
      setDuplicateMessage(message);
      setShowDuplicateAlert(true);
      return true;
    }

    console.log('  ✅ No duplicates found');
    return false;
  };

  // Form submission handler
  const onSubmit = (data: IntimationFormData) => {
    console.log('=== INTIMATION FORM SUBMISSION START ===');
    console.log('Step 1: Form Data Received:', data);
    console.log('Step 1a: Data Types Check:', {
      estimatedAmount: { value: data.estimatedAmount, type: typeof data.estimatedAmount },
      provisionalAmount: { value: data.provisionalAmount, type: typeof data.provisionalAmount },
    });
    // Check for duplicates
    if (checkDuplicateCase(data)) {
      return;
    }

    // Check date proximity
    if (data.dateLoss && data.policyStart && data.policyEnd) {
      checkDateProximity(data.dateLoss, data.policyStart, data.policyEnd);
    }

    // Prepare comprehensive API payload with ALL form fields
    const apiPayload = {
      // Basic Claim Information
      nonMotorType: data.nonMotorType,
      surveyType: data.surveyType,
      dateIntimation: data.dateIntimation,
      dateLoss: data.dateLoss,
      placeLoss: data.placeLoss,

      // Asset & Policy Details
      assetDetail: data.assetDetail,
      policyStart: data.policyStart,
      policyTime: data.policyTime,
      policyEnd: data.policyEnd,
      policyNo: data.policyNo,
      claimNo: data.claimNo,
      tempRefNo: data.tempRefNo,

      // Insurer Details
      insurer: data.insurer,
      insurerName: data.insurerName,
      deputingOffice: data.deputingOffice,
      deputingOfficeName: data.deputingOfficeName,
      deputingAddress: data.deputingAddress,
      underwritingOffice: data.underwritingOffice,
      underwritingOfficeName: data.underwritingOfficeName,
      underwritingAddress: data.underwritingAddress,

      // Insured Details
      insuredName: data.insuredName,
      insuredMobile: data.insuredMobile,
      insuredEmail: data.insuredEmail,
      insuredAddress: data.insuredAddress,
      insuredPAN: data.insuredPAN,
      insuredAadhaar: data.insuredAadhaar,
      insuredGSTN: data.insuredGSTN,
      insuredAccountNo: data.insuredAccountNo,
      insuredBankName: data.insuredBankName,
      insuredIFSC: data.insuredIFSC,

      // Workshop/Reinstatement Details
      workshopName: data.workshopName,
      workshopMobile: data.workshopMobile,
      workshopEmail: data.workshopEmail,
      workshopAddress: data.workshopAddress,
      workshopPinCode: data.workshopPinCode,
      workshopGSTN: data.workshopGSTN,
      workshopType: data.workshopType,
      workshopAccountNo: data.workshopAccountNo,
      workshopBankName: data.workshopBankName,
      workshopIFSC: data.workshopIFSC,

      // Estimate Details
      estimateDate: data.estimateDate,
      estimatedAmount: data.estimatedAmount,
      provisionalAmount: data.provisionalAmount,

      // Assignment Details
      branch: data.branch,
      surveyor: data.surveyor,
      surveyorMobile: data.surveyorMobile,
      surveyorEmail: data.surveyorEmail,
      backOfficer: data.backOfficer,
      backOfficerMobile: data.backOfficerMobile,
      backOfficerEmail: data.backOfficerEmail,

      // Comments
      comments: comments,

      // Metadata
      metadata: {
        createdAt: new Date().toISOString(),
        source: 'web-intimation-form',
        formVersion: '1.0'
      }
    };

    // Log the API payload
    console.log('📤 API POST Payload - Complete Form Data:');
    console.log(JSON.stringify(apiPayload, null, 2));
    console.log('Type Check - estimatedAmount:', typeof apiPayload.estimatedAmount, apiPayload.estimatedAmount);
    console.log('Type Check - provisionalAmount:', typeof apiPayload.provisionalAmount, apiPayload.provisionalAmount);
    console.log('=== INTIMATION FORM SUBMISSION END ===');

    alert('✅ Claim reference created successfully!\n\nCheck console for complete API payload with all form fields.');
  };

  // Handle CSV Import
  const handleImportCSV = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const csvData = event.target?.result as string;
          console.log('CSV data loaded:', csvData);
          alert('CSV file loaded successfully! Data processing would be implemented here.');
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  // Handle comments
  const handleAddComment = () => {
    if (newComment.trim() && newComment.length <= 500) {
      const timestamp = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });

      setComments([...comments, { text: newComment.trim(), timestamp }]);
      setNewComment('');
    }
  };

  const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (value.length <= 500) {
      setNewComment(value);
    }
  };

  const handleDownloadTemplate = () => {
    // Transposed CSV Template (Vertical format) - Non-Motor
    const nonMotorTemplate = `Field,Value
Department,Non-Motor
Non-Motor Type,Miscellaneous
Survey Type,Final Survey
Date of Intimation,15/10/2025
Date of Loss,12/10/2025
Place of Loss,Shop No. 15 Central Market Delhi
Asset Detail,OIC1008A
Policy Start,01/07/2024
Policy Time,00:00
Policy End,30/06/2025
Policy No,POL2024112233
Claim No,CLM2024334455
Temp Ref No,TMP2024556677
Insurer,UIIC
Insurer Name,United India Insurance Company Limited
Insured Name,Mukesh Sharma
Mobile No,9876543210
Email,mukesh.sharma@gmail.com
Estimated Amount,45000.00
Provisional Amount,30000.00
Reinstatement With,Local Contractor Services
Workshop Mobile,9123456789
Workshop Email,contractor@example.com`;

    const csvContent = nonMotorTemplate;
    const filename = 'non_motor_claim_template.csv';

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="h-full w-full overflow-auto bg-gray-50 dark:bg-gradient-to-br dark:from-slate-900 dark:to-slate-950 p-3 sm:p-4 lg:p-6">
      <div className="max-w-[1800px] mx-auto">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col lg:flex-row gap-5 lg:gap-6 flex-wrap">
          {/* Main Form */}
          <div className={`flex-1 order-1 lg:order-none bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-slate-700 p-3 sm:p-4 lg:p-6 space-y-5 lg:space-y-6 transition-all duration-300 ${isTransitioning ? 'opacity-75 scale-[0.99]' : 'opacity-100 scale-100'} border-l-4 border-l-orange-500`}>

            {/* Header Section - Non-Motor Type Selection */}
            <div className="flex flex-col sm:flex-row items-start justify-between gap-3 sm:gap-4 pb-4 border-b-2 transition-colors border-orange-200 dark:border-orange-800">
              <div className="w-full sm:flex-1">
                <Label htmlFor="nonMotorType" className="mb-2 block text-gray-900 dark:text-slate-200">Non-Motor Type</Label>
                <div className="w-full sm:max-w-[280px]">
                  <Controller
                    name="nonMotorType"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="bg-gradient-to-r from-orange-600 to-orange-700 text-white border-orange-800 hover:from-orange-700 hover:to-orange-800 transition-all shadow-lg hover:shadow-xl">
                          <SelectValue placeholder="Select Type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cattle">🐄 Cattle</SelectItem>
                          <SelectItem value="shopkeeper" >🏪 Shopkeeper </SelectItem>
                          <SelectItem value="burglary" >🔐 Burglary</SelectItem>
                          <SelectItem value="property">🏠 Property </SelectItem>
                          <SelectItem value="liability" >⚖️ Liability</SelectItem>
                          <SelectItem value="marine" >🚢 Marine </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                {/* Type Status Indicator */}
                <div className="mt-2 flex items-center gap-2 text-sm text-orange-600 dark:text-orange-400">
                  <div className="w-2 h-2 rounded-full animate-pulse bg-orange-500 dark:bg-orange-400"></div>
                  <span>
                    Active: Non-Motor Department{watchedValues.nonMotorType ? ` (${watchedValues.nonMotorType.replace('-', ' ').toUpperCase()})` : ''}
                  </span>
                </div>
              </div>
              <div className="w-full sm:flex-1"></div>
              <div className="w-full sm:flex-shrink-0 sm:w-auto sm:self-end">
                <Button
                  type="button"
                  onClick={handleImportCSV}
                  className="w-full sm:w-auto bg-green-700 hover:bg-green-800 text-white px-6 sm:px-8 transition-all shadow-md hover:shadow-lg"
                >
                  Import CSV
                </Button>
              </div>
            </div>

            {/* First Row - 4 Columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 lg:gap-4">
              <div className="space-y-2">
                <Label htmlFor="surveyType" className="text-gray-900 dark:text-slate-200">Survey Type</Label>
                <Controller
                  name="surveyType"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full text-white transition-colors bg-gradient-to-r from-orange-700 to-orange-800 hover:from-orange-800 hover:to-orange-900">
                        <SelectValue placeholder="Select Survey Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="final">Final Survey</SelectItem>
                        <SelectItem value="spot">Spot Survey</SelectItem>
                        <SelectItem value="reinspection">Re-Inspection</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dateIntimation" className="text-gray-900 dark:text-slate-200">Date of Intimation</Label>
                <Input
                  id="dateIntimation"
                  type="date"
                  {...register('dateIntimation')}
                  className="border-2 bg-white dark:bg-slate-900 transition-colors border-orange-600 dark:border-orange-500 hover:border-orange-700 dark:hover:border-orange-400 text-gray-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dateLoss" className="text-gray-900 dark:text-slate-200">Date of Loss</Label>
                <Input
                  id="dateLoss"
                  type="date"
                  {...register('dateLoss')}
                  className="border-2 bg-white dark:bg-slate-900 transition-colors border-orange-600 dark:border-orange-500 hover:border-orange-700 dark:hover:border-orange-400 text-gray-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="placeLoss" className="text-gray-900 dark:text-slate-200">Place of Loss</Label>
                <Input
                  id="placeLoss"
                  {...register('placeLoss')}
                  placeholder="e.g., BARAUT (BAGHPAT)"
                  className="border-2 bg-white dark:bg-slate-900 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 border-orange-600 dark:border-orange-500 hover:border-orange-700 dark:hover:border-orange-400 text-gray-900 dark:text-slate-100"
                />
              </div>
            </div>

            {/* Second Row - 4 Columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 lg:gap-4">
              <div className="space-y-2">
                <Label htmlFor="assetDetail" className="text-gray-900 dark:text-slate-200">
                  Asset Detail (Sr. No./Tag No.)
                </Label>
                <Input
                  id="assetDetail"
                  {...register('assetDetail')}
                  placeholder="e.g., OIC1008A"
                  className={`border-2 transition-colors border-orange-600 bg-orange-50 dark:bg-orange-950/30 placeholder:text-orange-400 dark:placeholder:text-orange-600 hover:border-orange-700 text-gray-900 dark:text-slate-100 ${watchedValues.assetDetail ? 'font-bold' : 'font-normal'}`}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="policyStart" className="text-gray-900 dark:text-slate-200">Policy Start</Label>
                <Input
                  id="policyStart"
                  type="date"
                  {...register('policyStart')}
                  className="border-2 bg-white dark:bg-slate-900 transition-colors border-orange-600 dark:border-orange-500 hover:border-orange-700 dark:hover:border-orange-400 text-gray-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="policyTime" className="text-gray-900 dark:text-slate-200">Policy Time</Label>
                <Input
                  id="policyTime"
                  type="time"
                  {...register('policyTime')}
                  className="border-2 bg-white dark:bg-slate-900 transition-colors border-orange-600 dark:border-orange-500 hover:border-orange-700 dark:hover:border-orange-400 text-gray-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="policyEnd" className="text-gray-900 dark:text-slate-200">Policy End</Label>
                <Input
                  id="policyEnd"
                  type="date"
                  {...register('policyEnd')}
                  className="border-2 bg-white dark:bg-slate-900 transition-colors border-orange-600 dark:border-orange-500 hover:border-orange-700 dark:hover:border-orange-400 text-gray-900 dark:text-slate-100"
                />
              </div>
            </div>

            {/* Third Row - 3 Columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
              <div className="space-y-2">
                <Label htmlFor="policyNo" className="text-gray-900 dark:text-slate-200">Policy No.</Label>
                <Input
                  id="policyNo"
                  {...register('policyNo')}
                  placeholder="e.g., POL2024123456"
                  className={`border-2 transition-colors border-orange-400 bg-orange-50 dark:bg-orange-950/30 placeholder:text-orange-400 dark:placeholder:text-orange-600 hover:border-orange-500 text-gray-900 dark:text-slate-100 ${watchedValues.policyNo ? 'font-bold' : 'font-normal'}`}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="claimNo" className="text-gray-900 dark:text-slate-200">Claim No.</Label>
                <Input
                  id="claimNo"
                  {...register('claimNo')}
                  placeholder="e.g., CLM2024123456"
                  className={`border-2 transition-colors border-orange-400 bg-orange-50 dark:bg-orange-950/30 placeholder:text-orange-400 dark:placeholder:text-orange-600 hover:border-orange-500 text-gray-900 dark:text-slate-100 ${watchedValues.claimNo ? 'font-bold' : 'font-normal'}`}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tempRefNo" className="text-gray-900 dark:text-slate-200">Temp. Ref. No.</Label>
                <Input
                  id="tempRefNo"
                  {...register('tempRefNo')}
                  placeholder="e.g., TMP2024123456"
                  className="border-2 transition-colors border-orange-400 bg-orange-50 dark:bg-orange-950/30 placeholder:text-orange-400 dark:placeholder:text-orange-600 hover:border-orange-500 text-gray-900 dark:text-slate-100"
                />
              </div>
            </div>

            <Separator className="my-6 dark:bg-slate-700" />

            {/* Insurer Section - Collapsible */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-end">
                <div className="lg:col-span-2 space-y-2">
                  <Label htmlFor="insurer" className="text-gray-900 dark:text-slate-200">Select Insurer</Label>
                  <Controller
                    name="insurer"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full bg-gradient-to-r from-purple-700 to-indigo-700 text-white border-purple-800 hover:from-purple-800 hover:to-indigo-800 transition-all shadow-md">
                          <SelectValue placeholder="( By default )" />
                        </SelectTrigger>
                        <SelectContent>
                          {insurers.map((insurer) => (
                            <SelectItem key={insurer} value={insurer.toLowerCase().replace(/\s+/g, '-')}>
                              {insurer}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="lg:col-span-5 space-y-2">
                  <Label htmlFor="insurerName" className="text-gray-900 dark:text-slate-200">Insurer Name</Label>
                  <Input
                    id="insurerName"
                    {...register('insurerName')}
                    placeholder="Full name of Company"
                    className="border-2 border-gray-400 dark:border-slate-600 bg-orange-50 dark:bg-orange-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                  />
                </div>
                <div className="lg:col-span-4"></div>
                <div className="lg:col-span-1">
                  <Button
                    type="button"
                    onClick={() => setInsurerExpanded(!insurerExpanded)}
                    className="w-full h-10 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-1 border border-indigo-500"
                    title="More Details"
                  >
                    {insurerExpanded ? (
                      <ChevronUp className="w-5 h-5 text-yellow-300" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-yellow-300" />
                    )}
                  </Button>
                </div>
              </div>

              {insurerExpanded && (
                <div className="space-y-3 lg:space-y-4 pt-4 pl-0 lg:pl-4 border-l-4 border-indigo-200 dark:border-indigo-800">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4">
                    <div className="lg:col-span-2 space-y-2">
                      <Label htmlFor="deputingOffice" className="text-slate-700 dark:text-slate-200">Deputing Office</Label>
                      <Controller
                        name="deputingOffice"
                        control={control}
                        render={({ field }) => (
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-700 hover:from-emerald-700 hover:to-teal-700 transition-all shadow-md">
                              <SelectValue placeholder="( By default )" />
                            </SelectTrigger>
                            <SelectContent>
                              {deputingOffices.map((office, idx) => (
                                <SelectItem key={idx} value={`do-00${idx + 1}`}>
                                  {office}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                    <div className="lg:col-span-4 space-y-2">
                      <Label htmlFor="deputingOfficeName" className="text-slate-700 dark:text-slate-200">Office Name</Label>
                      <Input
                        id="deputingOfficeName"
                        {...register('deputingOfficeName')}
                        placeholder="Full name of Office"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="lg:col-span-6 space-y-2">
                      <Label htmlFor="deputingAddress" className="text-slate-700 dark:text-slate-200">Address</Label>
                      <Input
                        id="deputingAddress"
                        {...register('deputingAddress')}
                        placeholder="Office Address"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4">
                    <div className="lg:col-span-2 space-y-2">
                      <Label htmlFor="underwritingOffice" className="text-slate-700 dark:text-slate-200">Underwriting Office</Label>
                      <Controller
                        name="underwritingOffice"
                        control={control}
                        render={({ field }) => (
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger className="w-full bg-gradient-to-r from-amber-600 to-orange-600 text-white border-amber-700 hover:from-amber-700 hover:to-orange-700 transition-all shadow-md">
                              <SelectValue placeholder="( By default )" />
                            </SelectTrigger>
                            <SelectContent>
                              {underwritingOffices.map((office, idx) => (
                                <SelectItem key={idx} value={`uo-10${idx + 1}`}>
                                  {office}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                    <div className="lg:col-span-4 space-y-2">
                      <Label htmlFor="underwritingOfficeName" className="text-slate-700 dark:text-slate-200">Office Name</Label>
                      <Input
                        id="underwritingOfficeName"
                        {...register('underwritingOfficeName')}
                        placeholder="Full name of Office"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="lg:col-span-6 space-y-2">
                      <Label htmlFor="underwritingAddress" className="text-slate-700 dark:text-slate-200">Address</Label>
                      <Input
                        id="underwritingAddress"
                        {...register('underwritingAddress')}
                        placeholder="Office Address"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Separator className="my-6 dark:bg-slate-700" />

            {/* Insured Name Section - Collapsible */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-end">
                <div className="lg:col-span-3 space-y-2">
                  <Label htmlFor="insuredName" className="text-gray-900 dark:text-slate-200">Insured Name</Label>
                  <Input
                    id="insuredName"
                    {...register('insuredName')}
                    placeholder="e.g., Rajesh Kumar"
                    className={`border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100 ${watchedValues.insuredName ? 'font-bold' : 'font-normal'}`}
                  />
                </div>
                <div className="lg:col-span-3 space-y-2">
                  <Label htmlFor="insuredMobile" className="text-gray-900 dark:text-slate-200">Mobile No.</Label>
                  <Input
                    id="insuredMobile"
                    {...register('insuredMobile')}
                    placeholder="e.g., 9876543210"
                    className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                  />
                </div>
                <div className="lg:col-span-5 space-y-2">
                  <Label htmlFor="insuredEmail" className="text-gray-900 dark:text-slate-200">E-mail</Label>
                  <Input
                    id="insuredEmail"
                    type="email"
                    {...register('insuredEmail')}
                    placeholder="e.g., rajesh@example.com"
                    className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                  />
                </div>
                <div className="lg:col-span-1">
                  <Button
                    type="button"
                    onClick={() => setInsuredExpanded(!insuredExpanded)}
                    className="w-full h-10 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-1 border border-indigo-500"
                    title="More Details"
                  >
                    {insuredExpanded ? (
                      <ChevronUp className="w-5 h-5 text-yellow-300" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-yellow-300" />
                    )}
                  </Button>
                </div>
              </div>

              {insuredExpanded && (
                <div className="space-y-3 lg:space-y-4 pt-4 pl-0 lg:pl-4 border-l-4 border-indigo-200 dark:border-indigo-800">
                  <div className="grid grid-cols-1 gap-3 lg:gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="insuredAddress" className="text-slate-700 dark:text-slate-200">Address</Label>
                      <Input
                        id="insuredAddress"
                        {...register('insuredAddress')}
                        placeholder="e.g., 123, Main Street, City, State - PIN"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="insuredPAN" className="text-slate-700 dark:text-slate-200">PAN</Label>
                      <Input
                        id="insuredPAN"
                        {...register('insuredPAN')}
                        placeholder="e.g., ABCDE1234F"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="insuredAadhaar" className="text-slate-700 dark:text-slate-200">AADHAAR</Label>
                      <Input
                        id="insuredAadhaar"
                        {...register('insuredAadhaar')}
                        placeholder="e.g., 1234 5678 9012"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="insuredGSTN" className="text-slate-700 dark:text-slate-200">GSTN (if any)</Label>
                      <Input
                        id="insuredGSTN"
                        {...register('insuredGSTN')}
                        placeholder="e.g., 07ABCDE1234F1Z5"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="insuredAccountNo" className="text-slate-700 dark:text-slate-200">Account No</Label>
                      <Input
                        id="insuredAccountNo"
                        {...register('insuredAccountNo')}
                        placeholder="e.g., 1234567890123456"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="insuredBankName" className="text-slate-700 dark:text-slate-200">Bank Name</Label>
                      <Input
                        id="insuredBankName"
                        {...register('insuredBankName')}
                        placeholder="e.g., State Bank of India"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="insuredIFSC" className="text-slate-700 dark:text-slate-200">IFSC</Label>
                      <Input
                        id="insuredIFSC"
                        {...register('insuredIFSC')}
                        placeholder="e.g., SBIN0001234"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Separator className="my-6 dark:bg-slate-700" />

            {/* Workshop Section - Collapsible */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-end">
                <div className="lg:col-span-4 space-y-2">
                  <Label htmlFor="workshopName" className="text-slate-700 dark:text-slate-200">
                    Reinstatement With, If any?
                  </Label>
                  <Input
                    id="workshopName"
                    {...register('workshopName')}
                    placeholder="e.g., Auto Care Services"
                    className="border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-cyan-500 dark:placeholder:text-cyan-700 text-gray-900 dark:text-slate-100"
                  />
                </div>
                <div className="lg:col-span-3 space-y-2">
                  <Label htmlFor="workshopMobile" className="text-slate-700 dark:text-slate-200">Mobile No.</Label>
                  <Input
                    id="workshopMobile"
                    {...register('workshopMobile')}
                    placeholder="e.g., 9876543210"
                    className="border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-cyan-500 dark:placeholder:text-cyan-700 text-gray-900 dark:text-slate-100"
                  />
                </div>
                <div className="lg:col-span-4 space-y-2">
                  <Label htmlFor="workshopEmail" className="text-slate-700 dark:text-slate-200">E-mail</Label>
                  <Input
                    id="workshopEmail"
                    type="email"
                    {...register('workshopEmail')}
                    placeholder="e.g., workshop@example.com"
                    className="border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-cyan-500 dark:placeholder:text-cyan-700 text-gray-900 dark:text-slate-100"
                  />
                </div>
                <div className="lg:col-span-1">
                  <Button
                    type="button"
                    onClick={() => setWorkshopExpanded(!workshopExpanded)}
                    className="w-full h-10 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-1 border border-indigo-500"
                    title="More Details"
                  >
                    {workshopExpanded ? (
                      <ChevronUp className="w-5 h-5 text-yellow-300" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-yellow-300" />
                    )}
                  </Button>
                </div>
              </div>

              {workshopExpanded && (
                <div className="space-y-3 lg:space-y-4 pt-4 pl-0 lg:pl-4 border-l-4 border-indigo-200 dark:border-indigo-800">
                  <div className="grid grid-cols-1 gap-3 lg:gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="workshopAddress" className="text-slate-700 dark:text-slate-200">Address</Label>
                      <Input
                        id="workshopAddress"
                        {...register('workshopAddress')}
                        placeholder="e.g., Plot No. 123, Industrial Area, City"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-cyan-500 dark:placeholder:text-cyan-700 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="workshopPinCode" className="text-slate-700 dark:text-slate-200">Pin Code</Label>
                      <Input
                        id="workshopPinCode"
                        {...register('workshopPinCode')}
                        placeholder="e.g., 110001"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-cyan-500 dark:placeholder:text-cyan-700 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="workshopGSTN" className="text-slate-700 dark:text-slate-200">GSTN (if any)</Label>
                      <Input
                        id="workshopGSTN"
                        {...register('workshopGSTN')}
                        placeholder="e.g., 09ABCDE1234F1Z5"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-cyan-500 dark:placeholder:text-cyan-700 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="workshopType" className="text-slate-700 dark:text-slate-200">Workshop Type</Label>
                      <Controller
                        name="workshopType"
                        control={control}
                        render={({ field }) => (
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger className="w-full border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors text-gray-900 dark:text-slate-100">
                              <SelectValue placeholder="Select Type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="dealer">Dealer</SelectItem>
                              <SelectItem value="authorized">Authorized</SelectItem>
                              <SelectItem value="local">Local</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="workshopAccountNo" className="text-slate-700 dark:text-slate-200">Account No</Label>
                      <Input
                        id="workshopAccountNo"
                        {...register('workshopAccountNo')}
                        placeholder="e.g., 1234567890123456"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-cyan-500 dark:placeholder:text-cyan-700 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="workshopBankName" className="text-slate-700 dark:text-slate-200">Bank Name</Label>
                      <Input
                        id="workshopBankName"
                        {...register('workshopBankName')}
                        placeholder="e.g., HDFC Bank"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-cyan-500 dark:placeholder:text-cyan-700 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="workshopIFSC" className="text-slate-700 dark:text-slate-200">IFSC</Label>
                      <Input
                        id="workshopIFSC"
                        {...register('workshopIFSC')}
                        placeholder="e.g., HDFC0001234"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-cyan-500 dark:placeholder:text-cyan-700 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Separator className="my-6 dark:bg-slate-700" />

            {/* Estimate Date, Estimated and Provisional Amount Section */}
            <div className="py-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
                <div className="space-y-2">
                  <Label htmlFor="estimateDate" className="block text-center text-gray-900 dark:text-slate-200">Estimate Date</Label>
                  <Input
                    id="estimateDate"
                    type="date"
                    {...register('estimateDate')}
                    className="border-2 text-center transition-colors bg-orange-100 dark:bg-orange-950/30 border-orange-400 dark:border-orange-600 hover:border-orange-500 dark:hover:border-orange-500 text-gray-900 dark:text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="estimatedAmount" className="block text-center text-gray-900 dark:text-slate-200">Estimated Amount</Label>
                  <Input
                    id="estimatedAmount"
                    type="number"
                    step="0.01"
                    {...register('estimatedAmount', { valueAsNumber: true })}
                    placeholder="e.g., 50000.00"
                    className="border-2 text-center transition-colors bg-orange-100 dark:bg-orange-950/30 border-orange-400 dark:border-orange-600 hover:border-orange-500 dark:hover:border-orange-500 placeholder:text-orange-400 dark:placeholder:text-orange-600 text-gray-900 dark:text-slate-100"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="provisionalAmount" className="block text-center text-gray-900 dark:text-slate-200">Provisional Amount</Label>
                  <Input
                    id="provisionalAmount"
                    type="number"
                    step="0.01"
                    {...register('provisionalAmount', { valueAsNumber: true })}
                    placeholder="e.g., 35000.00"
                    className="border-2 text-center transition-colors bg-orange-100 dark:bg-orange-950/30 border-orange-400 dark:border-orange-600 hover:border-orange-500 dark:hover:border-orange-500 placeholder:text-orange-400 dark:placeholder:text-orange-600 text-gray-900 dark:text-slate-100"
                  />
                </div>
              </div>
            </div>

            {/* Duplicate Case Alert Dialog */}
            <AlertDialog open={showDuplicateAlert} onOpenChange={setShowDuplicateAlert}>
              <AlertDialogContent className="max-w-md">
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2 text-red-600">
                    <AlertTriangle className="w-5 h-5" />
                    Duplicate Case Detected
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-gray-700 dark:text-slate-300">
                    {duplicateMessage}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogAction
                    onClick={() => setShowDuplicateAlert(false)}
                    className="bg-red-600 hover:bg-red-700 text-white"
                  >
                    OK
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            {/* Date Proximity Alert Dialog */}
            <AlertDialog open={showProximityAlert} onOpenChange={setShowProximityAlert}>
              <AlertDialogContent className="max-w-lg">
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2 text-amber-600">
                    <Clock className="w-5 h-5" />
                    Close Proximity Flag
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-gray-700 dark:text-slate-300">
                    {proximityMessage}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogAction
                    onClick={() => setShowProximityAlert(false)}
                    className="bg-amber-600 hover:bg-amber-700 text-white"
                  >
                    Acknowledged
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>

          {/* Right Sidebar */}
          <div className="w-full lg:w-72 xl:w-80 flex-shrink-0 space-y-4 lg:space-y-6 order-2 lg:order-none">
            {/* Branch & Surveyor Information */}
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg border-2 border-gray-200 dark:border-slate-700 p-3 lg:p-4">
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="branch" className="text-gray-900 dark:text-slate-200">Branch</Label>
                  <Controller
                    name="branch"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full border-2 border-blue-800 bg-blue-800 text-white hover:bg-blue-900 transition-colors">
                          <SelectValue placeholder="Select Branch" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="select">Select Branch</SelectItem>
                          {branches.map((branchName) => (
                            <SelectItem key={branchName} value={branchName.toLowerCase().replace(/\s+/g, '-')}>
                              {branchName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="surveyorName" className="text-gray-900 dark:text-slate-200">Surveyor Name</Label>
                  <Controller
                    name="surveyor"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full border-2 border-teal-600 bg-teal-100 text-teal-900 hover:border-teal-700 transition-colors">
                          <SelectValue placeholder="Select Surveyor" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="select">Select Surveyor</SelectItem>
                          {surveyors.map((surveyorName) => (
                            <SelectItem key={surveyorName} value={surveyorName.toLowerCase().replace(/\s+/g, '-')}>
                              {surveyorName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="surveyorMobile" className="text-slate-700 dark:text-slate-200">Surveyor Mobile</Label>
                  <Input
                    id="surveyorMobile"
                    {...register('surveyorMobile')}
                    placeholder="e.g., 9876543210"
                    className="border-2 border-gray-400 dark:border-slate-600 bg-gray-200 dark:bg-slate-900 text-gray-900 dark:text-slate-100 placeholder:text-gray-500 dark:placeholder:text-slate-500 hover:border-gray-500 dark:hover:border-slate-500 transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="surveyorEmail" className="text-slate-700 dark:text-slate-200">Surveyor Email</Label>
                  <Input
                    id="surveyorEmail"
                    type="email"
                    {...register('surveyorEmail')}
                    placeholder="e.g., surveyor@example.com"
                    className="border-2 border-gray-400 dark:border-slate-600 bg-gray-200 dark:bg-slate-900 text-gray-900 dark:text-slate-100 placeholder:text-gray-500 dark:placeholder:text-slate-500 hover:border-gray-500 dark:hover:border-slate-500 transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="backOfficer" className="text-slate-700 dark:text-slate-200">Back Officer</Label>
                  <Controller
                    name="backOfficer"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full border-2 border-teal-600 bg-teal-100 text-teal-900 hover:border-teal-700 transition-colors">
                          <SelectValue placeholder="Select Back Officer" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="select">Select Back Officer</SelectItem>
                          {backOfficers.map((officerName) => (
                            <SelectItem key={officerName} value={officerName.toLowerCase().replace(/\s+/g, '-')}>
                              {officerName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="backOfficerMobile" className="text-slate-700 dark:text-slate-200">Back Officer Mobile</Label>
                  <Input
                    id="backOfficerMobile"
                    {...register('backOfficerMobile')}
                    placeholder="e.g., 9988776655"
                    className="border-2 border-gray-400 dark:border-slate-600 bg-gray-200 dark:bg-slate-900 text-gray-900 dark:text-slate-100 placeholder:text-gray-500 dark:placeholder:text-slate-500 hover:border-gray-500 dark:hover:border-slate-500 transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="backOfficerEmail" className="text-slate-700 dark:text-slate-200">Back Officer Email</Label>
                  <Input
                    id="backOfficerEmail"
                    type="email"
                    {...register('backOfficerEmail')}
                    placeholder="e.g., officer@example.com"
                    className="border-2 border-gray-400 dark:border-slate-600 bg-gray-200 dark:bg-slate-900 text-gray-900 dark:text-slate-100 placeholder:text-gray-500 dark:placeholder:text-slate-500 hover:border-gray-500 dark:hover:border-slate-500 transition-colors"
                  />
                </div>

                {/* Save/Edit Buttons */}
                <div className="pt-2 flex gap-2">
                  {isEditMode ? (
                    <Button
                      type="button"
                      onClick={() => setIsEditMode(false)}
                      className="flex-1 bg-green-800 hover:bg-green-900 text-white transition-all shadow-md hover:shadow-lg"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Save
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      onClick={() => setIsEditMode(true)}
                      className="flex-1 bg-blue-800 hover:bg-blue-900 text-white transition-all shadow-md hover:shadow-lg"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Comments Section */}
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg border-2 border-gray-200 dark:border-slate-700 p-3 lg:p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-800 dark:text-slate-200 font-semibold">Comments & Notes</h3>
                <span className="text-sm text-gray-500 dark:text-slate-400 bg-gray-100 dark:bg-slate-700 px-2 py-1 rounded">
                  {comments.length} notes
                </span>
              </div>

              <div className="space-y-4">
                <div className="relative">
                  <Textarea
                    placeholder="Add important notes, observations, or follow-up actions here..."
                    value={newComment}
                    onChange={handleCommentChange}
                    className="min-h-28 border-2 border-gray-300 dark:border-slate-600 placeholder:text-gray-400 dark:placeholder:text-slate-500 hover:border-blue-400 dark:hover:border-blue-500 focus:border-blue-500 dark:focus:border-blue-400 transition-colors resize-none bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100"
                    rows={4}
                  />
                  <div className={`absolute bottom-2 right-2 text-xs ${newComment.length > 450 ? 'text-orange-500' : newComment.length > 480 ? 'text-red-500' : 'text-gray-400 dark:text-slate-500'}`}>
                    {newComment.length}/500
                  </div>
                </div>
                <Button
                  type="button"
                  onClick={handleAddComment}
                  disabled={!newComment.trim() || newComment.length > 500}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 text-white transition-all shadow-md hover:shadow-lg disabled:cursor-not-allowed"
                >
                  Add Note
                </Button>
              </div>

              {/* Comments List */}
              {comments.length > 0 && (
                <div className="mt-5 space-y-3 max-h-80 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-slate-600">
                  {comments.map((comment, index) => (
                    <div
                      key={index}
                      className="relative border-l-4 border-blue-500 dark:border-blue-400 bg-gradient-to-r from-blue-50 to-blue-25 dark:from-blue-950/30 dark:to-blue-900/20 p-3 rounded-r shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/50 px-2 py-1 rounded">
                          Note #{index + 1}
                          {comment.createdBy && <span className="ml-1">• {comment.createdBy}</span>}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-slate-400">{comment.timestamp}</span>
                      </div>
                      <p className="text-gray-700 dark:text-slate-300 whitespace-pre-wrap break-words leading-relaxed">{comment.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {comments.length === 0 && (
                <div className="mt-5 text-center text-gray-400 dark:text-slate-500 py-8 border-2 border-dashed border-gray-200 dark:border-slate-600 rounded">
                  <p className="text-sm">No notes added yet</p>
                  <p className="text-xs mt-1">Add your first note above</p>
                </div>
              )}
            </div>

            {/* Download CSV Template */}
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg border-2 border-gray-200 dark:border-slate-700 p-3 lg:p-4">
              <h3 className="mb-3 text-gray-800 dark:text-slate-200 font-semibold">CSV Template</h3>
              <p className="text-slate-600 dark:text-slate-400 mb-4 text-sm">
                Download the template for Non-Motor department.
              </p>
              <div className="space-y-2">
                <Button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="w-full bg-orange-700 hover:bg-orange-800 text-white transition-all shadow-md hover:shadow-lg"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Non-Motor Template
                </Button>
              </div>
            </div>
          </div>

          {/* Action Buttons - always appears at the bottom */}
          <div className="w-full order-3 lg:col-span-full">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-slate-700 p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row justify-between gap-3 lg:gap-4">
                <Button type="button" variant="outline" className="px-6 sm:px-8 order-2 sm:order-1 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
                  Exit
                </Button>
                <div className="flex flex-col sm:flex-row gap-2 lg:gap-3 order-1 sm:order-2">
                  <Button
                    type="button"
                    onClick={() => reset(defaultIntimationData)}
                    variant="outline"
                    className="px-6 sm:px-8 border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 transition-all"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset Form
                  </Button>
                  <Button
                    type="submit"
                    className="text-white px-6 sm:px-8 transition-all shadow-md hover:shadow-lg bg-orange-700 hover:bg-orange-800"
                  >
                    Create Claim Reference
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
