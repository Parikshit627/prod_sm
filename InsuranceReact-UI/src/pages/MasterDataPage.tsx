/**
 * MasterDataPage.tsx
 * Handles Add Insurer Data, Add Workshop, Add Claim Processing Office, Add Under Writing Office, and Add Branch
 * Replaces Angular's master-data.component.ts
 */

import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useForm, SubmitHandler } from 'react-hook-form@7.55.0';
import { toast } from 'sonner@2.0.3';
import { ArrowLeft, Search, Edit, X, Check } from 'lucide-react';
import { Button } from '../components/ui/button';
import { masterDataService } from '../services/master-data-service';
import { apiService } from '../services/api-service';
import { INDIAN_STATES, STATE_DISTRICTS } from '../constants/indianStatesDistricts';

console.log('[MasterDataPage] Module loaded');

// ============================================
// TYPES & INTERFACES
// ============================================

type MasterDataType = 'insurer' | 'workshop' | 'claim' | 'underwriting' | 'branch';

interface MasterDataFormData {
  // Common fields
  pic?: string;
  insurerAbbreviation?: string;
  insurerName?: string;
  officeCode?: string;
  officeName?: string;
  contactNumbers?: string;
  emailId?: string;
  panNumber?: string;
  aadharNumber?: string;
  bankName?: string;
  ifscCode?: string;
  accountNumber?: string;
  gstNumber?: string;
  state: string;
  district: string;
  pinCode: string;
  landMark?: string;
  location?: string;
  stateCode?: string;
  save_for: string;
}

interface BranchFormData {
  branchAbbreviation: string;
  branchName: string;
  contactNumbers: string;
  brancheEmail: string;
  branchAddress?: string;
  companyGenId?: string;
  state: string;
  district: string;
  pinCode: string;
  landMark?: string;
  location: string;
  stateCode: string;
}

interface InsurerData {
  sr: number;
  abbreviation: string;
  insurer: string;
  gstn: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

interface WorkshopData {
  sr: number;
  workshop_name: string;
  gstn: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  state_code: string;
}

interface ClaimOfficeData {
  sr: number;
  insurer_abbreviation: string;
  insurer_name: string;
  office_code: string;
  office_name: string;
  gstn: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  state_code: string;
}

interface UnderwritingOfficeData {
  sr: number;
  insurer_abbreviation: string;
  insurer_name: string;
  office_code: string;
  office_name: string;
  gstn: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  state_code: string;
}

interface BranchMasterData {
  branchGenId: number;
  branchAbbreviation: string;
  branchName: string;
  contactNumbers: string;
  brancheEmail: string;
  branchAddress: string;
  companyGenId: string;
  state: string;
  district: string;
  pinCode: number;
  location: string;
  stateCode: string;
}

// ============================================
// MAIN COMPONENT
// ============================================

export function MasterDataPage() {
  console.log('[MasterDataPage] Component rendered');

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedLink = searchParams.get('selected');

  console.log('[MasterDataPage] Selected link:', selectedLink);

  // State management
  const [dataType, setDataType] = useState<MasterDataType>('insurer');
  const [searchText, setSearchText] = useState('');
  const [districts, setDistricts] = useState<string[]>([]);
  const [editIndex, setEditIndex] = useState(-1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Data arrays
  const [insurerDetails, setInsurerDetails] = useState<InsurerData[]>([]);
  const [workshopDetails, setWorkshopDetails] = useState<WorkshopData[]>([]);
  const [claimOfficeDetails, setClaimOfficeDetails] = useState<ClaimOfficeData[]>([]);
  const [underwritingDetails, setUnderwritingDetails] = useState<UnderwritingOfficeData[]>([]);
  const [branchMasterDetails, setBranchMasterDetails] = useState<BranchMasterData[]>([]);

  // Autocomplete state for claim/underwriting
  const [filteredInsurers, setFilteredInsurers] = useState<InsurerData[]>([]);
  const [showInsurerDropdown, setShowInsurerDropdown] = useState(false);
  const [selectedInsurerName, setSelectedInsurerName] = useState('');

  // Duplicate checking states
  const [duplicateCodeMessage, setDuplicateCodeMessage] = useState('');
  const [duplicateNameMessage, setDuplicateNameMessage] = useState('');

  // Forms
  const masterDataForm = useForm<MasterDataFormData>({
    defaultValues: {
      pic: '',
      insurerAbbreviation: '',
      insurerName: '',
      officeCode: '',
      officeName: '',
      contactNumbers: '',
      emailId: '',
      panNumber: '',
      aadharNumber: '',
      bankName: '',
      ifscCode: '',
      accountNumber: '',
      gstNumber: '',
      state: '',
      district: '',
      pinCode: '',
      landMark: '',
      location: '',
      stateCode: '',
      save_for: '',
    },
  });

  const branchForm = useForm<BranchFormData>({
    defaultValues: {
      branchAbbreviation: '',
      branchName: '',
      contactNumbers: '',
      brancheEmail: '',
      branchAddress: '',
      companyGenId: '',
      state: '',
      district: '',
      pinCode: '',
      landMark: '',
      location: '',
      stateCode: '',
    },
  });

  // Determine data type from selectedLink
  useEffect(() => {
    console.log('[MasterDataPage] useEffect - setting dataType based on selectedLink:', selectedLink);
    
    if (selectedLink === 'Add Insurer Data') {
      setDataType('insurer');
      masterDataForm.setValue('save_for', 'Add Insurer Data');
    } else if (selectedLink === 'Add Workshop') {
      setDataType('workshop');
      masterDataForm.setValue('save_for', 'Add Workshop');
    } else if (selectedLink === 'Add Claim Processing Office') {
      setDataType('claim');
      masterDataForm.setValue('save_for', 'Add Claim Processing Office');
    } else if (selectedLink === 'Add Under Writing Office') {
      setDataType('underwriting');
      masterDataForm.setValue('save_for', 'Add Under Writing Office');
    } else if (selectedLink === 'Add Branch') {
      setDataType('branch');
    } else {
      // Default to insurer if no valid selectedLink
      setDataType('insurer');
      masterDataForm.setValue('save_for', 'Add Insurer Data');
    }

    // Fetch data when type changes
    fetchAllData();
  }, [selectedLink]);

  // ============================================
  // FETCH DATA
  // ============================================

  const fetchAllData = async () => {
    console.log('[MasterDataPage] fetchAllData called for dataType:', dataType);
    try {
      const companyGenId = localStorage.getItem('companyGenId') || '';

      switch (dataType) {
        case 'insurer':
          console.log('[MasterDataPage] Fetching insurer data');
          const insurerRes = await apiService.getInsurerDetails(searchText);
          if (insurerRes.httpStatus === 'OK' && insurerRes.data) {
            setInsurerDetails(insurerRes.data);
            console.log('[MasterDataPage] Insurer data fetched:', insurerRes.data.length);
          } else {
            setInsurerDetails([]);
          }
          break;

        case 'workshop':
          console.log('[MasterDataPage] Fetching workshop data');
          const workshopRes = await apiService.getWorkshopDetails(searchText);
          if (workshopRes.httpStatus === 'OK' && workshopRes.data) {
            setWorkshopDetails(workshopRes.data);
            console.log('[MasterDataPage] Workshop data fetched:', workshopRes.data.length);
          } else {
            setWorkshopDetails([]);
          }
          break;

        case 'claim':
          console.log('[MasterDataPage] Fetching claim office data');
          const claimRes = await apiService.getClaimProcessingOfficeDetails(searchText);
          if (claimRes.httpStatus === 'OK' && claimRes.data) {
            setClaimOfficeDetails(claimRes.data);
            console.log('[MasterDataPage] Claim office data fetched:', claimRes.data.length);
          } else {
            setClaimOfficeDetails([]);
          }
          break;

        case 'underwriting':
          console.log('[MasterDataPage] Fetching underwriting office data');
          const underwritingRes = await apiService.getUnderwritingOfficeDetails(searchText);
          if (underwritingRes.httpStatus === 'OK' && underwritingRes.data) {
            setUnderwritingDetails(underwritingRes.data);
            console.log('[MasterDataPage] Underwriting office data fetched:', underwritingRes.data.length);
          } else {
            setUnderwritingDetails([]);
          }
          break;

        case 'branch':
          console.log('[MasterDataPage] Fetching branch data');
          const branchRes = await apiService.getBranchDetails(companyGenId, searchText);
          if (branchRes.httpStatus === 'OK' && branchRes.data) {
            setBranchMasterDetails(branchRes.data);
            console.log('[MasterDataPage] Branch data fetched:', branchRes.data.length);
          } else {
            setBranchMasterDetails([]);
          }
          break;
      }
    } catch (error) {
      console.error('[MasterDataPage] Error fetching data:', error);
      toast.error('Failed to fetch data');
    }
  };

  // Search handler
  const handleSearch = (value: string) => {
    console.log('[MasterDataPage] handleSearch called with value:', value);
    setSearchText(value);
  };

  useEffect(() => {
    if (searchText !== undefined) {
      fetchAllData();
    }
  }, [searchText]);

  // ============================================
  // STATE CHANGE HANDLER
  // ============================================

  const handleStateChange = (stateCode: string) => {
    console.log('[MasterDataPage] handleStateChange called with:', stateCode);
    const districtList = STATE_DISTRICTS[stateCode as keyof typeof STATE_DISTRICTS] || [];
    setDistricts(districtList);

    // Reset district when state changes
    if (dataType === 'branch') {
      branchForm.setValue('district', '');
    } else {
      masterDataForm.setValue('district', '');
    }
  };

  // ============================================
  // INSURER AUTOCOMPLETE (for claim/underwriting)
  // ============================================

  const handleInsurerAbbreviationInput = async (value: string) => {
    console.log('[MasterDataPage] handleInsurerAbbreviationInput called with:', value);
    
    if (!value || value.trim() === '') {
      setFilteredInsurers([]);
      setShowInsurerDropdown(false);
      return;
    }

    try {
      const response = await apiService.getInsurerDetails(value);
      if (response.httpStatus === 'OK' && response.data) {
        setFilteredInsurers(response.data);
        setShowInsurerDropdown(true);
        console.log('[MasterDataPage] Filtered insurers:', response.data.length);
      } else {
        setFilteredInsurers([]);
        setShowInsurerDropdown(false);
      }
    } catch (error) {
      console.error('[MasterDataPage] Error fetching insurer abbreviations:', error);
      setFilteredInsurers([]);
      setShowInsurerDropdown(false);
    }
  };

  const handleInsurerSelected = (insurer: InsurerData) => {
    console.log('[MasterDataPage] handleInsurerSelected called with:', insurer);
    masterDataForm.setValue('insurerAbbreviation', insurer.abbreviation);
    masterDataForm.setValue('insurerName', insurer.insurer);
    setSelectedInsurerName(insurer.insurer);
    setShowInsurerDropdown(false);
  };

  // ============================================
  // DUPLICATE CHECKING
  // ============================================

  const checkDuplicateInsurer = async (field: 'abbreviation' | 'name', value: string) => {
    console.log('[MasterDataPage] checkDuplicateInsurer called - field:', field, 'value:', value);
    
    if (!value || value.trim() === '') return;

    try {
      const params: any = {};
      if (field === 'abbreviation') {
        params.abbreviation = value;
      } else {
        params.insurer = value;
      }

      const response = await masterDataService.checkDuplicateInsurerDetails(params);
      
      if (response.httpStatus === 'CONFLICT') {
        console.log('[MasterDataPage] Duplicate found:', response.message);
        toast.warning(response.message);
        return true;
      }
      return false;
    } catch (error) {
      console.error('[MasterDataPage] Error checking duplicate:', error);
      return false;
    }
  };

  const checkDuplicateOffice = async (fieldType: 'code' | 'name', value: string) => {
    console.log('[MasterDataPage] checkDuplicateOffice called - fieldType:', fieldType, 'value:', value);
    
    if (!value || value.trim() === '' || value.length < 3) {
      if (fieldType === 'code') {
        setDuplicateCodeMessage('');
      } else {
        setDuplicateNameMessage('');
      }
      return;
    }

    try {
      let response;
      
      if (dataType === 'claim') {
        if (fieldType === 'code') {
          response = await masterDataService.checkDuplicateClaimProcessingOffice({
            claimProcessingOfficeCode: value,
          });
        } else {
          response = await masterDataService.checkDuplicateClaimProcessingOffice({
            claimProcessingOfficeName: value,
          });
        }
      } else {
        // underwriting
        if (fieldType === 'code') {
          response = await masterDataService.checkDuplicateUnderwritingOffice({
            underwritingOfficeCode: value,
          });
        } else {
          response = await masterDataService.checkDuplicateUnderwritingOffice({
            underwritingOfficeName: value,
          });
        }
      }

      if (response.httpStatus === 'CONFLICT') {
        console.log('[MasterDataPage] Duplicate office found:', response.message);
        if (fieldType === 'code') {
          setDuplicateCodeMessage(response.message);
        } else {
          setDuplicateNameMessage(response.message);
        }
      } else {
        if (fieldType === 'code') {
          setDuplicateCodeMessage('');
        } else {
          setDuplicateNameMessage('');
        }
      }
    } catch (error) {
      console.error('[MasterDataPage] Error checking duplicate office:', error);
    }
  };

  // ============================================
  // FORM SUBMISSION
  // ============================================

  const onMasterDataSubmit: SubmitHandler<MasterDataFormData> = async (data) => {
    console.log('[MasterDataPage] onMasterDataSubmit called with data:', data);
    setIsSubmitting(true);

    try {
      const response = await masterDataService.saveMasterData(data);
      
      if (response.httpStatus === 'OK') {
        console.log('[MasterDataPage] Data saved successfully');
        toast.success('Data saved successfully');
        masterDataForm.reset();
        masterDataForm.setValue('save_for', data.save_for);
        fetchAllData();
      } else {
        toast.warning('Data not saved');
      }
    } catch (error: any) {
      console.error('[MasterDataPage] Error saving data:', error);
      toast.error(error.response?.data?.message || 'Failed to save data');
    } finally {
      setIsSubmitting(false);
    }
  };

  const onBranchSubmit: SubmitHandler<BranchFormData> = async (data) => {
    console.log('[MasterDataPage] onBranchSubmit called with data:', data);
    setIsSubmitting(true);

    try {
      const companyGenId = localStorage.getItem('companyGenId') || '';
      
      // Get state name from code
      const stateName = INDIAN_STATES.find(s => s.code === data.state)?.name || data.state;
      
      // Build address
      const address = `${data.location || ''} ${data.district || ''}, ${stateName}-${data.pinCode || ''}`;
      
      const payload = {
        ...data,
        branchAddress: address,
        companyGenId,
        state: stateName,
      };

      console.log('[MasterDataPage] Branch payload:', payload);
      const response = await masterDataService.saveBranchDetails(payload);
      
      if (response.httpStatus === 'OK') {
        console.log('[MasterDataPage] Branch saved successfully');
        toast.success('Branch saved successfully');
        branchForm.reset();
        fetchAllData();
      } else {
        toast.warning('Branch not saved');
      }
    } catch (error: any) {
      console.error('[MasterDataPage] Error saving branch:', error);
      toast.error(error.response?.data?.message || 'Failed to save branch');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================
  // UPDATE DATA
  // ============================================

  const updateData = async (index: number) => {
    console.log('[MasterDataPage] updateData called for index:', index);

    try {
      switch (dataType) {
        case 'insurer': {
          const data = insurerDetails[index];
          await masterDataService.updateInsurerData({
            sr: data.sr,
            insurerAbbreviation: data.abbreviation,
            insurerName: data.insurer,
            gstNumber: data.gstn,
            state: data.state,
            district: data.city,
            pinCode: data.pincode,
            location: data.address,
            save_for: 'Add Insurer Data',
          });
          break;
        }

        case 'workshop': {
          const data = workshopDetails[index];
          await masterDataService.updateWorkshop({
            sr: data.sr,
            officeName: data.workshop_name,
            gstNumber: data.gstn,
            state: data.state,
            district: data.city,
            pinCode: data.pincode,
            location: data.address,
            stateCode: data.state_code,
            save_for: 'Add Workshop',
          });
          break;
        }

        case 'claim': {
          const data = claimOfficeDetails[index];
          await masterDataService.updateClaimProcessing({
            sr: data.sr,
            insurerAbbreviation: data.insurer_abbreviation,
            insurerName: data.insurer_name,
            officeCode: data.office_code,
            officeName: data.office_name,
            gstNumber: data.gstn,
            state: data.state,
            district: data.city,
            pinCode: data.pincode,
            location: data.address,
            stateCode: data.state_code,
            save_for: 'Add Claim Processing Office',
          });
          break;
        }

        case 'underwriting': {
          const data = underwritingDetails[index];
          await masterDataService.updateUnderwritingOffice({
            sr: data.sr,
            insurerAbbreviation: data.insurer_abbreviation,
            insurerName: data.insurer_name,
            officeCode: data.office_code,
            officeName: data.office_name,
            gstNumber: data.gstn,
            state: data.state,
            district: data.city,
            pinCode: data.pincode,
            location: data.address,
            stateCode: data.state_code,
            save_for: 'Add Under Writing Office',
          });
          break;
        }

        case 'branch': {
          const data = branchMasterDetails[index];
          await masterDataService.updateBranchDetails({
            branchGenId: data.branchGenId,
            branchAbbreviation: data.branchAbbreviation,
            branchName: data.branchName,
            contactNumbers: data.contactNumbers,
            brancheEmail: data.brancheEmail,
            branchAddress: data.branchAddress,
            companyGenId: data.companyGenId,
            state: data.state,
            district: data.district,
            pinCode: data.pinCode,
            location: data.location,
            stateCode: data.stateCode,
          });
          break;
        }
      }

      toast.success('Data updated successfully');
      setEditIndex(-1);
      fetchAllData();
    } catch (error: any) {
      console.error('[MasterDataPage] Error updating data:', error);
      toast.error(error.response?.data?.message || 'Failed to update data');
    }
  };

  // ============================================
  // HELPER FUNCTIONS
  // ============================================

  const getFilterLabel = () => {
    const labels = {
      insurer: 'Abbreviation',
      workshop: 'Workshop Name',
      branch: 'Branch Name',
      claim: 'Office Code',
      underwriting: 'Office Code',
    };
    return labels[dataType];
  };

  const getDisplayData = () => {
    switch (dataType) {
      case 'insurer':
        return insurerDetails;
      case 'workshop':
        return workshopDetails;
      case 'claim':
        return claimOfficeDetails;
      case 'underwriting':
        return underwritingDetails;
      case 'branch':
        return branchMasterDetails;
      default:
        return [];
    }
  };

  const getItemDisplay = (item: any) => {
    switch (dataType) {
      case 'insurer':
        return `${item.abbreviation} - ${item.insurer}`;
      case 'workshop':
        return item.workshop_name;
      case 'claim':
      case 'underwriting':
        return `${item.office_code} - ${item.office_name}`;
      case 'branch':
        return `${item.branchAbbreviation} - ${item.branchName}`;
      default:
        return '';
    }
  };

  const getPageTitle = () => {
    return selectedLink || 'Master Data';
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl">{getPageTitle()}</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* LEFT SIDE - FORM */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg mb-4">
              {dataType === 'branch' ? 'Add Branch Details' : 'Add Master Data'}
            </h2>

            <form
              onSubmit={
                dataType === 'branch'
                  ? branchForm.handleSubmit(onBranchSubmit)
                  : masterDataForm.handleSubmit(onMasterDataSubmit)
              }
            >
              {/* WORKSHOP SPECIFIC FIELDS */}
              {dataType === 'workshop' && (
                <div className="mb-4">
                  <label className="block text-sm mb-2">Work-Shop Name *</label>
                  <input
                    type="text"
                    {...masterDataForm.register('officeName', { required: true })}
                    className="w-full px-3 py-2 border rounded-md"
                  />
                </div>
              )}

              {/* INSURER SPECIFIC FIELDS */}
              {dataType === 'insurer' && (
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm mb-2">Insurer Abbreviation *</label>
                    <input
                      type="text"
                      {...masterDataForm.register('insurerAbbreviation', { required: true })}
                      onBlur={(e) => checkDuplicateInsurer('abbreviation', e.target.value)}
                      className="w-full px-3 py-2 border rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2">Insurer Name *</label>
                    <input
                      type="text"
                      {...masterDataForm.register('insurerName', { required: true })}
                      onBlur={(e) => checkDuplicateInsurer('name', e.target.value)}
                      className="w-full px-3 py-2 border rounded-md"
                    />
                  </div>
                </div>
              )}

              {/* CLAIM/UNDERWRITING SPECIFIC FIELDS */}
              {(dataType === 'claim' || dataType === 'underwriting') && (
                <>
                  <div className="mb-4 relative">
                    <label className="block text-sm mb-2">Insurer Abbreviation *</label>
                    <input
                      type="text"
                      {...masterDataForm.register('insurerAbbreviation', { required: true })}
                      onChange={(e) => handleInsurerAbbreviationInput(e.target.value)}
                      className="w-full px-3 py-2 border rounded-md"
                      autoComplete="off"
                    />
                    {showInsurerDropdown && filteredInsurers.length > 0 && (
                      <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-md mt-1 max-h-48 overflow-y-auto shadow-lg">
                        {filteredInsurers.map((insurer, index) => (
                          <div
                            key={index}
                            onClick={() => handleInsurerSelected(insurer)}
                            className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                          >
                            {insurer.abbreviation} - {insurer.insurer}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm mb-2">Insurer Name *</label>
                    <input
                      type="text"
                      {...masterDataForm.register('insurerName', { required: true })}
                      value={selectedInsurerName}
                      readOnly
                      className="w-full px-3 py-2 border rounded-md bg-gray-50"
                    />
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm mb-2">
                      {dataType === 'claim' ? 'Claim Processing Office Code *' : 'Underwriting Office Code *'}
                    </label>
                    <input
                      type="text"
                      {...masterDataForm.register('officeCode', { required: true })}
                      onChange={(e) => checkDuplicateOffice('code', e.target.value)}
                      className="w-full px-3 py-2 border rounded-md"
                    />
                    {duplicateCodeMessage && (
                      <p className="text-red-500 text-sm mt-1">{duplicateCodeMessage}</p>
                    )}
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm mb-2">
                      {dataType === 'claim' ? 'Claim Processing Office Name *' : 'Underwriting Office Name *'}
                    </label>
                    <input
                      type="text"
                      {...masterDataForm.register('officeName', { required: true })}
                      onChange={(e) => checkDuplicateOffice('name', e.target.value)}
                      className="w-full px-3 py-2 border rounded-md"
                    />
                    {duplicateNameMessage && (
                      <p className="text-red-500 text-sm mt-1">{duplicateNameMessage}</p>
                    )}
                  </div>
                </>
              )}

              {/* BRANCH SPECIFIC FIELDS */}
              {dataType === 'branch' && (
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm mb-2">Branch Abbreviation *</label>
                    <input
                      type="text"
                      {...branchForm.register('branchAbbreviation', { required: true })}
                      className="w-full px-3 py-2 border rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm mb-2">Branch Name *</label>
                    <input
                      type="text"
                      {...branchForm.register('branchName', { required: true })}
                      className="w-full px-3 py-2 border rounded-md"
                    />
                  </div>
                </div>
              )}

              {/* COMMON CONTACT FIELDS */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                {dataType !== 'branch' && (
                  <div>
                    <label className="block text-sm mb-2">
                      Contact Numbers{dataType === 'insurer' ? ' *' : ''}
                    </label>
                    <input
                      type="text"
                      {...masterDataForm.register('contactNumbers', {
                        required: dataType === 'insurer',
                      })}
                      className="w-full px-3 py-2 border rounded-md"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm mb-2">
                    Email ID{dataType === 'insurer' || dataType === 'branch' ? ' *' : ''}
                  </label>
                  <input
                    type="email"
                    {...(dataType === 'branch'
                      ? branchForm.register('brancheEmail', { required: true })
                      : masterDataForm.register('emailId', {
                          required: dataType === 'insurer',
                        }))}
                    className="w-full px-3 py-2 border rounded-md"
                  />
                </div>

                {dataType === 'branch' && (
                  <div>
                    <label className="block text-sm mb-2">Contact Numbers *</label>
                    <input
                      type="text"
                      {...branchForm.register('contactNumbers', { required: true })}
                      className="w-full px-3 py-2 border rounded-md"
                    />
                  </div>
                )}
              </div>

              {/* WORKSHOP BANK DETAILS */}
              {dataType === 'workshop' && (
                <>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm mb-2">PAN Number</label>
                      <input
                        type="text"
                        {...masterDataForm.register('panNumber')}
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-2">Aadhar Number</label>
                      <input
                        type="text"
                        {...masterDataForm.register('aadharNumber', {
                          pattern: /^\d{12}$/,
                        })}
                        maxLength={12}
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-2">GST Number</label>
                      <input
                        type="text"
                        {...masterDataForm.register('gstNumber')}
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm mb-2">Bank Name</label>
                      <input
                        type="text"
                        {...masterDataForm.register('bankName')}
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-2">IFSC Code</label>
                      <input
                        type="text"
                        {...masterDataForm.register('ifscCode')}
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm mb-2">Account Number</label>
                    <input
                      type="number"
                      {...masterDataForm.register('accountNumber')}
                      className="w-full px-3 py-2 border rounded-md"
                    />
                  </div>
                </>
              )}

              {/* GST NUMBER (for insurer, claim, underwriting) */}
              {(dataType === 'insurer' || dataType === 'claim' || dataType === 'underwriting') && (
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm mb-2">
                      GST Number{dataType === 'insurer' ? ' *' : ''}
                    </label>
                    <input
                      type="text"
                      {...masterDataForm.register('gstNumber', {
                        required: dataType === 'insurer',
                      })}
                      className="w-full px-3 py-2 border rounded-md"
                    />
                  </div>
                  {(dataType === 'claim' || dataType === 'underwriting') && (
                    <div>
                      <label className="block text-sm mb-2">Contact Numbers</label>
                      <input
                        type="text"
                        {...masterDataForm.register('contactNumbers')}
                        className="w-full px-3 py-2 border rounded-md"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* STATE & DISTRICT */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm mb-2">Choose State *</label>
                  <select
                    {...(dataType === 'branch'
                      ? branchForm.register('state', { required: true })
                      : masterDataForm.register('state', { required: true }))}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full px-3 py-2 border rounded-md"
                  >
                    <option value="">Select state</option>
                    {INDIAN_STATES.map((state) => (
                      <option key={state.code} value={state.code}>
                        {state.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm mb-2">Choose District *</label>
                  <select
                    {...(dataType === 'branch'
                      ? branchForm.register('district', { required: true })
                      : masterDataForm.register('district', { required: true }))}
                    className="w-full px-3 py-2 border rounded-md"
                  >
                    <option value="">Select district</option>
                    {districts.map((district, index) => (
                      <option key={index} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* PINCODE & LANDMARK/STATE CODE */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm mb-2">Pincode *</label>
                  <input
                    type="text"
                    {...(dataType === 'branch'
                      ? branchForm.register('pinCode', {
                          required: true,
                          pattern: /^\d{6}$/,
                        })
                      : masterDataForm.register('pinCode', {
                          required: true,
                          pattern: /^\d{6}$/,
                        }))}
                    maxLength={6}
                    className="w-full px-3 py-2 border rounded-md"
                  />
                </div>
                {dataType !== 'branch' ? (
                  <div>
                    <label className="block text-sm mb-2">Nearest Landmark</label>
                    <input
                      type="text"
                      {...masterDataForm.register('landMark')}
                      className="w-full px-3 py-2 border rounded-md"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm mb-2">State Code *</label>
                    <input
                      type="text"
                      {...branchForm.register('stateCode', {
                        required: true,
                        pattern: /^\d{2}$/,
                      })}
                      maxLength={2}
                      className="w-full px-3 py-2 border rounded-md"
                    />
                  </div>
                )}
              </div>

              {/* LOCATION & STATE CODE */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm mb-2">
                    Location{dataType === 'insurer' ? ' *' : ''}
                  </label>
                  <input
                    type="text"
                    {...(dataType === 'branch'
                      ? branchForm.register('location', { required: true })
                      : masterDataForm.register('location', {
                          required: dataType === 'insurer',
                        }))}
                    className="w-full px-3 py-2 border rounded-md"
                  />
                </div>
                {dataType !== 'branch' && (
                  <div>
                    <label className="block text-sm mb-2">
                      State Code{dataType === 'insurer' ? ' *' : ''}
                    </label>
                    <input
                      type="text"
                      {...masterDataForm.register('stateCode', {
                        required: dataType === 'insurer',
                      })}
                      className="w-full px-3 py-2 border rounded-md"
                    />
                  </div>
                )}
              </div>

              {/* BUTTONS */}
              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (dataType === 'branch') {
                      branchForm.reset();
                    } else {
                      masterDataForm.reset();
                      masterDataForm.setValue('save_for', selectedLink || '');
                    }
                  }}
                >
                  Reset
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : 'Submit'}
                </Button>
              </div>
            </form>
          </div>

          {/* RIGHT SIDE - VIEW */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="mb-4">
              <label className="block text-sm mb-2">Filter By {getFilterLabel()}:</label>
              <div className="relative">
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Search..."
                  className="w-full px-3 py-2 border rounded-md pl-10"
                />
                <Search className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
              </div>
            </div>

            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {getDisplayData().length === 0 ? (
                <p className="text-gray-500 text-center py-8">No data found</p>
              ) : (
                getDisplayData().map((item, index) => (
                  <div key={index} className="border rounded p-3">
                    {editIndex !== index ? (
                      <div className="flex justify-between items-center">
                        <span>
                          <strong>{index + 1}.</strong> {getItemDisplay(item)}
                        </span>
                        {(dataType === 'insurer' || dataType === 'workshop' || dataType === 'branch') && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditIndex(index)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {/* Edit Mode Fields */}
                        {dataType === 'insurer' && (
                          <>
                            <input
                              type="text"
                              value={item.abbreviation}
                              readOnly
                              className="w-full px-2 py-1 border rounded text-sm bg-gray-50"
                              placeholder="Abbreviation"
                            />
                            <input
                              type="text"
                              value={item.insurer}
                              readOnly
                              className="w-full px-2 py-1 border rounded text-sm bg-gray-50"
                              placeholder="Name"
                            />
                            <input
                              type="text"
                              value={item.address}
                              onChange={(e) => {
                                const updated = [...insurerDetails];
                                updated[index].address = e.target.value;
                                setInsurerDetails(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="Address"
                            />
                            <input
                              type="text"
                              value={item.city}
                              onChange={(e) => {
                                const updated = [...insurerDetails];
                                updated[index].city = e.target.value;
                                setInsurerDetails(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="City"
                            />
                            <input
                              type="text"
                              value={item.state}
                              onChange={(e) => {
                                const updated = [...insurerDetails];
                                updated[index].state = e.target.value;
                                setInsurerDetails(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="State"
                            />
                            <input
                              type="text"
                              value={item.pincode}
                              onChange={(e) => {
                                const updated = [...insurerDetails];
                                updated[index].pincode = e.target.value;
                                setInsurerDetails(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="Pincode"
                            />
                            <input
                              type="text"
                              value={item.gstn}
                              onChange={(e) => {
                                const updated = [...insurerDetails];
                                updated[index].gstn = e.target.value;
                                setInsurerDetails(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="GST Number"
                            />
                          </>
                        )}

                        {dataType === 'workshop' && (
                          <>
                            <input
                              type="text"
                              value={item.workshop_name}
                              onChange={(e) => {
                                const updated = [...workshopDetails];
                                updated[index].workshop_name = e.target.value;
                                setWorkshopDetails(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="Workshop Name"
                            />
                            <input
                              type="text"
                              value={item.address}
                              onChange={(e) => {
                                const updated = [...workshopDetails];
                                updated[index].address = e.target.value;
                                setWorkshopDetails(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="Address"
                            />
                            <input
                              type="text"
                              value={item.city}
                              onChange={(e) => {
                                const updated = [...workshopDetails];
                                updated[index].city = e.target.value;
                                setWorkshopDetails(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="City"
                            />
                            <input
                              type="text"
                              value={item.state}
                              onChange={(e) => {
                                const updated = [...workshopDetails];
                                updated[index].state = e.target.value;
                                setWorkshopDetails(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="State"
                            />
                            <input
                              type="text"
                              value={item.pincode}
                              onChange={(e) => {
                                const updated = [...workshopDetails];
                                updated[index].pincode = e.target.value;
                                setWorkshopDetails(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="Pincode"
                            />
                            <input
                              type="text"
                              value={item.gstn}
                              onChange={(e) => {
                                const updated = [...workshopDetails];
                                updated[index].gstn = e.target.value;
                                setWorkshopDetails(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="GST Number"
                            />
                            <input
                              type="text"
                              value={item.state_code}
                              onChange={(e) => {
                                const updated = [...workshopDetails];
                                updated[index].state_code = e.target.value;
                                setWorkshopDetails(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="State Code"
                            />
                          </>
                        )}

                        {dataType === 'branch' && (
                          <>
                            <input
                              type="text"
                              value={item.branchAddress}
                              onChange={(e) => {
                                const updated = [...branchMasterDetails];
                                updated[index].branchAddress = e.target.value;
                                setBranchMasterDetails(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="Address"
                            />
                            <input
                              type="text"
                              value={item.district}
                              onChange={(e) => {
                                const updated = [...branchMasterDetails];
                                updated[index].district = e.target.value;
                                setBranchMasterDetails(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="District"
                            />
                            <input
                              type="text"
                              value={item.state}
                              onChange={(e) => {
                                const updated = [...branchMasterDetails];
                                updated[index].state = e.target.value;
                                setBranchMasterDetails(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="State"
                            />
                            <input
                              type="text"
                              value={item.pinCode}
                              onChange={(e) => {
                                const updated = [...branchMasterDetails];
                                updated[index].pinCode = Number(e.target.value);
                                setBranchMasterDetails(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="Pincode"
                            />
                            <input
                              type="text"
                              value={item.contactNumbers}
                              onChange={(e) => {
                                const updated = [...branchMasterDetails];
                                updated[index].contactNumbers = e.target.value;
                                setBranchMasterDetails(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="Contact Number"
                            />
                            <input
                              type="text"
                              value={item.stateCode}
                              onChange={(e) => {
                                const updated = [...branchMasterDetails];
                                updated[index].stateCode = e.target.value;
                                setBranchMasterDetails(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-sm"
                              placeholder="State Code"
                            />
                          </>
                        )}

                        <div className="flex gap-2 mt-2">
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => updateData(index)}
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Save
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEditIndex(-1)}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}