/**
 * Conclusion Component - Insurance Survey Conclusion
 *
 * Main component for the Conclusion tab featuring:
 * - A4 Size: 210mm Ã— 297mm with exact print dimensions
 * - Rich text editing for observations
 * - Signature section
 * - Account details
 * - Auto-save functionality
 */

import React, { useState, useRef, useCallback, useEffect } from "react";
import { Save, Printer } from "lucide-react";
import { Button } from "../../components/ui/button";
import { toast } from "sonner@2.0.3";
import printJS from "print-js";
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useAutoGenerateReport } from "../helperFunction/useAutoGenerateReport";
import { updateFileBase64 } from "../../store/slices/fileInfoSlice";
import { incrementStatusRefreshTrigger } from "../../store/slices/miscIntimationSlice";
import {
  selectFileByPageAndTab,
  selectIsFileGenerated,
} from "../../store/selectors/fileInfoSelectors";
import type { RootState } from "../../store/store";
import NavigationTabs from "../survey/NavigationTabs";
import RichTextToolbar from "../survey/RichTextToolbar";
import ConclusionPage, { ConclusionPageRef } from "../Pages/ConclusionPage";
import { useRichTextEditor } from "../hooks/useRichTextEditor";
import { useCSVManager } from "../hooks/useCSVManager";
import { initialSurveyData } from "../../MISC_DUMMY_DATA/SurveyFieldData";
import type { SurveyFieldData } from "../../MISC_DUMMY_DATA/SurveyFieldData";
import {
  downloadPdfFromBase64,
  createPdfBackendPayload,
} from "../helperFunction/pdfGenerator";
import { downloadHtmlWithInlineStyles } from "../helperFunction/htmlDownloader";
import { miscSurveyWizardService } from "../services/misc-survey-wizard-service";
import type { SaveConclusionRequest } from "../services/misc-survey-wizard-service";
import { miscReportService } from "../services/misc-report-service";
import type { SaveCattleReportRequest } from "../services/misc-report-service";

// ===== EXPERIMENTAL: jsPDF Generator =====
import {
  generateConclusionPdf,
  parseConclusionData,
} from "../../Experiments/conclusionPdfGenerator";

// TODO: Replace with dynamic report ID from URL/router
const CURRENT_REPORT_ID = "demo-report-conclusion";

const conclusionTabConfig = [{ id: "conclusion", label: "CONCLUSION" }];

export function Conclusion() {
  // ===== URL PARAMS =====
  const [searchParams] = useSearchParams();
  const cattleIntimationGenIdParam = searchParams.get("cattleIntimationGenId");
  
const readOnly = searchParams.get("readOnly") === "true";

  console.log("[Conclusion] URL Search Params:", {
    cattleIntimationGenId: cattleIntimationGenIdParam,
    fullURL: window.location.href,
  });

  // Parse and validate the cattleIntimationGenId from URL
  const CATTLE_INTIMATION_GEN_ID = cattleIntimationGenIdParam
    ? parseInt(cattleIntimationGenIdParam, 10)
    : null;

  console.log(
    "[Conclusion] Parsed Cattle Intimation Gen ID:",
    CATTLE_INTIMATION_GEN_ID,
  );

  // ===== STATE MANAGEMENT =====
  const [activeTab, setActiveTab] = useState("conclusion");
  const [fieldData, setFieldData] = useState<SurveyFieldData>(() => {
    // Initialize with default data (no localStorage loading)
    return { ...initialSurveyData };
  });

  // ===== SAVE STATUS STATE (removed auto-save to localStorage) =====
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isSaving, setIsSaving] = useState(false); // For Save API
  const [isPrinting, setIsPrinting] = useState(false); // For Print API
  const [signatureBase64, setSignatureBase64] = useState<string>("");

  // ===== REDUX DISPATCH =====
  const dispatch = useDispatch();

  // ===== REDUX SELECTORS =====
  // Get company registration data from Redux for fallback
  const companyRegistration = useSelector(
    (state: RootState) => state.companyRegistration,
  );

  console.log("[Conclusion] Redux companyRegistration state:", {
    bankName: companyRegistration.bankName,
    accountNumber: companyRegistration.accountNumber,
    ifscCode: companyRegistration.ifscCode,
    licenseNumber: companyRegistration.licenseNumber,
    fullName: companyRegistration.fullName,
    isFetched: companyRegistration.isFetched,
  });

  // Get cattle intimation data from Redux for fallback (Legal Name, AADHAAR, PAN)
  const cattleIntimationDetails = useSelector(
    (state: RootState) => state.miscIntimation.cattleIntimationDetails,
  );

  console.log("[Conclusion] Redux cattleIntimationDetails state:", {
    insuredName: cattleIntimationDetails?.insuredName,
    insuredAadhaar: cattleIntimationDetails?.insuredAadhaar,
    insuredPAN: cattleIntimationDetails?.insuredPAN,
    insuredBankName: cattleIntimationDetails?.insuredBankName,
    insuredAccountNo: cattleIntimationDetails?.insuredAccountNo,
    insuredIFSC: cattleIntimationDetails?.insuredIFSC,
    surveyor: cattleIntimationDetails?.surveyor,
  });

  // ===== MERGED FIELD DATA =====
  // Merge Redux state with fieldData following data priority: GET API response > Redux state > Default values
  const mergedFieldData = React.useMemo(() => {
    console.log("[Conclusion] Creating merged field data");
    console.log("[Conclusion] Current fieldData:", fieldData);
    console.log(
      "[Conclusion] Cattle Intimation Details:",
      cattleIntimationDetails,
    );

    const merged = { ...fieldData };

    // Apply Redux data as fallback (lower priority)
    if (cattleIntimationDetails) {
      console.log("[Conclusion] Using cattle intimation details from Redux");

      // Legal Name - from insuredName
      if (cattleIntimationDetails.insuredName && !fieldData["legal-name"]) {
        merged["legal-name"] = cattleIntimationDetails.insuredName;
        console.log(
          "[Conclusion] Set legal-name from Redux:",
          cattleIntimationDetails.insuredName,
        );
      }

      // AADHAAR - from insuredAadhaar
      if (cattleIntimationDetails.insuredAadhaar && !fieldData["aadhaar"]) {
        merged["aadhaar"] = cattleIntimationDetails.insuredAadhaar;
        console.log(
          "[Conclusion] Set aadhaar from Redux:",
          cattleIntimationDetails.insuredAadhaar,
        );
      }

      // PAN - from insuredPAN
      if (cattleIntimationDetails.insuredPAN && !fieldData["pan"]) {
        merged["pan"] = cattleIntimationDetails.insuredPAN;
        console.log(
          "[Conclusion] Set pan from Redux:",
          cattleIntimationDetails.insuredPAN,
        );
      }

      // Bank - from insuredBankName
      if (cattleIntimationDetails.insuredBankName && !fieldData["bank-name"]) {
        merged["bank-name"] = cattleIntimationDetails.insuredBankName;
        console.log(
          "[Conclusion] Set bank-name from Redux:",
          cattleIntimationDetails.insuredBankName,
        );
      }

      // Account - from insuredAccountNo
      if (
        cattleIntimationDetails.insuredAccountNo &&
        !fieldData["account-number"]
      ) {
        merged["account-number"] = cattleIntimationDetails.insuredAccountNo;
        console.log(
          "[Conclusion] Set account-number from Redux:",
          cattleIntimationDetails.insuredAccountNo,
        );
      }

      // IFSC - from insuredIFSC
      if (cattleIntimationDetails.insuredIFSC && !fieldData["ifsc"]) {
        merged["ifsc"] = cattleIntimationDetails.insuredIFSC;
        console.log(
          "[Conclusion] Set ifsc from Redux:",
          cattleIntimationDetails.insuredIFSC,
        );
      }

      // Signature Name - from surveyor (ALWAYS OVERRIDE with Redux)
      if (cattleIntimationDetails.surveyor) {
        merged["signature-name"] = cattleIntimationDetails.surveyor;
        console.log(
          "[Conclusion] Set signature-name from Redux (priority):",
          cattleIntimationDetails.surveyor,
        );
      }
    }

    // Apply company registration data as fallback
    if (companyRegistration) {
      console.log("[Conclusion] Using company registration details from Redux");

      // Signature SLA - from licenseNumber (ALWAYS OVERRIDE with Redux)
      if (companyRegistration.licenseNumber) {
        merged["signature-sla"] = companyRegistration.licenseNumber;
        console.log(
          "[Conclusion] Set signature-sla from Redux (priority):",
          companyRegistration.licenseNumber,
        );
      }

      // Signature Company - from fullName (ALWAYS OVERRIDE with Redux)
      if (companyRegistration.fullName) {
        merged["signature-company"] = companyRegistration.fullName;
        console.log(
          "[Conclusion] Set signature-company from Redux (priority):",
          companyRegistration.fullName,
        );
      }
    }

    console.log("[Conclusion] Final merged field data:", merged);
    return merged;
  }, [fieldData, cattleIntimationDetails, companyRegistration]);

  // ===== REFS =====
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const printContentRef = useRef<HTMLDivElement>(null);
  const conclusionPageRef = useRef<ConclusionPageRef>(null);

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

  // ===== EVENT HANDLERS =====
  /**
   * Handle field change
   */
  const handleFieldChange = useCallback((fieldId: string, value: string) => {
    setFieldData((prev) => ({
      ...prev,
      [fieldId]: value,
    }));
  }, []);

  /**
   * Handle image upload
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
    console.log("[Conclusion] Print button clicked");
    console.log("[Conclusion] Active tab:", activeTab);

    // Validate cattleIntimationGenId
    if (!CATTLE_INTIMATION_GEN_ID) {
      console.error(
        "[Conclusion] ERROR: cattleIntimationGenId is missing from URL!",
      );
      toast.error("Unable to print - Missing cattleIntimationGenId in URL");
      return;
    }

    if (!printContentRef.current) {
      console.error("[Conclusion] Print content ref is null");
      toast.error("Unable to print - content not found");
      return;
    }

    try {
      console.log(
        "[Conclusion] Setting isPrinting to true - showing loading overlay",
      );
      setIsPrinting(true);
      const pdfBase64 = await conclusionPageRef.current.generatePdfBase64();
      console.log(pdfBase64);

      //       // ========== STEP 1: DOWNLOAD HTML LOCALLY WITH INLINE STYLES ==========
      //       console.log('[Conclusion] === DOWNLOADING HTML WITH INLINE STYLES (LOCAL) ===');

      //       try {
      //         // Download the HTML content as standalone file with inline styles
      //         await downloadHtmlWithInlineStyles(
      //           printContentRef.current,
      //           'conclusion.html',
      //           'Survey Conclusion Report'
      //         );

      //         console.log('[Conclusion] âœ“ HTML file downloaded locally: conclusion.html');
      //         toast.success('HTML file downloaded locally: conclusion.html', { duration: 3000 });

      //       } catch (htmlError) {
      //         console.error('[Conclusion] Local HTML download error:', htmlError);
      //         toast.error('Failed to download HTML file locally');
      //         // Continue with upload even if local download fails
      //       }

      // ========== STEP 2: CREATE HTML BLOB FOR SERVER UPLOAD ==========
      //abhi
      console.log("[Conclusion] === CREATING HTML BLOB FOR SERVER UPLOAD ===");

      const contentElement = printContentRef.current;
      const htmlContent = contentElement.innerHTML;

      // Create complete HTML document with inline styles
      const completeHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Survey Conclusion Report</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: 'Times New Roman', Times, serif;
      font-size: 11pt;
      line-height: 1.5;
      color: #000000;
      background-color: #ffffff;
      width: 210mm;
      padding: 10mm;
    }
    @page {
      size: A4;
      margin: 10mm;
    }
    table {
      border-collapse: collapse;
      width: 100%;
    }
    table td, table th {
      border: 1px solid #888888;
      padding: 5px;
      text-align: left;
    }
    .font-bold {
      font-weight: bold;
    }
    .text-center {
      text-align: center;
    }
    .italic {
      font-style: italic;
    }
  </style>
</head>
<body>
${htmlContent}
</body>
</html>`;

      console.log(
        "[Conclusion] HTML document created for upload, length:",
        completeHtml.length,
      );

      // Convert HTML string to Blob
      const htmlBlob = new Blob([completeHtml], { type: "text/html" });
      console.log(
        "[Conclusion] HTML Blob created, size:",
        htmlBlob.size,
        "bytes",
      );

      // ========== STEP 3: CALL SAVE CATTLE REPORT API ==========
      console.log("[Conclusion] === CALLING SAVE CATTLE REPORT API ===");
      console.log(
        "[Conclusion] Cattle Intimation Gen ID:",
        CATTLE_INTIMATION_GEN_ID,
      );
      console.log("[Conclusion] Doc Name: Conclusion_report");

      toast.info("Uploading HTML to server...", { duration: 2000 });

      const reportRequest: SaveCattleReportRequest = {
        file: htmlBlob,
        cattleIntimationGenId: CATTLE_INTIMATION_GEN_ID,
        docName: "Conclusion_report",
      };

      console.log(
        "[Conclusion] Calling miscReportService.saveCattleReport()...",
      );
      const response = await miscReportService.saveCattleReport(reportRequest);

      console.log("[Conclusion] âœ“ API Response:", response);
      console.log("[Conclusion] - HTTP Status:", response.httpStatus);
      console.log("[Conclusion] - Message:", response.message);
      console.log("[Conclusion] - Document ID:", response.data.documentId);
      console.log("[Conclusion] - Document UUID:", response.data.docUuid);
      console.log("[Conclusion] - Document Name:", response.data.docName);
      console.log("[Conclusion] - Reference No:", response.data.referenceNo);

      toast.success(
        `Report uploaded to server! Document ID: ${response.data.documentId}`,
        { duration: 5000 },
      );

      // ========== STEP 4: GET PDF FROM SERVER AND DOWNLOAD ==========
      console.log("[Conclusion] === FETCHING PDF FROM SERVER ===");

      try {
        const docUuid = response.data.docUuid;
        const referenceNo = response.data.referenceNo;

        console.log("[Conclusion] Doc UUID:", docUuid);
        console.log("[Conclusion] Reference No:", referenceNo);

        toast.info("Fetching PDF from server...", { duration: 2000 });

        // Call getFileByReferenceNoAndUid API with uploadType defaulting to "report"
        console.log(
          "[Conclusion] Calling miscReportService.getFileByReferenceNoAndUid()...",
        );
        const pdfResponse = await miscReportService.getFileByReferenceNoAndUid({
          uuid: docUuid,
          referenceNo: referenceNo,
          uploadType: "report", // explicitly set to "report"
        });

        console.log(
          "[Conclusion] âœ“ getFileByReferenceNoAndUid API Response:",
          pdfResponse,
        );
        console.log("[Conclusion] - Message:", pdfResponse.message);
        console.log("[Conclusion] - HTTP Status:", pdfResponse.httpStatus);
        console.log("[Conclusion] - Doc Name:", pdfResponse.data.docName);
        console.log("[Conclusion] - Doc Type:", pdfResponse.data.docType);
        console.log(
          "[Conclusion] - Base64 Data length:",
          pdfResponse.data.base64Data?.length || 0,
        );

        // Download PDF to user's device
        console.log("[Conclusion] === DOWNLOADING PDF TO DEVICE ===");
        const base64Data = pdfResponse.data.base64Data;

        if (base64Data) {
          // Create filename
          const pdfFilename = "conclusion-report.pdf";
          console.log("[Conclusion] PDF Filename:", pdfFilename);

          // Add data URI prefix to base64 string
          const base64WithPrefix = `data:application/pdf;base64,${base64Data}`;
          console.log(
            "[Conclusion] Base64 string starts with:",
            base64Data.substring(0, 50),
          );
          console.log(
            "[Conclusion] Added data URI prefix: data:application/pdf;base64,",
          );

          // Use downloadPdfFromBase64 helper function
          downloadPdfFromBase64(base64WithPrefix, pdfFilename, true);

          console.log("[Conclusion] âœ“ PDF downloaded to device:", pdfFilename);
          toast.success(`PDF downloaded: ${pdfFilename}`, { duration: 3000 });

          // ========== UPDATE REDUX STATE WITH PDF BASE64 ==========
          console.log("[Conclusion] === SAVING PDF TO REDUX STATE ===");

          // Calculate file size
          const fileSizeBytes = (base64Data.length * 3) / 4;
          const fileSizeKB = (fileSizeBytes / 1024).toFixed(2);
          console.log("[Conclusion] File Size:", fileSizeKB, "KB");

          // Dispatch to Redux - Save to "Conclusion" page, "Conclusion" tab
          dispatch(
            updateFileBase64({
              page: "Conclusion",
              tab: "Conclusion",
              fileBase64: base64WithPrefix,
              fileSizeKB: fileSizeKB,
            }),
          );

          console.log("[Conclusion] âœ“ PDF saved to Redux state successfully!");
          console.log("[Conclusion] - Page: Conclusion");
          console.log("[Conclusion] - Tab: Conclusion");
          console.log("[Conclusion] - File Size:", fileSizeKB, "KB");
        } else {
          console.warn("[Conclusion] No base64 data in response");
          toast.warning("PDF fetched but no data available");
        }
      } catch (pdfFetchError) {
        console.error("[Conclusion] PDF fetch/download error:", pdfFetchError);
        if (pdfFetchError instanceof Error) {
          console.error("[Conclusion] Error message:", pdfFetchError.message);
          console.error("[Conclusion] Error stack:", pdfFetchError.stack);
          toast.warning(
            `Report uploaded but PDF download failed: ${pdfFetchError.message}`,
          );
        } else {
          toast.warning("Report uploaded but PDF download failed");
        }
      }

      console.log("[Conclusion] === REPORT PROCESS COMPLETE ===");
      console.log("[Conclusion] âœ“ HTML downloaded locally as conclusion.html");
      console.log(
        "[Conclusion] âœ“ HTML uploaded to server as Conclusion_report",
      );
      console.log(
        "[Conclusion] âœ“ PDF fetched from server and downloaded to device",
      ); //abhi
    } catch (error) {
      console.error("[Conclusion] Report process error:", error);

      if (error instanceof Error) {
        console.error("[Conclusion] Error message:", error.message);
        console.error("[Conclusion] Error stack:", error.stack);
        toast.error(`Failed to process report: ${error.message}`);
      } else {
        toast.error("Failed to process report. Please try again.");
      }
    } finally {
      console.log(
        "[Conclusion] Setting isPrinting to false - hiding loading overlay",
      );
      setIsPrinting(false);
    }
  }, [activeTab, CATTLE_INTIMATION_GEN_ID, dispatch]);

  useAutoGenerateReport(printDocument, undefined, undefined, !isLoadingData);

  /**
   * Manual save handler
   * Triggers immediate save (bypasses debounce) and sends to backend API
   */
  const handleSave = useCallback(async () => {
    console.log("[Conclusion] ========== SAVE HANDLER TRIGGERED ==========");

    // Validate cattleIntimationGenId
    if (!CATTLE_INTIMATION_GEN_ID) {
      console.error(
        "[Conclusion] ERROR: cattleIntimationGenId is missing from URL!",
      );
      toast.error("Unable to save - Missing cattleIntimationGenId in URL");
      return;
    }

    // Validate conclusionPageRef
    if (!conclusionPageRef.current) {
      console.error("[Conclusion] ERROR: conclusionPageRef is null!");
      toast.error("Unable to save - form reference not found");
      return;
    }

    try {
      console.log(
        "[Conclusion] Setting isSaving to true - showing loading overlay",
      );
      setIsSaving(true);

      // Get form data from ConclusionPage component
      const formDataPayload = conclusionPageRef.current.getFormData();
      
      console.log(
        "[Conclusion] Form data retrieved from ConclusionPage:",
        formDataPayload,
      );

      // Transform to API payload structure
      const apiPayload: SaveConclusionRequest = {
        data: {
          observationsAndNotes: formDataPayload.data.observationsAndNotes,
          proximateCauseOfLoss: formDataPayload.data.proximateCauseOfLoss,
          concludingRemarks: formDataPayload.data.concludingRemarks,
          disclaimers: formDataPayload.data.disclaimers,
          signatureSection: formDataPayload.data.signatureSection,
          accountDetails: formDataPayload.data.accountDetails,
        },
        metaData: {
          cattleIntimationGenId: CATTLE_INTIMATION_GEN_ID,
          createdBy: localStorage.getItem("userName") || "",
        },
      };

      console.log(
        "[Conclusion] API Payload Structure:",
        JSON.stringify(apiPayload, null, 2),
      );
      console.log("[Conclusion] Payload Details:");
      console.log(
        "[Conclusion] - Cattle Intimation Gen ID:",
        apiPayload.metaData.cattleIntimationGenId,
      );
      console.log("[Conclusion] - Created By:", apiPayload.metaData.createdBy);
      console.log(
        "[Conclusion] - Observations Length:",
        apiPayload.data.observationsAndNotes.length,
      );
      console.log(
        "[Conclusion] - Proximate Cause Length:",
        apiPayload.data.proximateCauseOfLoss.length,
      );
      console.log(
        "[Conclusion] - Concluding Remarks Length:",
        apiPayload.data.concludingRemarks.length,
      );
      console.log(
        "[Conclusion] - Signature Name:",
        apiPayload.data.signatureSection.signatureName,
      );
      console.log(
        "[Conclusion] - Legal Name:",
        apiPayload.data.accountDetails.legalName,
      );

      // Show loading toast
      toast.info("Saving conclusion data...", { duration: 2000 });

      // Call the API
      console.log(
        "[Conclusion] Calling miscSurveyWizardService.saveConclusion()...",
      );
      const response = await miscSurveyWizardService.saveConclusion(apiPayload);

      console.log("[Conclusion] âœ“ API Response:", response);
      console.log("[Conclusion] - HTTP Status:", response.httpStatus);
      console.log("[Conclusion] - Message:", response.message);

      // Set save status and last saved time
      setSaveStatus("saved");
      setLastSaved(new Date());

      // Show success toast
      toast.success("Conclusion data saved successfully to backend!", {
        duration: 3000,
      });

      // Trigger status refresh in MiscTabBar to update tab lock states
      console.log(
        "[Conclusion] ========== TRIGGERING STATUS REFRESH ==========",
      );
      console.log(
        "[Conclusion] Dispatching incrementStatusRefreshTrigger action...",
      );
      dispatch(incrementStatusRefreshTrigger());
      console.log(
        "[Conclusion] âœ“ Status refresh triggered - MiscTabBar will fetch latest currentStatus",
      );
      console.log(
        "[Conclusion] ========== STATUS REFRESH DISPATCHED ==========",
      );

      console.log(
        "[Conclusion] =================================================",
      );
    } catch (error) {
      console.error("[Conclusion] âœ— Save failed:", error);

      if (error instanceof Error) {
        console.error("[Conclusion] Error message:", error.message);
        console.error("[Conclusion] Error stack:", error.stack);
        toast.error(`Failed to save: ${error.message}`);
      } else {
        toast.error("Failed to save conclusion data. Please try again.");
      }

      console.log(
        "[Conclusion] =================================================",
      );
    } finally {
      console.log(
        "[Conclusion] Setting isSaving to false - hiding loading overlay",
      );
      setIsSaving(false);
    }
  }, [CATTLE_INTIMATION_GEN_ID, dispatch]);

  /**
   * TEST: Generate PDF as base64 string
   * This captures the ConclusionPage component as a PDF and converts it to base64
   * Ready to be sent to backend for storage
   */
  const handleGeneratePdfTest = useCallback(async () => {
    console.log("[Conclusion] === TEST PDF GENERATION TRIGGERED ===");
    console.log("[Conclusion] Checking if conclusionPageRef is available");

    if (!conclusionPageRef.current) {
      console.error("[Conclusion] ERROR: conclusionPageRef is null!");
      toast.error("Unable to generate PDF - page reference not found");
      return;
    }

    try {
      console.log(
        "[Conclusion] âœ“ conclusionPageRef found, calling generatePdfBase64()",
      );
      toast.info("Generating PDF... Please wait", { duration: 2000 });

      // Use the reusable helper to generate PDF
      const pdfBase64 = await conclusionPageRef.current.generatePdfBase64();

      console.log("[Conclusion] âœ“ PDF generated successfully!");
      console.log("[Conclusion] Base64 string length:", pdfBase64.length);
      console.log(
        "[Conclusion] First 150 characters:",
        pdfBase64.substring(0, 150) + "...",
      );

      // Create backend payload using reusable helper
      const backendPayload = createPdfBackendPayload(pdfBase64, {
        reportId: "preliminary-stage-001",
        reportType: "preliminary-stage",
        section: "conclusion",
      });

      // Calculate file size
      const base64Length = pdfBase64.split(",")[1]?.length || 0;
      const fileSizeBytes = (base64Length * 3) / 4;
      const fileSizeKB = (fileSizeBytes / 1024).toFixed(2);

      // ===== SAVE PDF TO REDUX STATE =====
      console.log("[Conclusion] === SAVING PDF TO REDUX STATE ===");
      console.log("[Conclusion] Page: Conclusion");
      console.log("[Conclusion] Tab: Conclusion");
      console.log("[Conclusion] File Size:", fileSizeKB, "KB");

      dispatch(
        updateFileBase64({
          page: "Conclusion",
          tab: "Conclusion",
          fileBase64: pdfBase64,
          fileSizeKB: fileSizeKB,
        }),
      );

      console.log("[Conclusion] âœ“ PDF saved to Redux state successfully!");

      // Download the PDF to device using reusable helper
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const filename = `conclusion-report-${timestamp}.pdf`;

      downloadPdfFromBase64(pdfBase64, filename, true);

      toast.success(`PDF generated and saved as ${filename}`, {
        duration: 5000,
      });

      // TODO: Send to backend API
      // const response = await fetch('/api/reports/conclusion/pdf', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(backendPayload)
      // });
    } catch (error) {
      console.error("[Conclusion] PDF generation failed:", error);
      toast.error("Failed to generate PDF. Check console for details");
    }
  }, [dispatch]);

  /**
   * EXPERIMENTAL: Generate PDF using jsPDF (browser-side)
   * This is an experiment to test frontend PDF generation without backend
   */
  const handleExperimentalPrint = useCallback(async () => {
    console.log(
      "[Conclusion] ========== EXPERIMENTAL PDF GENERATION ==========",
    );
    console.log("[Conclusion] Using jsPDF to generate PDF directly in browser");

    try {
      toast.info("Generating PDF with jsPDF...", { duration: 2000 });

      // Parse the field data into structured format
      console.log("[Conclusion] Parsing conclusion data...");
      const conclusionData = parseConclusionData(
        mergedFieldData,
        signatureBase64,
      );

      console.log("[Conclusion] Parsed data:", conclusionData);
      console.log("[Conclusion] Calling generateConclusionPdf()...");

      // Generate and download PDF
      await generateConclusionPdf(conclusionData);

      console.log("[Conclusion] âœ… Experimental PDF generation complete!");
      toast.success("Experimental PDF generated and downloaded!", {
        duration: 5000,
      });
    } catch (error) {
      console.error(
        "[Conclusion] âŒ Experimental PDF generation failed:",
        error,
      );
      if (error instanceof Error) {
        toast.error(`PDF generation failed: ${error.message}`);
      } else {
        toast.error("Failed to generate PDF. Check console for details");
      }
    }

    console.log("[Conclusion] ========== EXPERIMENTAL PDF COMPLETE ==========");
  }, [mergedFieldData, signatureBase64]);

  // ===== FETCH CONCLUSION DATA ON MOUNT =====
  useEffect(() => {
    const fetchConclusionData = async () => {
      console.log(
        "[Conclusion] ========== FETCHING CONCLUSION DATA ON MOUNT ==========",
      );
      console.log(
        "[Conclusion] Cattle Intimation Gen ID:",
        CATTLE_INTIMATION_GEN_ID,
      );

      try {
        setIsLoadingData(true);

        // Call the GET API
        console.log(
          "[Conclusion] Calling miscSurveyWizardService.getConclusion()...",
        );
        const response = await miscSurveyWizardService.getConclusion({
          cattleIntimationGenId: CATTLE_INTIMATION_GEN_ID,
        });

        console.log("[Conclusion] âœ“ GET API Response:", response);
        console.log("[Conclusion] - HTTP Status:", response.httpStatus);
        console.log("[Conclusion] - Message:", response.message);

        // Check if data exists
        if (response.data && response.data.data) {
          const conclusionData = response.data.data;

          console.log(
            "[Conclusion] âœ“ Conclusion data found, populating form fields",
          );
          console.log(
            "[Conclusion] - Observations Length:",
            conclusionData.observationsAndNotes.length,
          );
          console.log(
            "[Conclusion] - Proximate Cause Length:",
            conclusionData.proximateCauseOfLoss.length,
          );
          console.log(
            "[Conclusion] - Concluding Remarks Length:",
            conclusionData.concludingRemarks.length,
          );
          console.log(
            "[Conclusion] - Signature Name:",
            conclusionData.signatureSection.signatureName,
          );
          console.log(
            "[Conclusion] - Legal Name:",
            conclusionData.accountDetails.legalName,
          );

          // Use Redux companyRegistration as fallback for account details
          console.log("[Conclusion] === ACCOUNT DETAILS FALLBACK LOGIC ===");
          console.log(
            "[Conclusion] API Bank Name:",
            conclusionData.accountDetails.bankName,
          );
          console.log(
            "[Conclusion] API Account Number:",
            conclusionData.accountDetails.accountNumber,
          );
          console.log(
            "[Conclusion] API IFSC:",
            conclusionData.accountDetails.ifsc,
          );
          console.log(
            "[Conclusion] Redux Bank Name:",
            companyRegistration.bankName,
          );
          console.log(
            "[Conclusion] Redux Account Number:",
            companyRegistration.accountNumber,
          );
          console.log(
            "[Conclusion] Redux IFSC Code:",
            companyRegistration.ifscCode,
          );

          // Use Redux cattleIntimationDetails as fallback for insured details
          console.log(
            "[Conclusion] API Legal Name:",
            conclusionData.accountDetails.legalName,
          );
          console.log(
            "[Conclusion] API AADHAAR:",
            conclusionData.accountDetails.aadhaar,
          );
          console.log(
            "[Conclusion] API PAN:",
            conclusionData.accountDetails.pan,
          );
          console.log(
            "[Conclusion] Redux Insured Name:",
            cattleIntimationDetails?.insuredName,
          );
          console.log(
            "[Conclusion] Redux Insured Aadhaar:",
            cattleIntimationDetails?.insuredAadhaar,
          );
          console.log(
            "[Conclusion] Redux Insured PAN:",
            cattleIntimationDetails?.insuredPAN,
          );

          // Determine which values to use (API first, then Redux fallback)
          const finalBankName =
            conclusionData.accountDetails.bankName ||
            companyRegistration.bankName ||
            "";
          const finalAccountNumber =
            conclusionData.accountDetails.accountNumber ||
            (companyRegistration.accountNumber
              ? String(companyRegistration.accountNumber)
              : "");
          const finalIfsc =
            conclusionData.accountDetails.ifsc ||
            companyRegistration.ifscCode ||
            "";
          const finalLegalName =
            conclusionData.accountDetails.legalName ||
            cattleIntimationDetails?.insuredName ||
            "";
          const finalAadhaar =
            conclusionData.accountDetails.aadhaar ||
            cattleIntimationDetails?.insuredAadhaar ||
            "";
          const finalPan =
            conclusionData.accountDetails.pan ||
            cattleIntimationDetails?.insuredPAN ||
            "";

          console.log("[Conclusion] === FINAL VALUES (API || Redux) ===");
          console.log("[Conclusion] Final Bank Name:", finalBankName);
          console.log("[Conclusion] Final Account Number:", finalAccountNumber);
          console.log("[Conclusion] Final IFSC:", finalIfsc);
          console.log("[Conclusion] Final Legal Name:", finalLegalName);
          console.log("[Conclusion] Final AADHAAR:", finalAadhaar);
          console.log("[Conclusion] Final PAN:", finalPan);
          console.log(
            "[Conclusion] ==========================================",
          );

          // Signature field fallbacks - Redux || API (Redux takes priority!)
          const finalSignatureName =
            cattleIntimationDetails?.surveyor ||
            conclusionData.signatureSection.signatureName ||
            "";
          const finalSignatureSla =
            companyRegistration.licenseNumber ||
            conclusionData.signatureSection.signatureSla ||
            "";
          const finalSignatureCompany =
            companyRegistration.fullName ||
            conclusionData.signatureSection.signatureCompany ||
            "";

          console.log("[Conclusion] === SIGNATURE VALUES (Redux || API) ===");
          console.log("[Conclusion] Final Signature Name:", finalSignatureName);
          console.log("[Conclusion] Final Signature SLA:", finalSignatureSla);
          console.log(
            "[Conclusion] Final Signature Company:",
            finalSignatureCompany,
          );
          console.log(
            "[Conclusion] ==========================================",
          );

          // Transform API response to fieldData format
          const transformedData: SurveyFieldData = {
            ...initialSurveyData, // Start with defaults to ensure all fields exist
            "observations-content": conclusionData.observationsAndNotes || "",
            "proximate-cause-content":
              conclusionData.proximateCauseOfLoss || "",
            "concluding-remarks-content":
              conclusionData.concludingRemarks || "",
            "bold-disclaimer": conclusionData.disclaimers.boldDisclaimer || "",
            "disclosure-text": conclusionData.disclaimers.disclosureText || "",
            "thank-you-text": conclusionData.disclaimers.thankYouText || "",
            "signature-name": finalSignatureName, // Use fallback logic
            "signature-sla": finalSignatureSla, // Use fallback logic
            "signature-company": finalSignatureCompany, // Use fallback logic
            enclosures: conclusionData.signatureSection.enclosures || "",
            "legal-name": finalLegalName, // Use fallback logic
            "bank-name": finalBankName, // Use fallback logic
            aadhaar: finalAadhaar, // Use fallback logic
            "account-number": finalAccountNumber, // Use fallback logic
            pan: finalPan, // Use fallback logic
            ifsc: finalIfsc, // Use fallback logic
          };

          setFieldData(transformedData);
          console.log(
            "[Conclusion] âœ“ Form fields populated with backend data + Redux fallbacks",
          );
          toast.success("Conclusion data loaded successfully", {
            duration: 2000,
          });
        } else {
          console.log(
            "[Conclusion] âš  No conclusion data found, using default template",
          );
          toast.info("No saved data found. Using default template.", {
            duration: 2000,
          });
        }

        console.log(
          "[Conclusion] =================================================",
        );
      } catch (error) {
        console.error("[Conclusion] âœ— Failed to fetch conclusion data:", error);

        if (error instanceof Error) {
          console.error("[Conclusion] Error message:", error.message);
          console.error("[Conclusion] Error stack:", error.stack);
        }

        // Don't show error toast - just use default template
        console.log("[Conclusion] Using default template due to error");

        console.log(
          "[Conclusion] =================================================",
        );
      } finally {
        setIsLoadingData(false);
      }
    };

    fetchConclusionData();
  }, []); // Run only on mount

  // ===== FETCH SIGNATURE IMAGE ON MOUNT =====
  useEffect(() => {
    const fetchSignatureImage = async () => {
      console.log(
        "[Conclusion] ========== FETCHING SIGNATURE IMAGE ==========",
      );

      // Get surveyorSignUUID from Redux intimation state
      const surveyorSignUUID = cattleIntimationDetails?.surveyorSignUUID;
      console.log(
        "[Conclusion] Surveyor Sign UUID from Redux:",
        surveyorSignUUID,
      );

      if (!surveyorSignUUID) {
        console.log("[Conclusion] âš  No surveyorSignUUID found in Redux state");
        console.log(
          "[Conclusion] =================================================",
        );
        return;
      }

      // Get regAbbreviation from localStorage
      const regAbbreviation = localStorage.getItem("regAbbreviation");
      console.log(
        "[Conclusion] Reg Abbreviation from localStorage:",
        regAbbreviation,
      );

      if (!regAbbreviation) {
        console.log("[Conclusion] âš  No regAbbreviation found in localStorage");
        console.log(
          "[Conclusion] =================================================",
        );
        return;
      }

      try {
        console.log(
          "[Conclusion] Calling miscReportService.getFileByRegAbbreviationAndUid()...",
        );
        console.log("[Conclusion] Parameters:");
        console.log("[Conclusion] - uuid:", surveyorSignUUID);
        console.log("[Conclusion] - regAbbreviation:", regAbbreviation);
        console.log("[Conclusion] - uploadType: sign");

        const response = await miscReportService.getFileByRegAbbreviationAndUid(
          {
            uuid: surveyorSignUUID,
            regAbbreviation: regAbbreviation,
            uploadType: "sign",
          },
        );

        console.log("[Conclusion] âœ“ API Response:", response);
        console.log("[Conclusion] - HTTP Status:", response.httpStatus);
        console.log("[Conclusion] - Message:", response.message);
        console.log("[Conclusion] - File Name:", response.fileName);
        console.log(
          "[Conclusion] - Base64 Data length:",
          response.base64Data?.length || 0,
        );

        if (response.base64Data) {
          // Add data URI prefix to base64 string
          const base64WithPrefix = `data:image/png;base64,${response.base64Data}`;
          console.log(
            "[Conclusion] âœ“ Added data URI prefix: data:image/png;base64,",
          );

          setSignatureBase64(base64WithPrefix);
          console.log("[Conclusion] âœ“ Signature image saved to state");
        } else {
          console.warn("[Conclusion] âš  No base64 data in response");
        }

        console.log(
          "[Conclusion] =================================================",
        );
      } catch (error) {
        console.error("[Conclusion] âœ— Failed to fetch signature image:", error);

        if (error instanceof Error) {
          console.error("[Conclusion] Error message:", error.message);
          console.error("[Conclusion] Error stack:", error.stack);
        }

        console.log(
          "[Conclusion] =================================================",
        );
      }
    };

    // Only fetch if cattleIntimationDetails is available
    if (cattleIntimationDetails) {
      fetchSignatureImage();
    }
  }, [cattleIntimationDetails]); // Re-run when cattleIntimationDetails changes

  // ===== RENDER =====
  return (
    <div className="h-full w-full overflow-auto">
      {/* Loading Overlay - GET API */}
      {isLoadingData && (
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
              Loading conclusion data...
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
              Saving conclusion data...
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
          tabs={conclusionTabConfig}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onDownloadCSV={downloadCSV}
          onUploadCSV={() => fileInputRef.current?.click()}
          onOpenMap={() => {}}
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
            {/* Conclusion Page (Page 1) */}
            {activeTab === "conclusion" && (
              <ConclusionPage
                fieldData={mergedFieldData}
                currentFocusedElement={currentFocusedElement}
                onFocus={setCurrentFocusedElement}
                onFieldChange={handleFieldChange}
                onFormatUpdate={updateFormatStates}
                signatureBase64={signatureBase64}
                ref={conclusionPageRef}
                readOnly={readOnly}
              />
            )}
          </div>
        </div>

        {/* Save/Edit Button with Status Indicator */}
        <div className="w-[210mm] mx-auto mt-4 flex justify-between items-center print:hidden">
          {/* Auto-Save Status */}
          <div className="flex items-center gap-2 text-sm">
            {saveStatus === "saving" && (
              <span className="text-blue-600 flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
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
                Saving...
              </span>
            )}
            {saveStatus === "saved" && (
              <span className="text-green-600 flex items-center gap-1">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                Saved {lastSaved && `at ${lastSaved.toLocaleTimeString()}`}
              </span>
            )}
            {saveStatus === "error" && (
              <span className="text-red-600 flex items-center gap-1">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                Save failed
              </span>
            )}
          </div>

          {/* Manual Save Button */}
          <div className="flex items-center gap-2">
            <Button
              onClick={handleSave}
              className="h-10 min-w-[160px] rounded-md border-2 border-[#1565c0] bg-[#e3f2fd] px-6 font-semibold text-black shadow-sm hover:bg-[#bbdefb] disabled:bg-slate-200 disabled:text-black disabled:opacity-100"
              disabled={readOnly || saveStatus === "saving"}
            >
              <Save className="w-4 h-4" />
              {saveStatus === "saving" ? "Saving..." : "Save Now"}
            </Button>

            {/* TEST: Generate PDF Button */}
            {/* <Button
              onClick={handleGeneratePdfTest}
              className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 font-semibold flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Generate PDF
            </Button> */}

            {/* EXPERIMENTAL: Generate PDF with jsPDF */}
            {/* <Button
              onClick={handleExperimentalPrint}
              className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2.5 font-semibold flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              exp. print
            </Button> */}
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
