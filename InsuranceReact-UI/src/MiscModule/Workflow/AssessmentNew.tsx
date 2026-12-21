import React, { useState, useRef, useCallback, useEffect } from "react";
import { Save, Printer } from "lucide-react";
import { Button } from "../../components/ui/button";
import { toast } from "sonner@2.0.3";
import printJS from "print-js";
import { useSearchParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useAutoGenerateReport } from "../helperFunction/useAutoGenerateReport";
import type { RootState } from "../../store/store";
import { updateFileBase64 } from "../../store/slices/fileInfoSlice";
import { incrementStatusRefreshTrigger } from "../../store/slices/miscIntimationSlice";
import {
  selectFileByPageAndTab,
  selectIsFileGenerated,
} from "../../store/selectors/fileInfoSelectors";

// Components
import NavigationTabs from "../survey/NavigationTabs";
import RichTextToolbar from "../survey/RichTextToolbar";
import AssessmentPageNew, {
  AssessmentPageRef,
} from "../Pages/AssessmentPageNew";

// Hooks
import { useRichTextEditor } from "../hooks/useRichTextEditor";
import { useCSVManager } from "../hooks/useCSVManager";

// Experimental PDF Generator
import { generateAssessmentPdf } from "../../Experiments/assessmentPdfGenerator";

// Helper Functions
import {
  downloadPdfFromBase64,
  createPdfBackendPayload,
} from "../helperFunction/pdfGenerator";
import { downloadHtmlWithInlineStyles } from "../helperFunction/htmlDownloader";
import { generateHtmlWithInlineStyles } from "../helperFunction/htmlDownloader";

// Services
import { miscSurveyWizardService } from "../services/misc-survey-wizard-service";
import type { SaveCattleAssessmentRequest } from "../services/misc-survey-wizard-service";
import { miscReportService } from "../services/misc-report-service";
import type { SaveCattleReportRequest } from "../services/misc-report-service";

// Data
import { initialSurveyData } from "../../MISC_DUMMY_DATA/SurveyFieldData";
import type { SurveyFieldData } from "../../MISC_DUMMY_DATA/SurveyFieldData";

// TODO: Replace with dynamic report ID from URL/router
const CURRENT_REPORT_ID = "demo-report-assessment";

// Tab configuration for Assessment
const assessmentTabConfig = [{ id: "assessment", label: "ASSESSMENT" }];

export function AssessmentNew() {
  // ===== URL PARAMS & LOCALSTORAGE =====
  const [searchParams] = useSearchParams();
  const readOnly = searchParams.get("readOnly") === "true";
  const cattleIntimationGenId = searchParams.get("cattleIntimationGenId");
  const companyGenId = localStorage.getItem("companyGenId");

  console.log(
    "[AssessmentNew] cattleIntimationGenId from URL:",
    cattleIntimationGenId,
  );
  console.log("[AssessmentNew] companyGenId from localStorage:", companyGenId);

  // ===== STATE MANAGEMENT =====
  const [activeTab, setActiveTab] = useState("assessment");
  const [fieldData, setFieldData] =
    useState<SurveyFieldData>(initialSurveyData);

  // Loading states for API operations
  const [isLoadingAssessment, setIsLoadingAssessment] = useState(false); // For Assessment GET API
  const [assessmentDataLoaded, setAssessmentDataLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false); // For Save API
  const [isPrinting, setIsPrinting] = useState(false); // For Print API

  // ===== REDUX DISPATCH =====
  const dispatch = useDispatch();

  // Get incident form data from Redux for milk status fields (used in experimental PDF)
  const incidentFormData = useSelector(
    (state: RootState) => state.incidentDetail.formData,
  );

  // ===== REFS =====
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const printContentRef = useRef<HTMLDivElement>(null);
  const assessmentPageRef = useRef<AssessmentPageRef>(null);

  // ===== CUSTOM HOOKS =====
  const {
    currentFocusedElement,
    activeFormats,
    setCurrentFocusedElement,
    execCommand,
    updateFormatStates,
  } = useRichTextEditor();

  const { downloadCSV, uploadCSV } = useCSVManager({
    fieldData,
    onDataImport: setFieldData,
  });

  // ===== FETCH ASSESSMENT DATA ON MOUNT =====
  /**
   * Fetch assessment data from API when component mounts
   * Flow:
   * 1. If GET API returns data (httpStatus === 'OK'): Use API data ONLY
   * 2. If GET API returns NO_CONTENT or no data: AssessmentPageNew will automatically use incidentFormData from Redux
   * 3. If GET API fails: AssessmentPageNew will automatically use incidentFormData from Redux
   */
  useEffect(() => {
    console.log(
      "[AssessmentNew] ========== FETCH ASSESSMENT DATA EFFECT ==========",
    );

    // Validate cattleIntimationGenId
    if (!cattleIntimationGenId) {
      console.warn(
        "[AssessmentNew] ⚠️ cattleIntimationGenId not found in URL, cannot fetch assessment data",
      );
      console.log(
        "[AssessmentNew] AssessmentPageNew will use incidentFormData from Redux",
      );
      console.log(
        "[AssessmentNew] =================================================",
      );
      setAssessmentDataLoaded(true);
      return;
    }

    console.log(
      "[AssessmentNew] ✓ cattleIntimationGenId found:",
      cattleIntimationGenId,
    );
    console.log("[AssessmentNew] Calling getCattleAssessment API...");

    // Call the GET API
    setIsLoadingAssessment(true);
    miscSurveyWizardService
      .getCattleAssessment({
        cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
      })
      .then((response) => {
        console.log(
          "[AssessmentNew] ========== GET CATTLE ASSESSMENT API RESPONSE ==========",
        );
        console.log("[AssessmentNew] Full Response:", response);
        console.log("[AssessmentNew] HTTP Status:", response.httpStatus);
        console.log("[AssessmentNew] Message:", response.message);

        // Check if data exists
        if (response.httpStatus === "OK" && response.data) {
          console.log("[AssessmentNew] ✅ Assessment data found!");
          const apiData = response.data;

          console.log("[AssessmentNew] API Data Structure:");
          console.log(
            "[AssessmentNew] - Health Certificate:",
            apiData.healthCertificate,
          );
          console.log(
            "[AssessmentNew] - Treatment History:",
            apiData.treatmentHistory,
          );
          console.log(
            "[AssessmentNew] - Postmortem Details:",
            apiData.postmortemDetails,
          );
          console.log(
            "[AssessmentNew] - Animal Details:",
            apiData.animalDetails,
          );
          console.log(
            "[AssessmentNew] - Cause of Death:",
            apiData.causeOfDeath,
          );
          console.log("[AssessmentNew] - Valuation:", apiData.valuation);
          console.log("[AssessmentNew] - Assessment:", apiData.assessment);
          console.log("[AssessmentNew] - Comments:", apiData.comments);

          // Transform API data to fieldData format
          const transformedData: SurveyFieldData = {
            ...initialSurveyData,

            // Health Certificate
            "health-cert-date": apiData.healthCertificate?.date || "",
            "health-cert-number": apiData.healthCertificate?.number || "",
            "health-cert-value": apiData.healthCertificate?.value || "",

            // Treatment History
            "doctor-name": apiData.treatmentHistory?.doctorName || "",
            "disease-start-date":
              apiData.treatmentHistory?.diseaseStartDate || "",
            "treatment-details":
              apiData.treatmentHistory?.treatmentDetails || "",

            // Postmortem Details
            "postmortem-by": apiData.postmortemDetails?.postmortemBy || "",
            "death-datetime": apiData.postmortemDetails?.deathDateTime || "",
            "postmortem-datetime":
              apiData.postmortemDetails?.postmortemDateTime || "",

            // Animal Details
            "tag-no": apiData.animalDetails?.tagNo || "",
            "tag-intact": apiData.animalDetails?.tagIntact || "",
            breed: apiData.animalDetails?.breed || "",
            age: apiData.animalDetails?.age || "",
            colour: apiData.animalDetails?.colour || "",
            horns: apiData.animalDetails?.horns || "",
            calving: apiData.animalDetails?.calving || "",
            marks: apiData.animalDetails?.marks || "",
            pregnancy: apiData.animalDetails?.pregnancy || "",
            condition: apiData.animalDetails?.condition || "",
            others: apiData.animalDetails?.others || "",

            // Cause of Death
            "cause-death-text": apiData.causeOfDeath?.description || "",

            // Valuation
            "valuation-death": apiData.valuation?.valuationAtDeath || "",
            "market-value": apiData.valuation?.marketValue || "",

            // Assessment Details
            "value-commencement": apiData.assessment?.valueAtCommencement || "",
            "notes-commencement":
              apiData.assessment?.valueAtCommencementNotes || "",
            "market-value-death": apiData.assessment?.marketValueAtDeath || "",
            "notes-market-value": apiData.assessment?.marketValueNotes || "",
            "gross-loss": apiData.assessment?.grossLoss || "",
            "notes-gross-loss": apiData.assessment?.grossLossNotes || "",
            "deduction-ptd": apiData.assessment?.deductionPTD || "",
            "notes-ptd": apiData.assessment?.deductionPTDNotes || "",
            "less-excess": apiData.assessment?.lessExcess || "",
            "notes-excess": apiData.assessment?.lessExcessNotes || "",
            "net-loss": apiData.assessment?.netLoss || "",
            "notes-net-loss": apiData.assessment?.netLossNotes || "",

            // Comments
            "assessment-comment": apiData.comments?.assessmentComment || "",
          };

          console.log(
            "[AssessmentNew] Transformed data for fieldData:",
            transformedData,
          );

          // Set the transformed data to fieldData state
          setFieldData(transformedData);
          console.log(
            "[AssessmentNew] ✅ Assessment data loaded and set successfully!",
          );
        } else if (response.httpStatus === "NO_CONTENT" || !response.data) {
          console.log(
            "[AssessmentNew] ℹ️ No Assessment data found (NO_CONTENT or empty data)",
          );
          console.log(
            "[AssessmentNew] AssessmentPageNew will use incidentFormData from Redux",
          );
          // Do nothing - AssessmentPageNew will use incidentFormData from Redux
        } else {
          console.log(
            "[AssessmentNew] ⚠️ Unexpected response status:",
            response.httpStatus,
          );
          console.log(
            "[AssessmentNew] AssessmentPageNew will use incidentFormData from Redux",
          );
          // Do nothing - AssessmentPageNew will use incidentFormData from Redux
        }

        console.log(
          "[AssessmentNew] =================================================",
        );
      })
      .catch((error) => {
        console.error(
          "[AssessmentNew] ========== GET CATTLE ASSESSMENT API ERROR ==========",
        );
        console.error("[AssessmentNew] Error:", error);

        if (error instanceof Error) {
          console.error("[AssessmentNew] Error message:", error.message);
          console.error("[AssessmentNew] Error stack:", error.stack);
        }

        console.log("[AssessmentNew] ❌ Failed to fetch Assessment data");
        console.log(
          "[AssessmentNew] AssessmentPageNew will use incidentFormData from Redux",
        );
        console.log(
          "[AssessmentNew] =================================================",
        );
        // Do nothing - AssessmentPageNew will use incidentFormData from Redux
      })
      .finally(() => {
        setIsLoadingAssessment(false);
        setAssessmentDataLoaded(true);
      });
  }, [cattleIntimationGenId]); // Only re-run if cattleIntimationGenId changes

  // ===== EVENT HANDLERS =====
  /**
   * Handle field change
   * TODO: Add field validation (amounts must be numbers, dates must be valid)
   * TODO: Auto-calculate dependent fields (gross loss, net loss)
   * TODO: Implement debounced auto-save to backend
   */
  const handleFieldChange = useCallback((fieldId: string, value: string) => {
    setFieldData((prev) => ({
      ...prev,
      [fieldId]: value,
    }));
  }, []);

  /**
   * Handle image upload
   * TODO: Upload images to cloud storage (Supabase Storage, AWS S3, etc.)
   * TODO: Optimize image size before upload
   * TODO: Add image compression
   * TODO: Store image metadata in database
   */
  const handleImageUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file || !currentFocusedElement) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        document.execCommand("insertImage", false, result);
        currentFocusedElement.focus();
      };
      reader.readAsDataURL(file);
      event.target.value = "";
    },
    [currentFocusedElement],
  );

  /**
   * Print document using printJS
   * Captures only the content area and converts it to PDF for printing
   * Dynamically calculates scale to fit content on one A4 page
   *
   * ALSO downloads the HTML content as a standalone file with inline styles
   * for backend PDF processing
   */
  const printDocument = useCallback(async () => {
    console.log("[Assessment] Print button clicked");
    console.log("[Assessment] Active tab:", activeTab);

    // Validate cattleIntimationGenId
    if (!cattleIntimationGenId) {
      console.error(
        "[Assessment] ERROR: cattleIntimationGenId is missing from URL!",
      );
      toast.error("Unable to print - Missing cattleIntimationGenId in URL");
      return;
    }

    if (!printContentRef.current) {
      console.error("[Assessment] Print content ref is null");
      toast.error("Unable to print - content not found");
      return;
    }

    setIsPrinting(true);
    try {
      // ========== STEP 1: DOWNLOAD HTML LOCALLY WITH INLINE STYLES ==========
      console.log(
        "[Assessment] === DOWNLOADING HTML WITH INLINE STYLES (LOCAL) ===",
      );

      try {
        // Download the HTML content as standalone file with inline styles
        await downloadHtmlWithInlineStyles(
          printContentRef.current,
          "assessment.html",
          "Survey Assessment Report",
        );

        console.log(
          "[Assessment] ✓ HTML file downloaded locally: assessment.html",
        );
        toast.success("HTML file downloaded locally: assessment.html", {
          duration: 3000,
        });
      } catch (htmlError) {
        console.error("[Assessment] Local HTML download error:", htmlError);
        toast.error("Failed to download HTML file locally");
        // Continue with upload even if local download fails
      }

      // ========== STEP 2: CREATE HTML BLOB FOR SERVER UPLOAD ==========
      console.log("[Assessment] === CREATING HTML BLOB FOR SERVER UPLOAD ===");
      console.log(
        "[Assessment] Using the SAME HTML that was downloaded locally",
      );

      // Generate the exact same HTML with inline styles using the helper function
      const completeHtml = await generateHtmlWithInlineStyles(
        printContentRef.current,
        "Survey Assessment Report",
      );

      console.log(
        "[Assessment] ✓ HTML document created for upload (with inline styles)",
      );
      console.log(
        "[Assessment] HTML length:",
        completeHtml.length,
        "characters",
      );

      // Convert HTML string to Blob
      const htmlBlob = new Blob([completeHtml], { type: "text/html" });
      console.log(
        "[Assessment] HTML Blob created, size:",
        htmlBlob.size,
        "bytes",
      );

      // ========== STEP 3: CALL SAVE CATTLE REPORT API ==========
      console.log("[Assessment] === CALLING SAVE CATTLE REPORT API ===");
      console.log(
        "[Assessment] Cattle Intimation Gen ID:",
        cattleIntimationGenId,
      );
      console.log("[Assessment] Doc Name: Assessment_report");

      toast.info("Uploading HTML to server...", { duration: 2000 });

      const reportRequest: SaveCattleReportRequest = {
        file: htmlBlob,
        cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
        docName: "Assessment_report",
      };

      console.log(
        "[Assessment] Calling miscReportService.saveCattleReport()...",
      );
      const response = await miscReportService.saveCattleReport(reportRequest);

      console.log("[Assessment] ✓ API Response:", response);
      console.log("[Assessment] - HTTP Status:", response.httpStatus);
      console.log("[Assessment] - Message:", response.message);
      console.log("[Assessment] - Document ID:", response.data.documentId);
      console.log("[Assessment] - Document UUID:", response.data.docUuid);
      console.log("[Assessment] - Document Name:", response.data.docName);
      console.log("[Assessment] - Reference No:", response.data.referenceNo);

      toast.success(
        `Report uploaded to server! Document ID: ${response.data.documentId}`,
        { duration: 5000 },
      );

      // ========== STEP 4: GET PDF FROM SERVER AND DOWNLOAD ==========
      console.log("[Assessment] === FETCHING PDF FROM SERVER ===");

      try {
        const docUuid = response.data.docUuid;
        const referenceNo = response.data.referenceNo;

        console.log("[Assessment] Doc UUID:", docUuid);
        console.log("[Assessment] Reference No:", referenceNo);

        toast.info("Fetching PDF from server...", { duration: 2000 });

        // Call getFileByReferenceNoAndUid API with uploadType defaulting to "report"
        console.log(
          "[Assessment] Calling miscReportService.getFileByReferenceNoAndUid()...",
        );
        const pdfResponse = await miscReportService.getFileByReferenceNoAndUid({
          uuid: docUuid,
          referenceNo: referenceNo,
          uploadType: "report", // explicitly set to "report"
        });

        console.log(
          "[Assessment] ✓ getFileByReferenceNoAndUid API Response:",
          pdfResponse,
        );
        console.log("[Assessment] - Message:", pdfResponse.message);
        console.log("[Assessment] - HTTP Status:", pdfResponse.httpStatus);
        console.log("[Assessment] - Doc Name:", pdfResponse.data.docName);
        console.log("[Assessment] - Doc Type:", pdfResponse.data.docType);
        console.log(
          "[Assessment] - Base64 Data length:",
          pdfResponse.data.base64Data?.length || 0,
        );

        // Download PDF to user's device
        console.log("[Assessment] === DOWNLOADING PDF TO DEVICE ===");
        const base64Data = pdfResponse.data.base64Data;

        if (base64Data) {
          // Create filename
          const pdfFilename = "assessment-report.pdf";
          console.log("[Assessment] PDF Filename:", pdfFilename);

          // Add data URI prefix to base64 string
          const base64WithPrefix = `data:application/pdf;base64,${base64Data}`;
          console.log(
            "[Assessment] Base64 string starts with:",
            base64Data.substring(0, 50),
          );
          console.log(
            "[Assessment] Added data URI prefix: data:application/pdf;base64,",
          );

          // Use downloadPdfFromBase64 helper function
          downloadPdfFromBase64(base64WithPrefix, pdfFilename, true);

          console.log("[Assessment] ✓ PDF downloaded to device:", pdfFilename);
          toast.success(`PDF downloaded: ${pdfFilename}`, { duration: 3000 });

          // ========== UPDATE REDUX STATE WITH PDF BASE64 ==========
          console.log("[Assessment] === SAVING PDF TO REDUX STATE ===");

          // Calculate file size
          const fileSizeBytes = (base64Data.length * 3) / 4;
          const fileSizeKB = (fileSizeBytes / 1024).toFixed(2);
          console.log("[Assessment] File Size:", fileSizeKB, "KB");

          // Dispatch to Redux - Save to "Assessment" page, "Assessment" tab
          dispatch(
            updateFileBase64({
              page: "Assessment",
              tab: "Assessment",
              fileBase64: base64WithPrefix,
              fileSizeKB: fileSizeKB,
            }),
          );

          console.log("[Assessment] ✓ PDF saved to Redux state successfully!");
          console.log("[Assessment] - Page: Assessment");
          console.log("[Assessment] - Tab: Assessment");
          console.log("[Assessment] - File Size:", fileSizeKB, "KB");
        } else {
          console.warn("[Assessment] No base64 data in response");
          toast.warning("PDF fetched but no data available");
        }
      } catch (pdfFetchError) {
        console.error("[Assessment] PDF fetch/download error:", pdfFetchError);
        if (pdfFetchError instanceof Error) {
          console.error("[Assessment] Error message:", pdfFetchError.message);
          console.error("[Assessment] Error stack:", pdfFetchError.stack);
          toast.warning(
            `Report uploaded but PDF download failed: ${pdfFetchError.message}`,
          );
        } else {
          toast.warning("Report uploaded but PDF download failed");
        }
      }

      console.log("[Assessment] === REPORT PROCESS COMPLETE ===");
      console.log("[Assessment] ✓ HTML downloaded locally as assessment.html");
      console.log(
        "[Assessment] ✓ HTML uploaded to server as Assessment_report",
      );
      console.log(
        "[Assessment] ✓ PDF fetched from server and downloaded to device",
      );
      console.log("[Assessment] ✓ PDF saved to Redux state");
    } catch (error) {
      console.error("[Assessment] Report process error:", error);

      if (error instanceof Error) {
        console.error("[Assessment] Error message:", error.message);
        console.error("[Assessment] Error stack:", error.stack);
        toast.error(`Failed to process report: ${error.message}`);
      } else {
        toast.error("Failed to process report. Please try again.");
      }
    } finally {
      setIsPrinting(false);
    }
  }, [activeTab, cattleIntimationGenId]);

  useAutoGenerateReport(
    printDocument,
    undefined,
    undefined,
    assessmentDataLoaded,
  );

  /**
   * Manual save handler
   * Calls saveCattleAssessment API to save assessment data to backend
   */
  const handleSave = useCallback(async () => {
    console.log("[AssessmentNew] === ASSESSMENT SAVE NOW - START ===");

    // Validate required parameters
    if (!cattleIntimationGenId) {
      console.error(
        "[AssessmentNew] cattleIntimationGenId is missing from URL",
      );
      toast.error("Missing cattle intimation ID. Cannot save assessment.");
      return;
    }

    if (!companyGenId) {
      console.error(
        "[AssessmentNew] companyGenId is missing from localStorage",
      );
      toast.error("Missing company ID. Please log in again.");
      return;
    }

    // Create comprehensive API payload with all assessment data
    const apiPayload: SaveCattleAssessmentRequest = {
      // Section I: Health Certificate Details
      healthCertificate: {
        date: fieldData["health-cert-date"] || "",
        number: fieldData["health-cert-number"] || "",
        value: fieldData["health-cert-value"] || "",
      },

      // Section II: Treatment History
      treatmentHistory: {
        doctorName: fieldData["doctor-name"] || "",
        diseaseStartDate: fieldData["disease-start-date"] || "",
        treatmentDetails: fieldData["treatment-details"] || "",
      },

      // Section III: Postmortem & Valuation Details
      postmortemDetails: {
        postmortemBy: fieldData["postmortem-by"] || "",
        deathDateTime: fieldData["death-datetime"] || "",
        postmortemDateTime: fieldData["postmortem-datetime"] || "",
      },

      // Animal Details / Carcass Details
      animalDetails: {
        tagNo: fieldData["tag-no"] || "",
        tagIntact: fieldData["tag-intact"] || "",
        breed: fieldData["breed"] || "",
        milkStatus: "At Start", // Static value from UI
        age: fieldData["age"] || "",
        colour: fieldData["colour"] || "",
        horns: fieldData["horns"] || "",
        calving: fieldData["calving"] || "",
        marks: fieldData["marks"] || "",
        pregnancy: fieldData["pregnancy"] || "",
        condition: fieldData["condition"] || "",
        others: fieldData["others"] || "",
      },

      // Cause of Death
      causeOfDeath: {
        description: fieldData["cause-death-text"] || "",
      },

      // Valuation
      valuation: {
        valuationAtDeath: fieldData["valuation-death"] || "",
        marketValue: fieldData["market-value"] || "",
      },

      // Section 5: Assessment Details
      assessment: {
        valueAtCommencement: fieldData["value-commencement"] || "",
        valueAtCommencementNotes: fieldData["notes-commencement"] || "",
        marketValueAtDeath: fieldData["market-value-death"] || "",
        marketValueNotes: fieldData["notes-market-value"] || "",
        grossLoss: fieldData["gross-loss"] || "",
        grossLossNotes: fieldData["notes-gross-loss"] || "",
        deductionPTD: fieldData["deduction-ptd"] || "",
        deductionPTDNotes: fieldData["notes-ptd"] || "",
        lessExcess: fieldData["less-excess"] || "",
        lessExcessNotes: fieldData["notes-excess"] || "",
        netLoss: fieldData["net-loss"] || "",
        netLossNotes: fieldData["notes-net-loss"] || "",
      },

      // Comment Section
      comments: {
        assessmentComment: fieldData["assessment-comment"] || "",
      },

      // Metadata
      metaData: {
        companyGenId: companyGenId,
        cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
      },
    };

    console.log("[AssessmentNew] === ASSESSMENT API PAYLOAD ===");
    console.log(JSON.stringify(apiPayload, null, 2));
    console.log("[AssessmentNew] === END ASSESSMENT API PAYLOAD ===");

    setIsSaving(true);
    // Call the saveCattleAssessment API
    try {
      console.log("[AssessmentNew] Calling saveCattleAssessment API...");

      const response =
        await miscSurveyWizardService.saveCattleAssessment(apiPayload);

      console.log(
        "[AssessmentNew] Save Cattle Assessment - Success Response:",
        response,
      );
      toast.success("Assessment saved successfully!");

      // Trigger status refresh in MiscTabBar to update tab lock states
      console.log(
        "[AssessmentNew] ========== TRIGGERING STATUS REFRESH ==========",
      );
      console.log(
        "[AssessmentNew] Dispatching incrementStatusRefreshTrigger action...",
      );
      dispatch(incrementStatusRefreshTrigger());
      console.log(
        "[AssessmentNew] ✓ Status refresh triggered - MiscTabBar will fetch latest currentStatus",
      );
      console.log(
        "[AssessmentNew] ========== STATUS REFRESH DISPATCHED ==========",
      );
    } catch (error) {
      console.error("[AssessmentNew] Save Cattle Assessment - Error:", error);

      // Check if it's an error object with a message
      if (error instanceof Error) {
        toast.error(`Failed to save assessment: ${error.message}`);
      } else {
        toast.error("Failed to save assessment. Please try again.");
      }
    } finally {
      setIsSaving(false);
    }

    console.log("[AssessmentNew] === ASSESSMENT SAVE NOW - END ===");
  }, [fieldData, cattleIntimationGenId, companyGenId, dispatch]);

  /**
   * TEST: Generate PDF as base64 string
   * This captures the AssessmentPageNew component as a PDF and converts it to base64
   * Ready to be sent to backend for storage
   */
  const handleGeneratePdfTest = useCallback(async () => {
    console.log("[Assessment] === TEST PDF GENERATION TRIGGERED ===");
    console.log("[Assessment] Checking if assessmentPageRef is available");

    if (!assessmentPageRef.current) {
      console.error("[Assessment] ERROR: assessmentPageRef is null!");
      toast.error("Unable to generate PDF - page reference not found");
      return;
    }

    try {
      console.log(
        "[Assessment] ✓ assessmentPageRef found, calling generatePdfBase64()",
      );
      toast.info("Generating PDF... Please wait", { duration: 2000 });

      // Use the reusable helper to generate PDF
      const pdfBase64 = await assessmentPageRef.current.generatePdfBase64();

      console.log("[Assessment] ✓ PDF generated successfully!");
      console.log("[Assessment] Base64 string length:", pdfBase64.length);
      console.log(
        "[Assessment] First 150 characters:",
        pdfBase64.substring(0, 150) + "...",
      );

      // Create backend payload using reusable helper
      const backendPayload = createPdfBackendPayload(pdfBase64, {
        reportId: "demo-report-assessment",
        reportType: "assessment",
        section: "assessment",
      });

      // Calculate file size
      const base64Length = pdfBase64.split(",")[1]?.length || 0;
      const fileSizeBytes = (base64Length * 3) / 4;
      const fileSizeKB = (fileSizeBytes / 1024).toFixed(2);

      // ===== SAVE PDF TO REDUX STATE =====
      console.log("[Assessment] === SAVING PDF TO REDUX STATE ===");
      console.log("[Assessment] Page: Assessment");
      console.log("[Assessment] Tab: Assessment");
      console.log("[Assessment] File Size:", fileSizeKB, "KB");

      dispatch(
        updateFileBase64({
          page: "Assessment",
          tab: "Assessment",
          fileBase64: pdfBase64,
          fileSizeKB: fileSizeKB,
        }),
      );

      console.log("[Assessment] ✓ PDF saved to Redux state successfully!");

      // Download the PDF to device using reusable helper
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const filename = `assessment-report-${timestamp}.pdf`;

      downloadPdfFromBase64(pdfBase64, filename, true);

      toast.success(`PDF generated and saved as ${filename}`, {
        duration: 5000,
      });

      // TODO: Send to backend API
      // const response = await fetch('/api/reports/assessment/pdf', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(backendPayload)
      // });
    } catch (error) {
      console.error("[Assessment] PDF generation failed:", error);
      toast.error("Failed to generate PDF. Check console for details");
    }
  }, [dispatch]);

  /**
   * TEST: Generate HTML with inline styles
   * This captures the AssessmentPageNew component as HTML with inline styles
   * Ready to be sent to backend for storage
   */
  const handleGenerateHtmlTest = useCallback(async () => {
    console.log("[Assessment] === TEST HTML GENERATION TRIGGERED ===");
    console.log("[Assessment] Checking if assessmentPageRef is available");

    if (!assessmentPageRef.current) {
      console.error("[Assessment] ERROR: assessmentPageRef is null!");
      toast.error("Unable to generate HTML - page reference not found");
      return;
    }

    try {
      console.log(
        "[Assessment] ✓ assessmentPageRef found, calling generateHtmlWithInlineStyles()",
      );
      toast.info("Generating HTML... Please wait", { duration: 2000 });

      // Use the reusable helper to generate HTML with inline styles
      const htmlWithInlineStyles =
        await assessmentPageRef.current.generateHtmlWithInlineStyles();

      console.log("[Assessment] ✓ HTML generated successfully!");
      console.log(
        "[Assessment] First 150 characters:",
        htmlWithInlineStyles.substring(0, 150) + "...",
      );

      // Create backend payload using reusable helper
      const backendPayload = createPdfBackendPayload(htmlWithInlineStyles, {
        reportId: "demo-report-assessment",
        reportType: "assessment",
        section: "assessment",
      });

      // Calculate file size
      const base64Length = htmlWithInlineStyles.split(",")[1]?.length || 0;
      const fileSizeBytes = (base64Length * 3) / 4;
      const fileSizeKB = (fileSizeBytes / 1024).toFixed(2);

      // ===== SAVE HTML TO REDUX STATE =====
      console.log("[Assessment] === SAVING HTML TO REDUX STATE ===");
      console.log("[Assessment] Page: Assessment");
      console.log("[Assessment] Tab: Assessment");
      console.log("[Assessment] File Size:", fileSizeKB, "KB");

      dispatch(
        updateFileBase64({
          page: "Assessment",
          tab: "Assessment",
          fileBase64: htmlWithInlineStyles,
          fileSizeKB: fileSizeKB,
        }),
      );

      console.log("[Assessment] ✓ HTML saved to Redux state successfully!");

      // Download the HTML to device using reusable helper
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const filename = `assessment-report-${timestamp}.html`;

      downloadHtmlWithInlineStyles(htmlWithInlineStyles, filename, true);

      toast.success(`HTML generated and saved as ${filename}`, {
        duration: 5000,
      });

      // TODO: Send to backend API
      // const response = await fetch('/api/reports/assessment/html', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(backendPayload)
      // });
    } catch (error) {
      console.error("[Assessment] HTML generation failed:", error);
      toast.error("Failed to generate HTML. Check console for details");
    }
  }, [dispatch]);

  /**
   * EXPERIMENTAL: Generate PDF using jsPDF directly in browser
   * This bypasses the backend and creates a PDF locally
   */
  const handleExperimentalPrint = useCallback(async () => {
    console.log("[Assessment] === EXPERIMENTAL PDF GENERATION TRIGGERED ===");
    console.log("[Assessment] Active tab:", activeTab);
    console.log("[Assessment] Current field data:", fieldData);
    console.log("[Assessment] Incident form data:", incidentFormData);

    try {
      toast.info("Generating PDF... Please wait", { duration: 2000 });

      // Get the latest merged field data from the AssessmentPageNew component
      // This includes local edits that haven't been saved yet
      const mergedData =
        assessmentPageRef.current?.getMergedFieldData() || fieldData;
      console.log(
        "[Assessment] Using merged field data from child component:",
        mergedData,
      );

      // Call the experimental PDF generator with merged field data and incident form data
      await generateAssessmentPdf(mergedData, incidentFormData || undefined);

      console.log("[Assessment] ✓ Experimental PDF generated successfully");
      toast.success("PDF downloaded successfully!");
    } catch (error) {
      console.error(
        "[Assessment] ❌ Experimental PDF generation failed:",
        error,
      );
      toast.error(
        "Failed to generate PDF. Please check the console for details.",
      );
    }
  }, [fieldData, incidentFormData, activeTab]);

  // ===== RENDER =====
  return (
    <div className="h-full w-full overflow-auto">
      {/* Loading Overlay - GET Assessment API */}
      {isLoadingAssessment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl">
            <svg
              className="animate-spin h-12 w-12 text-blue-600"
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
            <span className="text-lg font-semibold text-gray-700">
              Loading assessment data...
            </span>
          </div>
        </div>
      )}

      {/* Loading Overlay - SAVE API */}
      {isSaving && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl">
            <svg
              className="animate-spin h-12 w-12 text-green-600"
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
            <span className="text-lg font-semibold text-gray-700">
              Saving assessment data...
            </span>
            <span className="text-sm text-gray-500">
              Please wait while we save your work
            </span>
          </div>
        </div>
      )}

      {/* Loading Overlay - PRINT API */}
      {isPrinting && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl max-w-md">
            <svg
              className="animate-spin h-12 w-12 text-purple-600"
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
            <span className="text-lg font-semibold text-gray-700">
              Processing print request...
            </span>
            <div className="text-sm text-gray-500 text-center">
              <p>Uploading to server</p>
              <p>Generating PDF</p>
              <p>Downloading report</p>
            </div>
          </div>
        </div>
      )}

      <div className="min-h-full bg-gray-200 py-4 print:p-0 print:m-0 print:bg-white print:h-[297mm]">
        {/* Navigation Tabs and CSV Import/Export */}
        <NavigationTabs
          tabs={assessmentTabConfig}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onDownloadCSV={downloadCSV}
          onUploadCSV={() => fileInputRef.current?.click()}
          onOpenMap={() => {}} // No map needed for Assessment, but prop is required by type
        />

        {/* Hidden file input for CSV upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={uploadCSV}
        />

        {/* Rich Text Editor Toolbar */}
        <RichTextToolbar
          currentFocusedElement={currentFocusedElement}
          activeFormats={activeFormats}
          onCommand={execCommand}
          onImageUpload={() => imageInputRef.current?.click()}
        />

        {/* Hidden file input for image upload */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageUpload}
        />

        {/* Page Container - Exact A4 Size: 210mm x 297mm (8.27 x 11.69 inches) */}
        <div
          className="w-[210mm] h-[297mm] mx-auto bg-white shadow-lg relative overflow-hidden print:shadow-none print:mx-0"
          id="printable-area"
        >
          {/* Red Box - Page Size Indicator - Hidden in Print */}
          <div className="absolute inset-0 border-2 border-red-500 pointer-events-none z-20 print:hidden" />

          {/* Magenta Box - Safe Print Area (4mm inside page edges) - Hidden in Print */}
          <div className="absolute top-[4mm] left-[4mm] right-[4mm] bottom-[4mm] border-2 border-magenta-500 pointer-events-none z-20 print:hidden" />

          {/* Content Container - 176mm wide, centered with 17mm margins - THIS IS WHAT GETS PRINTED */}
          <div
            ref={printContentRef}
            className="absolute top-[4mm] left-[17mm] w-[176mm] h-[289mm] overflow-auto"
          >
            {/* Assessment Page */}
            {activeTab === "assessment" && (
              <AssessmentPageNew
                fieldData={fieldData}
                currentFocusedElement={currentFocusedElement}
                onFocus={setCurrentFocusedElement}
                onFieldChange={handleFieldChange}
                onFormatUpdate={updateFormatStates}
                ref={assessmentPageRef}
                readOnly={readOnly}
              />
            )}
          </div>
        </div>

        {/* Save Buttons */}
        <div className="w-[210mm] mx-auto mt-4 flex justify-end items-center gap-2 print:hidden">
          {/* Manual Save Button */}
          <Button
            onClick={handleSave}
            className="h-10 min-w-[160px] rounded-md border-2 border-[#1565c0] bg-[#e3f2fd] px-6 font-semibold text-black shadow-sm hover:bg-[#bbdefb] disabled:bg-slate-200 disabled:text-black disabled:opacity-100"
            disabled={readOnly || isSaving}
          >
            <Save className="w-4 h-4" />
            Save Now
          </Button>

          {/* Experimental PDF Generation Button */}
          {/* <Button
            onClick={handleExperimentalPrint}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 font-semibold flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            exp. print
          </Button> */}

          {/* TEST: Generate PDF Button */}
          {/* <Button
            onClick={handleGeneratePdfTest}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 font-semibold flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Generate PDF
          </Button> */}

          {/* TEST: Generate HTML Button */}
          {/* <Button
            onClick={handleGenerateHtmlTest}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 font-semibold flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Generate HTML
          </Button> */}
        </div>

        {/* Custom Font Imports - Required for Roboto fonts */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
          @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&family=Roboto+Condensed:wght@300;400;700&display=swap');
          
          .font-roboto {
            font-family: 'Roboto', sans-serif;
          }
          
          .font-roboto-condensed {
            font-family: 'Roboto Condensed', sans-serif;
          }
          
          /* Enhanced focus states for better UX */
          [contenteditable]:focus {
            outline: 2px solid #3b82f6;
            outline-offset: 1px;
            background-color: #eff6ff;
          }
          
          /* Smooth transitions for interactive elements */
          button, [contenteditable], input {
            transition: all 0.2s ease-in-out;
          }
          
          /* Print styles */
          @media print {
            @page {
              size: A4;
              margin: 0;
            }
            
            body {
              margin: 0;
              padding: 0;
            }
          }
        `,
          }}
        />
      </div>
    </div>
  );
}
