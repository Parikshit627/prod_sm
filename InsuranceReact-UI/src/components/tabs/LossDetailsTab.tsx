import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form@7.55.0';
import { Label } from '../ui/label';
import { Button } from '../ui/button';
import { Separator } from '../ui/separator';
import { LossDetailsForm } from '../../services/survey-wizard-service';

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

// Utility function to format date for display (dd/MM/yyyy)
const formatDateForDisplay = (dateString: string | null | undefined): string => {
  if (!dateString) return '';
  
  try {
    const date = new Date(dateString);
    
    if (isNaN(date.getTime())) {
      return '';
    }
    
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    
    return `${day}/${month}/${year}`;
  } catch (error) {
    return '';
  }
};

interface LossDetailsTabProps {
  showToast: (message: string) => void;
  onNext: () => void;
  onPrev: () => void;
  lossDetailsForm?: LossDetailsForm;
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
  vehicleType?: string;
}

interface LossDetailsFormData {
  dateOfLoss: string;
  timeOfloss: string;
  location: string;
  spotSurvey: string;
  causeOfLoss: string;
  reportedTo: string;
  occupancy: string;
  injury: string;
  remarksLoss: string;
  workshop: string;
  dealerType: string;
  dated: string;
  estimated: string;
  cashless: string;
  amountWords: string;
  address: string;
  remark: string;
  // Commercial vehicle specific fields
  vehicleLoaded: string;
  loadedWeight: string;
  destination: string;
  origin: string;
}

export function LossDetailsTab({ 
  showToast, 
  onNext, 
  onPrev,
  lossDetailsForm,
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
  selectedTabIndex,
  vehicleType
}: LossDetailsTabProps) {
  console.log('[LossDetailsTab] Component rendered');
  console.log('[LossDetailsTab] lossDetailsForm data:', lossDetailsForm);
  console.log('[LossDetailsTab] companyGenId:', companyGenId);
  console.log('[LossDetailsTab] insurenceGenId:', insurenceGenId);
  console.log('[LossDetailsTab] vehicleType:', vehicleType);
  
  // State management
  const [isSaved, setIsSaved] = useState(false);
  
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<LossDetailsFormData>({
    mode: 'onBlur',
    defaultValues: {
      dateOfLoss: '',
      timeOfloss: '',
      location: '',
      spotSurvey: 'Yes',
      causeOfLoss: 'As documented in claim-form & confirmed during discussions with the claimant, insured vehicle was en-route to ________ when it was suddenly involved in an incident: _______, resulting in loss/damage to the vehicle.',
      reportedTo: ' No FIR Lodged. The matter was not reported to police',
      occupancy: 'Vehicle was occupied and driven by the specified individual',
      injury: 'No T/P Loss or injuries reported in the claim-form',
      remarksLoss: 'The circumstances of the loss and the nature of the damage warranted equitable compensation.',
      workshop: '',
      dealerType: '',
      dated: '',
      estimated: '',
      cashless: 'No',
      amountWords: '',
      address: '',
      remark: '',
      vehicleLoaded: 'No',
      loadedWeight: '',
      destination: '',
      origin: '',
    }
  });

  // Watch vehicleLoaded to conditionally show fields
  const vehicleLoaded = watch('vehicleLoaded');
  const isCommercialVehicle = vehicleType === 'Commercial';
  const showLoadedFields = isCommercialVehicle && vehicleLoaded === 'Yes';

  // Populate form with fetched data from lossDetailsForm prop
  const populateFormData = (data: LossDetailsForm) => {
    console.log('[LossDetailsTab] Populating form data:', data);
    
    // Populate all form fields with data from API (passed via props)
    if (data.dateOfLoss) setValue('dateOfLoss', formatDateForInput(data.dateOfLoss));
    if (data.timeOfloss) setValue('timeOfloss', data.timeOfloss);
    if (data.location) setValue('location', data.location);
    if (data.spotSurvey) setValue('spotSurvey', data.spotSurvey);
    if (data.causeOfLoss) setValue('causeOfLoss', data.causeOfLoss);
    if (data.reportedTo) setValue('reportedTo', data.reportedTo);
    if (data.occupancy) setValue('occupancy', data.occupancy);
    if (data.injury) setValue('injury', data.injury);
    if (data.remarksLoss) setValue('remarksLoss', data.remarksLoss);
    if (data.workshop) setValue('workshop', data.workshop);
    if (data.dealerType) setValue('dealerType', data.dealerType);
    if (data.dated) setValue('dated', formatDateForInput(data.dated));
    if (data.estimated) setValue('estimated', data.estimated);
    if (data.cashless) setValue('cashless', data.cashless);
    if (data.amountWords) setValue('amountWords', data.amountWords);
    if (data.address) setValue('address', data.address);
    if (data.remark) setValue('remark', data.remark);

    // Commercial vehicle fields
    if (data.vehicleLoaded) setValue('vehicleLoaded', data.vehicleLoaded);
    if (data.loadedWeight) setValue('loadedWeight', data.loadedWeight);
    if (data.destination) setValue('destination', data.destination);
    if (data.origin) setValue('origin', data.origin);

    // Mark as saved if data exists
    setIsSaved(true);
    
    console.log('[LossDetailsTab] Form populated successfully');
  };

  // Populate form when lossDetailsForm prop changes
  useEffect(() => {
    if (lossDetailsForm) {
      console.log('[LossDetailsTab] lossDetailsForm prop received, populating form');
      populateFormData(lossDetailsForm);
    }
  }, [lossDetailsForm]);

  // Populate readonly fields from userSurveyorBasicDetails
  useEffect(() => {
    if (userSurveyorBasicDetails) {
      console.log('[LossDetailsTab] userSurveyorBasicDetails prop received:', userSurveyorBasicDetails);
      
      // Populate Date of Loss from userSurveyorBasicDetails.dateOfloss
      if (userSurveyorBasicDetails.dateOfloss) {
        const formattedDate = formatDateForDisplay(userSurveyorBasicDetails.dateOfloss);
        setValue('dateOfLoss', formattedDate);
        console.log('[LossDetailsTab] Set dateOfLoss from userSurveyorBasicDetails:', formattedDate);
      }
      
      // Populate Time of Loss from userSurveyorBasicDetails.timeOfloss
      if (userSurveyorBasicDetails.timeOfloss) {
        setValue('timeOfloss', userSurveyorBasicDetails.timeOfloss);
        console.log('[LossDetailsTab] Set timeOfloss from userSurveyorBasicDetails:', userSurveyorBasicDetails.timeOfloss);
      }
      
      // Populate Workshop from userSurveyorBasicDetails.surveyLocationName
      if (userSurveyorBasicDetails.surveyLocationName) {
        setValue('workshop', userSurveyorBasicDetails.surveyLocationName);
        console.log('[LossDetailsTab] Set workshop from userSurveyorBasicDetails:', userSurveyorBasicDetails.surveyLocationName);
      }
      
      // Populate Address from userSurveyorBasicDetails.surveyLocationAddress
      if (userSurveyorBasicDetails.surveyLocationAddress) {
        setValue('address', userSurveyorBasicDetails.surveyLocationAddress);
        console.log('[LossDetailsTab] Set address from userSurveyorBasicDetails:', userSurveyorBasicDetails.surveyLocationAddress);
      }
      
      // Populate Estimated from userSurveyorBasicDetails.estimateAmount
      if (userSurveyorBasicDetails.estimateAmount) {
        setValue('estimated', userSurveyorBasicDetails.estimateAmount.toString());
        console.log('[LossDetailsTab] Set estimated from userSurveyorBasicDetails:', userSurveyorBasicDetails.estimateAmount);
      }
      
      // Populate Location (place of loss) from userSurveyorBasicDetails.surveyLocationAddress if not already set
      if (userSurveyorBasicDetails.surveyLocationAddress && !lossDetailsForm?.location) {
        setValue('location', userSurveyorBasicDetails.surveyLocationAddress);
        console.log('[LossDetailsTab] Set location from userSurveyorBasicDetails:', userSurveyorBasicDetails.surveyLocationAddress);
      }
    }
  }, [userSurveyorBasicDetails]);

  const onSubmit = (data: LossDetailsFormData) => {
    console.log('[LossDetailsTab] Form submitted');
    console.log('[LossDetailsTab] Form data:', data);
    showToast('Loss details saved successfully!');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full bg-white rounded-lg shadow-lg border border-gray-200 p-3 sm:p-4 lg:p-6 space-y-5 lg:space-y-6">
      {/* LOSS/INCIDENT DETAILS */}
      <div className="space-y-4">
        <h2 className="text-foreground pb-2">LOSS/INCIDENT DETAILS:</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
          <div className="space-y-2">
            <Label htmlFor="dateOfLoss">Date of Loss:</Label>
            <input
              type="text"
              id="dateOfLoss"
              {...register('dateOfLoss')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:border-gray-500 transition-colors rounded-md"
              readOnly
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="timeOfloss">Time of Loss:</Label>
            <input
              type="text"
              id="timeOfloss"
              {...register('timeOfloss')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:border-gray-500 transition-colors rounded-md"
              readOnly
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Place of Loss:</Label>
            <input
              type="text"
              id="location"
              {...register('location')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="spotSurvey">Spot Survey?:</Label>
            <select
              id="spotSurvey"
              {...register('spotSurvey')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            >
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reportedTo">Reported To:</Label>
            <input
              type="text"
              id="reportedTo"
              {...register('reportedTo')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="occupancy">Occupancy:</Label>
            <input
              type="text"
              id="occupancy"
              {...register('occupancy')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="injury">TTPD/Injury:</Label>
            <input
              type="text"
              id="injury"
              {...register('injury')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="remarksLoss">Remarks on Loss:</Label>
            <input
              type="text"
              id="remarksLoss"
              {...register('remarksLoss')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2 col-span-full">
            <Label htmlFor="causeOfLoss">Cause of Loss:</Label>
            <textarea
              id="causeOfLoss"
              {...register('causeOfLoss')}
              rows={2}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>
        </div>

        {/* Commercial Vehicle Section - Conditional */}
        {isCommercialVehicle && (
          <div className="mt-6 border-t-2 border-gray-300 pt-4">
            <div className="mb-4">
              <Label>Vehicle Loaded:</Label>
              <div className="flex gap-4 mt-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="Yes"
                    {...register('vehicleLoaded')}
                    className="mr-2"
                  />
                  Yes
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="No"
                    {...register('vehicleLoaded')}
                    className="mr-2"
                  />
                  No
                </label>
              </div>
            </div>

            {/* Conditional fields when Vehicle Loaded = Yes */}
            {showLoadedFields && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:gap-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="loadedWeight">Loaded Weight (kg): *</Label>
                  <input
                    type="number"
                    id="loadedWeight"
                    {...register('loadedWeight', {
                      required: vehicleLoaded === 'Yes' ? 'Loaded weight is required' : false,
                    })}
                    placeholder="e.g. 2500"
                    className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
                  />
                  {errors.loadedWeight && (
                    <span className="text-red-600 text-xs">{errors.loadedWeight.message}</span>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="destination">Destination: *</Label>
                  <input
                    type="text"
                    id="destination"
                    {...register('destination', {
                      required: vehicleLoaded === 'Yes' ? 'Destination is required' : false,
                    })}
                    placeholder="e.g. Mumbai, Maharashtra"
                    className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
                  />
                  {errors.destination && (
                    <span className="text-red-600 text-xs">{errors.destination.message}</span>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="origin">Origin: *</Label>
                  <input
                    type="text"
                    id="origin"
                    {...register('origin', {
                      required: vehicleLoaded === 'Yes' ? 'Origin is required' : false,
                    })}
                    placeholder="e.g. Delhi, NCR"
                    className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
                  />
                  {errors.origin && (
                    <span className="text-red-600 text-xs">{errors.origin.message}</span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <Separator className="my-6" />

      {/* VEHICLE SHIFTED TO */}
      <div className="space-y-4">
        <h2 className="text-foreground pb-2">🚗 VEHICLE SHIFTED TO:</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
          <div className="space-y-2">
            <Label htmlFor="workshop">Workshop:</Label>
            <input
              type="text"
              id="workshop"
              {...register('workshop')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:border-gray-500 transition-colors rounded-md"
              readOnly
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dealerType">Dealer Type:</Label>
            <select
              id="dealerType"
              {...register('dealerType')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            >
              <option value="">Select Type</option>
              <option value="Authorized">Authorized</option>
              <option value="Dealer">Dealer</option>
              <option value="Local">Local</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dated">Dated:</Label>
            <input
              type="date"
              id="dated"
              {...register('dated')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="estimated">Estimated:</Label>
            <input
              type="text"
              id="estimated"
              {...register('estimated')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cashless">Cashless *:</Label>
            <select
              id="cashless"
              {...register('cashless')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            >
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amountWords">Amount (Words):</Label>
            <input
              type="text"
              id="amountWords"
              {...register('amountWords')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="remark">Remark:</Label>
            <textarea
              id="remark"
              {...register('remark')}
              rows={1}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2 col-span-full">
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
          ✓ Loss Details Saved
        </div>
      )}
    </form>
  );
}