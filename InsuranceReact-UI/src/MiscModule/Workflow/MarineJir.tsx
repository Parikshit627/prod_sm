import React, { useState, useEffect, useImperativeHandle } from "react";
import { generatePdfFromElement } from "../helperFunction/pdfGenerator";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { miscJirService, MarineJirData } from "../services/misc-jir-service";
import { miscSurveyWizardService } from "../services/misc-survey-wizard-service";

const css = `
  .jir-root {
    font-family: Arial, Helvetica, sans-serif;
    font-size: 9pt; /* 👈 Base Document Font Size */
    color: #000;
    background: #fff;
    width: 100%;
    box-sizing: border-box;
    border: 1.5px solid #2e3192;
  }

  /* ── ROW UTILITIES ── */
  .jir-root *, .jir-root *::before, .jir-root *::after { box-sizing: border-box; }
  .jir-flex { display: flex; align-items: stretch; }
  .jir-flex-center { display: flex; align-items: center; }
  .jir-col { display: flex; flex-direction: column; }

  /* ── BORDERS ── */
  .b-all  { border: 1px solid #2e3192; }
.b-r    { border-right: 1px solid #2e3192; }
.b-b    { border-bottom: 1px solid #2e3192; }
.b-l    { border-left: 1px solid #2e3192; }
.b-t    { border-top: 1px solid #2e3192; }
  .b-grey { border-color: #a6a6a6 !important; }

  /* ── INPUT RESET ── */
  .jir-input {
    border: none; outline: none; background: transparent;
    font-family: inherit; font-size: inherit; color: inherit;
    padding: 1px 3px; width: 100%; min-width: 0;
  }
  .jir-input::placeholder { color: #bbb; }
  .jir-textarea {
    border: none; outline: none; background: transparent; resize: none;
    font-family: inherit; font-size: inherit; color: inherit;
    padding: 2px 3px; width: 100%; display: block;
  }

  /* ── TOP HEADER ROW ── */
  .jir-header { background: #fff; }
  .jir-no-box {
    background: #1a1a6e; color: #fff; font-weight: bold;
    font-size: 9pt; /* 👈 Unified to 9pt */
    padding: 2px 4px; white-space: nowrap;
    display: flex; align-items: center; gap: 4px; min-width: 56px;
  }
  .jir-no-val {
    background: #e8f0fe; color: #142a6e; font-weight: bold;
    font-size: 9pt; /* 👈 Unified to 9pt */
    padding: 2px 10px; min-width: 160px;
    display: flex; align-items: center;
  }
  .jir-title-box {
    flex: 1; text-align: center; background: #fff;
    padding: 0px 8px; display: flex; flex-direction: column;
    align-items: center; justify-content: center;
  }
  .jir-title-main {
    font-size: 13pt; letter-spacing: 0.5px;
    line-height: 1.1; font-weight: 900; color: #2e3192; letter-spacing: 1px;
    font-family: 'Arial Black', Arial, sans-serif;
  }
  .jir-title-sub { font-style: italic; font-size: 7pt; margin-top: 2px;
    line-height: 1; color: #555; }

  /* ── CHECKBOX ROW ── */
  .jir-cb-row {
    padding: 3px 8px; background: #fff;
    display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
  }
  .jir-cb-item { display: flex; align-items: center; gap: 3px; font-size: 9pt; white-space: nowrap; }
  .jir-cb-item input[type=checkbox] { width: 12px; height: 12px; margin: 0; cursor: pointer; }

  /* ── FIELD LABEL ── */
  .jir-lbl { font-weight: bold; white-space: nowrap; color: #111; font-size: 9pt; }
  .jir-val { color: #093a7d; font-size: 9pt; }
  .jir-val-red { color: #c00; font-weight: bold; font-size: 9pt; }
  .jir-val-blue { color: #2e3192; font-weight: bold; font-size: 9pt; }

  /* ── INFO ROWS ── */
  .jir-info-row {
    display: flex; align-items: stretch; min-height: 24px;
  }
  .jir-info-cell {
    display: flex; align-items: center; padding: 1px 5px; gap: 3px; font-size: 9pt;
  }
  
  .jir-colon-spacer {
    width: 25px !important;
    text-align: center !important;
    font-weight: bold !important;
    color: #000 !important;
    flex-shrink: 0 !important;
  }
  /* ── DAMAGED CAN BE section ── */
  .jir-dmg-lbl {
    font-weight: bold; font-size: 9pt; padding: 2px 5px;
    color: #111; white-space: nowrap;
  }
  .jir-dmg-row {
    display: flex; align-items: center; padding: 1px 5px; gap: 4px; font-size: 9pt; /* 👈 Unified to 9pt */
  }
  .jir-x-mark {
    display: inline-block; width: 11px; height: 11px;
    border: 1px solid #c00; background: #ffeeee;
    text-align: center; line-height: 10px; font-size: 8pt; color: #c00; font-weight: bold;
    cursor: pointer; user-select: none; flex-shrink: 0;
  }
  .jir-x-mark.checked { background: #ffdddd; color: #c00; }

  /* ── PDI / Right column ── */
  .jir-right-lbl { font-weight: bold; font-size: 9pt; color: #111; text-align: right; padding: 1px 5px 1px 3px; white-space: nowrap; } /* 👈 Unified to 9pt */
  .jir-right-val { font-size: 9pt; padding: 1px 5px; color: #093a7d; white-space: nowrap; } /* 👈 Unified to 9pt */
  .jir-right-val-red { font-size: 9pt; padding: 1px 5px; color: #c00; font-weight: bold; } /* 👈 Unified to 9pt */

  /* ── BUTTON-STYLE BOXES (PDI, Actual leg, Recovery) ── */
  .jir-btn-box {
    border:1px solid #2e3192;
    box-sizing:border-box; background: #e8f0fe;
    text-align: center; font-weight: bold; font-size: 9pt;
    padding: 3px 6px; margin:3px; color: #1a1a6e;
    display: flex; align-items: center; justify-content: center; min-height: 22px;
  }
  .jir-big-val {
    text-align: center; font-weight: bold; font-size: 9pt; color: #2e3192; /* 👈 Unified to 9pt */
    padding: 2px 4px;
  }
  .jir-big-val-red { text-align: center; font-weight: bold; font-size: 9pt; color: #c00; padding: 2px 4px; } /* 👈 Unified to 9pt */

  /* ── CARRIER ROW ── */
  .jir-carrier-box {
    background: #1a1a6e; color: #fff; font-weight: bold;
    font-size: 9.5pt; padding: 3px 8px; white-space: nowrap;
    display: flex; align-items: center;
  }
  .jir-carrier-val {
    background: #e8f0fe; color: #c00; font-weight: bold; font-size: 9pt;
    padding: 3px 8px; min-width: 100px; display: flex; align-items: center;
  }

  /* ── PACKING COMMENT ── */
  .jir-packing-row {
    padding: 2px 6px; min-height: 32px; display: flex; align-items: flex-start; gap: 6px;
  }
  .jir-packing-italic { font-style: italic; color: #000; font-size: 9pt; flex: 1; } /* 👈 Unified to 9pt */

  /* ── INVOICE HEADER BAR ── */
  .jir-inv-bar {
    display: flex; align-items: center; background: #ddd;
    border-top: 0.85px solid #2e3192; border-bottom: 0.85px solid #2e3192;
    padding: 2px 4px; gap: 8px; flex-wrap: wrap;
  }
  .jir-inv-num-box {
    background: #1a1a6e; color: #fff; font-weight: bold;
    font-size: 9pt; padding: 2px 6px; border-radius: 2px; white-space: nowrap;
  }
  .jir-inv-field { display: flex; align-items: center; gap: 3px; font-size: 9pt; } /* 👈 Unified to 9pt */
  .jir-inv-lbl { font-weight: bold; color: #000; white-space: nowrap; }
  .jir-inv-val { color: #093a7d; }
  .jir-multi-inv { margin-left: auto; display: flex; align-items: center; gap: 4px; font-weight: bold; font-size: 9pt; } /* 👈 Unified to 9pt */

  /* ── TABLE ── */
  table.jir-tbl {
    width: 100%; border-collapse: collapse; table-layout: fixed;
    font-family: Arial, Helvetica, sans-serif; font-size: 9pt; background: #fff; /* 👈 Unified to 9pt */
  }
  table.jir-tbl thead th {
    background: #d5f5a0; border: 0.85px solid #2e3192; color: #14210f;
    font-weight: bold; font-size: 9pt; text-align: center; padding: 1px 2px; /* 👈 Unified to 9pt */
    line-height: 1.15; white-space: nowrap;
  }
  table.jir-tbl tbody td {
    border: 0.6px solid #a6a6a6; padding: 0;  min-height: 16pt;  height: auto; vertical-align: middle;
    background: #fff; position: relative; font-size: 9pt; /* 👈 Unified to 9pt */
  }
  table.jir-tbl tfoot td {
    border: 0.85px solid #2e3192; background: #f0f0f0;
    font-weight: bold; text-align: center; font-size: 9pt; padding: 2px 4px;
  }
  table.jir-tbl tbody tr:hover { background: #f5faff; }
  table.jir-tbl tbody tr:hover td { background: transparent; }

  .tc-input {
    width: 100%; height: 100%; border: none; outline: none; background: transparent;
    font-family: Arial, Helvetica, sans-serif; font-size: 9pt; /* 👈 Unified to 9pt */
    padding: 0px 2px; display: block; min-width: 0;
  }
  .tc-blue  { color: #093a7d; }
  .tc-green { color: #0a3d01; font-weight: bold; text-align: center; }
  .tc-red   { color: #900; font-weight: bold; text-align: center; }
  .tc-black { color: #000; text-align: center; }
  .tc-center{ text-align: center; }

  .sr-wrap { display: flex; align-items: center; justify-content: center; position: relative; height: 100%; }
  .sr-badge {
    background: #d5f5a0; border: 0.9px solid #145da0; color: #142a6e;
    font-weight: bold; font-size: 8pt; border-radius: 2px;
    padding: 0 3px; min-width: 14px; text-align: center;
  }
  .del-btn {
    position: absolute; right: 1px; top: 1px; width: 10px; height: 10px;
    background: #b91c1c; color: #fff; border: none; border-radius: 50%;
    font-size: 7.5pt; cursor: pointer; opacity: 0; display: flex;
    align-items: center; justify-content: center; padding: 0; line-height: 1;
  }
  table.jir-tbl tbody tr:hover .del-btn,
  table.jir-tbl tbody tr:focus-within .del-btn { opacity: 1; }

  .remarks-ta {
    width: 100%; height: 100%; border: none; outline: none; resize: none;
    background: transparent; font-family: Arial, Helvetica, sans-serif; font-size: 9pt; /* 👈 Unified to 9pt */
    color: #900; font-style: italic; padding: 0px 2px; display: block;
    line-height: 1.05; overflow: hidden;
  }

  .add-del-row { display: flex; gap: 5px; padding: 2px 4px; }
  .tbl-btn {
    width: 16px; height: 16px; border-radius: 50%; background: #16335c; color: #fff;
    border: none; cursor: pointer; font-size: 12px; line-height: 1;
    display: flex; align-items: center; justify-content: center; padding: 0;
  }
  .tbl-btn.ghost { background: #fff; color: #16335c; border: 1.2px solid #16335c; font-size: 10px; }

  /* ── SURVEYOR COMMENT ── */
  .jir-sc-row { padding: 3px 6px; min-height: 34px; display: flex; align-items: flex-start; gap: 6px; }

  /* ── DOCUMENTS BAR ── */
  .jir-doc-bar {
    background: #1a1a6e; color: #fff; font-weight: bold; font-size: 8pt;
    padding: 2px 6px; display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
  }
  .jir-doc-item { display: flex; align-items: center; gap: 2px; white-space: nowrap; font-size: 9pt; } /* 👈 Unified to 9pt */

  /* ── BOTTOM SECTION ── */
  .jir-bottom { display: flex; align-items: stretch; min-height: 90px; }
  .jir-logo-box {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 6px 10px; gap: 4px; min-width: 90px;
  }
  .jir-logo-inner {
    border: 2px solid #2e3192; border-radius: 4px; padding: 4px 8px;
    text-align: center; display: flex; flex-direction: column; align-items: center;
  }
  .jir-logo-survey { font-size: 10pt; font-weight: 900; color: #2e3192; letter-spacing: 1px; line-height: 1; }
  .jir-logo-master { font-size: 10pt; font-weight: 900; color: #2e3192; letter-spacing: 1px; line-height: 1; }
  .jir-logo-icon { font-size: 18pt; color: #2e3192; }
  .jir-approved-box {
    border: 2px solid #1a1a6e; border-radius: 4px; background: #1a1a6e; color: #fff;
    text-align: center; padding: 4px 10px; font-weight: bold; font-size: 11pt; margin-top: 4px;
  }
  .jir-approved-box span { display: block; font-size: 8pt; letter-spacing: 1px; }

  .jir-sign-box {
    border: 1px solid #aaa; min-height: 65px; background: #fafafa;
    display: flex; align-items: flex-end; justify-content: center;
    font-size: 9pt; color: #777; padding: 4px; text-align: center; /* 👈 Unified to 9pt */
  }

  .jir-charges-col { padding: 4px 8px; }
  .jir-charge-row { display: flex; align-items: center; gap: 4px; font-size: 9pt; margin-bottom: 2px; } /* 👈 Unified to 9pt */
  .jir-charge-lbl { font-weight: bold; text-align: right; white-space: nowrap; }
  .jir-charge-val { color: #093a7d; }
  .jir-charge-val-red { color: #c00; font-weight: bold; }

  /* ── FOOTER SIGN ROW ── */
  .jir-sign-row {
    display: flex; align-items: center; padding: 3px 8px; gap: 10px;
    border-top: 1px solid #2e3192; background: #fff;
  }
  .jir-sign-by { font-size: 9pt; font-weight: bold; white-space: nowrap; } /* 👈 Unified to 9pt */
  .jir-sign-name { font-size: 13pt; font-family: Georgia, serif; font-style: italic; color: #000; }
  .jir-sign-phone { font-size: 9pt; display: flex; align-items: center; gap: 3px; } /* 👈 Unified to 9pt */

  /* ── NOTE ── */
  .jir-note {
    border-top: 1px solid #2e3192; padding: 3px 8px;
    font-size: 7.5pt; text-align: center; color: #000;
  }

  @media print {
    .add-del-row { display: none !important; }
    .del-btn { display: none !important; }
  }
`;
const mkRow = (i) => ({
  id: Date.now() + i,
  sr: i,
  batchNo: "",
  productName: "",
  packingType: "",
  qtyDispatch: "",
  qtyReceived: "",
  qtyShort: "",
  qtyDamaged: "",
  natureOfLoss: "",
  lossPct: "",
  lossRemarks: "",
});

const CHECKBOX_OPTS = [
  "Repaired",
  "Re-Processed",
  "Re-Conditioned",
  "Cannibalised",
  "Containerized",
  "FCL",
];

export interface MarineJirRef {
  generatePdfBase64: () => Promise<string>;
}

interface MarineJirProps {
  cattleIntimationGenId: number;
  referenceNo: string;
  readOnly?: boolean;
}

const MarineJir = React.forwardRef<MarineJirRef, MarineJirProps>(({
  cattleIntimationGenId,
  referenceNo,
  readOnly = false,
}, ref) => {
  const rootRef = React.useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => ({
    generatePdfBase64: async () => {
      console.log('[MarineJir] === PDF GENERATION START (Safe Clone & Replace) ===');
      const container = rootRef.current;
      if (!container) {
        throw new Error("Joint Inspection Report container not found");
      }

      // Create landscape A4 wrapper with 10mm margins for the content
      const wrapper = document.createElement("div");
      wrapper.style.position = "fixed";
      wrapper.style.top = "-10000px";
      wrapper.style.left = "-10000px";
      wrapper.style.width = "297mm";
      wrapper.style.height = "210mm";
      wrapper.style.backgroundColor = "#ffffff";
      wrapper.style.display = "flex";
      wrapper.style.justifyContent = "center";
      wrapper.style.alignItems = "flex-start";
      wrapper.style.boxSizing = "border-box";
      wrapper.style.overflow = "hidden";
      wrapper.style.paddingTop = "10mm";
      wrapper.style.paddingBottom = "10mm";

      // Clone container off-screen to avoid mutating the active React-managed DOM
      const clone = container.cloneNode(true) as HTMLElement;
      clone.style.position = "static";
      clone.style.width = "277mm"; // Content width (297mm - 20mm margins)
      clone.style.height = "100%";
      clone.style.backgroundColor = "transparent";

      wrapper.appendChild(clone);
      document.body.appendChild(wrapper);

      try {
        const clonedInputs = Array.from(
          clone.querySelectorAll("input, select, textarea"),
        );
        const liveInputs = Array.from(
          container.querySelectorAll("input, select, textarea"),
        );

        clonedInputs.forEach((input, index) => {
          const element = input as
            | HTMLInputElement
            | HTMLSelectElement
            | HTMLTextAreaElement;
          const liveEl = liveInputs[index] as
            | HTMLInputElement
            | HTMLSelectElement
            | HTMLTextAreaElement
            | undefined;
          const value = liveEl ? liveEl.value : element.value || "";
          const parent = element.parentNode;
          const nextSibling = element.nextSibling;
          if (!parent) return;

          const span = document.createElement("span");
          if (element.tagName.toLowerCase() === "textarea") {
            span.style.whiteSpace = "pre-wrap";
            span.style.wordBreak = "break-word";
          }
          span.textContent = value;

          // Fetch computed styles from original element in the live DOM
          const computedStyle = liveEl
            ? window.getComputedStyle(liveEl)
            : window.getComputedStyle(element);
          span.style.fontFamily = computedStyle.fontFamily;
          span.style.fontSize = computedStyle.fontSize;
          span.style.fontWeight = computedStyle.fontWeight;
          span.style.color = computedStyle.color;
          span.style.padding = computedStyle.padding;
          span.style.display = "inline-block";
          span.style.verticalAlign = "middle";
          span.style.lineHeight = "1.2";
          span.style.minHeight = computedStyle.height;
          span.className = element.className;

          parent.removeChild(element);
          parent.insertBefore(span, nextSibling);
        });

        // Hide add/del row buttons and row delete actions
        const buttonsToHide = Array.from(
          clone.querySelectorAll(".add-del-row, .del-btn"),
        );
        buttonsToHide.forEach((btn) => {
          (btn as HTMLElement).style.display = "none";
        });

        const result = await generatePdfFromElement({
          element: wrapper,
          scale: 2,
          quality: 0.95,
          margins: { top: 0, right: 0, bottom: 0, left: 0 },
          orientation: 'landscape',
          format: 'a4',
          enableLogging: true,
          logPrefix: '[MarineJir]',
          fitToWidth: true
        });
        console.log('[MarineJir] PDF generation completed using cloned helper');
        return result.base64;
      } finally {
        document.body.removeChild(wrapper);
      }
    }
  }));

  // Inject CSS
  useEffect(() => {
    const id = "jir-styles";
    if (!document.getElementById(id)) {
      const s = document.createElement("style");
      s.id = id;
      s.textContent = css;
      document.head.appendChild(s);
    }
  }, []);
  // Add this block below your styles injection hook:
  useEffect(() => {
    if (referenceNo) {
      setJirNo(referenceNo);
    }
  }, [referenceNo]);

  useEffect(() => {
    const fetchExistingJir = async () => {
      try {
        if (!cattleIntimationGenId) return;

        setLoading(true);

        // Fetch both APIs together safely
        const [jirRes, incidentRes] = await Promise.all([
          miscJirService.getMarineJirDetails(cattleIntimationGenId),
          miscSurveyWizardService.getMarineIncidentDetails(
            cattleIntimationGenId,
          ),
        ]);

        const d =
          jirRes.httpStatus === "OK" && jirRes.data
            ? jirRes.data
            : ({} as MarineJirData);
        const incident =
          incidentRes.httpStatus === "OK" && incidentRes.data
            ? incidentRes.data
            : {};

        // ── ROCK SOLID DATE DISPLAY CONVERTER HELPER ──
        const convertToDisplayDate = (dateStr: string): string => {
          if (!dateStr || !dateStr.includes("-")) return dateStr;
          const parts = dateStr.split("-");
          if (parts.length === 3) {
            return `${parts[2]}/${parts[1]}/${parts[0]}`;
          }
          return dateStr;
        };

        // -----------------------------
        // MASTER DETAILS HYDRATION
        // -----------------------------
        setJirNo(d.jirNo || referenceNo);

        setTransport({
          road: d.road || incident.transportMode === "Road",
          sea: d.sea || incident.transportMode === "Sea",
          air: d.air || incident.transportMode === "Air",
          rail: d.rail || incident.transportMode === "Rail",
          multimodal: d.multimodal || incident.transportMode === "Multimodal",
        });

        setConsignor(d.consignor || incident.consignor || "");
        setConsignee(d.consignee || incident.consignee || "");
        setLogistics(d.logistics || incident.transportedBy || "");
        setVoyageFrom(d.voyageFrom || incident.origin || "");
        setVoyageTo(d.voyageTo || incident.destination || "");
        setBolNo(d.bolCnGrNo || incident.bolNo || "");

        // Convert dates safely to prevent empty/blank states
        setBolDate(
          convertToDisplayDate(d.bolDate || incident.seaShipmentDate || ""),
        );
        setEwayFrom(
          convertToDisplayDate(
            d.ewayBillValidFrom ||
            incident.ewayBills?.[0]?.validity?.split(" TO ")[0] ||
            "",
          ),
        );
        setEwayTo(
          convertToDisplayDate(
            d.ewayBillValidTo ||
            incident.ewayBills?.[0]?.validity?.split(" TO ")[1] ||
            "",
          ),
        );
        setDispatchedOn(
          convertToDisplayDate(
            d.dispatchedDate || incident.dispatchDate || "",
          ),
        );
        setDateOfLoss(
          convertToDisplayDate(d.dateOfLoss || incident.dateOfLoss || ""),
        );
        setArrivedAt(
          convertToDisplayDate(
            d.arrivedAtPlace || incident.arrivedAtPlace || "",
          ),
        );
        setIntimatedOn(
          convertToDisplayDate(d.intimatedOn || incident.intimatedOn || ""),
        );

        setEwayBill(
          d.ewayBillNo || incident.ewayBills?.[0]?.ewayBillNo || "",
        );

        setCarrierNo(d.carrierNo || incident.vehicleNumber || "");
        setTransShip(
          d.transShipCarrierNo || incident.secondaryVehicleNumber || "",
        );
        setPackingComment(d.packingComment || "");

        setPdiNo(d.pdiConducted || "No");
        setPdiBox(d.pdiConductedRemark || "");
        setActualLeg(d.actualLegOfLoss || "");
        setRecoveryRight(d.recoveryRight || "");
        setOdcCargo(
          d.odcCargo === "true" || d.odcCargo === true ? "Yes" : "No",
        );

        setInvoiceNo(d.invoiceNo || incident.invoices?.[0]?.invoiceNo || "");
        setInvoiceDate(
          convertToDisplayDate(
            d.invoiceDate || incident.invoices?.[0]?.date || "",
          ),
        );
        setInvoiceValue(
          d.invoiceValue || incident.invoices?.[0]?.amount || "",
        );
        setMultipleInvoice(
          d.multipleInvoice ?? (incident.invoices?.length || 0) > 1,
        );

        setSurveyorComment(d.surveyorComment || "");

        setFwdCharges(d.forwardChargesICC12 || d.forwardChargesIcc12 || "");
        setMinLossICC15(d.minimizingLossICC15 || d.minimizingLossIcc15 || "");
        setMinLossITC9(d.minimizingLossITC9 || d.minimizingLossItc9 || "");

        setJirApproved(d.jirApproved || true);
        setJirDate(convertToDisplayDate(d.jirDate || ""));
        setJirPlace(d.jirPlace || incident.placeOfFinalSurvey || "");

        setSurveyorName(d.surveyorName || "");
        setSurveyorPhone(d.surveyorPhone || "");
        setRepName(
          d.representativeName || incident.claimantRepresentative || "",
        );
        setRepPhone(d.representativePhone || incident.claimantContact || "");

        setSurveyorSig(d.surveyorSignature || "");
        setRepresentativeSig(d.representativeSignature || "");
        setRepPhoto(d.representativePhoto || ""); // 📷 Photo is mapped perfectly here

        setAnySpot(d.anySpot || incident.anySpot || "No");
        setAnyDelay(d.anyDelay || incident.anyDelay || "No");

        setDelivered(
          d.delivered != null
            ? d.delivered === true || d.delivered === "true"
              ? "Yes"
              : "No"
            : incident.delivered || "",
        );

        setSegregation(
          d.segregationDone != null
            ? d.segregationDone === true || d.segregationDone === "true"
              ? "Yes"
              : "No"
            : incident.segregationDone || "",
        );

        // -----------------------------
        // DOCUMENTS CHECKBOX STATUSES
        // -----------------------------
        setDocs({
          invoice: d.invoiceAvailable || false,
          packingList: d.packingListAvailable || false,
          lrCnGr: d.lrCnGrAvailable || false,
          vehicleDoc: d.vehicleDocumentAvailable || false,
          dl: d.drivingLicenseAvailable || false,
          fir: d.firAvailable || false,
          bl: d.billOfLadingAvailable || false,
          landingRemark: d.landingRemarkAvailable || false,
          testReport: d.testReportAvailable || false,
        });

        // -----------------------------
        // DAMAGED STATE CHECKBOX MAPPINGS
        // -----------------------------
        setDamaged({
          repaired: d.repaired || false,
          reProcessed: d.reprocessed || d.reProcessed || false,
          reConditioned: d.reconditioned || d.reConditioned || false,
          cannibalised: d.cannibalised || false,
          containerized: d.containerized || false,
          fcl: d.fcl || false,
        });

        // -----------------------------
        // INVOICE TABLE GRID HYDRATION
        // -----------------------------
        if (d.invoices && d.invoices.length > 0) {
          setRows(
            d.invoices.map((item: any) => ({
              id: item.id || Date.now() + Math.random(),
              sr: item.serialNo,
              batchNo: item.batchSerialNo || "",
              productName: item.productName || "",
              packingType: item.packingType || "",
              qtyDispatch: item.qtyDispatch || 0,
              qtyReceived: item.qtyReceived || 0,
              qtyShort: item.qtyShort || 0,
              qtyDamaged: item.qtyDamaged || 0,
              natureOfLoss: item.natureOfLoss || "",
              lossRemarks: item.lossPercentageRemark || "",
            })),
          );
          setNextSr(d.invoices.length + 1);
        } else if (incident.invoices && incident.invoices.length > 0) {
          setRows(
            incident.invoices.map((item: any, index: number) => ({
              id: Date.now() + index,
              sr: index + 1,
              batchNo: "",
              productName: item.productName || "",
              packingType: item.packingType || "",
              qtyDispatch: item.qtyDispatch || 0,
              qtyReceived: item.qtyReceived || 0,
              qtyShort: item.qtyShort || 0,
              qtyDamaged: item.qtyDamaged || 0,
              natureOfLoss: item.natureOfLoss || "",
              lossRemarks: "",
            })),
          );
          setNextSr(incident.invoices.length + 1);
        }
      } catch (err) {
        console.error("Hydration execution error log context:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchExistingJir();
  }, [cattleIntimationGenId]);
  // ── FORM STATE ──
  const [jirNo, setJirNo] = useState(referenceNo);
  const [transport, setTransport] = useState({
    road: true,
    sea: false,
    air: false,
    rail: false,
    multimodal: false,
  });
  const [consignor, setConsignor] = useState("");
  const [consignee, setConsignee] = useState("");
  const [carrierNo, setCarrierNo] = useState("");
  const [invoiceNo, setInvoiceNo] = useState("");
  const [logistics, setLogistics] = useState("");
  const [voyageFrom, setVoyageFrom] = useState("");
  const [voyageTo, setVoyageTo] = useState("");
  const [bolNo, setBolNo] = useState("");
  const [bolDate, setBolDate] = useState("");
  const [ewayBill, setEwayBill] = useState("");
  const [ewayFrom, setEwayFrom] = useState("");
  const [ewayTo, setEwayTo] = useState("");
  const [transShip, setTransShip] = useState("");
  const [damaged, setDamaged] = useState({
    repaired: false,
    reProcessed: false,
    reConditioned: false,
    cannibalised: false,
    containerized: false,
    fcl: false,
  });
  const [pdiBox, setPdiBox] = useState("");
  const [actualLeg, setActualLeg] = useState("");
  const [recoveryRight, setRecoveryRight] = useState("");
  const [pdiNo, setPdiNo] = useState("No");
  const [odcCargo, setOdcCargo] = useState("No");
  const [dispatchedOn, setDispatchedOn] = useState("");
  const [dateOfLoss, setDateOfLoss] = useState("");
  const [anySpot, setAnySpot] = useState("");
  const [delivered, setDelivered] = useState("");
  const [arrivedAt, setArrivedAt] = useState("");
  const [intimatedOn, setIntimatedOn] = useState("");
  const [anyDelay, setAnyDelay] = useState("");
  const [segregation, setSegregation] = useState("");
  const [packingComment, setPackingComment] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [invoiceValue, setInvoiceValue] = useState("");
  const [multipleInvoice, setMultipleInvoice] = useState(true);
  const [surveyorComment, setSurveyorComment] = useState("");
  const [repPhoto, setRepPhoto] = useState<string>("");
  const [docs, setDocs] = useState({
    invoice: true,
    packingList: true,
    lrCnGr: true,
    vehicleDoc: true,
    dl: true,
    fir: true,
    bl: true,
    landingRemark: true,
    testReport: true,
  });
  const [fwdCharges, setFwdCharges] = useState("");
  const [minLossICC15, setMinLossICC15] = useState("");
  const [minLossITC9, setMinLossITC9] = useState("");
  const [jirApproved, setJirApproved] = useState(true);
  const [jirDate, setJirDate] = useState("");
  const [jirPlace, setJirPlace] = useState("");
  const [surveyorName, setSurveyorName] = useState("");
  const [surveyorPhone, setSurveyorPhone] = useState("");
  const [repName, setRepName] = useState("");
  const [repPhone, setRepPhone] = useState("");
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  // ── SIGNATURE PAD STATE TRACKERS ──
  const [activeSignatureTarget, setActiveSignatureTarget] = useState<
    "surveyor" | "representative" | null
  >(null);
  const [isSigModalOpen, setIsSigModalOpen] = useState<boolean>(false);
  const [surveyorSig, setSurveyorSig] = useState<string>("");
  const [representativeSig, setRepresentativeSig] = useState<string>("");
  const [canvasWidth] = useState(550);
  const [canvasHeight] = useState(200);
  //   NEW CLEAN IMAGE UPLOAD SIGNATURE WORKFLOW
  const [tempSignPreview, setTempSignPreview] = useState<string | null>(null);

  const openSignatureModal = (target: "surveyor" | "representative") => {
    setActiveSignatureTarget(target);
    setTempSignPreview(
      target === "surveyor" ? surveyorSig : representativeSig,
    );
    setIsSigModalOpen(true);
  };

  const handleModalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setTempSignPreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleApplySignature = () => {
    if (!activeSignatureTarget) return;
    if (activeSignatureTarget === "surveyor") {
      setSurveyorSig(tempSignPreview || "");
    } else {
      setRepresentativeSig(tempSignPreview || "");
    }
    setIsSigModalOpen(false);
    setActiveSignatureTarget(null);
    setTempSignPreview(null);
    toast.success("Signature affixed completely!");
  };

  // ── TABLE ROWS ──
  const [rows, setRows] = useState([mkRow(1)]);
  const [nextSr, setNextSr] = useState(2);

  const updateRow = (id, field, val) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const u = { ...r, [field]: val };
        if (field === "qtyDispatch" || field === "qtyReceived") {
          const d =
            Number(field === "qtyDispatch" ? val : u.qtyDispatch) || 0;
          const rv =
            Number(field === "qtyReceived" ? val : u.qtyReceived) || 0;
          u.qtyShort = d > rv ? String(d - rv) : "0";
        }
        return u;
      }),
    );
  };

  const addRow = () => {
    setRows((p) => [
      ...p,
      {
        id: Date.now(),
        sr: p.length + 1, // Fallback
        batchNo: "",
        productName: "",
        packingType: "",
        qtyDispatch: "",
        qtyReceived: "",
        qtyShort: "",
        qtyDamaged: "",
        natureOfLoss: "",
        lossPct: "",
        lossRemarks: "",
      },
    ]);
  };

  const delRow = (id) => {
    if (rows.length > 1) setRows((p) => p.filter((r) => r.id !== id));
  };

  const totals = rows.reduce(
    (a, r) => ({
      dispatch: a.dispatch + (Number(r.qtyDispatch) || 0),
      received: a.received + (Number(r.qtyReceived) || 0),
      short: a.short + (Number(r.qtyShort) || 0),
      damaged: a.damaged + (Number(r.qtyDamaged) || 0),
    }),
    { dispatch: 0, received: 0, short: 0, damaged: 0 },
  );

  const XBox = ({ checked, onChange }) => (
    <span
      className={`jir-x-mark${checked ? " checked" : ""}`}
      onClick={() => onChange(!checked)}
    >
      {checked ? "✗" : ""}
    </span>
  );

  const CbDoc = ({ label, checked, onChange }) => (
    <div className="jir-doc-item">
      <span>{label}</span>
      <XBox checked={checked} onChange={onChange} />
    </div>
  );

  const F = ({ value, onChange, style, className }) => (
    <input
      className={`jir-input${className ? " " + className : ""}`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={style}
    />
  );
  const companyGenId = localStorage.getItem("companyGenId") ?? "";
  const userName = localStorage.getItem("userName") ?? "";
  // ── 2. SAVE HANDLER TO SEND DATA TO DATABASE (POST API) ──
  const handleSaveForm = async () => {
    try {
      setSaving(true);

      const convertToISODate = (dateStr: string): string => {
        if (!dateStr || !dateStr.includes("/")) return dateStr;
        const parts = dateStr.split("/");
        if (parts.length === 3) {
          return `${parts[2]}-${parts[1]}-${parts[0]}`;
        }
        return dateStr;
      };

      const filteredRows = (Array.isArray(rows) ? rows : []).filter((r) => {
        const hasProduct = r.productName && r.productName.trim() !== "";
        const hasDispatch = Number(r.qtyDispatch) > 0;
        const hasReceived = Number(r.qtyReceived) > 0;
        const hasDamaged = Number(r.qtyDamaged) > 0;
        return hasProduct || hasDispatch || hasReceived || hasDamaged;
      });

      const payload: MarineJirData = {
        road: transport.road,
        sea: transport.sea,
        air: transport.air,
        rail: transport.rail,
        multimodal: transport.multimodal,
        jirNo,
        consignor,
        consignee,
        logistics,
        voyageFrom,
        voyageTo,
        bolCnGrNo: bolNo,
        bolDate: convertToISODate(bolDate),
        ewayBillNo: ewayBill,
        ewayBillValidFrom: convertToISODate(ewayFrom),
        ewayBillValidTo: convertToISODate(ewayTo),
        carrierNo,
        isTransShipment: transShip ? true : false,
        transShipCarrierNo: transShip,
        repaired: damaged.repaired,
        reProcessed: damaged.reProcessed,
        reConditioned: damaged.reConditioned,
        cannibalised: damaged.cannibalised,
        containerized: damaged.containerized,
        fcl: damaged.fcl,
        pdiConducted: pdiNo,
        pdiConductedRemark: pdiBox,
        actualLegOfLoss: actualLeg,
        recoveryRight,
        odcCargo: odcCargo === "Yes",
        dispatchedDate: convertToISODate(dispatchedOn),
        dateOfLoss: convertToISODate(dateOfLoss),
        anySpot,
        delivered: delivered === "Yes",
        arrivedAtPlace: convertToISODate(arrivedAt),
        intimatedOn: convertToISODate(intimatedOn),
        anyDelay,
        segregationDone: segregation === "Yes",
        packingComment,
        invoiceNo,
        invoiceDate: convertToISODate(invoiceDate),
        invoiceValue:
          Number(invoiceValue?.toString().replace(/[^0-9.]/g, "")) || 0,
        multipleInvoice,
        totalQtyDispatch: totals.dispatch,
        totalQtyReceived: totals.received,
        totalQtyShort: totals.short,
        totalQtyDamaged: totals.damaged,
        overallLossPercentage: "",
        overallLossRemarks: "",
        surveyorComment,
        invoiceAvailable: docs.invoice,
        packingListAvailable: docs.packingList,
        lrCnGrAvailable: docs.lrCnGr,
        vehicleDocumentAvailable: docs.vehicleDoc,
        drivingLicenseAvailable: docs.dl,
        firAvailable: docs.fir,
        billOfLadingAvailable: docs.bl,
        landingRemarkAvailable: docs.landingRemark,
        testReportAvailable: docs.testReport,
        forwardChargesICC12: fwdCharges,
        minimizingLossICC15: minLossICC15,
        minimizingLossITC9: minLossITC9,
        jirApproved,
        jirDate: convertToISODate(jirDate),
        jirPlace,
        surveyorName,
        surveyorPhone,
        representativeName: repName,
        representativePhone: repPhone,
        surveyorSignature: surveyorSig,
        representativePhoto: repPhoto,
        representativeSignature: representativeSig,
        invoices: filteredRows.map((r, index) => ({
          serialNo: index + 1,
          batchSerialNo: r.batchNo || "",
          productName: r.productName || "",
          packingType: r.packingType || "",
          qtyDispatch: Number(r.qtyDispatch) || 0,
          qtyReceived: Number(r.qtyReceived) || 0,
          qtyShort: Number(r.qtyShort) || 0,
          qtyDamaged: Number(r.qtyDamaged) || 0,
          natureOfLoss: r.natureOfLoss || "",
          lossPercentageRemark: r.lossRemarks || "",
        })),
        metadata: {
          cattleIntimationGenId: cattleIntimationGenId
            ? Number(cattleIntimationGenId)
            : 0,
          referenceNo: referenceNo || "",
          companyGenId: companyGenId || "",
        },
      };

      const response = await miscJirService.saveMarineJirDetails(payload);
      toast.success(response.message || "JIR records synced completely!");

      if (response.data) {
        // Remaps lowercase backend fields back to React state on save success
        setDamaged({
          repaired: response.data.repaired || false,
          reProcessed:
            response.data.reprocessed || response.data.reProcessed || false,
          reConditioned:
            response.data.reconditioned ||
            response.data.reConditioned ||
            false,
          cannibalised: response.data.cannibalised || false,
          containerized: response.data.containerized || false,
          fcl: response.data.fcl || false,
        });

        // Remaps date fields back to display format on save success
        const convertToDisplayDate = (dateStr: string): string => {
          if (!dateStr || !dateStr.includes("-")) return dateStr;
          const parts = dateStr.split("-");
          if (parts.length === 3)
            return `${parts[2]}/${parts[1]}/${parts[0]}`;
          return dateStr;
        };

        if (response.data.arrivedAtPlace) {
          setArrivedAt(convertToDisplayDate(response.data.arrivedAtPlace));
        }
        if (response.data.intimatedOn) {
          setIntimatedOn(convertToDisplayDate(response.data.intimatedOn));
        }

        if (Array.isArray(response.data.invoices)) {
          setRows(
            response.data.invoices.map((item: any) => ({
              id: item.id || Date.now() + Math.random(),
              sr: item.serialNo,
              batchNo: item.batchSerialNo || "",
              productName: item.productName || "",
              packingType: item.packingType || "",
              qtyDispatch: item.qtyDispatch || 0,
              qtyReceived: item.qtyReceived || 0,
              qtyShort: item.qtyShort || 0,
              qtyDamaged: item.qtyDamaged || 0,
              natureOfLoss: item.natureOfLoss || "",
              lossRemarks: item.lossPercentageRemark || "",
            })),
          );
          setNextSr(response.data.invoices.length + 1);
        }
      }
    } catch (err: any) {
      toast.error("Save execution fault: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
    <fieldset disabled={readOnly} style={{ border: "none", padding: 0, margin: 0 }}>
      <div ref={rootRef} className="jir-root">
        {/* ═══════════════════════════════════════════
          ROW 1 — JIR # + Title + Right panel header
      ═══════════════════════════════════════════ */}
        <div className="jir-flex b-b">
          {/* Left: JIR# */}
          <div className="jir-flex b-r" style={{ flexShrink: 0 }}>
            <div className="jir-no-box">JIR #</div>
            <div className="jir-no-val">
              <input
                className="jir-input"
                value={jirNo}
                onChange={(e) => setJirNo(e.target.value)}
                style={{
                  color: "#093a7d",
                  fontWeight: "bold",
                  fontSize: "9.5pt",
                  minWidth: 160,
                }}
              />
            </div>
          </div>

          {/* Center: Title */}
          <div className="jir-title-box b-r">
            <div className="jir-title-main">JOINT INSPECTION REPORT</div>
            <div className="jir-title-sub">
              Indemnifying without Prejudice
            </div>
          </div>

          {/* Right panel — PDI box + right column header */}
          <div className="jir-flex" style={{ flexShrink: 0 }}>
            {/* PDI conducted button */}
            <div className="jir-col b-r" style={{ width: 130, flex: "0 0 130px" }}>
              <div className="jir-btn-box b-b" >
                PDI Conducted ?
              </div>
              <div
                className="jir-big-val"
                style={{
                  padding: "2px 4px",
                  minHeight: 28,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              />
              <input
                className="jir-input"
                value={pdiBox}
                onChange={(e) => setPdiBox(e.target.value)}
                style={{
                  textAlign: "center",
                  fontWeight: "bold",
                  fontSize: "10pt",
                  color: "#2e3192",
                }}
              />
            </div>

            {/* Right label column */}
            <div className="jir-col" style={{ width: 290, flex: "0 0 290px" }}>
              {/* Dropdown 1: PDI Conducted */}
              <div className="jir-flex-center b-b" style={{ minHeight: 24 }}>
                <span className="jir-right-lbl" style={{ minWidth: 115 }}>
                  PDI Conducted ?:
                </span>
                <span className="jir-right-val" style={{ flex: 1 }}>
                  <select
                    className="jir-input"
                    value={pdiNo}
                    onChange={(e) => setPdiNo(e.target.value)}
                    style={{ color: "#093a7d", cursor: "pointer" }}
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </span>
              </div>

              {/* Dropdown 2: ODC Cargo */}
              <div className="jir-flex-center b-b" style={{ minHeight: 24 }}>
                <span className="jir-right-lbl" style={{ minWidth: 115 }}>
                  ODC cargo ?:
                </span>
                <span className="jir-right-val" style={{ flex: 1 }}>
                  <select
                    className="jir-input"
                    value={odcCargo}
                    onChange={(e) => setOdcCargo(e.target.value)}
                    style={{ color: "#093a7d", cursor: "pointer" }}
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </span>
              </div>

              {/* Field: Dispatched On */}
              <div className="jir-flex-center b-b" style={{ minHeight: 24 }}>
                <span className="jir-right-lbl" style={{ minWidth: 115 }}>
                  Dispatched on ?:
                </span>
                <span className="jir-right-val" style={{ flex: 1 }}>
                  <input
                    className="jir-input"
                    placeholder="DD/MM/YYYY"
                    value={dispatchedOn}
                    onChange={(e) => setDispatchedOn(e.target.value)}
                    style={{ color: "#093a7d" }}
                  />
                </span>
              </div>

              {/* Field: Date of Loss */}
              <div className="jir-flex-center b-b" style={{ minHeight: 24 }}>
                <span className="jir-right-lbl" style={{ minWidth: 115 }}>
                  Date of Loss ?:
                </span>
                <span className="jir-right-val" style={{ flex: 1 }}>
                  <input
                    className="jir-input"
                    placeholder="DD/MM/YYYY"
                    value={dateOfLoss}
                    onChange={(e) => setDateOfLoss(e.target.value)}
                    style={{ color: "#c00", fontWeight: "bold" }}
                  />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════
          ROW 2 — Transport mode checkboxes + right column
      ═══════════════════════════════════════════ */}
        <div className="jir-flex b-b">
          <div style={{ flex: 1 }}>
            <div className="jir-cb-row b-b">
              <label className="jir-cb-item">
                <input
                  type="checkbox"
                  checked={transport.road}
                  onChange={(e) =>
                    setTransport((p) => ({ ...p, road: e.target.checked }))
                  }
                />
                Road
              </label>
              <label className="jir-cb-item">
                <input
                  type="checkbox"
                  checked={transport.sea}
                  onChange={(e) =>
                    setTransport((p) => ({ ...p, sea: e.target.checked }))
                  }
                />
                Sea
              </label>
              <label className="jir-cb-item">
                <input
                  type="checkbox"
                  checked={transport.air}
                  onChange={(e) =>
                    setTransport((p) => ({ ...p, air: e.target.checked }))
                  }
                />
                Air
              </label>
              <label className="jir-cb-item">
                <input
                  type="checkbox"
                  checked={transport.rail}
                  onChange={(e) =>
                    setTransport((p) => ({ ...p, rail: e.target.checked }))
                  }
                />
                Rail
              </label>
              <label className="jir-cb-item">
                <input
                  type="checkbox"
                  checked={transport.multimodal}
                  onChange={(e) =>
                    setTransport((p) => ({
                      ...p,
                      multimodal: e.target.checked,
                    }))
                  }
                />
                Multimodal
              </label>
            </div>

            {/* 1. Consignor Input Row */}
            <div className="jir-info-row b-b">
              <div className="jir-info-cell" style={{ minWidth: 100 }}>
                <span className="jir-lbl">Consignor</span>
              </div>
              <div
                className="jir-colon-spacer flex items-center justify-center font-bold text-center select-none"
                style={{ width: 25 }}
              >
                :
              </div>
              <div className="jir-info-cell" style={{ flex: 1 }}>
                <input
                  className="jir-input jir-val jir-val-blue"
                  value={consignor}
                  onChange={(e) => setConsignor(e.target.value)}
                />
              </div>
            </div>

            {/* 2. Consignee Input Row */}
            <div className="jir-info-row b-b">
              <div className="jir-info-cell" style={{ minWidth: 100 }}>
                <span className="jir-lbl">Consignee</span>
              </div>
              <div
                className="jir-colon-spacer flex items-center justify-center font-bold text-center select-none"
                style={{ width: 25 }}
              >
                :
              </div>
              <div className="jir-info-cell" style={{ flex: 1 }}>
                <input
                  className="jir-input jir-val jir-val-blue"
                  value={consignee}
                  onChange={(e) => setConsignee(e.target.value)}
                />
              </div>
            </div>

            {/* 3. Logistics Input Row */}
            <div className="jir-info-row b-b">
              <div className="jir-info-cell" style={{ minWidth: 100 }}>
                <span className="jir-lbl">Logistics</span>
              </div>
              <div
                className="jir-colon-spacer flex items-center justify-center font-bold text-center select-none"
                style={{ width: 25 }}
              >
                :
              </div>
              <div className="jir-info-cell" style={{ flex: 1 }}>
                <input
                  className="jir-input jir-val jir-val-blue"
                  value={logistics}
                  onChange={(e) => setLogistics(e.target.value)}
                />
              </div>
            </div>

            {/* 4. Voyage Row */}
            <div className="jir-info-row b-b">
              <div className="jir-info-cell" style={{ minWidth: 100 }}>
                <span className="jir-lbl">Voyage</span>
              </div>
              <div
                className="jir-colon-spacer flex items-center justify-center font-bold text-center select-none"
                style={{ width: 25 }}
              >
                :
              </div>
              <div
                className="jir-info-cell flex items-center"
                style={{ flex: 1 }}
              >
                <input
                  className="jir-input jir-val jir-val-blue"
                  value={voyageFrom}
                  onChange={(e) => setVoyageFrom(e.target.value)}
                  style={{ maxWidth: 120 }}
                />

                {/* 🎯 Fixed alignment container for the second column */}
                <div
                  className="flex items-center select-none"
                  style={{ minWidth: 120 }}
                >
                  <span className="jir-lbl flex-grow text-right pr-2">
                    To
                  </span>
                  <span
                    className="font-bold text-center"
                    style={{ width: 25 }}
                  >
                    :
                  </span>
                </div>

                <input
                  className="jir-input jir-val jir-val-blue"
                  value={voyageTo}
                  onChange={(e) => setVoyageTo(e.target.value)}
                />
              </div>
            </div>

            {/* 5. BoL Row */}
            <div className="jir-info-row b-b">
              <div className="jir-info-cell" style={{ minWidth: 100 }}>
                <span className="jir-lbl">BoL/CN/GR</span>
              </div>
              <div
                className="jir-colon-spacer flex items-center justify-center font-bold text-center select-none"
                style={{ width: 25 }}
              >
                :
              </div>
              <div
                className="jir-info-cell flex items-center"
                style={{ flex: 1 }}
              >
                <input
                  className="jir-input jir-val jir-val-blue"
                  value={bolNo}
                  onChange={(e) => setBolNo(e.target.value)}
                  style={{ maxWidth: 120 }}
                />

                {/* 🎯 Fixed alignment container for the second column */}
                <div
                  className="flex items-center select-none"
                  style={{ minWidth: 120 }}
                >
                  <span className="jir-lbl flex-grow text-right pr-2">
                    Dated
                  </span>
                  <span
                    className="font-bold text-center"
                    style={{ width: 25 }}
                  >
                    :
                  </span>
                </div>

                <input
                  className="jir-input jir-val"
                  placeholder="DD/MM/YYYY"
                  value={bolDate}
                  onChange={(e) => setBolDate(e.target.value)}
                  style={{ maxWidth: 100, color: "#000" }}
                />
              </div>
            </div>

            {/* 6. E-Way Bill Row */}
            <div className="jir-info-row">
              <div className="jir-info-cell" style={{ minWidth: 100 }}>
                <span className="jir-lbl">E-Way Bill</span>
              </div>
              <div
                className="jir-colon-spacer flex items-center justify-center font-bold text-center select-none"
                style={{ width: 25 }}
              >
                :
              </div>
              <div
                className="jir-info-cell flex items-center"
                style={{ flex: 1 }}
              >
                <input
                  className="jir-input jir-val jir-val-blue"
                  value={ewayBill}
                  onChange={(e) => setEwayBill(e.target.value)}
                  style={{ maxWidth: 120 }}
                />

                {/* 🎯 Fixed alignment container for the second column */}
                <div
                  className="flex items-center select-none"
                  style={{ minWidth: 120 }}
                >
                  <span className="jir-lbl flex-grow text-right pr-2">
                    Validity
                  </span>
                  <span
                    className="font-bold text-center"
                    style={{ width: 25 }}
                  >
                    :
                  </span>
                </div>

                <input
                  className="jir-input jir-val"
                  placeholder="DD/MM/YYYY"
                  value={ewayFrom}
                  onChange={(e) => setEwayFrom(e.target.value)}
                  style={{ maxWidth: 85, color: "#000" }}
                />
                <span style={{ margin: "0 6px" }} className="select-none">
                  to
                </span>
                <input
                  className="jir-input jir-val"
                  placeholder="DD/MM/YYYY"
                  value={ewayTo}
                  onChange={(e) => setEwayTo(e.target.value)}
                  style={{ maxWidth: 85, color: "#000" }}
                />
              </div>
            </div>
          </div>

          {/* ── DAMAGED CAN BE + middle boxes + right column ── */}
          <div className="jir-flex b-l" style={{ flexShrink: 0 }}>
            {/* Damaged Can Be checkboxes */}
            <div className="jir-col b-r" style={{ width: 150, flex: "0 0 150px" }}>
              <div
                className="jir-dmg-lbl b-b"
                style={{ textAlign: "center" }}
              >
                Damaged Can Be ?
              </div>
              <div className="jir-dmg-row b-b">
                <span style={{ flex: 1, fontSize: "9pt" }}>Repaired ?</span>
                <XBox
                  checked={damaged.repaired}
                  onChange={(v) => setDamaged((p) => ({ ...p, repaired: v }))}
                />
              </div>
              <div className="jir-dmg-row b-b">
                <span style={{ flex: 1, fontSize: "9pt" }}>
                  Re-Processed ?
                </span>
                <XBox
                  checked={damaged.reProcessed}
                  onChange={(v) =>
                    setDamaged((p) => ({ ...p, reProcessed: v }))
                  }
                />
              </div>
              <div className="jir-dmg-row b-b">
                <span style={{ flex: 1, fontSize: "9pt" }}>
                  Re-Conditioned ?
                </span>
                <XBox
                  checked={damaged.reConditioned}
                  onChange={(v) =>
                    setDamaged((p) => ({ ...p, reConditioned: v }))
                  }
                />
              </div>
              <div className="jir-dmg-row b-b">
                <span style={{ flex: 1, fontSize: "9pt" }}>
                  Cannibalised ?
                </span>
                <XBox
                  checked={damaged.cannibalised}
                  onChange={(v) =>
                    setDamaged((p) => ({ ...p, cannibalised: v }))
                  }
                />
              </div>
              <div className="jir-dmg-row b-b">
                <span style={{ flex: 1, fontSize: "9pt" }}>
                  Containerized ?
                </span>
                <XBox
                  checked={damaged.containerized}
                  onChange={(v) =>
                    setDamaged((p) => ({ ...p, containerized: v }))
                  }
                />
              </div>
              <div className="jir-dmg-row b-b">
                <span style={{ flex: 1, fontSize: "9pt" }}>FCL ?</span>
                <XBox
                  checked={damaged.fcl}
                  onChange={(v) => setDamaged((p) => ({ ...p, fcl: v }))}
                />
              </div>
            </div>

            {/* Actual leg + Recovery boxes */}
            <div className="jir-col b-r" style={{ width: 130, flex: "0 0 130px" }}>
              <div className="jir-btn-box b-b" >
                Actual leg of loss ?
              </div>
              <div
                className="jir-big-val b-b"
                style={{
                  padding: "3px 4px",
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <input
                  className="jir-input"
                  value={actualLeg}
                  onChange={(e) => setActualLeg(e.target.value)}
                  style={{
                    textAlign: "center",
                    fontWeight: "bold",
                    fontSize: "11pt",
                    color: "#2e3192",
                  }}
                />
              </div>
              <div className="jir-btn-box b-b" style={{ margin: 3 }}>
                Recovery Right ?
              </div>
              <div
                className="jir-big-val-red"
                style={{
                  padding: "3px 4px",
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <input
                  className="jir-input"
                  value={recoveryRight}
                  onChange={(e) => setRecoveryRight(e.target.value)}
                  style={{
                    textAlign: "center",
                    fontWeight: "bold",
                    fontSize: "11pt",
                    color: "#c00",
                  }}
                />
              </div>
            </div>

            {/* Right label column inputs */}
            <div className="jir-col" style={{ width: 290, flex: "0 0 290px" }}>
              {/* Field 1: Any Spot */}
              <div className="jir-flex-center b-b" style={{ minHeight: 24 }}>
                <span className="jir-right-lbl" style={{ minWidth: 115 }}>
                  Any Spot ?:
                </span>
                <span className="jir-right-val" style={{ flex: 1 }}>
                  <select
                    className="jir-input"
                    value={anySpot}
                    onChange={(e) => setAnySpot(e.target.value)}
                    style={{ color: "#093a7d", cursor: "pointer" }}
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </span>
              </div>

              {/* Dropdown 3: Was Delivered */}
              <div className="jir-flex-center b-b" style={{ minHeight: 24 }}>
                <span className="jir-right-lbl" style={{ minWidth: 115 }}>
                  Was Delivered ?:
                </span>
                <span className="jir-right-val" style={{ flex: 1 }}>
                  <select
                    className="jir-input"
                    value={delivered}
                    onChange={(e) => setDelivered(e.target.value)}
                    style={{ color: "#093a7d", cursor: "pointer" }}
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </span>
              </div>

              {/* Field 3: Arrived at place */}
              <div className="jir-flex-center b-b" style={{ minHeight: 24 }}>
                <span className="jir-right-lbl" style={{ minWidth: 115 }}>
                  Arrived at place ?:
                </span>
                <span className="jir-right-val" style={{ flex: 1 }}>
                  <input
                    className="jir-input"
                    placeholder="DD/MM/YYYY"
                    value={arrivedAt}
                    onChange={(e) => setArrivedAt(e.target.value)}
                    style={{ color: "#093a7d" }}
                  />
                </span>
              </div>

              {/* Field 4: Intimated on */}
              <div className="jir-flex-center b-b" style={{ minHeight: 24 }}>
                <span className="jir-right-lbl" style={{ minWidth: 115 }}>
                  Intimated on ?:
                </span>
                <span className="jir-right-val" style={{ flex: 1 }}>
                  <input
                    className="jir-input"
                    placeholder="DD/MM/YYYY"
                    value={intimatedOn}
                    onChange={(e) => setIntimatedOn(e.target.value)}
                    style={{ color: "#093a7d" }}
                  />
                </span>
              </div>

              {/* Field 5: Any Delay */}
              <div className="jir-flex-center b-b" style={{ minHeight: 24 }}>
                <span className="jir-right-lbl" style={{ minWidth: 115 }}>
                  Any Delay ?:
                </span>
                <span className="jir-right-val" style={{ flex: 1 }}>
                  <select
                    className="jir-input"
                    value={anyDelay}
                    onChange={(e) => setAnyDelay(e.target.value)}
                    style={{ color: "#093a7d", cursor: "pointer" }}
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </span>
              </div>

              {/* Dropdown 4: Seggriation */}
              <div className="jir-flex-center b-b" style={{ minHeight: 24 }}>
                <span className="jir-right-lbl" style={{ minWidth: 115 }}>
                  Seggriation ?:
                </span>
                <span className="jir-right-val" style={{ flex: 1 }}>
                  <select
                    className="jir-input"
                    value={segregation}
                    onChange={(e) => setSegregation(e.target.value)}
                    style={{ color: "#093a7d", cursor: "pointer" }}
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── ROW 3 ── */}
        <div className="jir-flex b-b" style={{ minHeight: 24 }}>
          <div className="jir-carrier-box b-r">Carrier #</div>
          <div className="jir-carrier-val b-r">
            <input
              className="jir-input"
              value={carrierNo}
              onChange={(e) => setCarrierNo(e.target.value)}
              style={{ color: "#c00", fontWeight: "bold", fontSize: "9.5pt" }}
            />
          </div>
          <div className="jir-info-cell b-r" style={{ gap: 6 }}>
            <span className="jir-lbl" style={{ fontSize: "8.5pt" }}>
              Trans-ship?
            </span>
            <input
              className="jir-input"
              value={transShip}
              onChange={(e) => setTransShip(e.target.value)}
              style={{ color: "#093a7d", fontWeight: "bold" }}
            />
          </div>
          <div style={{ flex: 1 }} />
        </div>

        {/* ═══════════════════════════════════════════
          ROW 4 — Packing Comment
      ═══════════════════════════════════════════ */}
        <div className="jir-packing-row b-b">
          <span
            className="jir-lbl"
            style={{ fontSize: "10pt", whiteSpace: "nowrap" }}
          >
            Packing Comment:
          </span>
          <textarea
            className="jir-textarea jir-packing-italic"
            rows={2}
            value={packingComment}
            onChange={(e) => setPackingComment(e.target.value)}
          />
        </div>

        {/* ═══════════════════════════════════════════
          ROW 5 — Invoice header bar
      ═══════════════════════════════════════════ */}
        <div className="jir-inv-bar">
          <div className="jir-inv-num-box">1.1</div>
          <div className="jir-inv-field">
            <span className="jir-inv-lbl">Invoice #</span>
            <F
              value={invoiceNo}
              onChange={setInvoiceNo}
              className="jir-inv-val"
              style={{ minWidth: 90 }}
            />
          </div>
          <div className="jir-inv-field">
            <span className="jir-inv-lbl">Date #</span>
            <F
              value={invoiceDate}
              onChange={setInvoiceDate}
              className="jir-inv-val"
              style={{ minWidth: 70 }}
            />
          </div>
          <div className="jir-inv-field">
            <span className="jir-inv-lbl">Value #</span>
            <F
              value={invoiceValue}
              onChange={setInvoiceValue}
              className="jir-inv-val"
              style={{ minWidth: 70 }}
            />
          </div>
          <div className="jir-multi-inv">
            <span>Multiple Invoice?</span>
            <XBox checked={multipleInvoice} onChange={setMultipleInvoice} />
          </div>
        </div>

        {/* ═══════════════════════════════════════════
          ROW 6 — Item Table
      ═══════════════════════════════════════════ */}
        <table className="jir-tbl">
          <thead>
            <tr>
              <th style={{ width: 22 }}>Sr.</th>
              <th style={{ width: 110 }}>Batch Serial #</th>
              <th>Product Name #</th>
              <th style={{ width: 90 }}>Packing Type</th>
              <th style={{ width: 100 }}>Qty Dispatch</th>
              <th style={{ width: 100 }}>Qty Received</th>
              <th style={{ width: 70 }}>Short</th>
              <th style={{ width: 70 }}>Damaged</th>
              <th style={{ width: 100 }}>Nature of loss</th>
              <th style={{ width: 90 }}>[%] of Loss</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, index) => (
              <tr key={r.id}>
                <td>
                  <div className="sr-wrap">
                    <span className="sr-badge">{index + 1}.</span>
                    <button className="del-btn" onClick={() => delRow(r.id)}>
                      ×
                    </button>
                  </div>
                </td>
                <td>
                  <input
                    className="tc-input tc-blue"
                    value={r.batchNo}
                    onChange={(e) =>
                      updateRow(r.id, "batchNo", e.target.value)
                    }
                  />
                </td>
                <td>
                  <input
                    className="tc-input tc-blue"
                    value={r.productName}
                    onChange={(e) =>
                      updateRow(r.id, "productName", e.target.value)
                    }
                  />
                </td>
                <td>
                  <input
                    className="tc-input tc-center"
                    value={r.packingType}
                    onChange={(e) =>
                      updateRow(r.id, "packingType", e.target.value)
                    }
                  />
                </td>
                <td>
                  <input
                    className="tc-input tc-green tc-center"
                    type="number"
                    value={r.qtyDispatch}
                    onChange={(e) =>
                      updateRow(r.id, "qtyDispatch", e.target.value)
                    }
                  />
                </td>
                <td>
                  <input
                    className="tc-input tc-green tc-center"
                    type="number"
                    value={r.qtyReceived}
                    onChange={(e) =>
                      updateRow(r.id, "qtyReceived", e.target.value)
                    }
                  />
                </td>
                <td>
                  <input
                    className="tc-input tc-red tc-center"
                    value={r.qtyShort}
                    readOnly
                  />
                </td>
                <td>
                  <input
                    className="tc-input tc-red tc-center"
                    type="number"
                    value={r.qtyDamaged}
                    onChange={(e) =>
                      updateRow(r.id, "qtyDamaged", e.target.value)
                    }
                  />
                </td>
                <td>
                  <input
                    className="tc-input tc-blue"
                    value={r.natureOfLoss}
                    onChange={(e) =>
                      updateRow(r.id, "natureOfLoss", e.target.value)
                    }
                  />
                </td>
                <td>
                  <textarea
                    className="remarks-ta"
                    rows={2}
                    value={r.lossRemarks}
                    onChange={(e) =>
                      updateRow(r.id, "lossRemarks", e.target.value)
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td
                colSpan={4}
                style={{
                  textAlign: "right",
                  background: "#f0f0f0",
                  fontWeight: "bold",
                  fontSize: "9pt",
                  paddingRight: 8,
                }}
              >
                Total
              </td>
              <td>{totals.dispatch || ""}</td>
              <td>{totals.received || ""}</td>
              <td>{totals.short || ""}</td>
              <td>{totals.damaged || ""}</td>
              <td colSpan={2} />
            </tr>
          </tfoot>
        </table>
        <div className="add-del-row">
          <button className="tbl-btn" onClick={addRow} title="Add row">
            +
          </button>
          <button
            className="tbl-btn ghost"
            onClick={() => {
              if (rows.length > 1) setRows((p) => p.slice(0, -1));
            }}
            title="Remove last"
          >
            −
          </button>
        </div>

        {/* ═══════════════════════════════════════════
          ROW 7 — Surveyor Comment
      ═══════════════════════════════════════════ */}
        <div className="jir-sc-row b-t b-b">
          <span
            className="jir-lbl"
            style={{
              fontSize: "10pt",
              whiteSpace: "nowrap",
              fontStyle: "italic",
            }}
          >
            Surveyor Comment:
          </span>
          <textarea
            className="jir-textarea"
            rows={2}
            value={surveyorComment}
            onChange={(e) => setSurveyorComment(e.target.value)}
            style={{ fontStyle: "italic", color: "#093a7d", flex: 1 }}
          />
        </div>

        {/* ═══════════════════════════════════════════
          ROW 8 — Documents bar
      ═══════════════════════════════════════════ */}
        <div className="jir-doc-bar">
          <span
            style={{
              background: "#fff",
              color: "#1a1a6e",
              fontWeight: "bold",
              padding: "1px 5px",
              borderRadius: 2,
            }}
          >
            Documents #
          </span>
          <CbDoc
            label="Invoice(s)"
            checked={docs.invoice}
            onChange={(v) => setDocs((p) => ({ ...p, invoice: v }))}
          />
          <CbDoc
            label="Packing List"
            checked={docs.packingList}
            onChange={(v) => setDocs((p) => ({ ...p, packingList: v }))}
          />
          <CbDoc
            label="LR/CN/GR"
            checked={docs.lrCnGr}
            onChange={(v) => setDocs((p) => ({ ...p, lrCnGr: v }))}
          />
          <CbDoc
            label="Vehicle Doc."
            checked={docs.vehicleDoc}
            onChange={(v) => setDocs((p) => ({ ...p, vehicleDoc: v }))}
          />
          <CbDoc
            label="D/L?"
            checked={docs.dl}
            onChange={(v) => setDocs((p) => ({ ...p, dl: v }))}
          />
          <CbDoc
            label="FIR?"
            checked={docs.fir}
            onChange={(v) => setDocs((p) => ({ ...p, fir: v }))}
          />
          <CbDoc
            label="B/L ?"
            checked={docs.bl}
            onChange={(v) => setDocs((p) => ({ ...p, bl: v }))}
          />
          <CbDoc
            label="Landing Remark (C) ?"
            checked={docs.landingRemark}
            onChange={(v) => setDocs((p) => ({ ...p, landingRemark: v }))}
          />
          <CbDoc
            label="Test Report ?"
            checked={docs.testReport}
            onChange={(v) => setDocs((p) => ({ ...p, testReport: v }))}
          />
        </div>

        {/* ═══════════════════════════════════════════
          ROW 9 — Bottom: Logo | Surveyor Sign | Charges | Camera | Claimant Sign
      ═══════════════════════════════════════════ */}
        <div className="jir-bottom b-t">
          {/* Logo + JIR Approved */}
          <div className="jir-logo-box b-r" style={{ minWidth: 100 }}>
            <div className="jir-logo-inner">
              <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
                <div
                  style={{
                    border: "2px solid #2e3192",
                    borderRadius: "50%",
                    width: 28,
                    height: 28,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="#2e3192"
                    strokeWidth="1.5"
                  >
                    <circle cx="8" cy="8" r="6" />
                    <line x1="8" y1="2" x2="8" y2="4" />
                    <line x1="8" y1="12" x2="8" y2="14" />
                    <line x1="2" y1="8" x2="4" y2="8" />
                    <line x1="12" y1="8" x2="14" y2="8" />
                    <circle cx="8" cy="8" r="1.5" />
                  </svg>
                </div>
                <div>
                  <div className="jir-logo-survey">SURVEY</div>
                  <div className="jir-logo-master">MASTER</div>
                </div>
              </div>
            </div>
            {jirApproved && (
              <div
                className="jir-approved-box"
                style={{ marginTop: 6, cursor: "pointer" }}
                onClick={() => setJirApproved(true)}
              >
                <span
                  style={{ fontSize: "7pt", letterSpacing: 1, color: "#ccc" }}
                >
                  JIR
                </span>
                Approved
              </div>
            )}
            {!jirApproved && (
              <div
                style={{
                  border: "1.5px dashed #aaa",
                  borderRadius: 4,
                  padding: "4px 10px",
                  marginTop: 6,
                  cursor: "pointer",
                  textAlign: "center",
                  fontSize: "8pt",
                  color: "#aaa",
                }}
                onClick={() => setJirApproved(true)}
              >
                Click to stamp
              </div>
            )}
          </div>

          {/* Surveyor sign box */}
          <div
            className="jir-col b-r"
            style={{ flex: 1, padding: 6, gap: 4, cursor: "pointer" }}
            onClick={() => {if (!readOnly) {openSignatureModal("surveyor");}}}
          >
            <div
              className="jir-sign-box"
              style={{
                width: "100%",
                height: "95px",
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid #ddd",
                background: "#fff",
              }}
            >
              {surveyorSig ? (
                <img
                  src={surveyorSig}
                  alt="Surveyor Sign"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                  }}
                />
              ) : (
                ""
              )}
            </div>
            <div
              style={{
                textAlign: "center",
                fontSize: "7.5pt",
                color: "#555",
              }}
            >
              Surveyor/Insp. (Click to Sign)
            </div>
          </div>

          {/* ── FIXED CHARGES + DATE/PLACE ROW CONTAINER (LEFT-ALIGNED LABELS) ── */}
          <div
            className="jir-charges-col b-r"
            style={{ flex: 1.2, padding: "4px 8px" }}
          >
            {/* Field: Fwd Charges */}
            <div
              className="jir-charge-row"
              style={{ display: "flex", alignItems: "center" }}
            >
              <span
                className="jir-charge-lbl"
                style={{ width: "160px", textAlign: "left", flexShrink: 0 }}
              >
                Fwd. Charges (ICC/12) ?
              </span>
              <div
                style={{
                  width: 20,
                  textAlign: "center",
                  fontProject: "bold",
                  flexShrink: 0,
                }}
              >
                :
              </div>
              <input
                className="jir-input"
                value={fwdCharges}
                onChange={(e) => setFwdCharges(e.target.value)}
                style={{
                  color: "#c00",
                  fontWeight: "bold",
                  minWidth: 30,
                  flex: 1,
                }}
              />
            </div>

            {/* Field: Minimizing Loss ICC/15 */}
            <div
              className="jir-charge-row"
              style={{ display: "flex", alignItems: "center" }}
            >
              <span
                className="jir-charge-lbl"
                style={{ width: "160px", textAlign: "left", flexShrink: 0 }}
              >
                Minimizing Loss ICC/15 ?
              </span>
              <div
                style={{
                  width: 20,
                  textAlign: "center",
                  fontProject: "bold",
                  flexShrink: 0,
                }}
              >
                :
              </div>
              <input
                className="jir-input"
                value={minLossICC15}
                onChange={(e) => setMinLossICC15(e.target.value)}
                style={{
                  color: "#c00",
                  fontWeight: "bold",
                  minWidth: 30,
                  flex: 1,
                }}
              />
            </div>

            {/* Field: Minimizing Loss ITC/9 */}
            <div
              className="jir-charge-row"
              style={{ display: "flex", alignItems: "center" }}
            >
              <span
                className="jir-charge-lbl"
                style={{ width: "160px", textAlign: "left", flexShrink: 0 }}
              >
                Minimizing Loss ITC/9 ?
              </span>
              <div
                style={{
                  width: 20,
                  textAlign: "center",
                  fontProject: "bold",
                  flexShrink: 0,
                }}
              >
                :
              </div>
              <input
                className="jir-input"
                value={minLossITC9}
                onChange={(e) => setMinLossITC9(e.target.value)}
                style={{
                  color: "#c00",
                  fontWeight: "bold",
                  minWidth: 30,
                  flex: 1,
                }}
              />
            </div>

            {/* Field: Date of JIR */}
            <div
              className="jir-charge-row"
              style={{ display: "flex", alignItems: "center", marginTop: 6 }}
            >
              <span
                className="jir-charge-lbl"
                style={{ width: "160px", textAlign: "left", flexShrink: 0 }}
              >
                Date of JIR ?
              </span>
              <div
                style={{
                  width: 20,
                  textAlign: "center",
                  fontProject: "bold",
                  flexShrink: 0,
                }}
              >
                :
              </div>
              <input
                className="jir-input"
                placeholder="DD/MM/YYYY"
                value={jirDate}
                onChange={(e) => setJirDate(e.target.value)}
                style={{
                  color: "#093a7d",
                  fontWeight: "bold",
                  minWidth: 60,
                  flex: 1,
                }}
              />
            </div>

            {/* Field: Place of JIR */}
            <div
              className="jir-charge-row"
              style={{ display: "flex", alignItems: "center" }}
            >
              <span
                className="jir-charge-lbl"
                style={{ width: "160px", textAlign: "left", flexShrink: 0 }}
              >
                Place of JIR ?
              </span>
              <div
                style={{
                  width: 20,
                  textAlign: "center",
                  fontProject: "bold",
                  flexShrink: 0,
                }}
              >
                :
              </div>
              <input
                className="jir-input"
                value={jirPlace}
                onChange={(e) => setJirPlace(e.target.value)}
                style={{
                  color: "#093a7d",
                  fontWeight: "bold",
                  minWidth: 100,
                  flex: 1,
                }}
              />
            </div>
          </div>

          {/* Camera icon box */}
          {/* 📷 Interactive Representative Photo Upload Box (SIZING ENHANCED) */}
          <div
            className="jir-col b-r"
            style={{
              minWidth: 95,
              padding: 4,
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
          >
            <label
              style={{
                border: "1px solid #aaa",
                width: "80px", // 👈 Increased from 44px
                height: "70px", // 👈 Increased from 40px
                borderRadius: 4,
                background: "#f5f5f5",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
              title="Click to upload Representative Photo"
            >
              {repPhoto ? (
                <img
                  src={repPhoto}
                  alt="Rep"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                <svg
                  width="28" // 👈 Scaled up icon slightly to fit the new size box
                  height="24"
                  viewBox="0 0 24 20"
                  fill="none"
                  stroke="#555"
                  strokeWidth="1.5"
                >
                  <rect x="1" y="5" width="22" height="14" rx="2" />
                  <circle cx="12" cy="12" r="4" />
                  <path d="M8 5l1.5-3h5L16 5" />
                </svg>
              )}
              <input
                type="file"
                accept="image/*"
                disabled={readOnly}
                style={{ display: "none" }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      setRepPhoto(event.target?.result as string);
                      toast.success(
                        "Representative photo uploaded successfully!",
                      );
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </label>
          </div>

          {/* Claimant sign box */}
          <div
            className="jir-col"
            style={{ flex: 1, padding: 6, gap: 4, cursor: "pointer" }}
            onClick={() => {if (!readOnly) {openSignatureModal("representative");}}}
          >
            <div
              className="jir-sign-box"
              style={{
                width: "100%",
                height: "95px",
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid #ddd",
                background: "#fff",
              }}
            >
              {representativeSig ? (
                <img
                  src={representativeSig}
                  alt="Representative Sign"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                  }}
                />
              ) : (
                ""
              )}
            </div>
            <div
              style={{
                textAlign: "center",
                fontSize: "7.5pt",
                color: "#555",
              }}
            >
              Sign of Claimant/Carrier (Click to Sign)
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════
          ROW 10 — Survey/Inspection by + Representative (PERFECTLY ALIGNED)
      ═══════════════════════════════════════════ */}
        <div
          className="jir-sign-row"
          style={{ display: "flex", alignItems: "center" }}
        >
          {/* Left Side Container: Matches Surveyor Phone width */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              width: "200px",
              gap: 4,
            }}
          >
            <span className="jir-sign-by">Survey/Inspection by:</span>
            <input
              className="jir-input jir-sign-name"
              value={surveyorName}
              onChange={(e) => setSurveyorName(e.target.value)}
            />
          </div>

          {/* Dynamic spacer matching the phone numbers row layout */}
          <div style={{ flex: 1 }} />

          {/* Right Side Container: Matches Representative Phone width exactly */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              width: "240px",
              gap: 4,
            }}
          >
            <span className="jir-sign-by" style={{ whiteSpace: "nowrap" }}>
              Representative :
            </span>
            <input
              className="jir-input jir-sign-name"
              value={repName}
              onChange={(e) => setRepName(e.target.value)}
            />
          </div>
        </div>

        {/* 📞 PHONE NUMBERS SUB-ROW ── FIXED ALIGNMENT */}
        <div
          className="jir-sign-row b-t"
          style={{
            paddingTop: 2,
            paddingBottom: 2,
            display: "flex",
            alignItems: "center",
          }}
        >
          {/* Left Side: Surveyor Phone */}
          <div
            style={{ display: "flex", alignItems: "center", width: "200px" }}
          >
            <span style={{ fontSize: "10pt", marginRight: 6 }}>📞</span>
            <input
              className="jir-input"
              value={surveyorPhone}
              onChange={(e) => setSurveyorPhone(e.target.value)}
              style={{ fontSize: "8.5pt", color: "#000" }}
            />
          </div>

          {/* Dynamic spacer pushing representative block to right boundaries but matching label positions */}
          <div style={{ flex: 1 }} />

          {/* Right Side: Representative Phone */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              width: "240px",
              justifyContent: "flex-end",
            }}
          >
            <span style={{ fontSize: "10pt", marginRight: 6 }}>📞</span>
            <input
              className="jir-input"
              value={repPhone}
              onChange={(e) => setRepPhone(e.target.value)}
              style={{
                fontSize: "8.5pt",
                color: "#000",
                textAlign: "left",
              }}
            />
          </div>
        </div>

        {/* ═══════════════════════════════════════════
          ROW 11 — Note
      ═══════════════════════════════════════════ */}
        <div className="jir-note">
          <strong>Note:</strong> Joint Inspection Report (JIR) only quantifies
          the loss and does not guarantee claim acceptance. Any
          indemnification is subject to the terms and conditions of the
          policy.
        </div>
      </div>{" "}
      </fieldset>
      
      {/* ── CLOSING DIV OF .jir-root CONTAINER (FORMS CORE SHEET BOUNDS) ── */}
      {/* ── ACTION TRIGGERS RENDERED SAFELY OUTSIDE THE MAIN FORM SHEET BOX ── */}
      <div
        className="print:hidden"
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: 10,
          marginTop: 16,
          borderTop: "1px solid #e2e8f0",
          paddingTop: 14,
          width: "100%",
        }}
      >
        {/* Print / PDF Trigger Button */}
        {/* <button
            type="button"
            onClick={() => window.print()}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 16px",
              background: "#ffffff",
              border: "1px solid #cbd5e1",
              borderRadius: 6,
              fontSize: 12,
              fontWeight: "bold",
              cursor: "pointer",
              color: "#334155",
            }}
          >
            Print / Save as PDF
          </button> */}

        {/* POST API Save Trigger Button */}
        <button
          type="button"
          onClick={handleSaveForm}
          disabled={saving || readOnly}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "8px 18px",
            background: saving || readOnly ? "#94a3b8" : "#ea580c",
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
          ) : null}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
      {/* ═══════════════════════════════════════════
        INTERACTIVE SIGNATURE DRAWING PAD MODAL OVERLAY
    ═══════════════════════════════════════════ */}
      {isSigModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.75)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: 16,
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: 12,
              border: "1px solid #e2e8f0",
              width: "100%",
              maxWidth: 500,
              padding: 24,
              boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)",
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                borderBottom: "1px solid #f1f5f9",
                paddingBottom: 8,
                marginBottom: 16,
              }}
            >
              <span
                style={{
                  fontSize: 13,
                  textTransform: "uppercase",
                  color: "#0f172a",
                  fontWeight: "bold",
                }}
              >
                Upload Digital Signature
              </span>
              <span
                style={{
                  fontSize: 10,
                  fontFamily: "monospace",
                  color: "#64748b",
                  backgroundColor: "#f1f5f9",
                  padding: "2px 8px",
                  borderRadius: 4,
                  textTransform: "uppercase",
                }}
              >
                Target: {activeSignatureTarget}
              </span>
            </div>

            {/* Live Preview Box Container Area */}
            <div
              style={{
                backgroundColor: "#f8fafc",
                border: "1px dashed #cbd5e1",
                borderRadius: 8,
                height: 180,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                padding: 8,
              }}
            >
              {tempSignPreview ? (
                <img
                  src={tempSignPreview}
                  alt="Signature Preview"
                  style={{
                    maxHeight: "100%",
                    maxWidth: "100%",
                    objectFit: "contain",
                  }}
                />
              ) : (
                <span
                  style={{
                    fontSize: "11px",
                    color: "#94a3b8",
                    fontStyle: "italic",
                  }}
                >
                  No signature file uploaded yet
                </span>
              )}
            </div>

            {/* Footer Control Buttons */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: 16,
              }}
            >
              <div style={{ display: "flex", gap: 8 }}>
                <label
                  style={{
                    padding: "7px 14px",
                    border: "1px solid #cbd5e1",
                    backgroundColor: "#ffffff",
                    borderRadius: 6,
                    fontSize: 12,
                    fontWeight: "bold",
                    cursor: "pointer",
                    color: "#334155",
                    display: "inline-block",
                  }}
                >
                  Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    disabled={readOnly}
                    style={{ display: "none" }}
                    onChange={handleModalImageUpload}
                  />
                </label>
                {tempSignPreview && (
                  <button
                    type="button"
                    onClick={() => setTempSignPreview(null)}
                    style={{
                      padding: "7px 14px",
                      border: "none",
                      backgroundColor: "transparent",
                      fontSize: 12,
                      fontWeight: "bold",
                      cursor: "pointer",
                      color: "#ef4444",
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  onClick={() => {
                    setIsSigModalOpen(false);
                    setTempSignPreview(null);
                  }}
                  style={{
                    padding: "7px 14px",
                    border: "1px solid #cbd5e1",
                    backgroundColor: "#ffffff",
                    borderRadius: 6,
                    fontSize: 12,
                    fontWeight: "bold",
                    cursor: "pointer",
                    color: "#334155",
                    display: "inline-block",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!tempSignPreview}
                  onClick={handleApplySignature}
                  style={{
                    padding: "7px 16px",
                    border: "none",
                    backgroundColor: tempSignPreview ? "#7c2333" : "#cbd5e1",
                    color: "#ffffff",
                    borderRadius: 6,
                    fontSize: 12,
                    fontWeight: "bold",
                    cursor: tempSignPreview ? "pointer" : "not-allowed",
                  }}
                >
                  Apply Sign
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </> /* ── CLOSING COMPONENT REACT FRAGMENT WRAPPER MARKER ── */
  );
},
);

MarineJir.displayName = "MarineJir";
export default MarineJir;
