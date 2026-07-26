import { useForm } from 'react-hook-form@7.55.0';
import { useState, useEffect } from 'react';
import { Label } from '../ui/label';
import { Button } from '../ui/button';
import { Separator } from '../ui/separator';
import { PolicyForm } from '../../services/survey-wizard-service';
import { PolicyChecksSidebar } from '../sidebars/PolicyChecksSidebar';

// Utility function to convert API date format to HTML5 date input format (YYYY-MM-DD)
const formatDateForInput = (dateString: string | null | undefined): string => {
  if (!dateString) return '';
  
  console.log('[formatDateForInput] Input date string:', dateString);
  
  try {
    // Handle ISO date format: "2025-12-24T00:00:00.000+00:00"
    const date = new Date(dateString);
    
    if (isNaN(date.getTime())) {
      console.log('[formatDateForInput] Invalid date, returning empty string');
      return '';
    }
    
    // Format to YYYY-MM-DD for HTML5 date input
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}`;
    
    console.log('[formatDateForInput] Formatted date:', formattedDate);
    return formattedDate;
  } catch (error) {
    console.error('[formatDateForInput] Error formatting date:', error);
    return '';
  }
};

interface PolicyDetailsTabProps {
  showToast: (message: string) => void;
  onNext: () => void;
  onPrev: () => void;
  policyForm?: PolicyForm;
  userSurveyorBasicDetails?: any;
  companyGenId?: string;
  insurenceGenId?: string;
  referenceNo?: string | null;
  userName?: string | null;
  workedByUserId?: string;
  fullName?: string | null;
  surveyType?: string | null;
  asset?: string | null;
  regAbbreviation?: string | null;
  selectedTabIndex?: number;
}

interface PolicyDetailsFormData {
  insurer: string;
  deputingOfficeCode: string;
  deputationDate: string;
  claimNo: string;
  otherRefNo: string;
  underwriting: string;
  underwritingOffice: string;
  policyNo: string;
  idv: string;
  asPerPolicy: string;
  nilDep: string;
  insuredName: string;
  breakIn: string;
  address: string;
  contact: string;
  email: string;
  ncb: string;
  hpa: string;
  claimSr: string;
  comment: string;
  deputingAddress: string;
  policyFrom: string;
  policyTo: string;
  previousPolicy: string;
  thirdPartyPolicy: string;
}

export function PolicyDetailsTab({ 
  showToast, 
  onNext, 
  onPrev,
  policyForm,
  userSurveyorBasicDetails,
  companyGenId,
  insurenceGenId,
  referenceNo,
  userName,
  workedByUserId,
  fullName,
  surveyType,
  asset,
  regAbbreviation,
  selectedTabIndex
}: PolicyDetailsTabProps) {
  console.log('[PolicyDetailsTab] Component rendered');
  console.log('[PolicyDetailsTab] policyForm data:', policyForm);
  console.log('[PolicyDetailsTab] userSurveyorBasicDetails data:', userSurveyorBasicDetails);
  console.log('[PolicyDetailsTab] companyGenId:', companyGenId);
  console.log('[PolicyDetailsTab] insurenceGenId:', insurenceGenId);
  
  // State management
  const [breakInFilled, setBreakInFilled] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<PolicyDetailsFormData>({
    mode: 'onBlur',
    defaultValues: {
      insurer: '',
      deputingOfficeCode: '',
      deputationDate: '',
      claimNo: '',
      otherRefNo: '',
      underwriting: '',
      underwritingOffice: '',
      policyNo: '',
      idv: '',
      asPerPolicy: 'As Per Policy',
      nilDep: 'Nil Dep. Policy',
      insuredName: '',
      breakIn: 'None',
      address: '',
      contact: '',
      email: '',
      ncb: 'None',
      hpa: '',
      claimSr: '',
      comment: 'Policy document and associated endorsements checked.',
      deputingAddress: '',
      policyFrom: '',
      policyTo: '',
      previousPolicy: '',
      thirdPartyPolicy: '',
    }
  });

  // Watch breakIn field for validation indicator
  const watchedBreakIn = watch('breakIn');

  // Update breakInFilled state when breakIn field changes
  useEffect(() => {
    console.log('[PolicyDetailsTab] Break-in value changed:', watchedBreakIn);
    setBreakInFilled(!!watchedBreakIn && watchedBreakIn.trim().length > 0 && watchedBreakIn !== 'None');
  }, [watchedBreakIn]);

  // Helper function to get deputing office information
  const getDeputingOffice = (data: any): string => {
    console.log('[PolicyDetailsTab] Getting deputing office from data:', data);
    
    if (data?.deputingOfficeCode) {
      return data.deputingOfficeCode;
    }

    if (data?.deputingOfficeCode && data?.deputingOfficeName) {
      return `${data.deputingOfficeCode} - ${data.deputingOfficeName}`;
    }

    return '';
  };

  // Populate form with fetched data from policyForm prop
  const populateFormData = (data: PolicyForm) => {
    console.log('[PolicyDetailsTab] Populating form data:', data);
    
    // Populate all form fields with data from API (passed via props)
    if (data.insurer) setValue('insurer', data.insurer);
    if (data.deputingOfficeCode) setValue('deputingOfficeCode', data.deputingOfficeCode);
    if (data.deputationDate) setValue('deputationDate', formatDateForInput(data.deputationDate));
    if (data.claimNo) setValue('claimNo', data.claimNo);
    if (data.otherRefNo) setValue('otherRefNo', data.otherRefNo);
    if (data.underwriting) setValue('underwriting', data.underwriting);
    if (data.underwritingOffice) setValue('underwritingOffice', data.underwritingOffice);
    if (data.policyNo) setValue('policyNo', data.policyNo);
    if (data.idv) setValue('idv', data.idv);
    if (data.asPerPolicy) setValue('asPerPolicy', data.asPerPolicy);
    if (data.nilDep) setValue('nilDep', data.nilDep);
    if (data.insuredName) setValue('insuredName', data.insuredName);
    if (data.breakIn) setValue('breakIn', data.breakIn);
    if (data.address) setValue('address', data.address);
    if (data.contact) setValue('contact', data.contact);
    if (data.email) setValue('email', data.email);
    if (data.ncb) setValue('ncb', data.ncb);
    if (data.hpa) setValue('hpa', data.hpa);
    if (data.claimSr) setValue('claimSr', data.claimSr);
    if (data.comment) setValue('comment', data.comment);
    if (data.deputingAddress) setValue('deputingAddress', data.deputingAddress);
    if (data.policyFrom) setValue('policyFrom', formatDateForInput(data.policyFrom));
    if (data.policyTo) setValue('policyTo', formatDateForInput(data.policyTo));
    if (data.previousPolicy) setValue('previousPolicy', data.previousPolicy);
    if (data.thirdPartyPolicy) setValue('thirdPartyPolicy', data.thirdPartyPolicy);

    // Mark as saved if data exists
    setIsSaved(true);
    
    console.log('[PolicyDetailsTab] Form populated successfully');
  };

  // Populate form when policyForm or userSurveyorBasicDetails prop changes
  useEffect(() => {
    console.log('[PolicyDetailsTab] useEffect triggered');
    console.log('[PolicyDetailsTab] policyForm:', policyForm);
    console.log('[PolicyDetailsTab] userSurveyorBasicDetails:', userSurveyorBasicDetails);
    
    if (policyForm) {
      console.log('[PolicyDetailsTab] policyForm prop received, populating form with policyForm data');
      populateFormData(policyForm);
    } else if (userSurveyorBasicDetails) {
      // Fallback to userSurveyorBasicDetails when policyForm is null (first time)
      console.log('[PolicyDetailsTab] policyForm is null, using userSurveyorBasicDetails as fallback');
      
      // Map userSurveyorBasicDetails to form fields following the Angular pattern from user-settings.md
      const mappedData: Partial<PolicyDetailsFormData> = {
        insurer: userSurveyorBasicDetails.insurerName || '',
        deputingOfficeCode: userSurveyorBasicDetails.deputingOfficeCode && userSurveyorBasicDetails.deputingOfficeName 
          ? `${userSurveyorBasicDetails.deputingOfficeCode}, ${userSurveyorBasicDetails.deputingOfficeName}`
          : '',
        deputationDate: userSurveyorBasicDetails.dateOfIntimation || '',
        claimNo: userSurveyorBasicDetails.claimNo || '',
        otherRefNo: userSurveyorBasicDetails.referenceNo || '',
        underwriting: userSurveyorBasicDetails.underwritingOfficeCode || '',
        underwritingOffice: userSurveyorBasicDetails.underwritingOfficeName || 'NA',
        policyNo: userSurveyorBasicDetails.policyNo || '',
        insuredName: userSurveyorBasicDetails.insuredName || '',
        address: userSurveyorBasicDetails.insuredAddress || userSurveyorBasicDetails.address || '',
        contact: userSurveyorBasicDetails.insuredMobile?.toString() || '',
        email: userSurveyorBasicDetails.insuredEmail || '',
        deputingAddress: userSurveyorBasicDetails.deputingOfficeAddress || '',
        policyFrom: userSurveyorBasicDetails.policyStartDate || '',
        policyTo: userSurveyorBasicDetails.policyEndDate || '',
        // Keep defaults for fields not in userSurveyorBasicDetails
        asPerPolicy: 'As Per Policy',
        nilDep: 'Nil Dep. Policy',
        breakIn: 'None',
        ncb: 'None',
        comment: 'Policy document and associated endorsements checked.',
      };
      
      console.log('[PolicyDetailsTab] Mapped data from userSurveyorBasicDetails:', mappedData);
      
      // Set values in form
      Object.entries(mappedData).forEach(([key, value]) => {
        if (value) {
          setValue(key as keyof PolicyDetailsFormData, value);
        }
      });
      
      console.log('[PolicyDetailsTab] Form populated from userSurveyorBasicDetails');
    } else {
      console.log('[PolicyDetailsTab] No data available to populate form');
    }
  }, [policyForm, userSurveyorBasicDetails]);

  const onSubmit = (data: PolicyDetailsFormData) => {
    console.log('[PolicyDetailsTab] Form submitted');
    console.log('[PolicyDetailsTab] Form data:', data);
    showToast('Policy details saved successfully!');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-5 lg:space-y-6">
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
        {/* Main Content - Left Side */}
        <div className="flex-1 bg-white rounded-lg shadow-lg border border-gray-200 p-3 sm:p-4 lg:p-6 space-y-5 lg:space-y-6">
          {/* DEPUTATION DETAILS */}
          <div className="space-y-4">
            <h2 className="text-foreground pb-2">DEPUTATION DETAILS:</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
              <div className="space-y-2">
                <Label htmlFor="deputationDate">Date of Intimation:</Label>
                <input
                  type="date"
                  id="deputationDate"
                  {...register('deputationDate')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:border-gray-500 transition-colors rounded-md"
                  readOnly
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="deputingOfficeCode">Deputing Code & Name:</Label>
                <input
                  type="text"
                  id="deputingOfficeCode"
                  {...register('deputingOfficeCode')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:border-gray-500 transition-colors rounded-md"
                  readOnly
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="insurer">Insurer:</Label>
                <input
                  type="text"
                  id="insurer"
                  {...register('insurer')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:border-gray-500 transition-colors rounded-md"
                  readOnly
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="deputingAddress">Deputing Address:</Label>
                <input
                  type="text"
                  id="deputingAddress"
                  {...register('deputingAddress')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:border-gray-500 transition-colors rounded-md"
                  readOnly
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="claimNo">Claim No:</Label>
                <input
                  type="text"
                  id="claimNo"
                  {...register('claimNo')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:border-gray-500 transition-colors rounded-md"
                  readOnly
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="otherRefNo">Other Ref No:</Label>
                <input
                  type="text"
                  id="otherRefNo"
                  {...register('otherRefNo')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
                />
              </div>
            </div>
          </div>

          <Separator className="my-6" />

          {/* INSURANCE DETAILS */}
          <div className="space-y-4">
            <h2 className="text-foreground pb-2">INSURANCE DETAILS:</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
              <div className="space-y-2">
                <Label htmlFor="underwriting">Underwriting:</Label>
                <input
                  type="text"
                  id="underwriting"
                  {...register('underwriting')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:border-gray-500 transition-colors rounded-md"
                  readOnly
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="underwritingOffice">Underwriting Office:</Label>
                <input
                  type="text"
                  id="underwritingOffice"
                  {...register('underwritingOffice')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:border-gray-500 transition-colors rounded-md"
                  readOnly
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="asPerPolicy">Endorsement (if any):</Label>
                <input
                  type="text"
                  id="asPerPolicy"
                  {...register('asPerPolicy')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="policyNo">Policy No.:</Label>
                <input
                  type="text"
                  id="policyNo"
                  {...register('policyNo')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:border-gray-500 transition-colors rounded-md"
                  readOnly
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="policyFrom">Policy From (Date):</Label>
                <input
                  type="date"
                  id="policyFrom"
                  {...register('policyFrom')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:border-gray-500 transition-colors rounded-md"
                  readOnly
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="policyTo">Policy To (Date):</Label>
                <input
                  type="date"
                  id="policyTo"
                  {...register('policyTo')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:border-gray-500 transition-colors rounded-md"
                  readOnly
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="idv">IDV:</Label>
                <input
                  type="text"
                  id="idv"
                  {...register('idv')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nilDep">Nil Dep:</Label>
                <select
                  id="nilDep"
                  {...register('nilDep')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
                >
                  <option value="Regular Policy">Regular Policy</option>
                  <option value="Nil Dep. Policy">Nil Dep. Policy</option>
                  <option value="Others">Others</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="breakIn">Break-in:</Label>
                <input
                  type="text"
                  id="breakIn"
                  {...register('breakIn')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
                />
                {breakInFilled && (
                  <span className="text-green-600 text-sm mt-1">✓ Confirmed</span>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="previousPolicy">Previous Policy:</Label>
                <select
                  id="previousPolicy"
                  {...register('previousPolicy')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
                >
                  <option value="">Select</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="thirdPartyPolicy">Third-Party Policy:</Label>
                <select
                  id="thirdPartyPolicy"
                  {...register('thirdPartyPolicy')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
                >
                  <option value="">Select</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="hpa">H.P.A:</Label>
                <input
                  type="text"
                  id="hpa"
                  {...register('hpa')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ncb">NCB:</Label>
                <input
                  type="text"
                  id="ncb"
                  {...register('ncb')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="claimSr">Claim Sr:</Label>
                <input
                  type="text"
                  id="claimSr"
                  {...register('claimSr')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
                />
              </div>

              <div className="space-y-2 col-span-full">
                <Label htmlFor="comment">Comment:</Label>
                <input
                  type="text"
                  id="comment"
                  {...register('comment')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
                />
              </div>
            </div>
          </div>

          <Separator className="my-6" />

          {/* INSURED DETAILS */}
          <div className="space-y-4">
            <h2 className="text-foreground pb-2">INSURED DETAILS:</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
              <div className="space-y-2">
                <Label htmlFor="insuredName">Insured:</Label>
                <input
                  type="text"
                  id="insuredName"
                  {...register('insuredName')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:border-gray-500 transition-colors rounded-md"
                  readOnly
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact">Contact:</Label>
                <input
                  type="text"
                  id="contact"
                  {...register('contact')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:border-gray-500 transition-colors rounded-md"
                  readOnly
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email:</Label>
                <input
                  type="email"
                  id="email"
                  {...register('email')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:border-gray-500 transition-colors rounded-md"
                  readOnly
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address:</Label>
                <input
                  type="text"
                  id="address"
                  {...register('address')}
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:border-gray-500 transition-colors rounded-md"
                  readOnly
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row justify-between gap-3 lg:gap-4 pt-6 border-t-2 border-gray-200">
            <Button
              type="button"
              onClick={onPrev}
              variant="outline"
              className="px-6 sm:px-8 hover:bg-gray-100 transition-colors"
            >
              Back
            </Button>
            <div className="flex flex-col sm:flex-row gap-2 lg:gap-3">
              <Button
                type="submit"
                className="bg-cyan-500 hover:bg-cyan-600 text-black px-6 sm:px-8 transition-all shadow-md hover:shadow-lg"
              >
                SAVE / EDIT
              </Button>
              <Button
                type="button"
                onClick={onNext}
                className="bg-gray-600 hover:bg-gray-700 text-white px-6 sm:px-8 transition-all shadow-md hover:shadow-lg"
              >
                Next
              </Button>
            </div>
          </div>

          {/* Save Status Indicator */}
          {isSaved && (
            <div className="mt-4 text-green-600">
              ✓ Policy Details Saved
            </div>
          )}
        </div>

        {/* Policy Checks Sidebar - Right Side */}
        <div className="w-full lg:w-72 xl:w-80 flex-shrink-0">
          <PolicyChecksSidebar 
            breakInValue={watchedBreakIn}
            nilDepValue={watch('nilDep')}
            previousPolicyValue={watch('previousPolicy')}
            thirdPartyPolicyValue={watch('thirdPartyPolicy')}
          />
        </div>
      </div>
    </form>
  );
}