import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form@7.55.0';
import { Label } from '../ui/label';
import { Button } from '../ui/button';
import { Separator } from '../ui/separator';
import { DriverParticularsForm } from '../../services/survey-wizard-service';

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

interface DriverDetailsTabProps {
  showToast: (message: string) => void;
  onNext: () => void;
  onPrev: () => void;
  driverParticularsForm?: DriverParticularsForm;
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

interface DriverDetailsFormData {
  dlNo: string;
  issuedOn: string;
  dlActive: string;
  rcActive: string;
  driverName: string;
  dob: string;
  validUptoNt: string;
  validUptoTv: string;
  address: string;
  licenceType: string[];
  endorsement: string;
  issuingAuthority: string;
  remarkAccident: string;
  remark: string;
}

// Licence type options
const licenceTypeOptions = [
  'MCWG',
  'MCWOG',
  'LMV',
  'HMV',
  'HGMV',
  'HPMV',
  'Trailer',
  'Transport',
  'Others'
];

export function DriverDetailsTab({ 
  showToast, 
  onNext, 
  onPrev,
  driverParticularsForm,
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
}: DriverDetailsTabProps) {
  console.log('[DriverDetailsTab] Component rendered');
  console.log('[DriverDetailsTab] driverParticularsForm data:', driverParticularsForm);
  console.log('[DriverDetailsTab] companyGenId:', companyGenId);
  console.log('[DriverDetailsTab] insurenceGenId:', insurenceGenId);
  
  // State management
  const [isSaved, setIsSaved] = useState(false);
  
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    formState: { errors }
  } = useForm<DriverDetailsFormData>({
    mode: 'onBlur',
    defaultValues: {
      dlNo: '',
      issuedOn: '',
      dlActive: '',
      rcActive: '',
      driverName: '',
      dob: '',
      validUptoNt: '',
      validUptoTv: '',
      address: '',
      licenceType: [],
      endorsement: 'Standard',
      issuingAuthority: 'Licensing Authority',
      remarkAccident: 'Vehicle was not Parked.',
      remark: 'Verified with original and found in Order.',
    }
  });

  // Watch DL Active and RC Active for conditional styling
  const dlActive = watch('dlActive');
  const rcActive = watch('rcActive');
  const licenceType = watch('licenceType');

  // Format DL Number (uppercase transformation)
  const formatDLNo = (value: string): string => {
    return value.toUpperCase();
  };

  // Populate form with fetched data from driverParticularsForm prop
  const populateFormData = (data: DriverParticularsForm) => {
    console.log('[DriverDetailsTab] Populating form data:', data);
    
    // Populate all form fields with data from API (passed via props)
    if (data.dlNo) setValue('dlNo', data.dlNo);
    if (data.issuedOn) setValue('issuedOn', formatDateForInput(data.issuedOn));
    if (data.dlActive) setValue('dlActive', data.dlActive);
    if (data.rcActive) setValue('rcActive', data.rcActive);
    if (data.driverName) setValue('driverName', data.driverName);
    if (data.dob) setValue('dob', formatDateForInput(data.dob));
    if (data.validUptoNt) setValue('validUptoNt', formatDateForInput(data.validUptoNt));
    if (data.validUptoTv) setValue('validUptoTv', formatDateForInput(data.validUptoTv));
    if (data.address) setValue('address', data.address);

    // Handle licenceType - can be string or array
    if (data.licenceType) {
      if (typeof data.licenceType === 'string') {
        // Convert comma-separated string to array
        const licenceArray = data.licenceType
          .split(',')
          .map((item: string) => item.trim())
          .filter((item: string) => item !== '');
        setValue('licenceType', licenceArray);
      } else if (Array.isArray(data.licenceType)) {
        setValue('licenceType', data.licenceType);
      }
    }

    if (data.endorsement) setValue('endorsement', data.endorsement);
    if (data.issuingAuthority) setValue('issuingAuthority', data.issuingAuthority);
    if (data.remarkAccident) setValue('remarkAccident', data.remarkAccident);
    if (data.remark) setValue('remark', data.remark);

    // Mark as saved if data exists
    setIsSaved(true);
    
    console.log('[DriverDetailsTab] Form populated successfully');
  };

  // Populate form when driverParticularsForm prop changes
  useEffect(() => {
    if (driverParticularsForm) {
      console.log('[DriverDetailsTab] driverParticularsForm prop received, populating form');
      populateFormData(driverParticularsForm);
    }
  }, [driverParticularsForm]);

  const onSubmit = (data: DriverDetailsFormData) => {
    console.log('[DriverDetailsTab] Form submitted');
    console.log('[DriverDetailsTab] Form data:', data);
    showToast('Driver details saved successfully!');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full bg-white rounded-lg shadow-lg border border-gray-200 p-3 sm:p-4 lg:p-6 space-y-5 lg:space-y-6">
      {/* DRIVER DETAIL */}
      <div className="space-y-4">
        <h2 className="text-foreground pb-2">🚗 DRIVER DETAIL:</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
          <div className="space-y-2">
            <Label htmlFor="dlNo">D/L No.:</Label>
            <input
              type="text"
              id="dlNo"
              {...register('dlNo', {
                pattern: {
                  value: /^[A-Z]{2}[0-9]{2}[A-Z]?[0-9]{4}[0-9]{5,7}$/i,
                  message: 'Enter valid D/L No. like DL14 20110012345',
                },
              })}
              maxLength={16}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md uppercase"
              placeholder="e.g., DL14 20110012345"
              onChange={(e) => {
                e.target.value = formatDLNo(e.target.value);
              }}
            />
            <span className="text-xs text-gray-500">e.g. DL14 20110012345</span>
            {errors.dlNo && (
              <span className="text-red-600 text-xs block">{errors.dlNo.message}</span>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="driverName">Driver Name:</Label>
            <input
              type="text"
              id="driverName"
              {...register('driverName')}
              placeholder="Enter Driver Name"
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address:</Label>
            <input
              type="text"
              id="address"
              {...register('address')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="issuedOn">Issued On:</Label>
            <input
              type="date"
              id="issuedOn"
              {...register('issuedOn')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dob">Date of Birth:</Label>
            <input
              type="date"
              id="dob"
              {...register('dob')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="licenceType"
              className={licenceType.length === 0 ? 'text-red-600' : ''}
            >
              Licence Type: *
            </Label>
            <Controller
              name="licenceType"
              control={control}
              rules={{ required: 'Licence Type is required' }}
              render={({ field }) => (
                <select
                  {...field}
                  multiple
                  className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md h-32"
                  value={field.value}
                  onChange={(e) => {
                    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
                    field.onChange(selectedOptions);
                  }}
                >
                  {licenceTypeOptions.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              )}
            />
            <span className="text-xs text-gray-500">Hold Ctrl/Cmd to select multiple</span>
            {errors.licenceType && (
              <span className="text-red-600 text-xs block">{errors.licenceType.message}</span>
            )}
            {licenceType.length > 0 && (
              <div className="mt-1 text-xs text-blue-600">
                Selected: {licenceType.join(', ')}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="validUptoNt">Validity Upto [NT]:</Label>
            <input
              type="date"
              id="validUptoNt"
              {...register('validUptoNt')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="validUptoTv">Validity Upto [TV]:</Label>
            <input
              type="date"
              id="validUptoTv"
              {...register('validUptoTv')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="endorsement">Endorsement:</Label>
            <input
              type="text"
              id="endorsement"
              {...register('endorsement')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="issuingAuthority">Issuing Authority:</Label>
            <input
              type="text"
              id="issuingAuthority"
              {...register('issuingAuthority')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="remark">Verified Remark:</Label>
            <input
              type="text"
              id="remark"
              {...register('remark')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="dlActive"
              className={dlActive === 'No' ? 'text-red-600' : ''}
            >
              DL Active?:
            </Label>
            <select
              id="dlActive"
              {...register('dlActive')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            >
              <option value="">Select</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
            <span
              className={`text-xs ${dlActive === 'No' ? 'text-red-600' : 'text-blue-600'}`}
            >
              *Check Admissibility
            </span>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="rcActive"
              className={rcActive === 'No' ? 'text-red-600' : ''}
            >
              RC Active?:
            </Label>
            <select
              id="rcActive"
              {...register('rcActive')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
            >
              <option value="">Select</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
            <span
              className={`text-xs ${rcActive === 'No' ? 'text-red-600' : 'text-blue-600'}`}
            >
              *Check Admissibility
            </span>
          </div>

          <div className="space-y-2 col-span-full">
            <Label htmlFor="remarkAccident">Remark (Accident):</Label>
            <input
              type="text"
              id="remarkAccident"
              {...register('remarkAccident')}
              className="w-full px-3 py-2 border-2 border-gray-400 bg-white hover:border-gray-500 transition-colors rounded-md"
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
          ✓ Driver Particulars Saved
        </div>
      )}
    </form>
  );
}