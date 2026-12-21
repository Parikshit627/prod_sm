import React, { useState, useRef, useCallback, useEffect } from "react";
import { Save, Printer } from "lucide-react";
import { Button } from "../../components/ui/button";
import { toast } from "sonner@2.0.3";
import { useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useAutoGenerateReport } from "../helperFunction/useAutoGenerateReport";
import { updateFileBase64 } from "../../store/slices/fileInfoSlice";
import {
  selectFileByPageAndTab,
  selectIsFileGenerated,
} from "../../store/selectors/fileInfoSelectors";

// Components
import NavigationTabs from "../survey/NavigationTabs";
import RichTextToolbar from "../survey/RichTextToolbar";
import SchedulePage, { SchedulePageRef } from "../ScheduleTabs/SchedulePage";
import AboutLossPage, { ParametersPageRef } from "../ScheduleTabs/Parameters";

// Hooks
import { useRichTextEditor } from "../hooks/useRichTextEditor";
import { useCSVManager } from "../hooks/useCSVManager";

// Experimental PDF Generator
import { generateSchedulePdf } from "../../Experiments/schedulePdfGenerator";
import { generateParametersPdf } from "../../Experiments/parametersPdfGenerator";

// Helper Functions
import {
  downloadPdfFromBase64,
  createPdfBackendPayload,
} from "../helperFunction/pdfGenerator";
import { downloadHtmlWithInlineStyles } from "../helperFunction/htmlDownloader";
import { generateHtmlWithInlineStyles } from "../helperFunction/htmlDownloader";
import { shortcutSwapper } from "../helperFunction/shortcutSwapper";

// Services
import { miscSurveyWizardService } from "../services/misc-survey-wizard-service";
import type {
  SaveScheduleRequest,
  SaveCattleParametersRequest,
} from "../services/misc-survey-wizard-service";
import { miscReportService } from "../services/misc-report-service";
import type { SaveCattleReportRequest } from "../services/misc-report-service";

// Data
import {
  initialSurveyData,
  tabsConfig,
} from "../../MISC_DUMMY_DATA/ScheduleDummyData";
import { SurveyFieldData } from "../../MISC_DUMMY_DATA/ScheduleDummyData";

// TODO: Replace with dynamic report ID from URL/router
const CURRENT_REPORT_ID = "demo-report-001";

interface ScheduleNewProps {
  readOnly?: boolean;
}

export function ScheduleNew({ readOnly = false }: ScheduleNewProps) {
  // ===== URL PARAMS & LOCALSTORAGE =====
  const [searchParams] = useSearchParams();
  const cattleIntimationGenId = searchParams.get("cattleIntimationGenId");
  const companyGenId = localStorage.getItem("companyGenId");
  // const [searchParams] = useSearchParams();
  // const readOnly = searchParams.get('readOnly') === 'true';

  console.log(
    "[ScheduleNew] cattleIntimationGenId from URL:",
    cattleIntimationGenId,
  );
  console.log("[ScheduleNew] companyGenId from localStorage:", companyGenId);

  // ===== STATE MANAGEMENT =====
  const [activeTab, setActiveTab] = useState("schedule");
  const [fieldData, setFieldData] =
    useState<SurveyFieldData>(initialSurveyData);
  const [parametersDataLoaded, setParametersDataLoaded] = useState(false); // Track if parameters data has been loaded
  const [scheduleDataLoaded, setScheduleDataLoaded] = useState(false); // Track if schedule data has been loaded

  // Loading states for API operations
  const [isLoadingSchedule, setIsLoadingSchedule] = useState(false); // For Schedule GET API
  const [isLoadingParameters, setIsLoadingParameters] = useState(false); // For Parameters GET API
  const [isSaving, setIsSaving] = useState(false); // For Save API
  const [isPrinting, setIsPrinting] = useState(false); // For Print API

  // ===== REDUX DISPATCH =====
  const dispatch = useDispatch();

  // ===== REFS =====
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const printContentRef = useRef<HTMLDivElement>(null);
  const schedulePageRef = useRef<SchedulePageRef>(null);
  const parametersPageRef = useRef<ParametersPageRef>(null);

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

  // ===== LOAD DATA FROM API WHEN PARAMETERS TAB IS ACTIVATED =====
  /**
   * Load cattle parameters data from API when Parameters tab is activated
   * Fetches parametersContent and preValuationContent only once when tab is first visited
   */
  useEffect(() => {
    console.log("[ScheduleNew] === TAB CHANGED - activeTab:", activeTab, "===");

    // Only proceed if we're on the parameters tab
    if (activeTab !== "parameters") {
      console.log("[ScheduleNew] Not on parameters tab - skipping API call");
      return;
    }

    // Only load data once
    if (parametersDataLoaded) {
      console.log(
        "[ScheduleNew] Parameters data already loaded - skipping API call",
      );
      return;
    }

    // Check if we have cattleIntimationGenId
    if (!cattleIntimationGenId) {
      console.log(
        "[ScheduleNew] No cattleIntimationGenId found in URL - using default template",
      );
      console.log(
        "[ScheduleNew] Default template will be used from initialSurveyData",
      );
      setParametersDataLoaded(true); // Mark as loaded to prevent future calls
      return;
    }

    console.log("[ScheduleNew] === LOADING PARAMETERS DATA FROM API ===");
    console.log("[ScheduleNew] cattleIntimationGenId:", cattleIntimationGenId);
    console.log("[ScheduleNew] Calling getCattleParameters API...");

    // Set loading state
    setIsLoadingParameters(true);

    // Call the getCattleParameters API
    miscSurveyWizardService
      .getCattleParameters({
        cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
      })
      .then((response) => {
        console.log(
          "[ScheduleNew] ✓ Get Cattle Parameters - Success Response:",
          response,
        );
        console.log("[ScheduleNew] - HTTP Status:", response.httpStatus);
        console.log("[ScheduleNew] - Message:", response.message);
        console.log(
          "[ScheduleNew] - Parameters Content Length:",
          response.data.data.parametersContent?.length || 0,
        );
        console.log(
          "[ScheduleNew] - Pre-Valuation Content Length:",
          response.data.data.preValuationContent?.length || 0,
        );

        // Check if data exists
        if (
          response.data.data.parametersContent ||
          response.data.data.preValuationContent
        ) {
          console.log(
            "[ScheduleNew] ✓ GET API returned data - populating form",
          );

          // Update fieldData with the loaded data
          setFieldData((prev) => ({
            ...prev,
            "parameters-content":
              response.data.data.parametersContent ||
              prev["parameters-content"],
            "pre-valuation-content":
              response.data.data.preValuationContent ||
              prev["pre-valuation-content"],
            "initial-info":
              response.data.data.parametersContent || prev["initial-info"],
            "asset-description":
              response.data.data.preValuationContent ||
              prev["asset-description"],
          }));

          console.log("[ScheduleNew] ✓ Field data updated with API response");
        } else {
          console.log(
            "[ScheduleNew] ⚠️ GET API returned empty data - using default template",
          );
          console.log(
            "[ScheduleNew] Default template will remain from initialSurveyData",
          );
        }

        console.log(
          "[ScheduleNew] =================================================",
        );

        // Set flag to indicate parameters data has been loaded
        setParametersDataLoaded(true);
      })
      .catch((error) => {
        console.error("[ScheduleNew] ✗ Get Cattle Parameters - Error:", error);

        if (error instanceof Error) {
          console.error("[ScheduleNew] Error message:", error.message);
          console.error("[ScheduleNew] Error stack:", error.stack);
        }

        // On error, fallback to default template
        console.log(
          "[ScheduleNew] ⚠️ API call failed - falling back to default template",
        );
        console.log(
          "[ScheduleNew] Default template will remain from initialSurveyData",
        );
        console.log(
          "[ScheduleNew] =================================================",
        );

        // Set flag to prevent retry on subsequent tab switches
        setParametersDataLoaded(true);
      })
      .finally(() => {
        // Reset loading state
        setIsLoadingParameters(false);
      });
  }, [activeTab, cattleIntimationGenId, parametersDataLoaded]);

  // ===== LOAD DATA FROM API WHEN SCHEDULE TAB IS ACTIVATED =====
  /**
   * Load schedule data from API when Schedule tab is activated
   * Fetches scheduleRecipientAuthority, scheduleCompanyName, scheduleCompanyAddress, and scheduleContent only once when tab is first visited
   */
  useEffect(() => {
    console.log("[ScheduleNew] === TAB CHANGED - activeTab:", activeTab, "===");

    // Only proceed if we're on the schedule tab
    if (activeTab !== "schedule") {
      console.log("[ScheduleNew] Not on schedule tab - skipping API call");
      return;
    }

    // Only load data once
    if (scheduleDataLoaded) {
      console.log(
        "[ScheduleNew] Schedule data already loaded - skipping API call",
      );
      return;
    }

    // Check if we have cattleIntimationGenId
    if (!cattleIntimationGenId) {
      console.log(
        "[ScheduleNew] No cattleIntimationGenId found in URL - loading default template with shortcut swapper",
      );

      // Get templates from initialSurveyData
      const templateCompanyName = initialSurveyData["schedule-company-name"];
      const templateCompanyAddress =
        initialSurveyData["schedule-company-address"];
      const templateContent = initialSurveyData["schedule-content"];

      console.log("[ScheduleNew] Original templates (before swap):");
      console.log("[ScheduleNew] - Company Name:", templateCompanyName);
      console.log("[ScheduleNew] - Company Address:", templateCompanyAddress);
      console.log(
        "[ScheduleNew] - Content (first 200 chars):",
        templateContent.substring(0, 200) + "...",
      );

      // Apply shortcutSwapper to replace keywords with Redux data
      console.log(
        "[ScheduleNew] Calling shortcutSwapper to replace keywords...",
      );
      const processedCompanyName = shortcutSwapper(templateCompanyName);
      const processedCompanyAddress = shortcutSwapper(templateCompanyAddress);
      const processedContent = shortcutSwapper(templateContent);

      console.log("[ScheduleNew] Processed templates (after swap):");
      console.log("[ScheduleNew] - Company Name:", processedCompanyName);
      console.log("[ScheduleNew] - Company Address:", processedCompanyAddress);
      console.log(
        "[ScheduleNew] - Content (first 200 chars):",
        processedContent.substring(0, 200) + "...",
      );

      // Update fieldData with processed templates
      setFieldData((prev) => ({
        ...prev,
        "schedule-company-name": processedCompanyName,
        "schedule-company-address": processedCompanyAddress,
        "schedule-content": processedContent,
      }));

      console.log(
        "[ScheduleNew] ✅ Template with swapped shortcuts loaded successfully!",
      );
      setScheduleDataLoaded(true); // Mark as loaded to prevent future calls
      return;
    }

    console.log("[ScheduleNew] === LOADING SCHEDULE DATA FROM API ===");
    console.log("[ScheduleNew] cattleIntimationGenId:", cattleIntimationGenId);
    console.log("[ScheduleNew] Calling getSchedule API...");

    // Set loading state
    setIsLoadingSchedule(true);

    // Call the getSchedule API
    miscSurveyWizardService
      .getSchedule({
        cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
      })
      .then((response) => {
        console.log(
          "[ScheduleNew] ✓ Get Schedule - Success Response:",
          response,
        );
        console.log("[ScheduleNew] - HTTP Status:", response.httpStatus);
        console.log("[ScheduleNew] - Message:", response.message);
        console.log(
          "[ScheduleNew] - Schedule Recipient Authority:",
          response.data.data.scheduleRecipientAuthority,
        );
        console.log(
          "[ScheduleNew] - Schedule Company Name:",
          response.data.data.scheduleCompanyName,
        );
        console.log(
          "[ScheduleNew] - Schedule Company Address:",
          response.data.data.scheduleCompanyAddress,
        );
        console.log(
          "[ScheduleNew] - Schedule Content Length:",
          response.data.data.scheduleContent?.length || 0,
        );

        // Check if data exists
        if (
          response.data.data.scheduleRecipientAuthority ||
          response.data.data.scheduleCompanyName ||
          response.data.data.scheduleCompanyAddress ||
          response.data.data.scheduleContent
        ) {
          console.log(
            "[ScheduleNew] ✓ GET API returned data - populating form",
          );

          // Update fieldData with the loaded data
          setFieldData((prev) => ({
            ...prev,
            "schedule-recipient-authority":
              response.data.data.scheduleRecipientAuthority ||
              prev["schedule-recipient-authority"],
            "schedule-company-name":
              response.data.data.scheduleCompanyName ||
              prev["schedule-company-name"],
            "schedule-company-address":
              response.data.data.scheduleCompanyAddress ||
              prev["schedule-company-address"],
            "schedule-content":
              response.data.data.scheduleContent || prev["schedule-content"],
          }));

          console.log("[ScheduleNew] ✓ Field data updated with API response");
        } else {
          console.log(
            "[ScheduleNew] ⚠️ GET API returned empty data - loading default template with shortcut swapper",
          );

          // Get templates from initialSurveyData
          const templateCompanyName =
            initialSurveyData["schedule-company-name"];
          const templateCompanyAddress =
            initialSurveyData["schedule-company-address"];
          const templateContent = initialSurveyData["schedule-content"];

          console.log("[ScheduleNew] Original templates (before swap):");
          console.log("[ScheduleNew] - Company Name:", templateCompanyName);
          console.log(
            "[ScheduleNew] - Company Address:",
            templateCompanyAddress,
          );
          console.log(
            "[ScheduleNew] - Content (first 200 chars):",
            templateContent.substring(0, 200) + "...",
          );

          // Apply shortcutSwapper to replace keywords with Redux data
          console.log(
            "[ScheduleNew] Calling shortcutSwapper to replace keywords...",
          );
          const processedCompanyName = shortcutSwapper(templateCompanyName);
          const processedCompanyAddress = shortcutSwapper(
            templateCompanyAddress,
          );
          const processedContent = shortcutSwapper(templateContent);

          console.log("[ScheduleNew] Processed templates (after swap):");
          console.log("[ScheduleNew] - Company Name:", processedCompanyName);
          console.log(
            "[ScheduleNew] - Company Address:",
            processedCompanyAddress,
          );
          console.log(
            "[ScheduleNew] - Content (first 200 chars):",
            processedContent.substring(0, 200) + "...",
          );

          // Update fieldData with processed templates
          setFieldData((prev) => ({
            ...prev,
            "schedule-company-name": processedCompanyName,
            "schedule-company-address": processedCompanyAddress,
            "schedule-content": processedContent,
          }));

          console.log(
            "[ScheduleNew] ✅ Template with swapped shortcuts loaded successfully!",
          );
        }

        console.log(
          "[ScheduleNew] =================================================",
        );

        // Set flag to indicate schedule data has been loaded
        setScheduleDataLoaded(true);
      })
      .catch((error) => {
        console.error("[ScheduleNew] ✗ Get Schedule - Error:", error);

        if (error instanceof Error) {
          console.error("[ScheduleNew] Error message:", error.message);
          console.error("[ScheduleNew] Error stack:", error.stack);
        }

        // On error, fallback to default template with shortcut swapper
        console.log(
          "[ScheduleNew] ⚠️ API call failed - loading default template with shortcut swapper",
        );

        // Get templates from initialSurveyData
        const templateCompanyName = initialSurveyData["schedule-company-name"];
        const templateCompanyAddress =
          initialSurveyData["schedule-company-address"];
        const templateContent = initialSurveyData["schedule-content"];

        console.log("[ScheduleNew] Original templates (before swap):");
        console.log("[ScheduleNew] - Company Name:", templateCompanyName);
        console.log("[ScheduleNew] - Company Address:", templateCompanyAddress);
        console.log(
          "[ScheduleNew] - Content (first 200 chars):",
          templateContent.substring(0, 200) + "...",
        );

        // Apply shortcutSwapper to replace keywords with Redux data
        console.log(
          "[ScheduleNew] Calling shortcutSwapper to replace keywords...",
        );
        const processedCompanyName = shortcutSwapper(templateCompanyName);
        const processedCompanyAddress = shortcutSwapper(templateCompanyAddress);
        const processedContent = shortcutSwapper(templateContent);

        console.log("[ScheduleNew] Processed templates (after swap):");
        console.log("[ScheduleNew] - Company Name:", processedCompanyName);
        console.log(
          "[ScheduleNew] - Company Address:",
          processedCompanyAddress,
        );
        console.log(
          "[ScheduleNew] - Content (first 200 chars):",
          processedContent.substring(0, 200) + "...",
        );

        // Update fieldData with processed templates
        setFieldData((prev) => ({
          ...prev,
          "schedule-company-name": processedCompanyName,
          "schedule-company-address": processedCompanyAddress,
          "schedule-content": processedContent,
        }));

        console.log(
          "[ScheduleNew] ✅ Template with swapped shortcuts loaded successfully!",
        );
        console.log(
          "[ScheduleNew] =================================================",
        );

        // Set flag to prevent retry on subsequent tab switches
        setScheduleDataLoaded(true);
      })
      .finally(() => {
        // Reset loading state
        setIsLoadingSchedule(false);
      });
  }, [activeTab, cattleIntimationGenId, scheduleDataLoaded]);

  // ===== EVENT HANDLERS =====
  /**
   * Handle field change
   * TODO: Implement debounced auto-save to backend
   * TODO: Add field validation
   * TODO: Track changes for audit trail
   */
  const handleFieldChange = useCallback(
    (fieldId: string, value: string) => {
      if (readOnly) return;

      setFieldData((prev) => ({
        ...prev,
        [fieldId]: value,
      }));
    },
    [readOnly],
  );

  /**
   * Handle image upload
   * TODO: Upload images to cloud storage (S3, Cloudinary, etc.)
   * TODO: Optimize image size before upload
   * TODO: Add image compression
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
   * Print document with HTML download
   * Downloads HTML with inline styles for backend PDF processing
   * Then uploads to server via saveCattleReport API
   */
  const printDocument = useCallback(async () => {
    console.log("[ScheduleNew] Print button clicked");
    console.log("[ScheduleNew] Active tab:", activeTab);

    // Validate cattleIntimationGenId
    if (!cattleIntimationGenId) {
      console.error(
        "[ScheduleNew] ERROR: cattleIntimationGenId is missing from URL!",
      );
      toast.error("Unable to print - Missing cattleIntimationGenId in URL");
      return;
    }

    if (!printContentRef.current) {
      console.error("[ScheduleNew] Print content ref is null");
      toast.error("Unable to print - content not found");
      return;
    }

    try {
      // Set loading state
      setIsPrinting(true);

      // ========== STEP 1: DOWNLOAD HTML LOCALLY WITH INLINE STYLES ==========
      console.log(
        "[ScheduleNew] === DOWNLOADING HTML WITH INLINE STYLES (LOCAL) ===",
      );

      try {
        // Determine filename based on active tab
        const filename =
          activeTab === "schedule" ? "schedule.html" : "parameters.html";
        const pageTitle =
          activeTab === "schedule"
            ? "Schedule Report"
            : "Cattle Parameters Report";

        console.log("[ScheduleNew] Downloading HTML file:", filename);

        // Download the HTML content as standalone file with inline styles
        await downloadHtmlWithInlineStyles(
          printContentRef.current,
          filename,
          pageTitle,
        );

        console.log("[ScheduleNew] ✓ HTML file downloaded locally:", filename);
        toast.success(`HTML file downloaded locally: ${filename}`, {
          duration: 3000,
        });
      } catch (htmlError) {
        console.error("[ScheduleNew] Local HTML download error:", htmlError);
        toast.error("Failed to download HTML file locally");
        // Continue with upload even if local download fails
      }

      // ========== STEP 2: CREATE HTML BLOB FOR SERVER UPLOAD ==========
      console.log("[ScheduleNew] === CREATING HTML BLOB FOR SERVER UPLOAD ===");
      console.log(
        "[ScheduleNew] Using the SAME HTML that was downloaded locally",
      );

      // Determine page title based on active tab
      const pageTitle =
        activeTab === "schedule"
          ? "Schedule Report"
          : "Cattle Parameters Report";

      // Generate the exact same HTML with inline styles using the helper function
      const completeHtml = await generateHtmlWithInlineStyles(
        printContentRef.current,
        pageTitle,
      );

      console.log(
        "[ScheduleNew] ✓ HTML document created for upload (with inline styles)",
      );
      console.log(
        "[ScheduleNew] HTML length:",
        completeHtml.length,
        "characters",
      );

      // Convert HTML string to Blob
      const htmlBlob = new Blob([completeHtml], { type: "text/html" });
      console.log(
        "[ScheduleNew] HTML Blob created, size:",
        htmlBlob.size,
        "bytes",
      );

      // ========== STEP 3: CALL SAVE CATTLE REPORT API ==========
      console.log("[ScheduleNew] === CALLING SAVE CATTLE REPORT API ===");

      // Determine document name based on active tab
      const docName =
        activeTab === "schedule" ? "Schedule_report" : "Parameters_report";
      console.log(
        "[ScheduleNew] Cattle Intimation Gen ID:",
        cattleIntimationGenId,
      );
      console.log("[ScheduleNew] Doc Name:", docName);

      toast.info("Uploading HTML to server...", { duration: 2000 });

      const reportRequest: SaveCattleReportRequest = {
        file: htmlBlob,
        cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
        docName: docName,
      };

      console.log(
        "[ScheduleNew] Calling miscReportService.saveCattleReport()...",
      );
      const response = await miscReportService.saveCattleReport(reportRequest);

      console.log("[ScheduleNew] ✓ API Response:", response);
      console.log("[ScheduleNew] - HTTP Status:", response.httpStatus);
      console.log("[ScheduleNew] - Message:", response.message);
      console.log("[ScheduleNew] - Document ID:", response.data.documentId);
      console.log("[ScheduleNew] - Document UUID:", response.data.docUuid);
      console.log("[ScheduleNew] - Document Name:", response.data.docName);
      console.log("[ScheduleNew] - Reference No:", response.data.referenceNo);

      toast.success(
        `Report uploaded to server! Document ID: ${response.data.documentId}`,
        { duration: 5000 },
      );

      // ========== STEP 4: GET PDF FROM SERVER AND DOWNLOAD ==========
      console.log("[ScheduleNew] === FETCHING PDF FROM SERVER ===");

      try {
        const docUuid = response.data.docUuid;
        const referenceNo = response.data.referenceNo;

        console.log("[ScheduleNew] Doc UUID:", docUuid);
        console.log("[ScheduleNew] Reference No:", referenceNo);

        toast.info("Fetching PDF from server...", { duration: 2000 });

        // Call getFileByReferenceNoAndUid API with uploadType defaulting to "report"
        console.log(
          "[ScheduleNew] Calling miscReportService.getFileByReferenceNoAndUid()...",
        );
        const pdfResponse = await miscReportService.getFileByReferenceNoAndUid({
          uuid: docUuid,
          referenceNo: referenceNo,
          uploadType: "report", // explicitly set to "report"
        });

        console.log(
          "[ScheduleNew] ✓ getFileByReferenceNoAndUid API Response:",
          pdfResponse,
        );
        console.log("[ScheduleNew] - Message:", pdfResponse.message);
        console.log("[ScheduleNew] - HTTP Status:", pdfResponse.httpStatus);
        console.log("[ScheduleNew] - Doc Name:", pdfResponse.data.docName);
        console.log("[ScheduleNew] - Doc Type:", pdfResponse.data.docType);
        console.log(
          "[ScheduleNew] - Base64 Data length:",
          pdfResponse.data.base64Data?.length || 0,
        );

        // Download PDF to user's device
        console.log("[ScheduleNew] === DOWNLOADING PDF TO DEVICE ===");
        const base64Data = pdfResponse.data.base64Data;

        if (base64Data) {
          // Create filename based on active tab
          const pdfFilename =
            activeTab === "schedule"
              ? "schedule-report.pdf"
              : "parameters-report.pdf";
          console.log("[ScheduleNew] PDF Filename:", pdfFilename);

          // Add data URI prefix to base64 string
          const base64WithPrefix = `data:application/pdf;base64,${base64Data}`;
          console.log(
            "[ScheduleNew] Base64 string starts with:",
            base64Data.substring(0, 50),
          );
          console.log(
            "[ScheduleNew] Added data URI prefix: data:application/pdf;base64,",
          );

          // Use downloadPdfFromBase64 helper function
          downloadPdfFromBase64(base64WithPrefix, pdfFilename, true);

          console.log("[ScheduleNew] ✓ PDF downloaded to device:", pdfFilename);
          toast.success(`PDF downloaded: ${pdfFilename}`, { duration: 3000 });

          // ========== UPDATE REDUX STATE WITH PDF BASE64 ==========
          console.log("[ScheduleNew] === SAVING PDF TO REDUX STATE ===");

          // Calculate file size
          const fileSizeBytes = (base64Data.length * 3) / 4;
          const fileSizeKB = (fileSizeBytes / 1024).toFixed(2);
          console.log("[ScheduleNew] File Size:", fileSizeKB, "KB");

          // Determine Redux tab name based on active tab
          const reduxTab = activeTab === "schedule" ? "Schedule" : "Parameters";

          // Dispatch to Redux - Save to "Schedule" page with appropriate tab
          dispatch(
            updateFileBase64({
              page: "Schedule",
              tab: reduxTab,
              fileBase64: base64WithPrefix,
              fileSizeKB: fileSizeKB,
            }),
          );

          console.log("[ScheduleNew] ✓ PDF saved to Redux state successfully!");
          console.log("[ScheduleNew] - Page: Schedule");
          console.log("[ScheduleNew] - Tab:", reduxTab);
          console.log("[ScheduleNew] - File Size:", fileSizeKB, "KB");
        } else {
          console.warn("[ScheduleNew] No base64 data in response");
          toast.warning("PDF fetched but no data available");
        }
      } catch (pdfFetchError) {
        console.error("[ScheduleNew] PDF fetch/download error:", pdfFetchError);
        if (pdfFetchError instanceof Error) {
          console.error("[ScheduleNew] Error message:", pdfFetchError.message);
          console.error("[ScheduleNew] Error stack:", pdfFetchError.stack);
          toast.warning(
            `Report uploaded but PDF download failed: ${pdfFetchError.message}`,
          );
        } else {
          toast.warning("Report uploaded but PDF download failed");
        }
      }

      console.log("[ScheduleNew] === REPORT PROCESS COMPLETE ===");
      console.log(
        `[ScheduleNew] ✓ HTML downloaded locally as ${activeTab === "schedule" ? "schedule.html" : "parameters.html"}`,
      );
      console.log(`[ScheduleNew] ✓ HTML uploaded to server as ${docName}`);
      console.log(
        "[ScheduleNew] ✓ PDF fetched from server and downloaded to device",
      );
      console.log("[ScheduleNew] ✓ PDF saved to Redux state");
    } catch (error) {
      console.error("[ScheduleNew] Report process error:", error);

      if (error instanceof Error) {
        console.error("[ScheduleNew] Error message:", error.message);
        console.error("[ScheduleNew] Error stack:", error.stack);
        toast.error(`Failed to process report: ${error.message}`);
      } else {
        toast.error("Failed to process report. Please try again.");
      }
    } finally {
      // Reset loading state
      setIsPrinting(false);
    }
  }, [activeTab, cattleIntimationGenId]);

  useAutoGenerateReport(
    printDocument,
    activeTab,
    setActiveTab,
    activeTab === "schedule" ? scheduleDataLoaded : parametersDataLoaded,
  );

  /**
   * Manual save handler
   * Triggers immediate save (bypasses debounce)
   * Calls saveSchedule API for schedule tab
   */
  const handleSave = useCallback(() => {
    if (readOnly) return;
    console.log("[ScheduleNew] ========== SAVE HANDLER TRIGGERED ==========");
    console.log("[ScheduleNew] Active Tab:", activeTab);

    // Set loading state
    setIsSaving(true);

    // ===== HANDLE SCHEDULE TAB SAVE =====
    if (activeTab === "schedule") {
      console.log("[ScheduleNew] ========== SAVING SCHEDULE DATA ==========");

      // Validate required parameters
      if (!cattleIntimationGenId) {
        console.error(
          "[ScheduleNew] ERROR: cattleIntimationGenId is missing from URL!",
        );
        toast.error("Unable to save - Missing cattleIntimationGenId in URL");
        return;
      }

      // Build the API request payload
      const saveSchedulePayload: SaveScheduleRequest = {
        data: {
          scheduleRecipientAuthority:
            fieldData["schedule-recipient-authority"] || "",
          scheduleCompanyName: fieldData["schedule-company-name"] || "",
          scheduleCompanyAddress: fieldData["schedule-company-address"] || "",
          scheduleContent: fieldData["schedule-content"] || "",
        },
        metaData: {
          cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
          createdBy: localStorage.getItem("userName") || "",
        },
      };

      console.log("[ScheduleNew] === SCHEDULE PAGE - BACKEND POST PAYLOAD ===");
      console.log(JSON.stringify(saveSchedulePayload, null, 2));
      console.log(
        "[ScheduleNew] =================================================",
      );
      console.log("[ScheduleNew] Payload Details:");
      console.log(
        "[ScheduleNew] - Cattle Intimation Gen ID:",
        saveSchedulePayload.metaData.cattleIntimationGenId,
      );
      console.log(
        "[ScheduleNew] - Created By:",
        saveSchedulePayload.metaData.createdBy,
      );
      console.log(
        "[ScheduleNew] - Schedule Recipient Authority:",
        saveSchedulePayload.data.scheduleRecipientAuthority,
      );
      console.log(
        "[ScheduleNew] - Schedule Company Name:",
        saveSchedulePayload.data.scheduleCompanyName,
      );
      console.log(
        "[ScheduleNew] - Schedule Company Address:",
        saveSchedulePayload.data.scheduleCompanyAddress,
      );
      console.log(
        "[ScheduleNew] - Schedule Content Length:",
        saveSchedulePayload.data.scheduleContent?.length || 0,
      );

      // Show loading toast
      toast.info("Saving schedule data...", { duration: 2000 });

      console.log(
        "[ScheduleNew] Calling miscSurveyWizardService.saveSchedule()...",
      );

      // Call the saveSchedule API
      miscSurveyWizardService
        .saveSchedule(saveSchedulePayload)
        .then((response) => {
          console.log(
            "[ScheduleNew] ✓ Save Schedule - Success Response:",
            response,
          );
          console.log("[ScheduleNew] - HTTP Status:", response.httpStatus);
          console.log("[ScheduleNew] - Message:", response.message);
          console.log("[ScheduleNew] - Data:", response.data);

          if (response.httpStatus !== "OK") {
            toast.error("Schedule save failed", {
              description:
                response.message || "The server did not save the schedule.",
              duration: 7000,
            });
            return;
          }

          toast.success("Schedule data saved successfully to backend!", {
            duration: 3000,
          });
          console.log(
            "[ScheduleNew] =================================================",
          );
        })
        .catch((error) => {
          console.error("[ScheduleNew] ✗ Save Schedule - Error:", error);

          if (error instanceof Error) {
            console.error("[ScheduleNew] Error message:", error.message);
            console.error("[ScheduleNew] Error stack:", error.stack);
            toast.error(`Failed to save schedule: ${error.message}`);
          } else {
            toast.error("Failed to save schedule data. Please try again.");
          }

          console.log(
            "[ScheduleNew] =================================================",
          );
        })
        .finally(() => {
          // Reset loading state
          setIsSaving(false);
        });

      return; // Exit early after handling schedule tab
    }

    // ===== HANDLE PARAMETERS TAB SAVE =====
    if (activeTab === "parameters") {
      console.log("[ScheduleNew] ========== SAVING PARAMETERS DATA ==========");

      // Validate required parameters
      if (!cattleIntimationGenId) {
        console.error(
          "[ScheduleNew] ERROR: cattleIntimationGenId is missing from URL!",
        );
        toast.error("Unable to save - Missing cattleIntimationGenId in URL");
        return;
      }

      // Build the API request payload
      const saveCattleParametersPayload: SaveCattleParametersRequest = {
        data: {
          parametersContent:
            fieldData["initial-info"] ||
            fieldData["parameters-content"] ||
            "",
          preValuationContent:
            fieldData["asset-description"] ||
            fieldData["pre-valuation-content"] ||
            "",
        },
        metaData: {
          cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
          createdBy: localStorage.getItem("userName") || "",
        },
      };

      console.log(
        "[ScheduleNew] === PARAMETERS PAGE - BACKEND POST PAYLOAD ===",
      );
      console.log(JSON.stringify(saveCattleParametersPayload, null, 2));
      console.log(
        "[ScheduleNew] =================================================",
      );
      console.log("[ScheduleNew] Payload Details:");
      console.log(
        "[ScheduleNew] - Cattle Intimation Gen ID:",
        saveCattleParametersPayload.metaData.cattleIntimationGenId,
      );
      console.log(
        "[ScheduleNew] - Created By:",
        saveCattleParametersPayload.metaData.createdBy,
      );
      console.log(
        "[ScheduleNew] - Parameters Content Length:",
        saveCattleParametersPayload.data.parametersContent?.length || 0,
      );
      console.log(
        "[ScheduleNew] - Pre-valuation Content Length:",
        saveCattleParametersPayload.data.preValuationContent?.length || 0,
      );

      // Show loading toast
      toast.info("Saving cattle parameters data...", { duration: 2000 });

      console.log(
        "[ScheduleNew] Calling miscSurveyWizardService.saveCattleParameters()...",
      );

      // Call the saveCattleParameters API
      miscSurveyWizardService
        .saveCattleParameters(saveCattleParametersPayload)
        .then((response) => {
          console.log(
            "[ScheduleNew] ✓ Save Cattle Parameters - Success Response:",
            response,
          );
          console.log("[ScheduleNew] - HTTP Status:", response.httpStatus);
          console.log("[ScheduleNew] - Message:", response.message);
          console.log("[ScheduleNew] - Data:", response.data);

          if (response.httpStatus !== "OK") {
            toast.error("Parameters save failed", {
              description:
                response.message ||
                "The server did not save the parameters.",
              duration: 7000,
            });
            return;
          }

          toast.success(
            "Cattle parameters data saved successfully to backend!",
            { duration: 3000 },
          );
          console.log(
            "[ScheduleNew] =================================================",
          );
        })
        .catch((error) => {
          console.error(
            "[ScheduleNew] ✗ Save Cattle Parameters - Error:",
            error,
          );

          if (error instanceof Error) {
            console.error("[ScheduleNew] Error message:", error.message);
            console.error("[ScheduleNew] Error stack:", error.stack);
            toast.error(`Failed to save cattle parameters: ${error.message}`);
          } else {
            toast.error(
              "Failed to save cattle parameters data. Please try again.",
            );
          }

          console.log(
            "[ScheduleNew] =================================================",
          );
        })
        .finally(() => {
          // Reset loading state
          setIsSaving(false);
        });

      return; // Exit early after handling parameters tab
    }
  }, [fieldData, activeTab, cattleIntimationGenId, readOnly]);

  /**
   * Generate PDF for current active tab
   * Generates PDF from either Schedule or Parameters page depending on active tab
   */
  const handleGeneratePdfTest = useCallback(async () => {
    console.log("[ScheduleNew] === TEST PDF GENERATION TRIGGERED ===");
    console.log("[ScheduleNew] Active Tab:", activeTab);

    // Determine which ref to use based on active tab
    const pageRef =
      activeTab === "schedule" ? schedulePageRef : parametersPageRef;
    const tabName = activeTab === "schedule" ? "Schedule" : "Parameters";

    console.log(`[ScheduleNew] Checking if ${tabName} page ref is available`);

    if (!pageRef.current) {
      console.error(`[ScheduleNew] ERROR: ${tabName} page ref is null!`);
      toast.error(
        `Unable to generate PDF - ${tabName} page reference not found`,
      );
      return;
    }

    try {
      console.log(
        `[ScheduleNew] ✓ ${tabName} page ref found, calling generatePdfBase64()`,
      );
      toast.info("Generating PDF... Please wait", { duration: 2000 });

      // Use the reusable helper to generate PDF
      const pdfBase64 = await pageRef.current.generatePdfBase64();

      console.log("[ScheduleNew] ✓ PDF generated successfully!");
      console.log("[ScheduleNew] Base64 string length:", pdfBase64.length);
      console.log(
        "[ScheduleNew] First 150 characters:",
        pdfBase64.substring(0, 150) + "...",
      );

      // Create backend payload using reusable helper
      const backendPayload = createPdfBackendPayload(pdfBase64, {
        reportId: CURRENT_REPORT_ID,
        reportType: "schedule",
        section: activeTab,
      });

      // Calculate file size
      const base64Length = pdfBase64.split(",")[1]?.length || 0;
      const fileSizeBytes = (base64Length * 3) / 4;
      const fileSizeKB = (fileSizeBytes / 1024).toFixed(2);

      // ===== SAVE PDF TO REDUX STATE =====
      console.log("[ScheduleNew] === SAVING PDF TO REDUX STATE ===");
      console.log("[ScheduleNew] Page: Schedule");
      console.log("[ScheduleNew] Tab:", tabName);
      console.log("[ScheduleNew] File Size:", fileSizeKB, "KB");

      dispatch(
        updateFileBase64({
          page: "Schedule",
          tab: tabName,
          fileBase64: pdfBase64,
          fileSizeKB: fileSizeKB,
        }),
      );

      console.log("[ScheduleNew] ✓ PDF saved to Redux state successfully!");

      // Download the PDF to device using reusable helper
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const filename = `${activeTab}-report-${timestamp}.pdf`;

      downloadPdfFromBase64(pdfBase64, filename, true);

      toast.success(`PDF generated and saved as ${filename}`, {
        duration: 5000,
      });

      // TODO: Send to backend API
      // const response = await fetch('/api/reports/schedule/pdf', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(backendPayload)
      // });
    } catch (error) {
      console.error("[ScheduleNew] PDF generation failed:", error);
      toast.error("Failed to generate PDF. Check console for details");
    }
  }, [activeTab, dispatch]);

  /**
   * EXPERIMENTAL: Generate PDF using jsPDF (client-side only)
   * This bypasses the backend and generates PDF directly in the browser
   * Supports both SCHEDULE and PARAMETERS tabs
   */
  const handleExperimentalPrint = useCallback(async () => {
    console.log("[ScheduleNew] === EXPERIMENTAL PDF GENERATION TRIGGERED ===");
    console.log("[ScheduleNew] Active tab:", activeTab);
    console.log("[ScheduleNew] Current field data:", fieldData);

    try {
      toast.info("Generating PDF... Please wait", { duration: 2000 });

      // Generate PDF based on active tab
      if (activeTab === "schedule") {
        console.log("[ScheduleNew] Calling generateSchedulePdf...");
        await generateSchedulePdf(fieldData);
      } else if (activeTab === "parameters") {
        console.log("[ScheduleNew] Calling generateParametersPdf...");
        await generateParametersPdf(fieldData);
      } else {
        toast.warning(`Experimental PDF is not available for ${activeTab} tab`);
        return;
      }

      console.log("[ScheduleNew] ✓ Experimental PDF generated successfully");
      toast.success("PDF downloaded successfully!");
    } catch (error) {
      console.error(
        "[ScheduleNew] ❌ Experimental PDF generation failed:",
        error,
      );
      toast.error(
        "Failed to generate PDF. Please check the console for details.",
      );
    }
  }, [fieldData, activeTab]);

  // ===== RENDER =====
  return (
    <div className="h-full w-full overflow-auto">
      {/* Loading Overlay - GET Schedule API */}
      {isLoadingSchedule && (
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
              Loading schedule data...
            </span>
          </div>
        </div>
      )}

      {/* Loading Overlay - GET Parameters API */}
      {isLoadingParameters && (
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
              Loading parameters data...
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
              {activeTab === "schedule"
                ? "Saving schedule data..."
                : "Saving parameters data..."}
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
          tabs={tabsConfig}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onDownloadCSV={downloadCSV}
          onUploadCSV={() => fileInputRef.current?.click()}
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
        <div className="w-[210mm] h-[297mm] mx-auto bg-white shadow-lg relative overflow-hidden print:shadow-none print:mx-0">
          {/* Red Box - Page Size Indicator - Hidden in Print */}
          <div className="absolute inset-0 border-2 border-red-500 pointer-events-none z-20 print:hidden" />

          {/* Magenta Box - Safe Print Area (4mm inside page edges) - Hidden in Print */}
          <div className="absolute top-[4mm] left-[4mm] right-[4mm] bottom-[4mm] border-2 border-magenta-500 pointer-events-none z-20 print:hidden" />

          {/* Content Container - 176mm wide, centered with 17mm margins - THIS IS WHAT GETS PRINTED */}
          <div
            ref={printContentRef}
            className="absolute top-[4mm] left-[17mm] w-[176mm] h-[289mm] overflow-auto"
          >
            {/* Schedule Page (Page 1) */}
            {activeTab === "schedule" && (
              <SchedulePage
                ref={schedulePageRef}
                fieldData={fieldData}
                currentFocusedElement={currentFocusedElement}
                onFocus={setCurrentFocusedElement}
                onFieldChange={handleFieldChange}
                onFormatUpdate={updateFormatStates}
                readOnly={readOnly}
              />
            )}

            {/* Parameters Page (Page 2 - formerly About Loss) */}
            {activeTab === "parameters" && (
              <AboutLossPage
                ref={parametersPageRef}
                fieldData={fieldData}
                currentFocusedElement={currentFocusedElement}
                onFocus={setCurrentFocusedElement}
                onFieldChange={handleFieldChange}
                onFormatUpdate={updateFormatStates}
              />
            )}
          </div>
        </div>

        {/* Save/Edit Button with Status Indicator */}
        <div className="w-[210mm] mx-auto mt-4 flex justify-end items-center print:hidden">
          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <Button
              onClick={handleSave}
              disabled={readOnly || isSaving}
              className="h-10 min-w-[160px] rounded-md border-2 border-[#1565c0] bg-[#e3f2fd] px-6 font-semibold text-black shadow-sm hover:bg-[#bbdefb] disabled:bg-slate-200 disabled:text-black disabled:opacity-100"
            >
              <Save className="w-4 h-4" />
              Save Now
            </Button>

            {/* Experimental Print Button - For SCHEDULE and PARAMETERS tabs */}
            {/* {(activeTab === 'schedule' || activeTab === 'parameters') && (
              <Button
                onClick={handleExperimentalPrint}
                className="bg-orange-600 hover:bg-orange-700 text-white px-3 py-2.5 text-sm font-semibold"
              >
                exp. print
              </Button>
            )} */}
          </div>
        </div>

        {/* Custom Font Imports - Required for Times New Roman and Roboto fonts */}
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
        button, [contenteditable] {
          transition: all 0.2s ease-in-out;
        }

        /* SchedulePage content styling */
        [data-tab="schedule"] .bold,
        [data-tab="schedule"] strong {
          font-weight: 700;
        }
        
        [data-tab="schedule"] .underline {
          text-decoration: underline;
        }
        
        [data-tab="schedule"] .italic,
        [data-tab="schedule"] em {
          font-style: italic;
        }
        
        [data-tab="schedule"] p {
          margin: 0;
          text-indent: 28px;
          text-align: justify;
          font-size: 12pt;
        }
        
        [data-tab="schedule"] p:first-child {
          margin-top: 0;
        }
        
        [data-tab="schedule"] p:last-child {
          margin-bottom: 0;
        }
        
        [data-tab="schedule"] .final-line {
          font-weight: 700;
        }
        
        [data-tab="schedule"] .narrow11 {
          font-family: "Arial Narrow", Arial, sans-serif;
          font-size: 11pt;
        }
        
        /* Print styles */
        @media print {
          [data-tab="schedule"] p {
            page-break-inside: avoid;
          }
        }

        /* Parameters page content styling */
        [data-tab="parameters"] p {
          margin: 0 0 0.5em 0;
          text-align: justify;
          font-size: 13pt;
        }
        
        [data-tab="parameters"] p:first-child {
          margin-top: 0;
        }
        
        [data-tab="parameters"] p:last-child {
          margin-bottom: 0;
        }
        
        [data-tab="parameters"] strong {
          font-weight: 700;
        }
        
        [data-tab="parameters"] em {
          font-style: italic;
        }
      `,
          }}
        />
      </div>
    </div>
  );
}
