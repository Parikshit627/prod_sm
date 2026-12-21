import { useState, useEffect, useMemo, useRef } from "react";
import { useForm } from "react-hook-form";
import {
  FileText,
  Info,
  RotateCcw,
  Save,
  FileDown,
  FileUp,
  Beef,
  Copy,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../components/ui/alert-dialog";
import {
  intimationShortcuts,
  formDataShortcuts,
} from "../constants/incidentShortcuts";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  saveIncidentDetail,
  updateProgress,
  resetFormData as resetReduxFormData,
  setIntimationData as setReduxIntimationData,
  updateFormData as updateReduxFormData,
} from "../../store/slices/incidentDetailSlice";
import { incrementStatusRefreshTrigger } from "../../store/slices/miscIntimationSlice";
import type {
  FormData as ReduxFormData,
  IntimationData as ReduxIntimationData,
} from "../../store/slices/incidentDetailSlice";
import type { RootState } from "../../store/store";
import { miscSurveyWizardService } from "../services/misc-survey-wizard-service";
import type { SaveIncidentDetailsRequest } from "../services/misc-survey-wizard-service";
import { toast } from "sonner@2.0.3";
import { IncidentDetailMarineForm } from "./IncidentDetailMarineForm";
import IntelligentCopy from "../components/IntelligentCopy/IntelligentCopy";

export interface IntimationData {
  department: string;
  nonMotorType: string;
  surveyType: string;
  dateOfIntimation: string;
  dateOfLoss: string;
  placeOfLoss: string;
  assetDetail: string;
  insurerName: string;
  insuredName: string;
  mobileNo: string;
  estimatedLossAmount: string;
  provisionalAmount: string;
  reinstatementWith: string;
  reinstatementMobile: string;
  reinstatementEmail: string;
}

/**
 * Form Data Interface
 * Editable fields for additional details and livestock information
 */
export interface FormData {
  // Additional Details fields (16-32)
  financeBank: string;
  policyType: string;
  subjectMatter: string;
  endorsement: string;
  totalSumInsured: string;
  relevantSumInsured: string;
  lossRevealedDate: string;
  personAtLoss: string;
  witnessAtLoss: string;
  surveyLocation: string;
  representativeAtSurvey: string;
  firStatus: string;
  otherAuthority: string;
  purposeOfLivestock: string;
  numberOfLivestock: string;

  // Livestock/Cattle Detail fields (33-58)
  healthCertificateDate: string;
  healthCertificateNo: string;
  valueInHealthCertificate: string;
  treatmentByDoctor: string;
  doctorName: string;
  diseaseStartOn: string;
  treatmentDetails: string;
  postMortemHeldBy: string;
  postMortemDoctorName: string;
  dateTimeDeath: string;
  postMortemHeld: string;
  identificationTagNo: string;
  identificationTagIntact: string;
  breed: string;
  age: string;
  colour: string;
  horns: string;
  marks: string;
  condition: string;
  milkAtStart: string;
  milk2MonthBefore: string;
  milkAtDeath: string;
  valuationByDoctor: string;
  marketValueAtLoss: string;
  disposalMethod: string;
  causeOfLossByDoctor: string;
}

/**
 * Component Props Interface
 */
export interface IncidentDetailProps {
  /** Intimation data (read-only fields) - Optional, uses defaults if not provided */
  intimationData?: IntimationData;

  /** Initial form data (optional) */
  initialFormData?: Partial<FormData>;

  /** Reference number from URL */
  referenceNo?: string;

  /** Cattle Intimation Gen ID from URL */
  cattleIntimationGenId?: number;

  /** Callback when save button is clicked */
  onSave?: (
    data: FormData,
    isComplete: boolean,
    overallProgress: number,
  ) => void;

  /** Callback when reset button is clicked */
  onReset?: (confirmed: boolean) => void;

  /** Callback when CSV is downloaded */
  onDownloadCSV?: (csvContent: string, filename: string) => void;

  /** Callback when CSV upload is requested */
  onUploadCSV?: () => void | Promise<Partial<FormData>>;

  /** Callback when form data changes */
  onChange?: (
    data: FormData,
    progress: { overall: number; additional: number; livestock: number },
  ) => void;

  /** Enable/disable CSV export functionality */
  enableCSVExport?: boolean;

  /** Enable/disable CSV import functionality */
  enableCSVImport?: boolean;

  /** Custom CSV filename prefix */
  csvFilenamePrefix?: string;

  /** Show shortcuts column by default */
  showShortcutsDefault?: boolean;

  /** Initial sections expanded state */
  initialSectionsExpanded?: {
    intimation?: boolean;
    additional?: boolean;
    livestock?: boolean;
  };

  /** Custom confirmation messages */
  confirmationMessages?: {
    reset?: string;
    saveComplete?: string;
    saveIncomplete?: string;
  };

  /** Custom CSS classes */
  className?: string;

  /** Container max width */
  maxWidth?: string;
  readOnly?: boolean;
}

// ==================== HELPER FUNCTIONS ====================

/**
 * Validates if a date string is in DD/MM/YYYY format
 * @param dateStr - Date string to validate
 * @returns true if valid DD/MM/YYYY format, false otherwise
 */
const isValidDateFormat = (dateStr: string | undefined): boolean => {
  if (!dateStr || dateStr.trim() === "") {
    console.log(
      "[isValidDateFormat] Empty date string - considering as valid (optional field)",
    );
    return true; // Empty is valid (optional field)
  }

  console.log("[isValidDateFormat] Validating date format:", dateStr);

  // Regex for DD/MM/YYYY format
  // Allows: 01/01/2024, 1/1/2024, 31/12/2024, etc.
  const dateRegex = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;

  const match = dateStr.match(dateRegex);

  if (!match) {
    console.log("[isValidDateFormat] ❌ Date does not match DD/MM/YYYY format");
    return false;
  }

  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const year = parseInt(match[3], 10);

  console.log(
    "[isValidDateFormat] Parsed - Day:",
    day,
    "Month:",
    month,
    "Year:",
    year,
  );

  // Validate day, month, year ranges
  if (day < 1 || day > 31) {
    console.log("[isValidDateFormat] ❌ Day out of range (1-31)");
    return false;
  }

  if (month < 1 || month > 12) {
    console.log("[isValidDateFormat] ❌ Month out of range (1-12)");
    return false;
  }

  if (year < 1900 || year > 2100) {
    console.log("[isValidDateFormat] ❌ Year out of range (1900-2100)");
    return false;
  }

  console.log("[isValidDateFormat] ✓ Date format is valid");
  return true;
};

/**
 * Converts DD/MM/YYYY or DD-MM-YYYY format to ISO datetime string
 * @param dateStr - Date string in DD/MM/YYYY or DD-MM-YYYY format
 * @returns ISO datetime string (e.g., "2025-12-26T00:00:00.000Z") or empty string if invalid
 */
const convertToISODateTime = (dateStr: string | undefined): string => {
  if (!dateStr || dateStr.trim() === "") {
    console.log("[convertToISODateTime] No date provided or empty string");
    return "";
  }

  try {
    console.log("[convertToISODateTime] Input date string:", dateStr);

    // Replace slashes with dashes to handle both DD/MM/YYYY and DD-MM-YYYY
    const normalized = dateStr.replace(/\//g, "-");
    console.log("[convertToISODateTime] Normalized date string:", normalized);

    // Split the date string (DD-MM-YYYY)
    const parts = normalized.split("-");

    if (parts.length !== 3) {
      console.log(
        "[convertToISODateTime] Invalid date format - expected 3 parts, got:",
        parts.length,
      );
      return "";
    }

    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);

    console.log(
      "[convertToISODateTime] Parsed values - Day:",
      day,
      "Month:",
      month,
      "Year:",
      year,
    );

    // Validate parsed values
    if (isNaN(day) || isNaN(month) || isNaN(year)) {
      console.log(
        "[convertToISODateTime] Invalid date components - contains NaN",
      );
      return "";
    }

    if (
      day < 1 ||
      day > 31 ||
      month < 1 ||
      month > 12 ||
      year < 1900 ||
      year > 2100
    ) {
      console.log("[convertToISODateTime] Date components out of valid range");
      return "";
    }

    // Create date object (month is 0-indexed in JavaScript Date)
    const date = new Date(year, month - 1, day, 0, 0, 0, 0);

    // Check if date is valid
    if (isNaN(date.getTime())) {
      console.log("[convertToISODateTime] Invalid date object created");
      return "";
    }

    // Convert to ISO string
    const isoString = date.toISOString();
    console.log("[convertToISODateTime] Converted to ISO datetime:", isoString);

    return isoString;
  } catch (error) {
    console.error("[convertToISODateTime] Error converting date:", error);
    return "";
  }
};

/**
 * Converts date format from DD-MM-YYYY to DD/MM/YYYY
 * @param dateStr - Date string that might be in DD-MM-YYYY format
 * @returns Date string in DD/MM/YYYY format
 */
const normalizeDateFormat = (dateStr: string | undefined): string => {
  if (!dateStr || dateStr.trim() === "") {
    return "";
  }

  console.log("[normalizeDateFormat] Input date:", dateStr);

  // If already has slashes, return as-is
  if (dateStr.includes("/")) {
    console.log(
      "[normalizeDateFormat] Already in slash format, returning as-is",
    );
    return dateStr;
  }

  // If has dashes, convert to slashes
  if (dateStr.includes("-")) {
    const converted = dateStr.replace(/-/g, "/");
    console.log(
      "[normalizeDateFormat] Converted from dash to slash format:",
      converted,
    );
    return converted;
  }

  console.log("[normalizeDateFormat] No conversion needed");
  return dateStr;
};

/**
 * Maps Redux cattle intimation details to IntimationData format
 * Converts date formats and field names to match the expected interface
 */
const mapCattleIntimationToIntimationData = (
  cattleData: any,
): IntimationData | null => {
  if (!cattleData) {
    console.log(
      "[IncidentDetailNew] No cattle intimation data available in Redux",
    );
    return null;
  }

  console.log("[IncidentDetailNew] Mapping cattle intimation data from Redux");
  console.log("[IncidentDetailNew] Source data:", cattleData);

  // Helper function to convert ISO date strings to DD-MM-YYYY format
  const formatDate = (isoDate: string | undefined): string => {
    if (!isoDate) {
      console.log("[mapCattleIntimation] formatDate: No date provided");
      return "";
    }
    try {
      console.log("[mapCattleIntimation] formatDate: Input date:", isoDate);
      const date = new Date(isoDate);

      // Check if date is valid
      if (isNaN(date.getTime())) {
        console.log(
          "[mapCattleIntimation] formatDate: Invalid date, returning empty",
        );
        return "";
      }

      const day = String(date.getDate()).padStart(2, "0");
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const year = date.getFullYear();
      const formatted = `${day}/${month}/${year}`;
      console.log(
        "[mapCattleIntimation] formatDate: Formatted date:",
        formatted,
      );
      return formatted;
    } catch (error) {
      console.log(
        "[mapCattleIntimation] formatDate: Error formatting date:",
        error,
      );
      return "";
    }
  };

  const mappedData: IntimationData = {
    department: "Cattle/Livestock", // Default for misc/cattle cases
    nonMotorType: cattleData.nonMotorType || "",
    surveyType: cattleData.surveyType || "",
    dateOfIntimation: formatDate(cattleData.dateIntimation),
    dateOfLoss: formatDate(cattleData.dateLoss),
    placeOfLoss: cattleData.placeLoss || "",
    assetDetail: cattleData.assetDetail || "",
    insurerName: cattleData.insurerName || "",
    insuredName: cattleData.insuredName || "",
    mobileNo: cattleData.insuredMobile || "",
    estimatedLossAmount: cattleData.estimatedAmount
      ? String(cattleData.estimatedAmount)
      : "",
    provisionalAmount: cattleData.provisionalAmount
      ? String(cattleData.provisionalAmount)
      : "",
    reinstatementWith: cattleData.workshopName || "",
    reinstatementMobile: cattleData.workshopMobile || "",
    reinstatementEmail: cattleData.workshopEmail || "",
  };

  console.log("[IncidentDetailNew] Mapped intimation data:", mappedData);
  console.log("[IncidentDetailNew] - Department:", mappedData.department);
  console.log("[IncidentDetailNew] - Non-Motor Type:", mappedData.nonMotorType);
  console.log("[IncidentDetailNew] - Survey Type:", mappedData.surveyType);
  console.log(
    "[IncidentDetailNew] - Date of Intimation:",
    mappedData.dateOfIntimation,
  );
  console.log("[IncidentDetailNew] - Date of Loss:", mappedData.dateOfLoss);
  console.log("[IncidentDetailNew] - Place of Loss:", mappedData.placeOfLoss);
  console.log("[IncidentDetailNew] - Insured Name:", mappedData.insuredName);
  console.log("[IncidentDetailNew] - Mobile No:", mappedData.mobileNo);
  console.log(
    "[IncidentDetailNew] - Estimated Loss Amount:",
    mappedData.estimatedLossAmount,
  );
  console.log(
    "[IncidentDetailNew] - Provisional Amount:",
    mappedData.provisionalAmount,
  );

  return mappedData;
};

// ==================== DEFAULT VALUES ====================

// Default empty intimation data
const defaultIntimationData: IntimationData = {
  department: "",
  nonMotorType: "",
  surveyType: "",
  dateOfIntimation: "",
  dateOfLoss: "",
  placeOfLoss: "",
  assetDetail: "",
  insurerName: "",
  insuredName: "",
  mobileNo: "",
  estimatedLossAmount: "",
  provisionalAmount: "",
  reinstatementWith: "",
  reinstatementMobile: "",
  reinstatementEmail: "",
};

const defaultFormData: FormData = {
  financeBank: "",
  policyType: "",
  subjectMatter: "",
  endorsement: "",
  totalSumInsured: "",
  relevantSumInsured: "",
  lossRevealedDate: "",
  personAtLoss: "",
  witnessAtLoss: "",
  surveyLocation: "",
  representativeAtSurvey: "",
  firStatus: "",
  otherAuthority: "",
  purposeOfLivestock: "",
  numberOfLivestock: "",
  healthCertificateDate: "",
  healthCertificateNo: "",
  valueInHealthCertificate: "",
  treatmentByDoctor: "",
  diseaseStartOn: "",
  treatmentDetails: "",
  postMortemHeldBy: "",
  dateTimeDeath: "",
  postMortemHeld: "",
  identificationTagNo: "",
  identificationTagIntact: "",
  breed: "",
  age: "",
  colour: "",
  horns: "",
  marks: "",
  condition: "",
  milkAtStart: "",
  milk2MonthBefore: "",
  milkAtDeath: "",
  valuationByDoctor: "",
  marketValueAtLoss: "",
  disposalMethod: "",
  causeOfLossByDoctor: "",
  doctorName: "",
  postMortemDoctorName: "",
};

// ==================== MAIN COMPONENT ====================

export function IncidentDetailNew({
  intimationData,
  initialFormData,
  referenceNo,
  cattleIntimationGenId,
  onSave,
  readOnly = false,
  onReset,
  onDownloadCSV,
  onUploadCSV,
  onChange,
  enableCSVExport = true,
  enableCSVImport = true,
  csvFilenamePrefix = "incident-detail",
  showShortcutsDefault = false,
  initialSectionsExpanded = {},
  confirmationMessages = {},
  className = "",
  maxWidth = "900px",
}: IncidentDetailProps) {
  // Track component renders for debugging
  const renderCount = useRef(0);
  renderCount.current += 1;

  // Redux hooks
  const dispatch = useAppDispatch();
  const reduxIncidentDetail = useAppSelector((state) => state.incidentDetail);
  const reduxFormData = useAppSelector(
    (state: RootState) => state.incidentDetail.formData,
  );
  const cattleIntimationDetails = useAppSelector(
    (state: RootState) => state.miscIntimation.cattleIntimationDetails,
  );

  console.log(
    "[IncidentDetailNew] ========== Component Render #" +
      renderCount.current +
      " ==========",
  );
  console.log("[IncidentDetailNew] Props - Reference No:", referenceNo);
  console.log(
    "[IncidentDetailNew] Props - Cattle Intimation Gen ID:",
    cattleIntimationGenId,
  );
  console.log(
    "[IncidentDetailNew] Redux incidentDetail state:",
    reduxIncidentDetail,
  );
  console.log(
    "[IncidentDetailNew] Redux cattleIntimation state:",
    cattleIntimationDetails,
  );
  console.log("[IncidentDetailNew] intimationData prop:", intimationData);

  // Map Redux cattle intimation data to IntimationData format (memoized)
  const mappedIntimationFromRedux = useMemo(() => {
    console.log(
      "[IncidentDetailNew] useMemo: Recalculating mappedIntimationFromRedux",
    );
    console.log(
      "[IncidentDetailNew] useMemo: cattleIntimationDetails =",
      cattleIntimationDetails,
    );

    if (cattleIntimationDetails) {
      const mapped = mapCattleIntimationToIntimationData(
        cattleIntimationDetails,
      );
      console.log("[IncidentDetailNew] useMemo: Mapped result =", mapped);
      return mapped;
    }
    console.log(
      "[IncidentDetailNew] useMemo: No cattle intimation details, returning null",
    );
    return null;
  }, [cattleIntimationDetails]);

  // Use priority: props > Redux mapped data > defaults
  const currentIntimationData = useMemo(() => {
    console.log(
      "[IncidentDetailNew] useMemo: Calculating currentIntimationData",
    );
    console.log(
      "[IncidentDetailNew] useMemo: - intimationData (props):",
      intimationData,
    );
    console.log(
      "[IncidentDetailNew] useMemo: - mappedIntimationFromRedux:",
      mappedIntimationFromRedux,
    );
    console.log(
      "[IncidentDetailNew] useMemo: - defaultIntimationData:",
      defaultIntimationData,
    );

    const result =
      intimationData || mappedIntimationFromRedux || defaultIntimationData;
    console.log(
      "[IncidentDetailNew] useMemo: Selected data source:",
      intimationData
        ? "PROPS"
        : mappedIntimationFromRedux
          ? "REDUX"
          : "DEFAULTS",
    );
    console.log(
      "[IncidentDetailNew] useMemo: Final currentIntimationData =",
      result,
    );
    return result;
  }, [intimationData, mappedIntimationFromRedux]);

  console.log("[IncidentDetailNew] ========== Data Summary ==========");
  console.log("[IncidentDetailNew] Data source breakdown:", {
    hasPropsData: !!intimationData,
    hasReduxData: !!mappedIntimationFromRedux,
    usingDefaults: !intimationData && !mappedIntimationFromRedux,
    finalSource: intimationData
      ? "PROPS"
      : mappedIntimationFromRedux
        ? "REDUX"
        : "DEFAULTS",
  });
  console.log("[IncidentDetailNew] Current intimation data being displayed:", {
    department: currentIntimationData.department,
    nonMotorType: currentIntimationData.nonMotorType,
    surveyType: currentIntimationData.surveyType,
    insuredName: currentIntimationData.insuredName,
    dateOfLoss: currentIntimationData.dateOfLoss,
  });
  console.log("[IncidentDetailNew] ====================================");

  // Form state management
  const [formData, setFormData] = useState<FormData>({
    ...defaultFormData,
    ...initialFormData,
  });

  const [autoFilledFields, setAutoFilledFields] = useState<Set<keyof FormData>>(
  () =>
    new Set(
      Object.entries(initialFormData ?? {})
        .filter(([, value]) => String(value ?? "").trim() !== "")
        .map(([key]) => key as keyof FormData)
    )
);
  // Store original form data from API for reset functionality
  const [originalFormData, setOriginalFormData] = useState<FormData>({
    ...defaultFormData,
    ...initialFormData,
  });

  // UI state
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [intimationExpanded, setIntimationExpanded] = useState(
    initialSectionsExpanded.intimation ?? false,
  );
  const [additionalExpanded, setAdditionalExpanded] = useState(
    initialSectionsExpanded.additional ?? false,
  );
  const [livestockExpanded, setLivestockExpanded] = useState(
    initialSectionsExpanded.livestock ?? false,
  );
  const [shortcutsVisible, setShortcutsVisible] =
    useState(showShortcutsDefault);

  // Form submission state
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Progress tracking
  const [overallProgress, setOverallProgress] = useState(0);
  const [additionalProgress, setAdditionalProgress] = useState(0);
  const [livestockProgress, setLivestockProgress] = useState(0);

  // Log and sync Redux cattle intimation data changes
  useEffect(() => {
    if (cattleIntimationDetails) {
      console.log(
        "[IncidentDetailNew] Cattle intimation data detected in Redux",
      );
      console.log(
        "[IncidentDetailNew] Auto-filling INTIMATION FIELDS with Redux data",
      );
      console.log(
        "[IncidentDetailNew] Reference No:",
        cattleIntimationDetails.metaData?.referenceNo,
      );
      console.log(
        "[IncidentDetailNew] Policy No:",
        cattleIntimationDetails.policyNo,
      );
      console.log(
        "[IncidentDetailNew] Insured Name:",
        cattleIntimationDetails.insuredName,
      );
      console.log(
        "[IncidentDetailNew] Survey Type:",
        cattleIntimationDetails.surveyType,
      );

      // The currentIntimationData will automatically update due to the dependency
      // on cattleIntimationDetails in the component's derived state
    } else {
      console.log(
        "[IncidentDetailNew] No cattle intimation data in Redux - using defaults",
      );
    }
  }, [cattleIntimationDetails]);

  // Load incident details from Redux on component mount
  // NOTE: API call has been moved to parent MiscSurveyWizard.tsx component
  // This ensures data is loaded into Redux regardless of whether this page is visited
  // The component now relies solely on Redux state for initial data
  useEffect(() => {
    console.log(
      "[IncidentDetailNew] ========== COMPONENT MOUNT - LOADING FROM REDUX ==========",
    );
    console.log(
      "[IncidentDetailNew] Cattle Intimation Gen ID:",
      cattleIntimationGenId,
    );
    console.log("[IncidentDetailNew] Redux formData:", reduxFormData);

    // Check if Redux has data (from parent MiscSurveyWizard API call)
    const hasReduxData = Object.values(reduxFormData).some(
      (value) => value !== "",
    );

    if (hasReduxData) {
      console.log(
        "[IncidentDetailNew] ✅ Redux state has data - populating form from Redux",
      );
      console.log(
        "[IncidentDetailNew] Redux data will be used to populate the form",
      );

      // Set form data from Redux - normalize date format from dashes to slashes
      const updatedFormData = {
        ...defaultFormData,
        ...reduxFormData,
        // Ensure lossRevealedDate is in DD/MM/YYYY format (convert from DD-MM-YYYY if needed)
        lossRevealedDate: normalizeDateFormat(reduxFormData.lossRevealedDate),
      };

      console.log("[IncidentDetailNew] Normalized lossRevealedDate:", {
        original: reduxFormData.lossRevealedDate,
        normalized: updatedFormData.lossRevealedDate,
      });

      setFormData(updatedFormData);
      setAutoFilledFields(
  new Set(
    Object.entries(reduxFormData)
      .filter(([, value]) => String(value ?? "").trim() !== "")
      .map(([key]) => key as keyof FormData)
  )
);

      // Store original data for reset functionality
      console.log(
        "[IncidentDetailNew] Storing original form data for reset functionality",
      );
      setOriginalFormData(updatedFormData);
      console.log("[IncidentDetailNew] ✅ Form populated with Redux data");
    } else {
      console.log(
        "[IncidentDetailNew] ⚠️ No data in Redux - showing empty form",
      );
      console.log("[IncidentDetailNew] User can fill the form and save");

      // Set original data to empty defaults for reset functionality
      setOriginalFormData(defaultFormData);
    }

    console.log(
      "[IncidentDetailNew] ========== COMPONENT MOUNT COMPLETED ==========",
    );
  }, []); // Only run on mount, Redux data is already loaded by parent

  // Define tracked fields for progress calculation
  const additionalFields: (keyof FormData)[] = [
    "financeBank",
    "policyType",
    "subjectMatter",
    "endorsement",
    "totalSumInsured",
    "relevantSumInsured",
    "lossRevealedDate",
    "personAtLoss",
    "witnessAtLoss",
    "surveyLocation",
    "representativeAtSurvey",
    "firStatus",
    "otherAuthority",
    "purposeOfLivestock",
    "numberOfLivestock",
  ];

  const livestockFields: (keyof FormData)[] = [
    "healthCertificateDate",
    "healthCertificateNo",
    "valueInHealthCertificate",
    "treatmentByDoctor",
    "doctorName",
    "diseaseStartOn",
    "treatmentDetails",
    "postMortemHeldBy",
    "postMortemDoctorName",
    "dateTimeDeath",
    "postMortemHeld",
    "identificationTagNo",
    "identificationTagIntact",
    "breed",
    "age",
    "colour",
    "horns",
    "marks",
    "condition",
    "milkAtStart",
    "milk2MonthBefore",
    "milkAtDeath",
    "valuationByDoctor",
    "marketValueAtLoss",
    "disposalMethod",
    "causeOfLossByDoctor",
  ];

  const excludedFields = ["purposeOfLivestock", "numberOfLivestock"];

  // Calculate progress whenever form data changes
  useEffect(() => {
    calculateProgress();
  }, [formData]);

  // Notify parent component of data changes and sync with Redux
  useEffect(() => {
    // Update Redux progress state whenever it changes
    dispatch(
      updateProgress({
        overall: overallProgress,
        additional: additionalProgress,
        livestock: livestockProgress,
      }),
    );

    if (onChange) {
      onChange(formData, {
        overall: overallProgress,
        additional: additionalProgress,
        livestock: livestockProgress,
      });
    }
  }, [formData, overallProgress, additionalProgress, livestockProgress]);

  /**
   * Progress Calculation
   * Tracks completion of editable fields across sections
   */
  const calculateProgress = () => {
    const isCattle =
      currentIntimationData.nonMotorType?.toLowerCase().trim() === "cattle";

    const removedFieldsCount = 2; // 👈 fields not applicable when not cattle

    // ================= ADDITIONAL =================
    let additionalFilled = 0;
    additionalFields.forEach((field) => {
      if (!isCattle && excludedFields.includes(field)) {
        return; // ❌ skip these fields
      }

      if (formData[field]?.trim() !== "") {
        additionalFilled++;
      }
    });

    let effectiveAdditionalTotal = additionalFields.length;

    if (!isCattle) {
      effectiveAdditionalTotal -= removedFieldsCount;
    }

    const additionalPct = Math.round(
      (additionalFilled / effectiveAdditionalTotal) * 100,
    );
    setAdditionalProgress(additionalPct);

    // ================= LIVESTOCK =================
    let livestockFilled = 0;

    if (isCattle) {
      livestockFields.forEach((field) => {
        if (formData[field]?.trim() !== "") {
          livestockFilled++;
        }
      });

      const livestockPct = Math.round(
        (livestockFilled / livestockFields.length) * 100,
      );
      setLivestockProgress(livestockPct);
    } else {
      setLivestockProgress(100);
    }

    // ================= OVERALL =================
    let baseFields = 15;

    if (!isCattle) {
      baseFields -= removedFieldsCount;
    }

    let totalFields = effectiveAdditionalTotal + baseFields;
    let totalFilled = additionalFilled + baseFields;

    if (isCattle) {
      totalFields += livestockFields.length;
      totalFilled += livestockFilled;
    }

    const overall = Math.round((totalFilled / totalFields) * 100);
    setOverallProgress(overall);
  };

  /**
   * Form Input Handler
   * Updates form data state
   */
  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleCattleIntelligentCopyApply = (data: Record<string, string>) => {
    const updates: Partial<FormData> = {};

    const clean = (value?: string) =>
      (value || "")
        .replace(/\s+/g, " ")
        .replace(/^[\s,.;:/-]+|[\s,.;:/-]+$/g, "")
        .trim();

    const normalizeDate = (value?: string) => {
      const text = clean(value);
      if (!text) return "";

      let match = text.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
      if (match) {
        return `${match[1].padStart(2, "0")}/${match[2].padStart(2, "0")}/${match[3]}`;
      }

      match = text.match(/^(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})$/);
      if (match) {
        return `${match[3].padStart(2, "0")}/${match[2].padStart(2, "0")}/${match[1]}`;
      }

      return "";
    };

    const currency = (value?: string) => {
      const amount = Number(String(value || "").replace(/[^\d.]/g, ""));
      return Number.isFinite(amount) && amount > 0
        ? `₹ ${amount.toLocaleString("en-IN")}`
        : "";
    };

    const assign = (field: keyof FormData, value: string) => {
      if (!value) return;
      (updates as Record<string, string>)[field] = value;
    };

    const tag = clean(
      data.identificationTagNo ||
        data.animalTagNumber ||
        data.vehicleNumber,
    );
    const deathDate = normalizeDate(data.dateOfDeath || data.accidentDate);
    const healthDate = normalizeDate(data.healthCertificateDate);
    const lossRevealed = normalizeDate(
      data.lossRevealedDate || data.dateOfDeath || data.accidentDate,
    );
    const totalSum = currency(data.totalSumInsured || data.sumInsured);
    const relevantSum = currency(
      data.relevantSumInsured || data.totalSumInsured || data.sumInsured,
    );
    const healthValue = currency(
      data.valueInHealthCertificate ||
        data.totalSumInsured ||
        data.sumInsured,
    );
    const placeOfLoss = clean(
      data.surveyLocationName || data.surveyLocation || data.placeOfLoss,
    );

    assign("healthCertificateNo", clean(data.healthCertificateNumber));
    assign("healthCertificateDate", healthDate);
    assign("totalSumInsured", totalSum);
    assign("relevantSumInsured", relevantSum);
    assign("valueInHealthCertificate", healthValue);
    assign("identificationTagNo", tag);
    assign("surveyLocation", placeOfLoss);
    assign("lossRevealedDate", lossRevealed);
    assign("dateTimeDeath", clean(data.dateTimeDeath) || deathDate);
    assign("postMortemHeld", clean(data.postMortemHeld));
    assign("valuationByDoctor", currency(data.valuationByDoctor));
    assign("marketValueAtLoss", currency(data.marketValueAtLoss));

    const directFields: (keyof FormData)[] = [
      "financeBank",
      "policyType",
      "subjectMatter",
      "endorsement",
      "personAtLoss",
      "witnessAtLoss",
      "representativeAtSurvey",
      "firStatus",
      "otherAuthority",
      "purposeOfLivestock",
      "numberOfLivestock",
      "treatmentByDoctor",
      "doctorName",
      "diseaseStartOn",
      "treatmentDetails",
      "postMortemHeldBy",
      "postMortemDoctorName",
      "identificationTagIntact",
      "breed",
      "age",
      "colour",
      "horns",
      "marks",
      "condition",
      "milkAtStart",
      "milk2MonthBefore",
      "milkAtDeath",
      "disposalMethod",
      "causeOfLossByDoctor",
    ];

    directFields.forEach((field) => {
      const rawValue =
        field === "doctorName"
          ? data.doctorName || data.veterinaryOfficerName
          : data[field];
      assign(field, clean(rawValue));
    });

    if (!data.subjectMatter) {
      const animal = clean(data.animalType).replace(/[()]/g, "").trim();
      if (animal) {
        const animalLabel =
          animal.charAt(0).toUpperCase() + animal.slice(1).toLowerCase();
        assign("subjectMatter", `Cattle - ${animalLabel}`);
      }
    }

    // Safety net: copy any parser key whose name already matches a form field.
    Object.entries(data).forEach(([key, value]) => {
      if ((updates as Record<string, string>)[key]) return;
      if (Object.prototype.hasOwnProperty.call(defaultFormData, key)) {
        assign(key as keyof FormData, clean(value));
      }
    });

    const appliedCount = Object.keys(updates).length;
    console.log(
      "[IncidentDetailNew] Intelligent Copy fields received:",
      Object.keys(data),
    );
    console.log(
      "[IncidentDetailNew] Intelligent Copy fields applied:",
      Object.keys(updates),
    );
    if (appliedCount > 0) {
      setFormData((prev) => ({ ...prev, ...updates }));

setAutoFilledFields((prev) => {
  const updated = new Set(prev);

  Object.keys(updates).forEach((key) => {
    updated.add(key as keyof FormData);
  });

  return updated;
});
      toast.success(
        `${appliedCount} cattle incident field(s) applied. Review before saving.`,
      );
    } else {
      toast.error("No supported cattle incident fields were found.");
    }
  };

  /**
   * Reset Form Handler
   * Shows confirmation dialog before resetting
   */
  const handleResetClick = () => {
    console.log(
      "[IncidentDetailNew] Reset button clicked - showing confirmation dialog",
    );
    setShowResetDialog(true);
  };

  const nonMotorType = currentIntimationData.nonMotorType;

  /**
   * Confirm Reset Handler
   * Resets form fields to their original values from the GET API
   * If no saved data exists, resets to empty/default values
   */
  const confirmReset = () => {
    console.log(
      "[IncidentDetailNew] ========== RESET FORM CONFIRMED ==========",
    );
    console.log("[IncidentDetailNew] Resetting form data to original values");
    console.log("[IncidentDetailNew] Original form data:", originalFormData);

    // Extract only the relevant fields from originalFormData
    const resetData: Partial<FormData> = {};
    [...additionalFields, ...livestockFields].forEach((field) => {
      resetData[field] = originalFormData[field] || "";
    });

    console.log("[IncidentDetailNew] Reset data sample:", {
      financeBank: resetData.financeBank,
      policyType: resetData.policyType,
      breed: resetData.breed,
      age: resetData.age,
    });

    // Update local form state
    setFormData((prev) => ({ ...prev, ...resetData }));
    console.log("[IncidentDetailNew] Local form state reset successfully");

    // Dispatch Redux action to reset form data
    console.log(
      "[IncidentDetailNew] Dispatching Redux reset with original data",
    );
    dispatch(updateReduxFormData(resetData));
    console.log("[IncidentDetailNew] Redux form data reset successfully");
    console.log("[IncidentDetailNew] ========== RESET COMPLETE ==========");

    // Close dialog
    setShowResetDialog(false);

    if (onReset) {
      onReset(true);
    }
  };

  /**
   * Cancel Reset Handler
   */
  const cancelReset = () => {
    console.log("[IncidentDetailNew] Reset cancelled by user");
    setShowResetDialog(false);
    if (onReset) {
      onReset(false);
    }
  };

  /**
   * Save/Submit Handler
   */
  const handleSave = async () => {
    setIsSubmitting(true);
    const isCattle = currentIntimationData?.nonMotorType === "cattle";
    if (!isValidDateFormat(formData.lossRevealedDate)) {
      console.error(
        "[IncidentDetailNew] ❌ VALIDATION FAILED: Loss revealed date is not in DD/MM/YYYY format",
      );
      console.error(
        "[IncidentDetailNew] Invalid date value:",
        formData.lossRevealedDate,
      );
      console.error(
        "[IncidentDetailNew] Expected format: DD/MM/YYYY (e.g., 25/12/2024)",
      );
      console.log(
        "[IncidentDetailNew] ========== SAVE ABORTED - VALIDATION ERROR ==========",
      );
      toast.error('Invalid date format for "Loss revealed on (dated)"', {
        description: "Please use DD/MM/YYYY format (e.g., 25/12/2024)",
        duration: 5000,
      });
      setIsSubmitting(false);
      return;
    }
    const isComplete = overallProgress === 100;
    dispatch(
      saveIncidentDetail({
        intimationData: currentIntimationData,
        formData: formData,
        progress: {
          overall: overallProgress,
          additional: additionalProgress,
          livestock: livestockProgress,
        },
        isComplete,
      }),
    );
    dispatch(
      updateProgress({
        overall: overallProgress,
        additional: additionalProgress,
        livestock: livestockProgress,
      }),
    );
    if (cattleIntimationGenId) {
      console.log(
        "[IncidentDetailNew] Cattle Intimation Gen ID:",
        cattleIntimationGenId,
      );
      try {
        const createdBy =
          localStorage.getItem("userName") || "admin@allied.co.in";
        console.log(
          "[IncidentDetailNew] Converting date fields to ISO datetime format...",
        );
        console.log(
          "[IncidentDetailNew] - lossRevealedDate (UI format):",
          formData.lossRevealedDate,
        );
        const convertedLossRevealedDate = convertToISODateTime(
          formData.lossRevealedDate,
        );
        console.log(
          "[IncidentDetailNew] - lossRevealedDate (ISO format):",
          convertedLossRevealedDate,
        );

        console.log(
          "[IncidentDetailNew] - healthCertificateDate (as string):",
          formData.healthCertificateDate,
        );

        const saveIncidentRequest: SaveIncidentDetailsRequest = {
          additionalDetails: {
            financeBank: formData.financeBank,
            policyType: formData.policyType,
            subjectMatter: formData.subjectMatter,
            endorsement: formData.endorsement,
            totalSumInsured: formData.totalSumInsured,
            relevantSumInsured: formData.relevantSumInsured,
            lossRevealedDate: convertedLossRevealedDate,
            personAtLoss: formData.personAtLoss,
            witnessAtLoss: formData.witnessAtLoss,
            surveyLocation: formData.surveyLocation,
            representativeAtSurvey: formData.representativeAtSurvey,
            firStatus: formData.firStatus,
            otherAuthority: formData.otherAuthority,
            purposeOfLivestock: formData.purposeOfLivestock,
            numberOfLivestock: formData.numberOfLivestock,
          },

          // ✅ ONLY included when cattle
          ...(isCattle && {
            livestockCattleDetail: {
              healthCertificateDate: formData.healthCertificateDate,
              healthCertificateNo: formData.healthCertificateNo,
              valueInHealthCertificate: formData.valueInHealthCertificate,
              treatmentByDoctor: formData.treatmentByDoctor,
              doctorName: formData.doctorName,
              diseaseStartOn: formData.diseaseStartOn,
              treatmentDetails: formData.treatmentDetails,
              postMortemHeldBy: formData.postMortemHeldBy,
              postMortemDoctorName: formData.postMortemDoctorName,
              dateTimeDeath: formData.dateTimeDeath,
              postMortemHeld: formData.postMortemHeld,
              identificationTagNo: formData.identificationTagNo,
              identificationTagIntact: formData.identificationTagIntact,
              breed: formData.breed,
              age: formData.age,
              colour: formData.colour,
              horns: formData.horns,
              marks: formData.marks,
              condition: formData.condition,
              maltster: formData.milkAtStart,
              milk2MonthBefore: formData.milk2MonthBefore,
              milkAtDeath: formData.milkAtDeath,
              valuationByDoctor: formData.valuationByDoctor,
              marketValueAtLoss: formData.marketValueAtLoss,
              disposalMethod: formData.disposalMethod,
              causeOfLossByDoctor: formData.causeOfLossByDoctor,
            },
          }),

          metadata: {
            cattleIntimationGenId: cattleIntimationGenId,
            createdBy: createdBy,
          },
        };

        const response =
          await miscSurveyWizardService.saveIncidentDetails(
            saveIncidentRequest,
          );

        if (response.httpStatus === "OK") {
          console.log(
            "[IncidentDetailNew] ✅ Incident details saved successfully to backend",
          );
          toast.success("Incident details saved successfully!");

          setAdditionalExpanded(false);

          // Trigger status refresh in MiscTabBar to update tab lock states
          console.log(
            "[IncidentDetailNew] ========== TRIGGERING STATUS REFRESH ==========",
          );
          console.log(
            "[IncidentDetailNew] Dispatching incrementStatusRefreshTrigger action...",
          );
          dispatch(incrementStatusRefreshTrigger());
          console.log(
            "[IncidentDetailNew] ✓ Status refresh triggered - MiscTabBar will fetch latest currentStatus",
          );
          console.log(
            "[IncidentDetailNew] ========== STATUS REFRESH DISPATCHED ==========",
          );
        } else {
          console.error(
            "[IncidentDetailNew] ❌ API returned non-OK status:",
            response.httpStatus,
          );
          toast.error("Failed to save incident details. Please try again.");
        }
      } catch (error) {
        console.error(
          "[IncidentDetailNew] ❌ Error calling Save Incident Details API:",
          error,
        );
        toast.error("Error saving incident details. Please try again.");
      }
    } else {
      console.log(
        "[IncidentDetailNew] ⚠️ No cattleIntimationGenId available - skipping API call",
      );
      toast.info(
        "Data saved locally. API call skipped (no cattleIntimationGenId).",
      );
    }

    if (onSave) {
      onSave(formData, isComplete, overallProgress);
    } else {
      // Default behavior if no callback provided
      if (isComplete) {
        const message =
          confirmationMessages.saveComplete ||
          "Form completed successfully! Data saved to Redux store.";
        toast.success(message);
      } else {
        const message =
          confirmationMessages.saveIncomplete ||
          `Form is ${overallProgress}% complete. Data saved to Redux store.`;
        toast.info(message);
      }
    }

    // Reset submitting state (hide loading overlay)
    console.log(
      "[IncidentDetailNew] Setting isSubmitting to false - hiding loading overlay",
    );
    setIsSubmitting(false);

    console.log(
      "[IncidentDetailNew] ========== SAVE HANDLER COMPLETED ==========",
    );
  };

  const allCollapsed =
    !intimationExpanded && !additionalExpanded && !livestockExpanded;

  // Get progress bar color based on completion
  const getProgressColor = (progress: number) => {
    return progress === 100
      ? "from-[#2ecc71] to-[#27ae60]" // Green when complete
      : "from-[#e74c3c] to-[#c0392b]"; // Red when incomplete
  };

  return (
    <div
      className={`h-full w-full overflow-auto bg-[#f5f7fa] p-2.5 ${className}`}
    >
      {/* Loading Overlay - Form Submission */}
      {isSubmitting && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl max-w-md">
            <svg
              className="animate-spin h-16 w-16 text-blue-600"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <div className="text-center">
              <span className="text-xl font-bold text-gray-800 block mb-2">
                Saving Incident Details
              </span>
              <span className="text-sm text-gray-600 block mb-4">
                Please wait...
              </span>
            </div>
            <div className="w-full bg-gray-100 rounded-lg p-4 space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                <span>Validating form data</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse delay-75"></div>
                <span>Saving to database</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse delay-150"></div>
                <span>Updating records</span>
              </div>
            </div>
            <span className="text-xs text-gray-400 text-center">
              Please do not close this window
            </span>
          </div>
        </div>
      )}

      <div
        className="mx-auto bg-white rounded-lg shadow-[0_3px_15px_rgba(0,0,0,0.1)] overflow-hidden"
        style={{ maxWidth }}
      >
        {/* Progress Section */}
        <div className="p-3 bg-[#f8f9fa] border-b border-[#e0e0e0]">
          <div className="flex justify-between mb-2">
            <div className="flex flex-col gap-1">
              <span className="text-sm text-[#495057]">
                Form Completion Progress
              </span>
              {nonMotorType === "marine" && (
                <div className="mt-2">
                  <IncidentDetailMarineForm
                    formData={formData}
                    onInputChange={handleInputChange}
                  />
                </div>
              )}
              {reduxIncidentDetail.lastSaved && (
                <span className="text-xs text-[#6c757d] italic">
                  Last saved:{" "}
                  {new Date(reduxIncidentDetail.lastSaved).toLocaleString()}
                </span>
              )}
            </div>
            <div className="flex flex-col items-end gap-1">
              <span
                className={`text-sm ${overallProgress === 100 ? "text-[#27ae60]" : "text-[#e74c3c]"}`}
              >
                {overallProgress}%
              </span>
              {reduxIncidentDetail.isDirty && (
                <span className="text-xs text-[#e67e22] font-semibold">
                  Unsaved changes
                </span>
              )}
            </div>
          </div>
          <div className="relative h-3 bg-[#e9ecef] rounded-md overflow-hidden shadow-[inset_0_1px_3px_rgba(0,0,0,0.1)]">
            <div
              className={`h-full bg-gradient-to-r ${getProgressColor(overallProgress)} rounded-md transition-all duration-500 ease-in-out relative overflow-hidden`}
              style={{ width: `${overallProgress}%` }}
            >
              <div
                className="absolute inset-0 opacity-20 bg-[length:15px_15px] animate-[move_1s_linear_infinite]"
                style={{
                  backgroundImage:
                    "linear-gradient(-45deg, rgba(255,255,255,0.2) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.2) 75%, transparent 75%, transparent)",
                }}
              />
            </div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[9px] text-[#2c3e50] [text-shadow:0_1px_1px_rgba(255,255,255,0.5)]">
              {overallProgress}%
            </div>
          </div>
          {/cattle|livestock/i.test(String(nonMotorType || "")) && (
            <div className="mt-2 flex justify-end">
              <IntelligentCopy
                onApply={handleCattleIntelligentCopyApply}
                disabled={isSubmitting}
              />
            </div>
          )}
        </div>

        {/* Table Header */}
        <div className="flex items-center bg-[#2c3e50] text-white p-2 border-b border-[#1a2530]">
          <div className="w-[0.5in] text-center flex-shrink-0 text-[13px] font-bold">
            Sr.
          </div>
          <div
            className={`text-center flex-shrink-0 text-[13px] transition-all duration-300`}
            style={{ width: shortcutsVisible ? "2in" : "2.5in" }}
          >
            Description
          </div>
          <div
            className={`text-center flex-shrink-0 text-[13px] transition-all duration-300 flex-grow`}
            style={{ width: shortcutsVisible ? "2.75in" : "3.5in" }}
          >
            Information
          </div>
          {shortcutsVisible && (
            <div className="w-[1.5in] text-center flex-shrink-0 text-[13px]">
              Shortcut
            </div>
          )}
          <div className="w-[40px] flex justify-center flex-shrink-0">
            <button
              className="bg-[#2ecc71] hover:bg-[#27ae60] w-7 h-7 rounded flex items-center justify-center transition-colors font-bold"
              onClick={() => setShortcutsVisible(!shortcutsVisible)}
              title={
                shortcutsVisible
                  ? "Hide Shortcuts Column"
                  : "Show Shortcuts Column"
              }
            >
              S
            </button>
          </div>
        </div>

        {/* Form Content */}
        <div>
          {/* INTIMATION FIELDS Section (1-15) - Read-only */}
          <FormSection
            title="INTIMATION FIELDS"
            icon={FileText}
            expanded={intimationExpanded}
            onToggle={() => setIntimationExpanded(!intimationExpanded)}
            progress={100}
            progressText="100%"
          >
            <ReadOnlyFieldRow
              number={1}
              name="Department"
              value={currentIntimationData.department || "—"}
              shortcut={intimationShortcuts["department"]}
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={2}
              name="Non-Motor Type"
              value={currentIntimationData.nonMotorType || "—"}
              shortcut={intimationShortcuts["nonMotorType"]}
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={3}
              name="Survey Type"
              value={currentIntimationData.surveyType || "—"}
              shortcut={intimationShortcuts["surveyType"]}
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={4}
              name="Date of Intimation"
              value={currentIntimationData.dateOfIntimation || "—"}
              shortcut={intimationShortcuts["dateOfIntimation"]}
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={5}
              name="Date of Loss"
              value={currentIntimationData.dateOfLoss || "—"}
              shortcut={intimationShortcuts["dateOfLoss"]}
              showShortcut={shortcutsVisible}
              important
            />
            <ReadOnlyFieldRow
              number={6}
              name="Place of Loss"
              value={currentIntimationData.placeOfLoss || "—"}
              shortcut={intimationShortcuts["placeOfLoss"]}
              showShortcut={shortcutsVisible}
              important
            />
            <ReadOnlyFieldRow
              number={7}
              name="Asset Detail"
              value={currentIntimationData.assetDetail || "—"}
              shortcut={intimationShortcuts["assetDetail"]}
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={8}
              name="Insurer Name"
              value={currentIntimationData.insurerName || "—"}
              shortcut={intimationShortcuts["insurerName"]}
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={9}
              name="Insured Name"
              value={currentIntimationData.insuredName || "—"}
              shortcut={intimationShortcuts["insuredName"]}
              showShortcut={shortcutsVisible}
              important
            />
            <ReadOnlyFieldRow
              number={10}
              name="Mobile No"
              value={currentIntimationData.mobileNo || "—"}
              shortcut={intimationShortcuts["mobileNo"]}
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={11}
              name="Estimated Loss Amount"
              value={currentIntimationData.estimatedLossAmount || "—"}
              shortcut={intimationShortcuts["estimatedLossAmount"]}
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={12}
              name="Provisional Amount"
              value={currentIntimationData.provisionalAmount || "—"}
              shortcut={intimationShortcuts["provisionalAmount"]}
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={13}
              name="Reinstatement With"
              value={currentIntimationData.reinstatementWith || "—"}
              shortcut={intimationShortcuts["reinstatementWith"]}
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={14}
              name="Reinstatement Mobile"
              value={currentIntimationData.reinstatementMobile || "—"}
              shortcut={intimationShortcuts["reinstatementMobile"]}
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={15}
              name="Reinstatement Email"
              value={currentIntimationData.reinstatementEmail || "—"}
              shortcut={intimationShortcuts["reinstatementEmail"]}
              showShortcut={shortcutsVisible}
            />
          </FormSection>

          {/* ADDITIONAL DETAILS Section (16-32) - Editable */}
          <FormSection
            title="ADDITIONAL DETAILS"
            icon={Info}
            expanded={additionalExpanded}
            onToggle={() => setAdditionalExpanded(!additionalExpanded)}
            progress={additionalProgress}
            progressText={`${additionalProgress}%`}
          >
            <fieldset disabled={readOnly} className="border-0 m-0 p-0 min-w-0">
              <EditableFieldRow
                number={16}
                name="Finance/Bank ?"
                shortcut={formDataShortcuts["financeBank"]}
                showShortcut={shortcutsVisible}
                type="text"
                placeholder="M/s"
                value={formData.financeBank}
                onChange={(value) => handleInputChange("financeBank", value)}
                  autoFilled={autoFilledFields.has("financeBank")}
              />
              <EditableFieldRow
                number={17}
                name="Type of Policy"
                shortcut={formDataShortcuts["policyType"]}
                showShortcut={shortcutsVisible}
                type="text"
                placeholder="Cattle: Scheme/Non-Scheme"
                value={formData.policyType}
                onChange={(value) => handleInputChange("policyType", value)}
                important
                autoFilled={autoFilledFields.has("policyType")}
              />
              <EditableFieldRow
                number={18}
                name="Subject Matter (Asset)"
                shortcut={formDataShortcuts["subjectMatter"]}
                showShortcut={shortcutsVisible}
                type="text"
                placeholder="Cattle Cow/Buffalo"
                value={formData.subjectMatter}
                onChange={(value) => handleInputChange("subjectMatter", value)}
                important
                autoFilled={autoFilledFields.has("subjectMatter")}
              />
              <EditableFieldRow
                number={19}
                name="Endorsement, if any?"
                shortcut={formDataShortcuts["endorsement"]}
                showShortcut={shortcutsVisible}
                type="text"
                placeholder="As per policy"
                value={formData.endorsement}
                onChange={(value) => handleInputChange("endorsement", value)}
                autoFilled={autoFilledFields.has("endorsement")}
              />
              <EditableFieldRow
                number={20}
                name="Total Sum Insured"
                shortcut={formDataShortcuts["totalSumInsured"]}
                showShortcut={shortcutsVisible}
                type="currency"
                placeholder="₹"
                value={formData.totalSumInsured}
                onChange={(value) =>
                  handleInputChange("totalSumInsured", value)
                }
                important
                autoFilled={autoFilledFields.has("totalSumInsured")}
              />
              <EditableFieldRow
                number={21}
                name="Relevant SUM Insured"
                shortcut={formDataShortcuts["relevantSumInsured"]}
                showShortcut={shortcutsVisible}
                type="currency"
                placeholder="₹"
                value={formData.relevantSumInsured}
                onChange={(value) =>
                  handleInputChange("relevantSumInsured", value)
                }
                important
                autoFilled={autoFilledFields.has("relevantSumInsured")}
              />
              <EditableFieldRow
                number={22}
                name="Loss revealed on (dated)"
                shortcut={formDataShortcuts["lossRevealedDate"]}
                showShortcut={shortcutsVisible}
                type="datetime"
                placeholder="DD/MM/YYYY at HH:MM AM/PM"
                value={formData.lossRevealedDate}
                onChange={(value) =>
                  handleInputChange("lossRevealedDate", value)
                }
                important
                autoFilled={autoFilledFields.has("lossRevealedDate")}
              />
              <EditableFieldRow
                number={23}
                name="Person at the time of loss"
                shortcut={formDataShortcuts["personAtLoss"]}
                showShortcut={shortcutsVisible}
                type="text"
                placeholder="Insured Family"
                value={formData.personAtLoss}
                onChange={(value) => handleInputChange("personAtLoss", value)}
                autoFilled={autoFilledFields.has("personAtLoss")}
              />
              <EditableFieldRow
                number={24}
                name="Witness at the time of loss"
                shortcut={formDataShortcuts["witnessAtLoss"]}
                showShortcut={shortcutsVisible}
                type="text"
                placeholder="Neighbours/Ward Member"
                value={formData.witnessAtLoss}
                onChange={(value) => handleInputChange("witnessAtLoss", value)}
                autoFilled={autoFilledFields.has("witnessAtLoss")}
              />
              <EditableFieldRow
                number={25}
                name="Survey Location"
                shortcut={formDataShortcuts["surveyLocation"]}
                showShortcut={shortcutsVisible}
                type="text"
                placeholder="Insured Premises"
                value={formData.surveyLocation}
                onChange={(value) => handleInputChange("surveyLocation", value)}
                autoFilled={autoFilledFields.has("surveyLocation")}
              />
              <EditableFieldRow
                number={26}
                name="Representative at Survey"
                shortcut={formDataShortcuts["representativeAtSurvey"]}
                showShortcut={shortcutsVisible}
                type="text"
                placeholder="Owner/Insured/Family"
                value={formData.representativeAtSurvey}
                onChange={(value) =>
                  handleInputChange("representativeAtSurvey", value)
                }
                autoFilled={autoFilledFields.has("representativeAtSurvey")}
              />
              <EditableFieldRow
                number={27}
                name="FIR If any ?"
                shortcut={formDataShortcuts["firStatus"]}
                showShortcut={shortcutsVisible}
                type="text"
                placeholder="Not Required"
                value={formData.firStatus}
                onChange={(value) => handleInputChange("firStatus", value)}
                autoFilled={autoFilledFields.has("firStatus")}
              />
              <EditableFieldRow
                number={28}
                name="Any Other Authority ?"
                shortcut={formDataShortcuts["otherAuthority"]}
                showShortcut={shortcutsVisible}
                type="text"
                placeholder="None"
                value={formData.otherAuthority}
                onChange={(value) => handleInputChange("otherAuthority", value)}
                autoFilled={autoFilledFields.has("otherAuthority")}
              />
              <>
                {nonMotorType === "cattle" && (
                  <EditableFieldRow
                    number={29}
                    name="Purpose of Livestock ?"
                    shortcut={formDataShortcuts["purposeOfLivestock"]}
                    showShortcut={shortcutsVisible}
                    type="text"
                    placeholder="Milk Production"
                    value={formData.purposeOfLivestock}
                    onChange={(value) =>
                      handleInputChange("purposeOfLivestock", value)
                    }
                    autoFilled={autoFilledFields.has("purposeOfLivestock")}
                  />
                )}
                {nonMotorType === "cattle" && (
                  <EditableFieldRow
                    number={30}
                    name="Number of Livestock ?"
                    shortcut={formDataShortcuts["numberOfLivestock"]}
                    showShortcut={shortcutsVisible}
                    type="text"
                    placeholder="As per policy"
                    value={formData.numberOfLivestock}
                    onChange={(value) =>
                      handleInputChange("numberOfLivestock", value)
                    }
                    autoFilled={autoFilledFields.has("numberOfLivestock")}
                  />
                    
                )}

              </>
            </fieldset>
          </FormSection>

          {/* LIVESTOCK/CATTLE-DETAIL Section (33-58) - Editable */}
          {nonMotorType === "cattle" && (
            <FormSection
              title="LIVESTOCK/CATTLE-DETAIL"
              icon={Beef}
              expanded={livestockExpanded}
              onToggle={() => setLivestockExpanded(!livestockExpanded)}
              progress={livestockProgress}
              progressText={`${livestockProgress}%`}
            >
              <fieldset
                disabled={readOnly}
                className="border-0 m-0 p-0 min-w-0"
              >
                <EditableFieldRow
                  number={33}
                  name="Health Certificate Date ?"
                  shortcut={formDataShortcuts["healthCertificateDate"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder="Enter date as text"
                  value={formData.healthCertificateDate}
                  onChange={(value) =>
                    handleInputChange("healthCertificateDate", value)
                  }
                  autoFilled={autoFilledFields.has("healthCertificateDate")}
                  important
                />
                <EditableFieldRow
                  number={34}
                  name="Health Certificate (No.) ?"
                  shortcut={formDataShortcuts["healthCertificateNo"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder=""
                  value={formData.healthCertificateNo}
                  onChange={(value) =>
                    handleInputChange("healthCertificateNo", value)
                  }
                  autoFilled={autoFilledFields.has("healthCertificateNo")}
                  important
                />
                <EditableFieldRow
                  number={35}
                  name="Value in Health Certificate ?"
                  shortcut={formDataShortcuts["valueInHealthCertificate"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder=""
                  value={formData.valueInHealthCertificate}
                  onChange={(value) =>
                    handleInputChange("valueInHealthCertificate", value)
                  }
                  important
                />
                <EditableFieldRow
                  number={36}
                  name="Treatment by Doctor ?"
                  shortcut={formDataShortcuts["treatmentByDoctor"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder="Government Vet. Doctor"
                  value={formData.treatmentByDoctor}
                  onChange={(value) =>
                    handleInputChange("treatmentByDoctor", value)
                  }
                />
                <EditableFieldRow
                  number={37}
                  name="Doctor Name"
                  shortcut={formDataShortcuts["doctorName"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder="Dr. Rajesh Kumar"
                  value={formData.doctorName}
                  onChange={(value) => handleInputChange("doctorName", value)}
                />
                <EditableFieldRow
                  number={38}
                  name="Disease Start on ?"
                  shortcut={formDataShortcuts["diseaseStartOn"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder="2 Days ago"
                  value={formData.diseaseStartOn}
                  onChange={(value) =>
                    handleInputChange("diseaseStartOn", value)
                  }
                />
                <EditableFieldRow
                  number={39}
                  name="Treatment Details ?"
                  shortcut={formDataShortcuts["treatmentDetails"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder="Attached"
                  value={formData.treatmentDetails}
                  onChange={(value) =>
                    handleInputChange("treatmentDetails", value)
                  }
                />
                <EditableFieldRow
                  number={40}
                  name="Post-Mortem held by ?"
                  shortcut={formDataShortcuts["postMortemHeldBy"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder="—"
                  value={formData.postMortemHeldBy}
                  onChange={(value) =>
                    handleInputChange("postMortemHeldBy", value)
                  }
                />
                <EditableFieldRow
                  number={41}
                  name="Post-Mortem Doctor Name"
                  shortcut={formDataShortcuts["postMortemDoctorName"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder="Dr. Suresh Sharma"
                  value={formData.postMortemDoctorName}
                  onChange={(value) =>
                    handleInputChange("postMortemDoctorName", value)
                  }
                />
                <EditableFieldRow
                  number={42}
                  name="Date & Time (Death) ?"
                  shortcut={formDataShortcuts["dateTimeDeath"]}
                  showShortcut={shortcutsVisible}
                  type="datetime"
                  placeholder="DD/MM/YYYY at 00:00"
                  value={formData.dateTimeDeath}
                  onChange={(value) =>
                    handleInputChange("dateTimeDeath", value)
                  }
                  important
                />
                <EditableFieldRow
                  number={43}
                  name="Post-Mortem held ?"
                  shortcut={formDataShortcuts["postMortemHeld"]}
                  showShortcut={shortcutsVisible}
                  type="datetime"
                  placeholder="DD/MM/YYYY at 00:00"
                  value={formData.postMortemHeld}
                  onChange={(value) =>
                    handleInputChange("postMortemHeld", value)
                  }
                  important
                />
                <EditableFieldRow
                  number={44}
                  name="Identification /Tag No. ?"
                  shortcut={formDataShortcuts["identificationTagNo"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder="—"
                  value={formData.identificationTagNo}
                  onChange={(value) =>
                    handleInputChange("identificationTagNo", value)
                  }
                />
                <EditableFieldRow
                  number={45}
                  name="Identification/Tag Intact ?"
                  shortcut={formDataShortcuts["identificationTagIntact"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder="Yes"
                  value={formData.identificationTagIntact}
                  onChange={(value) =>
                    handleInputChange("identificationTagIntact", value)
                  }
                />
                <EditableFieldRow
                  number={46}
                  name="Breed ?"
                  shortcut={formDataShortcuts["breed"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder="H/F, Murrah etc"
                  value={formData.breed}
                  onChange={(value) => handleInputChange("breed", value)}
                  important
                />
                <EditableFieldRow
                  number={47}
                  name="Age (Years) ?"
                  shortcut={formDataShortcuts["age"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder="—"
                  value={formData.age}
                  onChange={(value) => handleInputChange("age", value)}
                  important
                />
                <EditableFieldRow
                  number={48}
                  name="Colour ?"
                  shortcut={formDataShortcuts["colour"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder="—"
                  value={formData.colour}
                  onChange={(value) => handleInputChange("colour", value)}
                  important
                />
                <EditableFieldRow
                  number={49}
                  name="Horns ?"
                  shortcut={formDataShortcuts["horns"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder="None"
                  value={formData.horns}
                  onChange={(value) => handleInputChange("horns", value)}
                  important
                />
                <EditableFieldRow
                  number={50}
                  name="Marks ?"
                  shortcut={formDataShortcuts["marks"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder="None"
                  value={formData.marks}
                  onChange={(value) => handleInputChange("marks", value)}
                  important
                />
                <EditableFieldRow
                  number={51}
                  name="Condition?"
                  shortcut={formDataShortcuts["condition"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder="Average"
                  value={formData.condition}
                  onChange={(value) => handleInputChange("condition", value)}
                />
                <EditableFieldRow
                  number={52}
                  name="Milk at Start ?"
                  shortcut={formDataShortcuts["milkAtStart"]}
                  showShortcut={shortcutsVisible}
                  type="milk"
                  placeholder="0 Litres"
                  value={formData.milkAtStart}
                  onChange={(value) => handleInputChange("milkAtStart", value)}
                  important
                />
                <EditableFieldRow
                  number={53}
                  name="Milk 2-month before ?"
                  shortcut={formDataShortcuts["milk2MonthBefore"]}
                  showShortcut={shortcutsVisible}
                  type="milk"
                  placeholder="0 Litres"
                  value={formData.milk2MonthBefore}
                  onChange={(value) =>
                    handleInputChange("milk2MonthBefore", value)
                  }
                  important
                />
                <EditableFieldRow
                  number={54}
                  name="Milk at death"
                  shortcut={formDataShortcuts["milkAtDeath"]}
                  showShortcut={shortcutsVisible}
                  type="milk"
                  placeholder="00 Litres"
                  value={formData.milkAtDeath}
                  onChange={(value) => handleInputChange("milkAtDeath", value)}
                  important
                />
                <EditableFieldRow
                  number={55}
                  name="Valuation by Doctor"
                  shortcut={formDataShortcuts["valuationByDoctor"]}
                  showShortcut={shortcutsVisible}
                  type="currency"
                  placeholder="₹"
                  value={formData.valuationByDoctor}
                  onChange={(value) =>
                    handleInputChange("valuationByDoctor", value)
                  }
                  important
                />
                <EditableFieldRow
                  number={56}
                  name="Market Value at loss"
                  shortcut={formDataShortcuts["marketValueAtLoss"]}
                  showShortcut={shortcutsVisible}
                  type="currency"
                  placeholder="₹"
                  value={formData.marketValueAtLoss}
                  onChange={(value) =>
                    handleInputChange("marketValueAtLoss", value)
                  }
                  important
                />
                <EditableFieldRow
                  number={57}
                  name="Disposal Method"
                  shortcut={formDataShortcuts["disposalMethod"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder="Buried"
                  value={formData.disposalMethod}
                  onChange={(value) =>
                    handleInputChange("disposalMethod", value)
                  }
                />
                <EditableFieldRow
                  number={58}
                  name="Cause of loss by doctor"
                  shortcut={formDataShortcuts["causeOfLossByDoctor"]}
                  showShortcut={shortcutsVisible}
                  type="text"
                  placeholder="Disease"
                  value={formData.causeOfLossByDoctor}
                  onChange={(value) =>
                    handleInputChange("causeOfLossByDoctor", value)
                  }
                  important
                />
              </fieldset>
            </FormSection>
          )}

          {/* Collapsed State Message */}
          {allCollapsed && (
            <div className="text-center py-8 px-4 text-[#7f8c8d] italic bg-[#f8f9fa] rounded-b-lg">
              <Info className="w-8 h-8 mx-auto mb-2.5 text-[#bdc3c7]" />
              <p className="text-sm mb-2">
                All sections are currently collapsed
              </p>
              <p className="text-xs text-[#95a5a6]">
                Click on any section header to expand it
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center p-4 border-t border-[#e0e0e0] bg-[#f8f9fa] gap-4">
          <div className="flex gap-4 flex-wrap">
            <Button
              className="bg-gradient-to-r from-[#95a5a6] to-[#7f8c8d] hover:from-[#7f8c8d] hover:to-[#6c7b7d] text-white shadow-[0_2px_5px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_8px_rgba(0,0,0,0.15)] hover:-translate-y-0.5 transition-all"
              onClick={handleResetClick}
            >
              <RotateCcw className="w-4 h-4 mr-1.5" />
              Reset Form
            </Button>
            {/* {enableCSVExport && (
              <Button
                className="bg-gradient-to-r from-[#f39c12] to-[#e67e22] hover:from-[#e67e22] hover:to-[#d35400] text-white shadow-[0_2px_5px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_8px_rgba(0,0,0,0.15)] hover:-translate-y-0.5 transition-all w-10 px-0 justify-center"
                title="Download CSV"
                onClick={handleDownloadCSV}
              >
                <FileDown className="w-4 h-4" />
              </Button>
            )} */}
            {/* {enableCSVImport && (
              <Button
                className="bg-gradient-to-r from-[#9b59b6] to-[#8e44ad] hover:from-[#8e44ad] hover:to-[#7d3c98] text-white shadow-[0_2px_5px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_8px_rgba(0,0,0,0.15)] hover:-translate-y-0.5 transition-all w-10 px-0 justify-center"
                title="Upload CSV"
                onClick={handleUploadCSV}
              >
                <FileUp className="w-4 h-4" />
              </Button>
            )} */}
          </div>
          <div className="flex items-center gap-4">
            <Button
              className={`${
                isSubmitting
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-[#3498db] to-[#2980b9] hover:from-[#2980b9] hover:to-[#2573a7]"
              } text-white shadow-[0_2px_5px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_8px_rgba(0,0,0,0.15)] hover:-translate-y-0.5 transition-all`}
              onClick={handleSave}
              disabled={isSubmitting}
            >
              <Save className="w-4 h-4 mr-1.5" />
              {isSubmitting ? "Saving..." : "Save/Edit"}
            </Button>
            <div className="w-[40px]" />
          </div>
        </div>
      </div>

      {/* Animations and Custom Styles */}
      <style>{`
        @keyframes move {
          0% { background-position: 0 0; }
          100% { background-position: 15px 0; }
        }
        @keyframes glow {
          from { box-shadow: 0 0 5px rgba(52, 152, 219, 0.5); }
          to { box-shadow: 0 0 10px rgba(52, 152, 219, 0.8); }
        }
        input[type="number"]::-webkit-inner-spin-button,
        input[type="number"]::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type="number"] {
          -moz-appearance: textfield;
          appearance: textfield;
        }
      `}</style>

      {/* Reset Confirmation Dialog */}
      <AlertDialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-orange-600">
              <RotateCcw className="w-5 h-5" />
              Reset Form Confirmation
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              {confirmationMessages.reset ||
                "Are you sure you want to reset the form? All unsaved changes will be lost and the form will be restored to its original state."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={cancelReset}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmReset}
              className="bg-orange-600 hover:bg-orange-700 text-white"
            >
              Reset Form
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ==================== INTERNAL COMPONENTS ====================

/**
 * Form Section Component
 * Reusable collapsible section with progress tracking
 */
interface FormSectionProps {
  title: string;
  icon: React.ElementType;
  expanded: boolean;
  onToggle: () => void;
  progress: number;
  progressText: string;
  children: React.ReactNode;
}

function FormSection({
  title,
  icon: Icon,
  expanded,
  onToggle,
  progress,
  progressText,
  children,
}: FormSectionProps) {
  const progressColor =
    progress === 100
      ? "from-[#2ecc71] to-[#27ae60]"
      : "from-[#e74c3c] to-[#c0392b]";

  const textColor = progress === 100 ? "text-[#27ae60]" : "text-[#e74c3c]";
  const bgColor =
    progress === 100
      ? "bg-[rgba(46,204,113,0.15)] border-[rgba(46,204,113,0.3)]"
      : "bg-[rgba(231,76,60,0.15)] border-[rgba(231,76,60,0.3)]";

  return (
    <div>
      <div
        className={`flex justify-between items-center text-sm px-3 py-2.5 cursor-pointer transition-all duration-300 relative ${
          expanded
            ? "bg-gradient-to-r from-[#e8f4fd] to-[#f0f8ff] border-b border-[#d0e6f7] hover:from-[#e1f0fa] hover:to-[#e8f4ff]"
            : "bg-[#f8f9fa] border-b border-[#e0e0e0]"
        }`}
        onClick={onToggle}
      >
        <div className="flex items-center flex-grow">
          <Icon className="w-3.5 h-3.5 mr-2 text-[#3498db]" />
          <span className="text-[#2c3e50] font-bold">{title}</span>
          <span
            className={`ml-2.5 text-xs font-bold ${textColor} ${bgColor} px-1.5 py-0.5 rounded-lg border animate-[glow_2s_infinite_alternate]`}
          >
            {progressText}
          </span>
        </div>
        <div className="w-[40px] flex justify-center flex-shrink-0">
          <button className="bg-[#3498db] hover:bg-[#2980b9] text-white w-7 h-7 flex items-center justify-center rounded transition-all hover:scale-105 shadow-[0_2px_4px_rgba(0,0,0,0.2)] font-bold">
            {expanded ? "-" : "+"}
          </button>
        </div>
        <div
          className={`absolute bottom-0 left-0 h-[3px] bg-gradient-to-r ${progressColor} transition-all duration-500`}
          style={{ width: `${progress}%` }}
        />
      </div>
      {expanded && <div>{children}</div>}
    </div>
  );
}

/**
 * Read-Only Field Row Component
 */
interface ReadOnlyFieldRowProps {
  number: number;
  name: string;
  value: string;
  shortcut: string;
  showShortcut: boolean;
  important?: boolean;
}

function ReadOnlyFieldRow({
  number,
  name,
  value,
  shortcut,
  showShortcut,
  important = false,
}: ReadOnlyFieldRowProps) {
  const isAutoPopulated = value?.trim() !== "" && value !== "—";
  return (
    <div className="flex items-center border-b border-[#f0f0f0] min-h-[28px] hover:bg-[#f8f9fa] transition-colors">
      <div className="w-[0.5in] text-center flex-shrink-0 px-1 text-xs text-[#7f8c8d] font-bold">
        {number}
      </div>
      <div
        className={`text-left flex-shrink-0 px-1 text-xs transition-all duration-300 font-semibold ${important ? "text-[#800020]" : "text-[#2c3e50]"}`}
        style={{ width: showShortcut ? "2in" : "2.5in" }}
      >
        {name}
      </div>
      <div
        className="flex-shrink-0 px-1 transition-all duration-300 flex-grow"
        style={{ width: showShortcut ? "2.75in" : "3.5in" }}
      >
        <div
  className={`px-1.5 py-1 rounded border text-xs h-[26px] flex items-center ${
    isAutoPopulated
      ? "bg-blue-50 border-blue-300 text-blue-900"
      : "bg-[#f8f9fa] border-[#e9ecef] text-[#6c757d]"
  }`}
>
  {value}
</div>
      </div>
      {showShortcut && (
        <div className="w-[1.5in] flex-shrink-0 px-1 flex items-center justify-between group">
          <div className="text-[11px] text-black font-normal flex-1 text-center whitespace-nowrap overflow-hidden text-ellipsis">
            {shortcut}
          </div>
          <button
            onClick={() => {
              console.log(
                `[IncidentDetailNew] Copying shortcut to clipboard: ${shortcut}`,
              );
              navigator.clipboard
                .writeText(shortcut)
                .then(() => {
                  console.log(`[IncidentDetailNew] ✅ Copied: ${shortcut}`);
                })
                .catch((err) => {
                  console.error(
                    `[IncidentDetailNew] ❌ Failed to copy: ${shortcut}`,
                    err,
                  );
                });
            }}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-gray-100 rounded"
            title="Copy shortcut to clipboard"
          >
            <Copy className="w-3 h-3 text-gray-600" />
          </button>
        </div>
      )}
      <div className="w-[40px] flex-shrink-0" />
    </div>
  );
}

/**
 * Editable Field Row Component
 */
interface EditableFieldRowProps {
  number: number;
  name: string;
  showShortcut: boolean;
  type:
    | "text"
    | "number"
    | "select"
    | "date"
    | "datetime"
    | "currency"
    | "milk";
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  options?: { value: string; label: string }[];
  important?: boolean;
  shortcut?: string;
  autoFilled?: boolean;
}

function EditableFieldRow({
  number,
  name,
  showShortcut,
  type,
  value,
  onChange,
  placeholder,
  options,
  important = false,
  shortcut = "",
  autoFilled = false,
}: EditableFieldRowProps) {
  const selectOptions = options?.filter((opt) => opt.value !== "") || [];
  const selectPlaceholder =
    options?.find((opt) => opt.value === "")?.label ||
    placeholder ||
    "Select...";

  const getInputProps = () => {
    switch (type) {
      case "date":
        return {
          type: "text" as const,
          pattern: "\\d{2}/\\d{2}/\\d{4}",
          title: "Date format: DD/MM/YYYY",
          maxLength: 10,
        };
      case "datetime":
        return {
          type: "text" as const,
          pattern: "\\d{2}/\\d{2}/\\d{4} at \\d{2}:\\d{2}.*",
          title: "DateTime format: DD/MM/YYYY at HH:MM",
          maxLength: 30,
        };
      case "currency":
        return {
          type: "text" as const,
          pattern: "₹?\\s*\\d*",
          title: "Currency format: ₹ followed by amount",
        };
      case "milk":
        return {
          type: "text" as const,
          pattern: "\\d*\\.?\\d*\\s*Litres?",
          title: "Milk format: number followed by Litres",
        };
      case "number":
        return {
          type: "number" as const,
        };
      default:
        return {
          type: "text" as const,
        };
    }
  };

  const inputProps = getInputProps();

  return (
    <div className="flex items-center border-b border-[#f0f0f0] min-h-[28px] hover:bg-[#f8f9fa] transition-colors">
      <div className="w-[0.5in] text-center flex-shrink-0 px-1 text-xs text-[#7f8c8d] font-bold">
        {number}
      </div>
      <div
        className={`text-left flex-shrink-0 px-1 text-xs transition-all duration-300 ${important ? "font-bold text-[#800020]" : "font-semibold text-[#2c3e50]"}`}
        style={{ width: showShortcut ? "2in" : "2.5in" }}
      >
        {name}
      </div>
      <div
        className="flex-shrink-0 px-1 transition-all duration-300 flex-grow"
        style={{ width: showShortcut ? "2.75in" : "3.5in" }}
      >
        {type === "select" && selectOptions.length > 0 ? (
          <Select value={value || undefined} onValueChange={onChange}>
            <SelectTrigger className={`h-[26px] text-xs focus:border-[#3498db] focus:ring-2 focus:ring-[rgba(52,152,219,0.2)] ${
  autoFilled
    ? "bg-blue-50 border-blue-400 text-blue-900"
    : "bg-white border-[#ddd] text-gray-800"
}`}>
              <SelectValue placeholder={selectPlaceholder} />
            </SelectTrigger>
            <SelectContent>
              {selectOptions.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  className="text-xs"
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <Input
            {...inputProps}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={`h-[26px] text-xs px-1.5 focus:border-[#3498db] focus:ring-2 focus:ring-[rgba(52,152,219,0.2)] placeholder:text-[#adb5bd] placeholder:opacity-60 ${
  autoFilled
    ? "bg-blue-50 border-blue-400 text-blue-900"
    : "bg-white border-[#ddd] text-gray-800"
}`}
          />
        )}
      </div>
      {showShortcut && (
        <div className="w-[1.5in] flex-shrink-0 px-1 flex items-center justify-between group">
          <div className="text-[11px] text-black font-normal flex-1 text-center">
            {shortcut}
          </div>
          <button
            onClick={() => {
              console.log(
                `[IncidentDetailNew] Copying shortcut to clipboard: ${shortcut}`,
              );
              navigator.clipboard
                .writeText(shortcut)
                .then(() => {
                  console.log(`[IncidentDetailNew] ✅ Copied: ${shortcut}`);
                })
                .catch((err) => {
                  console.error(
                    `[IncidentDetailNew] ❌ Failed to copy: ${shortcut}`,
                    err,
                  );
                });
            }}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-gray-100 rounded"
            title="Copy shortcut to clipboard"
          >
            <Copy className="w-3 h-3 text-gray-600" />
          </button>
        </div>
      )}
      <div className="w-[40px] flex-shrink-0" />
    </div>
  );
}
