import React, { useState, useEffect } from 'react';
import { Save, X } from 'lucide-react';

interface CreateSurveyCaseFormProps {
  showToast?: (message: string) => void;
  isModal?: boolean;
  onClose?: () => void;
  onSuccess?: (caseData: any) => void;
  onSubmit?: (caseData: any) => void;
  onCancel?: () => void;
  selectedCase?: any;
}

interface CaseFormData {
  surveyType: string;
  lossDate: string;
  intimationDate: string;
  insurer: string;
  policyNo: string;
  claimNo: string;
  vehicleNo: string;
  insuredName: string;
  insuredContact: string;
  assessedAmount: string;
  deputingOffice: string;
  branchName: string;
  surveyor: string;
  backOfficer: string;
  garageName: string;
}

export function CreateSurveyCaseForm({ showToast, isModal = false, onClose, onSuccess, onSubmit, onCancel, selectedCase }: CreateSurveyCaseFormProps) {
  console.log('[CreateSurveyCaseForm] Component rendered', { isModal, selectedCase });
  const [formData, setFormData] = useState<CaseFormData>({
    surveyType: '',
    lossDate: '',
    intimationDate: '',
    insurer: '',
    policyNo: '',
    claimNo: '',
    vehicleNo: '',
    insuredName: '',
    insuredContact: '',
    assessedAmount: '',
    deputingOffice: '',
    branchName: '',
    surveyor: '',
    backOfficer: '',
    garageName: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load saved data on component mount (only for non-modal usage) or populate with selected case
  useEffect(() => {
    console.log('[CreateSurveyCaseForm] useEffect mount', { selectedCase, isModal });
    if (selectedCase) {
      // Populate form with selected case data
      const populatedData: CaseFormData = {
        surveyType: 'MOTOR',
        lossDate: '',
        intimationDate: selectedCase.intimationOn || '',
        insurer: selectedCase.insurer || '',
        policyNo: selectedCase.policyNo || '',
        claimNo: selectedCase.claimNo || '',
        vehicleNo: selectedCase.vehicleNo || '',
        insuredName: selectedCase.insured || '',
        insuredContact: '',
        assessedAmount: selectedCase.assessedAmount?.toString() || '',
        deputingOffice: selectedCase.deputingOffice || '',
        branchName: selectedCase.branch || '',
        surveyor: selectedCase.surveyor || '',
        backOfficer: selectedCase.staff || '',
        garageName: selectedCase.workshop || ''
      };
      setFormData(populatedData);
      showToast(`Case ${selectedCase.refNo} loaded successfully`);
    } else if (!isModal) {
      const savedData = localStorage.getItem('createSurveyCaseData');
      if (savedData) {
        try {
          setFormData(JSON.parse(savedData));
        } catch (error) {
          console.error('Error loading saved data:', error);
        }
      }
    }
  }, [isModal, selectedCase, showToast]);

  // Save data to localStorage whenever formData changes (only for non-modal usage)
  useEffect(() => {
    if (!isModal) {
      localStorage.setItem('createSurveyCaseData', JSON.stringify(formData));
    }
  }, [formData, isModal]);

  const handleInputChange = (field: keyof CaseFormData, value: string) => {
    console.log('[CreateSurveyCaseForm] handleInputChange', { field, value });
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = (): boolean => {
    console.log('[CreateSurveyCaseForm] validateForm triggered');
    const newErrors: Record<string, string> = {};

    // Required field validation
    const requiredFields = [
      'surveyType', 'lossDate', 'intimationDate', 'insurer',
      'policyNo', 'claimNo', 'vehicleNo', 'insuredName',
      'insuredContact', 'assessedAmount', 'deputingOffice',
      'branchName', 'surveyor', 'backOfficer'
    ];

    requiredFields.forEach(field => {
      if (!formData[field as keyof CaseFormData].trim()) {
        newErrors[field] = 'This field is required';
      }
    });

    // Contact number validation
    if (formData.insuredContact && !/^[\d\s\+-]{10,15}$/.test(formData.insuredContact)) {
      newErrors.insuredContact = 'Please enter a valid contact number';
    }

    // Amount validation
    if (formData.assessedAmount && !/^\d+(\.\d{1,2})?$/.test(formData.assessedAmount)) {
      newErrors.assessedAmount = 'Please enter a valid amount';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    console.log('[CreateSurveyCaseForm] handleSave triggered');
    if (validateForm()) {
      showToast('Case data saved successfully!');
    } else {
      showToast('Please fix validation errors before saving.');
    }
  };

  const handleSubmit = () => {
    console.log('[CreateSurveyCaseForm] handleSubmit triggered');
    if (validateForm()) {
      const newCase = {
        intimationOn: formData.intimationDate,
        insurer: formData.insurer,
        policyNo: formData.policyNo,
        claimNo: formData.claimNo,
        vehicleType: 'MOTOR',
        vehicleNo: formData.vehicleNo,
        insured: formData.insuredName,
        workshop: formData.garageName,
        surveyor: formData.surveyor,
        branch: formData.branchName,
        staff: formData.backOfficer,
        deputingOffice: formData.deputingOffice,
        assessedAmount: parseFloat(formData.assessedAmount || '0'),
        dateOfSurvey: new Date().toLocaleDateString('en-GB'),
        caseCreatedOn: new Date().toLocaleDateString('en-GB')
      };

      if (onSubmit) {
        onSubmit(newCase);
      } else if (onSuccess) {
        onSuccess(newCase);
      }

      if (showToast) {
        showToast('New survey case created successfully!');
      }
      
      if (isModal && (onClose || onCancel)) {
        // Reset form for modal
        setFormData({
          surveyType: '',
          lossDate: '',
          intimationDate: '',
          insurer: '',
          policyNo: '',
          claimNo: '',
          vehicleNo: '',
          insuredName: '',
          insuredContact: '',
          assessedAmount: '',
          deputingOffice: '',
          branchName: '',
          surveyor: '',
          backOfficer: '',
          garageName: ''
        });
        (onClose || onCancel)?.();
      }
    } else {
      if (showToast) {
        showToast('Please fix validation errors before creating the case.');
      }
    }
  };

  const handleCancelForm = () => {
    console.log('[CreateSurveyCaseForm] handleCancelForm triggered');
    if (isModal && (onClose || onCancel)) {
      (onClose || onCancel)?.();
    }
  };

  return (
    <div className={`${isModal ? '' : 'bg-white dark:bg-gray-900 rounded-lg p-6 shadow-md'}`}>
      {isModal && (
        <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Create New Survey Case</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>
      )}

      {!isModal && (
        <div className="text-center py-8 mb-6">
          <h2 className="text-2xl font-semibold text-gray-600 dark:text-gray-300 mb-4">
            Create New Survey Case
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            Fill in the details below to create a new survey case.
          </p>
        </div>
      )}

      <form className="space-y-6">
        {/* First Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Survey Type <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.surveyType}
              onChange={(e) => handleInputChange('surveyType', e.target.value)}
              className={`w-full p-3 border rounded-md ${errors.surveyType ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100`}
            >
              <option value="">Select Type</option>
              <option value="final">Final Survey</option>
              <option value="interim">Interim Survey</option>
              <option value="re-inspection">Re-inspection</option>
              <option value="pre-inspection">Pre-inspection</option>
            </select>
            {errors.surveyType && <div className="text-red-500 text-sm mt-1">{errors.surveyType}</div>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Loss Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={formData.lossDate}
              onChange={(e) => handleInputChange('lossDate', e.target.value)}
              className={`w-full p-3 border rounded-md ${errors.lossDate ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100`}
            />
            {errors.lossDate && <div className="text-red-500 text-sm mt-1">{errors.lossDate}</div>}
          </div>
        </div>

        {/* Second Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Intimation Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={formData.intimationDate}
              onChange={(e) => handleInputChange('intimationDate', e.target.value)}
              className={`w-full p-3 border rounded-md ${errors.intimationDate ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100`}
            />
            {errors.intimationDate && <div className="text-red-500 text-sm mt-1">{errors.intimationDate}</div>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Insurer <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.insurer}
              onChange={(e) => handleInputChange('insurer', e.target.value)}
              className={`w-full p-3 border rounded-md ${errors.insurer ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100`}
            >
              <option value="">Select Insurer</option>
              <option value="UNITED INDIA INSURANCE COMPANY LTD.">United India Insurance</option>
              <option value="ICICI LOMBARD">ICICI Lombard</option>
              <option value="BAJAJ ALLIANZ">Bajaj Allianz</option>
              <option value="HDFC ERGO">HDFC ERGO</option>
              <option value="TATA AIG">TATA AIG</option>
              <option value="OTHER">Other Insurer</option>
            </select>
            {errors.insurer && <div className="text-red-500 text-sm mt-1">{errors.insurer}</div>}
          </div>
        </div>

        {/* Third Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Policy Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.policyNo}
              onChange={(e) => handleInputChange('policyNo', e.target.value)}
              className={`w-full p-3 border rounded-md ${errors.policyNo ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100`}
            />
            {errors.policyNo && <div className="text-red-500 text-sm mt-1">{errors.policyNo}</div>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Claim Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.claimNo}
              onChange={(e) => handleInputChange('claimNo', e.target.value)}
              className={`w-full p-3 border rounded-md ${errors.claimNo ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100`}
            />
            {errors.claimNo && <div className="text-red-500 text-sm mt-1">{errors.claimNo}</div>}
          </div>
        </div>

        {/* Fourth Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Vehicle Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.vehicleNo}
              onChange={(e) => handleInputChange('vehicleNo', e.target.value)}
              className={`w-full p-3 border rounded-md ${errors.vehicleNo ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100`}
            />
            {errors.vehicleNo && <div className="text-red-500 text-sm mt-1">{errors.vehicleNo}</div>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Insured Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.insuredName}
              onChange={(e) => handleInputChange('insuredName', e.target.value)}
              className={`w-full p-3 border rounded-md ${errors.insuredName ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100`}
            />
            {errors.insuredName && <div className="text-red-500 text-sm mt-1">{errors.insuredName}</div>}
          </div>
        </div>

        {/* Fifth Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Insured Contact No. <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.insuredContact}
              onChange={(e) => handleInputChange('insuredContact', e.target.value)}
              className={`w-full p-3 border rounded-md ${errors.insuredContact ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100`}
            />
            {errors.insuredContact && <div className="text-red-500 text-sm mt-1">{errors.insuredContact}</div>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Assessed Amount (₹) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={formData.assessedAmount}
              onChange={(e) => handleInputChange('assessedAmount', e.target.value)}
              className={`w-full p-3 border rounded-md ${errors.assessedAmount ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100`}
            />
            {errors.assessedAmount && <div className="text-red-500 text-sm mt-1">{errors.assessedAmount}</div>}
          </div>
        </div>

        {/* Sixth Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Deputing Office <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.deputingOffice}
              onChange={(e) => handleInputChange('deputingOffice', e.target.value)}
              className={`w-full p-3 border rounded-md ${errors.deputingOffice ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100`}
            />
            {errors.deputingOffice && <div className="text-red-500 text-sm mt-1">{errors.deputingOffice}</div>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Branch Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.branchName}
              onChange={(e) => handleInputChange('branchName', e.target.value)}
              className={`w-full p-3 border rounded-md ${errors.branchName ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100`}
            />
            {errors.branchName && <div className="text-red-500 text-sm mt-1">{errors.branchName}</div>}
          </div>
        </div>

        {/* Seventh Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Surveyor <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.surveyor}
              onChange={(e) => handleInputChange('surveyor', e.target.value)}
              className={`w-full p-3 border rounded-md ${errors.surveyor ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100`}
            >
              <option value="">Select Surveyor</option>
              <option value="Arun Dev Singh">Arun Dev Singh</option>
              <option value="Rajneesh Kumar">Rajneesh Kumar</option>
              <option value="Anil Kumar">Anil Kumar</option>
              <option value="Akshay Kumar">Akshay Kumar</option>
              <option value="Rohit Sharma">Rohit Sharma</option>
              <option value="Amit Verma">Amit Verma</option>
            </select>
            {errors.surveyor && <div className="text-red-500 text-sm mt-1">{errors.surveyor}</div>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
              Back Officer <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.backOfficer}
              onChange={(e) => handleInputChange('backOfficer', e.target.value)}
              className={`w-full p-3 border rounded-md ${errors.backOfficer ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100`}
            >
              <option value="">Select Back Officer</option>
              <option value="HIMANSHU JOSHI">HIMANSHU JOSHI</option>
              <option value="Reema">Reema</option>
              <option value="Amit">Amit</option>
              <option value="Rohit">Rohit</option>
              <option value="NISHU">NISHU</option>
              <option value="Mayank Dawra">Mayank Dawra</option>
              <option value="Akshay Kumar">Akshay Kumar</option>
            </select>
            {errors.backOfficer && <div className="text-red-500 text-sm mt-1">{errors.backOfficer}</div>}
          </div>
        </div>

        {/* Eighth Row */}
        <div>
          <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
            Garage Name
          </label>
          <input
            type="text"
            value={formData.garageName}
            onChange={(e) => handleInputChange('garageName', e.target.value)}
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            placeholder="Enter garage/workshop name (optional)"
          />
        </div>

        {/* Action Buttons */}
        <div className={`flex ${isModal ? 'justify-end' : 'justify-center'} gap-4 pt-6 border-t border-gray-200 dark:border-gray-700`}>
          {isModal && (
            <button
              type="button"
              onClick={handleCancelForm}
              className="px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-md transition-colors font-semibold"
            >
              Cancel
            </button>
          )}
          {!isModal && (
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors font-semibold"
            >
              <Save className="h-5 w-5" />
              SAVE / EDIT
            </button>
          )}
          <button
            type="button"
            onClick={handleSubmit}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors font-semibold"
          >
            {isModal ? 'Create Case' : 'Create Survey Case'}
          </button>
        </div>
      </form>
    </div>
  );
}