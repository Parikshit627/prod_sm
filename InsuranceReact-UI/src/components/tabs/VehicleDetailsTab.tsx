import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form@7.55.0';
import { Label } from '../ui/label';
import { Button } from '../ui/button';
import { Separator } from '../ui/separator';
import { VehicleForm } from '../../services/survey-wizard-service';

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

interface VehicleDetailsTabProps {
  showToast: (message: string) => void;
  onNext: () => void;
  onPrev: () => void;
  vehicleForm?: VehicleForm;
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

interface VehicleDetailsFormData {
  regNo: string;
  dor: string;
  vehicleType: string;
  cubicCap: string;
  preAccident: string;
  regOwner: string;
  ownerSr: string;
  model: string;
  mfgYear: string;
  company: string;
  makeVariant: string;
  colour: string;
  bodyType: string;
  fuel: string;
  chassisNo: string;
  motorNo: string;
  seatingCapacity: string;
  areaOfOperation: string;
  pucc: string;
  odometer: string;
  fitnessUpto: string;
  taxUpto: string;
  unladenWt: string;
  ladenWt: string;
  permitValidity: string;
  permitAuthorization: string;
  remark: string;
  // Commercial vehicle specific fields
  useOfVehicle: string;
  authorizationNumber: string;
  authorizationUpto: string;
  others: string;
  imt3: string;
  identificationChecked: boolean;
}

// Dropdown options
const vehicleTypes = ['Private Car', 'Two-Wheeler', 'Commercial', 'Other'];
const colours = ['Red', 'Blue', 'Black', 'White', 'Silver', 'Grey', 'Brown', 'Green', 'Yellow', 'Orange'];
const fuelTypes = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'LPG'];
const seatingCapacities = ['2', '4', '5', '7', '8', '10', '12', '15', '20'];
const bodyTypes = ['Sedan', 'SUV', 'Hatchback', 'Coupe', 'Convertible', 'Van', 'Truck', 'Bus', 'Pickup'];
const preAccidentOptions = ['Average', 'Good', 'Excellent', 'Poor'];

export function VehicleDetailsTab({ 
  showToast, 
  onNext, 
  onPrev,
  vehicleForm,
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
}: VehicleDetailsTabProps) {
  console.log('[VehicleDetailsTab] Component rendered');
  console.log('[VehicleDetailsTab] vehicleForm data:', vehicleForm);
  console.log('[VehicleDetailsTab] userSurveyorBasicDetails data:', userSurveyorBasicDetails);
  console.log('[VehicleDetailsTab] companyGenId:', companyGenId);
  console.log('[VehicleDetailsTab] insurenceGenId:', insurenceGenId);
  
  // State management
  const [isSaved, setIsSaved] = useState(false);
  
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<VehicleDetailsFormData>({
    mode: 'onBlur',
    defaultValues: {
      regNo: '',
      dor: '',
      vehicleType: '',
      cubicCap: '',
      preAccident: 'Average',
      regOwner: '',
      ownerSr: '',
      model: '',
      mfgYear: '',
      company: '',
      makeVariant: '',
      colour: '',
      bodyType: '',
      fuel: 'Petrol',
      chassisNo: '',
      motorNo: '',
      seatingCapacity: '',
      areaOfOperation: 'All India',
      pucc: '',
      odometer: '',
      fitnessUpto: '',
      taxUpto: '',
      unladenWt: '',
      ladenWt: '',
      permitValidity: '',
      permitAuthorization: '',
      remark: 'Verified with original and found in Order.',
      // Commercial vehicle specific fields
      useOfVehicle: '',
      authorizationNumber: '',
      authorizationUpto: '',
      others: '',
      imt3: 'no',
      identificationChecked: false,
    }
  });

  // Watch vehicleType to conditionally show Commercial Vehicle section
  const vehicleType = watch('vehicleType');
  const isCommercialVehicle = vehicleType === 'Commercial';

  // Populate form with fetched data from vehicleForm prop
  const populateFormData = (data: VehicleForm) => {
    console.log('[VehicleDetailsTab] Populating form data:', data);
    
    // Populate all form fields with data from API (passed via props)
    if (data.regNo) setValue('regNo', data.regNo);
    if (data.dor) setValue('dor', formatDateForInput(data.dor));
    if (data.vehicleType) setValue('vehicleType', data.vehicleType);
    if (data.cubicCap) setValue('cubicCap', data.cubicCap);
    if (data.preAccident) setValue('preAccident', data.preAccident);
    if (data.regOwner) setValue('regOwner', data.regOwner);
    if (data.ownerSr) setValue('ownerSr', data.ownerSr);
    if (data.model) setValue('model', data.model);
    if (data.mfgYear) setValue('mfgYear', data.mfgYear);
    if (data.company) setValue('company', data.company);
    if (data.makeVariant) setValue('makeVariant', data.makeVariant);
    if (data.colour) setValue('colour', data.colour);
    if (data.bodyType) setValue('bodyType', data.bodyType);
    if (data.fuel) setValue('fuel', data.fuel);
    if (data.chassisNo) setValue('chassisNo', data.chassisNo);
    if (data.motorNo) setValue('motorNo', data.motorNo);
    if (data.seatingCapacity) setValue('seatingCapacity', data.seatingCapacity);
    if (data.areaOfOperation) setValue('areaOfOperation', data.areaOfOperation);
    if (data.pucc) setValue('pucc', formatDateForInput(data.pucc));
    if (data.odometer) setValue('odometer', data.odometer);
    if (data.fitnessUpto) setValue('fitnessUpto', formatDateForInput(data.fitnessUpto));
    if (data.taxUpto) setValue('taxUpto', formatDateForInput(data.taxUpto));
    if (data.unladenWt) setValue('unladenWt', data.unladenWt);
    if (data.ladenWt) setValue('ladenWt', data.ladenWt);
    if (data.permitValidity) setValue('permitValidity', formatDateForInput(data.permitValidity));
    if (data.permitAuthorization) setValue('permitAuthorization', formatDateForInput(data.permitAuthorization));
    if (data.remark) setValue('remark', data.remark);

    // Commercial vehicle fields
    if (data.useOfVehicle) setValue('useOfVehicle', data.useOfVehicle);
    if (data.authorizationNumber) setValue('authorizationNumber', data.authorizationNumber);
    if (data.authorizationUpto) setValue('authorizationUpto', formatDateForInput(data.authorizationUpto));
    if (data.others) setValue('others', data.others);
    if (data.imt3) setValue('imt3', data.imt3);
    if (data.identificationChecked !== undefined) setValue('identificationChecked', data.identificationChecked);

    console.log('[VehicleDetailsTab] Commercial vehicle fields populated:', {
      useOfVehicle: data.useOfVehicle,
      authorizationNumber: data.authorizationNumber,
      authorizationUpto: data.authorizationUpto,
      others: data.others,
      imt3: data.imt3,
      identificationChecked: data.identificationChecked
    });

    // Mark as saved if data exists
    setIsSaved(true);
    
    console.log('[VehicleDetailsTab] Form populated successfully');
  };

  // Populate form when vehicleForm or userSurveyorBasicDetails prop changes
  useEffect(() => {
    console.log('[VehicleDetailsTab] useEffect triggered');
    console.log('[VehicleDetailsTab] vehicleForm:', vehicleForm);
    console.log('[VehicleDetailsTab] userSurveyorBasicDetails:', userSurveyorBasicDetails);
    
    if (vehicleForm) {
      console.log('[VehicleDetailsTab] vehicleForm prop received, populating form with vehicleForm data');
      populateFormData(vehicleForm);
    } else if (userSurveyorBasicDetails) {
      // Fallback to userSurveyorBasicDetails when vehicleForm is null (first time)
      console.log('[VehicleDetailsTab] vehicleForm is null, using userSurveyorBasicDetails as fallback');
      
      // Map userSurveyorBasicDetails to form fields following the Angular pattern from user-settings.md
      const mappedData: Partial<VehicleDetailsFormData> = {
        regNo: userSurveyorBasicDetails.asset || '',
        vehicleType: userSurveyorBasicDetails.vehicleType || 'Private Car',
        regOwner: userSurveyorBasicDetails.insuredName || '',
        // Keep defaults for fields not in userSurveyorBasicDetails
        preAccident: 'Average',
        fuel: 'Petrol',
        areaOfOperation: 'All India',
        remark: 'Verified with original and found in Order.',
        imt3: 'no',
        identificationChecked: false,
      };
      
      console.log('[VehicleDetailsTab] Mapped data from userSurveyorBasicDetails:', mappedData);
      
      // Set values in form
      Object.entries(mappedData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          setValue(key as keyof VehicleDetailsFormData, value);
        }
      });
      
      console.log('[VehicleDetailsTab] Form populated from userSurveyorBasicDetails');
    } else {
      console.log('[VehicleDetailsTab] No data available to populate form');
    }
  }, [vehicleForm, userSurveyorBasicDetails]);

  const onSubmit = (data: VehicleDetailsFormData) => {
    console.log('[VehicleDetailsTab] Form submitted');
    console.log('[VehicleDetailsTab] Form data:', data);
    showToast('Vehicle details saved successfully!');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full bg-white rounded-lg shadow-lg border border-gray-200 p-3 sm:p-4 lg:p-6 space-y-5 lg:space-y-6">
      {/* INSURED ASSET DETAIL */}
      <div className="space-y-4">
        <h2 className="text-foreground pb-2">INSURED ASSET DETAIL:</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
          <div className="space-y-2">
            <Label htmlFor="vehicleType">Type:</Label>
            <select
              id="vehicleType"
              {...register('vehicleType')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            >
              <option value="">Select Type</option>
              {vehicleTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="regNo">Reg. No.:</Label>
            <input
              type="text"
              id="regNo"
              {...register('regNo')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-gray-100 hover:border-gray-500 transition-colors rounded-md"
              readOnly
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dor">DOR (Date of Registration):</Label>
            <input
              type="date"
              id="dor"
              {...register('dor')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="regOwner">Reg. Owner:</Label>
            <input
              type="text"
              id="regOwner"
              {...register('regOwner')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
            <span className="text-red-600 text-xs">*Please Match With RC Book Name</span>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ownerSr">Owner Sr.:</Label>
            <input
              type="text"
              id="ownerSr"
              {...register('ownerSr')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="company">Make (Company):</Label>
            <input
              type="text"
              id="company"
              {...register('company')}
              placeholder="e.g., Maruti, Honda, Tata"
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="model">Model:</Label>
            <input
              type="text"
              id="model"
              {...register('model')}
              placeholder="e.g., Swift, City, Nexon"
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="makeVariant">Variant:</Label>
            <input
              type="text"
              id="makeVariant"
              {...register('makeVariant')}
              placeholder="e.g., VXI, ZX, XZ+"
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="mfgYear">MFG Year:</Label>
            <input
              type="text"
              id="mfgYear"
              {...register('mfgYear', {
                pattern: {
                  value: /^\d{4}$/,
                  message: 'Enter a valid 4-digit year (e.g., 2024)',
                },
              })}
              maxLength={4}
              placeholder="YYYY"
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
            {errors.mfgYear && (
              <span className="text-red-600 text-xs">{errors.mfgYear.message}</span>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="chassisNo">Chassis No.:</Label>
            <input
              type="text"
              id="chassisNo"
              {...register('chassisNo')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md uppercase"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="motorNo">Eng/Motor No.:</Label>
            <input
              type="text"
              id="motorNo"
              {...register('motorNo')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="colour">Colour:</Label>
            <select
              id="colour"
              {...register('colour')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            >
              <option value="">Select Colour</option>
              {colours.map((colour) => (
                <option key={colour} value={colour}>{colour}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="odometer">Odometer:</Label>
            <input
              type="text"
              id="odometer"
              {...register('odometer')}
              placeholder="Reading in KM"
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ladenWt">Laden Wt.:</Label>
            <input
              type="text"
              id="ladenWt"
              {...register('ladenWt')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="unladenWt">Unladen Wt.:</Label>
            <input
              type="text"
              id="unladenWt"
              {...register('unladenWt')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cubicCap">Cubic Cap.:</Label>
            <input
              type="text"
              id="cubicCap"
              {...register('cubicCap')}
              placeholder="in CC"
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="fuel">Fuel:</Label>
            <select
              id="fuel"
              {...register('fuel')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            >
              {fuelTypes.map((fuel) => (
                <option key={fuel} value={fuel}>{fuel}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="seatingCapacity">Seating Capacity:</Label>
            <select
              id="seatingCapacity"
              {...register('seatingCapacity')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            >
              <option value="">Select Capacity</option>
              {seatingCapacities.map((capacity) => (
                <option key={capacity} value={capacity}>{capacity}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bodyType">Body Type:</Label>
            <select
              id="bodyType"
              {...register('bodyType')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            >
              <option value="">Select Body Type</option>
              {bodyTypes.map((body) => (
                <option key={body} value={body}>{body}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="preAccident">Pre Accident:</Label>
            <select
              id="preAccident"
              {...register('preAccident')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            >
              {preAccidentOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pucc">PUCC Valid Upto:</Label>
            <input
              type="date"
              id="pucc"
              {...register('pucc')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="areaOfOperation">Area of Operation:</Label>
            <input
              type="text"
              id="areaOfOperation"
              {...register('areaOfOperation')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="fitnessUpto">Fitness Valid Upto:</Label>
            <input
              type="date"
              id="fitnessUpto"
              {...register('fitnessUpto')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="taxUpto">Tax Valid Upto:</Label>
            <input
              type="date"
              id="taxUpto"
              {...register('taxUpto')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="permitValidity">Permit Validity:</Label>
            <input
              type="date"
              id="permitValidity"
              {...register('permitValidity')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="permitAuthorization">Permit Authorization:</Label>
            <input
              type="date"
              id="permitAuthorization"
              {...register('permitAuthorization')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2 col-span-full">
            <Label htmlFor="remark">Remark:</Label>
            <input
              type="text"
              id="remark"
              {...register('remark')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>
        </div>
      </div>

      {/* COMMERCIAL VEHICLE DETAILS - Conditional */}
      {isCommercialVehicle && (
        <div className="border-2 border-blue-300 p-4 rounded-md space-y-4">
          <div className="space-y-2">
            <Label>IMT-23:</Label>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="yes"
                  {...register('imt3')}
                  className="mr-2"
                />
                Yes
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="no"
                  {...register('imt3')}
                  className="mr-2"
                />
                No
              </label>
            </div>
          </div>

          <Separator className="my-4" />

          <h3 className="pb-2">Commercial Vehicle Details:</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
            <div className="space-y-2">
              <Label htmlFor="useOfVehicle">Use of Vehicle:</Label>
              <input
                type="text"
                id="useOfVehicle"
                {...register('useOfVehicle')}
                className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="authorizationNumber">Authorization Number:</Label>
              <input
                type="text"
                id="authorizationNumber"
                {...register('authorizationNumber')}
                className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="authorizationUpto">Authorization Upto:</Label>
              <input
                type="date"
                id="authorizationUpto"
                {...register('authorizationUpto')}
                className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="others">Others:</Label>
              <input
                type="text"
                id="others"
                {...register('others')}
                className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                {...register('identificationChecked')}
                className="mr-2"
              />
              <span className="text-sm">Chassis/Engine No other identification checked?</span>
            </label>
          </div>
        </div>
      )}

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
          ✓ Vehicle Particulars Saved
        </div>
      )}
    </form>
  );
}