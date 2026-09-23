import React, {
  useState,
  useEffect,
  useRef,
  useImperativeHandle,
  forwardRef,
} from "react";
import { toast } from "sonner";

// Copied Prototype Components
import JirHeader from "./JirHeader";
import JirTable, { RowData } from "./JirTable";
import JirFooter from "./JirFooter";
// Copied UI Chrome & Modals
import Toolbar from "./Toolbar";
import { ShareModal, SignatureModal } from "./Modals";
import {
  ToastStack,
  MobileDock,
  MobileSubmit,
  FloatingFieldCard,
  RotateOverlay,
  DraftBanner,
} from "./Overlays";

// Survey Initialization Engine
import { initSurvey } from "./surveyLogic";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

// API Services
import {
  miscEngineeringService,
  EngineeringEsrData,
} from "../../services/misc-engineering-service";
import { miscSurveyWizardService } from "../../services/misc-survey-wizard-service";
import { incrementStatusRefreshTrigger } from "../../../store/slices/miscIntimationSlice"; //abhi
import { useDispatch } from "react-redux"; //abhi

import { miscIntimationService } from "../../services/misc-intimation-service";
// Prototype Styles

//import './print.css';
import { Loader2, Save } from "lucide-react";

export interface EngineeringEsrRef {
  generatePdfBase64: () => Promise<string>;
}

export interface EngineeringEsrProps {
  cattleIntimationGenId?: number;
  referenceNo?: string;
  readOnly?: boolean;
}
const DEFAULT_DAMAGE_COMMENT =
  "The machine was found stopped at the time of inspection due to the reported electrical fault. Visible signs of overheating were noted on the affected winding/component. The unit was isolated and made safe prior to inspection by the insured's maintenance staff.";

const DEFAULT_SURVEYOR_COMMENT =
  "This ESR is hereby constructed in the presence of the insured's representative. All visible damage noted & mentioned in the ESR. Any loss beyond this ESR shall be considered on the approval of the insurer subject to appropriate reason.";

const EngineeringEsr = forwardRef<EngineeringEsrRef, EngineeringEsrProps>(
  ({ cattleIntimationGenId = 0, referenceNo = "", readOnly = false }, ref) => {
    const rootRef = useRef<HTMLDivElement>(null);
    const dispatch = useDispatch();

    /* ── MASTER FORM STATE ── */
    const [esrNo, setEsrNo] = useState<string>(referenceNo || "");
    const [loading, setLoading] = useState<boolean>(false);
    const dataLoadedRef = useRef(false);
    const [saving, setSaving] = useState<boolean>(false);

    const handleExactPrint = async () => {
      const page = rootRef.current;

      if (!page) {
        toast.error("ESR page element not found");
        return;
      }

      // Save current zoom-wrapper state
      const zoomWrapper = page.closest(".zoom-wrapper") as HTMLElement | null;

      const previousTransform = zoomWrapper?.style.transform || "";
      const previousWidth = zoomWrapper?.style.width || "";
      const previousHeight = zoomWrapper?.style.height || "";

      try {
        // IMPORTANT:
        // Remove screen zoom before browser print.
        // The browser must print the real A4 coordinates.
        if (zoomWrapper) {
          zoomWrapper.style.transform = "none";
          zoomWrapper.style.width = "auto";
          zoomWrapper.style.height = "auto";
        }

        // PDF ONLY: expand ESR while capturing
        page?.style.setProperty("height", "auto");
        page?.style.setProperty("min-height", "210mm");
        page?.style.setProperty("overflow", "visible");

        const pageContent = page?.querySelector(
          "#pageContent",
        ) as HTMLElement | null;

        const jirMount = page?.querySelector("#jirMount") as HTMLElement | null;

        if (pageContent) {
          pageContent.style.height = "auto";
          pageContent.style.minHeight = "0";
          pageContent.style.overflow = "visible";
        }

        if (jirMount) {
          jirMount.style.height = "auto";
          jirMount.style.minHeight = "0";
          jirMount.style.overflow = "visible";
        }

        void page?.offsetHeight;

        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => resolve()),
        );

        // Force browser to recalculate layout before printing
        void page.offsetHeight;

        setTimeout(() => {
          window.print();

          // Restore UI after print dialog closes
          setTimeout(() => {
            if (zoomWrapper) {
              zoomWrapper.style.transform = previousTransform;
              zoomWrapper.style.width = previousWidth;
              zoomWrapper.style.height = previousHeight;
            }
          }, 500);
        }, 100);
      } catch (error) {
        console.error("ESR print failed:", error);

        if (zoomWrapper) {
          zoomWrapper.style.transform = previousTransform;
          zoomWrapper.style.width = previousWidth;
          zoomWrapper.style.height = previousHeight;
        }

        toast.error("Failed to print ESR");
      }
    };

    /* Full Form State Object */
    const [formData, setFormData] = useState<any>({
      esrNo: referenceNo || "",
      insurer: "",
      insured: "",
      manufacturer: "",
      asset: "",
      model: "",
      sumInsured: "",
      purchasePrice: "",
      policyNo: "",
      validity: "",
      plateNo: "",
      otherId: "",

      // Policy Type Flags
      mb: true,
      cpm: false,
      eei: false,
      car: false,
      otherPolicyType: false,

      // Damaged Can Be Flags
      repaired: false,
      totalLoss: false,
      reConditioned: false,
      cannibalised: false,
      underWarranty: false,
      amc: false,

      // Peril & Damage Details
      peril: "",
      natureOfDamage: "",
      recoveryRight: "",

      // Right-side Options & Dates
      piConducted: "No",
      criticalMachine: "No",
      installedOn: "",
      dateOfLoss: "",
      anySpot: "No",
      inOperation: "No",
      witness: "No",
      intimatedOn: "",
      anyDelay: "No",
      reinstatement: "No",

      // Damage & Invoice Summaries
      damageComment: DEFAULT_DAMAGE_COMMENT,
      invoiceNo: "",
      invoiceDate: "",
      invoiceValue: "",
      multipleInvoice: false,

      // Document Checklist Flags
      invoiceDoc: false,
      farDoc: false,
      enggReportDoc: false,
      amcServiceDoc: false,
      logDoc: false,
      firDoc: false,
      oemReportDoc: false,
      repairEstDoc: false,
      testReportDoc: false,

      // Inspection Charges & Locations
      estRepairCost: "",
      temporaryRepair: "",
      otherCharges: "",
      dateOfInspection: "",
      placeOfInspection: "",

      // Comments & Signatures
      surveyorComment: DEFAULT_SURVEYOR_COMMENT,
      surveyInspectionBy: "",
      phone1: "",
      representative: "",
      phone2: "",
      surveyorSignature: "",
      representativeSignature: "",
      representativePhoto: "",
    });

    /* Table Grid State */
    const [tableRows, setTableRows] = useState<RowData[]>([
      {
        row: 1,
        batchSerial: "",
        productName: "",
        packingType: "To Check",
        qtyDispatch: "1",
        qtyReceived: "0.00",
        short: "0.00",
        natureOfLoss: "",
      },
    ]);

    const [overallRemarks, setOverallRemarks] = useState<string>("");

    const convertToDateOnly = (value: any): string => {
      if (!value) return "";

      const str = String(value).trim();

      if (!str) return "";

      // ISO datetime:
      // 2026-08-10T14:30
      // 2026-08-10T14:30:00
      // 2026-08-10T14:30:00.000Z
      if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
        const match = str.match(/^(\d{4})-(\d{2})-(\d{2})/);

        if (match) {
          return `${match[3]}/${match[2]}/${match[1]}`;
        }
      }

      // DD/MM/YYYY with optional time
      // 10/08/2026
      // 10/08/2026 14:30
      const ddmmyyyy = str.match(/^(\d{2})\/(\d{2})\/(\d{4})/);

      if (ddmmyyyy) {
        return `${ddmmyyyy[1]}/${ddmmyyyy[2]}/${ddmmyyyy[3]}`;
      }

      // If Date can parse it, return only date
      const date = new Date(str);

      if (!isNaN(date.getTime())) {
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const year = date.getFullYear();

        return `${day}/${month}/${year}`;
      }
      return str;
    };

    /* Date Conversion Helpers */
    const convertToDisplayDate = (dateStr: string): string => {
      if (!dateStr || !dateStr.includes("-")) return dateStr || "";
      const parts = dateStr.split("-");
      if (parts.length === 3) {
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
      }
      return dateStr;
    };

    const convertToISODate = (dateStr: string): string => {
      if (!dateStr || dateStr === "-") return "";

      if (!dateStr.includes("/")) return dateStr;

      const parts = dateStr.split("/");

      if (parts.length === 3) {
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
      }

      return "";
    };
    const isValidDateOfLoss = (dateStr: string): boolean => {
      if (!dateStr?.trim()) return true;

      const match = dateStr.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

      if (!match) return false;

      const day = Number(match[1]);
      const month = Number(match[2]);
      const year = Number(match[3]);

      const date = new Date(year, month - 1, day);

      return (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
      );
    };

    /* Initialize Prototype Canvas & Event Listeners */
    useEffect(() => {
      initSurvey();

      let photoInput = document.getElementById(
        "photoFileInput",
      ) as HTMLInputElement;
      if (!photoInput) {
        photoInput = document.createElement("input");
        photoInput.type = "file";
        photoInput.id = "photoFileInput";
        photoInput.accept = "image/*";
        photoInput.setAttribute("capture", "user");
        photoInput.style.display = "none";
        photoInput.addEventListener("change", function () {
          if ((window as any).onPhotoFileChosen) {
            (window as any).onPhotoFileChosen(this);
          }
        });
        document.body.appendChild(photoInput);
      }

      return () => {
        if (photoInput && photoInput.parentNode) {
          photoInput.remove();
        }
      };
    }, []);

    useEffect(() => {
      let styleElements: HTMLStyleElement[] = [];

      const loadCss = async () => {
        const survey = await import("./survey.css?inline");
        const print = await import("./print.css?inline");

        const surveyStyle = document.createElement("style");
        surveyStyle.textContent = survey.default;
        document.head.appendChild(surveyStyle);

        const printStyle = document.createElement("style");
        printStyle.textContent = print.default;
        document.head.appendChild(printStyle);

        styleElements = [surveyStyle, printStyle];
      };

      loadCss();

      return () => {
        styleElements.forEach((style) => style.remove());
      };
    }, []);
    useEffect(() => {
      const handleSignatureSaved = (event: any) => {
        const { key, dataUrl } = event.detail || {};

        if (!key || !dataUrl) return;

        setFormData((prev: any) => ({
          ...prev,
          [key]: dataUrl,
        }));
      };

      window.addEventListener("esr-signature-saved", handleSignatureSaved);

      return () => {
        window.removeEventListener("esr-signature-saved", handleSignatureSaved);
      };
    }, []);
    /* Sync Reference Number State */
    useEffect(() => {
      if (referenceNo) {
        setEsrNo(referenceNo);
        setFormData((prev: any) => ({ ...prev, esrNo: referenceNo }));
      }
    }, [referenceNo]);

    /* API Hydration Effect */
    useEffect(() => {
      const fetchExistingData = async () => {
        if (!cattleIntimationGenId) return;
        dataLoadedRef.current = false;

        try {
          setLoading(true);

          // Fetch ESR + Engineering Field Survey
          const [esrRes, fieldSurveyRes, intimationRes] = await Promise.all([
            miscEngineeringService.getEngineeringEsrDetails(
              cattleIntimationGenId,
            ),

            miscEngineeringService.getEngineeringFieldSurveyDetails(
              cattleIntimationGenId,
            ),

            miscIntimationService.getCattleIntimationDetails({
              cattleIntimationGenId,
            }),
          ]);

          // Existing ESR data
          const d: any =
            esrRes && esrRes.httpStatus === "OK" && esrRes.data
              ? esrRes.data
              : {};

          // Engineering Field Survey data
          const fieldSurvey: any =
            fieldSurveyRes &&
            (fieldSurveyRes.httpStatus === "OK" ||
              fieldSurveyRes.httpStatus === "200") &&
            fieldSurveyRes.data
              ? fieldSurveyRes.data
              : {};

          const intimation: any =
            intimationRes &&
            intimationRes.httpStatus === "OK" &&
            intimationRes.data
              ? intimationRes.data
              : {};
          console.log("[EngineeringEsr] ESR Response:", esrRes);
          console.log(
            "[EngineeringEsr] Field Survey Response:",
            fieldSurveyRes,
          );
          console.log("[EngineeringEsr] Field Survey Data:", fieldSurvey);

          setEsrNo(d.esrNo || referenceNo);

          setFormData({
            esrNo:
              d.esrNo || referenceNo || fieldSurvey.metaData?.referenceNo || "",

            insurer: intimation.insurerName || d.insurer || "",

            insured: intimation.insuredName || d.insured || "",

            manufacturer:
              d.manufacturer || fieldSurvey.manufacturerDetails || "",

            asset: d.asset || fieldSurvey.descriptionOfMachineEquipment || "",

            model: d.model || fieldSurvey.yearOfManufacturing || "",

            sumInsured:
              d.sumInsured != null
                ? String(d.sumInsured)
                : fieldSurvey.sumInsuredPolicy || "",

            purchasePrice:
              d.purchasePrice != null ? String(d.purchasePrice) : "",

            policyNo: d.policyNo || intimation.policyNo || "",

            validity: d.validity || "",

            plateNo: d.plateNo || fieldSurvey.machineSerialNo || "",

            otherId: d.otherId || fieldSurvey.assetNumberSchedule || "",
            mb: d.mb ?? true,
            cpm: d.cpm ?? false,
            eei: d.eei ?? false,
            car: d.car ?? false,
            otherPolicyType: d.otherPolicyType ?? false,

            repaired: d.repaired ?? false,
            totalLoss: d.totalLoss ?? false,
            reConditioned: d.reConditioned ?? false,
            cannibalised: d.cannibalised ?? false,
            underWarranty: d.underWarranty ?? false,
            amc: d.amc ?? false,

            peril: d.peril || fieldSurvey.perilOfIncidentNarrated || "",

            natureOfDamage: d.natureOfDamage || "",

            recoveryRight: d.recoveryRight || "",
            piConducted: d.piConducted || "No",

            criticalMachine: d.criticalMachine || "No",

            installedOn: convertToDateOnly(d.installedOn || ""),

            dateOfLoss: convertToDateOnly(
              d.dateOfLoss || fieldSurvey.dateOfLoss || "",
            ),

            anySpot: d.anySpot || fieldSurvey.spotSurveyPhotosTaken || "No",

            inOperation: d.inOperation || "No",

            witness: d.witness || "",

            intimatedOn: convertToDateOnly(
              d.intimatedOn || intimation.dateIntimation || "",
            ),

            anyDelay: d.anyDelay || "",

            reinstatement: d.reinstatement || "No",

            damageComment:
              d.damageComment ||
              fieldSurvey.briefParticularsAccidentLoss ||
              DEFAULT_DAMAGE_COMMENT,

            invoiceNo:
              d.invoiceNo ||
              fieldSurvey.repairInvoiceNoDateAmountTaxTotal
                ?.match(/No:\s*([^|]+)/)?.[1]
                ?.trim() ||
              "",

            invoiceDate: convertToDateOnly(
              d.invoiceDate ||
                fieldSurvey.repairInvoiceNoDateAmountTaxTotal
                  ?.match(/Dt:\s*([^|]+)/)?.[1]
                  ?.trim() ||
                "",
            ),

            invoiceValue:
              fieldSurvey.repairInvoiceNoDateAmountTaxTotal
                ?.match(/Tot:\s*([^|]+)/)?.[1]
                ?.trim() ||
              (d.invoiceValue != null && d.invoiceValue !== 0
                ? String(d.invoiceValue)
                : ""),
            multipleInvoice: d.multipleInvoice ?? false,

            invoiceDoc: d.invoiceDoc ?? false,

            farDoc: d.farDoc ?? false,

            enggReportDoc: d.enggReportDoc ?? false,

            amcServiceDoc: d.amcServiceDoc ?? false,

            logDoc: d.logDoc ?? false,

            firDoc: d.firDoc ?? false,

            oemReportDoc: d.oemReportDoc ?? false,

            repairEstDoc: d.repairEstDoc ?? false,

            testReportDoc: d.testReportDoc ?? false,

            estRepairCost:
              d.estRepairCost || fieldSurvey.estimatedLossAmountRs || "",

            temporaryRepair:
              d.temporaryRepair ||
              fieldSurvey.temporaryRepairStabilization ||
              "",

            otherCharges: d.otherCharges || "",

            dateOfInspection: convertToDateOnly(d.dateOfInspection || ""),

            placeOfInspection:
              d.placeOfInspection || fieldSurvey.exactPlaceOfLoss || "",

            surveyorComment: d.surveyorComment || DEFAULT_SURVEYOR_COMMENT,

            surveyInspectionBy: d.surveyInspectionBy || d.surveyorName || "",

            phone1: d.phone1 || d.surveyorPhone || "",

            representative: d.representative || d.representativeName || "",

            phone2: d.phone2 || d.representativePhone || "",

            surveyorSignature: d.surveyorSignature || "",

            representativeSignature: d.representativeSignature || "",

            representativePhoto: d.representativePhoto || "",
          });
          setOverallRemarks(d.overallRemarks || "");

          if (d.items && d.items.length > 0) {
            setTableRows(
              d.items.map((item: any, idx: number) => ({
                row: item.row || idx + 1,
                batchSerial: item.batchSerial || "",
                productName: item.productName || "",
                packingType: item.packingType || "To Check",
                qtyDispatch: String(item.qtyDispatch || 1),
                qtyReceived: String(item.qtyReceived || 0),
                short: String(item.shortQty || 0),
                natureOfLoss: item.natureOfLoss || "",
              })),
            );
          }
        } catch (err) {
          console.error("[EngineeringEsr] Hydration execution error:", err);
        } finally {
          dataLoadedRef.current = true;
          setLoading(false);
        }
      };

      fetchExistingData();
    }, [cattleIntimationGenId, referenceNo]);

    /* Imperative Handle Exporter */
    useImperativeHandle(ref, () => ({
      generatePdfBase64: async () => {
        const pageEl = rootRef.current;
        if (!pageEl) return "";

        // 1. Wait until API hydration is complete
        let attempts = 0;
        while (!dataLoadedRef.current && attempts < 40) {
          await new Promise((r) => setTimeout(r, 100));
          attempts++;
        }
        await new Promise((r) => setTimeout(r, 600));

        if (document.fonts) {
          await document.fonts.ready;
        }

        // 2. Temporarily remove screen zoom scaling
        const zoomWrapper = pageEl.closest(
          ".zoom-wrapper",
        ) as HTMLElement | null;
        const prevTransform = zoomWrapper?.style.transform || "";
        const prevWidth = zoomWrapper?.style.width || "";
        const prevHeight = zoomWrapper?.style.height || "";

        if (zoomWrapper) {
          zoomWrapper.style.transform = "none";
          zoomWrapper.style.width = "auto";
          zoomWrapper.style.height = "auto";
        }

        // Force layout recalculation
        void pageEl.offsetHeight;

        try {
          // 3. Capture exact layout bounds
          const rect = pageEl.getBoundingClientRect();

          const captureW = Math.round(rect.width);
          const captureH = Math.max(
            Math.round(rect.height),
            pageEl.scrollHeight,
            pageEl.offsetHeight,
          );

          const canvas = await html2canvas(pageEl, {
            scale: 2,
            useCORS: true,
            backgroundColor: "#ffffff",
            width: captureW,
            height: captureH,
            windowWidth: captureW,
            windowHeight: captureH,
            scrollX: 0,
            scrollY: 0,
            logging: false,
            allowTaint: true,
            onclone: (clonedDoc) => {
              const clonedPage = clonedDoc.querySelector(
                "#a4Page",
              ) as HTMLElement;
              const clonedContent = clonedDoc.querySelector(
                "#pageContent",
              ) as HTMLElement;
              const clonedJir = clonedDoc.querySelector(
                "#jirMount",
              ) as HTMLElement;

              // ============================================================
              // PDF ONLY: ALLOW ESR TO GROW WITH TABLE ROWS
              // ============================================================

              [clonedPage, clonedContent, clonedJir].forEach((el) => {
                if (!el) return;

                el.style.height = "auto";
                el.style.maxHeight = "none";
                el.style.minHeight = el === clonedPage ? "210mm" : "0";
                el.style.overflow = "visible";
              });

              void clonedPage?.offsetHeight;

              // Remove clipping on all parent wrappers
              [clonedPage, clonedContent, clonedJir].forEach((el) => {
                if (el) {
                  el.style.overflow = "visible";
                  el.style.maxHeight = "none";
                  el.style.maxWidth = "none";
                  el.style.transform = "none";
                  el.style.boxShadow = "none";
                }
              });

              // Keep font metrics normal to prevent text cutting
              clonedDoc.querySelectorAll<HTMLElement>("*").forEach((el) => {
                el.style.letterSpacing = "normal";
              });

              // Ensure table cells expand to show all data
              clonedDoc
                .querySelectorAll<HTMLElement>("table, tr, td, th")
                .forEach((el) => {
                  el.style.overflow = "visible";
                });
              // ============================================================
              // PDF ONLY: ESR TABLE HEADER - PERFECT VERTICAL CENTER
              // ============================================================
              const esrTable = clonedDoc.querySelector(
                ".jir-table",
              ) as HTMLTableElement | null;

              if (esrTable) {
                const headerRow = esrTable.querySelector(
                  "thead tr",
                ) as HTMLTableRowElement | null;

                if (headerRow) {
                  headerRow.style.height = "24px";
                  headerRow.style.minHeight = "24px";
                }

                headerRow
                  ?.querySelectorAll<HTMLElement>("th, td")
                  .forEach((cell) => {
                    // Keep header row height fixed
                    cell.style.height = "24px";
                    cell.style.minHeight = "24px";

                    // Remove vertical padding so text doesn't move toward border
                    cell.style.padding = "0 2px";
                    cell.style.margin = "0";

                    cell.style.boxSizing = "border-box";
                    cell.style.overflow = "visible";

                    // Header text
                    cell.style.whiteSpace = "nowrap";
                    cell.style.wordBreak = "normal";
                    cell.style.overflowWrap = "normal";

                    // EXACT vertical centering
                    cell.style.lineHeight = "24px";
                    cell.style.verticalAlign = "middle";

                    // Horizontal centering
                    cell.style.textAlign = "center";

                    cell.style.position = "relative";
                  });

                // ============================================================
                // PDF ONLY: Move JIR table HEADER TEXT slightly upward
                // ============================================================
                if (headerRow) {
                  headerRow
                    .querySelectorAll<HTMLElement>("th")
                    .forEach((cell) => {
                      const wrapper = clonedDoc.createElement("span");

                      wrapper.style.display = "inline-block";
                      wrapper.style.transform = "translateY(-5px)";
                      wrapper.style.whiteSpace = "nowrap";

                      while (cell.firstChild) {
                        wrapper.appendChild(cell.firstChild);
                      }

                      cell.appendChild(wrapper);
                    });
                }
              }

              // // Fix vertical alignment of ESR header values in generated PDF
              clonedDoc
                .querySelectorAll<HTMLInputElement>(
                  "input.dyn-field, select.dyn-field",
                )
                .forEach((field) => {
                  const replacement = clonedDoc.createElement("div");

                  replacement.className = field.className;
                  replacement.setAttribute(
                    "data-key",
                    field.getAttribute("data-key") || "",
                  );

                  // Preserve original position, size and font
                  replacement.style.cssText = field.style.cssText;

                  // Render as normal HTML text instead of native input/select
                  replacement.style.display = "flex";
                  replacement.style.alignItems = "center";
                  replacement.style.padding = "0 0 10px 0";
                  replacement.style.margin = "0";
                  replacement.style.lineHeight = "1.1";
                  replacement.style.boxSizing = "border-box";
                  replacement.style.overflow = "visible";
                  replacement.style.whiteSpace = "nowrap";
                  replacement.style.background =
                    field.style.background || "#ffffff";

                  // Preserve text alignment
                  const computed = window.getComputedStyle(field);

                  if (computed.textAlign === "center") {
                    replacement.style.justifyContent = "center";
                  } else if (computed.textAlign === "right") {
                    replacement.style.justifyContent = "flex-end";
                  } else {
                    replacement.style.justifyContent = "flex-start";
                  }

                  // ============================================================
                  // PDF ONLY: Move ESR basic-info LABELS slightly upward
                  // Row positions remain unchanged.
                  // UI remains completely unchanged.
                  // ============================================================
                  const basicInfoLabels = [
                    "Insurer",
                    "Insured",
                    "Manufacturer",
                    "Asset",
                    "Sum Insured #",
                    "Policy No.",
                    "Model:",
                    "Purchase (₹)?",
                    "Validity:",
                  ];

                  clonedDoc
                    .querySelectorAll<HTMLElement>(".lbl, .fx-lbl")
                    .forEach((label) => {
                      const text = label.textContent?.trim() || "";

                      if (basicInfoLabels.includes(text)) {
                        // Only move the text visually upward.
                        // Do NOT change top/height/row position.
                        label.style.transform = "translateY(-4.5px)";
                      }
                    });

                  // ============================================================
                  // PDF ONLY: Move "Plate #" label slightly upward
                  // UI remains unchanged.
                  // ============================================================
                  clonedDoc
                    .querySelectorAll<HTMLElement>(".fx-lbl")
                    .forEach((label) => {
                      const text = label.textContent?.trim() || "";

                      if (text === "Plate #") {
                        label.style.transform = "translateY(-5px)";
                      }
                    });

                  // ============================================================
                  // PDF ONLY: Move transport mode labels slightly upward
                  // UI remains unchanged.
                  // ============================================================
                  const transportModeLabels = [
                    "MB",
                    "CPM",
                    "EEI",
                    "CAR",
                    "Other",
                  ];

                  clonedDoc
                    .querySelectorAll<HTMLElement>(".lbl")
                    .forEach((label) => {
                      const text = label.textContent?.trim() || "";

                      if (transportModeLabels.includes(text)) {
                        label.style.transform = "translateY(-8px)";
                      }
                    });

                  // ============================================================
                  // PDF ONLY: Move invoice-section labels slightly upward
                  // UI remains completely unchanged.
                  // ============================================================
                  const invoiceSectionLabelTops = new Set([
                    218.2, 218.5, 219.2, 217.4,
                  ]); //invoice No:,Invoice Date:,Invoice Value (₹):,Multiple Invoice?:

                  clonedDoc
                    .querySelectorAll<HTMLElement>(".fx-lbl")
                    .forEach((label) => {
                      const currentTop = parseFloat(label.style.top || "");

                      if (invoiceSectionLabelTops.has(currentTop)) {
                        label.style.top = `${currentTop - 4}pt`;
                      }
                    });

                  // Get displayed value
                  let value = "";

                  if (field instanceof HTMLSelectElement) {
                    value = field.options[field.selectedIndex]?.text || "";
                  } else {
                    value = field.value || "";
                  }

                  replacement.textContent = value;

                  field.replaceWith(replacement);
                });

              // ============================================================
              // PDF ONLY: Move right-side inspection LABELS upward
              // UI remains completely unchanged.
              // ============================================================
              const rightSideInspectionLabels = new Set([
                "PI Conducted",
                "Critical Machine",
                "Installed on",
                "Any Spot",
                "In Operation",
                "Witness",
                "Intimated On",
                "Any Delay",
                "Reinstatement",
                "Date of Loss",
              ]);

              clonedDoc
                .querySelectorAll<HTMLElement>(".fx-lbl")
                .forEach((label) => {
                  const normalizedText = (label.textContent || "")
                    .replace(/\s+/g, " ")
                    .replace(/\s*\?\s*:?\s*$/, "")
                    .trim();

                  if (rightSideInspectionLabels.has(normalizedText)) {
                    label.style.setProperty(
                      "transform",
                      "translateY(-3.5px)",
                      "important",
                    );
                  }
                });

              // ============================================================
              // PDF ONLY: Align Documents # labels with their checkboxes
              // UI remains completely unchanged.
              // ============================================================
              clonedDoc
                .querySelectorAll<HTMLElement>(
                  ".jir-footer-block .chk-pair .chk-pair-label",
                ) //invoiceDoc:,farDoc:,enggReportDoc:,amcServiceDoc:,logDoc:,firDoc:,oemReportDoc:,repairEstDoc:,testReportDoc:
                .forEach((label) => {
                  label.style.setProperty("position", "relative", "important");
                  label.style.setProperty("top", "-8px", "important");
                  label.style.setProperty("display", "block", "important");
                  label.style.setProperty("margin", "0", "important");
                  label.style.setProperty("padding", "0", "important");
                  label.style.setProperty("line-height", "12pt", "important");
                  label.style.setProperty("height", "12pt", "important");
                  label.style.setProperty("white-space", "nowrap", "important");
                });

              // ============================================================
              // PDF ONLY: Move ESR footer inspection LABELS slightly upward
              // UI remains completely unchanged.
              // Existing horizontal positioning is preserved.
              // ============================================================
              const inspectionLabelTops = new Set([
                65.925, 82.925, 97.925, 113.925, 128.925,
              ]); //Est. Repair Cost ():,Temporary Repair?:,Other Charges?:,Date of Inspection:,Place of Inspection:

              clonedDoc
                .querySelectorAll<HTMLElement>(".jir-footer-block .lbl")
                .forEach((label) => {
                  const currentTop = parseFloat(label.style.top || "");

                  if (inspectionLabelTops.has(currentTop)) {
                    // Move only the label upward.
                    // Keep existing translateX(-100%) untouched.
                    label.style.top = `${currentTop - 4}pt`;
                  }
                });

              // Fix table cell values in generated PDF
              clonedDoc
                .querySelectorAll<
                  HTMLInputElement | HTMLSelectElement
                >(".jir-table input.cell-input, .jir-table select.cell-input")
                .forEach((field) => {
                  const replacement = clonedDoc.createElement("div");

                  replacement.className = field.className;
                  replacement.setAttribute(
                    "data-col",
                    field.getAttribute("data-col") || "",
                  );

                  replacement.style.cssText = field.style.cssText;

                  replacement.style.display = "flex";
                  replacement.style.alignItems = "center";
                  replacement.style.boxSizing = "border-box";
                  replacement.style.padding = "0 1px 2px 1px";
                  replacement.style.margin = "0";
                  replacement.style.lineHeight = "1.1";
                  replacement.style.overflow = "visible";
                  replacement.style.whiteSpace = "nowrap";
                  // PDF ONLY: move ONLY table-row values upward
                  // Does not affect UI or other dyn-fields.
                  const tableValue = clonedDoc.createElement("span");

                  tableValue.style.display = "inline-block";
                  tableValue.style.transform = "translateY(-4px)";
                  tableValue.style.whiteSpace = "nowrap";

                  // ============================================================
                  // FIX ONLY ESR FOOTER INSPECTION VALUES IN GENERATED PDF
                  // Move these values slightly upward so they sit cleanly
                  // inside their respective rows.
                  // No other fields are affected.
                  // ============================================================

                  const computed = window.getComputedStyle(field);

                  if (computed.textAlign === "center") {
                    replacement.style.justifyContent = "center";
                  } else if (computed.textAlign === "right") {
                    replacement.style.justifyContent = "flex-end";
                  } else {
                    replacement.style.justifyContent = "flex-start";
                  }

                  let value = "";

                  if (field instanceof HTMLSelectElement) {
                    value = field.options[field.selectedIndex]?.text || "";
                  } else {
                    value = field.value || "";
                  }

                  // ============================================================
                  // PDF ONLY: Move TOTAL row content slightly upward
                  // Dynamic values supported.
                  // UI remains completely unchanged.
                  // IMPORTANT: Do not move the <td> or <tr> itself.
                  // ============================================================
                  const totalRow = clonedDoc.querySelector<HTMLElement>(
                    ".jir-table tfoot tr.total-row",
                  );

                  if (totalRow) {
                    // ----------------------------------------------------------
                    // 1. + / - / Export / Import icons
                    // ----------------------------------------------------------
                    totalRow
                      .querySelectorAll<HTMLElement>(".table-icon-btn")
                      .forEach((icon) => {
                        icon.style.position = "relative";
                        icon.style.top = "-1px";
                      });

                    // ----------------------------------------------------------
                    // 2. "Total" text
                    // ----------------------------------------------------------
                    const totalText =
                      totalRow.querySelector<HTMLElement>(".total-text");

                    if (totalText) {
                      totalText.style.position = "relative";
                      totalText.style.top = "-4px";
                    }

                    // ----------------------------------------------------------
                    // 3. Dynamic total values
                    //    No hard-coded 3 / 250000 / 5000
                    // ----------------------------------------------------------
                    [
                      "#totalQtyDispatchCell",
                      "#totalQtyReceivedCell",
                      "#totalShortCell",
                    ].forEach((selector) => {
                      const cell =
                        totalRow.querySelector<HTMLElement>(selector);

                      if (!cell) return;

                      // Cell itself is NOT moved.
                      // Only wrap its text content.
                      const text = cell.textContent?.trim() || "";

                      if (!text) return;

                      const span = clonedDoc.createElement("span");

                      span.textContent = text;
                      span.style.display = "inline-block";
                      span.style.position = "relative";
                      span.style.top = "-4px";
                      span.style.whiteSpace = "nowrap";

                      cell.textContent = "";
                      cell.appendChild(span);
                    });
                  }

                  tableValue.textContent = value;
                  replacement.appendChild(tableValue);

                  field.replaceWith(replacement);
                });

              // ============================================================
              // PDF ONLY: Fix footer inspection values
              // Apply offset ONLY ONCE.
              // ============================================================
              const inspectionValueOffsets: Record<string, number> = {
                estRepairCost: -4,
                temporaryRepair: -4,
                otherCharges: -4,
                dateOfInspection: -4,
                placeOfInspection: -7,
              };

              Object.entries(inspectionValueOffsets).forEach(
                ([key, offset]) => {
                  const valueEl = clonedDoc.querySelector(
                    `.jir-footer-block .dyn-field[data-key="${key}"]`,
                  ) as HTMLElement | null;

                  if (valueEl) {
                    const currentTop = parseFloat(valueEl.style.top || "0");

                    valueEl.style.top = `${currentTop + offset}pt`;
                    valueEl.style.padding = "0";
                    valueEl.style.lineHeight = "1.1";
                    valueEl.style.overflow = "visible";
                    valueEl.style.whiteSpace = "nowrap";
                  }
                },
              );

              // ============================================================
              // PDF ONLY: Fix long ESR header content
              // ============================================================
              clonedDoc
                .querySelectorAll<HTMLElement>(
                  '.dyn-field[data-key="peril"], .dyn-field[data-key="natureOfDamage"], .dyn-field[data-key="recoveryRight"]',
                )
                .forEach((el) => {
                  el.style.display = "block";
                  el.style.overflow = "visible";
                  el.style.whiteSpace = "normal";
                  el.style.wordBreak = "break-word";
                  el.style.overflowWrap = "anywhere";
                  el.style.textOverflow = "clip";
                  el.style.lineHeight = "1.1";
                });

              // ============================================================
              // PDF ONLY: Fix long ESR text fields
              // Keep UI exactly unchanged.
              // ============================================================
              clonedDoc
                .querySelectorAll<HTMLTextAreaElement>("textarea")
                .forEach((field) => {
                  const replacement = clonedDoc.createElement("div");

                  replacement.className = field.className;
                  replacement.setAttribute(
                    "data-key",
                    field.getAttribute("data-key") || "",
                  );

                  // Preserve original field styling
                  replacement.style.cssText = field.style.cssText;

                  const computed = window.getComputedStyle(field);

                  replacement.style.display = "block";
                  replacement.style.boxSizing = "border-box";
                  replacement.style.margin = "0";
                  replacement.style.padding = computed.padding;
                  replacement.style.font = computed.font;
                  replacement.style.color = computed.color;
                  replacement.style.background = computed.background;
                  replacement.style.lineHeight = computed.lineHeight;

                  // IMPORTANT: don't clip PDF text
                  replacement.style.overflow = "visible";
                  replacement.style.whiteSpace = "pre-wrap";
                  replacement.style.wordBreak = "break-word";
                  replacement.style.overflowWrap = "anywhere";
                  replacement.style.textOverflow = "clip";

                  // Preserve exact UI dimensions
                  const rect = field.getBoundingClientRect();

                  if (rect.height > 0) {
                    replacement.style.height = `${rect.height}px`;
                  }

                  if (rect.width > 0) {
                    replacement.style.width = `${rect.width}px`;
                  }

                  replacement.textContent = field.value || "";

                  field.replaceWith(replacement);
                });

              // Fix long ESR comments/remarks in PDF clone only
              clonedDoc
                .querySelectorAll<HTMLElement>(
                  '[data-key="damageComment"], [data-key="surveyorComment"], [data-key="overallRemarks"]',
                )
                .forEach((el) => {
                  el.style.overflow = "visible";
                  el.style.whiteSpace = "pre-wrap";
                  el.style.wordBreak = "break-word";
                  el.style.overflowWrap = "anywhere";
                  el.style.textOverflow = "clip";
                });

              // Keep signatures inside their container
              // clonedDoc.querySelectorAll<HTMLElement>('.sig-box img, img[alt="Signature"], #signatureImg').forEach((img) => {
              //   // img.style.position = 'static';
              //   // img.style.maxWidth = '100px';
              //   // img.style.maxHeight = '50px';
              //   img.style.objectFit = 'contain';

              //   img.style.display = 'block';
              //   img.style.margin = '0 auto';
              // });

              // Fix ONLY right-side representative signature in generated PDF.
              // Do not modify the left surveyor signature.
              // Fix ONLY right-side representative signature in generated PDF.
              // Do not modify the left surveyor signature.
              const rightSignatureBox = clonedDoc.querySelector(
                '.jir-footer-block .sig-box[data-key="representativeSignature"]',
              ) as HTMLElement | null;

              if (rightSignatureBox) {
                // Remove unwanted dotted vertical line
                rightSignatureBox.style.borderLeft = "none";
                rightSignatureBox.style.borderLeftStyle = "none";
                rightSignatureBox.style.borderLeftWidth = "0";
                // Remove unwanted dotted RIGHT vertical line
                rightSignatureBox.style.borderRight = "none";
                rightSignatureBox.style.borderRightStyle = "none";
                rightSignatureBox.style.borderRightWidth = "0";

                const img = rightSignatureBox.querySelector(
                  "img",
                ) as HTMLImageElement | null;

                if (img) {
                  // IMPORTANT:
                  // Keep the original absolute position from JirFooter.
                  // Do NOT use relative positioning here.
                  rightSignatureBox.style.position = "absolute";
                  rightSignatureBox.style.overflow = "hidden";

                  // Keep the signature completely inside its existing box.
                  img.style.position = "absolute";
                  img.style.left = "50%";
                  img.style.top = "50%";
                  img.style.width = "100%";
                  img.style.height = "100%";
                  img.style.maxWidth = "100%";
                  img.style.maxHeight = "100%";
                  img.style.objectFit = "contain";
                  img.style.objectPosition = "center center";
                  img.style.transform = "translate(-50%, -50%)";
                  img.style.margin = "0";
                }
              }
            },
          });

          // 4. Uniformly scale and center on A4 Landscape (297 x 210 mm)
          // ============================================================
          // PDF: MULTI-PAGE ESR
          // Keep original size/readability.
          // Split ONLY at complete table-row boundaries.
          // ============================================================

          const pdf = new jsPDF({
            orientation: "landscape",
            unit: "mm",
            format: "a4",
          });

          // ============================================================
          // ESR PDF PAGINATION
          // 1 PAGE WHEN REPORT CAN REASONABLY FIT
          // 2+ PAGES ONLY WHEN REALLY REQUIRED
          // NEVER CUT A TABLE ROW
          // ============================================================

          const pageRect = pageEl.getBoundingClientRect();

          const A4_W = 297;
          const A4_H = 210;

          // Canvas pixels -> CSS pixels
          const canvasScaleY = canvas.height / captureH;

          // A4 height in CSS pixels
          const a4PageCssHeight = pageRect.width * (A4_H / A4_W);

          // ------------------------------------------------------------
          // Get COMPLETE ESR table rows
          // ------------------------------------------------------------

          const pdfRows = Array.from(
            pageEl.querySelectorAll(".jir-table tbody tr"),
          ) as HTMLElement[];

          const rowBounds = pdfRows
            .map((row) => {
              const r = row.getBoundingClientRect();

              return {
                top: r.top - pageRect.top,

                bottom: r.bottom - pageRect.top,
              };
            })
            .filter((r) => r.bottom > r.top && r.top >= 0);

          // ------------------------------------------------------------
          // IMPORTANT:
          // Allow small overall scaling so 5 / 6 rows don't get
          // unnecessarily pushed to Page 2.
          //
          // 0.85 = minimum readable scale.
          // ------------------------------------------------------------

          const MIN_READABLE_SCALE = 0.85;

          // Maximum source height which can fit on A4
          // after reasonable scaling.
          const maxSourceHeight = a4PageCssHeight / MIN_READABLE_SCALE;

          // ------------------------------------------------------------
          // CASE 1:
          // COMPLETE REPORT FITS ON ONE PAGE
          // ------------------------------------------------------------

          const fullReportHeight = Math.max(
            pageRect.height,
            pageEl.scrollHeight,
            pageEl.offsetHeight,
          );

          let slices: {
            startY: number;
            endY: number;
          }[];

          // If complete report fits after reasonable scaling,
          // KEEP EVERYTHING ON PAGE 1.
          if (rowBounds.length <= 12) {
            // 13 tak = existing 1 page
            slices = [
              {
                startY: 0,
                endY: canvas.height,
              },
            ];
          } else {
            // 13+ rows
            // Page 1 = 1 to 12
            // Page 2 = 13 onwards
            const row13 = rowBounds[13] ?? rowBounds[12];

            // SAME boundary for Page 1 and Page 2
            const splitY = Math.round(row13.top * canvasScaleY) - 30;

            slices = [
              {
                // PAGE 1 = Sr. No. 1-12
                startY: 0,
                endY: splitY,
              },
              {
                // PAGE 2 = Sr. No. 13 onwards
                startY: splitY,
                endY: canvas.height,
              },
            ];
          }

          // ============================================================
          // RENDER ONLY TWO PDF PAGES
          // ============================================================

          slices.forEach(({ startY, endY }, index) => {
            const sourceHeight = endY - startY;

            if (sourceHeight <= 0) {
              return;
            }

            const pageCanvas = document.createElement("canvas");

            pageCanvas.width = canvas.width;

            pageCanvas.height = sourceHeight;

            const ctx = pageCanvas.getContext("2d");

            if (!ctx) {
              return;
            }

            ctx.fillStyle = "#ffffff";

            ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

            ctx.drawImage(
              canvas,
              0,
              startY,
              canvas.width,
              sourceHeight,
              0,
              0,
              canvas.width,
              sourceHeight,
            );

            // Page 2 only
            if (index === 1) {
              pdf.addPage("a4", "landscape");
            }

            const renderWidth = 297;

            const renderHeight = (sourceHeight / canvas.width) * renderWidth;

            const scale = Math.min(1, 210 / renderHeight);

            const finalWidth = renderWidth * scale;

            const finalHeight = renderHeight * scale;

            const x = (297 - finalWidth) / 2;

            const y =
              rowBounds.length > 12 && index === 0
                ? Math.max(0, (210 - finalHeight) / 2 - 12)
                : rowBounds.length > 12 && index === 1
                  ? Math.max(0, (210 - finalHeight) / 2 - 30)
                  : (210 - finalHeight) / 2;

            pdf.addImage(
              pageCanvas.toDataURL("image/jpeg", 0.98),
              "JPEG",
              x,
              y,
              finalWidth,
              finalHeight,
            );
          });

          // Restore zoom wrapper ONLY after PDF coordinates are calculated
          if (zoomWrapper) {
            zoomWrapper.style.transform = prevTransform;
            zoomWrapper.style.width = prevWidth;
            zoomWrapper.style.height = prevHeight;
          }

          return pdf.output("datauristring");
        } catch (err) {
          console.error("[EngineeringEsr] PDF Generation Error:", err);

          if (zoomWrapper) {
            zoomWrapper.style.transform = prevTransform;
            zoomWrapper.style.width = prevWidth;
            zoomWrapper.style.height = prevHeight;
          }
          return "";
        }
      },
    }));
    /* Save Handler to POST API */
    const handleSaveForm = async () => {
      try {
        const dateOfLoss = formData.dateOfLoss?.trim() || "";

        if (!isValidDateOfLoss(dateOfLoss)) {
          const dateOfLossField = document.querySelector(
            'input[data-key="dateOfLoss"]',
          ) as HTMLInputElement | null;

          if (dateOfLossField) {
            dateOfLossField.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });

            dateOfLossField.focus();

            dateOfLossField.style.border = "2px solid #dc2626";
            dateOfLossField.style.backgroundColor = "#fef2f2";

            setTimeout(() => {
              dateOfLossField.style.border = "";
              dateOfLossField.style.backgroundColor = "";
            }, 3000);
          }

          toast.error(
            "Invalid Date of Loss. Please enter a valid date in DD/MM/YYYY format.",
          );

          return;
        }
        setSaving(true);
        const companyGenId = localStorage.getItem("companyGenId") ?? "";

        const payload: EngineeringEsrData = {
          esrNo: formData.esrNo || esrNo,
          insurer: formData.insurer,
          insured: formData.insured,
          manufacturer: formData.manufacturer,
          asset: formData.asset,
          model: formData.model,
          sumInsured:
            Number(formData.sumInsured?.toString().replace(/[^0-9.]/g, "")) ||
            0,
          purchasePrice:
            Number(
              formData.purchasePrice?.toString().replace(/[^0-9.]/g, ""),
            ) || 0,
          policyNo: formData.policyNo,
          validity: formData.validity,
          plateNo: formData.plateNo,
          otherId: formData.otherId,

          mb: formData.mb,
          cpm: formData.cpm,
          eei: formData.eei,
          car: formData.car,
          otherPolicyType: formData.otherPolicyType,

          repaired: formData.repaired,
          totalLoss: formData.totalLoss,
          reConditioned: formData.reConditioned,
          cannibalised: formData.cannibalised,
          underWarranty: formData.underWarranty,
          amc: formData.amc,

          peril: formData.peril,
          natureOfDamage: formData.natureOfDamage,
          recoveryRight: formData.recoveryRight,

          piConducted: formData.piConducted,
          criticalMachine: formData.criticalMachine,
          installedOn: convertToISODate(formData.installedOn),
          dateOfLoss: convertToISODate(dateOfLoss),
          anySpot: formData.anySpot,
          inOperation: formData.inOperation,
          witness: formData.witness,
          intimatedOn: convertToISODate(formData.intimatedOn),
          anyDelay: formData.anyDelay,
          reinstatement: formData.reinstatement,

          damageComment: formData.damageComment,
          invoiceNo: formData.invoiceNo === "-" ? "" : formData.invoiceNo,
          invoiceDate: convertToISODate(formData.invoiceDate),
          invoiceValue:
            Number(formData.invoiceValue?.toString().replace(/[^0-9.]/g, "")) ||
            0,
          multipleInvoice: formData.multipleInvoice,

          invoiceDoc: formData.invoiceDoc,
          farDoc: formData.farDoc,
          enggReportDoc: formData.enggReportDoc,
          amcServiceDoc: formData.amcServiceDoc,
          logDoc: formData.logDoc,
          firDoc: formData.firDoc,
          oemReportDoc: formData.oemReportDoc,
          repairEstDoc: formData.repairEstDoc,
          testReportDoc: formData.testReportDoc,

          estRepairCost: formData.estRepairCost,
          temporaryRepair: formData.temporaryRepair,
          otherCharges: formData.otherCharges,
          dateOfInspection: convertToISODate(formData.dateOfInspection),
          placeOfInspection: formData.placeOfInspection,

          surveyorComment: formData.surveyorComment,
          surveyInspectionBy: formData.surveyInspectionBy,
          phone1: formData.phone1,
          representative: formData.representative,
          phone2: formData.phone2,

          surveyorSignature: formData.surveyorSignature,
          representativeSignature: formData.representativeSignature,
          representativePhoto: formData.representativePhoto,
          overallRemarks: overallRemarks,

          items: tableRows.map((r) => ({
            row: r.row,
            batchSerial: r.batchSerial || "",
            productName: r.productName || "",
            packingType: r.packingType || "To Check",
            qtyDispatch: Number(r.qtyDispatch) || 1,
            qtyReceived: Number(r.qtyReceived) || 0,
            shortQty: Number(r.short) || 0,
            natureOfLoss: r.natureOfLoss || "",
          })),

          metadata: {
            cattleIntimationGenId: cattleIntimationGenId
              ? Number(cattleIntimationGenId)
              : 0,
            referenceNo: referenceNo || esrNo || "",
            companyGenId: companyGenId || "",
          },
        };

        const response =
          await miscEngineeringService.saveEngineeringEsrDetails(payload);
        toast.success(
          response.message || "Engineering ESR records synced completely!",
        );

        // Refresh workflow status immediately after successful save
        dispatch(incrementStatusRefreshTrigger());
      } catch (err: any) {
        toast.error("Save execution fault: " + err.message);
      } finally {
        setSaving(false);
      }
    };

    return (
      <>
        <ToastStack />
        <Toolbar readOnly={readOnly} />
        <MobileDock />
        <MobileSubmit />
        <FloatingFieldCard />
        <RotateOverlay />
        <DraftBanner />

        {/* Main A4 Document Workspace */}
        <fieldset
          disabled={readOnly}
          style={{ border: "none", padding: 0, margin: 0 }}
        >
          <div className="workspace">
            <div className="zoom-wrapper" id="zoomWrapper">
              <div className="a4-page" id="a4Page" ref={rootRef}>
                <div className="corner-mark tl" />
                <div className="corner-mark tr" />
                <div className="corner-mark bl" />
                <div className="corner-mark br" />
                <div className="safe-zone" id="safeZone" />
                <div className="page-content" id="pageContent">
                  <div className="jir-mount" id="jirMount">
                    <JirHeader
                      formData={formData}
                      setFormData={setFormData}
                      readOnly={readOnly}
                    />
                    <JirTable
                      tableRows={tableRows}
                      setTableRows={setTableRows}
                      overallRemarks={overallRemarks}
                      setOverallRemarks={setOverallRemarks}
                      readOnly={readOnly}
                    />
                    <JirFooter
                      formData={formData}
                      setFormData={setFormData}
                      readOnly={readOnly}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </fieldset>

        {/* 🎯 Action Bar: Placed directly under the form workspace */}
        <div //abhi
          className="print:hidden"
          style={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: 12,

            marginTop: 18,
            marginBottom: 24,
            paddingTop: 14,

            width: "100%",
            maxWidth: "813.543pt",
            marginLeft: "auto",
            marginRight: "auto",

            backgroundColor: "#e2e8f0",
            borderTop: "1px solid #cbd5e1",

            position: "relative",
            zIndex: 10,
          }} //abhi
        >
          {/* Print / PDF Button */}
          {!readOnly && (
            <>
              <button
                type="button"
                onClick={handleExactPrint}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 18px",
                  backgroundColor: "#2563eb",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: 6,
                  fontSize: 12,
                  fontWeight: "bold",
                  cursor: "pointer",
                  boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                }}
              >
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  style={{ width: 14, height: 14 }}
                >
                  <path d="M4 6V2h8v4M3 6h10v5H3V6zM4.5 9.5h7v4h-7v-4z" />
                </svg>
                Print / PDF
              </button>
            </>
          )}
          {/* Save ESR Changes Button */}
          <button
            type="button"
            onClick={handleSaveForm}
            disabled={saving || readOnly}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 18px",
              backgroundColor: saving || readOnly ? "#94a3b8" : "#ea580c",
              color: "#ffffff",
              border: "none",
              borderRadius: 6,
              fontSize: 12,
              fontWeight: "bold",
              cursor: saving || readOnly ? "not-allowed" : "pointer",
              opacity: saving || readOnly ? 0.6 : 1,
              boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
            }}
          >
            {saving ? (
              <Loader2
                className="animate-spin"
                style={{ width: 14, height: 14, marginRight: 2 }}
              />
            ) : (
              <Save style={{ width: 14, height: 14, marginRight: 2 }} />
            )}
            {saving ? "Saving..." : "Save ESR Changes"}
          </button>
        </div>

        <ShareModal />
        <SignatureModal />
      </>
    );
  },
);

EngineeringEsr.displayName = "EngineeringEsr";
export default EngineeringEsr;
