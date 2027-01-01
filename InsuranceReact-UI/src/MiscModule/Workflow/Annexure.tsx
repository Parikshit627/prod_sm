import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
  Suspense,
} from "react";
import { Toaster, toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { useAutoGenerateReport } from "../helperFunction/useAutoGenerateReport";
import { useSearchParams } from "react-router-dom";
import { updateFileBase64 } from "../../store/slices/fileInfoSlice";
import { incrementStatusRefreshTrigger } from "../../store/slices/miscIntimationSlice";
import {
  selectFileByPageAndTab,
  selectIsFileGenerated,
} from "../../store/selectors/fileInfoSelectors";

// Lazy-loaded page components for performance
const CoverPage = React.lazy(() => import("../annexure/pages/CoverPage"));
const CheckListPage = React.lazy(
  () => import("../annexure/pages/CheckListPage"),
);

// Types
import type { CoverPageRef } from "../annexure/pages/CoverPage";
import type { CheckListPageRef } from "../annexure/pages/CheckListPage";

// Components
import NavigationTabs from "../annexure/NavigationTabs";
import RichTextToolbar from "../annexure/RichTextToolbar";
import ControlBar from "../annexure/ControlBar";

// Hooks
import { useAnnexureRichText } from "../annexure/hooks/useAnnexureRichText";
import { useAnnexureCSV } from "../annexure/hooks/useAnnexureCSV";

// Helper Functions
import {
  downloadPdfFromBase64,
  createPdfBackendPayload,
} from "../helperFunction/pdfGenerator";
import { downloadHtmlWithInlineStyles } from "../helperFunction/htmlDownloader";
import { generateHtmlWithInlineStyles } from "../helperFunction/htmlDownloader";

// Services
import { miscReportService } from "../services/misc-report-service";
import { miscAnnexureService } from "../services/misc-annexure-service";
import { fireSurveyService } from "../services/fire-survey-service";
import type { SaveCattleReportRequest } from "../services/misc-report-service";

// Data
import {
  initialAnnexureData,
  annexureTabsConfig,
} from "../annexure/data/annexure-data";
import type { AnnexureFieldData } from "../annexure/data/annexure-data";

// TODO: Replace with dynamic report ID from URL/router
const CURRENT_REPORT_ID = "annexure-report-001";

// Loading fallback component
const LoadingFallback = () => (
  <div className="w-[210mm] h-[297mm] mx-auto bg-white shadow-lg flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
      <p className="text-gray-600">Loading report...</p>
    </div>
  </div>
);

export default function Annexure() {
  // ===== URL PARAMS & LOCALSTORAGE =====
  const [searchParams] = useSearchParams();
  const readOnly = searchParams.get("readOnly") === "true";
  const cattleIntimationGenId = searchParams.get("cattleIntimationGenId");
  const companyGenId = localStorage.getItem("companyGenId");

  console.log(
    "[Annexure] cattleIntimationGenId from URL:",
    cattleIntimationGenId,
  );
  console.log("[Annexure] companyGenId from localStorage:", companyGenId);

  // ===== STATE MANAGEMENT =====
  const [activeTab, setActiveTab] = useState("cover-page");
  const [fieldData, setFieldData] =
    useState<AnnexureFieldData>(initialAnnexureData);

  // Control Bar State
  const [currentTheme, setCurrentTheme] = useState("blue");
  const [printFriendlyMode, setPrintFriendlyMode] = useState(false);
  const [selectedPattern, setSelectedPattern] = useState("checker");
  const [editMode, setEditMode] = useState(false);

// Cover Page photo - maintained only in React state.
// Actual image is fetched from DMS by CoverPage component.
const [coverPagePhotoOverride, setCoverPagePhotoOverride] =
  useState<string | null>(null);

  // Loading states for API operations
  const [isLoadingCheckList, setIsLoadingCheckList] = useState(false); // For CheckList GET API
  const [checklistDataLoaded, setChecklistDataLoaded] = useState(false);
  const [coverDataLoaded, setCoverDataLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false); // For Save API
  const [isPrinting, setIsPrinting] = useState(false); // For Print API

  // ===== REDUX DISPATCH =====
  const dispatch = useDispatch();

  // ===== REFS =====
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const savedSelectionRef = useRef<Range | null>(null);
  const printContentRef = useRef<HTMLDivElement>(null);
  const coverPageRef = useRef<CoverPageRef>(null);
  const checkListPageRef = useRef<CheckListPageRef>(null);

  // ===== CUSTOM HOOKS =====
  const {
    currentFocusedElement,
    activeFormats,
    setCurrentFocusedElement,
    execCommand,
    updateFormatStates,
  } = useAnnexureRichText();

  const { downloadCSV, uploadCSV } = useAnnexureCSV({
    fieldData,
    onDataImport: setFieldData,
  });

  // ===== EVENT HANDLERS =====
  const handleFieldChange = useCallback((fieldId: string, value: string) => {
    setFieldData((prev) => ({
      ...prev,
      [fieldId]: value,
    }));
  }, []);

  const handleImageUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];

      console.log("[Annexure] Image selected:", file);
      console.log("[Annexure] Current focused element:", currentFocusedElement);

      if (!file) return;

      if (!file.type.startsWith("image/")) {
        toast.error("Please upload a valid image file");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size must be less than 5MB");
        return;
      }

      const reader = new FileReader();

      reader.onload = (e) => {
        const result = e.target?.result as string;

        // Restore the selection that existed before opening
        // the file picker.
        if (savedSelectionRef.current) {
          const selection = window.getSelection();

          if (selection) {
            selection.removeAllRanges();
            selection.addRange(savedSelectionRef.current);
          }
        }

        document.execCommand("insertImage", false, result);

        currentFocusedElement?.focus();

        toast.success("Image inserted successfully");
      };

      reader.onerror = () => {
        toast.error("Failed to read image file");
      };

      reader.readAsDataURL(file);
      event.target.value = "";
    },
    [currentFocusedElement],
  );
  /**
   * Print document with HTML download, server upload, PDF fetch, and Redux update
   * 1. Downloads HTML with inline styles locally
   * 2. Uploads same HTML to server via saveCattleReport API
   * 3. Fetches generated PDF from server via getFileByReferenceNoAndUid API
   * 4. Downloads PDF to user's device
   * 5. Updates Redux state with PDF base64
   */
  
  const printDocument = useCallback(async () => {
    console.log("[Annexure] Print button clicked");
    console.log("[Annexure] Active tab:", activeTab);

    // Validate cattleIntimationGenId
    if (!cattleIntimationGenId) {
      console.error(
        "[Annexure] ERROR: cattleIntimationGenId is missing from URL!",
      );
      toast.error("Unable to print - Missing cattleIntimationGenId in URL");
      return;
    }

    if (!printContentRef.current) {
      console.error("[Annexure] Print content ref is null");
      toast.error("Unable to print - content not found");
      return;
    }

    try {
      console.log(
        "[Annexure] Setting isPrinting to true - showing loading overlay",
      );
      setIsPrinting(true);
      // Wait for DMS cover image before generating report
if (activeTab === "cover-page") {
  console.log("[Annexure] Waiting for DMS cover image...");

  await coverPageRef.current?.waitForCoverImage();

  console.log("[Annexure] Cover image loading completed");
}

      // ========== STEP 1: DOWNLOAD HTML LOCALLY WITH INLINE STYLES ==========
      console.log(
        "[Annexure] === DOWNLOADING HTML WITH INLINE STYLES (LOCAL) ===",
      );

      try {
        // Determine filename, page title, and doc name based on active tab
        const filename =
          activeTab === "cover-page" ? "cover-page.html" : "check-list.html";
        const pageTitle =
          activeTab === "cover-page"
            ? "Annexure - Cover Page"
            : "Annexure - Check List";

        console.log("[Annexure] Downloading HTML file:", filename);

        // Download the HTML content as standalone file with inline styles
        await downloadHtmlWithInlineStyles(
          printContentRef.current,
          filename,
          pageTitle,
        );

        console.log("[Annexure] ✓ HTML file downloaded locally:", filename);
        toast.success(`HTML file downloaded locally: ${filename}`, {
          duration: 3000,
        });
      } catch (htmlError) {
        console.error("[Annexure] Local HTML download error:", htmlError);
        toast.error("Failed to download HTML file locally");
        // Continue with upload even if local download fails
      }

      // ========== STEP 2: CREATE HTML BLOB FOR SERVER UPLOAD ==========
      console.log("[Annexure] === CREATING HTML BLOB FOR SERVER UPLOAD ===");
      console.log("[Annexure] Using the SAME HTML that was downloaded locally");

      // Determine doc name and page title based on active tab
      const docName =
        activeTab === "cover-page" ? "Cover_page_report" : "Check_list_report";
      const pageTitle =
        activeTab === "cover-page"
          ? "Annexure - Cover Page"
          : "Annexure - Check List";

      // Generate the exact same HTML with inline styles using the helper function
      const completeHtml = await generateHtmlWithInlineStyles(
        printContentRef.current,
        pageTitle,
      );

      console.log(
        "[Annexure] ✓ HTML document created for upload (with inline styles)",
      );
      console.log("[Annexure] HTML length:", completeHtml.length, "characters");

      // Convert HTML string to Blob
      const htmlBlob = new Blob([completeHtml], { type: "text/html" });
      console.log(
        "[Annexure] HTML Blob created, size:",
        htmlBlob.size,
        "bytes",
      );

      // ========== STEP 3: CALL SAVE CATTLE REPORT API ==========
      console.log("[Annexure] === CALLING SAVE CATTLE REPORT API ===");
      console.log(
        "[Annexure] Cattle Intimation Gen ID:",
        cattleIntimationGenId,
      );
      console.log("[Annexure] Doc Name:", docName);

      toast.info("Uploading HTML to server...", { duration: 2000 });

      const reportRequest: SaveCattleReportRequest = {
        file: htmlBlob,
        cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
        docName: docName,
      };

      console.log("[Annexure] Calling miscReportService.saveCattleReport()...");
      const response = await miscReportService.saveCattleReport(reportRequest);

      console.log("[Annexure] ✓ API Response:", response);
      console.log("[Annexure] - HTTP Status:", response.httpStatus);
      console.log("[Annexure] - Message:", response.message);
      console.log("[Annexure] - Document ID:", response.data.documentId);
      console.log("[Annexure] - Document UUID:", response.data.docUuid);
      console.log("[Annexure] - Document Name:", response.data.docName);
      console.log("[Annexure] - Reference No:", response.data.referenceNo);

      toast.success(
        `Report uploaded to server! Document ID: ${response.data.documentId}`,
        { duration: 5000 },
      );

      // ========== STEP 4: GET PDF FROM SERVER AND DOWNLOAD ==========
      console.log("[Annexure] === FETCHING PDF FROM SERVER ===");

      try {
        const docUuid = response.data.docUuid;
        const referenceNo = response.data.referenceNo;

        console.log("[Annexure] Doc UUID:", docUuid);
        console.log("[Annexure] Reference No:", referenceNo);

        toast.info("Fetching PDF from server...", { duration: 2000 });

        // Call getFileByReferenceNoAndUid API with uploadType defaulting to "report"
        console.log(
          "[Annexure] Calling miscReportService.getFileByReferenceNoAndUid()...",
        );
        const pdfResponse = await miscReportService.getFileByReferenceNoAndUid({
          uuid: docUuid,
          referenceNo: referenceNo,
          uploadType: "report", // explicitly set to "report"
        });

        console.log(
          "[Annexure] ✓ getFileByReferenceNoAndUid API Response:",
          pdfResponse,
        );
        console.log("[Annexure] - Message:", pdfResponse.message);
        console.log("[Annexure] - HTTP Status:", pdfResponse.httpStatus);
        console.log("[Annexure] - Doc Name:", pdfResponse.data.docName);
        console.log("[Annexure] - Doc Type:", pdfResponse.data.docType);
        console.log(
          "[Annexure] - Base64 Data length:",
          pdfResponse.data.base64Data?.length || 0,
        );

        // Download PDF to user's device
        console.log("[Annexure] === DOWNLOADING PDF TO DEVICE ===");
        const base64Data = pdfResponse.data.base64Data;

        if (base64Data) {
          // Create filename based on active tab
          const pdfFilename =
            activeTab === "cover-page"
              ? "cover-page-report.pdf"
              : "check-list-report.pdf";
          console.log("[Annexure] PDF Filename:", pdfFilename);

          // Add data URI prefix to base64 string
          const base64WithPrefix = `data:application/pdf;base64,${base64Data}`;
          console.log(
            "[Annexure] Base64 string starts with:",
            base64Data.substring(0, 50),
          );
          console.log(
            "[Annexure] Added data URI prefix: data:application/pdf;base64,",
          );

          // Use downloadPdfFromBase64 helper function
          downloadPdfFromBase64(base64WithPrefix, pdfFilename, true);

          console.log("[Annexure] ✓ PDF downloaded to device:", pdfFilename);
          toast.success(`PDF downloaded: ${pdfFilename}`, { duration: 3000 });

          // ========== UPDATE REDUX STATE WITH PDF BASE64 ==========
          console.log("[Annexure] === SAVING PDF TO REDUX STATE ===");

          // Calculate file size
          const fileSizeBytes = (base64Data.length * 3) / 4;
          const fileSizeKB = (fileSizeBytes / 1024).toFixed(2);
          console.log("[Annexure] File Size:", fileSizeKB, "KB");

          // Determine Redux tab name based on active tab
          const reduxTab =
            activeTab === "cover-page" ? "Cover-Page" : "Check-List";

          // Dispatch to Redux - Save to "Annexure" page with appropriate tab
          dispatch(
            updateFileBase64({
              page: "Annexure",
              tab: reduxTab,
              fileBase64: base64WithPrefix,
              fileSizeKB: fileSizeKB,
            }),
          );

          console.log("[Annexure] ✓ PDF saved to Redux state successfully!");
          console.log("[Annexure] - Page: Annexure");
          console.log("[Annexure] - Tab:", reduxTab);
          console.log("[Annexure] - File Size:", fileSizeKB, "KB");
        } else {
          console.warn("[Annexure] No base64 data in response");
          toast.warning("PDF fetched but no data available");
        }
      } catch (pdfFetchError) {
        console.error("[Annexure] PDF fetch/download error:", pdfFetchError);
        if (pdfFetchError instanceof Error) {
          console.error("[Annexure] Error message:", pdfFetchError.message);
          console.error("[Annexure] Error stack:", pdfFetchError.stack);
          toast.warning(
            `Report uploaded but PDF download failed: ${pdfFetchError.message}`,
          );
        } else {
          toast.warning("Report uploaded but PDF download failed");
        }
      }

      console.log("[Annexure] === REPORT PROCESS COMPLETE ===");
      console.log(`[Annexure] ✓ HTML downloaded locally`);
      console.log(`[Annexure] ✓ HTML uploaded to server as ${docName}`);
      console.log(
        "[Annexure] ✓ PDF fetched from server and downloaded to device",
      );
      console.log("[Annexure] ✓ PDF saved to Redux state");
    } catch (error) {
      console.error("[Annexure] Report process error:", error);

      if (error instanceof Error) {
        console.error("[Annexure] Error message:", error.message);
        console.error("[Annexure] Error stack:", error.stack);
        toast.error(`Failed to process report: ${error.message}`);
      } else {
        toast.error("Failed to process report. Please try again.");
      }
    } finally {
      console.log(
        "[Annexure] Setting isPrinting to false - hiding loading overlay",
      );
      setIsPrinting(false);
    }
  }, [activeTab, cattleIntimationGenId, dispatch]);

  const coverIntimationReady = useSelector(
    (state: any) =>
      Boolean(
        state.miscIntimation.cattleIntimationDetails?.metaData
          ?.cattleIntimationGenId,
      ),
  );

  useAutoGenerateReport(
    printDocument,
    activeTab,
    setActiveTab,
    activeTab === "check-list"
      ? checklistDataLoaded
      : coverDataLoaded && coverIntimationReady,
  );

  useEffect(() => {
    if (activeTab === "cover-page") {
      setCoverDataLoaded(false);
      const timer = window.setTimeout(() => setCoverDataLoaded(true), 6000);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [activeTab]);

  const handleCSVUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      // Enhanced validation
      if (!file.name.endsWith(".csv")) {
        toast.error("Please upload a valid CSV file");
        return;
      }

      try {
        await uploadCSV(file);
        toast.success("CSV imported successfully!", {
          description: "All data has been loaded into the report",
        });
      } catch (error) {
        toast.error("Failed to import CSV", {
          description: "Please check the file format and try again",
        });
      }

      // Reset input
      e.target.value = "";
    },
    [uploadCSV],
  );

  const nonMotorType = useSelector(
    (state: any) => state.miscIntimation.nonMotorType,
  );
  const isFire = nonMotorType?.toLowerCase() === "fire";

  /**
   * Generate and download PDF (bypassing HTML upload, direct PDF generation)
   */
  const handleGeneratePdf = useCallback(async () => {
    console.log("[Annexure] Generate PDF clicked (bypassing HTML upload)");

    // TODO: Implement direct PDF generation from current page
    // This would use the same generatePdfFromElement function
    toast.info("Direct PDF generation - Coming Soon");
  }, []);

  /**
   * Save CheckList data to console as API-friendly JSON payload
   * Only works when activeTab is 'check-list'
   */
  const handleSaveCheckList = useCallback(async () => {
    console.log("[Annexure] === SAVE CHECKLIST BUTTON CLICKED ===");
    console.log("[Annexure] Active tab:", activeTab);

    // Only save if we're on the check-list tab
    if (activeTab !== "check-list") {
      console.log("[Annexure] Save is only available for Check-List tab");
      toast.error("Save is only available for Check-List tab");
      return;
    }

    // Check if checkListPageRef is available
    if (!checkListPageRef.current) {
      console.error("[Annexure] checkListPageRef is null - cannot get data");
      toast.error("Unable to get checklist data");
      return;
    }

    try {
      // Get the checklist data from CheckListPage component
      console.log("[Annexure] Getting checklist data from CheckListPage...");
      const checkListData = checkListPageRef.current.getCheckListData();

      console.log("[Annexure] Checklist data retrieved:", checkListData);
      console.log(
        "[Annexure] Total checklist rows:",
        checkListData.rows.length,
      );

      // Map checklist row names to API field names (camelCase format)
      const fieldNameMap: Record<string, string> = {
        "Claim Intimation": "claimIntimation",
        Policy: "policy",
        "Health-Certificate": "healthCertificate",
        "Insured-Statement": "insuredStatement",
        KYC: "kyc",
        NEFT: "neft",
        "Bank-Letter": "bankLetter",
        "Claim-Form": "claimForm",
        "Treatment History": "treatmentHistory",
        "Post-Mortem Report": "postMortemReport",
        "Valuation-Report": "valuationReport",
        Panchnama: "panchnama",
        FIR: "fir",
        "Discharge Voucher": "dischargeVoucher",
        "SC Certificate": "scCertificate",
        "Tag No.": "tagNo",
        "Photo / Video of Carcass": "photoVideoCarcass",
        "Relevant Evidence / Documents": "relevantEvidenceDocuments",
      };

      // Create checklist fields object with boolean values
      const checklistFields: Record<string, boolean> = {};

      checkListData.rows.forEach((row) => {
        const fieldName = fieldNameMap[row.english];
        if (fieldName) {
          // true if tick (state 1), false otherwise (state 0 = blank, state 2 = cross)
          checklistFields[fieldName] = row.state === 1;
          console.log(
            `[Annexure] ${row.english} (${fieldName}): ${row.state === 1} (state: ${row.state})`,
          );
        } else {
          console.warn(`[Annexure] No field mapping found for: ${row.english}`);
        }
      });

      // Create API-friendly payload matching the required format
      // Create API-friendly payload matching the required format
      const apiPayload: any = {
        insuredName: checkListData.insuredName,
        address: checkListData.address,
        contactNo: checkListData.contactNo,
        dateTimeOfLoss: checkListData.dateTimeOfLoss,
        investigator: checkListData.investigator,
        officeContent: checkListData.officeUse, // HTML string format
        ...(isFire
          ? {
              module: "fire",
              schemaVersion: 2,
              rows: checkListData.rows,
              fields: {
                ...checklistFields,
                ...Object.fromEntries(
                  checkListData.rows.map((row: any) => [
                    row.english,
                    row.state === 1,
                  ]),
                ),
              },
            }
          : {}),
        ...checklistFields, // Spread all boolean checklist fields
        metaData: {
          cattleIntimationGenId: cattleIntimationGenId || 0,
          companyGenId: companyGenId || "",
          createdBy: localStorage.getItem("userName") || "",
          updatedBy: localStorage.getItem("userName") || "",
        },
      };

      // Log the API-friendly payload to console
      console.log("[Annexure] === API-FRIENDLY PAYLOAD (JSON) ===");
      console.log(JSON.stringify(apiPayload, null, 2));
      console.log("[Annexure] === END OF PAYLOAD ===");

      // Also log a copy-friendly version
      console.log("[Annexure] Copy-friendly JSON (one-line):");
      console.log(JSON.stringify(apiPayload));

      // Call the API to save the checklist
      console.log("[Annexure] === CALLING SAVE ANNEXURE CHECKLIST API ===");
      const response = isFire
        ? await fireSurveyService.saveAnnexure(
            parseInt(cattleIntimationGenId, 10),
            apiPayload,
            localStorage.getItem("userName") || undefined,
          )
        : await miscAnnexureService.saveCattleAnnexureChecklist(
            apiPayload as any,
          );

      console.log("[Annexure] === API RESPONSE ===");
      console.log("[Annexure] Response:", response);
      console.log("[Annexure] HTTP Status:", response.httpStatus);
      console.log("[Annexure] Message:", response.message);

      if (response.httpStatus === "OK") {
        console.log("[Annexure] ✅ Checklist saved successfully!");
        console.log(
          "[Annexure] Checklist data saved:",
          isFire ? "Fire checklist" : response.data?.cattleAnnexureChecklistGenId,
        );

        toast.success("Checklist saved successfully!", {
          description: isFire
            ? "Fire claim checklist saved"
            : `Checklist ID: ${response.data.cattleAnnexureChecklistGenId}`,
          duration: 5000,
        });

        // Trigger status refresh in MiscTabBar to update tab lock states
        console.log(
          "[Annexure] ========== TRIGGERING STATUS REFRESH ==========",
        );
        console.log(
          "[Annexure] Dispatching incrementStatusRefreshTrigger action...",
        );
        dispatch(incrementStatusRefreshTrigger());
        console.log(
          "[Annexure] ✓ Status refresh triggered - MiscTabBar will fetch latest currentStatus",
        );
        console.log(
          "[Annexure] ========== STATUS REFRESH DISPATCHED ==========",
        );
      } else {
        console.error(
          "[Annexure] ❌ API returned non-OK status:",
          response.httpStatus,
        );
        toast.error("Failed to save checklist", {
          description: response.message || "Please try again",
        });
      }
    } catch (error) {
      console.error("[Annexure] Error saving checklist data:", error);
      if (error instanceof Error) {
        console.error("[Annexure] Error message:", error.message);
        toast.error("Failed to save checklist", {
          description: error.message,
        });
      } else {
        toast.error("Failed to save checklist");
      }
    }
  }, [activeTab, cattleIntimationGenId, companyGenId, dispatch, isFire, nonMotorType]);

  // ===== LOAD CHECKLIST DATA FROM API WHEN TAB IS ACTIVE =====
  useEffect(() => {
    console.log("[Annexure] === ACTIVE TAB CHANGED ===");
    console.log("[Annexure] New active tab:", activeTab);

    // Only fetch data when check-list tab becomes active
    if (activeTab === "check-list") {
      setChecklistDataLoaded(false);
      console.log(
        "[Annexure] Check-list tab activated - fetching existing checklist data...",
      );

      // Validate cattleIntimationGenId
      if (!cattleIntimationGenId) {
        console.warn(
          "[Annexure] No cattleIntimationGenId available - cannot fetch checklist data",
        );
        setChecklistDataLoaded(true);
        return;
      }

      const fetchChecklistData = async () => {
        try {
          console.log(
            "[Annexure] === CALLING GET CATTLE ANNEXURE CHECKLIST API ===",
          );
          console.log(
            "[Annexure] Cattle Intimation Gen ID (string):",
            cattleIntimationGenId,
          );
          console.log(
            "[Annexure] Cattle Intimation Gen ID (parsed):",
            parseInt(cattleIntimationGenId, 10),
          );
          console.log(
            "[Annexure] Type check - is string?",
            typeof cattleIntimationGenId === "string",
          );
          console.log(
            "[Annexure] Type check - parsed is number?",
            typeof parseInt(cattleIntimationGenId, 10) === "number",
          );

          const parsedId = parseInt(cattleIntimationGenId, 10);
          console.log("[Annexure] About to call service with params:", {
            cattleIntimationGenId: parsedId,
          });

          const response = isFire
            ? await fireSurveyService.getAnnexure(parsedId)
            : await miscAnnexureService.getCattleAnnexureChecklist({
                cattleIntimationGenId: parsedId,
              });

          console.log("[Annexure] === API RESPONSE RECEIVED ===");
          console.log("[Annexure] HTTP Status:", response.httpStatus);
          console.log("[Annexure] Message:", response.message);

          if (response.httpStatus === "OK" && response.data) {
            console.log("[Annexure] ✅ Checklist data found!");
            console.log("[Annexure] Insured Name:", response.data.insuredName);

            // Load the data into CheckListPage component via ref
            if (checkListPageRef.current) {
              console.log(
                "[Annexure] Loading data into CheckListPage component...",
              );
              checkListPageRef.current.loadCheckListData(response.data);
              console.log(
                "[Annexure] ✓ Data loaded successfully into CheckListPage",
              );

              toast.success("Checklist data loaded!", {
                description: `Found saved checklist for ${response.data.insuredName || ""}`,
                duration: 3000,
              });
            } else {
              console.warn("[Annexure] CheckListPage ref not available yet");
            }
          } else {
            console.log("[Annexure] ℹ No existing checklist data found");
            console.log("[Annexure] User can fill out the form from scratch");
          }
        } catch (error) {
          console.log(
            "[Annexure] ℹ No existing checklist data - starting fresh",
          );

          if (error instanceof Error) {
            // Only log as info, not error, since it's expected for new checklists
            console.log("[Annexure] API response:", error.message);
          }

          // Don't show error toast since this is expected behavior for new checklists
          // User can just fill out the form normally
        } finally {
          setChecklistDataLoaded(true);
        }
      };

      // Small delay to ensure checkListPageRef is mounted
      setTimeout(fetchChecklistData, 100);
    }
  }, [activeTab, cattleIntimationGenId, isFire, nonMotorType]);

  // ===== KEYBOARD SHORTCUTS =====
  useEffect(() => {
    const handleKeyboard = (e: KeyboardEvent) => {
      // Ctrl+P for print
      if (e.ctrlKey && e.key === "p") {
        e.preventDefault();
        printDocument();
      }
    };

    window.addEventListener("keydown", handleKeyboard);
    return () => window.removeEventListener("keydown", handleKeyboard);
  }, [printDocument]);

  const filteredTabs = annexureTabsConfig.filter((tab) => {
    return tab.id !== "check-list" || nonMotorType === "cattle" || isFire;
  });

  // ===== RENDER =====
  return (
    <>
      <Toaster position="top-right" expand={true} richColors closeButton />

      {/* Loading Overlay - GET CheckList API */}
      {isLoadingCheckList && (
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
              Loading checklist data...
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
              Saving checklist data...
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

      <div className="h-full w-full overflow-auto">
        <div className="min-h-full bg-gradient-to-br from-gray-100 to-gray-200 py-6 print:p-0 print:m-0 print:bg-white print:h-[297mm] transition-colors duration-300">
          {/* Navigation Tabs and CSV Import/Export */}
          <NavigationTabs
            tabs={filteredTabs}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onDownloadCSV={downloadCSV}
            onUploadCSV={() => fileInputRef.current?.click()}
            onDownloadPDF={handleGeneratePdf}
          />

          {/* Hidden file input for CSV upload */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleCSVUpload}
            aria-label="CSV file upload"
          />

          {/* Rich Text Editor Toolbar */}
          <RichTextToolbar
            currentFocusedElement={currentFocusedElement}
            activeFormats={activeFormats}
            onCommand={execCommand}
            onPrint={!readOnly ? printDocument : undefined}
            onImageUpload={
              !readOnly
                ? () => {
                    const selection = window.getSelection();

                    if (selection && selection.rangeCount > 0) {
                      savedSelectionRef.current = selection
                        .getRangeAt(0)
                        .cloneRange();
                    }

                    imageInputRef.current?.click();
                  }
                : undefined
            }
            onGeneratePdf={!readOnly ? handleGeneratePdf : undefined}
            onSave={
              !readOnly && activeTab === "check-list"
                ? handleSaveCheckList
                : undefined
            }
          />

          {/* Hidden file input for image upload */}
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
            aria-label="Image file upload"
          />

          {/* Page Container - Exact A4 Size: 210mm x 297mm (8.27 x 11.69 inches) - THIS IS WHAT GETS PRINTED */}
          <Suspense fallback={<LoadingFallback />}>
            <div
              className={`w-[210mm] ${activeTab === "check-list" ? "min-h-[297mm]" : "h-[297mm]"} mx-auto bg-white shadow-2xl relative ${activeTab === "cover-page" ? "overflow-hidden" : "overflow-visible"} print:shadow-none print:mx-0 transition-shadow duration-300 hover:shadow-3xl`}
            >
              {/* Red Box - Page Size Indicator - Hidden in Print - Only for Check-List */}
              {activeTab === "check-list" && (
                <div
                  className="absolute inset-0 border-2 border-red-500 pointer-events-none z-20 print:hidden"
                  title="A4 Page Boundary"
                />
              )}

              {/* Magenta Box - Safe Print Area (4mm inside page edges) - Hidden in Print - Only for Check-List */}
              {activeTab === "check-list" && (
                <div
                  className="absolute top-[4mm] left-[4mm] right-[4mm] bottom-[4mm] border-2 border-magenta-500 pointer-events-none z-20 print:hidden"
                  title="Safe Print Margin"
                />
              )}

              {/* Cover-Page - Full A4 Layout */}
              {activeTab === "cover-page" && (
                <div ref={printContentRef}>
                  <CoverPage
                    ref={coverPageRef}
                    fieldData={fieldData}
                    currentFocusedElement={currentFocusedElement}
                    onFocus={setCurrentFocusedElement}
                    onFieldChange={handleFieldChange}
                    onFormatUpdate={updateFormatStates}
                    currentTheme={currentTheme}
                    printFriendlyMode={printFriendlyMode}
                    selectedPattern={selectedPattern}
                    editMode={editMode}
                    readOnly={readOnly}
                    onDataReady={() => setCoverDataLoaded(true)}
                    manualPhotoOverride={coverPagePhotoOverride}
                    onManualPhotoChange={setCoverPagePhotoOverride}
                  />
                </div>
              )}

              {/* Check-List - Content Container with margins */}
              {activeTab === "check-list" && (
                <div ref={printContentRef}>
                  <CheckListPage
                    ref={checkListPageRef}
                    fieldData={fieldData}
                    currentFocusedElement={currentFocusedElement}
                    onFocus={setCurrentFocusedElement}
                    onFieldChange={handleFieldChange}
                    onFormatUpdate={updateFormatStates}
                    readOnly={readOnly}
                    moduleType={isFire ? "fire" : "cattle"}
                  />
                </div>
              )}
            </div>
          </Suspense>

          {/* Control Bar - Only visible on Cover-Page */}
          {activeTab === "cover-page" && (
            <ControlBar
              currentTheme={currentTheme}
              onThemeChange={
                !readOnly
                  ? (theme) => {
                      setCurrentTheme(theme);
                      toast.success(
                        `Theme changed to ${theme.charAt(0).toUpperCase() + theme.slice(1)}`,
                        {
                          duration: 2000,
                        },
                      );
                    }
                  : undefined
              }
              printFriendlyMode={printFriendlyMode}
              onTogglePrintFriendly={
                !readOnly
                  ? () => {
                      const newMode = !printFriendlyMode;
                      setPrintFriendlyMode(newMode);
                      if (newMode) {
                        toast.success("Print-Friendly mode enabled", {
                          description: "Ink-saving patterns applied",
                          duration: 2000,
                        });
                      } else {
                        toast.info("Print-Friendly mode disabled", {
                          duration: 2000,
                        });
                      }
                    }
                  : undefined
              }
              selectedPattern={selectedPattern}
              onPatternChange={
                !readOnly
                  ? (pattern) => {
                      setSelectedPattern(pattern);
                      toast.success(
                        `Pattern changed to ${pattern.charAt(0).toUpperCase() + pattern.slice(1).replace("-", " ")}`,
                        {
                          duration: 2000,
                        },
                      );
                    }
                  : undefined
              }
              editMode={editMode}
              onToggleEditMode={
                !readOnly
                  ? () => {
                      const newMode = !editMode;
                      setEditMode(newMode);
                      if (newMode) {
                        toast.info(
                          "Edit mode enabled - You can now edit the broker name",
                          {
                            duration: 2000,
                          },
                        );
                      } else {
                        toast.success("Changes saved successfully", {
                          duration: 2000,
                        });
                      }
                    }
                  : undefined
              }
              onUpdate={
                !readOnly
                  ? () => {
                      toast.success("Data refreshed from API", {
                        description: "All details have been updated",
                        duration: 2000,
                      });
                    }
                  : undefined
              }
            />
          )}

          {/* Bottom margin to ensure control bar is visible */}
          <div className="h-[60mm] print:hidden"></div>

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
            outline-offset: 2px;
            background-color: #eff6ff;
            border-radius: 2px;
            transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          }
          
          /* Smooth transitions for interactive elements */
          button, [contenteditable] {
            transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          }
          
          /* Enhanced button hover states */
          button:hover:not(:disabled) {
            transform: translateY(-1px);
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
          }
          
          button:active:not(:disabled) {
            transform: translateY(0);
          }
          
          /* Custom scrollbar for better aesthetics */
          ::-webkit-scrollbar {
            width: 8px;
            height: 8px;
          }
          
          ::-webkit-scrollbar-track {
            background: #f1f1f1;
            border-radius: 4px;
          }
          
          ::-webkit-scrollbar-thumb {
            background: #888;
            border-radius: 4px;
          }
          
          ::-webkit-scrollbar-thumb:hover {
            background: #555;
          }
          
          /* Print optimization */
          @media print {
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              color-adjust: exact !important;
            }
            
            @page {
              size: A4;
              margin: 0;
            }
          }
          
          /* Accessibility improvements */
          *:focus-visible {
            outline: 2px solid #3b82f6;
            outline-offset: 2px;
          }
          
          /* Loading animation */
          @keyframes shimmer {
            0% { background-position: -1000px 0; }
            100% { background-position: 1000px 0; }
          }
          
          .animate-shimmer {
            animation: shimmer 2s infinite linear;
            background: linear-gradient(to right, #f6f7f8 0%, #edeef1 20%, #f6f7f8 40%, #f6f7f8 100%);
            background-size: 1000px 100%;
          }
        `,
            }}
          />
        </div>
      </div>
    </>
  );
}
