// CreateNewCasePage.tsx - New Survey Case / Intimation Details
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form@7.55.0";
import { toast } from "sonner@2.0.3";
import { ArrowLeft, FileText } from "lucide-react";
import { Button } from "../components/ui/button";
import { apiService } from "../services/api-service";

interface FormData {
  // Survey Details
  surveyType: string;
  selfSurvey: boolean;
  
  // Date & Department
  dateOfIntimation: string;
  dateOfloss: string;
  timeOfloss: string;
  department: string;
  
  // Insurer Details
  insurerAbbreviation: string;
  insurerName: string;
  address: string;
  
  // Office Details
  deputingOfficeCode: string;
  deputingOfficeName: string;
  deputingOfficeAddress: string;
  underwritingOfficeCode: string;
  underwritingOfficeName: string;
  underwritingOfficeAddress: string;
  
  // Claim & Policy
  asset: string;
  claimNo: string;
  policyNo: string;
  policyStartDate: string;
  policyEndDate: string;
  
  // Insured Details
  insuredName: string;
  insuredAddress: string;
  insuredMobile: string;
  insuredEmail: string;
  panNo: string;
  addharNo: string;
  gstNo: string;
  bankName: string;
  accountNo: string;
  ifscCode: string;
  
  // Survey Location
  surveyLocationName: string;
  surveyLocationAddress: string;
  surveyLocationMobile: string;
  surveyLocationEmail: string;
  
  // Surveyor Details
  branch: string;
  branchId: string;
  surveyor: string;
  surveyorRegId: string;
  surveyorEmail: string;
  officer: string;
  officerRegId: string;
  assistantEmail: string;
  
  // Amount Details
  estimateAmount: string;
  provisionAmount: string;
  
  // System Fields
  createdBy: string;
  companyGenId: string;
}

export function CreateNewCasePage() {
  console.log("[CreateNewCasePage] Component rendered");

  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [services, setServices] = useState<string[]>([]);

  // User & Company Data
  const userId = localStorage.getItem("userName") || "";
  const companyGenId = localStorage.getItem("companyGenId") || "";

  // Dropdown Data
  const [filteredInsurers, setFilteredInsurers] = useState<any[]>([]);
  const [showInsurerDropdown, setShowInsurerDropdown] = useState(false);
  
  const [allDeputingOffices, setAllDeputingOffices] = useState<any[]>([]);
  const [filteredDeputingOffices, setFilteredDeputingOffices] = useState<any[]>([]);
  const [deputingOfficeSearch, setDeputingOfficeSearch] = useState("");
  const [isLoadingDeputingOffices, setIsLoadingDeputingOffices] = useState(false);
  const [showDeputingDropdown, setShowDeputingDropdown] = useState(false);
  
  const [allUnderwritingOffices, setAllUnderwritingOffices] = useState<any[]>([]);
  const [filteredUnderwritingOffices, setFilteredUnderwritingOffices] = useState<any[]>([]);
  const [underwritingOfficeSearch, setUnderwritingOfficeSearch] = useState("");
  const [isLoadingUnderwritingOffices, setIsLoadingUnderwritingOffices] = useState(false);
  const [showUnderwritingDropdown, setShowUnderwritingDropdown] = useState(false);
  
  const [filteredWorkshops, setFilteredWorkshops] = useState<any[]>([]);
  const [hasFetchedWorkshops, setHasFetchedWorkshops] = useState(false);
  const [showWorkshopDropdown, setShowWorkshopDropdown] = useState(false);
  
  const [branches, setBranches] = useState<any[]>([]);
  const [surveyors, setSurveyors] = useState<any[]>([]);
  const [assistants, setAssistants] = useState<any[]>([]);

  // Validation State
  const [isWithinStart7Days, setIsWithinStart7Days] = useState(false);
  const [isWithinEnd7Days, setIsWithinEnd7Days] = useState(false);
  const [duplicateMessage, setDuplicateMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    setError,
    clearErrors,
    reset,
  } = useForm<FormData>({
    mode: "onBlur",
    defaultValues: {
      surveyType: "",
      selfSurvey: false,
      department: "MOTOR",
      createdBy: userId,
      companyGenId: companyGenId,
      address: "",
    },
  });

  const today = new Date().toISOString().split("T")[0];

  // Watch form fields
  const dateOfIntimation = watch("dateOfIntimation");
  const dateOfloss = watch("dateOfloss");
  const policyStartDate = watch("policyStartDate");
  const policyEndDate = watch("policyEndDate");
  const asset = watch("asset");
  const insurerAbbreviation = watch("insurerAbbreviation");

  // =========================
  // INITIALIZATION
  // =========================
  useEffect(() => {
    console.log("[CreateNewCasePage] Initializing component");
    
    // Set createdBy and companyGenId
    setValue("createdBy", userId);
    setValue("companyGenId", companyGenId);
    
    // Fetch services from localStorage
    const servicesData = localStorage.getItem("service");
    if (servicesData) {
      const servicesList = servicesData.split(",").map(s => s.toUpperCase());
      setServices(servicesList);
    }
    
    // Fetch branches on mount
    if (companyGenId) {
      console.log("[CreateNewCasePage] Fetching branches for company:", companyGenId);
      getBranchList(companyGenId);
    }
  }, []);

  // =========================
  // DATE VALIDATIONS
  // =========================
  
  // Validate Date of Intimation (must be after Date of Loss)
  useEffect(() => {
    console.log("[CreateNewCasePage] Validating Date of Intimation");
    
    if (dateOfIntimation && dateOfloss) {
      const intimationDate = new Date(dateOfIntimation);
      const lossDate = new Date(dateOfloss);
      
      if (intimationDate < lossDate) {
        console.log("[CreateNewCasePage] Date of Intimation before Date of Loss - ERROR");
        setError("dateOfIntimation", {
          message: "Date of Intimation must be after Date of Loss"
        });
      } else {
        console.log("[CreateNewCasePage] Date of Intimation valid");
        clearErrors("dateOfIntimation");
      }
    }
  }, [dateOfIntimation, dateOfloss]);

  // Validate Date of Loss (within policy period)
  useEffect(() => {
    console.log("[CreateNewCasePage] Validating Date of Loss against policy period");
    
    if (dateOfloss && policyStartDate && policyEndDate) {
      const lossDate = new Date(dateOfloss);
      const startDate = new Date(policyStartDate);
      const endDate = new Date(policyEndDate);
      
      if (lossDate < startDate || lossDate > endDate) {
        console.log("[CreateNewCasePage] Date of Loss outside policy period - ERROR");
        setError("dateOfloss", {
          message: "Date of loss is outside the policy period"
        });
      } else {
        console.log("[CreateNewCasePage] Date of Loss within policy period");
        // Only clear if not showing duplicate error
        if (!duplicateMessage) {
          clearErrors("dateOfloss");
        }
      }
    }
  }, [dateOfloss, policyStartDate, policyEndDate, duplicateMessage]);

  // Check 7-day flags
  useEffect(() => {
    console.log("[CreateNewCasePage] Checking 7-day flags");
    
    if (dateOfloss && policyStartDate && policyEndDate) {
      const lossDate = new Date(dateOfloss);
      const startDate = new Date(policyStartDate);
      const endDate = new Date(policyEndDate);
      
      // Start + 7 days
      const startPlus7 = new Date(startDate);
      startPlus7.setDate(startDate.getDate() + 7);
      
      // End - 7 days
      const endMinus7 = new Date(endDate);
      endMinus7.setDate(endDate.getDate() - 7);
      
      const withinStart = lossDate >= startDate && lossDate <= startPlus7;
      const withinEnd = lossDate >= endMinus7 && lossDate <= endDate;
      
      console.log("[CreateNewCasePage] Within start 7 days:", withinStart);
      console.log("[CreateNewCasePage] Within end 7 days:", withinEnd);
      
      setIsWithinStart7Days(withinStart);
      setIsWithinEnd7Days(withinEnd);
    } else {
      setIsWithinStart7Days(false);
      setIsWithinEnd7Days(false);
    }
  }, [dateOfloss, policyStartDate, policyEndDate]);

  // Auto-calculate policy end date when start date changes
  useEffect(() => {
    console.log("[CreateNewCasePage] Policy start date changed, calculating end date");
    
    if (policyStartDate) {
      const startDate = new Date(policyStartDate);
      const endDate = new Date(startDate);
      endDate.setFullYear(endDate.getFullYear() + 1);
      endDate.setDate(endDate.getDate() - 1);
      endDate.setHours(23, 59, 59, 999);
      
      const endDateString = endDate.toISOString().split("T")[0];
      console.log("[CreateNewCasePage] Calculated end date:", endDateString);
      setValue("policyEndDate", endDateString);
    }
  }, [policyStartDate]);

  // Validate policy end date (max 1 year - 1 day from start)
  useEffect(() => {
    console.log("[CreateNewCasePage] Validating policy end date");
    
    if (policyStartDate && policyEndDate) {
      const startDate = new Date(policyStartDate);
      const endDate = new Date(policyEndDate);
      const maxEndDate = new Date(startDate);
      maxEndDate.setFullYear(maxEndDate.getFullYear() + 1);
      maxEndDate.setDate(maxEndDate.getDate() - 1);
      maxEndDate.setHours(23, 59, 59, 999);
      
      if (endDate > maxEndDate) {
        console.log("[CreateNewCasePage] Policy end date exceeds max allowed - ERROR");
        setError("policyEndDate", {
          message: "Policy period cannot exceed 1 year"
        });
      } else {
        console.log("[CreateNewCasePage] Policy end date valid");
        clearErrors("policyEndDate");
      }
    }
  }, [policyStartDate, policyEndDate]);

  // =========================
  // DUPLICATE CHECK
  // =========================
  
  // Check duplicate vehicle + DOL
  useEffect(() => {
    console.log("[CreateNewCasePage] Checking for duplicate vehicle/DOL");
    
    if (asset && dateOfloss) {
      // Check if vehicle number is at least 8 chars (RAW, before cleaning)
      if (asset.length >= 8) {
        console.log("[CreateNewCasePage] Vehicle/DOL check triggered");
        checkDuplicateVehicleAndDOL(asset, dateOfloss);
      } else {
        console.log("[CreateNewCasePage] Vehicle number too short for duplicate check");
      }
    }
  }, [asset, dateOfloss]);

  const checkDuplicateVehicleAndDOL = async (vehicleNo: string, dol: string) => {
    console.log("[CreateNewCasePage] API call: checkDuplicateDOLAndVehicleNo");
    console.log("[CreateNewCasePage] Vehicle No:", vehicleNo);
    console.log("[CreateNewCasePage] Date of Loss:", dol);
    
    if (!vehicleNo || !dol || vehicleNo.length < 8) {
      console.log("[CreateNewCasePage] Skipping duplicate check - invalid inputs");
      return;
    }
    
    try {
      const date = new Date(dol);
      const formattedDol = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
      
      console.log("[CreateNewCasePage] Formatted DOL:", formattedDol);
      console.log("[CreateNewCasePage] Calling Duplicate_Check_DOL_VehicleNo API");
      
      const response = await apiService.Duplicate_Check_DOL_VehicleNo({
        vehicleNo: vehicleNo,  // Send AS-IS with dashes
        dol: formattedDol,
      });
      
      console.log("[CreateNewCasePage] Duplicate check response:", response);
      
      if (response.httpStatus === "CONFLICT") {
        console.log("[CreateNewCasePage] Duplicate found:", response.message);
        setDuplicateMessage(response.message);
        setError("asset", { message: response.message });
        setError("dateOfloss", { message: response.message });
      } else {
        console.log("[CreateNewCasePage] No duplicate found");
        setDuplicateMessage(null);
        clearErrors("asset");
        clearErrors("dateOfloss");
      }
    } catch (error) {
      console.error("[CreateNewCasePage] Duplicate check API error:", error);
    }
  };

  // =========================
  // INSURER AUTOCOMPLETE
  // =========================
  
  const handleInsurerInput = async (value: string) => {
    console.log("[CreateNewCasePage] Insurer abbreviation input:", value);
    
    if (!value) {
      console.log("[CreateNewCasePage] Clearing insurer data");
      setFilteredInsurers([]);
      setShowInsurerDropdown(false);
      setAllDeputingOffices([]);
      setFilteredDeputingOffices([]);
      setAllUnderwritingOffices([]);
      setFilteredUnderwritingOffices([]);
      setValue("insurerName", "");
      setValue("address", "");
      setValue("deputingOfficeCode", "");
      setValue("deputingOfficeName", "");
      setValue("deputingOfficeAddress", "");
      setValue("underwritingOfficeCode", "");
      setValue("underwritingOfficeName", "");
      setValue("underwritingOfficeAddress", "");
      return;
    }
    
    try {
      console.log("[CreateNewCasePage] Calling Basic_Abbreviation API");
      const response = await apiService.Basic_Abbreviation({ abbreviation: value });
      
      console.log("[CreateNewCasePage] Insurer abbreviation response:", response);
      
      if (response.httpStatus === "OK" && response.data?.length > 0) {
        const filtered = response.data.filter((item: any) =>
          item.abbreviation.toLowerCase().includes(value.toLowerCase())
        );
        console.log("[CreateNewCasePage] Filtered insurers:", filtered);
        setFilteredInsurers(filtered);
        setShowInsurerDropdown(true);
      } else {
        console.log("[CreateNewCasePage] No insurers found");
        setFilteredInsurers([]);
        setShowInsurerDropdown(false);
        toast.warning("No matching abbreviations found");
      }
    } catch (error) {
      console.error("[CreateNewCasePage] Insurer API error:", error);
      setFilteredInsurers([]);
      setShowInsurerDropdown(false);
      toast.error("Failed to fetch insurer data");
    }
  };

  const handleInsurerSelect = async (abbreviation: string) => {
    console.log("[CreateNewCasePage] Insurer selected:", abbreviation);
    
    const selected = filteredInsurers.find(i => i.abbreviation === abbreviation);
    if (!selected) return;
    
    console.log("[CreateNewCasePage] Selected insurer:", selected);
    
    // Set insurer fields
    setValue("insurerAbbreviation", abbreviation);
    setValue("insurerName", selected.insurer);
    setValue("address", `${selected.address} District:${selected.city} State:${selected.state} ${selected.pincode}`);
    setShowInsurerDropdown(false);
    
    // Clear office fields
    setValue("deputingOfficeCode", "");
    setValue("deputingOfficeName", "");
    setValue("deputingOfficeAddress", "");
    setValue("underwritingOfficeCode", "");
    setValue("underwritingOfficeName", "");
    setValue("underwritingOfficeAddress", "");
    
    // Fetch both office lists
    console.log("[CreateNewCasePage] Fetching office data for abbreviation:", abbreviation);
    await Promise.all([
      fetchDeputingOffices(abbreviation),
      fetchUnderwritingOffices(abbreviation)
    ]);
  };

  // =========================
  // OFFICE AUTOCOMPLETE
  // =========================
  
  const fetchDeputingOffices = async (abbreviation: string) => {
    console.log("[CreateNewCasePage] Fetching deputing offices");
    setIsLoadingDeputingOffices(true);
    
    try {
      console.log("[CreateNewCasePage] Calling Basic_Office_Code API");
      const response = await apiService.Basic_Office_Code({ officeCode: abbreviation });
      
      console.log("[CreateNewCasePage] Deputing offices response:", response);
      
      if (response.httpStatus === "OK" && response.data?.length > 0) {
        console.log("[CreateNewCasePage] Deputing offices loaded:", response.data.length);
        setAllDeputingOffices(response.data);
        setFilteredDeputingOffices(response.data);
        setDeputingOfficeSearch("");
      } else {
        console.log("[CreateNewCasePage] No deputing offices found");
        setAllDeputingOffices([]);
        setFilteredDeputingOffices([]);
        toast.warning("No matching office codes found");
      }
    } catch (error) {
      console.error("[CreateNewCasePage] Deputing office API error:", error);
      setAllDeputingOffices([]);
      setFilteredDeputingOffices([]);
      toast.error("Failed to fetch office data");
    } finally {
      setIsLoadingDeputingOffices(false);
    }
  };

  const fetchUnderwritingOffices = async (abbreviation: string) => {
    console.log("[CreateNewCasePage] Fetching underwriting offices");
    setIsLoadingUnderwritingOffices(true);
    
    try {
      console.log("[CreateNewCasePage] Calling Basic_Underwritting_Office_Code API");
      const response = await apiService.Basic_Underwritting_Office_Code({ officeCode: abbreviation });
      
      console.log("[CreateNewCasePage] Underwriting offices response:", response);
      
      if (response.httpStatus === "OK" && response.data?.length > 0) {
        console.log("[CreateNewCasePage] Underwriting offices loaded:", response.data.length);
        setAllUnderwritingOffices(response.data);
        setFilteredUnderwritingOffices(response.data);
        setUnderwritingOfficeSearch("");
      } else {
        console.log("[CreateNewCasePage] No underwriting offices found");
        setAllUnderwritingOffices([]);
        setFilteredUnderwritingOffices([]);
        toast.warning("No matching underwriting office codes found");
      }
    } catch (error) {
      console.error("[CreateNewCasePage] Underwriting office API error:", error);
      setAllUnderwritingOffices([]);
      setFilteredUnderwritingOffices([]);
      toast.error("Failed to fetch underwriting office data");
    } finally {
      setIsLoadingUnderwritingOffices(false);
    }
  };

  const handleDeputingOfficeClick = () => {
    console.log("[CreateNewCasePage] Deputing office field clicked");
    
    // Fetch offices if not already loaded
    if (insurerAbbreviation && allDeputingOffices.length === 0) {
      console.log("[CreateNewCasePage] Fetching deputing offices on click");
      fetchDeputingOffices(insurerAbbreviation);
    }
    
    setShowDeputingDropdown(true);
  };

  const handleUnderwritingOfficeClick = () => {
    console.log("[CreateNewCasePage] Underwriting office field clicked");
    
    // Fetch offices if not already loaded
    if (insurerAbbreviation && allUnderwritingOffices.length === 0) {
      console.log("[CreateNewCasePage] Fetching underwriting offices on click");
      fetchUnderwritingOffices(insurerAbbreviation);
    }
    
    setShowUnderwritingDropdown(true);
  };

  const handleDeputingOfficeSearch = (searchTerm: string) => {
    console.log("[CreateNewCasePage] Deputing office search:", searchTerm);
    setDeputingOfficeSearch(searchTerm);
    
    const filtered = allDeputingOffices.filter((office: any) =>
      office.office_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      office.office_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    console.log("[CreateNewCasePage] Filtered deputing offices:", filtered.length);
    setFilteredDeputingOffices(filtered);
  };

  const handleUnderwritingOfficeSearch = (searchTerm: string) => {
    console.log("[CreateNewCasePage] Underwriting office search:", searchTerm);
    setUnderwritingOfficeSearch(searchTerm);
    
    const filtered = allUnderwritingOffices.filter((office: any) =>
      office.office_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      office.office_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    console.log("[CreateNewCasePage] Filtered underwriting offices:", filtered.length);
    setFilteredUnderwritingOffices(filtered);
  };

  const handleDeputingOfficeSelect = (officeCode: string) => {
    console.log("[CreateNewCasePage] Deputing office selected:", officeCode);
    
    const selected = allDeputingOffices.find(o => o.office_code === officeCode);
    if (selected) {
      console.log("[CreateNewCasePage] Selected deputing office:", selected);
      setValue("deputingOfficeCode", officeCode);
      setValue("deputingOfficeName", selected.office_name);
      setValue("deputingOfficeAddress", selected.address);
      setDeputingOfficeSearch("");
      setShowDeputingDropdown(false);
    }
  };

  const handleUnderwritingOfficeSelect = (officeCode: string) => {
    console.log("[CreateNewCasePage] Underwriting office selected:", officeCode);
    
    const selected = allUnderwritingOffices.find(o => o.office_code === officeCode);
    if (selected) {
      console.log("[CreateNewCasePage] Selected underwriting office:", selected);
      setValue("underwritingOfficeCode", officeCode);
      setValue("underwritingOfficeName", selected.office_name);
      setValue("underwritingOfficeAddress", selected.address);
      setUnderwritingOfficeSearch("");
      setShowUnderwritingDropdown(false);
    }
  };

  // =========================
  // WORKSHOP AUTOCOMPLETE
  // =========================
  
  const handleWorkshopFocus = async () => {
    console.log("[CreateNewCasePage] Workshop field focused");
    
    if (!hasFetchedWorkshops) {
      console.log("[CreateNewCasePage] Fetching all workshops on first focus");
      await fetchWorkshops("");
      setHasFetchedWorkshops(true);
    }
    
    setShowWorkshopDropdown(true);
  };

  const handleWorkshopInput = async (value: string) => {
    console.log("[CreateNewCasePage] Workshop input:", value);
    await fetchWorkshops(value);
    setShowWorkshopDropdown(true);
  };

  const fetchWorkshops = async (searchText: string) => {
    console.log("[CreateNewCasePage] Fetching workshops with search:", searchText);
    
    try {
      console.log("[CreateNewCasePage] Calling Workshop_Details API");
      const response = await apiService.Workshop_Details({ workShopName: searchText });
      
      console.log("[CreateNewCasePage] Workshop response:", response);
      
      if (response.httpStatus === "OK" && response.data) {
        const filtered = response.data.filter((item: any) =>
          item.workshop_name.toLowerCase().includes(searchText.toLowerCase())
        );
        console.log("[CreateNewCasePage] Filtered workshops:", filtered.length);
        setFilteredWorkshops(filtered);
      } else {
        console.log("[CreateNewCasePage] No workshops found");
        setFilteredWorkshops([]);
      }
    } catch (error) {
      console.error("[CreateNewCasePage] Workshop API error:", error);
      setFilteredWorkshops([]);
      toast.error("Failed to fetch workshop data");
    }
  };

  const handleWorkshopSelect = (workshopName: string) => {
    console.log("[CreateNewCasePage] Workshop selected:", workshopName);
    
    const selected = filteredWorkshops.find(w => w.workshop_name === workshopName);
    if (selected) {
      console.log("[CreateNewCasePage] Selected workshop:", selected);
      setValue("surveyLocationName", selected.workshop_name);
      setValue("surveyLocationAddress", `${selected.address}, District: ${selected.city}, State: ${selected.state}, ${selected.pincode}`);
      setValue("surveyLocationMobile", selected.phnNo || "");
      setValue("surveyLocationEmail", selected.email || "");
      setShowWorkshopDropdown(false);
    }
  };

  // =========================
  // BRANCH & USER MANAGEMENT
  // =========================
  
  const getBranchList = async (companyGenId: string) => {
    console.log("[CreateNewCasePage] Fetching branch list for company:", companyGenId);
    
    try {
      console.log("[CreateNewCasePage] Calling Get_Branch_Details API");
      const response = await apiService.Get_Branch_Details({ 
        companyGenId: companyGenId, 
        branchName: '' 
      });
      
      console.log("[CreateNewCasePage] Branch list response:", response);
      
      if (response.httpStatus === "OK" && response.data) {
        const branches = response.data.map((item: any) => ({
          branchGenId: item.branchGenId,
          branchName: item.branchName
        }));
        console.log("[CreateNewCasePage] Branches loaded:", branches.length);
        setBranches(branches);
      } else if (response.httpStatus === "NO_CONTENT") {
        console.log("[CreateNewCasePage] No branches found");
        setBranches([]);
        toast.warning("No Branch Register for this company");
      }
    } catch (error) {
      console.error("[CreateNewCasePage] Branch API error:", error);
      setBranches([]);
      toast.error("Issue in branch API");
    }
  };

  const handleBranchChange = async (branchGenId: string) => {
    console.log("[CreateNewCasePage] Branch changed:", branchGenId);
    
    const selected = branches.find(b => b.branchGenId === parseInt(branchGenId));
    if (!selected) {
      console.log("[CreateNewCasePage] No branch selected");
      setValue("branch", "");
      return;
    }
    
    console.log("[CreateNewCasePage] Selected branch:", selected);
    setValue("branch", selected.branchName);
    setValue("branchId", selected.branchGenId.toString());
    
    // Clear surveyor and assistant fields
    setValue("surveyor", "");
    setValue("surveyorEmail", "");
    setValue("surveyorRegId", "");
    setValue("officer", "");
    setValue("assistantEmail", "");
    setValue("officerRegId", "");
    
    // Fetch surveyors and assistants in parallel
    console.log("[CreateNewCasePage] Fetching users for branch:", branchGenId);
    try {
      const [surveyorList, assistantList] = await Promise.all([
        getUserList(branchGenId, companyGenId, "Surveyor"),
        getUserList(branchGenId, companyGenId, "back-office")
      ]);
      
      console.log("[CreateNewCasePage] Surveyors loaded:", surveyorList.length);
      console.log("[CreateNewCasePage] Assistants loaded:", assistantList.length);
      setSurveyors(surveyorList);
      setAssistants(assistantList);
    } catch (error) {
      console.error("[CreateNewCasePage] User list API error:", error);
      setSurveyors([]);
      setAssistants([]);
      toast.error("Failed to load users");
    }
  };

  const getUserList = async (branchGenId: string, companyGenId: string, professionalType: string) => {
    console.log("[CreateNewCasePage] Fetching user list");
    console.log("[CreateNewCasePage] Branch:", branchGenId);
    console.log("[CreateNewCasePage] Company:", companyGenId);
    console.log("[CreateNewCasePage] Type:", professionalType);
    
    try {
      console.log("[CreateNewCasePage] Calling Get_Add_User_List API");
      const response = await apiService.Get_Add_User_List({ 
        branchId: branchGenId, 
        companyGenId: companyGenId, 
        professionalType: professionalType 
      });
      
      console.log("[CreateNewCasePage] User list response:", response);
      
      if (response.httpStatus === "OK" && response.data) {
        const users = response.data.map((item: any) => ({
          regId: item.regId,
          fullName: item.fullName,
          professionalType: item.professionalType,
          emailId: item.emailId
        }));
        console.log("[CreateNewCasePage] Users loaded:", users.length);
        return users;
      }
      
      console.log("[CreateNewCasePage] No users found");
      return [];
    } catch (error) {
      console.error("[CreateNewCasePage] User list API error:", error);
      return [];
    }
  };

  const handleSurveyorChange = (regId: string) => {
    console.log("[CreateNewCasePage] Surveyor changed:", regId);
    
    const selected = surveyors.find(s => s.regId === parseInt(regId));
    if (selected) {
      console.log("[CreateNewCasePage] Selected surveyor:", selected);
      setValue("surveyor", selected.fullName);
      setValue("surveyorEmail", selected.emailId);
      setValue("surveyorRegId", selected.regId.toString());
    }
  };

  const handleAssistantChange = (regId: string) => {
    console.log("[CreateNewCasePage] Assistant changed:", regId);
    
    const selected = assistants.find(a => a.regId === parseInt(regId));
    if (selected) {
      console.log("[CreateNewCasePage] Selected assistant:", selected);
      setValue("officer", selected.fullName);
      setValue("officerRegId", selected.regId.toString());
      setValue("assistantEmail", selected.emailId);
    }
  };

  // =========================
  // CLAIM NUMBER VALIDATION
  // =========================
  
  const handleClaimNoBlur = async () => {
    console.log("[CreateNewCasePage] Claim number blur, checking duplicates");
    
    const claimNo = watch("claimNo");
    if (!claimNo) {
      console.log("[CreateNewCasePage] Claim number empty, skipping check");
      return;
    }
    
    try {
      console.log("[CreateNewCasePage] Calling checkDuplicateBasicDetails API");
      const response = await apiService.checkDuplicateBasicDetails({ claimNo: claimNo });
      
      console.log("[CreateNewCasePage] Claim number check response:", response);
      
      if (response.httpStatus === "CONFLICT") {
        console.log("[CreateNewCasePage] Duplicate claim number found");
        setError("claimNo", { message: response.message });
      } else {
        console.log("[CreateNewCasePage] Claim number is unique");
        clearErrors("claimNo");
      }
    } catch (error) {
      console.error("[CreateNewCasePage] Claim number check API error:", error);
      // On error, don't block - just log
    }
  };

  // =========================
  // FORM SUBMISSION
  // =========================
  
  const onSubmit = async (data: FormData) => {
    console.log("[CreateNewCasePage] Form submitted");
    console.log("[CreateNewCasePage] Form data:", data);
    
    if (!data.surveyType || !data.dateOfIntimation || !data.dateOfloss || !data.timeOfloss || 
        !data.insurerAbbreviation || !data.insurerName || !data.surveyLocationName || 
        !data.branch || !data.surveyor || !data.surveyorEmail || !data.assistantEmail) {
      console.log("[CreateNewCasePage] Form validation failed - missing required fields");
      toast.warning("Please fill all required fields correctly");
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      console.log("[CreateNewCasePage] Calling Basic_save_Details API");
      const response = await apiService.Basic_save_Details(data);
      
      console.log("[CreateNewCasePage] Save response:", response);
      
      if (response.httpStatus === "OK") {
        console.log("[CreateNewCasePage] Data saved successfully");
        toast.success("Data saved successfully");
        
        // Redirect to dashboard after 1.5 seconds
        setTimeout(() => {
          console.log("[CreateNewCasePage] Redirecting to dashboard");
          navigate("/dashboard");
        }, 1500);
      } else {
        console.log("[CreateNewCasePage] Save failed");
        toast.error("Failed to save data. Please try again");
      }
    } catch (error: any) {
      console.error("[CreateNewCasePage] Save API error:", error);
      toast.error(error.message || "Something went wrong with the API call");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    console.log("[CreateNewCasePage] Resetting form");
    
    reset();
    setFilteredInsurers([]);
    setShowInsurerDropdown(false);
    setAllDeputingOffices([]);
    setFilteredDeputingOffices([]);
    setAllUnderwritingOffices([]);
    setFilteredUnderwritingOffices([]);
    setFilteredWorkshops([]);
    setHasFetchedWorkshops(false);
    setSurveyors([]);
    setAssistants([]);
    setIsWithinStart7Days(false);
    setIsWithinEnd7Days(false);
    setDuplicateMessage(null);
    
    toast.info("Form reset");
  };

  // =========================
  // HELPER FUNCTIONS
  // =========================
  
  const toUpperCase = (e: React.ChangeEvent<HTMLInputElement>, fieldName: keyof FormData) => {
    const value = e.target.value.toUpperCase();
    setValue(fieldName, value);
  };

  // Styles
  const inputClass =
    "w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500";
  const readonlyInputClass =
    "w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 cursor-not-allowed";
  const labelClass = "block mb-2 text-gray-700 dark:text-gray-300";

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-6 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h1 className="dark:text-white">Intimation Details</h1>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Survey Details */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="mb-6 text-blue-600 dark:text-blue-400">
              Survey Details
            </h3>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>
                  Type of Survey <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      {...register("surveyType", { required: true })}
                      type="radio"
                      value="final"
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-gray-700 dark:text-gray-300">Final</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      {...register("surveyType", { required: true })}
                      type="radio"
                      value="spot"
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-gray-700 dark:text-gray-300">Spot</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      {...register("surveyType", { required: true })}
                      type="radio"
                      value="other"
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-gray-700 dark:text-gray-300">Other</span>
                  </label>
                </div>
                {errors.surveyType && (
                  <p className="mt-1 text-red-500">Please select survey type</p>
                )}
              </div>
            </div>
          </div>

          {/* Date of Intimation */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="mb-6 text-blue-600 dark:text-blue-400">
              Date of Intimation
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <label className={labelClass}>
                  Date of Intimation <span className="text-red-500">*</span>
                </label>
                <input
                  {...register("dateOfIntimation", { required: true })}
                  type="date"
                  max={today}
                  className={inputClass}
                />
                {errors.dateOfIntimation && (
                  <p className="mt-1 text-red-500">{errors.dateOfIntimation.message}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Date of Loss <span className="text-red-500">*</span>
                </label>
                <input
                  {...register("dateOfloss", { required: true })}
                  type="date"
                  max={dateOfIntimation || today}
                  className={inputClass}
                />
                {errors.dateOfloss && (
                  <p className="mt-1 text-red-500">{errors.dateOfloss.message}</p>
                )}
                {(isWithinStart7Days || isWithinEnd7Days) && (
                  <p className="mt-1 text-yellow-600">
                    {isWithinStart7Days && "⚠️ Within 7 days of policy start"}
                    {isWithinEnd7Days && "⚠️ Within 7 days of policy end"}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Time of Loss <span className="text-red-500">*</span>
                </label>
                <input
                  {...register("timeOfloss", { required: true })}
                  type="time"
                  className={inputClass}
                />
                {errors.timeOfloss && (
                  <p className="mt-1 text-red-500">Time of loss is required</p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Department <span className="text-red-500">*</span>
                </label>
                <select
                  {...register("department", { required: true })}
                  className={inputClass}
                >
                  <option value="">Select Department</option>
                  {services.map((service) => (
                    <option key={service} value={service}>
                      {service}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Insurer Details */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="mb-6 text-blue-600 dark:text-blue-400">
              Insurer Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="relative">
                <label className={labelClass}>
                  Insurer Abbreviation <span className="text-red-500">*</span>
                </label>
                <input
                  {...register("insurerAbbreviation", { required: true })}
                  type="text"
                  placeholder="Enter Insurer Abbreviation"
                  className={inputClass}
                  onChange={(e) => handleInsurerInput(e.target.value)}
                  autoComplete="off"
                />
                {errors.insurerAbbreviation && (
                  <p className="mt-1 text-red-500">Insurer abbreviation is required</p>
                )}
                {showInsurerDropdown && filteredInsurers.length > 0 && (
                  <div className="absolute z-10 mt-1 w-full max-h-60 overflow-y-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                    {filteredInsurers.map((insurer) => (
                      <div
                        key={insurer.abbreviation}
                        className="px-4 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-white"
                        onClick={() => handleInsurerSelect(insurer.abbreviation)}
                      >
                        {insurer.abbreviation} - {insurer.insurer}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Insurer Name <span className="text-red-500">*</span>
                </label>
                <input
                  {...register("insurerName", { required: true })}
                  type="text"
                  placeholder="Insurer Name"
                  readOnly
                  className={inputClass}
                />
                {errors.insurerName && (
                  <p className="mt-1 text-red-500">Insurer name is required</p>
                )}
              </div>
            </div>
          </div>

          {/* Deputing Office */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="mb-6 text-blue-600 dark:text-blue-400">
              Deputing Office
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="relative">
                <label className={labelClass}>Office Code</label>
                <input
                  {...register("deputingOfficeCode")}
                  type="text"
                  placeholder="Click to select"
                  className={inputClass}
                  readOnly
                  onClick={handleDeputingOfficeClick}
                />
                {showDeputingDropdown && (
                  <div className="absolute z-10 mt-1 w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                    <div className="p-2 border-b border-gray-200 dark:border-gray-700">
                      <input
                        type="text"
                        placeholder="Search offices..."
                        value={deputingOfficeSearch}
                        onChange={(e) => handleDeputingOfficeSearch(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        autoFocus
                      />
                    </div>
                    <div className="max-h-60 overflow-y-auto">
                      {isLoadingDeputingOffices ? (
                        <div className="px-4 py-2 text-gray-500">Loading...</div>
                      ) : filteredDeputingOffices.length > 0 ? (
                        filteredDeputingOffices.map((office) => (
                          <div
                            key={office.office_code}
                            className="px-4 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-white"
                            onClick={() => handleDeputingOfficeSelect(office.office_code)}
                          >
                            {office.office_code} - {office.office_name}
                          </div>
                        ))
                      ) : (
                        <div className="px-4 py-2 text-gray-500">No offices found</div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className={labelClass}>Office Name</label>
                <input
                  {...register("deputingOfficeName")}
                  type="text"
                  placeholder="Office Name"
                  readOnly
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Office Address</label>
                <input
                  {...register("deputingOfficeAddress")}
                  type="text"
                  placeholder="Office Address"
                  readOnly
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Underwriting Office */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="mb-6 text-blue-600 dark:text-blue-400">
              Underwriting Office
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="relative">
                <label className={labelClass}>Office Code</label>
                <input
                  {...register("underwritingOfficeCode")}
                  type="text"
                  placeholder="Click to select"
                  className={inputClass}
                  readOnly
                  onClick={handleUnderwritingOfficeClick}
                />
                {showUnderwritingDropdown && (
                  <div className="absolute z-10 mt-1 w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                    <div className="p-2 border-b border-gray-200 dark:border-gray-700">
                      <input
                        type="text"
                        placeholder="Search offices..."
                        value={underwritingOfficeSearch}
                        onChange={(e) => handleUnderwritingOfficeSearch(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        autoFocus
                      />
                    </div>
                    <div className="max-h-60 overflow-y-auto">
                      {isLoadingUnderwritingOffices ? (
                        <div className="px-4 py-2 text-gray-500">Loading...</div>
                      ) : filteredUnderwritingOffices.length > 0 ? (
                        filteredUnderwritingOffices.map((office) => (
                          <div
                            key={office.office_code}
                            className="px-4 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-white"
                            onClick={() => handleUnderwritingOfficeSelect(office.office_code)}
                          >
                            {office.office_code} - {office.office_name}
                          </div>
                        ))
                      ) : (
                        <div className="px-4 py-2 text-gray-500">No offices found</div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className={labelClass}>Office Name</label>
                <input
                  {...register("underwritingOfficeName")}
                  type="text"
                  placeholder="Office Name"
                  readOnly
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Office Address</label>
                <input
                  {...register("underwritingOfficeAddress")}
                  type="text"
                  placeholder="Office Address"
                  readOnly
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Claim & Policy Details */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="mb-6 text-blue-600 dark:text-blue-400">
              Claim & Policy Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label className={labelClass}>Subject Matter</label>
                <input
                  {...register("asset")}
                  type="text"
                  placeholder="e.g., DL-07CAH-5045"
                  className={`${inputClass} uppercase`}
                  onChange={(e) => toUpperCase(e, "asset")}
                />
                {errors.asset && (
                  <p className="mt-1 text-red-500">{errors.asset.message}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>Policy Number</label>
                <input
                  {...register("policyNo")}
                  type="text"
                  placeholder="e.g., AB1234XYZ9"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Claim Number</label>
                <input
                  {...register("claimNo")}
                  type="text"
                  placeholder="e.g., CLM12345"
                  className={inputClass}
                  onBlur={handleClaimNoBlur}
                />
                {errors.claimNo && (
                  <p className="mt-1 text-red-500">{errors.claimNo.message}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>Policy Start Date</label>
                <input
                  {...register("policyStartDate")}
                  type="date"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Policy End Date</label>
                <input
                  {...register("policyEndDate")}
                  type="date"
                  className={inputClass}
                />
                {errors.policyEndDate && (
                  <p className="mt-1 text-red-500">{errors.policyEndDate.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Insured Details */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="mb-6 text-blue-600 dark:text-blue-400">
              Insured Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label className={labelClass}>Insured Name</label>
                <input
                  {...register("insuredName")}
                  type="text"
                  placeholder="Enter Insured Name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Insured Address</label>
                <input
                  {...register("insuredAddress")}
                  type="text"
                  placeholder="Enter Address"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Insured Mobile No.</label>
                <input
                  {...register("insuredMobile", {
                    pattern: {
                      value: /^[0-9]{10}$/,
                      message: "Valid 10-digit mobile required",
                    },
                  })}
                  type="tel"
                  placeholder="10-digit mobile"
                  maxLength={10}
                  className={inputClass}
                />
                {errors.insuredMobile && (
                  <p className="mt-1 text-red-500">{errors.insuredMobile.message}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>Insured Email ID</label>
                <input
                  {...register("insuredEmail", {
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address",
                    },
                  })}
                  type="email"
                  placeholder="Enter Email"
                  className={inputClass}
                />
                {errors.insuredEmail && (
                  <p className="mt-1 text-red-500">{errors.insuredEmail.message}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>PAN Number</label>
                <input
                  {...register("panNo")}
                  type="text"
                  placeholder="e.g., ABCDE1234F"
                  maxLength={10}
                  className={`${inputClass} uppercase`}
                  onChange={(e) => toUpperCase(e, "panNo")}
                />
              </div>

              <div>
                <label className={labelClass}>Aadhaar Number</label>
                <input
                  {...register("addharNo")}
                  type="text"
                  placeholder="12 digits"
                  maxLength={12}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>GST Number</label>
                <input
                  {...register("gstNo")}
                  type="text"
                  placeholder="15 characters"
                  maxLength={15}
                  className={`${inputClass} uppercase`}
                  onChange={(e) => toUpperCase(e, "gstNo")}
                />
              </div>

              <div>
                <label className={labelClass}>Bank Name</label>
                <input
                  {...register("bankName")}
                  type="text"
                  placeholder="Enter Bank Name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Account Number</label>
                <input
                  {...register("accountNo")}
                  type="text"
                  placeholder="9-18 digits"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>IFSC Code</label>
                <input
                  {...register("ifscCode")}
                  type="text"
                  placeholder="11 characters"
                  maxLength={11}
                  className={`${inputClass} uppercase`}
                  onChange={(e) => toUpperCase(e, "ifscCode")}
                />
              </div>
            </div>
          </div>

          {/* Survey Location Details */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="mb-6 text-blue-600 dark:text-blue-400">
              Survey Location Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="relative">
                <label className={labelClass}>
                  Location Name <span className="text-red-500">*</span>
                </label>
                <input
                  {...register("surveyLocationName", { required: true })}
                  type="text"
                  placeholder="Enter Location Name"
                  className={inputClass}
                  onFocus={handleWorkshopFocus}
                  onChange={(e) => handleWorkshopInput(e.target.value)}
                  autoComplete="off"
                />
                {errors.surveyLocationName && (
                  <p className="mt-1 text-red-500">Location name is required</p>
                )}
                {showWorkshopDropdown && filteredWorkshops.length > 0 && (
                  <div className="absolute z-10 mt-1 w-full max-h-60 overflow-y-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                    {filteredWorkshops.map((workshop) => (
                      <div
                        key={workshop.workshop_name}
                        className="px-4 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-white"
                        onClick={() => handleWorkshopSelect(workshop.workshop_name)}
                      >
                        {workshop.workshop_name}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className={labelClass}>Location Address</label>
                <input
                  {...register("surveyLocationAddress")}
                  type="text"
                  placeholder="Enter Address"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Location Mobile No.</label>
                <input
                  {...register("surveyLocationMobile")}
                  type="tel"
                  placeholder="10-digit mobile"
                  maxLength={10}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Location Email ID</label>
                <input
                  {...register("surveyLocationEmail", {
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address",
                    },
                  })}
                  type="email"
                  placeholder="Enter Email"
                  className={inputClass}
                />
                {errors.surveyLocationEmail && (
                  <p className="mt-1 text-red-500">{errors.surveyLocationEmail.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Surveyor Details */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="mb-6 text-blue-600 dark:text-blue-400">
              Surveyor Details
            </h3>

            <div className="mb-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  {...register("selfSurvey")}
                  type="checkbox"
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-gray-700 dark:text-gray-300">
                  Surveyor self-conducted survey
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className={labelClass}>
                  Branch <span className="text-red-500">*</span>
                </label>
                <select
                  className={inputClass}
                  value={watch("branchId") || ""}
                  onChange={(e) => handleBranchChange(e.target.value)}
                >
                  <option value="">Select Branch</option>
                  {branches.map((branch) => (
                    <option key={branch.branchGenId} value={branch.branchGenId}>
                      {branch.branchName}
                    </option>
                  ))}
                </select>
                {errors.branch && (
                  <p className="mt-1 text-red-500">Branch is required</p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Surveyor <span className="text-red-500">*</span>
                </label>
                <select
                  className={inputClass}
                  value={watch("surveyorRegId") || ""}
                  onChange={(e) => handleSurveyorChange(e.target.value)}
                >
                  <option value="">Select Surveyor</option>
                  {surveyors.map((surveyor) => (
                    <option key={surveyor.regId} value={surveyor.regId}>
                      {surveyor.fullName}
                    </option>
                  ))}
                </select>
                {errors.surveyor && (
                  <p className="mt-1 text-red-500">Surveyor is required</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 mt-6">
              <div>
                <label className={labelClass}>
                  Surveyor Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  readOnly
                  value={watch("surveyorEmail") || ""}
                  className={readonlyInputClass}
                />
                {errors.surveyorEmail && (
                  <p className="mt-1 text-red-500">Surveyor email is required</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div>
                <label className={labelClass}>
                  Assistant <span className="text-red-500">*</span>
                </label>
                <select
                  className={inputClass}
                  value={watch("officerRegId") || ""}
                  onChange={(e) => handleAssistantChange(e.target.value)}
                >
                  <option value="">Select Assistant</option>
                  {assistants.map((assistant) => (
                    <option key={assistant.regId} value={assistant.regId}>
                      {assistant.fullName}
                    </option>
                  ))}
                </select>
                {errors.officer && (
                  <p className="mt-1 text-red-500">Assistant is required</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 mt-6">
              <div>
                <label className={labelClass}>
                  Assistant Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  readOnly
                  value={watch("assistantEmail") || ""}
                  className={readonlyInputClass}
                />
                {errors.assistantEmail && (
                  <p className="mt-1 text-red-500">Assistant email is required</p>
                )}
              </div>
            </div>
          </div>

          {/* Amount Details */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="mb-6 text-blue-600 dark:text-blue-400">
              Amount Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className={labelClass}>Estimate Amount</label>
                <input
                  {...register("estimateAmount")}
                  type="number"
                  placeholder="Enter Amount"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Provision Amount</label>
                <input
                  {...register("provisionAmount")}
                  type="number"
                  placeholder="Enter Amount"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-4 justify-center bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <Button
              type="button"
              onClick={handleResetForm}
              className="px-8 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              Reset
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
