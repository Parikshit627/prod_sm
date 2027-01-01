import { useState, useEffect } from "react";
import {
  useLocation,
  useParams,
  useSearchParams,
  useNavigate,
} from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useForm, Controller } from "react-hook-form@7.55.0";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Button } from "../../components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Clock,
  Download,
  Save,
  Edit,
  RotateCcw,
  X,
} from "lucide-react";
import { Separator } from "../../components/ui/separator";
import { Textarea } from "../../components/ui/textarea";
import { setNonMotorType } from "../../store/slices/miscIntimationSlice";
import { miscSurveyWizardService } from '../services/misc-survey-wizard-service';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../components/ui/alert-dialog";
import { toast } from "sonner@2.0.3";
import {
  existingCases,
  sampleCattleData,
  defaultIntimationData,
  type IntimationFormData,
  type IntimationComment,
} from "../../MISC_DUMMY_DATA/IntimationDummyData";
import {
  miscIntimationService,
  type BranchMasterDetails,
  type UserByBranch,
  type InsurerDetails,
  type OfficeDetails,
  type CattleIntimationDetails,
  type SaveCattleIntimationDetailsRequest,
} from "../services/misc-intimation-service";
import {
  setCattleIntimationDetails,
  clearCattleIntimationDetails,
  setSelectedDeputingOffice,
  clearSelectedDeputingOffice,
} from "../../store/slices/miscIntimationSlice";
import {
  convertDateToISO,
  convertISOToDateString,
} from "../helperFunction/intimationHelper";
import IntelligentCopy from "../components/IntelligentCopy/IntelligentCopy";

interface IntimationMiscProps {
  /** Initial form data - defaults to sample cattle data if not provided */
  initialData?: IntimationFormData;
  /** Whether to use empty form (for new cases) - defaults to false */
  useEmptyForm?: boolean;
}

const cleanFireText = (value?: string): string =>
  (value || "")
    .replace(/\s+/g, " ")
    .replace(/^[\s,.;:/-]+|[\s,.;:/-]+$/g, "")
    .trim();

const toFireDate = (value?: string): string => {
  const text = cleanFireText(value);
  if (!text) return "";
  let match = text.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (match) {
    return `${match[1].padStart(2, "0")}/${match[2].padStart(2, "0")}/${match[3]}`;
  }
  match = text.match(/^(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})$/);
  if (match) {
    return `${match[3].padStart(2, "0")}/${match[2].padStart(2, "0")}/${match[1]}`;
  }
  const parsed = new Date(text);
  if (!Number.isNaN(parsed.getTime())) {
    return `${String(parsed.getDate()).padStart(2, "0")}/${String(
      parsed.getMonth() + 1,
    ).padStart(2, "0")}/${parsed.getFullYear()}`;
  }
  return "";
};

const toDateInputValue = (value?: string): string => {
  const text = cleanFireText(value);
  if (!text) return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10);
  let match = text.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (match) {
    return `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`;
  }
  const parsed = new Date(text);
  if (!Number.isNaN(parsed.getTime())) {
    return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(
      2,
      "0",
    )}-${String(parsed.getDate()).padStart(2, "0")}`;
  }
  return "";
};

const datesFromFirePeriod = (value?: string): string[] => {
  const matches =
    (value || "").match(
      /\b(?:\d{4}[/.-]\d{1,2}[/.-]\d{1,2}|\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4})\b/g,
    ) || [];
  return matches.map(toFireDate).filter(Boolean);
};

const amountFromFireText = (value?: string): number => {
  const numeric = String(value || "").replace(/[^\d.]/g, "");
  const parsed = Number(numeric);
  return Number.isFinite(parsed) ? parsed : 0;
};

export function FireIntimation({
  initialData,
  useEmptyForm = false,
}: IntimationMiscProps = {}) {
  console.log("[IntimationMisc] Component rendered with props:", {
    useEmptyForm,
    hasInitialData: !!initialData,
  });

  // Redux dispatch
  const dispatch = useDispatch();
  console.log("[IntimationMisc] Redux dispatch initialized");

  // Route detection
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams<{ refNo?: string }>();
  const [searchParams] = useSearchParams();
  const currentRoute = location.pathname;
  const tempRefGenId = searchParams.get("tempRefGenId");
  
  const readOnlyParam = searchParams.get("readOnly");

  const isTempReference =tempRefGenId !== null &&tempRefGenId !== "" &&readOnlyParam === "true";

  const readOnly = searchParams.get("readOnly") === "true";

  const isFieldDisabled = (fieldName: string) => {
  if (!isTempReference) return false;return fieldName !== "claimNo" && fieldName !== "dateLoss";
   };
  const isCreateNewCase = currentRoute.includes("/create-new");
  const isEditMode = !isCreateNewCase && params.refNo;
  const referenceNo = params.refNo || null;

  // Get cattleIntimationGenId from URL query parameter
  const cattleIntimationGenIdFromUrl = searchParams.get(
    "cattleIntimationGenId",
  );
  const cattleIntimationGenId = cattleIntimationGenIdFromUrl
    ? parseInt(cattleIntimationGenIdFromUrl, 10)
    : null;

  console.log("[IntimationMisc] Route information:", {
    currentRoute,
    isCreateNewCase,
    isEditMode,
    referenceNo,
    cattleIntimationGenId,
  });

  const storedUserName = localStorage.getItem("userName") || "";
  const companyGenId = localStorage.getItem("companyGenId") || "";
  const regCode = localStorage.getItem("regCode") || "";

  // Determine which data to use for form initialization
  const formInitialData = useEmptyForm
    ? defaultIntimationData
    : initialData || sampleCattleData;

  // Set default value for nonMotorType to 'cattle' if not provided
  if (!formInitialData.nonMotorType) {
    formInitialData.nonMotorType = "fire";
  }

  console.log(
    "[IntimationMisc] Using form data:",
    useEmptyForm ? "empty (new case)" : "sample data",
  );

  // Helper to validate logical date (e.g., prevents 31/02/2023)
  const validateDateString = (value: string | undefined) => {
    if (!value) return true;

    const isoMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (isoMatch) {
      const year = parseInt(isoMatch[1], 10);
      const month = parseInt(isoMatch[2], 10);
      const day = parseInt(isoMatch[3], 10);
      const date = new Date(year, month - 1, day);
      const isValid =
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day;
      if (!isValid) return "This is not a valid date on the calendar";
      if (year < 1900 || year > 2100) return "Year must be between 1900 and 2100";
      return true;
    }

    // 1. Check Format: Exactly DD/MM/YYYY
    const regex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
    const match = value.match(regex);

    if (!match) {
      return "Please select a valid date (YYYY-MM-DD)";
    }

    // 2. Extract parts
    const day = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    const year = parseInt(match[3], 10);

    // 3. Check for logical date validity (e.g., prevent 31/02/2023)
    const date = new Date(year, month - 1, day);
    const isValid =
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day;

    if (!isValid) return "This is not a valid date on the calendar";

    // 4. (Optional) Check for realistic year range
    if (year < 1900 || year > 2100) return "Year must be between 1900 and 2100";

    return true;
  };

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<IntimationFormData>({
    defaultValues: formInitialData,
    mode: "onBlur", // Requirement 4: Triggers validation when user clicks off
  });
  // UI State
  const [insurerExpanded, setInsurerExpanded] = useState(false);
  const [insuredExpanded, setInsuredExpanded] = useState(false);
  const [workshopExpanded, setWorkshopExpanded] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Alert states
  const [showDuplicateAlert, setShowDuplicateAlert] = useState(false);
  const [duplicateMessage, setDuplicateMessage] = useState("");
  const [showProximityAlert, setShowProximityAlert] = useState(false);
  const [proximityMessage, setProximityMessage] = useState("");
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [savedReferenceNo, setSavedReferenceNo] = useState("");

  // Comments state - Separated into old (from API) and new (user-added)
  const [oldComments, setOldComments] = useState<IntimationComment[]>([]); // Comments from API (cannot be deleted)
  const [newComments, setNewComments] = useState<IntimationComment[]>([]); // User-added comments (can be deleted)
  const [newComment, setNewComment] = useState("");
  const [isCommentEditMode, setIsCommentEditMode] = useState(false);

  // Branch data state
  const [branchMasterData, setBranchMasterData] = useState<
    BranchMasterDetails[]
  >([]);
  const [isBranchLoading, setIsBranchLoading] = useState(false);
  const [branchError, setBranchError] = useState<string | null>(null);
  const [selectedBranchId, setSelectedBranchId] = useState<number | null>(null);

  // Surveyor data state
  const [surveyorData, setSurveyorData] = useState<UserByBranch[]>([]);
  const [isSurveyorLoading, setIsSurveyorLoading] = useState(false);
  const [surveyorError, setSurveyorError] = useState<string | null>(null);
  const [selectedSurveyorRegId, setSelectedSurveyorRegId] = useState<
    number | null
  >(null);

  // Back-office data state
  const [backOfficeData, setBackOfficeData] = useState<UserByBranch[]>([]);
  const [isBackOfficeLoading, setIsBackOfficeLoading] = useState(false);
  const [backOfficeError, setBackOfficeError] = useState<string | null>(null);
  const [selectedBackOfficerRegId, setSelectedBackOfficerRegId] = useState<
    number | null
  >(null);

  // Insurer data state
  const [insurerData, setInsurerData] = useState<InsurerDetails[]>([]);
  const [isInsurerLoading, setIsInsurerLoading] = useState(false);
  const [insurerError, setInsurerError] = useState<string | null>(null);
  const [insurerSearch, setInsurerSearch] = useState("");
  const [underwritingSearch, setUnderwritingSearch] = useState("");
  const [deputingSearch, setDeputingSearch] = useState("");

  // Underwriting office data state
  const [underwritingOfficeData, setUnderwritingOfficeData] = useState<
    OfficeDetails[]
  >([]);
  const [isUnderwritingLoading, setIsUnderwritingLoading] = useState(false);
  const [underwritingError, setUnderwritingError] = useState<string | null>(
    null,
  );

  // Claim processing office data state (Deputing Office)
  const [deputingOfficeData, setDeputingOfficeData] = useState<OfficeDetails[]>(
    [],
  );
  const [isDeputingLoading, setIsDeputingLoading] = useState(false);
  const [deputingError, setDeputingError] = useState<string | null>(null);

  // Cattle intimation details state
  const [isLoadingIntimationDetails, setIsLoadingIntimationDetails] =
    useState(false);
  const [intimationDetailsError, setIntimationDetailsError] = useState<
    string | null
  >(null);
  const [originalCreatedBy, setOriginalCreatedBy] = useState<string>("");

  // Form submission state
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Track selected insurer abbreviation for office APIs
  const [selectedInsurerAbbreviation, setSelectedInsurerAbbreviation] =
    useState<string>("");

  // Store original form data from API for reset functionality
  const [originalFormData, setOriginalFormData] =
    useState<IntimationFormData | null>(null);

  // Watch form values for validation
  const watchedValues = watch();

  const TYPE_MAPPING: Record<string, string[]> = {
    marine: ["marine"],
 fire: ["fire"],
    engineering: ["liability"],
    misc: ["cattle"],
  };
  const activeType = useSelector(
    (state: any) => state.miscIntimation.activeType,
  );
  const allowedTypes = TYPE_MAPPING[activeType || "misc"] || [];
  // Auto-update policyEnd when policyStart changes
  useEffect(() => {
    // Only auto-calculate for NEW cases
    if (!isCreateNewCase) return;

    const policyStartValue = watchedValues.policyStart;
    console.log("[IntimationMisc] policyStart changed:", policyStartValue);

    if (!policyStartValue || validateDateString(policyStartValue) !== true) {
      return;
    }

    // Parse YYYY-MM-DD (date input) or DD/MM/YYYY
    let day: number, month: number, year: number;
    const isoMatch = policyStartValue.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (isoMatch) {
      year = parseInt(isoMatch[1], 10);
      month = parseInt(isoMatch[2], 10);
      day = parseInt(isoMatch[3], 10);
    } else {
      const regex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
      const match = policyStartValue.match(regex);
      if (!match) return;
      day = parseInt(match[1], 10);
      month = parseInt(match[2], 10);
      year = parseInt(match[3], 10);
    }

    const startDate = new Date(year, month - 1, day);

    // 1 Year - 1 Day
    const endDate = new Date(startDate);
    endDate.setFullYear(endDate.getFullYear() + 1);
    endDate.setDate(endDate.getDate() - 1);

    const formattedEndDate = `${endDate.getFullYear()}-${String(
      endDate.getMonth() + 1,
    ).padStart(2, "0")}-${String(endDate.getDate()).padStart(2, "0")}`;

    console.log("[IntimationMisc] Auto Policy End:", formattedEndDate);

    setValue("policyEnd", formattedEndDate);
  }, [watchedValues.policyStart, isCreateNewCase, setValue]);
  // Clear Redux state when creating a new case
  useEffect(() => {
    if (isCreateNewCase) {
      console.log("[IntimationMisc] Creating new case - clearing Redux state");
      dispatch(clearCattleIntimationDetails());
      dispatch(clearSelectedDeputingOffice());
      console.log(
        "[IntimationMisc] Setting original form data to defaultIntimationData for reset functionality",
      );
      setOriginalFormData(defaultIntimationData);
    }

    // NOTE: Do NOT clear Redux state on unmount
    // The state should persist across tabs so other components (like IncidentDetailNew) can use it
    // Redux state will be cleared when navigating away from the entire workflow or when creating a new case
  }, [isCreateNewCase, dispatch]);

  // Sync selected deputing office to Redux when deputingOfficeData changes and form has a deputing office value
  useEffect(() => {
    const currentDeputingOffice = watchedValues.deputingOffice;
    console.log("[IntimationMisc] === DEPUTING OFFICE SYNC useEffect ===");
    console.log(
      "[IntimationMisc] Deputing office sync check - Current value:",
      currentDeputingOffice,
    );
    console.log(
      "[IntimationMisc] Deputing office sync check - Available offices:",
      deputingOfficeData.length,
    );

    if (currentDeputingOffice && deputingOfficeData.length > 0) {
      const selectedOffice = deputingOfficeData.find(
        (o) => o.office_code === currentDeputingOffice,
      );
      if (selectedOffice) {
        console.log("[IntimationMisc] Found office to sync - ALL FIELDS:");
        console.log("[IntimationMisc]   - SR:", selectedOffice.sr);
        console.log(
          "[IntimationMisc]   - Office Code:",
          selectedOffice.office_code,
        );
        console.log(
          "[IntimationMisc]   - Office Name:",
          selectedOffice.office_name,
        );
        console.log("[IntimationMisc]   - Address:", selectedOffice.address);
        console.log("[IntimationMisc]   - City:", selectedOffice.city);
        console.log("[IntimationMisc]   - State:", selectedOffice.state);
        console.log(
          "[IntimationMisc]   - State Code:",
          selectedOffice.state_code,
        );
        console.log("[IntimationMisc]   - Pincode:", selectedOffice.pincode);
        console.log("[IntimationMisc]   - GSTN:", selectedOffice.gstn);
        console.log(
          "[IntimationMisc]   - Insurer Abbreviation:",
          selectedOffice.insurer_abbreviation,
        );
        console.log(
          "[IntimationMisc]   - Insurer Name:",
          selectedOffice.insurer_name,
        );
        console.log(
          "[IntimationMisc] Full object:",
          JSON.stringify(selectedOffice, null, 2),
        );
        dispatch(setSelectedDeputingOffice(selectedOffice));
        console.log("[IntimationMisc] Sync dispatch complete");
      } else {
        console.log(
          "[IntimationMisc] Office code not found in deputingOfficeData array",
        );
      }
    } else {
      console.log(
        "[IntimationMisc] Sync skipped - either no office selected or no offices loaded",
      );
    }
  }, [deputingOfficeData, watchedValues.deputingOffice, dispatch]);

  // ==================== ROUTE-SPECIFIC API CALLS - START ====================

  // useEffect 1: FOR "misc/:refno" ROUTE ONLY
  // Fetch cattle intimation details when viewing/editing an existing case
  useEffect(() => {
    // Only fetch for the view/edit route (NOT create-new-case)
    if (isCreateNewCase) {
      console.log(
        "[IntimationMisc] === CREATE NEW CASE ROUTE - Skipping intimation details fetch ===",
      );
      return;
    }

    // Get cattleIntimationGenId from URL query parameter
    if (!cattleIntimationGenId) {
      console.log(
        "[IntimationMisc] No cattleIntimationGenId provided in URL, skipping intimation details fetch",
      );
      return;
    }

    console.log(
      "[IntimationMisc] === VIEW/EDIT ROUTE - Fetching intimation details ===",
    );

    // Call the reusable API function
    fetchCattleIntimationDetailsAPI(cattleIntimationGenId);
  }, [isCreateNewCase, cattleIntimationGenId]); // Fetch when route changes or cattleIntimationGenId changes

  // useEffect 2: FOR "misc/create-new-case" ROUTE ONLY
  // Fetch branch master details and insurer details when creating a new case
  useEffect(() => {
    // Only run this effect for the create-new-case route
    if (!isCreateNewCase) {
      console.log(
        "[IntimationMisc] Not in create-new-case route, skipping branch and insurer fetch",
      );
      return;
    }

    console.log(
      "[IntimationMisc] === CREATE NEW CASE ROUTE - Fetching master data ===",
    );

    // Call the reusable API functions
    fetchBranchMasterDetailsAPI();
    fetchInsurerDetailsAPI();
  }, [isCreateNewCase, companyGenId]); // Re-run when route or companyGenId changes

  // ==================== ROUTE-SPECIFIC API CALLS - END ====================

  // ==================== REUSABLE API FUNCTIONS - START ====================

  /**
   * Reusable function to fetch cattle intimation details
   * Used in: useEffect 1 (misc/:refno route)
   */

  const TYPE_ROUTE_MAP: Record<string, string> = {
    marine: "marine",
    fire: "fire",
    engineering: "engineering",
    misc: "misc",
  };
  const fetchCattleIntimationDetailsAPI = async (
    cattleIntimationGenId: number,
  ) => {
    console.log(
      "[fetchCattleIntimationDetailsAPI] Step 1: Fetching cattle intimation details for ID:",
      cattleIntimationGenId,
    );
    setIsLoadingIntimationDetails(true);
    setIntimationDetailsError(null);

    try {
      // STEP 1: Fetch cattle intimation details
      const response = await miscIntimationService.getCattleIntimationDetails({
        cattleIntimationGenId,
      });

      console.log(
        "[fetchCattleIntimationDetailsAPI] Step 2: Cattle intimation details response:",
        response,
      );

      if (response.data) {
        const data = response.data;
        dispatch(setCattleIntimationDetails(data));
        console.log(
          "[fetchCattleIntimationDetailsAPI] Step 3: Starting sequential data loading process",
        );

        // STEP 2: Fetch branch master details
        console.log(
          "[fetchCattleIntimationDetailsAPI] Step 3a: Calling fetchBranchMasterDetailsAPI",
        );
        await fetchBranchMasterDetailsAPI();

        // STEP 3: Fetch users by branch using branchId from response
        if (data.branchId) {
          console.log(
            "[fetchCattleIntimationDetailsAPI] Step 3b: Calling fetchUsersByBranch with branchId:",
            data.branchId,
          );
          await fetchUsersByBranch(data.branchId);
        } else {
          console.log(
            "[fetchCattleIntimationDetailsAPI] Step 3b: No branchId found, skipping fetchUsersByBranch",
          );
        }

        // STEP 4: Fetch insurer details
        console.log(
          "[fetchCattleIntimationDetailsAPI] Step 3c: Calling fetchInsurerDetailsAPI",
        );
        await fetchInsurerDetailsAPI();

        // STEP 5: Fetch insurer office details using insurer as officeCode
        if (data.insurer) {
          console.log(
            "[fetchCattleIntimationDetailsAPI] Step 3d: Calling fetchInsurerOfficeDetailsAPI with officeCode:",
            data.insurer,
          );
          await fetchInsurerOfficeDetailsAPI(data.insurer);
          setSelectedInsurerAbbreviation(data.insurer);
        } else {
          console.log(
            "[fetchCattleIntimationDetailsAPI] Step 3d: No insurer found, skipping fetchInsurerOfficeDetailsAPI",
          );
        }

        // STEP 6: Store the original createdBy for update operations
        if (data.metaData?.createdBy) {
          console.log(
            "[fetchCattleIntimationDetailsAPI] Step 4: Storing original createdBy:",
            data.metaData.createdBy,
          );
          setOriginalCreatedBy(data.metaData.createdBy);
        }

        // STEP 7: Save data to Redux state when in edit mode
        if (isEditMode) {
          console.log(
            "[fetchCattleIntimationDetailsAPI] Step 5a: Saving cattle intimation details to Redux state",
          );
          dispatch(setCattleIntimationDetails(data));
          console.log(
            "[fetchCattleIntimationDetailsAPI] Step 5b: Data successfully dispatched to Redux",
          );
          console.log(
            "[fetchCattleIntimationDetailsAPI] Step 5c: Selected deputing office will be synced to Redux via useEffect",
          );
        }

        // STEP 8: Store IDs for assignment fields
        console.log(
          "[fetchCattleIntimationDetailsAPI] Step 6: Setting assignment IDs",
        );
        if (data.branchId) {
          setSelectedBranchId(data.branchId);
          console.log(
            "[fetchCattleIntimationDetailsAPI] Loaded from API - Branch ID:",
            data.branchId,
          );
        }
        if (data.surveyorRegId) {
          setSelectedSurveyorRegId(data.surveyorRegId);
          console.log(
            "[fetchCattleIntimationDetailsAPI] Loaded from API - Surveyor RegId:",
            data.surveyorRegId,
          );
        }
        if (data.backOfficerRegId) {
          setSelectedBackOfficerRegId(data.backOfficerRegId);
          console.log(
            "[fetchCattleIntimationDetailsAPI] Loaded from API - Back Officer RegId:",
            data.backOfficerRegId,
          );
        }

        // STEP 9: Populate old comments from API (these cannot be deleted by user)
        if (
          data.cattleCommentsModel &&
          Array.isArray(data.cattleCommentsModel)
        ) {
          const formattedComments = data.cattleCommentsModel.map((comment) => ({
            text: comment.comments,
            timeAdded: comment.timeAdded,
            // createdDtm: comment.createdDtm,
            createdDtm: new Date(comment.createdDtm).toLocaleString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            }),
            createdBy: comment.createdBy || "Unknown",
          }));
          setOldComments(formattedComments);
          console.log(
            "[fetchCattleIntimationDetailsAPI] Step 7: Loaded old comments from API:",
            formattedComments.length,
          );
        }
        // Reset new comments when loading existing data
        setNewComments([]);
        console.log(
          "[fetchCattleIntimationDetailsAPI] Step 7a: Reset new comments array",
        );

        // STEP 10: Transform API data to form data structure
        console.log(
          "[fetchCattleIntimationDetailsAPI] Step 8: Transforming data for form reset",
        );
        const formData: IntimationFormData = {
          // Basic Claim Information
          nonMotorType: data.nonMotorType || "",
          surveyType: data.surveyType || "",
          dateIntimation: toDateInputValue(data.dateIntimation),
          dateLoss: isTempReference ? "" : toDateInputValue(data.dateLoss),
          placeLoss: data.placeLoss || "",
          lossTime: data.lossTime || "",
          lossDuration: data.lossDuration || "",
          dateSurvey: toDateInputValue(data.dateSurvey) || "",

          // Asset & Policy Details
          assetDetail: data.assetDetail || "",
          policyStart: toDateInputValue(data.policyStart),
          policyTime: data.policyTime || "",
          policyEnd: toDateInputValue(data.policyEnd),
          policyNo: data.policyNo || "",
          claimNo: isTempReference? "": data.claimNo || "",
          tempRefNo: data.tempRefNo || "",

          // Insurer Details
          insurer: data.insurer || "",
          insurerName: data.insurerName || "",
          deputingOffice: data.deputingOffice || "",
          deputingOfficeName: data.deputingOfficeName || "",
          deputingAddress: data.deputingAddress || "",
          underwritingOffice: data.underwritingOffice || "",
          underwritingOfficeName: data.underwritingOfficeName || "",
          underwritingAddress: data.underwritingAddress || "",

          // Insured Details
          insuredName: data.insuredName || "",
          insuredMobile: data.insuredMobile || "",
          insuredEmail: data.insuredEmail || "",
          insuredAddress: data.insuredAddress || "",
          insuredPAN: data.insuredPAN || "",
          insuredAadhaar: data.insuredAadhaar || "",
          insuredGSTN: data.insuredGSTN || "",
          insuredAccountNo: data.insuredAccountNo || "",
          insuredBankName: data.insuredBankName || "",
          insuredIFSC: data.insuredIFSC || "",

          // Workshop/Reinstatement Details
          workshopName: data.workshopName || "",
          workshopMobile: data.workshopMobile || "",
          workshopEmail: data.workshopEmail || "",
          workshopAddress: data.workshopAddress || "",
          workshopPinCode: data.workshopPinCode || "",
          workshopGSTN: data.workshopGSTN || "",
          workshopType: data.workshopType || "authorized",
          workshopAccountNo: data.workshopAccountNo || "",
          workshopBankName: data.workshopBankName || "",
          workshopIFSC: data.workshopIFSC || "",

          // Estimate Details
          estimateDate: toDateInputValue(data.estimateDate),
          estimatedAmount: data.estimatedAmount?.toString() || "",
          provisionalAmount: data.provisionalAmount?.toString() || "",

          // Assignment Details
          branch: data.branch || "",
          surveyor: data.surveyor || "",
          surveyorMobile: data.surveyorMobile || "",
          surveyorEmail: data.surveyorEmail || "",
          surveyorSignUUID: data.surveyorSignUUID || "",
          backOfficer: data.backOfficer || "",
          backOfficerMobile: data.backOfficerMobile || "",
          backOfficerEmail: data.backOfficerEmail || "",
        };

        // STEP 11: FINAL STEP - Reset form only after ALL data is loaded
        console.log(
          "[fetchCattleIntimationDetailsAPI] Step 9: All data loaded successfully. Now resetting form with complete data.",
        );
        console.log(
          "[fetchCattleIntimationDetailsAPI] Step 9a: Storing original form data for reset functionality",
        );
        console.log(
          "[fetchCattleIntimationDetailsAPI] Sample of formData being stored:",
          {
            policyNo: formData.policyNo,
            claimNo: formData.claimNo,
            insuredName: formData.insuredName,
            placeLoss: formData.placeLoss,
            assetDetail: formData.assetDetail,
          },
        );
        setOriginalFormData(formData); // Store original data for reset button
        console.log(
          "[fetchCattleIntimationDetailsAPI] ✅ originalFormData state updated",
        );
        reset(formData);
        console.log(
          "[fetchCattleIntimationDetailsAPI] Step 10: Form populated successfully with fetched data using reset()",
        );
      } else {
        console.warn(
          "[fetchCattleIntimationDetailsAPI] No data in response:",
          response,
        );
        setIntimationDetailsError("No data found for this intimation");
      }
    } catch (error) {
      console.error(
        "[fetchCattleIntimationDetailsAPI] Error fetching cattle intimation details:",
        error,
      );
      setIntimationDetailsError(
        "Failed to load intimation details. Please try again.",
      );
    } finally {
      setIsLoadingIntimationDetails(false);
    }
  };

  const handleCreateNewReference = async () => {
  try {
    setIsSubmitting(true);

    const data = getValues();

    const intimation = {
      ...data,
      dateIntimation: convertDateToISO(data.dateIntimation),
      dateLoss: convertDateToISO(data.dateLoss),
      dateSurvey: convertDateToISO(data.dateSurvey),
      policyStart: convertDateToISO(data.policyStart),
      policyEnd: convertDateToISO(data.policyEnd),
      estimateDate: convertDateToISO(data.estimateDate),
    };

    console.log("========== CREATE FIRE REFERENCE ==========");
    console.log("Current Form Data:", intimation);

    const response =
      await miscSurveyWizardService.replicateFireRequest({
        intimationGenId: cattleIntimationGenId!,
        tempRefGenId: Number(tempRefGenId),
        createdBy: storedUserName,
        intimation,
      });

    console.log("Fire Replicate Response:", response);

    if (
      response.httpStatus === "OK" ||
      response.httpStatus === "200"
    ) {
      setSavedReferenceNo(response.data.referenceNo);
      setShowSuccessDialog(true);
    } else {
      toast.error(
        response.message || "Failed to create Fire reference"
      );
    }
  } catch (error) {
    console.error("Fire Replicate Error:", error);
    toast.error("Failed to create Fire reference");
  } finally {
    setIsSubmitting(false);
  }
};

  /**
   * Reusable function to fetch branch master details
   * Used in: useEffect 2 (misc/create-new-case route)
   */
  const fetchBranchMasterDetailsAPI = async () => {
    if (!companyGenId) {
      console.log(
        "[fetchBranchMasterDetailsAPI] No companyGenId found in localStorage, skipping branch fetch",
      );
      setBranchError("Company ID not found. Please login again.");
      return;
    }

    console.log(
      "[fetchBranchMasterDetailsAPI] Step 1: Setting branch loading state",
    );
    setIsBranchLoading(true);
    setBranchError(null);

    try {
      console.log(
        "[fetchBranchMasterDetailsAPI] Step 2: Calling getBranchMasterDetails API with:",
        {
          companyGenId: companyGenId,
          branchName: "",
        },
      );

      const response = await miscIntimationService.getBranchMasterDetails({
        companyGenId: companyGenId,
        branchName: "",
      });

      console.log(
        "[fetchBranchMasterDetailsAPI] Step 3: Branch API response received:",
        response,
      );

      if (response.data && Array.isArray(response.data)) {
        console.log(
          "[fetchBranchMasterDetailsAPI] Step 4: Setting branch data - Total branches:",
          response.data.length,
        );
        setBranchMasterData(response.data);
        console.log(
          "[fetchBranchMasterDetailsAPI] Step 5: Branch data set successfully",
        );
      } else {
        console.warn(
          "[fetchBranchMasterDetailsAPI] Unexpected branch response format:",
          response,
        );
        setBranchError("Invalid data format received from server");
      }
    } catch (error) {
      console.error(
        "[fetchBranchMasterDetailsAPI] Error fetching branch data:",
        error,
      );
      setBranchError("Failed to load branch data. Please try again.");
    } finally {
      console.log(
        "[fetchBranchMasterDetailsAPI] Step 6: Setting branch loading state to false",
      );
      setIsBranchLoading(false);
    }
  };

  /**
   * Reusable function to fetch insurer details
   * Used in: useEffect 2 (misc/create-new-case route)
   */
  const fetchInsurerDetailsAPI = async () => {
    console.log("[fetchInsurerDetailsAPI] Step 1: Starting insurer data fetch");
    setIsInsurerLoading(true);
    setInsurerError(null);

    try {
      console.log(
        "[fetchInsurerDetailsAPI] Step 2: Calling getInsurerAllDetails API",
      );
      const response = await miscIntimationService.getInsurerAllDetails({
        abbreviation: "",
      });

      console.log(
        "[fetchInsurerDetailsAPI] Step 3: Insurer API response received:",
        response,
      );

      if (response.data && Array.isArray(response.data)) {
        console.log(
          "[fetchInsurerDetailsAPI] Step 4: Setting insurer data - Total insurers:",
          response.data.length,
        );
        setInsurerData(response.data);
      } else {
        console.warn(
          "[fetchInsurerDetailsAPI] Unexpected insurer response format:",
          response,
        );
        setInsurerError("Invalid insurer data format");
      }
    } catch (error) {
      console.error(
        "[fetchInsurerDetailsAPI] Error fetching insurer data:",
        error,
      );
      setInsurerError("Failed to load insurer data. Please try again.");
    } finally {
      console.log(
        "[fetchInsurerDetailsAPI] Step 5: Setting insurer loading state to false",
      );
      setIsInsurerLoading(false);
    }
  };

  /**
   * Reusable function to fetch insurer office details (both underwriting and claim processing offices)
   * Used in: Insurer select dropdown onValueChange handler
   * @param officeCode - The insurer abbreviation to fetch offices for
   */
  const fetchInsurerOfficeDetailsAPI = async (officeCode: string) => {
    console.log(
      "[fetchInsurerOfficeDetailsAPI] Fetching office details for abbreviation:",
      officeCode,
    );

    // Fetch Underwriting Office
    console.log(
      "[fetchInsurerOfficeDetailsAPI] Step 1: Fetching Underwriting Offices",
    );
    setIsUnderwritingLoading(true);
    setUnderwritingError(null);

    try {
      const underwritingResponse =
        await miscIntimationService.getAllUnderWritingOffice({
          officeCode: officeCode,
        });
      console.log(
        "[fetchInsurerOfficeDetailsAPI] Step 2: Underwriting offices response:",
        underwritingResponse,
      );

      if (
        underwritingResponse.data &&
        Array.isArray(underwritingResponse.data)
      ) {
        console.log(
          "[fetchInsurerOfficeDetailsAPI] Step 3: Setting underwriting offices - Total:",
          underwritingResponse.data.length,
        );
        setUnderwritingOfficeData(underwritingResponse.data);
      } else {
        console.warn(
          "[fetchInsurerOfficeDetailsAPI] Unexpected underwriting response format",
        );
        setUnderwritingError("Invalid underwriting office data");
      }
    } catch (error) {
      console.error(
        "[fetchInsurerOfficeDetailsAPI] Error fetching underwriting offices:",
        error,
      );
      setUnderwritingError("Failed to load underwriting offices");
    } finally {
      setIsUnderwritingLoading(false);
    }

    // Fetch Claim Processing Office (Deputing Office)
    console.log(
      "[fetchInsurerOfficeDetailsAPI] Step 4: Fetching Deputing Offices",
    );
    setIsDeputingLoading(true);
    setDeputingError(null);

    try {
      const deputingResponse =
        await miscIntimationService.getAllClaimProcessingOffice({
          officeCode: officeCode,
        });
      console.log(
        "[fetchInsurerOfficeDetailsAPI] Step 5: Deputing offices response:",
        deputingResponse,
      );

      if (deputingResponse.data && Array.isArray(deputingResponse.data)) {
        console.log(
          "[fetchInsurerOfficeDetailsAPI] Step 6: Setting deputing offices - Total:",
          deputingResponse.data.length,
        );
        setDeputingOfficeData(deputingResponse.data);
      } else {
        console.warn(
          "[fetchInsurerOfficeDetailsAPI] Unexpected deputing response format",
        );
        setDeputingError("Invalid deputing office data");
      }
    } catch (error) {
      console.error(
        "[fetchInsurerOfficeDetailsAPI] Error fetching deputing offices:",
        error,
      );
      setDeputingError("Failed to load deputing offices");
    } finally {
      setIsDeputingLoading(false);
    }
  };

  // ==================== REUSABLE API FUNCTIONS - END ====================

  // Fetch users by branch when branch is selected
  const fetchUsersByBranch = async (branchId: number) => {
    console.log("[IntimationMisc] Fetching users for branch ID:", branchId);

    if (!companyGenId) {
      console.log(
        "[IntimationMisc] No companyGenId found, skipping user fetch",
      );
      return;
    }

    // Fetch Surveyors
    console.log("[IntimationMisc] Step 1: Fetching Surveyors");
    setIsSurveyorLoading(true);
    setSurveyorError(null);

    try {
      const surveyorResponse = await miscIntimationService.getUserByBranch({
        branchId,
        companyGenId: companyGenId,
        professionalType: "Surveyor",
      });

      console.log(
        "[IntimationMisc] Step 2: Surveyor API response received:",
        surveyorResponse,
      );

      if (surveyorResponse.data && Array.isArray(surveyorResponse.data)) {
        console.log(
          "[IntimationMisc] Step 3: Setting surveyor data - Total surveyors:",
          surveyorResponse.data.length,
        );
        setSurveyorData(surveyorResponse.data);
      } else {
        console.warn(
          "[IntimationMisc] Unexpected surveyor response format:",
          surveyorResponse,
        );
        setSurveyorError("Invalid surveyor data format");
      }
    } catch (error) {
      console.error("[IntimationMisc] Error fetching surveyor data:", error);
      setSurveyorError("Failed to load surveyors");
    } finally {
      console.log(
        "[IntimationMisc] Step 4: Setting surveyor loading state to false",
      );
      setIsSurveyorLoading(false);
    }

    // Fetch Back-office users
    console.log("[IntimationMisc] Step 5: Fetching Back-office users");
    setIsBackOfficeLoading(true);
    setBackOfficeError(null);

    try {
      const backOfficeResponse = await miscIntimationService.getUserByBranch({
        branchId,
        companyGenId: companyGenId,
        professionalType: "back-office",
      });

      console.log(
        "[IntimationMisc] Step 6: Back-office API response received:",
        backOfficeResponse,
      );

      if (backOfficeResponse.data && Array.isArray(backOfficeResponse.data)) {
        console.log(
          "[IntimationMisc] Step 7: Setting back-office data - Total officers:",
          backOfficeResponse.data.length,
        );
        setBackOfficeData(backOfficeResponse.data);
      } else {
        console.warn(
          "[IntimationMisc] Unexpected back-office response format:",
          backOfficeResponse,
        );
        setBackOfficeError("Invalid back-office data format");
      }
    } catch (error) {
      console.error("[IntimationMisc] Error fetching back-office data:", error);
      setBackOfficeError("Failed to load back-office users");
    } finally {
      console.log(
        "[IntimationMisc] Step 8: Setting back-office loading state to false",
      );
      setIsBackOfficeLoading(false);
    }
  };

  // Check for date proximity warnings
  const checkDateProximity = (
    dateLoss: string,
    policyStart: string,
    policyEnd: string,
  ) => {
    console.log("  - Checking date proximity...", {
      dateLoss,
      policyStart,
      policyEnd,
    });
    if (!dateLoss || !policyStart || !policyEnd) return;

    const lossDate = new Date(dateLoss);
    const startDate = new Date(policyStart);
    const endDate = new Date(policyEnd);

    // Check if loss date is within policy period
    if (lossDate >= startDate && lossDate <= endDate) {
      // Check proximity to policy start (within 15 days)
      const daysDiffFromStart = Math.abs(
        (lossDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24),
      );

      // Check proximity to policy end (within 15 days)
      const daysDiffFromEnd = Math.abs(
        (endDate.getTime() - lossDate.getTime()) / (1000 * 60 * 60 * 24),
      );

      if (daysDiffFromStart <= 15) {
        setProximityMessage(
          `⚠️ Close Proximity Alert: Date of Loss is within ${Math.ceil(daysDiffFromStart)} days of Policy Start Date. Please verify the loss details carefully.`,
        );
        setShowProximityAlert(true);
      } else if (daysDiffFromEnd <= 15) {
        setProximityMessage(
          `⚠️ Close Proximity Alert: Date of Loss is within ${Math.ceil(daysDiffFromEnd)} days of Policy End Date. Please verify the loss details carefully.`,
        );
        setShowProximityAlert(true);
      }
    }
  };

  // Check for duplicate cases
  const checkDuplicateCase = (data: IntimationFormData) => {
    console.log("  - Checking for duplicate cases...");
    const duplicateByPolicy = existingCases.find(
      (case_) =>
        case_.policyNo === data.policyNo && case_.dateLoss === data.dateLoss,
    );

    const duplicateByClaim = existingCases.find(
      (case_) =>
        case_.claimNo === data.claimNo && case_.dateLoss === data.dateLoss,
    );

    const duplicateByAsset = existingCases.find(
      (case_) =>
        case_.assetDetail === data.assetDetail &&
        case_.dateLoss === data.dateLoss,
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

    console.log("  ✅ No duplicates found");
    return false;
  };

  // Form submission handler
  const handleFireIntelligentCopyApply = (data: Record<string, string>) => {
    let applied = 0;
    const assign = (field: keyof IntimationFormData, value: any) => {
      if (value === undefined || value === null || value === "") return;
      setValue(field as any, value, { shouldDirty: true, shouldValidate: true });
      applied++;
    };
    const pick = (...keys: string[]): string => {
      for (const key of keys) {
        const value = data[key];
        if (value !== undefined && value !== null && String(value).trim() !== "") {
          return cleanFireText(String(value));
        }
      }
      return "";
    };

    const insuredName = pick("insuredName", "nameOfInsured", "policyHolder", "policyholderName");
    if (insuredName && /^[a-z]/.test(insuredName)) {
      assign("insuredName", insuredName.replace(/\b\w/g, (c) => c.toUpperCase()));
    } else {
      assign("insuredName", insuredName);
    }
    assign("insuredMobile", pick("mobileNumber", "insuredMobile", "contactNumber", "mobile").replace(/[^\d+]/g, ""));
    assign("insuredEmail", pick("emailId", "insuredEmail", "email").toLowerCase());
    assign("insuredAddress", pick("insuredAddress", "address", "riskAddress"));
    assign("insuredPAN", pick("insuredPAN", "panNumber", "pan").toUpperCase());
    assign("insuredGSTN", pick("insuredGSTN", "gstNumber", "gstin").toUpperCase());
    assign("policyNo", pick("policyNumber", "policyNo", "policyNo.").toUpperCase().replace(/\s+/g, ""));
    assign("claimNo", pick("claimNumber", "claimNo", "claimNo.").toUpperCase().replace(/\s+/g, ""));
    assign("placeLoss", pick("placeOfLoss", "placeLoss", "lossLocation", "locationOfLoss"));
    assign("assetDetail", pick("subjectMatter", "assetDetail", "assetDescription", "propertyDescription", "animalTagNumber", "vehicleNumber"));
    assign("surveyor", pick("surveyorName", "surveyor"));
    assign("surveyorMobile", pick("surveyorMobile", "surveyorContact").replace(/[^\d+]/g, ""));
    assign("surveyorEmail", pick("surveyorEmail").toLowerCase());
    assign("branch", pick("branch", "branchName"));
    assign("backOfficer", pick("backOfficer", "backOffice"));

    const periodDates = datesFromFirePeriod(pick("policyPeriod", "period", "policyPeriodFromTo"));
    const policyStartRaw = pick("policyStartDate", "policyStart") || periodDates[0] || "";
    const policyEndRaw = pick("policyEndDate", "policyEnd") || periodDates[1] || "";
    assign("policyStart", toDateInputValue(policyStartRaw));
    assign("policyEnd", toDateInputValue(policyEndRaw));

    assign("dateIntimation", toDateInputValue(pick("dateOfIntimation", "intimationDate", "dateIntimation")));
    assign("dateLoss", toDateInputValue(pick("dateOfLoss", "lossDate", "dateOfDeath", "accidentDate")));
    assign("dateSurvey", toDateInputValue(pick("dateOfSurvey", "surveyDate", "surveyDateOfLoss")));

    const estimatedRaw = pick("estimatedLoss", "estimatedAmount", "sumInsured", "claimAmount", "lossAmount");
    const estimated = amountFromFireText(estimatedRaw);
    if (estimated > 0) assign("estimatedAmount", estimated);
    const provisional = amountFromFireText(pick("provisionalAmount", "expectedProvisionalAmount"));
    if (provisional > 0) assign("provisionalAmount", provisional);

    const rawInsurer = pick("insurerName", "insurer", "insuranceCompany");
    if (rawInsurer) {
      const normalized = rawInsurer.toLowerCase().replace(/[^a-z0-9]/g, "");
      const matched = insurerData.find((item) => {
        const abbr = (item.abbreviation || "").toLowerCase().replace(/[^a-z0-9]/g, "");
        const name = (item.insurer || "").toLowerCase().replace(/[^a-z0-9]/g, "");
        return normalized && (name.includes(normalized) || normalized.includes(name) || abbr === normalized);
      });
      if (matched) {
        assign("insurer", matched.abbreviation);
        assign("insurerName", matched.insurer);
      } else {
        assign("insurerName", rawInsurer);
      }
    }

    toast.success(
      applied > 0
        ? `Intelligent Copy applied ${applied} field(s). Please verify before saving.`
        : "No matching intimation fields were found in the pasted text.",
    );
  };

  const onSubmit = async (data: IntimationFormData) => {
    console.log("[IntimationMisc] === FORM SUBMISSION START ===");
    console.log("[IntimationMisc] Step 1: Form Data Received:", data);
    console.log("[IntimationMisc] Step 1a: Route Context:", {
      isCreateNewCase,
      isEditMode,
      referenceNo,
    });

    // Set submitting state to true (show loading overlay and prevent multiple clicks)
    console.log(
      "[IntimationMisc] Step 1b: Setting isSubmitting to true - showing loading overlay",
    );
    setIsSubmitting(true);

    // Check for duplicates
    if (checkDuplicateCase(data)) {
      console.log("[IntimationMisc] Duplicate case found, aborting submission");
      setIsSubmitting(false);
      return;
    }

    // Check date proximity
    if (data.dateLoss && data.policyStart && data.policyEnd) {
      checkDateProximity(data.dateLoss, data.policyStart, data.policyEnd);
    }

    // Prepare comprehensive API payload with ALL form fields
    console.log("[IntimationMisc] Step 2: Preparing API payload...");

    // Convert all date fields from DD/MM/YYYY to ISO timestamp
    const apiPayload: SaveCattleIntimationDetailsRequest = {
      // Basic Claim Information
      nonMotorType: data.nonMotorType || "",
      surveyType: data.surveyType || "",
      dateIntimation: convertDateToISO(data.dateIntimation) || "",
      dateLoss: convertDateToISO(data.dateLoss) || "",
      placeLoss: data.placeLoss || "",
      lossTime: data.lossTime || "",
      lossDuration: data.lossDuration || "",
      dateSurvey: convertDateToISO(data.dateSurvey) || "",
      // Asset & Policy Details
      assetDetail: data.assetDetail || "",
      policyStart: convertDateToISO(data.policyStart) || "",
      policyTime: data.policyTime || "",
      policyEnd: convertDateToISO(data.policyEnd) || "",
      policyNo: data.policyNo || "",
      claimNo: data.claimNo || "",
      tempRefNo: data.tempRefNo || "",

      // Insurer Details
      insurer: data.insurer || "",
      insurerName: data.insurerName || "",
      deputingOffice: data.deputingOffice || "",
      deputingOfficeName: data.deputingOfficeName || "",
      deputingAddress: data.deputingAddress || "",
      underwritingOffice: data.underwritingOffice || "",
      underwritingOfficeName: data.underwritingOfficeName || "",
      underwritingAddress: data.underwritingAddress || "",

      // Insured Details
      insuredName: data.insuredName || "",
      insuredMobile: data.insuredMobile || "",
      insuredEmail: data.insuredEmail || "",
      insuredAddress: data.insuredAddress || "",
      insuredPAN: data.insuredPAN || "",
      insuredAadhaar: data.insuredAadhaar || "",
      insuredGSTN: data.insuredGSTN || "",
      insuredAccountNo: data.insuredAccountNo || "",
      insuredBankName: data.insuredBankName || "",
      insuredIFSC: data.insuredIFSC || "",

      // Workshop/Reinstatement Details
      workshopName: data.workshopName || "",
      workshopMobile: data.workshopMobile || "",
      workshopEmail: data.workshopEmail || "",
      workshopAddress: data.workshopAddress || "",
      workshopPinCode: data.workshopPinCode || "",
      workshopGSTN: data.workshopGSTN || "",
      workshopType: data.workshopType || "authorized",
      workshopAccountNo: data.workshopAccountNo || "",
      workshopBankName: data.workshopBankName || "",
      workshopIFSC: data.workshopIFSC || "",

      // Estimate Details
      estimateDate: convertDateToISO(data.estimateDate) || "",
      estimatedAmount: Number(data.estimatedAmount) || 0,
      provisionalAmount: Number(data.provisionalAmount) || 0,

      // Assignment Details
      branch: data.branch || "",
      branchId: selectedBranchId || null,
      surveyor: data.surveyor || "",
      surveyorRegId: selectedSurveyorRegId || null,
      surveyorMobile: data.surveyorMobile || "",
      surveyorEmail: data.surveyorEmail || "",
      surveyorSignUUID: data.surveyorSignUUID || "",
      backOfficer: data.backOfficer || "",
      backOfficerRegId: selectedBackOfficerRegId || null,
      backOfficerMobile: data.backOfficerMobile || "",
      backOfficerEmail: data.backOfficerEmail || "",

      // Comments - Only send NEW comments (not old ones from API)
      cattleCommentsModel: newComments.map((comment) => ({
        timeAdded: comment.timeAdded,
        comments: comment.text,
        createdBy: storedUserName,
      })),

      // Metadata - Conditional based on route
      metaData: {
        cattleIntimationGenId: isCreateNewCase ? null : cattleIntimationGenId,
        referenceNo: isCreateNewCase ? null : referenceNo || null,
        createdAt: new Date().toISOString(),
        regCode: regCode,
        companyGenId: companyGenId,
        createdBy: isCreateNewCase
          ? storedUserName
          : originalCreatedBy || storedUserName,
        updatedBy: isCreateNewCase ? null : storedUserName,
      },
    };

    console.log(
      "[IntimationMisc] Step 3: API Payload Metadata:",
      apiPayload.metaData,
    );
    console.log("[IntimationMisc] Step 3a: Assignment IDs:", {
      branchId: selectedBranchId,
      surveyorRegId: selectedSurveyorRegId,
      backOfficerRegId: selectedBackOfficerRegId,
    });
    console.log("[IntimationMisc] Step 3b: Comments Summary:", {
      oldCommentsCount: oldComments.length,
      newCommentsCount: newComments.length,
      commentsBeingSent: apiPayload.cattleCommentsModel.length,
      note: "Only NEW comments are sent to API, old comments are NOT included",
    });
    console.log("[IntimationMisc] Step 4: Complete API Payload:");
    console.log(JSON.stringify(apiPayload, null, 2));

    try {
      console.log("[IntimationMisc] Step 5: Calling Save API...");
      const response =
        await miscIntimationService.saveCattleIntimationDetails(apiPayload);

      console.log("[IntimationMisc] Step 6: Save API Response:", response);
      console.log(
        "[IntimationMisc] Step 6a: Response httpStatus:",
        response.httpStatus,
      );
      console.log("[IntimationMisc] Step 6b: Response data:", response.data);
      console.log(
        "[IntimationMisc] Step 6c: isCreateNewCase:",
        isCreateNewCase,
      );

      if (response.httpStatus === "OK" || response.httpStatus === "200") {
        console.log("[IntimationMisc] ✅ Form saved successfully!");

        //Abhi savebutton pop
        // if (isCreateNewCase) {
        //   const routeType = TYPE_ROUTE_MAP[activeType || "misc"];

        //   navigate(`/misc/dashboard?type=${routeType}`, {
        //     replace: true,
        //   });
        // }

        // For create new case, show success dialog with reference number
        if (isCreateNewCase) {
          // Extract reference number from metaData object
          const referenceNumber =
            response.data?.metaData?.referenceNo ||
            response.data?.referenceNo ||
            response.data?.referenceNumber;
          console.log("[IntimationMisc] === SUCCESS DIALOG TRIGGERED ===");
          console.log(
            "[IntimationMisc] Checking for reference number in response.data.metaData.referenceNo",
          );
          console.log(
            "[IntimationMisc] Reference Number from response:",
            referenceNumber,
          );
          console.log(
            "[IntimationMisc] Full response.data:",
            JSON.stringify(response.data, null, 2),
          );

          if (referenceNumber) {
            console.log(
              "[IntimationMisc] ✅ Setting savedReferenceNo state to:",
              referenceNumber,
            );
            setSavedReferenceNo(referenceNumber);
          } else {
            console.log(
              "[IntimationMisc] ⚠️ WARNING: No reference number found in response!",
            );
            console.log(
              "[IntimationMisc] Checked paths: data.metaData.referenceNo, data.referenceNo, data.referenceNumber",
            );
            setSavedReferenceNo("N/A");
          }

          console.log("[IntimationMisc] Setting showSuccessDialog to true...");
          setShowSuccessDialog(true);
          console.log("[IntimationMisc] Success dialog should now be visible");
        } else {
          // For edit mode, show toast notification
          console.log(
            "[IntimationMisc] Edit mode - form updated successfully, showing toast",
          );
          toast.success("Form has been updated successfully!", {
            description: "All changes have been saved.",
            duration: 4000,
          });
        }

        // Update Redux state with the saved data
        console.log(
          "[IntimationMisc] Step 7: Updating Redux state with saved data...",
        );

        // Construct the updated data object in CattleIntimationDetails format
        const updatedData: CattleIntimationDetails = {
          ...apiPayload,
          // Combine old and new comments for Redux state (UI shows both)
          cattleCommentsModel: [
            ...oldComments.map((c) => ({
              comments: c.text,
              timeAdded: c.timeAdded,
              createdBy: c.createdBy,
            })),
            ...newComments.map((c) => ({
              comments: c.text,
              timeAdded: c.timeAdded,
              createdBy: c.createdBy,
            })),
          ],
          metaData: apiPayload.metaData,
        };

        dispatch(setCattleIntimationDetails(updatedData));
        console.log(
          "[IntimationMisc] Step 7a: Redux state updated successfully with saved data",
        );

        // Update selected deputing office in Redux if user has selected one
        console.log(
          "[IntimationMisc] Step 7b: Updating selected deputing office in Redux...",
        );
        const selectedOffice = deputingOfficeData.find(
          (o) => o.office_code === data.deputingOffice,
        );
        if (selectedOffice) {
          console.log(
            "[IntimationMisc] Found selected deputing office - ALL FIELDS:",
          );
          console.log("[IntimationMisc]   - SR:", selectedOffice.sr);
          console.log(
            "[IntimationMisc]   - Office Code:",
            selectedOffice.office_code,
          );
          console.log(
            "[IntimationMisc]   - Office Name:",
            selectedOffice.office_name,
          );
          console.log("[IntimationMisc]   - Address:", selectedOffice.address);
          console.log("[IntimationMisc]   - City:", selectedOffice.city);
          console.log("[IntimationMisc]   - State:", selectedOffice.state);
          console.log(
            "[IntimationMisc]   - State Code:",
            selectedOffice.state_code,
          );
          console.log("[IntimationMisc]   - Pincode:", selectedOffice.pincode);
          console.log("[IntimationMisc]   - GSTN:", selectedOffice.gstn);
          console.log(
            "[IntimationMisc]   - Insurer Abbreviation:",
            selectedOffice.insurer_abbreviation,
          );
          console.log(
            "[IntimationMisc]   - Insurer Name:",
            selectedOffice.insurer_name,
          );
          console.log(
            "[IntimationMisc] Full object:",
            JSON.stringify(selectedOffice, null, 2),
          );
          dispatch(setSelectedDeputingOffice(selectedOffice));
          console.log(
            "[IntimationMisc] Selected deputing office Redux state updated",
          );
        } else {
          console.log(
            "[IntimationMisc] No deputing office selected or office not found in array",
          );
        }

        // After save, move new comments to old comments (they are now saved in API)
        if (newComments.length > 0) {
          console.log(
            "[IntimationMisc] Step 7c: Moving new comments to old comments (they are now saved)",
          );
          setOldComments([...oldComments, ...newComments]);
          setNewComments([]);
          console.log(
            "[IntimationMisc] Step 7d: Comments reorganized - new comments moved to old",
          );
        }
      } else {
        console.warn(
          "[IntimationMisc] ⚠️ Unexpected response status:",
          response.httpStatus,
        );
        toast.error("Unexpected response status", {
          description:
            "Form submitted but received unexpected status. Please check the console.",
          duration: 4000,
        });
      }
    } catch (error) {
      console.error("[IntimationMisc] ❌ Error saving intimation:", error);
      toast.error("Failed to save form", {
        description: "An error occurred while saving. Please try again.",
        duration: 4000,
      });
    } finally {
      // Reset submitting state (hide loading overlay)
      console.log(
        "[IntimationMisc] Setting isSubmitting to false - hiding loading overlay",
      );
      setIsSubmitting(false);
    }

    console.log("[IntimationMisc] === FORM SUBMISSION END ===");
  };

  // Handle comments
  const handleAddComment = () => {
    console.log("[IntimationMisc] Adding new comment");
    if (newComment.trim() && newComment.length <= 500) {
      const now = new Date();
      const timestamp = now.toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

      const newCommentObj: IntimationComment = {
        text: newComment.trim(),
        timestamp,
        timeAdded: now.toISOString(), // Store ISO format for API
        createdBy: storedUserName,
      };

      setNewComments([...newComments, newCommentObj]);
      setNewComment("");
      console.log(
        "[IntimationMisc] New comment added. Total new comments:",
        newComments.length + 1,
      );
    }
  };

  // Handle removing a new comment (only new comments can be removed)
  const handleRemoveComment = (index: number) => {
    console.log("[IntimationMisc] Removing new comment at index:", index);
    const updatedComments = newComments.filter((_, i) => i !== index);
    setNewComments(updatedComments);
    console.log(
      "[IntimationMisc] Comment removed. Remaining new comments:",
      updatedComments.length,
    );
  };

  const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (value.length <= 500) {
      setNewComment(value);
    }
  };
  const cattleData = useSelector(
    (state: any) => state.miscIntimation.cattleIntimationDetails,
  );
  useEffect(() => {
    if (cattleData?.nonMotorType) {
      setValue("nonMotorType", cattleData.nonMotorType);
      dispatch(setNonMotorType(cattleData.nonMotorType));
    }
  }, [cattleData]);

  useEffect(() => {
    const currentValue = watch("nonMotorType");

    if (currentValue && !allowedTypes.includes(currentValue)) {
      setValue("nonMotorType", allowedTypes[0] || "");
    }
  }, [activeType]);

  return (
    <div
      className={`h-full w-full overflow-auto bg-gray-50 dark:bg-gradient-to-br dark:from-slate-900 dark:to-slate-950 p-3 sm:p-4 lg:p-6 ${useEmptyForm ? "pt-20" : ""}`}
    >
      {/* Loading Overlay - Form Submission */}
      {isSubmitting && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl max-w-md">
            <svg
              className="animate-spin h-16 w-16 text-orange-600"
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
                {isCreateNewCase
                  ? "Creating Claim Reference"
                  : "Saving Changes"}
              </span>
              <span className="text-sm text-gray-600 block mb-4">
                Please wait...
              </span>
            </div>
            <div className="w-full bg-gray-100 rounded-lg p-4 space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-orange-600 rounded-full animate-pulse"></div>
                <span>Validating form data</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-orange-600 rounded-full animate-pulse delay-75"></div>
                <span>Saving to database</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-orange-600 rounded-full animate-pulse delay-150"></div>
                <span>Updating records</span>
              </div>
            </div>
            <span className="text-xs text-gray-400 text-center">
              Please do not close this window
            </span>
          </div>
        </div>
      )}

      <div className="max-w-[1800px] mx-auto">
        {/* Conditional Header for Create New Case Route */}
        {useEmptyForm && (
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Intimation Details
            </h1>
            <div className="h-1 w-24 bg-orange-500 mt-3 rounded-full"></div>
          </div>
        )}

        {/* Loading Indicator for Cattle Intimation Details */}
        {isLoadingIntimationDetails && (
          <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg flex items-center gap-3">
            <div className="animate-spin h-5 w-5 border-2 border-blue-600 border-t-transparent rounded-full"></div>
            <span className="text-blue-900 dark:text-blue-100">
              Loading intimation details...
            </span>
          </div>
        )}

        {/* Error Indicator for Cattle Intimation Details */}
        {intimationDetailsError && (
          <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <span className="text-red-900 dark:text-red-100">
              {intimationDetailsError}
            </span>
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col lg:flex-row gap-5 lg:gap-6 flex-wrap"
        >
          {/* Main Form */}
          <div
            className={`flex-1 order-1 lg:order-none bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-slate-700 p-3 sm:p-4 lg:p-6 space-y-5 lg:space-y-6 transition-all duration-300 ${isTransitioning ? "opacity-75 scale-[0.99]" : "opacity-100 scale-100"} border-l-4 border-l-orange-500`}
          >
            {/* Header Section - Non-Motor Type Selection */}
            <div className="flex flex-col sm:flex-row items-start justify-between gap-3 sm:gap-4 pb-4 border-b-2 transition-colors border-orange-200 dark:border-orange-800">
              <div className="w-full sm:flex-1">
                <Label
                  htmlFor="nonMotorType"
                  className="mb-2 block text-gray-900 dark:text-slate-200"
                >
                  Non-Motor Type <span className="text-red-600">*</span>
                </Label>
                <div className="w-full sm:max-w-[280px]">
                  <div className="w-full sm:max-w-[280px]">
                    <div className="h-10 flex items-center px-4 rounded-md bg-gradient-to-r from-orange-600 to-orange-700 text-white font-semibold shadow-md">
                      {activeType === "marine" && "🚢 Marine Intimation"}
                      {activeType === "fire" && "🔥 Fire Intimation"}
                      {activeType === "engineering" &&
                        "⚙️ Engineering Intimation"}
                      {activeType === "misc" && "📋 Misc Intimation"}
                    </div>
                  </div>
                </div>
                {errors.nonMotorType && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.nonMotorType.message}
                  </p>
                )}

                {/* Type Status Indicator */}
                <div className="mt-2 flex items-center gap-2 text-sm text-orange-600 dark:text-orange-400">
                  <div className="w-2 h-2 rounded-full animate-pulse bg-orange-500 dark:bg-orange-400"></div>
                  <span>
                    Active: Non-Motor Department
                    {watchedValues.nonMotorType
                      ? ` (${watchedValues.nonMotorType.replace("-", " ").toUpperCase()})`
                      : ""}
                  </span>
                </div>
              </div>
              <div className="w-full sm:flex-1 flex items-start justify-end">
                <IntelligentCopy
                  onApply={handleFireIntelligentCopyApply}
                  disabled={isSubmitting}
                  allowedFieldKeys={[
                    "insuredName",
                    "mobileNumber",
                    "emailId",
                    "insuredAddress",
                    "insuredPAN",
                    "insuredGSTN",
                    "policyNumber",
                    "claimNumber",
                    "sumInsured",
                    "estimatedLoss",
                    "lossAmount",
                    "claimAmount",
                    "dateOfLoss",
                    "accidentDate",
                    "lossDate",
                    "lossRevealedDate",
                    "dateOfIntimation",
                    "policyStartDate",
                    "policyEndDate",
                    "policyPeriod",
                    "placeOfLoss",
                    "subjectMatter",
                    "assetDetail",
                    "insurerName",
                    "surveyorName",
                    "surveyorMobile",
                    "surveyorEmail",
                    "branch",
                    "backOfficer",
                    "dateOfSurvey",
                    "surveyDate",
                  ]}
                />
              </div>
            </div>

            {/* First Row - 4 Columns */}
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3 lg:gap-4">
              <div className="space-y-2">
                <Label
                  htmlFor="surveyType"
                  className="text-gray-900 dark:text-slate-200"
                >
                  Survey Type <span className="text-red-600">*</span>
                </Label>
                <Controller
                  name="surveyType"
                  control={control}
                  rules={{ required: "Survey Type is required" }}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full text-white transition-colors bg-gradient-to-r from-orange-700 to-orange-800 hover:from-orange-800 hover:to-orange-900">
                        <SelectValue placeholder="Select Survey Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="final">Final Survey</SelectItem>
                        <SelectItem value="spot">Spot Survey</SelectItem>
                        <SelectItem value="reinspection">
                          Re-Inspection
                        </SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.surveyType && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.surveyType.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="dateIntimation"
                  className="text-gray-900 dark:text-slate-200"
                >
                  Date of Intimation <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="dateIntimation"
                  type="date"
                  {...register("dateIntimation", {
                    required: "Date of Intimation is required",
                    validate: validateDateString,
                    // onChange: handleDateMask
                  })}
                  className={`border-2 bg-white dark:bg-slate-900 transition-colors ${errors.dateIntimation ? "border-red-500" : "border-orange-600 dark:border-orange-500"} text-gray-900 dark:text-slate-100`}
                />
                {errors.dateIntimation && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.dateIntimation.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="dateLoss"
                  className="text-gray-900 dark:text-slate-200"
                >
                  Date of Loss <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="dateLoss"
                  type="date"
                  {...register("dateLoss", {
                    required: "Date of Loss is required",
                    validate: validateDateString,
                    // onChange: handleDateMask
                  })}
                  className={`border-2 bg-white dark:bg-slate-900 transition-colors ${errors.dateLoss ? "border-red-500" : "border-orange-600 dark:border-orange-500"} text-gray-900 dark:text-slate-100`}
                />
                {errors.dateLoss && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.dateLoss.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="lossTime"
                  className="text-gray-900 dark:text-slate-200"
                >
                  Loss Time <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="lossTime"
                  type="time"
                  {...register("lossTime", {
                    required: "Loss Time is required",
                  })}
                  className="border-2 bg-white dark:bg-slate-900 transition-colors border-orange-600 dark:border-orange-500 hover:border-orange-700 dark:hover:border-orange-400 text-gray-900 dark:text-slate-100"
                />
                {errors.lossTime && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.lossTime.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="lossDuration"
                  className="text-gray-900 dark:text-slate-200"
                >
                  Loss Duration
                </Label>
                <Input
                  id="lossDuration"
                  {...register("lossDuration")}
                  placeholder=""
                  className="border-2 bg-white dark:bg-slate-900 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 border-orange-600 dark:border-orange-500 hover:border-orange-700 dark:hover:border-orange-400 text-gray-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3 lg:gap-4">
              <div className="space-y-2">
                <Label
                  htmlFor="placeLoss"
                  className="text-gray-900 dark:text-slate-200"
                >
                  Place of Loss
                </Label>
                <Input
                  id="placeLoss"
                  {...register("placeLoss")}
                  placeholder="e.g., BARAUT (BAGHPAT)"
                  className="border-2 bg-white dark:bg-slate-900 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 border-orange-600 dark:border-orange-500 hover:border-orange-700 dark:hover:border-orange-400 text-gray-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="policyStart"
                  className="text-gray-900 dark:text-slate-200"
                >
                  Policy Start
                </Label>
                <Input
                  id="policyStart"
                  type="date"
                  {...register("policyStart", {
                    validate: validateDateString,
                    // onChange: handleDateMask
                  })}
                  className={`border-2 bg-white dark:bg-slate-900 transition-colors ${
                    errors.policyStart
                      ? "border-red-500 bg-red-50"
                      : "border-orange-600 dark:border-orange-500"
                  } hover:border-orange-700 dark:hover:border-orange-400 text-gray-900 dark:text-slate-100`}
                />
                {errors.policyStart && (
                  <p className="text-red-500 text-xs font-medium mt-1">
                    {errors.policyStart.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="policyTime"
                  className="text-gray-900 dark:text-slate-200"
                >
                  Policy Time <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="policyTime"
                  type="time"
                  {...register("policyTime", {
                    required: "Policy Time is required",
                  })}
                  className="border-2 bg-white dark:bg-slate-900 transition-colors border-orange-600 dark:border-orange-500 hover:border-orange-700 dark:hover:border-orange-400 text-gray-900 dark:text-slate-100"
                />
                {errors.policyTime && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.policyTime.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="policyEnd"
                  className="text-gray-900 dark:text-slate-200"
                >
                  Policy End
                </Label>
                <Input
                  id="policyEnd"
                  type="date"
                  {...register("policyEnd", {
                    validate: validateDateString,
                    // onChange: handleDateMask
                  })}
                  className={`border-2 bg-white dark:bg-slate-900 transition-colors ${
                    errors.policyEnd
                      ? "border-red-500 bg-red-50"
                      : "border-orange-600 dark:border-orange-500"
                  } hover:border-orange-700 dark:hover:border-orange-400 text-gray-900 dark:text-slate-100`}
                />
                {errors.policyEnd && (
                  <p className="text-red-500 text-xs font-medium mt-1">
                    {errors.policyEnd.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="dateSurvey"
                  className="text-gray-900 dark:text-slate-200"
                >
                  Date of Survey <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="dateSurvey"
                  type="date"
                  {...register("dateSurvey", {
                    required: "Date of Survey is required",
                    validate: validateDateString,
                  })}
                  className={`border-2 bg-white dark:bg-slate-900 transition-colors ${errors.dateSurvey ? "border-red-500 bg-red-50" : "border-orange-600 dark:border-orange-500"} hover:border-orange-700 dark:hover:border-orange-400 text-gray-900 dark:text-slate-100`}
                />
                {errors.dateSurvey && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.dateSurvey.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
              <div className="space-y-2">
                <Label
                  htmlFor="assetDetail"
                  className="text-gray-900 dark:text-slate-200"
                >
                  Asset Details
                </Label>
                <Input
                  id="assetDetail"
                  {...register("assetDetail")}
                  placeholder="e.g., OIC1008A"
                  className={`border-2 transition-colors border-orange-600 bg-orange-50 dark:bg-orange-950/30 placeholder:text-orange-400 dark:placeholder:text-orange-600 hover:border-orange-700 text-gray-900 dark:text-slate-100 ${watchedValues.assetDetail ? "font-bold" : "font-normal"}`}
                />
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="policyNo"
                  className="text-gray-900 dark:text-slate-200"
                >
                  Policy No.
                </Label>
                <Input
                  id="policyNo"
                  {...register("policyNo")}
                  placeholder="e.g., POL2024123456"
                  className={`border-2 transition-colors border-orange-400 bg-orange-50 dark:bg-orange-950/30 placeholder:text-orange-400 dark:placeholder:text-orange-600 hover:border-orange-500 text-gray-900 dark:text-slate-100 ${watchedValues.policyNo ? "font-bold" : "font-normal"}`}
                />
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="claimNo"
                  className="text-gray-900 dark:text-slate-200"
                >
                  Claim No. <span className="text-red-600">*</span>
                </Label>
                <Input
                  id="claimNo"
                  {...register("claimNo", {
                    // required: 'Claim Number is required'
                  })}
                  placeholder="e.g., CLM2024123456"
                  className={`border-2 transition-colors border-orange-400 bg-orange-50 dark:bg-orange-950/30 placeholder:text-orange-400 dark:placeholder:text-orange-600 hover:border-orange-500 text-gray-900 dark:text-slate-100 ${watchedValues.claimNo ? "font-bold" : "font-normal"}`}
                />
                {errors.claimNo && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.claimNo.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="tempRefNo"
                  className="text-gray-900 dark:text-slate-200"
                >
                  Temp. Ref. No.
                </Label>
                <Input
                  id="tempRefNo"
                  {...register("tempRefNo")}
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
                  <Label
                    htmlFor="insurer"
                    className="text-gray-900 dark:text-slate-200"
                  >
                    Select Insurer <span className="text-red-600">*</span>
                  </Label>
                  <Controller
                    name="insurer"
                    control={control}
                    rules={{ required: "Insurer selection is required" }}
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={async (value) => {
                          setInsurerSearch("");
                          setUnderwritingSearch("");
                          setDeputingSearch("");
                          console.log(
                            "[IntimationMisc] Insurer abbreviation selected:",
                            value,
                          );
                          field.onChange(value);

                          // Clear all deputing and underwriting office fields when insurer changes
                          console.log(
                            "[IntimationMisc] Clearing deputing office fields: deputingOffice, deputingOfficeName, deputingAddress",
                          );
                          setValue("deputingOffice", "");
                          setValue("deputingOfficeName", "");
                          setValue("deputingAddress", "");
                          console.log(
                            "[IntimationMisc] Clearing underwriting office fields: underwritingOffice, underwritingOfficeName, underwritingAddress",
                          );
                          setValue("underwritingOffice", "");
                          setValue("underwritingOfficeName", "");
                          setValue("underwritingAddress", "");
                          // Clear Redux deputing office state as well
                          console.log(
                            "[IntimationMisc] Clearing Redux deputing office state",
                          );
                          dispatch(clearSelectedDeputingOffice());

                          // Find the selected insurer and auto-populate insurer name
                          const selectedInsurer = insurerData.find(
                            (i) => i.abbreviation === value,
                          );
                          if (selectedInsurer) {
                            console.log(
                              "[IntimationMisc] Auto-populating insurer name:",
                              selectedInsurer.insurer,
                            );
                            setValue("insurerName", selectedInsurer.insurer);
                            setSelectedInsurerAbbreviation(
                              selectedInsurer.abbreviation,
                            );

                            // Call the reusable API function to fetch both office details
                            await fetchInsurerOfficeDetailsAPI(
                              selectedInsurer.abbreviation,
                            );
                          }
                        }}
                        disabled={isInsurerLoading}
                      >
                        <SelectTrigger className="w-full bg-gradient-to-r from-purple-700 to-indigo-700 text-white border-purple-800 hover:from-purple-800 hover:to-indigo-800 transition-all shadow-md">
                          <SelectValue
                            placeholder={
                              isInsurerLoading ? "Loading..." : "( By default )"
                            }
                          />
                        </SelectTrigger>
                        <SelectContent>
                          <div className="sticky top-0 z-10 bg-white dark:bg-slate-900 p-2 border-b" onPointerDown={(e) => e.stopPropagation()}>
                            <Input
                              value={insurerSearch}
                              onChange={(e) => setInsurerSearch(e.target.value)}
                              placeholder="Search insurer..."
                              className="h-9"
                              autoFocus
                            />
                          </div>
                          <SelectItem value="select">Select Insurer</SelectItem>
                          {insurerError ? (
                            <SelectItem value="error" disabled>
                              {insurerError}
                            </SelectItem>
                          ) : (
                            insurerData
                              .filter((insurer) => {
                                const search = insurerSearch.toLowerCase().trim();
                                if (!search) return true;
                                return (
                                  insurer.abbreviation?.toLowerCase().includes(search) ||
                                  insurer.insurer?.toLowerCase().includes(search)
                                );
                              })
                              .map((insurer) => (
                                <SelectItem
                                  key={insurer.abbreviation}
                                  value={insurer.abbreviation}
                                >
                                  {insurer.abbreviation} - {insurer.insurer}
                                </SelectItem>
                              ))
                          )}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.insurer && (
                    <p className="text-xs text-red-500 dark:text-red-400">
                      {errors.insurer.message}
                    </p>
                  )}
                  {insurerError && (
                    <p className="text-xs text-red-500 dark:text-red-400">
                      {insurerError}
                    </p>
                  )}
                </div>
                <div className="lg:col-span-5 space-y-2">
                  <Label
                    htmlFor="insurerName"
                    className="text-gray-900 dark:text-slate-200"
                  >
                    Insurer Name <span className="text-red-600">*</span>
                  </Label>
                  <Input
                    id="insurerName"
                    {...register("insurerName", {
                      required: "Insurer Name is required",
                    })}
                    readOnly
                    placeholder="Auto-populated when insurer is selected"
                    className="border-2 border-gray-400 dark:border-slate-600 bg-gray-300 dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-500 dark:placeholder:text-slate-500 cursor-not-allowed"
                  />
                  {errors.insurerName && (
                    <p className="text-xs text-red-500 dark:text-red-400">
                      {errors.insurerName.message}
                    </p>
                  )}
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
                      <Label
                        htmlFor="deputingOffice"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        Deputing Office
                      </Label>
                      <Controller
                        name="deputingOffice"
                        control={control}
                        render={({ field }) => (
                          <Select
                            value={field.value}
                            onValueChange={(value) => {
                              setDeputingSearch("");
                              console.log(
                                "[IntimationMisc] Deputing office code selected:",
                                value,
                              );
                              field.onChange(value);

                              // Find the selected office and auto-populate name and address
                              const selectedOffice = deputingOfficeData.find(
                                (o) => o.office_code === value,
                              );
                              if (selectedOffice) {
                                console.log(
                                  "[IntimationMisc] Auto-populating deputing office name:",
                                  selectedOffice.office_name,
                                );
                                console.log(
                                  "[IntimationMisc] Auto-populating deputing office address:",
                                  selectedOffice.address,
                                );
                                setValue(
                                  "deputingOfficeName",
                                  selectedOffice.office_name,
                                );
                                setValue(
                                  "deputingAddress",
                                  selectedOffice.address,
                                );

                                // Save selected deputing office to Redux with full details
                                console.log(
                                  "[IntimationMisc] === DISPATCHING SELECTED DEPUTING OFFICE TO REDUX ===",
                                );
                                console.log(
                                  "[IntimationMisc] Complete office data being saved:",
                                );
                                console.log(
                                  "[IntimationMisc]   - SR:",
                                  selectedOffice.sr,
                                );
                                console.log(
                                  "[IntimationMisc]   - Office Code:",
                                  selectedOffice.office_code,
                                );
                                console.log(
                                  "[IntimationMisc]   - Office Name:",
                                  selectedOffice.office_name,
                                );
                                console.log(
                                  "[IntimationMisc]   - Address:",
                                  selectedOffice.address,
                                );
                                console.log(
                                  "[IntimationMisc]   - City:",
                                  selectedOffice.city,
                                );
                                console.log(
                                  "[IntimationMisc]   - State:",
                                  selectedOffice.state,
                                );
                                console.log(
                                  "[IntimationMisc]   - State Code:",
                                  selectedOffice.state_code,
                                );
                                console.log(
                                  "[IntimationMisc]   - Pincode:",
                                  selectedOffice.pincode,
                                );
                                console.log(
                                  "[IntimationMisc]   - GSTN:",
                                  selectedOffice.gstn,
                                );
                                console.log(
                                  "[IntimationMisc]   - Insurer Abbreviation:",
                                  selectedOffice.insurer_abbreviation,
                                );
                                console.log(
                                  "[IntimationMisc]   - Insurer Name:",
                                  selectedOffice.insurer_name,
                                );
                                console.log(
                                  "[IntimationMisc] Full object being dispatched:",
                                  JSON.stringify(selectedOffice, null, 2),
                                );
                                dispatch(
                                  setSelectedDeputingOffice(selectedOffice),
                                );
                                console.log(
                                  "[IntimationMisc] === DISPATCH COMPLETE ===",
                                );
                              }
                            }}
                            disabled={
                              isDeputingLoading || !selectedInsurerAbbreviation
                            }
                          >
                            <SelectTrigger className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-700 hover:from-emerald-700 hover:to-teal-700 transition-all shadow-md">
                              <SelectValue
                                placeholder={
                                  isDeputingLoading
                                    ? "Loading offices..."
                                    : !selectedInsurerAbbreviation
                                      ? "Select insurer first"
                                      : "( By default )"
                                }
                              >
                                {field.value || ""}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              <div
                                className="p-2"
                                onKeyDown={(e) => e.stopPropagation()}
                                onPointerDown={(e) => e.stopPropagation()}
                              >
                                <Input
                                  value={deputingSearch}
                                  onChange={(e) =>
                                    setDeputingSearch(e.target.value)
                                  }
                                  placeholder="Search offices..."
                                  className="h-9"
                                  autoFocus
                                />
                              </div>
                              <SelectItem value="select">
                                Select Office
                              </SelectItem>
                              {deputingError ? (
                                <SelectItem value="error" disabled>
                                  {deputingError}
                                </SelectItem>
                              ) : (
                                deputingOfficeData
                                  .filter((office) => {
                                    const search = deputingSearch
                                      .toLowerCase()
                                      .trim();
                                    if (!search) return true;
                                    return (
                                      office.office_code
                                        ?.toLowerCase()
                                        .includes(search) ||
                                      office.office_name
                                        ?.toLowerCase()
                                        .includes(search)
                                    );
                                  })
                                  .map((office) => (
                                    <SelectItem
                                      key={`deputing-${office.office_code}`}
                                      value={office.office_code}
                                    >
                                      {office.office_code} -{" "}
                                      {office.office_name}
                                    </SelectItem>
                                  ))
                              )}
                            </SelectContent>
                          </Select>
                        )}
                      />
                      {deputingError && (
                        <p className="text-xs text-red-500 dark:text-red-400">
                          {deputingError}
                        </p>
                      )}
                    </div>
                    <div className="lg:col-span-4 space-y-2">
                      <Label
                        htmlFor="deputingOfficeName"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        Office Name
                      </Label>
                      <Input
                        id="deputingOfficeName"
                        {...register("deputingOfficeName")}
                        readOnly
                        placeholder="Auto-populated when office is selected"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-gray-300 dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-500 dark:placeholder:text-slate-500 cursor-not-allowed"
                      />
                    </div>
                    <div className="lg:col-span-6 space-y-2">
                      <Label
                        htmlFor="deputingAddress"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        Address
                      </Label>
                      <Input
                        id="deputingAddress"
                        {...register("deputingAddress")}
                        readOnly
                        placeholder="Auto-populated when office is selected"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-gray-300 dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-500 dark:placeholder:text-slate-500 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4">
                    <div className="lg:col-span-2 space-y-2">
                      <Label
                        htmlFor="underwritingOffice"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        Underwriting Office
                      </Label>
                      <Controller
                        name="underwritingOffice"
                        control={control}
                        render={({ field }) => (
                          <Select
                            value={field.value}
                            onValueChange={(value) => {
                              setUnderwritingSearch("");
                              console.log(
                                "[IntimationMisc] Underwriting office code selected:",
                                value,
                              );
                              field.onChange(value);

                              // Find the selected office and auto-populate name and address
                              const selectedOffice =
                                underwritingOfficeData.find(
                                  (o) => o.office_code === value,
                                );
                              if (selectedOffice) {
                                console.log(
                                  "[IntimationMisc] Auto-populating underwriting office name:",
                                  selectedOffice.office_name,
                                );
                                console.log(
                                  "[IntimationMisc] Auto-populating underwriting office address:",
                                  selectedOffice.address,
                                );
                                setValue(
                                  "underwritingOfficeName",
                                  selectedOffice.office_name,
                                );
                                setValue(
                                  "underwritingAddress",
                                  selectedOffice.address,
                                );
                              }
                            }}
                            disabled={
                              isUnderwritingLoading ||
                              !selectedInsurerAbbreviation
                            }
                          >
                            <SelectTrigger className="w-full bg-gradient-to-r from-amber-600 to-orange-600 text-white border-amber-700 hover:from-amber-700 hover:to-orange-700 transition-all shadow-md">
                              <SelectValue
                                placeholder={
                                  isUnderwritingLoading
                                    ? "Loading offices..."
                                    : !selectedInsurerAbbreviation
                                      ? "Select insurer first"
                                      : "( By default )"
                                }
                              >
                                {field.value || ""}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              <div
                                className="p-2"
                                onKeyDown={(e) => e.stopPropagation()}
                                onPointerDown={(e) => e.stopPropagation()}
                              >
                                <Input
                                  value={underwritingSearch}
                                  onChange={(e) =>
                                    setUnderwritingSearch(e.target.value)
                                  }
                                  placeholder="Search offices..."
                                  className="h-9"
                                  autoFocus
                                />
                              </div>
                              <SelectItem value="select">
                                Select Office
                              </SelectItem>
                              {underwritingError ? (
                                <SelectItem value="error" disabled>
                                  {underwritingError}
                                </SelectItem>
                              ) : (
                                underwritingOfficeData
                                  .filter((office) => {
                                    const search = underwritingSearch
                                      .toLowerCase()
                                      .trim();
                                    if (!search) return true;
                                    return (
                                      office.office_code
                                        ?.toLowerCase()
                                        .includes(search) ||
                                      office.office_name
                                        ?.toLowerCase()
                                        .includes(search)
                                    );
                                  })
                                  .map((office) => (
                                    <SelectItem
                                      key={`underwriting-${office.office_code}`}
                                      value={office.office_code}
                                    >
                                      {office.office_code} -{" "}
                                      {office.office_name}
                                    </SelectItem>
                                  ))
                              )}
                            </SelectContent>
                          </Select>
                        )}
                      />
                      {underwritingError && (
                        <p className="text-xs text-red-500 dark:text-red-400">
                          {underwritingError}
                        </p>
                      )}
                    </div>
                    <div className="lg:col-span-4 space-y-2">
                      <Label
                        htmlFor="underwritingOfficeName"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        Office Name
                      </Label>
                      <Input
                        id="underwritingOfficeName"
                        {...register("underwritingOfficeName")}
                        readOnly
                        placeholder="Auto-populated when office is selected"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-gray-300 dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-500 dark:placeholder:text-slate-500 cursor-not-allowed"
                      />
                    </div>
                    <div className="lg:col-span-6 space-y-2">
                      <Label
                        htmlFor="underwritingAddress"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        Address
                      </Label>
                      <Input
                        id="underwritingAddress"
                        {...register("underwritingAddress")}
                        readOnly
                        placeholder="Auto-populated when office is selected"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-gray-300 dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-500 dark:placeholder:text-slate-500 cursor-not-allowed"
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
                  <Label
                    htmlFor="insuredName"
                    className="text-gray-900 dark:text-slate-200"
                  >
                    Insured Name <span className="text-red-600">*</span>
                  </Label>
                  <Input
                    id="insuredName"
                    {...register("insuredName", {
                      required: "Insured Name is required",
                    })}
                    placeholder="e.g., Rajesh Kumar"
                    className={`border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100 ${watchedValues.insuredName ? "font-bold" : "font-normal"}`}
                  />
                  {errors.insuredName && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.insuredName.message}
                    </p>
                  )}
                </div>
                <div className="lg:col-span-3 space-y-2">
                  <Label
                    htmlFor="insuredMobile"
                    className="text-gray-900 dark:text-slate-200"
                  >
                    Mobile No.
                  </Label>
                  <Input
                    id="insuredMobile"
                    {...register("insuredMobile")}
                    placeholder="e.g., 9876543210"
                    className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                  />
                </div>
                <div className="lg:col-span-5 space-y-2">
                  <Label
                    htmlFor="insuredEmail"
                    className="text-gray-900 dark:text-slate-200"
                  >
                    E-mail
                  </Label>
                  <Input
                    id="insuredEmail"
                    type="email"
                    {...register("insuredEmail")}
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
                      <Label
                        htmlFor="insuredAddress"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        Address
                      </Label>
                      <Input
                        id="insuredAddress"
                        {...register("insuredAddress")}
                        placeholder="e.g., 123, Main Street, City, State - PIN"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
                    <div className="space-y-2">
                      <Label
                        htmlFor="insuredPAN"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        PAN
                      </Label>
                      <Input
                        id="insuredPAN"
                        {...register("insuredPAN")}
                        placeholder="e.g., ABCDE1234F"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="insuredAadhaar"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        AADHAAR
                      </Label>
                      <Input
                        id="insuredAadhaar"
                        {...register("insuredAadhaar")}
                        placeholder="e.g., 1234 5678 9012"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="insuredGSTN"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        GSTN (if any)
                      </Label>
                      <Input
                        id="insuredGSTN"
                        {...register("insuredGSTN")}
                        placeholder="e.g., 07ABCDE1234F1Z5"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
                    <div className="space-y-2">
                      <Label
                        htmlFor="insuredAccountNo"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        Account No
                      </Label>
                      <Input
                        id="insuredAccountNo"
                        {...register("insuredAccountNo")}
                        placeholder="e.g., 1234567890123456"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="insuredBankName"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        Bank Name
                      </Label>
                      <Input
                        id="insuredBankName"
                        {...register("insuredBankName")}
                        placeholder="e.g., State Bank of India"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="insuredIFSC"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        IFSC
                      </Label>
                      <Input
                        id="insuredIFSC"
                        {...register("insuredIFSC")}
                        placeholder="e.g., SBIN0001234"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-gray-400 dark:placeholder:text-slate-500 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Separator className="my-6 dark:bg-slate-700" />

            {/* Expected Date, Estimated and Expected Provisional Amount Section */}
            {/* <div className="py-3">
              <div className="grid grid-cols-1 grid-cols-3 gap-4 lg:gap-6">
                <div className="space-y-2">
                  <Label htmlFor="estimateDate" className="block text-center text-gray-900 dark:text-slate-200">Expected Date</Label>
                  <Input
                    id="estimateDate"
                    type="date"
                    {...register('estimateDate', {
                      validate: validateDateString,
                      // onChange: handleDateMask
                    })}
                    className={`border-2 text-center transition-colors bg-orange-100 dark:bg-orange-950/30 ${errors.estimateDate ? 'border-red-500 bg-red-50' : 'border-orange-400 dark:border-orange-600'
                      } hover:border-orange-500 dark:hover:border-orange-500 text-gray-900 dark:text-slate-100`}
                  />
                  {errors.estimateDate && (
                    <p className="text-red-500 text-xs text-center font-medium mt-1">{errors.estimateDate.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="estimatedAmount" className="block text-center text-gray-900 dark:text-slate-200">Expected Amount</Label>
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
                  <Label htmlFor="provisionalAmount" className="block text-center text-gray-900 dark:text-slate-200">Expected Provisional Amount</Label>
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
            </div> */}
            <div className="py-3">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label
                    htmlFor="estimatedAmount"
                    className="block text-center text-gray-900 dark:text-slate-200"
                  >
                    Claimed/Estimated Amount
                  </Label>
                  <Input
                    id="estimatedAmount"
                    type="number"
                    step="0.01"
                    {...register("estimatedAmount", { valueAsNumber: true })}
                    placeholder="e.g., 50000.00"
                    className="border-2 text-center bg-orange-100 dark:bg-orange-950/30 border-orange-400 dark:border-orange-600"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="provisionalAmount"
                    className="block text-center text-gray-900 dark:text-slate-200"
                  >
                    Expected Provisional Amount
                  </Label>
                  <Input
                    id="provisionalAmount"
                    type="number"
                    step="0.01"
                    {...register("provisionalAmount", { valueAsNumber: true })}
                    placeholder="e.g., 35000.00"
                    className="border-2 text-center bg-orange-100 dark:bg-orange-950/30 border-orange-400 dark:border-orange-600"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="estimateDate"
                    className="block text-center text-gray-900 dark:text-slate-200"
                  >
                    Expected Settlement Date
                  </Label>
                  <Input
                    id="estimateDate"
                    type="date"
                    {...register("estimateDate", {
                      validate: validateDateString,
                    })}
                    className={`border-2 text-center transition-colors bg-orange-100 dark:bg-orange-950/30 ${
                      errors.estimateDate
                        ? "border-red-500 bg-red-50"
                        : "border-orange-400 dark:border-orange-600"
                    } hover:border-orange-500 dark:hover:border-orange-500 text-gray-900 dark:text-slate-100`}
                  />
                </div>
              </div>
            </div>
            <Separator className="my-6 dark:bg-slate-700" />

            {/* Workshop Section - Collapsible */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-end">
                <div className="lg:col-span-4 space-y-2">
                  <Label
                    htmlFor="workshopName"
                    className="text-gray-900 dark:text-slate-200"
                  >
                    Reinstatement With, If any?
                  </Label>
                  <Input
                    id="workshopName"
                    {...register("workshopName")}
                    placeholder="e.g., Identity"
                    className="border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-cyan-500 dark:placeholder:text-cyan-700 text-gray-900 dark:text-slate-100"
                  />
                </div>
                <div className="lg:col-span-3 space-y-2">
                  <Label
                    htmlFor="workshopMobile"
                    className="text-gray-900 dark:text-slate-200"
                  >
                    Mobile No.
                  </Label>
                  <Input
                    id="workshopMobile"
                    {...register("workshopMobile")}
                    placeholder="e.g., 9876543210"
                    className="border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-cyan-500 dark:placeholder:text-cyan-700 text-gray-900 dark:text-slate-100"
                  />
                </div>
                <div className="lg:col-span-4 space-y-2">
                  <Label
                    htmlFor="workshopEmail"
                    className="text-gray-900 dark:text-slate-200"
                  >
                    E-mail
                  </Label>
                  <Input
                    id="workshopEmail"
                    type="email"
                    {...register("workshopEmail")}
                    placeholder="e.g., abc@example.com"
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
                      <Label
                        htmlFor="workshopAddress"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        Address
                      </Label>
                      <Input
                        id="workshopAddress"
                        {...register("workshopAddress")}
                        placeholder="e.g., Plot No. 123, Industrial Area, City"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-cyan-500 dark:placeholder:text-cyan-700 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
                    <div className="space-y-2">
                      <Label
                        htmlFor="workshopPinCode"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        Pin Code
                      </Label>
                      <Input
                        id="workshopPinCode"
                        {...register("workshopPinCode")}
                        placeholder="e.g., 110001"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-cyan-500 dark:placeholder:text-cyan-700 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="workshopGSTN"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        GSTN (if any)
                      </Label>
                      <Input
                        id="workshopGSTN"
                        {...register("workshopGSTN")}
                        placeholder="e.g., 09ABCDE1234F1Z5"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-cyan-500 dark:placeholder:text-cyan-700 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="workshopType"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        Workshop Type
                      </Label>
                      <Controller
                        name="workshopType"
                        control={control}
                        render={({ field }) => (
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger className="w-full border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors text-gray-900 dark:text-slate-100">
                              <SelectValue placeholder="Select Type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="dealer">Dealer</SelectItem>
                              <SelectItem value="authorized">
                                Authorized
                              </SelectItem>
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
                      <Label
                        htmlFor="workshopAccountNo"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        Account No
                      </Label>
                      <Input
                        id="workshopAccountNo"
                        {...register("workshopAccountNo")}
                        placeholder="e.g., 1234567890123456"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-cyan-500 dark:placeholder:text-cyan-700 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="workshopBankName"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        Bank Name
                      </Label>
                      <Input
                        id="workshopBankName"
                        {...register("workshopBankName")}
                        placeholder="e.g., HDFC Bank"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-cyan-500 dark:placeholder:text-cyan-700 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="workshopIFSC"
                        className="text-gray-900 dark:text-slate-200"
                      >
                        IFSC
                      </Label>
                      <Input
                        id="workshopIFSC"
                        {...register("workshopIFSC")}
                        placeholder="e.g., HDFC0001234"
                        className="border-2 border-gray-400 dark:border-slate-600 bg-cyan-100 dark:bg-cyan-950/30 hover:border-gray-500 dark:hover:border-slate-500 transition-colors placeholder:text-cyan-500 dark:placeholder:text-cyan-700 text-gray-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Separator className="my-6 dark:bg-slate-700" />

            {/* Duplicate Case Alert Dialog */}
            <AlertDialog
              open={showDuplicateAlert}
              onOpenChange={setShowDuplicateAlert}
            >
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
            <AlertDialog
              open={showProximityAlert}
              onOpenChange={setShowProximityAlert}
            >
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

            {/* Success Dialog */}
            <AlertDialog open={showSuccessDialog}>
              <AlertDialogContent
                className="max-w-md"
                onEscapeKeyDown={(e) => e.preventDefault()}
                onPointerDownOutside={(e) => e.preventDefault()}
              >
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2 text-green-600 dark:text-green-400">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Success!
                  </AlertDialogTitle>
                  <AlertDialogDescription className="space-y-3 text-gray-700 dark:text-slate-300">
                    <p className="font-medium text-base">
                      New intimation created successfully!
                    </p>
                    <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg p-4">
                      <p className="text-sm text-gray-600 dark:text-slate-400 mb-1">
                        Reference Number:
                      </p>
                      <p className="text-lg font-bold text-green-700 dark:text-green-400 font-mono tracking-wide">
                        {savedReferenceNo}
                      </p>
                    </div>
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogAction
                    onClick={() => {
                      console.log(
                        "[FireIntimation] Navigating to Fire dashboard", //abhi
                      );
                      setShowSuccessDialog(false);
                      navigate("/misc/dashboard?type=fire"); //abhi
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white w-full"
                  >
                    Go to Dashboard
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
                  <Label
                    htmlFor="branch"
                    className="text-gray-900 dark:text-slate-200"
                  >
                    Branch <span className="text-red-600">*</span>
                  </Label>
                  <Controller
                    name="branch"
                    control={control}
                    rules={{ required: "Branch selection is required" }}
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={(value) => {
                          console.log(
                            "[IntimationMisc] Branch selected:",
                            value,
                          );
                          field.onChange(value);

                          // Clear all surveyor fields when branch changes
                          console.log(
                            "[IntimationMisc] Clearing surveyor fields: surveyor, surveyorMobile, surveyorEmail",
                          );
                          setValue("surveyor", "");
                          setValue("surveyorMobile", "");
                          setValue("surveyorEmail", "");
                          setSelectedSurveyorRegId(null);
                          console.log(
                            "[IntimationMisc] Surveyor regId reset to null",
                          );

                          // Clear all back officer fields when branch changes
                          console.log(
                            "[IntimationMisc] Clearing back officer fields: backOfficer, backOfficerMobile, backOfficerEmail",
                          );
                          setValue("backOfficer", "");
                          setValue("backOfficerMobile", "");
                          setValue("backOfficerEmail", "");
                          setSelectedBackOfficerRegId(null);
                          console.log(
                            "[IntimationMisc] Back officer regId reset to null",
                          );

                          // Find the selected branch and get its ID
                          const selectedBranch = branchMasterData.find(
                            (b) => b.branchName === value,
                          );
                          if (selectedBranch) {
                            console.log(
                              "[IntimationMisc] Selected branch ID:",
                              selectedBranch.branchGenId,
                            );
                            setSelectedBranchId(selectedBranch.branchGenId);
                            // Fetch users for this branch
                            fetchUsersByBranch(selectedBranch.branchGenId);
                          }
                        }}
                        disabled={isBranchLoading}
                      >
                        <SelectTrigger className="w-full border-2 border-blue-800 bg-blue-800 text-white hover:bg-blue-900 transition-colors">
                          <SelectValue
                            placeholder={
                              isBranchLoading
                                ? "Loading branches..."
                                : "Select Branch"
                            }
                          />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="select">Select Branch</SelectItem>
                          {branchError ? (
                            <SelectItem value="error" disabled>
                              {branchError}
                            </SelectItem>
                          ) : (
                            branchMasterData.map((branch) => (
                              <SelectItem
                                key={branch.branchGenId}
                                value={branch.branchName}
                              >
                                {branch.branchName}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.branch && (
                    <p className="text-xs text-red-500 dark:text-red-400">
                      {errors.branch.message}
                    </p>
                  )}
                  {branchError && (
                    <p className="text-xs text-red-500 dark:text-red-400">
                      {branchError}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="surveyorName"
                    className="text-gray-900 dark:text-slate-200"
                  >
                    Surveyor Name <span className="text-red-600">*</span>
                  </Label>
                  <Controller
                    name="surveyor"
                    control={control}
                    rules={{ required: "Surveyor selection is required" }}
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={(value) => {
                          console.log(
                            "[IntimationMisc] Surveyor selected:",
                            value,
                          );
                          field.onChange(value);

                          // Find the selected surveyor and auto-populate email and phone
                          const selectedSurveyor = surveyorData.find(
                            (s) => s.fullName === value,
                          );
                          if (selectedSurveyor) {
                            console.log(
                              "[IntimationMisc] Auto-populating surveyor email:",
                              selectedSurveyor.emailId,
                            );
                            console.log(
                              "[IntimationMisc] Auto-populating surveyor mobile:",
                              selectedSurveyor.phoneNo,
                            );
                            console.log(
                              "[IntimationMisc] Storing surveyor regId:",
                              selectedSurveyor.regId,
                            );
                            setValue("surveyorEmail", selectedSurveyor.emailId);
                            setValue(
                              "surveyorMobile",
                              selectedSurveyor.phoneNo.toString(),
                            );
                            setSelectedSurveyorRegId(selectedSurveyor.regId);
                            console.log(
                              "[IntimationMisc] ✅ Surveyor mobile field updated successfully",
                            );
                          }
                        }}
                        disabled={isSurveyorLoading || !selectedBranchId}
                      >
                        <SelectTrigger className="w-full border-2 border-teal-600 bg-teal-100 text-teal-900 hover:border-teal-700 transition-colors">
                          <SelectValue
                            placeholder={
                              isSurveyorLoading
                                ? "Loading surveyors..."
                                : !selectedBranchId
                                  ? "Select branch first"
                                  : "Select Surveyor"
                            }
                          />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="select">
                            Select Surveyor
                          </SelectItem>
                          {surveyorError ? (
                            <SelectItem value="error" disabled>
                              {surveyorError}
                            </SelectItem>
                          ) : (
                            surveyorData.map((surveyor) => (
                              <SelectItem
                                key={`surveyor-${surveyor.regId}`}
                                value={surveyor.fullName}
                              >
                                {surveyor.fullName}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.surveyor && (
                    <p className="text-xs text-red-500 dark:text-red-400">
                      {errors.surveyor.message}
                    </p>
                  )}
                  {surveyorError && (
                    <p className="text-xs text-red-500 dark:text-red-400">
                      {surveyorError}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="surveyorMobile"
                    className="text-gray-900 dark:text-slate-200"
                  >
                    Surveyor Mobile
                  </Label>
                  <Input
                    id="surveyorMobile"
                    {...register("surveyorMobile")}
                    placeholder="e.g., 9876543210"
                    className="border-2 border-gray-400 dark:border-slate-600 bg-gray-200 dark:bg-slate-900 text-gray-900 dark:text-slate-100 placeholder:text-gray-500 dark:placeholder:text-slate-500 hover:border-gray-500 dark:hover:border-slate-500 transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="surveyorEmail"
                    className="text-gray-900 dark:text-slate-200"
                  >
                    Surveyor Email
                  </Label>
                  <Input
                    id="surveyorEmail"
                    type="email"
                    {...register("surveyorEmail")}
                    readOnly
                    placeholder="Auto-populated when surveyor is selected"
                    className="border-2 border-gray-400 dark:border-slate-600 bg-gray-300 dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-500 dark:placeholder:text-slate-500 cursor-not-allowed"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="backOfficer"
                    className="text-gray-900 dark:text-slate-200"
                  >
                    Back Officer <span className="text-red-600">*</span>
                  </Label>
                  <Controller
                    name="backOfficer"
                    control={control}
                    rules={{ required: "Back Officer selection is required" }}
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={(value) => {
                          console.log(
                            "[IntimationMisc] Back Officer selected:",
                            value,
                          );
                          field.onChange(value);

                          // Find the selected back officer and auto-populate email and phone
                          const selectedOfficer = backOfficeData.find(
                            (o) => o.fullName === value,
                          );
                          if (selectedOfficer) {
                            console.log(
                              "[IntimationMisc] Auto-populating back officer email:",
                              selectedOfficer.emailId,
                            );
                            console.log(
                              "[IntimationMisc] Auto-populating back officer mobile:",
                              selectedOfficer.phoneNo,
                            );
                            console.log(
                              "[IntimationMisc] Storing back officer regId:",
                              selectedOfficer.regId,
                            );
                            setValue(
                              "backOfficerEmail",
                              selectedOfficer.emailId,
                            );
                            setValue(
                              "backOfficerMobile",
                              selectedOfficer.phoneNo.toString(),
                            );
                            setSelectedBackOfficerRegId(selectedOfficer.regId);
                            console.log(
                              "[IntimationMisc] ✅ Back officer mobile field updated successfully",
                            );
                          }
                        }}
                        disabled={isBackOfficeLoading || !selectedBranchId}
                      >
                        <SelectTrigger className="w-full border-2 border-teal-600 bg-teal-100 text-teal-900 hover:border-teal-700 transition-colors">
                          <SelectValue
                            placeholder={
                              isBackOfficeLoading
                                ? "Loading officers..."
                                : !selectedBranchId
                                  ? "Select branch first"
                                  : "Select Back Officer"
                            }
                          />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="select">
                            Select Back Officer
                          </SelectItem>
                          {backOfficeError ? (
                            <SelectItem value="error" disabled>
                              {backOfficeError}
                            </SelectItem>
                          ) : (
                            backOfficeData.map((officer) => (
                              <SelectItem
                                key={`backoffice-${officer.regId}`}
                                value={officer.fullName}
                              >
                                {officer.fullName}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.backOfficer && (
                    <p className="text-xs text-red-500 dark:text-red-400">
                      {errors.backOfficer.message}
                    </p>
                  )}
                  {backOfficeError && (
                    <p className="text-xs text-red-500 dark:text-red-400">
                      {backOfficeError}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="backOfficerMobile"
                    className="text-gray-900 dark:text-slate-200"
                  >
                    Back Officer Mobile
                  </Label>
                  <Input
                    id="backOfficerMobile"
                    {...register("backOfficerMobile")}
                    placeholder="e.g., 9988776655"
                    className="border-2 border-gray-400 dark:border-slate-600 bg-gray-200 dark:bg-slate-900 text-gray-900 dark:text-slate-100 placeholder:text-gray-500 dark:placeholder:text-slate-500 hover:border-gray-500 dark:hover:border-slate-500 transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="backOfficerEmail"
                    className="text-gray-900 dark:text-slate-200"
                  >
                    Back Officer Email
                  </Label>
                  <Input
                    id="backOfficerEmail"
                    type="email"
                    {...register("backOfficerEmail")}
                    readOnly
                    placeholder="Auto-populated when back officer is selected"
                    className="border-2 border-gray-400 dark:border-slate-600 bg-gray-300 dark:bg-slate-800 text-gray-900 dark:text-slate-100 placeholder:text-gray-500 dark:placeholder:text-slate-500 cursor-not-allowed"
                  />
                </div>

                {/* Save/Edit Buttons */}
                <div className="pt-2 flex gap-2">
                  {isCommentEditMode ? (
                    <Button
                      type="button"
                      onClick={() => setIsCommentEditMode(false)}
                      className="flex-1 bg-green-800 hover:bg-green-900 text-white transition-all shadow-md hover:shadow-lg"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Save
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      onClick={() => setIsCommentEditMode(true)}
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
                <h3 className="text-gray-800 dark:text-slate-200 font-semibold">
                  Comments & Notes
                </h3>
                <span className="text-sm text-gray-500 dark:text-slate-400 bg-gray-100 dark:bg-slate-700 px-2 py-1 rounded">
                  {oldComments.length + newComments.length} notes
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
                  <div
                    className={`absolute bottom-2 right-2 text-xs ${newComment.length > 450 ? "text-orange-500" : newComment.length > 480 ? "text-red-500" : "text-gray-400 dark:text-slate-500"}`}
                  >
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

              {/* Comments List - Show both old (from API) and new (user-added) comments */}
              {(oldComments.length > 0 || newComments.length > 0) && (
                <div className="mt-5 space-y-3 max-h-80 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-slate-600">
                  {/* Old Comments from API - Cannot be deleted */}
                  {oldComments.map((comment, index) => (
                    <div
                      key={`old-${index}`}
                      className="relative border-l-4 border-gray-400 dark:border-gray-500 bg-gradient-to-r from-gray-50 to-gray-25 dark:from-gray-900/30 dark:to-gray-800/20 p-3 rounded-r shadow-sm"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800/50 px-2 py-1 rounded">
                          Previous Note #{index + 1}
                          {comment.createdBy && (
                            <span className="ml-1">• {comment.createdBy}</span>
                          )}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-slate-400">
                          {comment.createdDtm}
                        </span>
                      </div>
                      <p className="text-gray-700 dark:text-slate-300 whitespace-pre-wrap break-words leading-relaxed">
                        {comment.text}
                      </p>
                    </div>
                  ))}

                  {/* New Comments added by user - Can be deleted */}
                  {newComments.map((comment, index) => (
                    <div
                      key={`new-${index}`}
                      className="relative border-l-4 border-blue-500 dark:border-blue-400 bg-gradient-to-r from-blue-50 to-blue-25 dark:from-blue-950/30 dark:to-blue-900/20 p-3 rounded-r shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/50 px-2 py-1 rounded">
                          New Note #{index + 1}
                          {comment.createdBy && (
                            <span className="ml-1">• {comment.createdBy}</span>
                          )}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500 dark:text-slate-400">
                            {comment.timestamp}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveComment(index)}
                            className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded p-1 transition-all"
                            title="Remove this comment"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-gray-700 dark:text-slate-300 whitespace-pre-wrap break-words leading-relaxed">
                        {comment.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {oldComments.length === 0 && newComments.length === 0 && (
                <div className="mt-5 text-center text-gray-400 dark:text-slate-500 py-8 border-2 border-dashed border-gray-200 dark:border-slate-600 rounded">
                  <p className="text-sm">No notes added yet</p>
                  <p className="text-xs mt-1">Add your first note above</p>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons - always appears at the bottom */}
          <div className="w-full order-3 lg:col-span-full">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-slate-700 p-4 sm:p-6">
              <div
  className={`flex flex-col sm:flex-row gap-3 lg:gap-4 ${
    readOnly ? "sm:justify-end" : "justify-between"
  }`}
>
                {!readOnly && (
                <Button
                  type="button"
                  variant="outline"
                  className="px-6 sm:px-8 order-2 sm:order-1 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                >
                  Exit
                </Button>)}
                <div className={`flex flex-col sm:flex-row gap-2 lg:gap-3 order-1 sm:order-2 ${readOnly ? "sm:ml-auto" : ""}`}>
                  {!readOnly && (
                  <Button
                    type="button"
                    onClick={() => {
                      console.log(
                        "[IntimationMisc] ========== RESET BUTTON CLICKED ==========",
                      );
                      console.log(
                        "[IntimationMisc] isCreateNewCase:",
                        isCreateNewCase,
                      );
                      console.log(
                        "[IntimationMisc] originalFormData:",
                        originalFormData,
                      );
                      console.log(
                        "[IntimationMisc] originalFormData exists:",
                        !!originalFormData,
                      );

                      // Use originalFormData if it exists, otherwise use defaultIntimationData
                      const resetData =
                        originalFormData || defaultIntimationData;

                      console.log(
                        "[IntimationMisc] Resetting form to:",
                        originalFormData
                          ? "original API/saved data"
                          : "default empty data",
                      );
                      console.log(
                        "[IntimationMisc] Reset data sample (first 5 fields):",
                        {
                          nonMotorType: resetData.nonMotorType,
                          surveyType: resetData.surveyType,
                          policyNo: resetData.policyNo,
                          claimNo: resetData.claimNo,
                          insuredName: resetData.insuredName,
                        },
                      );

                      reset(resetData);

                      // Also reset new comments to empty when resetting form
                      setNewComments([]);
                      console.log(
                        "[IntimationMisc] Form reset complete, new comments cleared",
                      );
                      console.log(
                        "[IntimationMisc] ========== RESET COMPLETE ==========",
                      );
                    }}
                    variant="outline"
                    className="px-6 sm:px-8 border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 transition-all"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset Form
                  </Button>
                  )}
                  <Button
                  type={isTempReference ? "button" : "submit"}
                  onClick={
                    isTempReference
                    ? handleCreateNewReference: undefined
                  }
                  disabled={isSubmitting}
                  className={`text-white px-6 sm:px-8 transition-all shadow-md hover:shadow-lg ${
                  isSubmitting
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-orange-700 hover:bg-orange-800"
                  }`}
                  >
                  {isSubmitting
                    ? "Creating..."
                    : isTempReference
                    ? "Create Claim Reference"
                    : isCreateNewCase
                    ? "Create Claim Reference"
                    : "Save Changes"}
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



