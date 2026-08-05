import React, { useRef, useImperativeHandle, forwardRef, useState, useLayoutEffect } from "react";
import { X, Printer } from "lucide-react";
import { useReactToPrint } from "react-to-print";
import { generatePdfFromElement } from "../helperFunction/pdfGenerator";
import {
  MarineFormData,
  InvoiceItem,
  EWayBillItem,
  GrLrItem,
} from "./IncidentDetailMarine";

interface MarineReportMetadataSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  cattleIntimationGenId: number;
  parentFormData: MarineFormData;
  parentInvoices: InvoiceItem[];
  parentEwayBills: EWayBillItem[];
  parentGrLrItems: GrLrItem[];
  referenceNo: string;
  isOffscreen?: boolean;
}

export interface MarineReportMetadataSidebarRef {
  generatePdfBase64: () => Promise<string>;
}

const formatDate = (date: string) => {
  if (!date) return "—";
  const parts = date.split("-");
  if (parts.length !== 3) return date;
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
};

const formatDateRange = (range: string) => {
  if (!range) return "—";
  const parts = range.split(" TO ");
  if (parts.length !== 2) return range;
  return `${formatDate(parts[0])} TO ${formatDate(parts[1])}`;
};

export const MarineReportMetadataSidebar = forwardRef<
  MarineReportMetadataSidebarRef,
  MarineReportMetadataSidebarProps
>(({
  isOpen,
  onClose,
  cattleIntimationGenId,
  parentFormData,
  parentInvoices,
  parentEwayBills,
  parentGrLrItems,
  referenceNo,
  isOffscreen = false,
}, ref) => {
  const componentRef = useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `Report_Metadata_Matrix_${cattleIntimationGenId}`,
  });

  useImperativeHandle(ref, () => ({
    generatePdfBase64: async () => {
      console.log("[MarineReportMetadataSidebar] === PDF GENERATION START ===");
      if (!componentRef.current) {
        throw new Error("Metadata matrix print content ref not found");
      }

      const result = await generatePdfFromElement({
        element: componentRef.current,
        scale: 2,
        quality: 0.95,
        margins: { top: 15, right: 15, bottom: 15, left: 15 },
        orientation: "p",
        format: "a4",
        enableLogging: true,
        logPrefix: "[IncidentPrint]",
        pageBreakSelector: ".a4-page",
      });

      console.log("[MarineReportMetadataSidebar] PDF generated successfully");
      return result.base64;
    }
  }));



  // ═════════════════════════════════════════════════════════════
  // 📋 EXCEL-STYLE GRID MATRIX DATA GENERATOR
  // ═════════════════════════════════════════════════════════════
  const rawFields = React.useMemo(() => [
    // Consignment Details
    { name: "Consignor", value: parentFormData.consignor },
    { name: "Consignor Address", value: parentFormData.consignorAddress },
    { name: "Consignee Name", value: parentFormData.consignee },
    { name: "Consignee Address", value: parentFormData.consigneeAddress },
    { name: "Transit Route Origin", value: parentFormData.origin },
    { name: "Transit Route Destination", value: parentFormData.destination },

    // Dynamic Invoices Breakdown
    // Invoice Details (Single Row Per Field)
    {
      name: "Invoice Number",
      value: parentInvoices
        .map((i) => i.invoiceNo)
        .filter(Boolean)
        .join(" | "),
    },
    {
      name: "Invoice Date",
      value: parentInvoices
        .map((i) => formatDate(i.date))
        .filter(Boolean)
        .join(" | "),
    },
    {
      name: "Invoice Amount",
      value: parentInvoices
        .map((i) => (i.amount ? `₹${i.amount}` : ""))
        .filter(Boolean)
        .join(" | "),
    },
    {
      name: "Associated E-Way Ref",
      value: parentInvoices
        .map((i) => i.ewayBillNo)
        .filter(Boolean)
        .join(" | "),
    },

    // Dynamic E-Way Bill Parameters
    // E-Way Bill Details
    {
      name: "E-Way Bill Identification No",
      value: parentEwayBills
        .map((b) => b.ewayBillNo)
        .filter(Boolean)
        .join(" | "),
    },
    {
      name: "Validity Timeline",
      value: parentEwayBills
        .map((b) => formatDateRange(b.validity))
        .filter(Boolean)
        .join(" | "),
    },
    {
      name: "Total Declared Value",
      value: parentEwayBills
        .map((b) => (b.value ? `₹${b.value}` : ""))
        .filter(Boolean)
        .join(" | "),
    },
    {
      name: "Transit Operational Type",
      value: parentEwayBills
        .map((b) => b.type)
        .filter(Boolean)
        .join(" | "),
    },

    // Dynamic GR/LR Particulars
    // GR/LR Details
    {
      name: "GR/LR Receipt Identity Number",
      value: parentGrLrItems
        .map((g) => g.grLrNo)
        .filter(Boolean)
        .join(" | "),
    },
    {
      name: "GR/LR Document Generation Date",
      value: parentGrLrItems
        .map((g) => formatDate(g.date))
        .filter(Boolean)
        .join(" | "),
    },
    {
      name: "Carrier Endorsement Status",
      value: parentGrLrItems
        .map((g) => g.endorsed)
        .filter(Boolean)
        .join(" | "),
    },

    // Core Transport Parameters
    {
      name: "Logistics Transported By (Agency)",
      value: parentFormData.transportedBy,
    },
    {
      name: "Transporter Complete Address/Contact",
      value: parentFormData.transporterAddressContact,
    },
    {
      name: "Nature / Classification of Goods",
      value: parentFormData.typeOfGoods,
    },
    { name: "Operational Dispatch Date", value: parentFormData.dispatchDate },
    {
      name: "Active Selection Transit Mode",
      value: parentFormData.transportMode,
    },
    {
      name: "Multimodal Connection String Route",
      value: parentFormData.multimodalRoute || "Direct Routing",
    },

    // Conditional Sea Shipment Modules
    ...(parentFormData.transportMode === "Multimodal" &&
      parentFormData.multimodalRoute === "Road > Sea > Road"
      ? [
        { name: "Bill of Lading Number (BOL)", value: parentFormData.bolNo },
        {
          name: "Sea Shipment Departure Date",
          value: parentFormData.seaShipmentDate,
        },
        {
          name: "Vessel Identification Registration No",
          value: parentFormData.vesselNo,
        },
        {
          name: "Port Sea Voyage Route Parameter",
          value: parentFormData.seaRoute,
        },
        {
          name: "Additional Maritime Log Details",
          value: parentFormData.seaOtherDetails,
        },
      ]
      : []),

    // Conditional Air Shipment Modules
    ...(parentFormData.transportMode === "Multimodal" &&
      parentFormData.multimodalRoute === "Road > Air > Road"
      ? [
        {
          name: "Air Waybill Identification (AWB)",
          value: parentFormData.awbNo,
        },
        { name: "Flight Cargo Dispatch Date", value: parentFormData.airDate },
        {
          name: "Flight Identity Code Number",
          value: parentFormData.flightNo,
        },
        {
          name: "Airport Origin/Destination Route",
          value: parentFormData.airRoute,
        },
        {
          name: "Additional Air Cargo Logistics Notes",
          value: parentFormData.airOtherDetails,
        },
      ]
      : []),

    // Conditional Rail Shipment Modules
    ...(parentFormData.transportMode === "Multimodal" &&
      parentFormData.multimodalRoute === "Road > Rail > Road"
      ? [
        {
          name: "Railway Booking Reference Index",
          value: parentFormData.bookingReference,
        },
        {
          name: "Railway Receipt Serial Key (RR)",
          value: parentFormData.railwayReceiptNo,
        },
        {
          name: "Wagon Loading Operational Date",
          value: parentFormData.railDate,
        },
        {
          name: "Wagon Box Compartment Number",
          value: parentFormData.wagonNo,
        },
        {
          name: "Train Station Route Mapping",
          value: parentFormData.railRoute,
        },
        {
          name: "Additional Rail Freight Logs",
          value: parentFormData.railOtherDetails,
        },
      ]
      : []),

    // Conditional Post / Courier Modules
    ...(parentFormData.transportMode === "Multimodal" &&
      parentFormData.multimodalRoute === "Post / Courier"
      ? [
        {
          name: "Booking Courier Agency Name",
          value: parentFormData.courierName,
        },
        {
          name: "Courier Parcel Tracking / Docket No",
          value: parentFormData.trackingNumber,
        },
        {
          name: "Courier Dispatched Booking Date",
          value: parentFormData.courierBookingDate,
        },
        {
          name: "Additional Postal Package Logs",
          value: parentFormData.courierOtherDetails,
        },
      ]
      : []),

    // Loss & Survey Particulars
    { name: "Incident Date of Loss", value: parentFormData.dateOfLoss },
    {
      name: "Spot Inspection Conducted Status",
      value: parentFormData.spotConducted,
    },
    {
      name: "Spot Survey Conducted By (Officer Name)",
      value: parentFormData.spotConductedBy,
    },
    {
      name: "Assessor Reached In Town Timeline",
      value: parentFormData.reachedInTown,
    },
    {
      name: "Cargo Arrival at Destination Date",
      value: parentFormData.arrivalAtDestination,
    },
    {
      name: "Delivery / Joint Examination Timeline",
      value: parentFormData.deliveryExamination,
    },
    { name: "Geo-Location Place of Loss", value: parentFormData.placeOfLoss },
    {
      name: "Total Items Quantity Dispatched",
      value: parentFormData.totalItemsQuantity,
    },
    {
      name: "Entire Cargo Reached Status",
      value: parentFormData.entireCargoReached,
    },
    {
      name: "Missing Cargo Quantified Shortage",
      value: parentFormData.missingCargo,
    },
    {
      name: "Peril of Loss Core Classification",
      value: parentFormData.perilOfLoss,
    },
    {
      name: "Nature of Damage / Loss Details",
      value: parentFormData.natureOfLoss,
    },
    {
      name: "Place of Final Survey Inspection",
      value: parentFormData.placeOfFinalSurvey,
    },
    {
      name: "Police FIR Status Tracking Reference",
      value: parentFormData.firAny,
    },
    { name: "Witness Statements Recorded", value: parentFormData.witnesses },
    {
      name: "Detailed Technical Cause of Loss",
      value: parentFormData.causeOfLossDetailed,
    },
    {
      name: "Claimant / Carrier Representative Name",
      value: parentFormData.claimantRepresentative,
    },
    {
      name: "Claimant Point of Contact Information",
      value: parentFormData.claimantContact,
    },

    // Primary Carrier Particulars
    {
      name: "Vehicle Model / Log Details",
      value: parentFormData.vehicleDetail,
    },
    {
      name: "Vehicle Registration RTO Plate No",
      value: parentFormData.vehicleNumber,
    },
    {
      name: "RTO Vehicle Registered On Date",
      value: parentFormData.registeredOn,
    },
    {
      name: "National Permit Validation Details",
      value: parentFormData.permitDetails,
    },
    {
      name: "Fitness Certificate Validity Details",
      value: parentFormData.fitnessDetails,
    },
    {
      name: "Gross Vehicle Weight capacity (GVW KG)",
      value: parentFormData.gvwKg,
    },
    {
      name: "Unladen Deadweight parameters (KG)",
      value: parentFormData.unladenWeightKg,
    },
    {
      name: "Payload Net Carriage Capacity",
      value: parentFormData.payloadCapacity,
    },
    {
      name: "Additional Primary Truck Logistics Notes",
      value: parentFormData.carrierOtherDetails,
    },

    // Secondary Carrier Particulars (Transhipment Module)
    ...(parentFormData.transhipmentMode === "Transhipment"
      ? [
        {
          name: "Transhipment Mode Active Toggle",
          value: parentFormData.transhipmentMode,
        },
        {
          name: "Secondary Vehicle Model Specification",
          value: parentFormData.secondaryVehicleDetail,
        },
        {
          name: "Secondary Vehicle Registration Plate No",
          value: parentFormData.secondaryVehicleNumber,
        },
        {
          name: "Secondary Vehicle RTO Registration Date",
          value: parentFormData.secondaryRegisteredOn,
        },
        {
          name: "Secondary National Permit Certifications",
          value: parentFormData.secondaryPermitDetails,
        },
        {
          name: "Secondary Fitness Fitness Validations",
          value: parentFormData.secondaryFitnessDetails,
        },
        {
          name: "Secondary Gross Vehicle Weight (GVW KG)",
          value: parentFormData.secondaryGvwKg,
        },
        {
          name: "Secondary Unladen Weight Parameter (KG)",
          value: parentFormData.secondaryUnladenWeightKg,
        },
        {
          name: "Secondary Payload Carriage Capacity",
          value: parentFormData.secondaryPayloadCapacity,
        },
        {
          name: "Secondary Truck Fleet Logistic Notes",
          value: parentFormData.secondaryCarrierOtherDetails,
        },
      ]
      : []),

    // Coverage & Condition Parameters
    {
      name: "Commentary Notes on Transit Clause",
      value: parentFormData.commentOnTransitClause,
    },
    {
      name: "Carrier Roadworthiness Certification Note",
      value: parentFormData.carrierRoadworthiness,
    },
    {
      name: "Cargo Stowing Packing Safety Note",
      value: parentFormData.cargoRoadworthiness,
    },
    {
      name: "Exclusion / Breach of Warranty Clauses",
      value: parentFormData.exclusionBreachOfWarranty,
    },
    {
      name: "Final Adjusters Concluding Assessor Note",
      value: parentFormData.finalNote,
    },
  ], [parentFormData, parentInvoices, parentEwayBills, parentGrLrItems]);

  const [pages, setPages] = useState<any[][]>([]);
  const measureRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const theadRef = useRef<HTMLTableSectionElement>(null);
  const rowsRef = useRef<HTMLTableRowElement[]>([]);

  useLayoutEffect(() => {
    if (!isOffscreen) return;

    // Perform measurement
    const headerHeight = headerRef.current?.getBoundingClientRect().height || 0;
    const titleHeight = titleRef.current?.getBoundingClientRect().height || 0;
    const theadHeight = theadRef.current?.getBoundingClientRect().height || 0;

    const rowHeights = rawFields.map((_, idx) => {
      const h = rowsRef.current[idx]?.getBoundingClientRect().height || 36;
      return h;
    });

    const MM_TO_PX = 96 / 25.4;
    const pageHeightPx = 267 * MM_TO_PX; // 1009.4px
    const pagePaddingPx = 0; // 0px padding
    const usablePageHeightPx = pageHeightPx - pagePaddingPx; // 1009.4px

    const newPages: any[][] = [];
    let currentPageRows: any[] = [];
    let currentHeight = 0;

    // Page 1 non-table-row elements:
    // - Header: headerHeight
    // - Margin after header: mb-6 = 24px
    // - Title: titleHeight
    // - Margin after title: mb-5 = 20px
    // - Table header: theadHeight
    // - Table border and safety margin: 15px
    const page1NonRowHeight = headerHeight + 24 + titleHeight + 20 + theadHeight + 15;
    const page1MaxHeight = usablePageHeightPx - page1NonRowHeight;

    // Pages 2+ non-table-row elements:
    // - Table header: theadHeight
    // - Table border and safety margin: 15px
    const page2NonRowHeight = theadHeight + 15;
    const page2MaxHeight = usablePageHeightPx - page2NonRowHeight;

    console.log("[Pagination Diagnostic] page1MaxHeight:", page1MaxHeight, "page2MaxHeight:", page2MaxHeight);
    console.log("[Pagination Diagnostic] rowHeights:", rowHeights);

    let isPage1 = true;

    rawFields.forEach((field, idx) => {
      const rowHeight = rowHeights[idx] || 36;
      const maxHeight = isPage1 ? page1MaxHeight : page2MaxHeight;

      if (currentHeight + rowHeight > maxHeight && currentPageRows.length > 0) {
        newPages.push(currentPageRows);
        currentPageRows = [];
        currentHeight = 0;
        isPage1 = false;
      }

      currentPageRows.push({ ...field, originalIndex: idx });
      currentHeight += rowHeight;
    });

    if (currentPageRows.length > 0) {
      newPages.push(currentPageRows);
    }

    // --- BALANCING LOGIC FOR LAST TWO PAGES (Orphan Prevention) ---
    // If we have at least 2 pages, and the last page has fewer than 3 rows,
    // we move the minimum number of rows required from the second-to-last page
    // to the last page, provided the second-to-last page is left with at least 3 rows.
    if (newPages.length >= 2) {
      const lastPageIdx = newPages.length - 1;
      const prevPageIdx = lastPageIdx - 1;

      const lastPage = newPages[lastPageIdx];
      const prevPage = newPages[prevPageIdx];

      if (lastPage.length < 8) {
        const targetMin = 3;
        const deficit = targetMin - lastPage.length;

        // We can only pull rows from prevPage if it leaves at least targetMin rows on prevPage
        const maxTake = prevPage.length - targetMin;
        const toTake = Math.min(deficit, maxTake);

        if (toTake > 0) {
          const pulledRows = prevPage.slice(-toTake);
          newPages[prevPageIdx] = prevPage.slice(0, -toTake);
          newPages[lastPageIdx] = [...pulledRows, ...lastPage];
        }
      }
    }

    console.log("[Pagination Diagnostic] Final pages layout:", newPages.map((p, i) => `Page ${i + 1}: ${p.length} rows, index range ${p[0]?.originalIndex + 1} - ${p[p.length - 1]?.originalIndex + 1}`));
    setPages(newPages);
  }, [rawFields, isOffscreen]);

  // ✅ STEP 2: Conditional visibility check sits safely below all hook declarations
  if (!isOffscreen && !isOpen) return null;

  if (isOffscreen) {
    return (
      <div ref={componentRef} className="print-container bg-slate-100 flex flex-col gap-6">
        <style
          dangerouslySetInnerHTML={{
            __html: `
              .print-container .print-table {
                width: 100% !important;
                border-collapse: collapse !important;
              }
              .print-container .print-table th,
              .print-container .print-table td {
                border: 1px solid #000000 !important;
                padding: 6px 8px !important;
                font-size: 10pt !important;
                color: #000000 !important;
              }
              .print-container .print-table thead tr {
                background-color: #f1f5f9 !important;
              }
              .print-container .print-table tr {
                page-break-inside: avoid !important;
              }
            `
          }}
        />

        {/* Hidden measuring layer */}
        <div
          ref={measureRef}
          style={{
            position: "absolute",
            left: "-9999px",
            visibility: "hidden",
            width: "180mm",
            padding: "0px",
            boxSizing: "border-box",
            fontFamily: "Inter, system-ui, -apple-system, sans-serif"
          }}
        >
          <div ref={headerRef} className="mb-6 border-b-4 border-slate-800 pb-3">
            <div className="flex justify-between items-end">
              <div>
                <h1 className="text-2xl font-extrabold tracking-wide text-slate-900 uppercase">
                  FIELD SURVEY
                </h1>
                <p className="text-xs tracking-[4px] uppercase text-slate-700 font-medium">
                  Marine Cargo Claim
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm uppercase tracking-[4px] text-slate-700">
                  Claim Ref
                </div>
                <div className="text-lg font-semibold text-slate-900">
                  {referenceNo}
                </div>
              </div>
            </div>
          </div>
          <h2 ref={titleRef} className="text-center text-xl font-extrabold tracking-[10px] uppercase mb-5">
            GENERAL INFORMATION
          </h2>
         <table className="w-full border-collapse border border-slate-300 print-table text-xs font-sans"
         style={{ width: "100%",tableLayout: "fixed"}}>
            <thead ref={theadRef}>
              <tr className="bg-slate-100 text-slate-700 font-bold uppercase tracking-wider text-[11px] border-b border-slate-300">
                <th className="py-2 px-3 w-14 text-center border border-slate-300 bg-slate-200/60 font-black">
                  Sr
                </th>
                <th className="py-2 px-4 text-left border border-slate-300">
                  Field
                </th>
                <th className="py-2 px-4 text-left border border-slate-300">
                  Value
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {rawFields.map((field, idx) => {
                const valString = field.value ? String(field.value).trim() : "";
                const isPresent = valString !== "";
                return (
                  <tr
                    key={idx}
                    ref={(el) => {
                      if (el) rowsRef.current[idx] = el;
                    }}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-2 px-3 text-center border border-slate-200 bg-slate-50/50 font-bold text-slate-500 w-14 select-none">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-4 border border-slate-200 font-bold text-slate-700 uppercase tracking-wide text-[10px] w-5/12">
                      {field.name}
                    </td>
                    <td
                      className={`py-2 px-4 border border-slate-200 w-6/12 break-words ${isPresent ? "font-semibold text-slate-900" : "text-slate-400 italic font-normal"
                        }`}
                    >
                      {isPresent ? valString : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Real, paginated pages */}
        {pages.map((pageRows, pageIdx) => {
          const isFirstPage = pageIdx === 0;
          return (
            <div
              key={pageIdx}
              className="a4-page bg-white shadow-lg print:shadow-none"
              style={{
                width: "210mm",
                minHeight: "297mm",
                boxSizing: "border-box",
                padding: "6mm",
                backgroundColor: "#ffffff",
                fontFamily: "Inter, system-ui, -apple-system, sans-serif"}}
            >
              {/* Header and Title only on page 1 */}
              {isFirstPage && (
                <>
                  <div className="mb-6 border-b-4 border-slate-800 pb-3">
                    <div className="flex justify-between items-end">
                      <div>
                        <h1 className="text-2xl font-extrabold tracking-wide text-slate-900 uppercase">
                          FIELD SURVEY
                        </h1>
                        <p className="text-xs tracking-[4px] uppercase text-slate-700 font-medium">
                          Marine Cargo Claim
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm uppercase tracking-[4px] text-slate-700">
                          Claim Ref
                        </div>
                        <div className="text-lg font-semibold text-slate-900">
                          {referenceNo}
                        </div>
                      </div>
                    </div>
                  </div>
                  <h2 className="text-center text-xl font-extrabold tracking-[10px] uppercase mb-5">
                    GENERAL INFORMATION
                  </h2>
                </>
              )}

              <table className="w-full border-collapse border border-slate-300 print-table text-xs font-sans"
              style={{ width: "100%", tableLayout: "fixed"}}
              >
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-bold uppercase tracking-wider text-[11px] border-b border-slate-300">
                    <th className="py-2 px-3 w-14 text-center border border-slate-300 bg-slate-200/60 font-black">
                      Sr
                    </th>
                    <th className="py-2 px-4 text-left border border-slate-300">
                      Field
                    </th>
                    <th className="py-2 px-4 text-left border border-slate-300">
                      Value
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800">
                  {pageRows.map((field, rowIdx) => {
                    const valString = field.value ? String(field.value).trim() : "";
                    const isPresent = valString !== "";
                    return (
                      <tr key={rowIdx} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2 px-3 text-center border border-slate-200 bg-slate-50/50 font-bold text-slate-500 w-14 select-none">
                          {field.originalIndex + 1}
                        </td>
                        <td className="py-2 px-4 border border-slate-200 font-bold text-slate-700 uppercase tracking-wide text-[10px] w-5/12">
                          {field.name}
                        </td>
                        <td
                          className={`py-2 px-4 border border-slate-200 w-6/12 break-words ${isPresent ? "font-semibold text-slate-900" : "text-slate-400 italic font-normal"
                            }`}
                        >
                          {isPresent ? valString : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Dynamic Style Overlay Injector to ensure crisp margins and borders in printed versions */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
      @page {
        size: A4 portrait;
        margin: 15mm;
      }

      @media print {

        body * {
          visibility: hidden !important;
        }

        .print-container,
        .print-container * {
          visibility: visible !important;
        }

        .print-container {
          position: static !important;
          width: 100% !important;
          margin: 0 !important;
          padding: 0 !important;
          box-sizing: border-box !important;
        }

        .print-table {
          width: 100% !important;
          border-collapse: collapse !important;
        }

        .print-table thead {
          display: table-header-group !important;
        }

        .print-table tfoot {
          display: table-footer-group !important;
        }

        .print-table tr {
          page-break-inside: avoid !important;
        }

        .print-table th,
        .print-table td {
          border: 1px solid #000 !important;
          padding: 6px 8px !important;
          font-size: 10pt !important;
          color: #000 !important;
        }

        .print-hide-btn {
          display: none !important;
        }
      }
    `,
        }}
      />

      {/* Backdrop overlay background shadow box screen */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity print-hide-btn"
        onClick={onClose}
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10 print:pl-0">
        <div className="w-screen max-w-2xl bg-white shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-300 print:shadow-none print:w-full">
          {/* Sidebar Top Banner controls */}
          <div className="p-4 bg-[#2c3e50] text-white flex justify-between items-center shadow-md flex-shrink-0 print-hide-btn">
            <div>
              <h3 className="font-bold text-sm uppercase tracking-wider">
                📊 Excel Replica Grid ({rawFields.length} Rows)
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-full hover:bg-slate-700 transition-colors outline-none border-0 text-white/80 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Core Grid Matrix Printable Container View Box Section */}
          <div
            ref={componentRef}
            className="flex-1 overflow-y-auto p-4 bg-white print-container"
          >
            {/* ===== PDF HEADER ===== */}

            <div className="mb-6 border-b-4 border-slate-800 pb-3">
              <div className="flex justify-between items-end">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-wide text-slate-900 uppercase">
                    FIELD SURVEY
                  </h1>

                  <p className="text-xs tracking-[4px] uppercase text-slate-700 font-medium">
                    Marine Cargo Claim
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-sm uppercase tracking-[4px] text-slate-700">
                    Claim Ref
                  </div>

                  <div className="text-lg font-semibold text-slate-900">
                    {referenceNo}
                  </div>
                </div>
              </div>
            </div>

            <h2 className="text-center text-xl font-extrabold tracking-[10px] uppercase mb-5">
              GENERAL INFORMATION
            </h2>
            <table  className="w-full border-collapse border border-slate-300 print-table text-xs font-sans"
             style={{  width: "100%",  tableLayout: "fixed"}}
            >
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-bold uppercase tracking-wider text-[11px] border-b border-slate-300">
                  <th className="py-2 px-3 w-14 text-center border border-slate-300 bg-slate-200/60 font-black">
                    Sr
                  </th>
                  <th className="py-2 px-4 text-left border border-slate-300">
                    Field
                  </th>
                  <th className="py-2 px-4 text-left border border-slate-300">
                    Value
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                {rawFields.map((field, idx) => {
                  const valString = field.value
                    ? String(field.value).trim()
                    : "";
                  const isPresent = valString !== "";

                  return (
                    <tr
                      key={idx}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-2 px-3 text-center border border-slate-200 bg-slate-50/50 font-bold text-slate-500 w-14 select-none">
                        {idx + 1}
                      </td>
                      <td className="py-2 px-4 border border-slate-200 font-bold text-slate-700 uppercase tracking-wide text-[10px] w-5/12">
                        {field.name}
                      </td>
                      <td
                        className={`py-2 px-4 border border-slate-200 w-6/12 break-words ${isPresent ? "font-semibold text-slate-900" : "text-slate-400 italic font-normal"}`}
                      >
                        {isPresent ? valString : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Action Operations Footer Controls */}
          <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 flex-shrink-0 print-hide-btn">
            {/* Cancel/Dismiss View Card Button */}
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-200 rounded shadow-sm transition-colors border border-slate-200 bg-white uppercase tracking-wider"
            >
              Close Viewer
            </button>
            {/* 🎯 THE FUNCTIONAL PDF / PRINT TRIGGER BUTTON */}
            {/* <button
              type="button"
              onClick={handlePrint}
              className="px-6 py-1.5 text-xs font-bold bg-[#2c3e50] hover:bg-[#1a2530] text-white rounded shadow-sm transition-colors border-0 outline-none uppercase tracking-wider flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" /> Print / Save as PDF
            </button> */}
          </div>
        </div>
      </div>
    </div>
  );
});

MarineReportMetadataSidebar.displayName = "MarineReportMetadataSidebar";
