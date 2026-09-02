import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  FileText,
  Info,
  RotateCcw,
  Save,
  FileDown,
  FileUp,
  Beef,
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
  sampleIntimationData,
  sampleFormData,
} from "../../MISC_DUMMY_DATA/IncidentDetailDummyData";

// ==================== EXPORTED TYPES ====================

/**
 * Intimation Data Interface
 * Read-only fields populated from external source (API/database)
 */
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
  // Additional Details fields (16-30)
  financeBank: string;
  policyType: string;
  subjectMatter: string;
  endorsement: string;
  totalSumInsured: string;
  relevantSumInsured: string;
  proposalAssetSrNo: string;
  lossRevealedDate: string;
  personAtLoss: string;
  witnessAtLoss: string;
  surveyLocation: string;
  representativeAtSurvey: string;
  firStatus: string;
  otherAuthority: string;
  purposeOfLivestock: string;
  numberOfLivestock: string;

  // Livestock/Cattle Detail fields (31-54)
  healthCertificateDate: string;
  healthCertificateNo: string;
  valueInHealthCertificate: string;
  treatmentByDoctor: string;
  diseaseStartOn: string;
  treatmentDetails: string;
  postMortemHeldBy: string;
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
}

// ==================== DEFAULT VALUES ====================

// Use imported dummy data as defaults
const defaultIntimationData: IntimationData = sampleIntimationData;

const defaultFormData: FormData = {
  financeBank: "",
  policyType: "",
  subjectMatter: "",
  endorsement: "",
  totalSumInsured: "",
  relevantSumInsured: "",
  proposalAssetSrNo: "",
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
  // Merge with imported sample form data
  ...sampleFormData,
};

// ==================== MAIN COMPONENT ====================

export function IncidentDetail({
  intimationData,
  initialFormData,
  onSave,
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
  // Use provided intimationData or fall back to defaults
  const currentIntimationData = intimationData || defaultIntimationData;

  // Form state management
  const [formData, setFormData] = useState<FormData>({
    ...defaultFormData,
    ...initialFormData,
  });

  // UI state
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

  // Progress tracking
  const [overallProgress, setOverallProgress] = useState(0);
  const [additionalProgress, setAdditionalProgress] = useState(0);
  const [livestockProgress, setLivestockProgress] = useState(0);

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
    "diseaseStartOn",
    "treatmentDetails",
    "postMortemHeldBy",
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

  // Calculate progress whenever form data changes
  useEffect(() => {
    calculateProgress();
  }, [formData]);

  // Notify parent component of data changes
  useEffect(() => {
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
    // Calculate Additional Details progress
    let additionalFilled = 0;
    additionalFields.forEach((field) => {
      if (formData[field].trim() !== "") {
        additionalFilled++;
      }
    });
    const additionalPct = Math.round(
      (additionalFilled / additionalFields.length) * 100,
    );
    setAdditionalProgress(additionalPct);

    // Calculate Livestock/Cattle Details progress
    let livestockFilled = 0;
    livestockFields.forEach((field) => {
      if (formData[field].trim() !== "") {
        livestockFilled++;
      }
    });
    const livestockPct = Math.round(
      (livestockFilled / livestockFields.length) * 100,
    );
    setLivestockProgress(livestockPct);

    // Calculate overall progress (including intimation which is always 100%)
    const totalFields = additionalFields.length + livestockFields.length + 15; // 15 intimation fields
    const totalFilled = additionalFilled + livestockFilled + 15; // Intimation always filled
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

  /**
   * Reset Form Handler
   * Clears all editable fields (preserves intimation data)
   */
  const handleReset = () => {
    const resetMessage =
      confirmationMessages.reset ||
      "Are you sure you want to reset the form? All entered data will be lost.";

    if (confirm(resetMessage)) {
      const resetData: Partial<FormData> = {};
      [...additionalFields, ...livestockFields].forEach((field) => {
        resetData[field] = "";
      });
      setFormData((prev) => ({ ...prev, ...resetData }));

      if (onReset) {
        onReset(true);
      }
    } else if (onReset) {
      onReset(false);
    }
  };

  /**
   * Save/Submit Handler
   */
  const handleSave = () => {
    const isComplete = overallProgress === 100;

    // Structure the complete form data for API submission (camelCase keys, no spaces)
    const apiPayload = {
      intimationFields: {
        department: currentIntimationData.department,
        nonMotorType: currentIntimationData.nonMotorType,
        surveyType: currentIntimationData.surveyType,
        dateOfIntimation: currentIntimationData.dateOfIntimation,
        dateOfLoss: currentIntimationData.dateOfLoss,
        placeOfLoss: currentIntimationData.placeOfLoss,
        assetDetail: currentIntimationData.assetDetail,
        insurerName: currentIntimationData.insurerName,
        insuredName: currentIntimationData.insuredName,
        mobileNo: currentIntimationData.mobileNo,
        estimatedLossAmount: currentIntimationData.estimatedLossAmount,
        provisionalAmount: currentIntimationData.provisionalAmount,
        reinstatementWith: currentIntimationData.reinstatementWith,
        reinstatementMobile: currentIntimationData.reinstatementMobile,
        reinstatementEmail: currentIntimationData.reinstatementEmail,
      },
      additionalDetails: {
        financeBank: formData.financeBank,
        policyType: formData.policyType,
        subjectMatter: formData.subjectMatter,
        endorsement: formData.endorsement,
        totalSumInsured: formData.totalSumInsured,
        relevantSumInsured: formData.relevantSumInsured,
        proposalAssetSrNo: formData.proposalAssetSrNo,
        lossRevealedDate: formData.lossRevealedDate,
        personAtLoss: formData.personAtLoss,
        witnessAtLoss: formData.witnessAtLoss,
        surveyLocation: formData.surveyLocation,
        representativeAtSurvey: formData.representativeAtSurvey,
        firStatus: formData.firStatus,
        otherAuthority: formData.otherAuthority,
        purposeOfLivestock: formData.purposeOfLivestock,
        numberOfLivestock: formData.numberOfLivestock,
      },
      livestockCattleDetail: {
        healthCertificateDate: formData.healthCertificateDate,
        healthCertificateNo: formData.healthCertificateNo,
        valueInHealthCertificate: formData.valueInHealthCertificate,
        treatmentByDoctor: formData.treatmentByDoctor,
        diseaseStartOn: formData.diseaseStartOn,
        treatmentDetails: formData.treatmentDetails,
        postMortemHeldBy: formData.postMortemHeldBy,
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
        milkAtStart: formData.milkAtStart,
        milk2MonthBefore: formData.milk2MonthBefore,
        milkAtDeath: formData.milkAtDeath,
        valuationByDoctor: formData.valuationByDoctor,
        marketValueAtLoss: formData.marketValueAtLoss,
        disposalMethod: formData.disposalMethod,
        causeOfLossByDoctor: formData.causeOfLossByDoctor,
      },
      metadata: {
        isComplete,
        overallProgress,
        additionalProgress,
        livestockProgress,
        submittedAt: new Date().toISOString(),
      },
    };

    // Console log the API-ready JSON
    console.log("=== INCIDENT DETAIL FORM DATA (API PAYLOAD) ===");
    console.log(JSON.stringify(apiPayload, null, 2));
    console.log("================================================");

    // Also log the object for easier inspection
    console.log("API Payload Object:", apiPayload);

    if (onSave) {
      onSave(formData, isComplete, overallProgress);
    } else {
      // Default behavior if no callback provided
      if (isComplete) {
        const message =
          confirmationMessages.saveComplete ||
          "Form completed successfully! Data ready for processing.";
        alert(message);
      } else {
        const message =
          confirmationMessages.saveIncomplete ||
          `Form is ${overallProgress}% complete. Please fill all required fields.`;
        alert(message);
      }
    }
  };

  /**
   * CSV Download Handler
   * Generates and downloads form data as CSV file
   */
  const handleDownloadCSV = () => {
    try {
      // CSV header
      const headers = ["Section", "Sr. No.", "Field Name", "Value"];

      // Intimation Fields (1-15) - Auto-populated data
      const intimationRows = [
        [
          "INTIMATION FIELDS",
          "1",
          "Department",
          currentIntimationData.department || "—",
        ],
        [
          "INTIMATION FIELDS",
          "2",
          "Non-Motor Type",
          currentIntimationData.nonMotorType || "—",
        ],
        [
          "INTIMATION FIELDS",
          "3",
          "Survey Type",
          currentIntimationData.surveyType || "—",
        ],
        [
          "INTIMATION FIELDS",
          "4",
          "Date of Intimation",
          currentIntimationData.dateOfIntimation || "—",
        ],
        [
          "INTIMATION FIELDS",
          "5",
          "Date of Loss",
          currentIntimationData.dateOfLoss || "—",
        ],
        [
          "INTIMATION FIELDS",
          "6",
          "Place of Loss",
          currentIntimationData.placeOfLoss || "—",
        ],
        [
          "INTIMATION FIELDS",
          "7",
          "Asset Detail",
          currentIntimationData.assetDetail || "—",
        ],
        [
          "INTIMATION FIELDS",
          "8",
          "Insurer Name",
          currentIntimationData.insurerName || "—",
        ],
        [
          "INTIMATION FIELDS",
          "9",
          "Insured Name",
          currentIntimationData.insuredName || "—",
        ],
        [
          "INTIMATION FIELDS",
          "10",
          "Mobile No",
          currentIntimationData.mobileNo || "—",
        ],
        [
          "INTIMATION FIELDS",
          "11",
          "Estimated Loss Amount",
          currentIntimationData.estimatedLossAmount || "—",
        ],
        [
          "INTIMATION FIELDS",
          "12",
          "Provisional Amount",
          currentIntimationData.provisionalAmount || "—",
        ],
        [
          "INTIMATION FIELDS",
          "13",
          "Reinstatement With",
          currentIntimationData.reinstatementWith || "—",
        ],
        [
          "INTIMATION FIELDS",
          "14",
          "Reinstatement Mobile",
          currentIntimationData.reinstatementMobile || "—",
        ],
        [
          "INTIMATION FIELDS",
          "15",
          "Reinstatement Email",
          currentIntimationData.reinstatementEmail || "—",
        ],
      ];

      // Additional Details (16-30)
      const additionalRows = [
        [
          "ADDITIONAL DETAILS",
          "16",
          "Finance/Bank ?",
          formData.financeBank || "",
        ],
        [
          "ADDITIONAL DETAILS",
          "17",
          "Type of Policy",
          formData.policyType || "",
        ],
        [
          "ADDITIONAL DETAILS",
          "18",
          "Subject Matter (Asset)",
          formData.subjectMatter || "",
        ],
        [
          "ADDITIONAL DETAILS",
          "19",
          "Endorsement, if any?",
          formData.endorsement || "",
        ],
        [
          "ADDITIONAL DETAILS",
          "20",
          "Total Sum Insured",
          formData.totalSumInsured || "",
        ],
        [
          "ADDITIONAL DETAILS",
          "21",
          "Relevant SUM Insured",
          formData.relevantSumInsured || "",
        ],
        [
          "ADDITIONAL DETAILS",
          "22",
          "Loss revealed on (dated)",
          formData.lossRevealedDate || "",
        ],
        [
          "ADDITIONAL DETAILS",
          "23",
          "Person at the time of loss",
          formData.personAtLoss || "",
        ],
        [
          "ADDITIONAL DETAILS",
          "24",
          "Witness at the time of loss",
          formData.witnessAtLoss || "",
        ],
        [
          "ADDITIONAL DETAILS",
          "25",
          "Survey Location",
          formData.surveyLocation || "",
        ],
        [
          "ADDITIONAL DETAILS",
          "26",
          "Representative at Survey",
          formData.representativeAtSurvey || "",
        ],
        ["ADDITIONAL DETAILS", "27", "FIR If any ?", formData.firStatus || ""],
        [
          "ADDITIONAL DETAILS",
          "28",
          "Any Other Authority ?",
          formData.otherAuthority || "",
        ],
        [
          "ADDITIONAL DETAILS",
          "29",
          "Purpose of Livestock ?",
          formData.purposeOfLivestock || "",
        ],
        [
          "ADDITIONAL DETAILS",
          "30",
          "Number of Livestock ?",
          formData.numberOfLivestock || "",
        ],
      ];

      // Livestock/Cattle Details (31-54)
      const livestockRows = [
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "31",
          "Health Certificate Date ?",
          formData.healthCertificateDate || "",
        ],
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "32",
          "Health Certificate (No.) ?",
          formData.healthCertificateNo || "",
        ],
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "33",
          "Value in Health Certificate ?",
          formData.valueInHealthCertificate || "",
        ],
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "34",
          "Treatment by Doctor ?",
          formData.treatmentByDoctor || "",
        ],
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "35",
          "Disease Start on ?",
          formData.diseaseStartOn || "",
        ],
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "36",
          "Treatment Details ?",
          formData.treatmentDetails || "",
        ],
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "37",
          "Post-Mortem held by ?",
          formData.postMortemHeldBy || "",
        ],
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "38",
          "Date & Time (Death) ?",
          formData.dateTimeDeath || "",
        ],
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "39",
          "Post-Mortem held ?",
          formData.postMortemHeld || "",
        ],
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "40",
          "Identification /Tag No. ?",
          formData.identificationTagNo || "",
        ],
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "41",
          "Identification/Tag Intact ?",
          formData.identificationTagIntact || "",
        ],
        ["LIVESTOCK/CATTLE-DETAIL", "42", "Breed ?", formData.breed || ""],
        ["LIVESTOCK/CATTLE-DETAIL", "43", "Age (Years) ?", formData.age || ""],
        ["LIVESTOCK/CATTLE-DETAIL", "44", "Colour ?", formData.colour || ""],
        ["LIVESTOCK/CATTLE-DETAIL", "45", "Horns ?", formData.horns || ""],
        ["LIVESTOCK/CATTLE-DETAIL", "46", "Marks ?", formData.marks || ""],
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "47",
          "Condition?",
          formData.condition || "",
        ],
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "48",
          "Milk at Start ?",
          formData.milkAtStart || "",
        ],
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "49",
          "Milk 2-month before ?",
          formData.milk2MonthBefore || "",
        ],
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "50",
          "Milk at death",
          formData.milkAtDeath || "",
        ],
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "51",
          "Valuation by Doctor",
          formData.valuationByDoctor || "",
        ],
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "52",
          "Market Value at loss",
          formData.marketValueAtLoss || "",
        ],
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "53",
          "Disposal Method",
          formData.disposalMethod || "",
        ],
        [
          "LIVESTOCK/CATTLE-DETAIL",
          "54",
          "Cause of loss by doctor",
          formData.causeOfLossByDoctor || "",
        ],
      ];

      // Combine all data
      const allData = [
        headers,
        ...intimationRows,
        ...additionalRows,
        ...livestockRows,
      ];

      // Convert to CSV string
      const csvContent = allData
        .map((row) => row.map((cell) => `"${cell}"`).join(","))
        .join("\n");

      // Generate filename
      const filename = `${csvFilenamePrefix}-${new Date().toISOString().split("T")[0]}.csv`;

      if (onDownloadCSV) {
        // Custom download handler
        onDownloadCSV(csvContent, filename);
      } else {
        // Default download behavior
        const blob = new Blob([csvContent], {
          type: "text/csv;charset=utf-8;",
        });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);

        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        link.style.visibility = "hidden";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        alert("CSV file downloaded successfully!");
      }
    } catch (error) {
      alert("Error downloading CSV file. Please try again.");
      console.error("CSV Download Error:", error);
    }
  };

  /**
   * CSV Upload Handler
   */
  const handleUploadCSV = async () => {
    if (onUploadCSV) {
      try {
        const uploadedData = await onUploadCSV();
        if (uploadedData) {
          setFormData((prev) => ({ ...prev, ...uploadedData }));
          alert("CSV data uploaded successfully!");
        }
      } catch (error) {
        alert("Error uploading CSV file. Please try again.");
        console.error("CSV Upload Error:", error);
      }
    } else {
      alert(
        "CSV Upload functionality: Please provide an onUploadCSV handler to enable this feature.",
      );
    }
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
      <div
        className="mx-auto bg-white rounded-lg shadow-[0_3px_15px_rgba(0,0,0,0.1)] overflow-hidden"
        style={{ maxWidth }}
      >
        {/* Progress Section */}
        <div className="p-3 bg-[#f8f9fa] border-b border-[#e0e0e0]">
          <div className="flex justify-between mb-2">
            <span className="text-sm text-[#495057]">
              Form Completion Progress
            </span>
            <span
              className={`text-sm ${overallProgress === 100 ? "text-[#27ae60]" : "text-[#e74c3c]"}`}
            >
              {overallProgress}%
            </span>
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
              shortcut=""
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={2}
              name="Non-Motor Type"
              value={currentIntimationData.nonMotorType || "—"}
              shortcut=""
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={3}
              name="Survey Type"
              value={currentIntimationData.surveyType || "—"}
              shortcut=""
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={4}
              name="Date of Intimation"
              value={currentIntimationData.dateOfIntimation || "—"}
              shortcut=""
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={5}
              name="Date of Loss"
              value={currentIntimationData.dateOfLoss || "—"}
              shortcut=""
              showShortcut={shortcutsVisible}
              important
            />
            <ReadOnlyFieldRow
              number={6}
              name="Place of Loss"
              value={currentIntimationData.placeOfLoss || "—"}
              shortcut=""
              showShortcut={shortcutsVisible}
              important
            />
            <ReadOnlyFieldRow
              number={7}
              name="Asset Detail"
              value={currentIntimationData.assetDetail || "—"}
              shortcut=""
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={8}
              name="Insurer Name"
              value={currentIntimationData.insurerName || "—"}
              shortcut=""
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={9}
              name="Insured Name"
              value={currentIntimationData.insuredName || "—"}
              shortcut=""
              showShortcut={shortcutsVisible}
              important
            />
            <ReadOnlyFieldRow
              number={10}
              name="Mobile No"
              value={currentIntimationData.mobileNo || "—"}
              shortcut=""
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={11}
              name="Estimated Loss Amount"
              value={currentIntimationData.estimatedLossAmount || "—"}
              shortcut=""
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={12}
              name="Provisional Amount"
              value={currentIntimationData.provisionalAmount || "—"}
              shortcut=""
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={13}
              name="Reinstatement With"
              value={currentIntimationData.reinstatementWith || "—"}
              shortcut=""
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={14}
              name="Reinstatement Mobile"
              value={currentIntimationData.reinstatementMobile || "—"}
              shortcut=""
              showShortcut={shortcutsVisible}
            />
            <ReadOnlyFieldRow
              number={15}
              name="Reinstatement Email"
              value={currentIntimationData.reinstatementEmail || "—"}
              shortcut=""
              showShortcut={shortcutsVisible}
            />
          </FormSection>

          {/* ADDITIONAL DETAILS Section (16-30) - Editable */}
          <FormSection
            title="ADDITIONAL DETAILS"
            icon={Info}
            expanded={additionalExpanded}
            onToggle={() => setAdditionalExpanded(!additionalExpanded)}
            progress={additionalProgress}
            progressText={`${additionalProgress}%`}
          >
            <EditableFieldRow
              number={16}
              name="Finance/Bank ?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="M/s"
              value={formData.financeBank}
              onChange={(value) => handleInputChange("financeBank", value)}
            />
            <EditableFieldRow
              number={17}
              name="Type of Policy"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="Cattle: Scheme/Non-Scheme"
              value={formData.policyType}
              onChange={(value) => handleInputChange("policyType", value)}
              important
            />
            <EditableFieldRow
              number={18}
              name="Subject Matter (Asset)"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="Cattle Cow/Buffalo"
              value={formData.subjectMatter}
              onChange={(value) => handleInputChange("subjectMatter", value)}
              important
            />
            <EditableFieldRow
              number={19}
              name="Endorsement, if any?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="As per policy"
              value={formData.endorsement}
              onChange={(value) => handleInputChange("endorsement", value)}
            />
<EditableFieldRow
  number={20}
  label="Relevant (SI) of asset"
  showShortcut={shortcutsVisible}
  type="currency"
  placeholder="₹"
  value={formData.relevantSumInsured}
  onChange={(value) =>
    handleInputChange("relevantSumInsured", value)
  }
/>
          <EditableFieldRow
  number={21}
  label="Proposal asset Sr. No."
  showShortcut={shortcutsVisible}
  type="text"
  placeholder="Sr. No."
  value={formData.proposalAssetSrNo}
 onChange={(value) => {
  console.log("PROPOSAL ASSET INPUT =", value);
  handleInputChange("proposalAssetSrNo", value);
  }}
/>
            <EditableFieldRow
              number={22}
              name="Loss revealed on (dated)"
              showShortcut={shortcutsVisible}
              type="datetime"
              placeholder="DD/MM/YYYY at HH:MM AM/PM"
              value={formData.lossRevealedDate}
              onChange={(value) => handleInputChange("lossRevealedDate", value)}
              important
            />
            <EditableFieldRow
              number={23}
              name="Person at the time of loss"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="Insured Family"
              value={formData.personAtLoss}
              onChange={(value) => handleInputChange("personAtLoss", value)}
            />
            <EditableFieldRow
              number={24}
              name="Witness at the time of loss"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="Neighbours/Ward Member"
              value={formData.witnessAtLoss}
              onChange={(value) => handleInputChange("witnessAtLoss", value)}
            />
            <EditableFieldRow
              number={25}
              name="Survey Location"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="Insured Premises"
              value={formData.surveyLocation}
              onChange={(value) => handleInputChange("surveyLocation", value)}
            />
            <EditableFieldRow
              number={26}
              name="Representative at Survey"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="Owner/Insured/Family"
              value={formData.representativeAtSurvey}
              onChange={(value) =>
                handleInputChange("representativeAtSurvey", value)
              }
            />
            <EditableFieldRow
              number={27}
              name="FIR If any ?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="Not Required"
              value={formData.firStatus}
              onChange={(value) => handleInputChange("firStatus", value)}
            />
            <EditableFieldRow
              number={28}
              name="Any Other Authority ?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="None"
              value={formData.otherAuthority}
              onChange={(value) => handleInputChange("otherAuthority", value)}
            />
            <EditableFieldRow
              number={29}
              name="Purpose of Livestock ?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="Milk Production"
              value={formData.purposeOfLivestock}
              onChange={(value) =>
                handleInputChange("purposeOfLivestock", value)
              }
            />
            <EditableFieldRow
              number={30}
              name="Number of Livestock ?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="As per policy"
              value={formData.numberOfLivestock}
              onChange={(value) =>
                handleInputChange("numberOfLivestock", value)
              }
            />
          </FormSection>

          {/* LIVESTOCK/CATTLE-DETAIL Section (31-54) - Editable */}
          <FormSection
            title="LIVESTOCK/CATTLE-DETAIL"
            icon={Beef}
            expanded={livestockExpanded}
            onToggle={() => setLivestockExpanded(!livestockExpanded)}
            progress={livestockProgress}
            progressText={`${livestockProgress}%`}
          >
            <EditableFieldRow
              number={31}
              name="Health Certificate Date ?"
              showShortcut={shortcutsVisible}
              type="date"
              placeholder="DD/MM/YYYY"
              value={formData.healthCertificateDate}
              onChange={(value) =>
                handleInputChange("healthCertificateDate", value)
              }
              important
            />
            <EditableFieldRow
              number={32}
              name="Health Certificate (No.) ?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder=""
              value={formData.healthCertificateNo}
              onChange={(value) =>
                handleInputChange("healthCertificateNo", value)
              }
              important
            />
            <EditableFieldRow
              number={33}
              name="Value in Health Certificate ?"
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
              number={34}
              name="Treatment by Doctor ?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="Government Vet. Doctor"
              value={formData.treatmentByDoctor}
              onChange={(value) =>
                handleInputChange("treatmentByDoctor", value)
              }
            />
            <EditableFieldRow
              number={35}
              name="Disease Start on ?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="2 Days ago"
              value={formData.diseaseStartOn}
              onChange={(value) => handleInputChange("diseaseStartOn", value)}
            />
            <EditableFieldRow
              number={36}
              name="Treatment Details ?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="Attached"
              value={formData.treatmentDetails}
              onChange={(value) => handleInputChange("treatmentDetails", value)}
            />
            <EditableFieldRow
              number={37}
              name="Post-Mortem held by ?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="—"
              value={formData.postMortemHeldBy}
              onChange={(value) => handleInputChange("postMortemHeldBy", value)}
            />
            <EditableFieldRow
              number={38}
              name="Date & Time (Death) ?"
              showShortcut={shortcutsVisible}
              type="datetime"
              placeholder="DD/MM/YYYY at 00:00"
              value={formData.dateTimeDeath}
              onChange={(value) => handleInputChange("dateTimeDeath", value)}
              important
            />
            <EditableFieldRow
              number={39}
              name="Post-Mortem held ?"
              showShortcut={shortcutsVisible}
              type="datetime"
              placeholder="DD/MM/YYYY at 00:00"
              value={formData.postMortemHeld}
              onChange={(value) => handleInputChange("postMortemHeld", value)}
              important
            />
            <EditableFieldRow
              number={40}
              name="Identification /Tag No. ?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="—"
              value={formData.identificationTagNo}
              onChange={(value) =>
                handleInputChange("identificationTagNo", value)
              }
            />
            <EditableFieldRow
              number={41}
              name="Identification/Tag Intact ?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="Yes"
              value={formData.identificationTagIntact}
              onChange={(value) =>
                handleInputChange("identificationTagIntact", value)
              }
            />
            <EditableFieldRow
              number={42}
              name="Breed ?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="H/F, Murrah etc"
              value={formData.breed}
              onChange={(value) => handleInputChange("breed", value)}
              important
            />
            <EditableFieldRow
              number={43}
              name="Age (Years) ?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="—"
              value={formData.age}
              onChange={(value) => handleInputChange("age", value)}
              important
            />
            <EditableFieldRow
              number={44}
              name="Colour ?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="—"
              value={formData.colour}
              onChange={(value) => handleInputChange("colour", value)}
              important
            />
            <EditableFieldRow
              number={45}
              name="Horns ?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="None"
              value={formData.horns}
              onChange={(value) => handleInputChange("horns", value)}
              important
            />
            <EditableFieldRow
              number={46}
              name="Marks ?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="None"
              value={formData.marks}
              onChange={(value) => handleInputChange("marks", value)}
              important
            />
            <EditableFieldRow
              number={47}
              name="Condition?"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="Average"
              value={formData.condition}
              onChange={(value) => handleInputChange("condition", value)}
            />
            <EditableFieldRow
              number={48}
              name="Milk at Start ?"
              showShortcut={shortcutsVisible}
              type="milk"
              placeholder="0 Litres"
              value={formData.milkAtStart}
              onChange={(value) => handleInputChange("milkAtStart", value)}
              important
            />
            <EditableFieldRow
              number={49}
              name="Milk 2-month before ?"
              showShortcut={shortcutsVisible}
              type="milk"
              placeholder="0 Litres"
              value={formData.milk2MonthBefore}
              onChange={(value) => handleInputChange("milk2MonthBefore", value)}
              important
            />
            <EditableFieldRow
              number={50}
              name="Milk at death"
              showShortcut={shortcutsVisible}
              type="milk"
              placeholder="00 Litres"
              value={formData.milkAtDeath}
              onChange={(value) => handleInputChange("milkAtDeath", value)}
              important
            />
            <EditableFieldRow
              number={51}
              name="Valuation by Doctor"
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
              number={52}
              name="Market Value at loss"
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
              number={53}
              name="Disposal Method"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="Buried"
              value={formData.disposalMethod}
              onChange={(value) => handleInputChange("disposalMethod", value)}
            />
            <EditableFieldRow
              number={54}
              name="Cause of loss by doctor"
              showShortcut={shortcutsVisible}
              type="text"
              placeholder="Disease"
              value={formData.causeOfLossByDoctor}
              onChange={(value) =>
                handleInputChange("causeOfLossByDoctor", value)
              }
              important
            />
          </FormSection>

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
              onClick={handleReset}
            >
              <RotateCcw className="w-4 h-4 mr-1.5" />
              Reset Form
            </Button>
            {enableCSVExport && (
              <Button
                className="bg-gradient-to-r from-[#f39c12] to-[#e67e22] hover:from-[#e67e22] hover:to-[#d35400] text-white shadow-[0_2px_5px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_8px_rgba(0,0,0,0.15)] hover:-translate-y-0.5 transition-all w-10 px-0 justify-center"
                title="Download CSV"
                onClick={handleDownloadCSV}
              >
                <FileDown className="w-4 h-4" />
              </Button>
            )}
            {enableCSVImport && (
              <Button
                className="bg-gradient-to-r from-[#9b59b6] to-[#8e44ad] hover:from-[#8e44ad] hover:to-[#7d3c98] text-white shadow-[0_2px_5px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_8px_rgba(0,0,0,0.15)] hover:-translate-y-0.5 transition-all w-10 px-0 justify-center"
                title="Upload CSV"
                onClick={handleUploadCSV}
              >
                <FileUp className="w-4 h-4" />
              </Button>
            )}
          </div>
          <div className="flex items-center gap-4">
            <Button
              className="bg-gradient-to-r from-[#3498db] to-[#2980b9] hover:from-[#2980b9] hover:to-[#2573a7] text-white shadow-[0_2px_5px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_8px_rgba(0,0,0,0.15)] hover:-translate-y-0.5 transition-all"
              onClick={handleSave}
            >
              <Save className="w-4 h-4 mr-1.5" />
              Save/Edit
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
        <div className="bg-[#f8f9fa] text-[#6c757d] opacity-80 px-1.5 py-1 rounded border border-[#e9ecef] text-xs h-[26px] flex items-center">
          {value}
        </div>
      </div>
      {showShortcut && (
        <div className="w-[1.5in] text-center flex-shrink-0 px-1 text-[10px] text-[#7f8c8d] italic whitespace-nowrap overflow-hidden text-ellipsis">
          {shortcut}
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
            <SelectTrigger className="h-[26px] text-xs border-[#ddd] focus:border-[#3498db] focus:ring-2 focus:ring-[rgba(52,152,219,0.2)] placeholder:text-[#adb5bd] placeholder:opacity-60">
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
            className="h-[26px] text-xs px-1.5 border-[#ddd] focus:border-[#3498db] focus:ring-2 focus:ring-[rgba(52,152,219,0.2)] placeholder:text-[#adb5bd] placeholder:opacity-60"
          />
        )}
      </div>
      {showShortcut && (
        <div className="w-[1.5in] text-center flex-shrink-0 px-1 text-[10px] text-[#7f8c8d] italic" />
      )}
      <div className="w-[40px] flex-shrink-0" />
    </div>
  );
}
