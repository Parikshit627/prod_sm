import React, { useState, useEffect, useRef } from "react";
import {
  Eye,
  EyeOff,
  GripVertical,
  FileText,
  Calendar,
  HardDrive,
  FileStack,
  Loader2,
  CheckCircle,
  RefreshCw,
} from "lucide-react";
import { useAppSelector } from "../../store/hooks";
import {
  selectReferenceNo,
  selectCattleIntimationGenIdFromMisc,
  selectCompanyGenId,
  selectAssetDetail,
} from "../../store/selectors/miscIntimationSelectors";
import type { FileEntry } from "../../store/slices/fileInfoSlice";
import { updateFileBase64 } from "../../store/slices/fileInfoSlice";
import PDFPreviewModal from "../components/PDFPreviewModal";
import { PDFDocument } from "pdf-lib";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { miscReportService } from "../services/misc-report-service";
import { miscSurveyWizardService } from "../services/misc-survey-wizard-service";
import { miscPreliminaryService } from "../services/misc-preliminary-service";
import { miscIntimationService } from "../services/misc-intimation-service";
import { useDispatch } from "react-redux";
import { toast } from "sonner@2.0.3";

// Sub-components for off-screen rendering
import CoverPage from "../annexure/pages/CoverPage";

import EngineeringAboutClaimPage from "../PreliminaryStageTabs/EngineeringAboutClaimPage";

import AboutPolicyEngineeringPage from "../PreliminaryStageTabs/AboutPolicyEngineeringPage";
import type { AboutPolicyEngineeringPageRef } from "../PreliminaryStageTabs/AboutPolicyEngineeringPage";
import MarineAboutLoss from "../PreliminaryStageTabs/MarineAboutLoss";
import MarineCommunication from "../PreliminaryStageTabs/MarineCommunication";
import EngineeringFieldSurvey, {
  EngineeringFieldSurveyRef,
} from "../Workflow/EngineeringFieldSurvey/EngineeringFieldSurvey";
import EngineeringEsr, {
  EngineeringEsrRef,
} from "../Workflow/EngineeringEsr/EngineeringEsr";
import Assessment from "../Workflow/EngineeringAssessment/Assessment";
import EngineeringConclusion from "../Workflow/Engineeringconclusion/EngineeringConclusion";

// Types & Initial Data
import { initialAnnexureData } from "../annexure/data/annexure-data";
import { initialSurveyData } from "../../MISC_DUMMY_DATA/SurveyFieldData";
import { aboutPolicyFieldData } from "../../MISC_DUMMY_DATA/AboutPolicyPageDummyData";

import {
  transformAboutClaimApiResponseToFieldData,
  transformMarineAboutPolicyApiResponseToFieldData,
} from "../helperFunction/preliminaryStageHelpers";
// Refs Interfaces
import type { CoverPageRef } from "../annexure/pages/CoverPage";
import type { AboutClaimPageRef } from "../PreliminaryStageTabs/EngineeringAboutClaimPage";
import type { MarineAboutLossRef } from "../PreliminaryStageTabs/MarineAboutLoss";
import type { MarineCommunicationPageRef } from "../PreliminaryStageTabs/MarineCommunication";

const initialFiles: FileEntry[] = [
  { page: "Annexure", tab: "Cover-Page", index: 0, fileBase64: "" },
  { page: "Preliminary Stage", tab: "About Claim", index: 1, fileBase64: "" },
  { page: "Preliminary Stage", tab: "About Policy", index: 2, fileBase64: "" },
  { page: "Preliminary Stage", tab: "About Loss", index: 3, fileBase64: "" },
  { page: "Preliminary Stage", tab: "Communication", index: 4, fileBase64: "" },
  { page: "Field Survey", tab: "Field Survey", index: 5, fileBase64: "" },
  { page: "ESR", tab: "ESR", index: 6, fileBase64: "" },
  { page: "Assessment", tab: "Assessment", index: 7, fileBase64: "" },
  { page: "Conclusion", tab: "Conclusion", index: 8, fileBase64: "" },
];

function fileKey(file: FileEntry): string {
  return `${file.page}::${file.tab}`;
}

export default function FileMergeEngineering() {
  console.log("[FileMergeEngineering] Component rendered");
  const dispatch = useDispatch();

  // Redux Store Data
  const referenceNo = useAppSelector(selectReferenceNo);
  const cattleIntimationGenId = useAppSelector(
    selectCattleIntimationGenIdFromMisc,
  );
  const companyGenId = useAppSelector(selectCompanyGenId);
  const assetDetail = useAppSelector(selectAssetDetail);

  // Component refs for off-screen rendering
  const coverPageRef = useRef<CoverPageRef>(null);
  const aboutClaimPageRef = useRef<AboutClaimPageRef>(null);
  const aboutPolicyRef = useRef<AboutPolicyEngineeringPageRef>(null);
  const aboutLossRef = useRef<MarineAboutLossRef>(null);
  const communicationRef = useRef<MarineCommunicationPageRef>(null);
  const esrRef = useRef<EngineeringEsrRef>(null);
  const fieldSurveyRef = useRef<EngineeringFieldSurveyRef>(null);

  // DOM Container refs for custom html2canvas capture
  const fieldSurveyContainerRef = useRef<HTMLDivElement>(null);
  const esrContainerRef = useRef<HTMLDivElement>(null);
  const assessmentContainerRef = useRef<HTMLDivElement>(null);
  const conclusionContainerRef = useRef<HTMLDivElement>(null);

  // State Management
  const [orderedFiles, setOrderedFiles] = useState<FileEntry[]>(initialFiles);
  const [hiddenFiles, setHiddenFiles] = useState<Set<string>>(new Set());
  const [previewFile, setPreviewFile] = useState<FileEntry | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Loading States
  const [isMerging, setIsMerging] = useState(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Hydration Local States
  const [aboutClaimData, setAboutClaimData] = useState<any>(initialSurveyData);
  const [aboutPolicyData, setAboutPolicyData] =
    useState<any>(aboutPolicyFieldData);
  const [aboutLossData, setAboutLossData] = useState<any>(null);
  const [communicationData, setCommunicationData] = useState<any>(null);
  const [surveyorName, setSurveyorName] = useState("");
  const [signatureBase64, setSignatureBase64] = useState("");

  // Hydration sync effects for ref-based preliminary pages
  useEffect(() => {
    if (aboutLossData && aboutLossRef.current) {
      aboutLossRef.current.setFormData(aboutLossData);
    }
  }, [aboutLossData]);

  useEffect(() => {
    if (communicationData && communicationRef.current) {
      communicationRef.current.setFormData(communicationData);
    }
  }, [communicationData]);

  /**
   * Helper: Captures an off-screen DOM element and converts it to a standard A4 Portrait or Landscape PDF Base64 string.
   */
  const captureElementToPdfBase64 = async (
    element: HTMLElement | null,
    orientation: "portrait" | "landscape" = "portrait",
  ): Promise<string> => {
    if (!element) return "";

    // If container holds explicitly rendered .a4-page or .a4 elements (e.g., in Conclusion)
    const distinctPages = Array.from(
      element.querySelectorAll<HTMLElement>(".a4, .a4-page"),
    );

    if (distinctPages.length > 0) {
      const pdf = new jsPDF({
        orientation,
        unit: "mm",
        format: "a4",
      });

      for (let i = 0; i < distinctPages.length; i++) {
        const pageEl = distinctPages[i];
        const canvas = await html2canvas(pageEl, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: "#ffffff",
        });
        const imgData = canvas.toDataURL("image/jpeg", 0.95);
        if (i > 0) pdf.addPage("a4", orientation);

        const pdfWidth = orientation === "landscape" ? 297 : 210;
        const pdfHeight = orientation === "landscape" ? 210 : 297;
        pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);
      }

      return pdf.output("datauristring");
    }

    // Default element capture
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: "#ffffff",
    });

    const pdf = new jsPDF({
      orientation,
      unit: "mm",
      format: "a4",
    });

    const pdfWidth = orientation === "landscape" ? 297 : 210;
    const pdfHeight = orientation === "landscape" ? 210 : 297;
    const imgData = canvas.toDataURL("image/jpeg", 0.95);

    pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);
    return pdf.output("datauristring");
  };

  const addCanvasToLandscapePdf = (pdf: jsPDF, canvas: HTMLCanvasElement) => {
    const pageWidth = 297;
    const pageHeight = 210;

    const imageData = canvas.toDataURL("image/jpeg", 0.98);

    const imgWidth = canvas.width;
    const imgHeight = canvas.height;

    const ratio = Math.min(pageWidth / imgWidth, pageHeight / imgHeight);

    const renderWidth = imgWidth * ratio;
    const renderHeight = imgHeight * ratio;

    const x = (pageWidth - renderWidth) / 2;
    const y = (pageHeight - renderHeight) / 2;

    pdf.addImage(imageData, "JPEG", x, y, renderWidth, renderHeight);
  };

  /**
   * Orchestrates the fetching of backend data, hydrations, off-screen rendering, and PDF compilation.
   */
  const generateAllPdfs = async () => {
    if (!cattleIntimationGenId) {
      toast.error("Missing Cattle Intimation ID. Cannot load data.");
      return;
    }

    setIsLoadingFiles(true);
    setLoadingStep("Hydrating engineering survey details...");

    try {
      const id = parseInt(cattleIntimationGenId, 10);
      console.log("[FileMergeEngineering] Starting data hydration for ID:", id);

      const [claimRes, policyRes, lossRes, commRes, intimationRes] =
        await Promise.all([
          miscSurveyWizardService
            .getAboutClaim({ cattleIntimationGenId: id })
            .catch((err) => {
              console.error("[FileMergeEngineering] Claim API error:", err);
              return null;
            }),
          miscPreliminaryService
            .getMarineAboutPolicy({ cattleIntimationGenId: id })
            .catch((err) => {
              console.error("[FileMergeEngineering] Policy API error:", err);
              return null;
            }),
          miscSurveyWizardService
            .getAboutLossDetails({ cattleIntimationGenId: id })
            .catch((err) => {
              console.error("[FileMergeEngineering] Loss API error:", err);
              return null;
            }),
          miscSurveyWizardService.getMarineCommunication(id).catch((err) => {
            console.error(
              "[FileMergeEngineering] Communication API error:",
              err,
            );
            return null;
          }),
          miscIntimationService
            .getCattleIntimationDetails({ cattleIntimationGenId: id })
            .catch((err) => {
              console.error(
                "[FileMergeEngineering] Intimation API error:",
                err,
              );
              return null;
            }),
        ]);

      if (claimRes?.httpStatus === "OK" && claimRes.data) {
        setAboutClaimData(
          transformAboutClaimApiResponseToFieldData(claimRes.data),
        );
      }
      if (policyRes?.httpStatus === "OK" && policyRes.data?.data) {
        setAboutPolicyData(
          transformMarineAboutPolicyApiResponseToFieldData(policyRes.data.data),
        );
      }
      if (lossRes?.httpStatus === "OK" && lossRes.data?.data) {
        const apiData = lossRes.data.data;
        setAboutLossData({
          initialInformation: apiData.initialInformationHTML || "",
          assetDescription: apiData.assetDescriptionHTML || "",
          lorRequirements:
            apiData.lorRequirements?.map((req: any) => ({
              left: req.requirementLeftHTML || "",
              right: req.requirementRightHTML || "",
            })) || [],
        });
      }
      if (commRes?.httpStatus === "OK" && commRes.data?.data) {
        const apiData = commRes.data.data;
        setCommunicationData({
          lorRequirements:
            apiData.lorRequirements?.map((item: any) => ({
              left: item.requirementLeftHTML || "",
              right: item.requirementRightHTML || "",
            })) || [],
          lorRemark: apiData.lorRemark || "",
          communicationInsurer: apiData.communicationInsurer || "",
          preservationContent: apiData.preservationContent || "",
          preservationRemark: apiData.preservationRemark || "",
          segregationContent: apiData.segregationContent || "",
          segregationSteps: apiData.segregationSteps || "",
          proximateCause: apiData.proximateCause || "",
        });
      }
      if (intimationRes?.data) {
        setSurveyorName(intimationRes.data.surveyor || "");
        const surveyorSignUUID = intimationRes.data.surveyorSignUUID;
        const regAbbreviation = localStorage.getItem("regAbbreviation");
        if (surveyorSignUUID && regAbbreviation) {
          try {
            const signRes =
              await miscReportService.getFileByRegAbbreviationAndUid({
                uuid: surveyorSignUUID,
                regAbbreviation,
                uploadType: "sign",
              });
            if (signRes?.base64Data) {
              setSignatureBase64(`data:image/png;base64,${signRes.base64Data}`);
            }
          } catch (e) {
            console.error("[FileMergeEngineering] Signature fetch failed:", e);
          }
        }
      }

      setLoadingStep("Rendering engineering components off-screen...");
      
await new Promise((resolve) => requestAnimationFrame(resolve));
await new Promise((resolve) => requestAnimationFrame(resolve));

      const files: FileEntry[] = [...initialFiles];

      const saveSegmentToRedux = (
        index: number,
        pageName: string,
        tabName: string,
        base64: string,
      ) => {
        const base64WithPrefix = base64.startsWith("data:")
          ? base64
          : `data:application/pdf;base64,${base64}`;
        const fileSizeBytes =
          (base64.replace(/^data:application\/pdf;base64,/, "").length * 3) / 4;
        const fileSizeKB = `${(fileSizeBytes / 1024).toFixed(2)} KB`;

        files[index] = {
          page: pageName,
          tab: tabName,
          index,
          fileBase64: base64WithPrefix,
          fileSizeKB,
          generatedAt: new Date().toISOString(),
        };

        dispatch(
          updateFileBase64({
            page: pageName,
            tab: tabName,
            fileBase64: base64WithPrefix,
            fileSizeKB,
          }),
        );
      };

      // 0-4: Preliminary Fragments
      const generateRefSegment = async (
        index: number,
        name: string,
        ref: any,
        pageName: string,
        tabName: string,
      ) => {
        setLoadingStep(`Generating PDF for ${name}...`);
        try {
          if (
            ref.current &&
            typeof ref.current.generatePdfBase64 === "function"
          ) {
            const base64 = await ref.current.generatePdfBase64(); //abhi

            if (base64) {
              // ONLY Engineering > Preliminary Stage > About Claim
              if (
                pageName === "Preliminary Stage" &&
                (tabName === "About Claim" ||
                  tabName === "Communication" ||
                  tabName === "About Loss" ||
                  tabName === "About Policy")
              ) {
                try {
                  const pdfBytes = await fetch(base64).then((res) =>
                    res.arrayBuffer(),
                  );
                  const claimPdf = await PDFDocument.load(pdfBytes);

                  const MM_TO_PT = 72 / 25.4;
                  const EQUAL_MARGIN_MM = 7;
                  const marginPt = EQUAL_MARGIN_MM * MM_TO_PT;

                  claimPdf.getPages().forEach((page) => {
                    const { height } = page.getSize();

                    // Keep left/right exactly same.
                    // Reduce only vertical content height.
                    const targetHeight = height - 2 * marginPt;

                    const scaleY = targetHeight / height;

                    // Left/right unchanged
                    page.scaleContent(1, scaleY);

                    // ONLY Communication: move content downward
                    const communicationTopGap =
                      tabName === "Communication" ? -5 * MM_TO_PT : 0;

                    page.translateContent(0, marginPt + communicationTopGap);
                  });
                  const shiftedBase64 = await claimPdf.saveAsBase64({
                    dataUri: true,
                  });

                  saveSegmentToRedux(index, pageName, tabName, shiftedBase64);
                } catch (shiftError) {
                  console.error(
                    "[FileMergeEngineering] About Claim top gap adjustment failed:",
                    shiftError,
                  );

                  saveSegmentToRedux(index, pageName, tabName, base64);
                }
              } else {
                // ALL OTHER MODULES/PAGES remain exactly as they are
                saveSegmentToRedux(index, pageName, tabName, base64);
              }
            }
          } //abhi
        } catch (err) {
          console.error(
            `[FileMergeEngineering] Failed generating ${name}:`,
            err,
          );
        }
      };

      await generateRefSegment(
        0,
        "Cover Page",
        coverPageRef,
        "Annexure",
        "Cover-Page",
      );
      await generateRefSegment(
        1,
        "About Claim",
        aboutClaimPageRef,
        "Preliminary Stage",
        "About Claim",
      );
      await generateRefSegment(
        2,
        "About Policy",
        aboutPolicyRef,
        "Preliminary Stage",
        "About Policy",
      );
      await generateRefSegment(
        3,
        "About Loss",
        aboutLossRef,
        "Preliminary Stage",
        "About Loss",
      );
      await generateRefSegment(
        4,
        "Communication",
        communicationRef,
        "Preliminary Stage",
        "Communication",
      );

      // 5: Field Survey
      // 5: Field Survey (General Information Report)
      setLoadingStep("Generating PDF for Field Survey...");
      try {
        if (fieldSurveyRef.current) {
          const fsBase64 = await fieldSurveyRef.current.generatePdfBase64();
          if (fsBase64) {
            saveSegmentToRedux(5, "Field Survey", "Field Survey", fsBase64);
          }
        }
      } catch (err) {
        console.error(
          "[FileMergeEngineering] Field Survey PDF generation failed:",
          err,
        );
      }

      // 6: ESR Generation in FileMergeEngineering.tsx
      // 6: ESR Generation in FileMergeEngineering.tsx
      // In FileMergeEngineering.tsx inside generateAllPdfs
      setLoadingStep("Generating PDF for Engineering ESR...");
      try {
        if (
          esrRef.current &&
          typeof esrRef.current.generatePdfBase64 === "function"
        ) {
          const esrBase64 = await esrRef.current.generatePdfBase64();
          if (esrBase64) {
            saveSegmentToRedux(6, "ESR", "ESR", esrBase64);
          }
        }
      } catch (err) {
        console.error("[FileMergeEngineering] ESR PDF generation failed:", err);
      }
      // 7: Assessment (A4 Landscape)
      // ==========================================
      // 7: ASSESSMENT
      // ALL EXCEL SHEETS + CALCULATION PANEL
      // ==========================================

      setLoadingStep("Generating PDF for Assessment...");

      try {
        if (!assessmentContainerRef.current) {
          throw new Error("Assessment container not found");
        }

        // Wait until Assessment is fully rendered
        await new Promise((resolve) => requestAnimationFrame(resolve));
        await new Promise((resolve) => requestAnimationFrame(resolve));

        const assessmentRoot = assessmentContainerRef.current;

        // Get ALL Excel sheets
        const excelPages = Array.from(
          assessmentRoot.querySelectorAll<HTMLElement>(
            '[data-sm-print-sheet="true"]',
          ),
        );

        // Get Calculation Panel
        const calculationPage = assessmentRoot.querySelector<HTMLElement>(
          "#sm-assessment-print-page",
        );

        if (excelPages.length === 0) {
          throw new Error("Assessment Excel sheets not found");
        }

        if (!calculationPage) {
          throw new Error("Assessment calculation page not found");
        }

        console.log("[FileMergeEngineering] Assessment pages found:", {
          excelSheets: excelPages.length,
          calculation: true,
        });

        const pdf = new jsPDF({
          orientation: "landscape",
          unit: "mm",
          format: "a4",
        });

        let pageIndex = 0;

        // ==========================================
        // HELPER: FIT CANVAS INSIDE A4
        // NO CROPPING
        // ==========================================
        const addCanvasToPdf = (canvas: HTMLCanvasElement) => {
          const pageWidth = 297;
          const pageHeight = 210;

          const imageWidth = canvas.width;
          const imageHeight = canvas.height;

          const ratio = Math.min(
            pageWidth / imageWidth,
            pageHeight / imageHeight,
          );

          const finalWidth = imageWidth * ratio;
          const finalHeight = imageHeight * ratio;

          const x = (pageWidth - finalWidth) / 2;
          const y = (pageHeight - finalHeight) / 2;

          const image = canvas.toDataURL("image/png");

          pdf.addImage(image, "PNG", x, y, finalWidth, finalHeight);
        };

        // ==========================================
        // PAGE 1, PAGE 2, PAGE 3...
        // ALL EXCEL SHEETS
        // ==========================================

        for (const sheetPage of excelPages) {
          if (pageIndex > 0) {
            pdf.addPage("a4", "landscape");
          }

          const canvas = await html2canvas(sheetPage, {
            scale: 1.5,
            useCORS: true,
            logging: false,
            backgroundColor: "#ffffff",
          });

          addCanvasToPdf(canvas);

          pageIndex++;
        }

        // ==========================================
        // LAST PAGE: CALCULATION PANEL
        // ==========================================

        pdf.addPage("a4", "landscape");

        // Replace lines ~335 to ~388 in FileMergeEngineering.tsx
        const calculationCanvas = await html2canvas(calculationPage, {
          scale: 1.5,
          useCORS: true,
          logging: false,
          backgroundColor: "#ffffff",
          onclone: (clonedDocument) => {
            const page = clonedDocument.querySelector<HTMLElement>(
              "#sm-assessment-print-page",
            );

            if (page) {
              page.style.width = "297mm";
              page.style.minWidth = "297mm";
              page.style.height = "210mm";
              page.style.minHeight = "210mm";
              page.style.padding = "10mm";
              page.style.boxSizing = "border-box";
              page.style.overflow = "visible";
              page.style.background = "#ffffff";
              page.style.position = "relative";
              page.style.left = "0";
              page.style.top = "0";

              // 1. Reset font spacing and allow full visibility without cutting
              page.querySelectorAll<HTMLElement>("*").forEach((el) => {
                el.style.letterSpacing = "normal";
                el.style.fontVariantNumeric = "tabular-nums";
              });

              // 2. Prevent right-edge clipping on table cells & inputs
              page
                .querySelectorAll<HTMLElement>(
                  "td, .valBox, .netCell, .boxedGrossLoss, .resultBlue, .resultRed, .resultGreen, .resultGold, .wordsCell",
                )
                .forEach((el) => {
                  el.style.overflow = "visible";
                  el.style.paddingRight = "6px"; // Provides buffer space so the last digits never clip
                });

              // 3. Ensure input boxes don't overflow their cells
              page
                .querySelectorAll<HTMLInputElement>("input")
                .forEach((inp) => {
                  inp.style.overflow = "visible";
                  inp.style.paddingRight = "4px";
                });

              // 4. Slightly widen the right table column to accommodate all digits
              const rightTableCol = page.querySelector<HTMLElement>(
                ".sheet-right colgroup col:nth-child(5)",
              );
              if (rightTableCol) {
                rightTableCol.style.width = "135px";
              }
            }

            // Remove only PDF/backdrop overlays
            clonedDocument
              .querySelectorAll<HTMLElement>("[data-pdf-overlay]")
              .forEach((el) => {
                el.style.display = "none";
              });

            // Make calculated values fully visible
            clonedDocument
              .querySelectorAll<HTMLElement>(".dyn-value-dim")
              .forEach((el) => {
                el.style.opacity = "1";
                el.style.filter = "none";
              });
          },
        });

        // Add calculation page WITHOUT cropping
        addCanvasToPdf(calculationCanvas);
        // PDF ONLY: remove the last Assessment calculation page
        if (pdf.getNumberOfPages() > 1) {
          pdf.deletePage(pdf.getNumberOfPages());
        }

        const assessBase64 = pdf.output("datauristring");

        if (assessBase64) {
          saveSegmentToRedux(7, "Assessment", "Assessment", assessBase64);
        }
      } catch (err) {
        console.error(
          "[FileMergeEngineering] Assessment PDF generation failed:",
          err,
        );
      }

      // 8: Conclusion
      // 8: Conclusion
      setLoadingStep("Generating PDF for Conclusion...");

      try {
        const conclusionRoot =
          conclusionContainerRef.current?.querySelector<HTMLElement>(
            "#docPages",
          );

        if (!conclusionRoot) {
          throw new Error("Conclusion #docPages not found");
        }

        // Wait until Conclusion component finishes generating its A4 pages
        let attempts = 0;

        while (attempts < 30) {
          const pages = conclusionRoot.querySelectorAll<HTMLElement>(".a4");

          if (pages.length > 0) {
            const hasContent = Array.from(pages).some(
              (page) => page.scrollHeight > 100,
            );

            if (hasContent) {
              break;
            }
          }

          await new Promise((resolve) => setTimeout(resolve, 300));
          attempts++;
        }

        // Extra time for repagination + fonts
        await new Promise((resolve) => setTimeout(resolve, 500));

        const conclusionPages =
          conclusionRoot.querySelectorAll<HTMLElement>(".a4");

        console.log(
          "[FileMergeEngineering] Conclusion pages found:",
          conclusionPages.length,
        );

        if (conclusionPages.length === 0) {
          throw new Error(
            "Conclusion pages were not generated before PDF capture",
          );
        }

        const conclusionBase64 = await captureElementToPdfBase64(
          conclusionRoot,
          "portrait",
        );

        if (conclusionBase64) {
          saveSegmentToRedux(8, "Conclusion", "Conclusion", conclusionBase64);
        }
      } catch (err) {
        console.error(
          "[FileMergeEngineering] Conclusion PDF generation failed:",
          err,
        );
      }

      setOrderedFiles(files);
      toast.success("All Engineering report fragments compiled successfully!");
    } catch (err) {
      console.error(
        "[FileMergeEngineering] Report generation orchestration failed:",
        err,
      );
      toast.error("Failed to compile all PDF fragments");
    } finally {
      setIsLoadingFiles(false);
      setLoadingStep("");
    }
  };

  useEffect(() => {
    generateAllPdfs();
  }, [cattleIntimationGenId]);

  // Drag & drop handlers
  const handleDragStart = (index: number) => setDraggedIndex(index);
  const handleDragEnd = () => setDraggedIndex(null);

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newFiles = [...orderedFiles];
    const draggedItem = newFiles[draggedIndex];
    newFiles.splice(draggedIndex, 1);
    newFiles.splice(index, 0, draggedItem);

    setOrderedFiles(newFiles);
    setDraggedIndex(index);
  };

  // Preview & visibility handlers
  const handlePreview = (file: FileEntry) => {
    if (file.fileBase64) setPreviewFile(file);
  };
  const closePreview = () => setPreviewFile(null);

  const handleToggleHide = (file: FileEntry) => {
    const key = fileKey(file);
    setHiddenFiles((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const base64ToBlob = (base64: string): Blob => {
    const byteCharacters = atob(base64.split(",")[1] || base64);
    const byteArrays: Uint8Array[] = [];
    for (let offset = 0; offset < byteCharacters.length; offset += 512) {
      const slice = byteCharacters.slice(offset, offset + 512);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      byteArrays.push(new Uint8Array(byteNumbers));
    }
    return new Blob(byteArrays, { type: "application/pdf" });
  };

  const textToImage = (text: string) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const scale = 4;
    const baseFontSize = 10;
    const scaledFontSize = baseFontSize * scale;

    ctx.font = `${scaledFontSize}px Helvetica`;
    const textMetrics = ctx.measureText(text);
    const textWidth = textMetrics.width;
    const textHeight = scaledFontSize * 1.2;

    canvas.width = textWidth;
    canvas.height = textHeight;

    ctx.font = `${scaledFontSize}px Helvetica`;
    ctx.fillStyle = "black";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 0, textHeight / 2);

    return {
      dataUrl: canvas.toDataURL("image/png"),
      width: textWidth / scale,
      height: textHeight / scale,
    };
  };

  // Combine files and submit to API
  const handleMergeFiles = async () => {
    setIsMerging(true);
    try {
      const activeFiles = orderedFiles.filter((file) => {
        const key = fileKey(file);
        return !hiddenFiles.has(key) && file.fileBase64;
      });

      if (activeFiles.length === 0) {
        toast.warning("No PDF files selected to merge");
        setIsMerging(false);
        return;
      }

      console.log(
        `[FileMergeEngineering] Compiling ${activeFiles.length} PDF pages`,
      );
      const mergedPdf = await PDFDocument.create();

      for (const file of activeFiles) {
        if (file.fileBase64) {
          const bytes = await fetch(file.fileBase64).then((res) =>
            res.arrayBuffer(),
          );
          const pdf = await PDFDocument.load(bytes);
          const copiedPages = await mergedPdf.copyPages(
            pdf,
            pdf.getPageIndices(),
          );
          copiedPages.forEach((p) => mergedPdf.addPage(p));
        }
      }

      // Pagination stamping
      const pages = mergedPdf.getPages();
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        const { width } = page.getSize();
        const text = `Page-${i + 1}`;
        const imageData = textToImage(text);

        if (imageData) {
          const imageBytes = await fetch(imageData.dataUrl).then((res) =>
            res.arrayBuffer(),
          );
          const embeddedImage = await mergedPdf.embedPng(imageBytes);
          page.drawImage(embeddedImage, {
            x: width - imageData.width - 20,
            y: 10,
            width: imageData.width,
            height: imageData.height,
          });
        }
      }

      const mergedBase64 = await mergedPdf.saveAsBase64();
      const mergedBytes = await mergedPdf.save();

      // Trigger Browser Download
      const blob = new Blob([mergedBytes], { type: "application/pdf" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `Engineering_Report_${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Backend Submission Checks
      if (
        !referenceNo ||
        !cattleIntimationGenId ||
        !companyGenId ||
        !assetDetail
      ) {
        toast.error("Missing required intimation fields. Submission aborted.");
        setIsMerging(false);
        return;
      }

      const uploadBlob = base64ToBlob(mergedBase64);
      const fileToUpload = new File([uploadBlob], "merged_report.pdf", {
        type: "application/pdf",
      });

      console.log("[FileMergeEngineering] Uploading compiled PDF...");
      const uploadResponse = await miscReportService.uploadFile({
        file: fileToUpload,
        referenceNo,
        uploadType: "document",
      });

      if (!uploadResponse.uuid) {
        toast.error("File upload failed (no UUID returned)");
        setIsMerging(false);
        return;
      }

      console.log("[FileMergeEngineering] Submitting final survey document...");
      const submissionPayload = {
        vehicleNumber: assetDetail,
        companyGenId,
        referenceNo,
        insurenceGenId: cattleIntimationGenId.toString(),
        action: "submit",
        documents: [
          {
            docUuid: uploadResponse.uuid,
            docName: "MergeFile.pdf",
            docType: "application/pdf",
            docUploadTime: new Date().toISOString(),
          },
        ],
      };

      await miscReportService.finalDocumentSubmission(submissionPayload);
      setShowSuccessModal(true);
    } catch (err) {
      console.error("[FileMergeEngineering] Merge and submission error:", err);
      toast.error("Failed to merge or submit files");
    } finally {
      setIsMerging(false);
    }
  };

  const formatTimestamp = (timestamp?: string) => {
    if (!timestamp) return "Generating...";
    return new Date(timestamp).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="h-full w-full p-8 relative z-10">
      {/* Loading Overlay - Off-Screen generation */}
      {isLoadingFiles && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl min-w-[300px]">
            <Loader2 className="h-12 w-12 text-blue-600 animate-spin" />
            <span className="text-lg font-semibold text-gray-700">
              Compiling Engineering Report
            </span>
            <span className="text-sm text-gray-500">{loadingStep}</span>
          </div>
        </div>
      )}

      {/* Loading Overlay - Merging / Uploading */}
      {isMerging && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl max-w-md">
            <Loader2 className="h-16 w-16 text-purple-600 animate-spin" />
            <div className="text-center">
              <span className="text-xl font-bold text-gray-800 block mb-2">
                Merging PDFs
              </span>
              <span className="text-sm text-gray-600 block mb-4">
                Please do not close this window...
              </span>
            </div>
            <div className="w-full bg-gray-100 rounded-lg p-4 space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse"></div>
                <span>Combining PDF fragments</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse delay-75"></div>
                <span>Drawing footer pagination</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse delay-150"></div>
                <span>Uploading report document</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Off-screen Component Mounting Layer */}
      <div
        style={{
          position: "absolute",
          left: "-9999px",
          top: "-9999px",
          width: "297mm",
          pointerEvents: "none",
        }}
        className="print-hidden"
      >
        <div style={{ width: "210mm" }}>
          <CoverPage
            ref={coverPageRef}
            fieldData={initialAnnexureData}
            currentFocusedElement={null}
            onFocus={() => {}}
            onFieldChange={() => {}}
            onFormatUpdate={() => {}}
          />
          <EngineeringAboutClaimPage
            ref={aboutClaimPageRef}
            fieldData={aboutClaimData}
            currentFocusedElement={null}
            onFocus={() => {}}
            onFieldChange={() => {}}
            onFormatUpdate={() => {}}
            surveyId={referenceNo || ""}
          />
          <AboutPolicyEngineeringPage
            ref={aboutPolicyRef}
            uuid={cattleIntimationGenId?.toString() || ""}
            fieldData={aboutPolicyData}
            currentFocusedElement={null}
            onFocus={() => {}}
            onFieldChange={(fieldId, value) => {
              setAboutPolicyData((prev: any) => ({
                ...prev,
                [fieldId]: value,
              }));
            }}
            onFormatUpdate={() => {}}
            referenceNo={referenceNo || ""}
            refreshTrigger={0}
            cattleintimationgenid={Number(cattleIntimationGenId || 0)}
            tagNo={assetDetail || ""}
          />
          <MarineAboutLoss
            ref={aboutLossRef}
            fieldData={initialSurveyData}
            currentFocusedElement={null}
            onFocus={() => {}}
            onFieldChange={() => {}}
            onFormatUpdate={() => {}}
            referenceNo={referenceNo || ""}
            cattleintimationgenid={Number(cattleIntimationGenId || 0)}
            tagNo={""}
          />
          <MarineCommunication
            ref={communicationRef}
            fieldData={initialSurveyData}
            currentFocusedElement={null}
            onFocus={() => {}}
            onFieldChange={() => {}}
            onFormatUpdate={() => {}}
            surveyorName={surveyorName}
            signatureBase64={signatureBase64}
          />
        </div>

        {cattleIntimationGenId && (
          <>
            {/* Field Survey Fragment */}
            <div ref={fieldSurveyContainerRef} style={{ width: "210mm" }}>
              <EngineeringFieldSurvey
                ref={fieldSurveyRef}
                cattleIntimationGenId={Number(cattleIntimationGenId)}
                referenceNo={referenceNo || ""}
                readOnly={true}
              />
            </div>

            {/* ESR Fragment */}
            {/* ESR Fragment */}
            {/* In FileMergeEngineering.tsx */}
            <div
              ref={esrContainerRef}
              style={{
                width: "297mm",
                minWidth: "297mm",
                minHeight: "210mm",
                position: "relative",
                overflow: "visible",
                background: "#ffffff",
              }}
            >
              <EngineeringEsr
                ref={esrRef}
                cattleIntimationGenId={Number(cattleIntimationGenId)}
                referenceNo={referenceNo || ""}
                readOnly={false}
              />
            </div>

            {/* Assessment Fragment (Landscape) */}
            <div
              ref={assessmentContainerRef}
              style={{
                width: "297mm",
                background: "#ffffff",
              }}
            >
              <Assessment
                cattleIntimationGenId={Number(cattleIntimationGenId)}
                referenceNo={referenceNo || ""}
                readOnly={true}
                printMode={true}
              />
            </div>

            {/* Conclusion Fragment */}
            <div ref={conclusionContainerRef} style={{ width: "210mm" }}>
              <EngineeringConclusion
                referenceNo={referenceNo || ""}
                cattleIntimationGenId={Number(cattleIntimationGenId)}
                readOnly={true}
              />
            </div>
          </>
        )}
      </div>

      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Engineering File Merge
          </h1>
          <p className="text-gray-600">
            Reorder pages by dragging • Disable specific pages • Compile
            client-side
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={generateAllPdfs}
            disabled={isLoadingFiles || isMerging}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-semibold text-gray-700"
          >
            <RefreshCw
              className={`w-4 h-4 ${isLoadingFiles ? "animate-spin" : ""}`}
            />
            <span>Regenerate Fragments</span>
          </button>

          <button
            onClick={handleMergeFiles}
            disabled={isLoadingFiles || isMerging}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all font-semibold shadow-lg hover:shadow-xl text-white
              ${
                isLoadingFiles || isMerging
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              }`}
          >
            {isMerging ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <FileStack className="w-5 h-5" />
            )}
            <span>Merge & Submit Report</span>
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="text-sm text-blue-600 font-medium mb-1">
            Total Fragments
          </div>
          <div className="text-2xl font-bold text-blue-900">
            {orderedFiles.length}
          </div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="text-sm text-green-600 font-medium mb-1">
            Compiled
          </div>
          <div className="text-2xl font-bold text-green-900">
            {orderedFiles.filter((f) => f.fileBase64).length}
          </div>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="text-sm text-orange-600 font-medium mb-1">
            Generating
          </div>
          <div className="text-2xl font-bold text-orange-900">
            {orderedFiles.filter((f) => !f.fileBase64).length}
          </div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="text-sm text-red-600 font-medium mb-1">Excluded</div>
          <div className="text-2xl font-bold text-red-900">
            {hiddenFiles.size}
          </div>
        </div>
      </div>

      {/* Pages list */}
      <div className="space-y-3">
        {orderedFiles.map((file, index) => {
          const hasFile = !!file.fileBase64;
          const isDragging = draggedIndex === index;
          const isHidden = hiddenFiles.has(fileKey(file));

          return (
            <div
              key={`${file.page}-${file.tab}-${file.index}`}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={`
                border-2 rounded-lg p-4 transition-all duration-200
                ${isDragging ? "opacity-50 scale-95" : "opacity-100 scale-100"}
                ${
                  isHidden
                    ? "bg-gray-50 border-red-200 hover:border-red-300"
                    : hasFile
                      ? "bg-white border-green-300 hover:border-green-400 hover:shadow-md"
                      : "bg-white border-gray-200 hover:border-gray-300"
                }
                cursor-move
              `}
            >
              <div
                className={`flex items-center gap-4 ${isHidden ? "opacity-50" : ""}`}
              >
                <div className="flex-shrink-0">
                  <GripVertical className="w-5 h-5 text-gray-400" />
                </div>

                <div
                  className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                    isHidden
                      ? "bg-red-100 text-red-400"
                      : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {index + 1}
                </div>

                <div className="flex-shrink-0">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      isHidden
                        ? "bg-red-50"
                        : hasFile
                          ? "bg-green-100"
                          : "bg-gray-100"
                    }`}
                  >
                    <FileText
                      className={`w-5 h-5 ${
                        isHidden
                          ? "text-red-300"
                          : hasFile
                            ? "text-green-600"
                            : "text-gray-400"
                      }`}
                    />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 mb-1">
                    <h3
                      className={`font-semibold truncate ${isHidden ? "text-gray-400 line-through" : "text-gray-800"}`}
                    >
                      {file.page}
                    </h3>
                    <span className="text-gray-400">•</span>
                    <span
                      className={`text-sm truncate ${isHidden ? "text-gray-400 line-through" : "text-gray-600"}`}
                    >
                      {file.tab}
                    </span>
                    {isHidden && (
                      <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                        EXCLUDED
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{formatTimestamp(file.generatedAt)}</span>
                    </div>

                    {file.fileSizeKB && (
                      <div className="flex items-center gap-1">
                        <HardDrive className="w-3 h-3" />
                        <span>{file.fileSizeKB}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex-shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleHide(file);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors font-medium text-sm ${
                      isHidden
                        ? "bg-red-100 hover:bg-red-200 text-red-600"
                        : "bg-gray-100 hover:bg-gray-200 text-gray-600"
                    }`}
                  >
                    <EyeOff className="w-4 h-4" />
                    <span>{isHidden ? "Show" : "Hide"}</span>
                  </button>
                </div>

                <div className="flex-shrink-0">
                  {hasFile ? (
                    <button
                      onClick={() => handlePreview(file)}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium text-sm"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Preview</span>
                    </button>
                  ) : (
                    <div className="px-4 py-2 bg-gray-100 text-gray-400 rounded-lg text-sm font-medium animate-pulse">
                      Generating...
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Preview modal */}
      {previewFile && previewFile.fileBase64 && (
        <PDFPreviewModal file={previewFile} onClose={closePreview} />
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-[320px] overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-green-400 to-emerald-500" />
            <div className="px-6 pt-6 pb-5 flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <p className="text-base font-semibold text-gray-900 mb-1">
                Report Submitted Successfully
              </p>
              <p className="text-sm text-gray-500 text-center mb-5">
                The consolidated Engineering survey report has been generated,
                pagination drawn, and submitted to the database.
              </p>
              <button
                onClick={() => setShowSuccessModal(false)}
                className="w-full py-2.5 rounded-lg text-sm font-semibold text-white bg-green-600 hover:bg-green-700 active:bg-green-800 transition-colors"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
