import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form@7.55.0';
import { toast } from 'sonner@2.0.3';
import { Label } from '../ui/label';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ChevronDown, ChevronUp, Edit2, Save, Link as LinkIcon, Copy, ExternalLink } from 'lucide-react';
import { Separator } from '../ui/separator';
import { apiService } from '../../services/api-service';
import { useAppSelector } from '../../store/hooks';

interface IntimationTabProps {
  insuranceClaimId?: string;
}

interface ClaimDetails {
  referenceNo: string;
  policyNo: string;
  asset: string;
  claimNo: string;
  dateOfIntimation: string;
  dateOfloss: string;
  timeOfloss: string;
  addharNo: string;
  gstNo: string;
  panNo: string;
  address: string;
  department: string;
  insurerAbbreviation: string;
  insurerName: string;
  insuredName: string;
  insuredEmail: string;
  insuredMobile: string;
  bankName: string;
  branch: string;
  branchId: string;
  ifscCode: string;
  underwritingOfficeName: string;
  underwritingOfficeCode: string;
  underwritingOfficeAddress: string;
  estimateAmount: string;
  provisionAmount: string;
  surveyor: string;
  surveyType: string;
  surveyLocationAddress: string;
  deputingOfficeName: string;
  deputingOfficeCode: string;
  deputingOfficeAddress: string;
  policyStartDate: string;
  policyEndDate: string;
  insuredAddress: string;
  surveyLocationEmail: string;
  surveyLocationName: string;
  surveyLocationMobile: string;
  accountNo: string;
  officer: string;
  surveyorEmail: string;
  selfSurvey: boolean;
  assistantEmail: string;
  surveyorRegId: string;
  officerRegId: string;
  insuranceClaimId?: string;
  companyGenId?: string;
}

interface Office {
  office_code: string;
  office_name: string;
  address: string;
}

interface Workshop {
  workshop_name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phnNo: string;
  email: string;
}

interface Branch {
  branchGenId: string;
  branchName: string;
}

interface User {
  regId: string;
  fullName: string;
  professionalType: string;
  emailId: string;
}

interface Insurer {
  abbreviation: string;
  insurer: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export function IntimationTab({ insuranceClaimId }: IntimationTabProps) {
  console.log('[IntimationTab] Component rendered with insuranceClaimId:', insuranceClaimId);
  
  // Get selectedCaseData and user info from Redux
  const selectedCaseData = useAppSelector((state) => state.cases.selectedCaseData);
  const userLoginInfo = useAppSelector((state) => state.user.userLoginInfo);
  
  console.log('[IntimationTab] Selected case data from Redux:', selectedCaseData);
  console.log('[IntimationTab] User login info from Redux:', userLoginInfo);
  
  // Use Redux values instead of hardcoded values or localStorage
  const insuranceClaimIdFromRedux = selectedCaseData?.insuranceClaimId?.toString() || insuranceClaimId || '';
  const companyGenIdFromRedux = selectedCaseData?.companyGenId || userLoginInfo?.companyGenId || 'admin@allied.co.in';
  
  console.log('[IntimationTab] Insurance Claim ID (from Redux):', insuranceClaimIdFromRedux);
  console.log('[IntimationTab] Company Gen ID (from Redux):', companyGenIdFromRedux);

  const [isEditMode, setIsEditMode] = useState(false);
  const [claimDetails, setClaimDetails] = useState<ClaimDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Expansion states
  const [insurerExpanded, setInsurerExpanded] = useState(false);
  const [insuredExpanded, setInsuredExpanded] = useState(false);
  const [workshopExpanded, setWorkshopExpanded] = useState(false);

  // Dropdown states
  const [filteredInsurers, setFilteredInsurers] = useState<Insurer[]>([]);
  const [showInsurerDropdown, setShowInsurerDropdown] = useState(false);

  const [filteredOffices, setFilteredOffices] = useState<Office[]>([]);
  const [allOffices, setAllOffices] = useState<Office[]>([]);
  const [officeSearchText, setOfficeSearchText] = useState('');

  const [filteredUnderwritingOffices, setFilteredUnderwritingOffices] = useState<Office[]>([]);
  const [allUnderwritingOffices, setAllUnderwritingOffices] = useState<Office[]>([]);
  const [underwritingOfficeSearchText, setUnderwritingOfficeSearchText] = useState('');

  const [filteredWorkshops, setFilteredWorkshops] = useState<Workshop[]>([]);
  const [hasFetchedWorkshops, setHasFetchedWorkshops] = useState(false);

  const [branchIdList, setBranchIdList] = useState<Branch[]>([]);
  const [surveyorList, setSurveyorList] = useState<User[]>([]);
  const [assistantList, setAssistantList] = useState<User[]>([]);

  // Loading states
  const [isLoadingOffices, setIsLoadingOffices] = useState(false);
  const [isLoadingUnderwritingOffices, setIsLoadingUnderwritingOffices] = useState(false);

  // Link modal
  const [showLinkPopup, setShowLinkPopup] = useState(false);
  const [generatedSurveyLink, setGeneratedSurveyLink] = useState('');

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<ClaimDetails>({
    mode: 'onBlur',
  });


  // Fetch claim details on mount
  useEffect(() => {
    console.log('[IntimationTab] Fetching claim details');
    if (insuranceClaimIdFromRedux && companyGenIdFromRedux) {
      fetchClaimDetails(insuranceClaimIdFromRedux, companyGenIdFromRedux);
      getBranchList(companyGenIdFromRedux);
    }
  }, [insuranceClaimIdFromRedux, companyGenIdFromRedux]);

  // Filter offices
  useEffect(() => {
    if (officeSearchText) {
      const filtered = allOffices.filter(office =>
        office.office_code.toLowerCase().includes(officeSearchText.toLowerCase()) ||
        office.office_name.toLowerCase().includes(officeSearchText.toLowerCase())
      );
      setFilteredOffices(filtered);
    } else {
      setFilteredOffices(allOffices);
    }
  }, [officeSearchText, allOffices]);

  // Filter underwriting offices
  useEffect(() => {
    if (underwritingOfficeSearchText) {
      const filtered = allUnderwritingOffices.filter(office =>
        office.office_code.toLowerCase().includes(underwritingOfficeSearchText.toLowerCase()) ||
        office.office_name.toLowerCase().includes(underwritingOfficeSearchText.toLowerCase())
      );
      setFilteredUnderwritingOffices(filtered);
    } else {
      setFilteredUnderwritingOffices(allUnderwritingOffices);
    }
  }, [underwritingOfficeSearchText, allUnderwritingOffices]);

  const fetchClaimDetails = async (id: string, companyId: string) => {
    console.log('[IntimationTab] fetchClaimDetails called', { id, companyId });
    try {
      const response = await apiService.Get_Basic_Details({
        insuranceClaimId: id,
        companyRegGenId: companyId,
      });

      if (response && response.data) {
        console.log('[IntimationTab] Claim details fetched:', response.data);
        
        // Map API response to form data structure
        const mappedData = {
          referenceNo: response.data.referenceNo || '',
          surveyType: response.data.surveyType || '',
          dateOfIntimation: response.data.dateOfIntimation || '',
          dateOfloss: response.data.dateOfloss || '',
          timeOfloss: response.data.timeOfloss || '',
          addharNo: response.data.addharNo?.toString() || '',
          gstNo: response.data.gstNo || '',
          panNo: response.data.panNo || '',
          address: response.data.address || '',
          department: response.data.department || '',
          insurerAbbreviation: response.data.insurerAbbreviation || '',
          insurerName: response.data.insurerName || '',
          insuredName: response.data.insuredName || '',
          insuredEmail: response.data.insuredEmail || '',
          insuredMobile: response.data.insuredMobile?.toString() || '',
          bankName: response.data.bankName || '',
          branch: response.data.branch || '',
          branchId: response.data.branchId?.toString() || '',
          ifscCode: response.data.ifscCode || '',
          underwritingOfficeName: response.data.underwritingOfficeName || '',
          underwritingOfficeCode: response.data.underwritingOfficeCode || '',
          underwritingOfficeAddress: response.data.underwritingOfficeAddress || '',
          estimateAmount: response.data.estimateAmount?.toString() || '',
          provisionAmount: response.data.provisionAmount?.toString() || '',
          surveyor: response.data.surveyor || '',
          surveyLocationAddress: response.data.surveyLocationAddress || '',
          deputingOfficeName: response.data.deputingOfficeName || '',
          deputingOfficeCode: response.data.deputingOfficeCode || '',
          deputingOfficeAddress: response.data.deputingOfficeAddress || '',
          policyStartDate: response.data.policyStartDate || '',
          policyEndDate: response.data.policyEndDate || '',
          insuredAddress: response.data.insuredAddress || '',
          surveyLocationEmail: response.data.surveyLocationEmail || '',
          surveyLocationName: response.data.surveyLocationName || '',
          surveyLocationMobile: response.data.surveyLocationMobile?.toString() || '',
          accountNo: response.data.accountNo?.toString() || '',
          officer: response.data.officer || '',
          surveyorEmail: response.data.surveyorEmail || '',
          selfSurvey: response.data.selfSurvey || false,
          assistantEmail: response.data.assistantEmail || '',
          surveyorRegId: response.data.surveyorRegId?.toString() || '',
          officerRegId: response.data.officerRegId?.toString() || '',
          asset: response.data.asset || '',
          claimNo: response.data.claimNo || '',
          policyNo: response.data.policyNo || '',
          insuranceClaimId: response.data.insuranceClaimId?.toString() || '',
          companyGenId: response.data.companyGenId || '',
        };
        
        console.log('[IntimationTab] Mapped data for form:', mappedData);
        
        setClaimDetails(mappedData as ClaimDetails);
        reset(mappedData);

        // Fetch offices if insurer exists
        if (response.data.insurerAbbreviation) {
          fetchOfficeCodeData(response.data.insurerAbbreviation);
          fetchUnderwritingOfficeCodeData(response.data.insurerAbbreviation);
        }
        
        // Fetch branch users if branchId exists
        if (response.data.branchId && companyId) {
          console.log('[IntimationTab] Fetching surveyors and assistants for branchId:', response.data.branchId);
          const surveyors = await getUserList(response.data.branchId.toString(), companyId, 'Surveyor');
          setSurveyorList(surveyors);
          
          const assistants = await getUserList(response.data.branchId.toString(), companyId, 'back-office');
          setAssistantList(assistants);
        }
      }
    } catch (error) {
      console.error('[IntimationTab] Failed to fetch claim details:', error);
      toast.error('Failed to load claim details');
    } finally {
      setIsLoading(false);
    }
  };

  const getBranchList = async (companyId: string) => {
    console.log('[IntimationTab] getBranchList called', { companyId });
    try {
      const response = await apiService.Get_Branch_Details({
        companyGenId: companyId,
        branchName: '',
      });

      if (response.httpStatus === 'OK') {
        console.log('[IntimationTab] Branches fetched:', response.data);
        setBranchIdList(response.data);
      }
    } catch (error) {
      console.error('[IntimationTab] Failed to fetch branches:', error);
      toast.error('Failed to load branches');
    }
  };

  const getUserList = async (branchGenId: string, companyId: string, professionalType: string): Promise<User[]> => {
    console.log('[IntimationTab] getUserList called', { branchGenId, companyId, professionalType });
    try {
      const response = await apiService.Get_Add_User_List({
        branchId: branchGenId,
        companyGenId: companyId,
        professionalType,
      });

      if (response.httpStatus === 'OK') {
        console.log('[IntimationTab] Users fetched:', response.data);
        return response.data;
      }
      return [];
    } catch (error) {
      console.error('[IntimationTab] Failed to fetch users:', error);
      return [];
    }
  };

  const fetchInsurerAbbreviationData = async (abbreviation: string) => {
    console.log('[IntimationTab] fetchInsurerAbbreviationData called', { abbreviation });
    try {
      const response = await apiService.Basic_Abbreviation({ abbreviation });

      if (response.httpStatus === 'OK' && response.data?.length > 0) {
        console.log('[IntimationTab] Insurers fetched:', response.data);
        const filtered = response.data.filter((item: Insurer) =>
          item.abbreviation.toLowerCase().includes(abbreviation.toLowerCase())
        );
        setFilteredInsurers(filtered);
        setShowInsurerDropdown(true);
      } else {
        setFilteredInsurers([]);
        setShowInsurerDropdown(false);
      }
    } catch (error) {
      console.error('[IntimationTab] Failed to fetch insurers:', error);
      setFilteredInsurers([]);
      setShowInsurerDropdown(false);
    }
  };

  const fetchOfficeCodeData = async (searchValue: string) => {
    console.log('[IntimationTab] fetchOfficeCodeData called', { searchValue });
    setIsLoadingOffices(true);
    try {
      const response = await apiService.Basic_Office_Code({ officeCode: searchValue });

      if (response.httpStatus === 'OK' && response.data?.length > 0) {
        console.log('[IntimationTab] Offices fetched:', response.data);
        setAllOffices(response.data);
        setFilteredOffices(response.data);
      } else {
        setAllOffices([]);
        setFilteredOffices([]);
      }
    } catch (error) {
      console.error('[IntimationTab] Failed to fetch offices:', error);
      setAllOffices([]);
      setFilteredOffices([]);
    } finally {
      setIsLoadingOffices(false);
    }
  };

  const fetchUnderwritingOfficeCodeData = async (searchValue: string) => {
    console.log('[IntimationTab] fetchUnderwritingOfficeCodeData called', { searchValue });
    setIsLoadingUnderwritingOffices(true);
    try {
      const response = await apiService.Basic_Underwritting_Office_Code({ officeCode: searchValue });

      if (response.httpStatus === 'OK' && response.data?.length > 0) {
        console.log('[IntimationTab] Underwriting offices fetched:', response.data);
        setAllUnderwritingOffices(response.data);
        setFilteredUnderwritingOffices(response.data);
      } else {
        setAllUnderwritingOffices([]);
        setFilteredUnderwritingOffices([]);
      }
    } catch (error) {
      console.error('[IntimationTab] Failed to fetch underwriting offices:', error);
      setAllUnderwritingOffices([]);
      setFilteredUnderwritingOffices([]);
    } finally {
      setIsLoadingUnderwritingOffices(false);
    }
  };

  const fetchWorkshopData = async (searchText: string) => {
    console.log('[IntimationTab] fetchWorkshopData called', { searchText });
    try {
      const response = await apiService.Workshop_Details({ workShopName: searchText });

      if (response.httpStatus === 'OK' && response.data) {
        console.log('[IntimationTab] Workshops fetched:', response.data);
        const filtered = response.data.filter((item: Workshop) =>
          item.workshop_name.toLowerCase().includes(searchText.toLowerCase())
        );
        setFilteredWorkshops(filtered);
      } else {
        setFilteredWorkshops([]);
      }
    } catch (error) {
      console.error('[IntimationTab] Failed to fetch workshops:', error);
      setFilteredWorkshops([]);
    }
  };

  const saveClaimDetails = async (data: ClaimDetails) => {
    console.log('[IntimationTab] saveClaimDetails called', { data });
    try {
      const updateRequest = {
        ...data,
        companyRegGenId: companyGenIdFromRedux,
        referenceNo: claimDetails?.referenceNo,
      };

      const response = await apiService.Update_Basic_Details(updateRequest);
      console.log('[IntimationTab] Update response:', response);

      setClaimDetails({ ...claimDetails, ...data } as ClaimDetails);
      toast.success('Details updated successfully');
    } catch (error) {
      console.error('[IntimationTab] Failed to update:', error);
      toast.error('Failed to update details');
    }
  };

  const handleToggleEdit = async () => {
    console.log('[IntimationTab] handleToggleEdit called', { isEditMode });
    if (isEditMode) {
      // Save when exiting edit mode
      handleSubmit(onSubmit)();
    }
    setIsEditMode(!isEditMode);
  };

  const onSubmit = async (data: ClaimDetails) => {
    console.log('[IntimationTab] onSubmit called', { data });
    await saveClaimDetails(data);
  };

  const handleBranchChange = async (branchGenId: string) => {
    console.log('[IntimationTab] handleBranchChange called', { branchGenId });
    const selectedBranch = branchIdList.find(b => b.branchGenId === branchGenId);

    if (selectedBranch) {
      setValue('branch', selectedBranch.branchName);
      setValue('branchId', selectedBranch.branchGenId);
      setValue('surveyorEmail', '');

      // Fetch surveyors and assistants
      const surveyors = await getUserList(selectedBranch.branchGenId, companyGenIdFromRedux, 'Surveyor');
      setSurveyorList(surveyors);

      const assistants = await getUserList(selectedBranch.branchGenId, companyGenIdFromRedux, 'back-office');
      setAssistantList(assistants);
    }
  };

  const handleSurveyorChange = (regId: string) => {
    console.log('[IntimationTab] handleSurveyorChange called', { regId });
    const selectedSurveyor = surveyorList.find(s => s.regId === regId);

    if (selectedSurveyor) {
      setValue('surveyor', selectedSurveyor.fullName);
      setValue('surveyorEmail', selectedSurveyor.emailId);
      setValue('surveyorRegId', regId);
    }
  };

  const handleAssistantChange = (regId: string) => {
    console.log('[IntimationTab] handleAssistantChange called', { regId });
    const selectedAssistant = assistantList.find(a => a.regId === regId);

    if (selectedAssistant) {
      setValue('officer', selectedAssistant.fullName);
      setValue('assistantEmail', selectedAssistant.emailId);
      setValue('officerRegId', regId);
    }
  };

  const handleAbbreviationInput = (value: string) => {
    console.log('[IntimationTab] handleAbbreviationInput called', { value });
    setValue('insurerAbbreviation', value);

    if (value) {
      fetchInsurerAbbreviationData(value);
    } else {
      setFilteredInsurers([]);
      setShowInsurerDropdown(false);
      setAllOffices([]);
      setFilteredOffices([]);
      setAllUnderwritingOffices([]);
      setFilteredUnderwritingOffices([]);

      setValue('insurerName', '');
      setValue('deputingOfficeCode', '');
      setValue('deputingOfficeName', '');
      setValue('deputingOfficeAddress', '');
      setValue('underwritingOfficeCode', '');
      setValue('underwritingOfficeName', '');
      setValue('underwritingOfficeAddress', '');
    }
  };

  const handleAbbreviationSelected = (abbreviation: string) => {
    console.log('[IntimationTab] handleAbbreviationSelected called', { abbreviation });
    const selectedInsurer = filteredInsurers.find(i => i.abbreviation === abbreviation);

    if (selectedInsurer) {
      setValue('insurerAbbreviation', abbreviation);
      setValue('insurerName', selectedInsurer.insurer);
      setShowInsurerDropdown(false);

      fetchOfficeCodeData(abbreviation);
      fetchUnderwritingOfficeCodeData(abbreviation);
    }
  };

  const handleOfficeCodeSelected = (officeCode: string) => {
    console.log('[IntimationTab] handleOfficeCodeSelected called', { officeCode });
    const selectedOffice = allOffices.find(o => o.office_code === officeCode);

    if (selectedOffice) {
      setValue('deputingOfficeCode', officeCode);
      setValue('deputingOfficeName', selectedOffice.office_name);
      setValue('deputingOfficeAddress', selectedOffice.address);
      setOfficeSearchText('');
    }
  };

  const handleUnderwritingOfficeCodeSelected = (officeCode: string) => {
    console.log('[IntimationTab] handleUnderwritingOfficeCodeSelected called', { officeCode });
    const selectedOffice = allUnderwritingOffices.find(o => o.office_code === officeCode);

    if (selectedOffice) {
      setValue('underwritingOfficeCode', officeCode);
      setValue('underwritingOfficeName', selectedOffice.office_name);
      setValue('underwritingOfficeAddress', selectedOffice.address);
      setUnderwritingOfficeSearchText('');
    }
  };

  const handleLocationNameFocus = () => {
    console.log('[IntimationTab] handleLocationNameFocus called');
    if (!hasFetchedWorkshops) {
      fetchWorkshopData('');
      setHasFetchedWorkshops(true);
    }
  };

  const handleLocationNameInput = (value: string) => {
    console.log('[IntimationTab] handleLocationNameInput called', { value });
    setValue('surveyLocationName', value);

    if (value) {
      fetchWorkshopData(value);
    } else {
      fetchWorkshopData('');
    }
  };

  const handleLocationNameSelected = (workshopName: string) => {
    console.log('[IntimationTab] handleLocationNameSelected called', { workshopName });
    const selectedWorkshop = filteredWorkshops.find(w => w.workshop_name === workshopName);

    if (selectedWorkshop) {
      const formattedAddress = `${selectedWorkshop.address}, District: ${selectedWorkshop.city}, State: ${selectedWorkshop.state}, ${selectedWorkshop.pincode}`;
      setValue('surveyLocationName', selectedWorkshop.workshop_name);
      setValue('surveyLocationAddress', formattedAddress);
      setValue('surveyLocationMobile', selectedWorkshop.phnNo || '');
      setValue('surveyLocationEmail', selectedWorkshop.email || '');
    }
  };

  const handleLinkSurveyor = () => {
    console.log('[IntimationTab] handleLinkSurveyor called');
    if (claimDetails) {
      const link = `${window.location.origin}/survey?vehicleNumber=${claimDetails.asset}&companyGenId=${claimDetails.companyGenId}&referenceNo=${claimDetails.referenceNo}&insuranceGenId=${claimDetails.insuranceClaimId}`;
      setGeneratedSurveyLink(link);
      setShowLinkPopup(true);
    }
  };

  const handleCopyLink = () => {
    console.log('[IntimationTab] handleCopyLink called');
    navigator.clipboard.writeText(generatedSurveyLink)
      .then(() => {
        toast.success('Link copied to clipboard!');
      })
      .catch(err => {
        console.error('Failed to copy:', err);
        toast.error('Failed to copy link');
      });
  };

  const handleOpenLink = () => {
    console.log('[IntimationTab] handleOpenLink called');
    window.open(generatedSurveyLink, '_blank');
  };

  const inputClass = `w-full px-3 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white hover:border-blue-500 dark:hover:border-blue-400 transition-colors disabled:opacity-60 disabled:cursor-not-allowed`;

  if (isLoading) {
    return (
      <div className="w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <p className="text-gray-600 dark:text-gray-400">Loading claim details...</p>
      </div>
    );
  }

  if (!claimDetails) {
    return (
      <div className="w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-6">
        <p className="text-gray-600 dark:text-gray-400">No claim details available</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Action Buttons */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 flex gap-3 flex-wrap">
        <Button
          type="button"
          onClick={handleToggleEdit}
          className="flex items-center gap-2"
        >
          {isEditMode ? <><Save className="w-4 h-4" /> Save Changes</> : <><Edit2 className="w-4 h-4" /> Edit Details</>}
        </Button>
        <Button
          type="button"
          onClick={handleLinkSurveyor}
          variant="outline"
          className="flex items-center gap-2"
        >
          <LinkIcon className="w-4 h-4" /> Generate Survey Link
        </Button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-6 space-y-6">

        {/* Survey Details */}
        <div className="space-y-4">
          <h3 className="text-blue-600 dark:text-blue-400 border-b pb-2">Survey Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Reference No</Label>
              <input {...register('referenceNo')} disabled className={inputClass} />
            </div>
            <div className="space-y-2">
              <Label>Survey Type</Label>
              <input {...register('surveyType')} disabled={!isEditMode} className={inputClass} />
            </div>
            <div className="space-y-2">
              <Label>Department</Label>
              <input {...register('department')} disabled={!isEditMode} className={inputClass} />
            </div>
            <div className="flex items-center gap-2 pt-8">
              <input {...register('selfSurvey')} type="checkbox" disabled={!isEditMode} className="w-4 h-4" />
              <Label>Self Survey</Label>
            </div>
          </div>
        </div>

        <Separator />

        {/* Date & Policy Details */}
        <div className="space-y-4">
          <h3 className="text-blue-600 dark:text-blue-400 border-b pb-2">Date & Policy Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Date of Intimation</Label>
              <input {...register('dateOfIntimation')} type="date" disabled={!isEditMode} className={inputClass} />
            </div>
            <div className="space-y-2">
              <Label>Date of Loss</Label>
              <input {...register('dateOfloss')} type="date" disabled={!isEditMode} className={inputClass} />
            </div>
            <div className="space-y-2">
              <Label>Time of Loss</Label>
              <input {...register('timeOfloss')} type="time" disabled={!isEditMode} className={inputClass} />
            </div>
            <div className="space-y-2">
              <Label>Vehicle No / Asset</Label>
              <input {...register('asset')} disabled={!isEditMode} className={`${inputClass} uppercase`} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Policy No</Label>
              <input {...register('policyNo')} disabled={!isEditMode} className={inputClass} />
            </div>
            <div className="space-y-2">
              <Label>Claim No</Label>
              <input {...register('claimNo')} disabled={!isEditMode} className={inputClass} />
            </div>
            <div className="space-y-2">
              <Label>Policy Start Date</Label>
              <input {...register('policyStartDate')} type="date" disabled={!isEditMode} className={inputClass} />
            </div>
            <div className="space-y-2">
              <Label>Policy End Date</Label>
              <input {...register('policyEndDate')} type="date" disabled={!isEditMode} className={inputClass} />
            </div>
          </div>
        </div>

        <Separator />

        {/* Insurer Section */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-3 space-y-2">
              <Label>Insurer Abbreviation</Label>
              <input {...register('insurerAbbreviation')} disabled={!isEditMode} className={inputClass} onChange={(e) => isEditMode && handleAbbreviationInput(e.target.value)} />
              {showInsurerDropdown && isEditMode && filteredInsurers.length > 0 && (
                <div className="absolute z-10 mt-1 w-full max-w-sm bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-h-48 overflow-y-auto">
                  {filteredInsurers.map(insurer => (
                    <div key={insurer.abbreviation} className="px-4 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700" onClick={() => handleAbbreviationSelected(insurer.abbreviation)}>
                      {insurer.abbreviation} - {insurer.insurer}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="lg:col-span-8 space-y-2">
              <Label>Insurer Name</Label>
              <input {...register('insurerName')} disabled className={inputClass} />
            </div>
            <div className="lg:col-span-1">
              <Button
                type="button"
                onClick={() => setInsurerExpanded(!insurerExpanded)}
                variant="outline"
                className="w-full h-10"
              >
                {insurerExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          {insurerExpanded && (
            <div className="space-y-4 pl-4 border-l-4 border-blue-200 dark:border-blue-800">
              {/* Deputing Office */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-3 space-y-2">
                  <Label>Deputing Office Code</Label>
                  <input {...register('deputingOfficeCode')} disabled={!isEditMode} className={inputClass} onChange={(e) => isEditMode && setOfficeSearchText(e.target.value)} />
                </div>
                <div className="lg:col-span-4 space-y-2">
                  <Label>Office Name</Label>
                  <input {...register('deputingOfficeName')} disabled className={inputClass} />
                </div>
                <div className="lg:col-span-5 space-y-2">
                  <Label>Office Address</Label>
                  <input {...register('deputingOfficeAddress')} disabled className={inputClass} />
                </div>
              </div>

              {/* Underwriting Office */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-3 space-y-2">
                  <Label>Underwriting Office Code</Label>
                  <input {...register('underwritingOfficeCode')} disabled={!isEditMode} className={inputClass} onChange={(e) => isEditMode && setUnderwritingOfficeSearchText(e.target.value)} />
                </div>
                <div className="lg:col-span-4 space-y-2">
                  <Label>Office Name</Label>
                  <input {...register('underwritingOfficeName')} disabled className={inputClass} />
                </div>
                <div className="lg:col-span-5 space-y-2">
                  <Label>Office Address</Label>
                  <input {...register('underwritingOfficeAddress')} disabled className={inputClass} />
                </div>
              </div>
            </div>
          )}
        </div>

        <Separator />

        {/* Insured Section */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-4 space-y-2">
              <Label>Insured Name</Label>
              <input {...register('insuredName')} disabled={!isEditMode} className={inputClass} />
            </div>
            <div className="lg:col-span-3 space-y-2">
              <Label>Mobile No</Label>
              <input {...register('insuredMobile')} disabled={!isEditMode} className={inputClass} />
            </div>
            <div className="lg:col-span-4 space-y-2">
              <Label>Email</Label>
              <input {...register('insuredEmail')} type="email" disabled={!isEditMode} className={inputClass} />
            </div>
            <div className="lg:col-span-1">
              <Button
                type="button"
                onClick={() => setInsuredExpanded(!insuredExpanded)}
                variant="outline"
                className="w-full h-10"
              >
                {insuredExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          {insuredExpanded && (
            <div className="space-y-4 pl-4 border-l-4 border-blue-200 dark:border-blue-800">
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <Label>Address</Label>
                  <input {...register('insuredAddress')} disabled={!isEditMode} className={inputClass} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>PAN No</Label>
                  <input {...register('panNo')} disabled={!isEditMode} className={`${inputClass} uppercase`} />
                </div>
                <div className="space-y-2">
                  <Label>Aadhaar No</Label>
                  <input {...register('addharNo')} disabled={!isEditMode} className={inputClass} />
                </div>
                <div className="space-y-2">
                  <Label>GST No</Label>
                  <input {...register('gstNo')} disabled={!isEditMode} className={`${inputClass} uppercase`} />
                </div>
                <div className="space-y-2">
                  <Label>Bank Name</Label>
                  <input {...register('bankName')} disabled={!isEditMode} className={inputClass} />
                </div>
                <div className="space-y-2">
                  <Label>Account No</Label>
                  <input {...register('accountNo')} disabled={!isEditMode} className={inputClass} />
                </div>
                <div className="space-y-2">
                  <Label>IFSC Code</Label>
                  <input {...register('ifscCode')} disabled={!isEditMode} className={`${inputClass} uppercase`} />
                </div>
              </div>
            </div>
          )}
        </div>

        <Separator />

        {/* Workshop/Survey Location Section */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-3 space-y-2">
              <Label>Location Name</Label>
              <input {...register('surveyLocationName')} disabled={!isEditMode} className={inputClass} onFocus={handleLocationNameFocus} onChange={(e) => isEditMode && handleLocationNameInput(e.target.value)} />
            </div>
            <div className="lg:col-span-5 space-y-2">
              <Label>Location Address</Label>
              <input {...register('surveyLocationAddress')} disabled={!isEditMode} className={inputClass} />
            </div>
            <div className="lg:col-span-3 space-y-2">
              <Label>Location Mobile</Label>
              <input {...register('surveyLocationMobile')} disabled={!isEditMode} className={inputClass} />
            </div>
            <div className="lg:col-span-1">
              <Button
                type="button"
                onClick={() => setWorkshopExpanded(!workshopExpanded)}
                variant="outline"
                className="w-full h-10"
              >
                {workshopExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          {workshopExpanded && (
            <div className="space-y-4 pl-4 border-l-4 border-blue-200 dark:border-blue-800">
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <Label>Location Email</Label>
                  <input {...register('surveyLocationEmail')} type="email" disabled={!isEditMode} className={inputClass} />
                </div>
              </div>
            </div>
          )}
        </div>

        <Separator />

        {/* Surveyor Details */}
        <div className="space-y-4">
          <h3 className="text-blue-600 dark:text-blue-400 border-b pb-2">Surveyor Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Branch</Label>
              <select {...register('branchId')} disabled={!isEditMode} className={inputClass} onChange={(e) => isEditMode && handleBranchChange(e.target.value)}>
                <option value="">Select Branch</option>
                {branchIdList.map(branch => (
                  <option key={branch.branchGenId} value={branch.branchGenId}>{branch.branchName}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Surveyor</Label>
              <select {...register('surveyorRegId')} disabled={!isEditMode} className={inputClass} onChange={(e) => isEditMode && handleSurveyorChange(e.target.value)}>
                <option value="">Select Surveyor</option>
                {surveyorList.map(surveyor => (
                  <option key={surveyor.regId} value={surveyor.regId}>{surveyor.fullName}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Surveyor Email</Label>
              <input {...register('surveyorEmail')} type="email" disabled className={inputClass} />
            </div>
            <div className="space-y-2">
              <Label>Assistant</Label>
              <select {...register('officerRegId')} disabled={!isEditMode} className={inputClass} onChange={(e) => isEditMode && handleAssistantChange(e.target.value)}>
                <option value="">Select Assistant</option>
                {assistantList.map(assistant => (
                  <option key={assistant.regId} value={assistant.regId}>{assistant.fullName}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Assistant Email</Label>
              <input {...register('assistantEmail')} type="email" disabled className={inputClass} />
            </div>
          </div>
        </div>

        <Separator />

        {/* Amount Details */}
        <div className="space-y-4">
          <h3 className="text-blue-600 dark:text-blue-400 border-b pb-2">Amount Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Estimate Amount</Label>
              <input {...register('estimateAmount')} type="number" disabled={!isEditMode} className={inputClass} />
            </div>
            <div className="space-y-2">
              <Label>Provision Amount</Label>
              <input {...register('provisionAmount')} type="number" disabled={!isEditMode} className={inputClass} />
            </div>
          </div>
        </div>
      </form>

      {/* Survey Link Modal */}
      {showLinkPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-2xl w-full mx-4">
            <h3 className="text-xl mb-4 text-gray-900 dark:text-white">Survey Link Generated</h3>
            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg mb-4">
              <p className="text-sm text-gray-700 dark:text-gray-300 break-all">{generatedSurveyLink}</p>
            </div>
            <div className="flex gap-3 justify-end">
              <Button type="button" variant="outline" onClick={() => setShowLinkPopup(false)}>
                Close
              </Button>
              <Button type="button" onClick={handleCopyLink} className="flex items-center gap-2">
                <Copy className="w-4 h-4" /> Copy Link
              </Button>
              <Button type="button" onClick={handleOpenLink} className="flex items-center gap-2">
                <ExternalLink className="w-4 h-4" /> Open Link
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}