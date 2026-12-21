import React from "react";
import { useSelector } from "react-redux";
import { AutoResizeTextarea } from "../../components/ui/auto-resize-textarea";
import {
  assessmentFieldData,
  type AssessmentFieldData,
} from "../../MISC_DUMMY_DATA/AssessmentPageDummyData";
import { RootState } from "../../store/store";
import { generatePdfFromElement } from "../helperFunction/pdfGenerator";

interface AssessmentPageProps {
  fieldData?: AssessmentFieldData;
  currentFocusedElement: HTMLElement | null;
  onFocus: (element: HTMLElement | null) => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFormatUpdate: (element: HTMLElement) => void;
  readOnly?: boolean;
}

export interface AssessmentPageRef {
  generatePdfBase64: () => Promise<string>;
  getMergedFieldData: () => AssessmentFieldData; // Expose merged field data for PDF generation
}

const AssessmentPageNew: React.FC<AssessmentPageProps> = React.memo(
  React.forwardRef<AssessmentPageRef, AssessmentPageProps>(
    (
      {
        fieldData = assessmentFieldData,
        currentFocusedElement,
        onFocus,
        onFieldChange,
        onFormatUpdate,
        readOnly = false,
      },
      ref,
    ) => {
      // Get Redux state data
      const incidentFormData = useSelector(
        (state: RootState) => state.incidentDetail.formData,
      );

      // Track local edits - these override both Redux and prop data
      const [localEdits, setLocalEdits] = React.useState<
        Partial<AssessmentFieldData>
      >({});
const [focusedCurrencyField, setFocusedCurrencyField] =
  React.useState<string | null>(null);

      console.log("[AssessmentPageNew] Component rendering");
      console.log(
        "[AssessmentPageNew] Incident Form Data from Redux:",
        incidentFormData,
      );
      console.log("[AssessmentPageNew] Local edits:", localEdits);

      // Helper function to format date to DD/MM/YYYY
      const formatDate = (dateString: string): string => {
        if (!dateString) return "";

        console.log("[AssessmentPageNew] Formatting date:", dateString);

        // Check if already in DD/MM/YYYY format
        if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
          console.log("[AssessmentPageNew] Date already in DD/MM/YYYY format");
          return dateString;
        }

        // Try to parse various date formats
        let date: Date | null = null;

        // Try YYYY-MM-DD format
        if (/^\d{4}-\d{2}-\d{2}/.test(dateString)) {
          date = new Date(dateString);
        }
        // Try ISO format
        else if (dateString.includes("T")) {
          date = new Date(dateString);
        }
        // Try MM/DD/YYYY format
        else if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
          const [month, day, year] = dateString.split("/");
          date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        }

        if (date && !isNaN(date.getTime())) {
          const day = String(date.getDate()).padStart(2, "0");
          const month = String(date.getMonth() + 1).padStart(2, "0");
          const year = date.getFullYear();
          const formatted = `${day}/${month}/${year}`;
          console.log("[AssessmentPageNew] Formatted date to:", formatted);
          return formatted;
        }

        console.log(
          "[AssessmentPageNew] Could not format date, returning original",
        );
        return dateString;
      };

      // Merge Redux data with field data - Priority: localEdits > fieldData prop (GET API) > Redux > default
      const mergedFieldData: AssessmentFieldData = React.useMemo(() => {
        console.log("[AssessmentPageNew] Creating merged field data");
        console.log(
          "[AssessmentPageNew] Priority: localEdits > fieldData prop (GET API) > Redux state > default",
        );

        const merged = { ...assessmentFieldData }; // Start with default data

        // First, apply Redux data if available (lowest priority after defaults)
        if (incidentFormData) {
          console.log(
            "[AssessmentPageNew] Merging incident form data from Redux",
          );

          // 1. Name of Doctor
          if (incidentFormData.doctorName) {
            merged["doctor-name"] = incidentFormData.doctorName;
            console.log(
              "[AssessmentPageNew] Set doctor-name from Redux:",
              incidentFormData.doctorName,
            );
          }

          // 2. Disease Start on
          if (incidentFormData.diseaseStartOn) {
            merged["disease-start-date"] = incidentFormData.diseaseStartOn;
            console.log(
              "[AssessmentPageNew] Set disease-start-date from Redux:",
              incidentFormData.diseaseStartOn,
            );
          }

          // 3. Treatment Details
          if (incidentFormData.treatmentDetails) {
            merged["treatment-details"] = incidentFormData.treatmentDetails;
            console.log(
              "[AssessmentPageNew] Set treatment-details from Redux:",
              incidentFormData.treatmentDetails,
            );
          }

          // 4. Post-Mortem held by
          if (incidentFormData.postMortemHeldBy) {
            merged["postmortem-by"] = incidentFormData.postMortemHeldBy;
            console.log(
              "[AssessmentPageNew] Set postmortem-by from Redux:",
              incidentFormData.postMortemHeldBy,
            );
          }

          // 5. Date & Time (Death)
          if (incidentFormData.dateTimeDeath) {
            merged["death-datetime"] = incidentFormData.dateTimeDeath;
            console.log(
              "[AssessmentPageNew] Set death-datetime from Redux:",
              incidentFormData.dateTimeDeath,
            );
          }

          // 7. Post-Mortem held
          if (incidentFormData.postMortemHeld) {
            merged["postmortem-datetime"] = incidentFormData.postMortemHeld;
            console.log(
              "[AssessmentPageNew] Set postmortem-datetime from Redux:",
              incidentFormData.postMortemHeld,
            );
          }

          // 8. TAG NO
          if (incidentFormData.identificationTagNo) {
            merged["tag-no"] = incidentFormData.identificationTagNo;
            console.log(
              "[AssessmentPageNew] Set tag-no from Redux:",
              incidentFormData.identificationTagNo,
            );
          }

          // 9. BREED
          if (incidentFormData.breed) {
            merged["breed"] = incidentFormData.breed;
            console.log(
              "[AssessmentPageNew] Set breed from Redux:",
              incidentFormData.breed,
            );
          }

          // 10. AGE
          if (incidentFormData.age) {
            merged["age"] = incidentFormData.age;
            console.log(
              "[AssessmentPageNew] Set age from Redux:",
              incidentFormData.age,
            );
          }

          // 11. COLOUR
          if (incidentFormData.colour) {
            merged["colour"] = incidentFormData.colour;
            console.log(
              "[AssessmentPageNew] Set colour from Redux:",
              incidentFormData.colour,
            );
          }

          // 12. HORNS
          if (incidentFormData.horns) {
            merged["horns"] = incidentFormData.horns;
            console.log(
              "[AssessmentPageNew] Set horns from Redux:",
              incidentFormData.horns,
            );
          }

          // 13. MARKS
          if (incidentFormData.marks) {
            merged["marks"] = incidentFormData.marks;
            console.log(
              "[AssessmentPageNew] Set marks from Redux:",
              incidentFormData.marks,
            );
          }

          // 14. Condition
          if (incidentFormData.condition) {
            merged["condition"] = incidentFormData.condition;
            console.log(
              "[AssessmentPageNew] Set condition from Redux:",
              incidentFormData.condition,
            );
          }

          // 15. TAG INTACT
          if (incidentFormData.identificationTagIntact) {
            merged["tag-intact"] = incidentFormData.identificationTagIntact;
            console.log(
              "[AssessmentPageNew] Set tag-intact from Redux:",
              incidentFormData.identificationTagIntact,
            );
          }

          // Note: Milk fields (16-18) are displayed directly from Redux in the table cells
          // They don't need to be merged into mergedFieldData since they're accessed directly
          if (incidentFormData.milkAtStart) {
            console.log(
              "[AssessmentPageNew] Milk at start available from Redux:",
              incidentFormData.milkAtStart,
            );
          }

          if (incidentFormData.milk2MonthBefore) {
            console.log(
              "[AssessmentPageNew] Milk 2-month before available from Redux:",
              incidentFormData.milk2MonthBefore,
            );
          }

          if (incidentFormData.milkAtDeath) {
            console.log(
              "[AssessmentPageNew] Milk at death available from Redux:",
              incidentFormData.milkAtDeath,
            );
          }

          // 19. VALUATION AT DEATH
          if (incidentFormData.valuationByDoctor) {
            merged["valuation-death"] = incidentFormData.valuationByDoctor;
            console.log(
              "[AssessmentPageNew] Set valuation-death from Redux:",
              incidentFormData.valuationByDoctor,
            );
          }

          // 20. MARKET VALUE
          if (incidentFormData.marketValueAtLoss) {
            merged["market-value"] = incidentFormData.marketValueAtLoss;
            console.log(
              "[AssessmentPageNew] Set market-value from Redux:",
              incidentFormData.marketValueAtLoss,
            );
          }

          // NEW: Value at Commencement - from relevantSumInsured
          if (incidentFormData.relevantSumInsured) {
            merged["value-commencement"] = incidentFormData.relevantSumInsured;
            console.log(
              "[AssessmentPageNew] Set value-commencement from Redux (relevantSumInsured):",
              incidentFormData.relevantSumInsured,
            );
          }

          // NEW: Market Value (At Death) - also from marketValueAtLoss
          if (incidentFormData.marketValueAtLoss) {
            merged["market-value-death"] = incidentFormData.marketValueAtLoss;
            console.log(
              "[AssessmentPageNew] Set market-value-death from Redux (marketValueAtLoss):",
              incidentFormData.marketValueAtLoss,
            );
          }

          // Health Certificate Date - treat as string (no formatting)
          if (incidentFormData.healthCertificateDate) {
            merged["health-cert-date"] = incidentFormData.healthCertificateDate;
            console.log(
              "[AssessmentPageNew] Set health-cert-date from Redux:",
              merged["health-cert-date"],
            );
          }

          // Health Certificate Number
          if (incidentFormData.healthCertificateNo) {
            merged["health-cert-number"] = incidentFormData.healthCertificateNo;
            console.log(
              "[AssessmentPageNew] Set health-cert-number from Redux:",
              incidentFormData.healthCertificateNo,
            );
          }

          // Value in Health Certificate
          if (incidentFormData.valueInHealthCertificate) {
            merged["health-cert-value"] =
              incidentFormData.valueInHealthCertificate;
            console.log(
              "[AssessmentPageNew] Set health-cert-value from Redux:",
              incidentFormData.valueInHealthCertificate,
            );
          }

          // Cause of Death
          if (incidentFormData.causeOfLossByDoctor) {
            merged["cause-death-text"] = incidentFormData.causeOfLossByDoctor;
            console.log(
              "[AssessmentPageNew] Set cause-death-text from Redux:",
              incidentFormData.causeOfLossByDoctor,
            );
          }
        }

        // Second, apply fieldData prop (GET API data) - this overwrites Redux data (higher priority)
        console.log(
          "[AssessmentPageNew] Merging fieldData prop (GET API data)",
        );
        Object.keys(fieldData).forEach((key) => {
          const value = fieldData[key as keyof AssessmentFieldData];
          // Only overwrite if the GET API has actual data (not empty string or default value)
          if (
            value &&
            value !== assessmentFieldData[key as keyof AssessmentFieldData]
          ) {
            merged[key as keyof AssessmentFieldData] = value;
            console.log("[AssessmentPageNew] Set", key, "from GET API:", value);
          }
        });

        // Finally, apply local edits (highest priority)
        Object.keys(localEdits).forEach((key) => {
          const value = localEdits[key as keyof AssessmentFieldData];
          if (value !== undefined) {
            merged[key as keyof AssessmentFieldData] = value;
            console.log(
              "[AssessmentPageNew] Applied local edit for",
              key,
              ":",
              value,
            );
          }
        });

        console.log("[AssessmentPageNew] Final merged field data:", merged);
        return merged;
      }, [fieldData, incidentFormData, localEdits]);

      // Handle field changes - update both local state and notify parent
      const handleLocalFieldChange = React.useCallback(
        (fieldId: string, value: string) => {
          console.log(
            "[AssessmentPageNew] Field changed:",
            fieldId,
            "=",
            value,
          );

          // Update local edits
          setLocalEdits((prev) => ({
            ...prev,
            [fieldId]: value,
          }));

          // Also notify parent component
          onFieldChange(fieldId, value);
        },
        [onFieldChange],
      );

      // Helper function to extract numeric value from text
      const extractNumericValue = (text: string): number => {
        if (!text) return 0;

        console.log("[AssessmentPageNew] Extracting numeric value from:", text);

        // Remove all non-numeric characters except dot and minus
        // This handles: ₹1000, ₹1,000, RS 1000, etc.
        const cleaned = text.replace(/[^\d.-]/g, "");
        console.log("[AssessmentPageNew] Cleaned value:", cleaned);

        const numericValue = parseFloat(cleaned) || 0;
        console.log("[AssessmentPageNew] Numeric value:", numericValue);

        return numericValue;
      };
// Format amount in Indian currency format
const formatCurrency = (value: string | number | undefined) => {
if (value === undefined || value === null || value === "") return "₹ 0.00";

  const numericValue = extractNumericValue(String(value));

  return `₹ ${numericValue.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

// Common props for all currency inputs
const getCurrencyInputProps = (fieldId: string) => ({
  value:
    focusedCurrencyField === fieldId
      ? String(
          mergedFieldData[fieldId as keyof AssessmentFieldData] ?? ""
        ).replace(/[^\d.-]/g, "")
      : formatCurrency(
          mergedFieldData[fieldId as keyof AssessmentFieldData]
        ),

  onFocus: () => setFocusedCurrencyField(fieldId),

  onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/[^\d.-]/g, "");
    handleLocalFieldChange(fieldId, rawValue);
  },

  onBlur: () => {
    setFocusedCurrencyField(null);
  },
});
     
      // Auto-calculate NET LOSS (Assessed)
      // Formula: NET LOSS = B - C - D - E
      React.useEffect(() => {
        const valuationAtDeath = extractNumericValue(
          mergedFieldData["market-value-death"] || "",
        );

        const grossLoss = extractNumericValue(
          mergedFieldData["gross-loss"] || "",
        );

        const deductionPTD = extractNumericValue(
          mergedFieldData["deduction-ptd"] || "",
        );

        const lessExcess = extractNumericValue(
          mergedFieldData["less-excess"] || "",
        );

        const netLoss =
          grossLoss - deductionPTD - lessExcess;

        const currentNetLoss = extractNumericValue(
          mergedFieldData["net-loss"] || "",
        );

        if (netLoss !== currentNetLoss) {
          const formattedNetLoss = netLoss.toString();

          setLocalEdits((prev) => ({
            ...prev,
            "net-loss": formattedNetLoss,
          }));

          onFieldChange("net-loss", formattedNetLoss);
        }
      }, [
        mergedFieldData["market-value-death"],
        mergedFieldData["gross-loss"],
        mergedFieldData["deduction-ptd"],
        mergedFieldData["less-excess"],
      ]);



      // Auto-calculate Point B: Market Value (At Death)
      // Formula: Lower of Valuation at Death and Market Value by Surveyor
      React.useEffect(() => {
        const valuationAtDeath = extractNumericValue(
          mergedFieldData["valuation-death"] || "",
        );

        const marketValueAtLoss = extractNumericValue(
          mergedFieldData["market-value"] || "",
        );

        // Calculate only when both values are available
        if (valuationAtDeath > 0 && marketValueAtLoss > 0) {
          const marketValueAtDeath = Math.min(
            valuationAtDeath,
            marketValueAtLoss,
          );

          const currentMarketValueAtDeath = extractNumericValue(
            mergedFieldData["market-value-death"] || "",
          );

          if (marketValueAtDeath !== currentMarketValueAtDeath) {
            const formattedMarketValueAtDeath =
              marketValueAtDeath.toString();

            setLocalEdits((prev) => ({
              ...prev,
              "market-value-death": formattedMarketValueAtDeath,
            }));

            onFieldChange(
              "market-value-death",
              formattedMarketValueAtDeath,
            );
          }
        }
      }, [
        mergedFieldData["valuation-death"],
        mergedFieldData["market-value"],
      ]);

      // Auto-calculate GROSS LOSS CONSIDERED whenever dependent fields change
      // Formula: GROSS LOSS = Lower of (Value at Commencement and Market Value At Death)
      React.useEffect(() => {
        console.log(
          "[AssessmentPageNew] ========== GROSS LOSS CALCULATION ==========",
        );

        const valueAtCommencement = extractNumericValue(
          mergedFieldData["value-commencement"] || "",
        );
        const marketValueAtDeath = extractNumericValue(
          mergedFieldData["market-value-death"] || "",
        );

        console.log("[AssessmentPageNew] Calculation inputs:");
        console.log(
          "[AssessmentPageNew] - Value at Commencement:",
          valueAtCommencement,
          "(from:",
          mergedFieldData["value-commencement"],
          ")",
        );
        console.log(
          "[AssessmentPageNew] - Market Value (At Death):",
          marketValueAtDeath,
          "(from:",
          mergedFieldData["market-value-death"],
          ")",
        );

        // Calculate GROSS LOSS as the lower of the two values
        // Only calculate if both values are available (greater than 0)
        let grossLoss = 0.00;
        // if (valueAtCommencement > 0 && marketValueAtDeath > 0) {
        //   grossLoss = Math.min(valueAtCommencement, marketValueAtDeath);
        // } else if (valueAtCommencement > 0) {
        //   grossLoss = valueAtCommencement;
        // } else if (marketValueAtDeath > 0) {
        //   grossLoss = marketValueAtDeath;
        // }

        console.log(
          "[AssessmentPageNew] Calculated GROSS LOSS (lower of two):",
          grossLoss,
        );

        // Update GROSS LOSS field if the calculated value is different
        const currentGrossLoss = extractNumericValue(
          mergedFieldData["gross-loss"] || "",
        );

        if (grossLoss !== currentGrossLoss) {
          console.log(
            "[AssessmentPageNew] ✓ Updating GROSS LOSS field from",
            currentGrossLoss,
            "to",
            grossLoss,
          );
          const formattedGrossLoss = grossLoss.toString();

          // Update local state
          setLocalEdits((prev) => ({
            ...prev,
            "gross-loss": formattedGrossLoss,
          }));

          // Notify parent
          onFieldChange("gross-loss", formattedGrossLoss);
        } else {
          console.log(
            "[AssessmentPageNew] GROSS LOSS unchanged, skipping update",
          );
        }

        console.log(
          "[AssessmentPageNew] =================================================",
        );
      }, [
        mergedFieldData["value-commencement"],
        mergedFieldData["market-value-death"],
      ]);

      // Sync merged data to parent only once on mount (when Redux data first loads)
      const hasSyncedRef = React.useRef(false);
      React.useEffect(() => {
        if (!hasSyncedRef.current && incidentFormData) {
          console.log(
            "[AssessmentPageNew] Initial sync of Redux data to parent",
          );
          // Sync all Redux-derived fields to parent
          Object.keys(mergedFieldData).forEach((key) => {
            const value = mergedFieldData[key as keyof AssessmentFieldData];
            if (
              value &&
              value !== assessmentFieldData[key as keyof AssessmentFieldData]
            ) {
              onFieldChange(key, value);
            }
          });
          hasSyncedRef.current = true;
        }
      }, [incidentFormData]); // Only run when incidentFormData becomes available

      // Helper function for input styling
      const inputStyle = {
        width: "100%",
        padding: "3px 5px",
        border: "1px solid #d0d0d0",
        borderRadius: "1px",
        fontSize: "13px",
        fontFamily: "Roboto, sans-serif",
        backgroundColor: "#fff",
      };

      const tableInputStyle = {
        border: "none",
        width: "100%",
        background: "transparent",
        padding: "0",
        fontSize: "13px",
        fontFamily: "Roboto, sans-serif",
      };

      // Helper to determine if field has value or is default/dummy data
      const isFieldEmpty = (fieldId: string) => {
        const value = mergedFieldData[fieldId as keyof AssessmentFieldData];
        const defaultValue =
          assessmentFieldData[fieldId as keyof AssessmentFieldData];
        return !value || value === defaultValue;
      };

      // Attach ref to the root element for PDF generation
      const rootRef = React.useRef<HTMLDivElement>(null);
      React.useImperativeHandle(
        ref,
        () => ({
          generatePdfBase64: async () => {
            console.log("[AssessmentPageNew] === PDF GENERATION START ===");
            console.log(
              "[AssessmentPageNew] Step 1: Temporarily replacing form elements with static text",
            );

            // Get the container element
            const container = document.querySelector('[data-tab="assessment"]');
            if (!container) {
              throw new Error("Assessment container not found");
            }

            // Store original elements to restore later
            const replacements: Array<{
              parent: Node;
              element: HTMLElement;
              nextSibling: Node | null;
              placeholder: HTMLElement;
            }> = [];

            try {
              // Find all inputs, selects, and textareas and replace them with spans
              const inputs = container.querySelectorAll(
                "input, select, textarea",
              );
              console.log(
                `[AssessmentPageNew] Found ${inputs.length} form elements to replace`,
              );

              inputs.forEach((input) => {
                const element = input as
                  | HTMLInputElement
                  | HTMLSelectElement
                  | HTMLTextAreaElement;
                const value = element.value || "";
                const parent = element.parentNode;
                const nextSibling = element.nextSibling;

                if (!parent) return;

                // Create a span with the same styling
                const span = document.createElement("span");
                span.textContent = value;

                // Copy computed styles
                const computedStyle = window.getComputedStyle(element);
                span.style.fontFamily = computedStyle.fontFamily;
                span.style.fontSize = computedStyle.fontSize;
                span.style.fontWeight = computedStyle.fontWeight;
                span.style.color = computedStyle.color;
                span.style.padding = computedStyle.padding;
                span.style.display = "inline-block";
                span.style.verticalAlign = "middle";
                span.style.lineHeight = "1.2";
                span.style.minHeight = computedStyle.height;
                span.style.textAlign = computedStyle.textAlign;
                span.style.fontStyle = computedStyle.fontStyle;
                span.className = element.className;

                // Actually remove the element and insert the span
                parent.removeChild(element);
                parent.insertBefore(span, nextSibling);

                replacements.push({
                  parent,
                  element: element as HTMLElement,
                  nextSibling,
                  placeholder: span,
                });
              });

              console.log(
                "[AssessmentPageNew] Step 2: Generating PDF with static content",
              );

              // Use the reusable PDF generator function
              const result = await generatePdfFromElement({
                element: '[data-tab="assessment"]',
                scale: 2,
                quality: 0.95,
                margins: { top: 8, right: 8, bottom: 8, left: 8 },
                orientation: "p",
                format: "a4",
                enableLogging: true,
                logPrefix: "[AssessmentPageNew]",
              });

              console.log(
                "[AssessmentPageNew] PDF generation completed using helper function",
              );
              console.log("[AssessmentPageNew] Result:", {
                fileSizeKB: result.fileSizeKB,
                fileSizeMB: result.fileSizeMB,
                pageCount: result.pageCount,
              });

              return result.base64;
            } finally {
              // Restore original elements
              console.log(
                "[AssessmentPageNew] Step 3: Restoring original form elements",
              );
              replacements.forEach(
                ({ parent, element, nextSibling, placeholder }) => {
                  parent.removeChild(placeholder);
                  parent.insertBefore(element, nextSibling);
                },
              );
              console.log(
                "[AssessmentPageNew] === PDF GENERATION COMPLETE ===",
              );
            }
          },
          getMergedFieldData: () => {
            console.log(
              "[AssessmentPageNew] getMergedFieldData called - returning current merged data",
            );
            console.log(
              "[AssessmentPageNew] Merged field data:",
              mergedFieldData,
            );
            return mergedFieldData;
          },
        }),
        [mergedFieldData],
      );

      return (
        <div
          className="w-full relative"
          data-tab="assessment"
          style={{
            fontFamily: "Times New Roman, serif",
            lineHeight: "1.3",
            color: "#000",
          }}
          ref={rootRef}
        >
          {/* PDF-specific CSS fixes for html2canvas rendering */}
          <style
            dangerouslySetInnerHTML={{
              __html: `
          /* Fix for html2canvas: ensure inputs render properly in PDF */
          [data-tab="assessment"] input,
          [data-tab="assessment"] select,
          [data-tab="assessment"] textarea {
            -webkit-appearance: none;
            -moz-appearance: none;
            appearance: none;
            vertical-align: middle !important;
            line-height: 1 !important;
            display: inline-block !important;
          }
          
          /* Fix table cell alignment for PDF */
          [data-tab="assessment"] table td {
            vertical-align: middle !important;
          }
          
          /* Ensure input text aligns properly */
          [data-tab="assessment"] table input,
          [data-tab="assessment"] table textarea {
            margin: 0 !important;
            transform: translateY(0) !important;
            vertical-align: middle !important;
          }
          
          /* Fix select dropdown rendering */
          [data-tab="assessment"] select {
            background-image: none !important;
            padding-right: 8px !important;
          }
          
          /* Ensure borders render properly */
          [data-tab="assessment"] table,
          [data-tab="assessment"] table td,
          [data-tab="assessment"] table tr {
            border-collapse: collapse !important;
            border-style: solid !important;
          }
        `,
            }}
          />
          <fieldset
            disabled={readOnly}
            style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}
          >
            {/* Page Header */}
            <div className="flex justify-between items-center mb-[8px]">
              <div></div>
              <div
                className="text-[18px]"
                style={{
                  fontFamily: "Times New Roman, serif",
                  fontWeight: "bold",
                  textAlign: "right",
                }}
              >
                ASSESSMENT
              </div>
            </div>

            {/* Section I: Health Certificate Details */}
            <div className="mb-[12px] relative">
              <div
                className="text-[14px] mb-[3px]"
                style={{
                  color: "#000",
                  fontWeight: "bold",
                  fontFamily: "Times New Roman, serif",
                }}
              >
                6. I. DETAILS AS PER HEALTH CERTIFICATE
              </div>
              <div className="p-0">
                {/* Health Certificate Date */}
                <div className="flex min-h-[20px] mb-[2px]">
                  <div
                    className="flex-1 p-[2px_8px] flex items-center"
                    style={{
                      fontFamily: "Roboto Condensed, sans-serif",
                      fontSize: "13px",
                    }}
                  >
                    a. Health Certificate Date
                  </div>
                  <div className="flex-[2] p-[1px_8px] flex items-center">
                    <input
                      type="text"
                      value={mergedFieldData["health-cert-date"] || ""}
                      onChange={(e) =>
                        handleLocalFieldChange(
                          "health-cert-date",
                          e.target.value,
                        )
                      }
                      style={inputStyle}
                    />
                  </div>
                </div>

                {/* Health Certificate Number */}
                <div className="flex min-h-[20px] mb-[2px]">
                  <div
                    className="flex-1 p-[2px_8px] flex items-center"
                    style={{
                      fontFamily: "Roboto Condensed, sans-serif",
                      fontSize: "13px",
                    }}
                  >
                    b. Health Certificate (Number)
                  </div>
                  <div className="flex-[2] p-[1px_8px] flex items-center">
                    <input
                      type="text"
                      value={mergedFieldData["health-cert-number"] || ""}
                      onChange={(e) =>
                        handleLocalFieldChange(
                          "health-cert-number",
                          e.target.value,
                        )
                      }
                      placeholder="Enter certificate number"
                      style={inputStyle}
                    />
                  </div>
                </div>

                {/* Value in Health Certificate */}
                <div className="flex min-h-[20px] mb-[2px]">
                  <div
                    className="flex-1 p-[2px_8px] flex items-center"
                    style={{
                      fontFamily: "Roboto Condensed, sans-serif",
                      fontSize: "13px",
                    }}
                  >
                    c. Value in Health Certificate
                  </div>
                  <div className="flex-[2] p-[1px_8px] flex items-center">
                    <input
                      type="text"
                      value={mergedFieldData["health-cert-value"] || ""}
                      onChange={(e) =>
                        handleLocalFieldChange(
                          "health-cert-value",
                          e.target.value,
                        )
                      }
                      placeholder="Enter value"
                      style={inputStyle}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section II: Treatment History */}
            <div className="mb-[12px] relative">
              <div
                className="text-[14px] mb-[3px]"
                style={{
                  color: "#000",
                  fontWeight: "bold",
                  fontFamily: "Times New Roman, serif",
                }}
              >
                6. II. TREATMENT HISTORY
              </div>
              <div className="p-0">
                {/* Doctor Name */}
                <div className="flex min-h-[20px] mb-[2px]">
                  <div
                    className="flex-1 p-[2px_8px] flex items-center"
                    style={{
                      fontFamily: "Roboto Condensed, sans-serif",
                      fontSize: "13px",
                    }}
                  >
                    a. Name of Doctor ?
                  </div>
                  <div className="flex-[2] p-[1px_8px] flex items-center">
                    <input
                      type="text"
                      value={mergedFieldData["doctor-name"] || ""}
                      onChange={(e) =>
                        handleLocalFieldChange("doctor-name", e.target.value)
                      }
                      placeholder="Enter doctor's name"
                      style={inputStyle}
                    />
                  </div>
                </div>

                {/* Disease Start Date */}
                <div className="flex min-h-[20px] mb-[2px]">
                  <div
                    className="flex-1 p-[2px_8px] flex items-center"
                    style={{
                      fontFamily: "Roboto Condensed, sans-serif",
                      fontSize: "13px",
                    }}
                  >
                    b. Disease Start on ?
                  </div>
                  <div className="flex-[2] p-[1px_8px] flex items-center">
                    <input
                      type="text"
                      value={mergedFieldData["disease-start-date"] || ""}
                      onChange={(e) =>
                        handleLocalFieldChange(
                          "disease-start-date",
                          e.target.value,
                        )
                      }
                      style={inputStyle}
                    />
                  </div>
                </div>

                {/* Treatment Details */}
                <div className="flex min-h-[20px] mb-[2px]">
                  <div
                    className="flex-1 p-[2px_8px] flex items-center"
                    style={{
                      fontFamily: "Roboto Condensed, sans-serif",
                      fontSize: "13px",
                    }}
                  >
                    c. Treatment Details ?
                  </div>
                  <div className="flex-[2] p-[1px_8px] flex items-center">
                    {/* TODO: Integrate DB here - Treatment Details text field */}
                    <AutoResizeTextarea
                      rows={1}
                      value={mergedFieldData["treatment-details"] || ""}
                      onChange={(e) =>
                        handleLocalFieldChange(
                          "treatment-details",
                          e.target.value,
                        )
                      }
                      placeholder="Enter treatment details"
                      style={{ ...inputStyle, minHeight: "20px" }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section III: Postmortem & Valuation Details */}
            <div className="mb-[12px] relative">
              <div
                className="text-[14px] mb-[3px]"
                style={{
                  color: "#000",
                  fontWeight: "bold",
                  fontFamily: "Times New Roman, serif",
                }}
              >
                6. III. POSTMORTEM & VALUATION DETAIL
              </div>
              <div className="p-0">
                {/* Post-Mortem held by */}
                <div className="flex min-h-[20px] mb-[2px]">
                  <div
                    className="flex-1 p-[2px_8px] flex items-center"
                    style={{
                      fontFamily: "Roboto Condensed, sans-serif",
                      fontSize: "13px",
                    }}
                  >
                    a. Post-Mortem held by ?
                  </div>
                  <div className="flex-[2] p-[1px_8px] flex items-center">
                    <input
                      type="text"
                      value={mergedFieldData["postmortem-by"] || ""}
                      onChange={(e) =>
                        handleLocalFieldChange("postmortem-by", e.target.value)
                      }
                      style={inputStyle}
                    />
                  </div>
                </div>

                {/* Date & Time (Death) */}
                <div className="flex min-h-[20px] mb-[2px]">
                  <div
                    className="flex-1 p-[2px_8px] flex items-center"
                    style={{
                      fontFamily: "Roboto Condensed, sans-serif",
                      fontSize: "13px",
                    }}
                  >
                    b. Date & Time (Death) ?
                  </div>
                  <div className="flex-[2] p-[1px_8px] flex items-center">
                    <input
                      type="text"
                      value={mergedFieldData["death-datetime"] || ""}
                      onChange={(e) =>
                        handleLocalFieldChange("death-datetime", e.target.value)
                      }
                      style={inputStyle}
                    />
                  </div>
                </div>

                {/* Post-Mortem held */}
                <div className="flex min-h-[20px] mb-[2px]">
                  <div
                    className="flex-1 p-[2px_8px] flex items-center"
                    style={{
                      fontFamily: "Roboto Condensed, sans-serif",
                      fontSize: "13px",
                    }}
                  >
                    c. Post-Mortem held ?
                  </div>
                  <div className="flex-[2] p-[1px_8px] flex items-center">
                    <input
                      type="text"
                      value={mergedFieldData["postmortem-datetime"] || ""}
                      onChange={(e) =>
                        handleLocalFieldChange(
                          "postmortem-datetime",
                          e.target.value,
                        )
                      }
                      style={inputStyle}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Animal Details Table */}
            <div className="mb-[12px] relative">
              <div
                className="text-[14px] mb-[3px]"
                style={{
                  color: "#000",
                  fontWeight: "bold",
                  fontFamily: "Times New Roman, serif",
                }}
              >
                6. IV. ANIMAL DETAIL/CARCASS DETAILS
              </div>
              <div className="p-0">
                <table
                  className="w-full border-collapse my-[4px]"
                  style={{
                    border: "1px solid #d0d0d0",
                    fontSize: "14px",
                  }}
                >
                  <tbody>
                    <tr>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          fontWeight: "bold",
                          width: "18%",
                          backgroundColor: "#f9f9f9",
                          fontFamily: "Roboto Condensed, sans-serif",
                          height: "20px",
                        }}
                      >
                        TAG NO ?
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          width: "32%",
                          height: "20px",
                        }}
                      >
                        <input
                          type="text"
                          value={mergedFieldData["tag-no"] || ""}
                          onChange={(e) =>
                            handleLocalFieldChange("tag-no", e.target.value)
                          }
                          style={{
                            ...tableInputStyle,
                            fontWeight: "bold",
                            color: "#0066cc",
                          }}
                        />
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          fontWeight: "bold",
                          width: "18%",
                          backgroundColor: "#f9f9f9",
                          fontFamily: "Roboto Condensed, sans-serif",
                          height: "20px",
                        }}
                      >
                        TAG INTACT ?
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          width: "32%",
                          height: "20px",
                        }}
                      >
                        <input
                          type="text"
                          value={mergedFieldData["tag-intact"] || ""}
                          onChange={(e) =>
                            handleLocalFieldChange("tag-intact", e.target.value)
                          }
                          style={tableInputStyle}
                        />
                      </td>
                    </tr>
                    <tr>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          fontWeight: "bold",
                          backgroundColor: "#f9f9f9",
                          fontFamily: "Roboto Condensed, sans-serif",
                          height: "20px",
                        }}
                      >
                        BREED ?
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{ border: "1px solid #d0d0d0", height: "20px" }}
                      >
                        <input
                          type="text"
                          value={mergedFieldData["breed"] || ""}
                          onChange={(e) =>
                            handleLocalFieldChange("breed", e.target.value)
                          }
                          style={{
                            ...tableInputStyle,
                            fontWeight: "bold",
                            color: "#228B22",
                          }}
                        />
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          fontWeight: "bold",
                          backgroundColor: "#f9f9f9",
                          fontFamily: "Roboto Condensed, sans-serif",
                          height: "20px",
                          width: "28%",
                        }}
                      >
                        Milk Status ? At Start
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          height: "20px",
                          width: "22%",
                        }}
                      >
                        <input
                          type="text"
                          value={incidentFormData?.milkAtStart || ""}
                          onChange={(e) => {
                            // This will be handled through parent component
                            console.log(
                              "[AssessmentPageNew] Milk at start changed:",
                              e.target.value,
                            );
                          }}
                          placeholder="e.g., 12 Litres"
                          style={{ ...tableInputStyle, color: "#0066cc" }}
                        />
                      </td>
                    </tr>
                    <tr>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          fontWeight: "bold",
                          backgroundColor: "#f9f9f9",
                          fontFamily: "Roboto Condensed, sans-serif",
                          height: "20px",
                        }}
                      >
                        AGE ?
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{ border: "1px solid #d0d0d0", height: "20px" }}
                      >
                        <input
                          type="text"
                          value={mergedFieldData["age"] || ""}
                          onChange={(e) =>
                            handleLocalFieldChange("age", e.target.value)
                          }
                          style={tableInputStyle}
                        />
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          fontWeight: "bold",
                          backgroundColor: "#f9f9f9",
                          fontFamily: "Roboto Condensed, sans-serif",
                          height: "20px",
                          width: "28%",
                        }}
                      >
                        Milk Status ? 2-Month Before
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          height: "20px",
                          width: "22%",
                        }}
                      >
                        <input
                          type="text"
                          value={incidentFormData?.milk2MonthBefore || ""}
                          onChange={(e) => {
                            console.log(
                              "[AssessmentPageNew] Milk 2-month before changed:",
                              e.target.value,
                            );
                          }}
                          placeholder="e.g., 10 Litres"
                          style={{ ...tableInputStyle, color: "#0066cc" }}
                        />
                      </td>
                    </tr>
                    <tr>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          fontWeight: "bold",
                          backgroundColor: "#f9f9f9",
                          fontFamily: "Roboto Condensed, sans-serif",
                          height: "20px",
                        }}
                      >
                        COLOUR ?
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{ border: "1px solid #d0d0d0", height: "20px" }}
                      >
                        <input
                          type="text"
                          value={mergedFieldData["colour"] || ""}
                          onChange={(e) =>
                            handleLocalFieldChange("colour", e.target.value)
                          }
                          style={tableInputStyle}
                        />
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          fontWeight: "bold",
                          backgroundColor: "#f9f9f9",
                          fontFamily: "Roboto Condensed, sans-serif",
                          height: "20px",
                          width: "28%",
                        }}
                      >
                        Milk Status ? At Death
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          height: "20px",
                          width: "22%",
                        }}
                      >
                        <input
                          type="text"
                          value={incidentFormData?.milkAtDeath || ""}
                          onChange={(e) => {
                            console.log(
                              "[AssessmentPageNew] Milk at death changed:",
                              e.target.value,
                            );
                          }}
                          placeholder="e.g., 0 Litres"
                          style={{ ...tableInputStyle, color: "#0066cc" }}
                        />
                      </td>
                    </tr>
                    <tr>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          fontWeight: "bold",
                          backgroundColor: "#f9f9f9",
                          fontFamily: "Roboto Condensed, sans-serif",
                          height: "20px",
                        }}
                      >
                        HORNS ?
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{ border: "1px solid #d0d0d0", height: "20px" }}
                      >
                        <input
                          type="text"
                          value={mergedFieldData["horns"] || ""}
                          onChange={(e) =>
                            handleLocalFieldChange("horns", e.target.value)
                          }
                          style={tableInputStyle}
                        />
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          fontWeight: "bold",
                          backgroundColor: "#f9f9f9",
                          fontFamily: "Roboto Condensed, sans-serif",
                          height: "20px",
                        }}
                      >
                        CALVING ?
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{ border: "1px solid #d0d0d0", height: "20px" }}
                      >
                        <input
                          type="text"
                          value={mergedFieldData["calving"] || ""}
                          onChange={(e) =>
                            handleLocalFieldChange("calving", e.target.value)
                          }
                          style={tableInputStyle}
                        />
                      </td>
                    </tr>
                    <tr>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          fontWeight: "bold",
                          backgroundColor: "#f9f9f9",
                          fontFamily: "Roboto Condensed, sans-serif",
                          height: "20px",
                        }}
                      >
                        MARKS ?
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{ border: "1px solid #d0d0d0", height: "20px" }}
                      >
                        <input
                          type="text"
                          value={mergedFieldData["marks"] || ""}
                          onChange={(e) =>
                            handleLocalFieldChange("marks", e.target.value)
                          }
                          style={tableInputStyle}
                        />
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          fontWeight: "bold",
                          backgroundColor: "#f9f9f9",
                          fontFamily: "Roboto Condensed, sans-serif",
                          height: "20px",
                        }}
                      >
                        PREGNANCY ?
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{ border: "1px solid #d0d0d0", height: "20px" }}
                      >
                        <input
                          type="text"
                          value={mergedFieldData["pregnancy"] || ""}
                          onChange={(e) =>
                            handleLocalFieldChange("pregnancy", e.target.value)
                          }
                          style={tableInputStyle}
                        />
                      </td>
                    </tr>
                    <tr>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          fontWeight: "bold",
                          backgroundColor: "#f9f9f9",
                          fontFamily: "Roboto Condensed, sans-serif",
                          height: "20px",
                        }}
                      >
                        Condition ?
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{ border: "1px solid #d0d0d0", height: "20px" }}
                      >
                        <input
                          type="text"
                          value={mergedFieldData["condition"] || ""}
                          onChange={(e) =>
                            handleLocalFieldChange("condition", e.target.value)
                          }
                          style={tableInputStyle}
                        />
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{
                          border: "1px solid #d0d0d0",
                          fontWeight: "bold",
                          backgroundColor: "#f9f9f9",
                          fontFamily: "Roboto Condensed, sans-serif",
                          height: "20px",
                        }}
                      >
                        Others?
                      </td>
                      <td
                        className="p-[0_5px] align-middle"
                        style={{ border: "1px solid #d0d0d0", height: "20px" }}
                      >
                        <input
                          type="text"
                          value={mergedFieldData["others"] || ""}
                          onChange={(e) =>
                            handleLocalFieldChange("others", e.target.value)
                          }
                          style={tableInputStyle}
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Cause of Death */}
                <div
                  style={{
                    fontWeight: "bold",
                    marginTop: "8px",
                    marginBottom: "3px",
                    fontFamily: "Roboto Condensed, sans-serif",
                    fontSize: "13px",
                  }}
                >
                  Cause of Death:
                </div>
                <div style={{ lineHeight: "1.3", textAlign: "justify" }}>
                  {/* TODO: Integrate DB here - Cause of Death text field */}
                  <AutoResizeTextarea
                    value={mergedFieldData["cause-death-text"] || ""}
                    onChange={(e) =>
                      handleLocalFieldChange("cause-death-text", e.target.value)
                    }
                    style={{
                      border: "1px solid #d0d0d0",
                      padding: "5px 8px",
                      minHeight: "50px",
                      textAlign: "justify",
                      fontFamily: "Times New Roman, serif",
                      fontSize: "12pt",
                      width: "100%",
                      backgroundColor: "#fff",
                    }}
                  />
                </div>

                {/* Valuation Row - Zero vertical padding */}
                <div
                  className="flex mt-[8px] items-center"
                  style={{ paddingTop: "0", paddingBottom: "0" }}
                >
                  <div
                    style={{
                      fontWeight: "bold",
                      padding: "0 5px",
                      fontFamily: "Roboto Condensed, sans-serif",
                      fontSize: "13px",
                    }}
                  >
                   VALUATION AT DEATH (By Doctor) :
                  </div>
                  <div style={{ padding: "0 5px" }}>
                    <input
                      type="text"
                       {...getCurrencyInputProps("valuation-death")}
                      onChange={(e) =>
                        handleLocalFieldChange(
                          "valuation-death",
                          e.target.value,
                        )
                      }
                      style={{
                        width: "120px",
                        padding: "2px 5px",
                        border: "1px solid #d0d0d0",
                        borderRadius: "1px",
                        fontSize: "13px",
                        fontFamily: "Roboto, sans-serif",
                        textAlign: "center",
                        fontWeight: "bold",
                        color: "#0066cc",
                      }}
                    />
                  </div>
                  <div
                    style={{
                      fontWeight: "bold",
                      padding: "0 5px",
                      marginLeft: "20px",
                      fontFamily: "Roboto Condensed, sans-serif",
                      fontSize: "13px",
                    }}
                  >
                  MARKET VALUE (By Surveyor) :
                  </div>
                  <div style={{ padding: "0 5px" }}>
                    <input
                      type="text"
                      {...getCurrencyInputProps("market-value")}
                      style={{
                        width: "120px",
                        padding: "2px 5px",
                        border: "1px solid #d0d0d0",
                        borderRadius: "1px",
                        fontSize: "13px",
                        fontFamily: "Roboto, sans-serif",
                        textAlign: "center",
                        fontWeight: "bold",
                        color: "#800000",
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Assessment Section */}
            <div className="mb-[12px] relative mt-[12px]">
              <div
                className="text-[14px] mb-[3px]"
                style={{
                  color: "#000",
                  fontWeight: "bold",
                  fontFamily: "Times New Roman, serif",
                }}
              >
                6. V. ASSESSMENT
              </div>

              <table
                className="w-full border-collapse mt-[5px]"
                style={{ border: "1px solid #d0d0d0" }}
              >
                <tbody>
                  <tr>
                    <td
                      className="align-middle"
                      style={{
                        border: "1px solid #d0d0d0",
                        fontWeight: "bold",
                        width: "35%",
                        backgroundColor: "#f5f5f5",
                        fontFamily: "Roboto Condensed, sans-serif",
                        fontSize: "13px",
                        height: "22px",
                        padding: "0 6px",
                      }}
                    >
                      a. Value at Commencement
                    </td>
                    <td
                      className="align-middle text-right"
                      style={{
                        border: "1px solid #d0d0d0",
                        width: "20%",
                        height: "22px",
                        padding: "0",
                      }}
                    >
                      <input
                        type="text"
                          {...getCurrencyInputProps("value-commencement")}
                        onChange={(e) =>
                          handleLocalFieldChange(
                            "value-commencement",
                            e.target.value,
                          )
                        }
                        style={{
                          width: "100%",
                          height: "100%",
                          border: "none",
                          background: "transparent",
                          textAlign: "right",
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "13px",
                          padding: "0 6px",
                          boxSizing: "border-box",
                        }}
                      />
                    </td>
                    <td
                      className="align-middle"
                      style={{
                        border: "1px solid #d0d0d0",
                        width: "45%",
                        fontStyle: "italic",
                        fontFamily: "Roboto Condensed, sans-serif",
                        fontSize: "12px",
                        height: "22px",
                        padding: "0",
                      }}
                    >
                      <input
                        type="text"
                        value={mergedFieldData["notes-commencement"] || ""}
                        onChange={(e) =>
                          handleLocalFieldChange(
                            "notes-commencement",
                            e.target.value,
                          )
                        }
                        style={{
                          width: "100%",
                          height: "100%",
                          border: "none",
                          background: "transparent",
                          fontFamily: "Roboto Condensed, sans-serif",
                          fontSize: "12px",
                          fontStyle: "italic",
                          padding: "0 6px",
                          boxSizing: "border-box",
                        }}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td
                      className="align-middle"
                      style={{
                        border: "1px solid #d0d0d0",
                        fontWeight: "bold",
                        backgroundColor: "#f5f5f5",
                        fontFamily: "Roboto Condensed, sans-serif",
                        fontSize: "13px",
                        height: "22px",
                        padding: "0 6px",
                      }}
                    >
                      b. Market Value (At Death)
                    </td>
                    <td
                      className="align-middle text-right"
                      style={{
                        border: "1px solid #d0d0d0",
                        height: "22px",
                        padding: "0",
                      }}
                    >
                      <input
                        type="text"
                       {...getCurrencyInputProps("market-value-death")}
                        onChange={(e) =>
                          handleLocalFieldChange(
                            "market-value-death",
                            e.target.value,
                          )
                        }
                        style={{
                          width: "100%",
                          height: "100%",
                          border: "none",
                          background: "transparent",
                          textAlign: "right",
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "13px",
                          padding: "0 6px",
                          boxSizing: "border-box",
                        }}
                      />
                    </td>
                    <td
                      className="align-middle"
                      style={{
                        border: "1px solid #d0d0d0",
                        fontStyle: "italic",
                        fontFamily: "Roboto Condensed, sans-serif",
                        fontSize: "12px",
                        height: "22px",
                        padding: "0",
                      }}
                    >
                      <input
                        type="text"
                        value={mergedFieldData["notes-market-value"] || ""}
                        onChange={(e) =>
                          handleLocalFieldChange(
                            "notes-market-value",
                            e.target.value,
                          )
                        }
                        style={{
                          width: "100%",
                          height: "100%",
                          border: "none",
                          background: "transparent",
                          fontFamily: "Roboto Condensed, sans-serif",
                          fontSize: "12px",
                          fontStyle: "italic",
                          padding: "0 6px",
                          boxSizing: "border-box",
                        }}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td
                      className="align-middle"
                      style={{
                        border: "1px solid #d0d0d0",
                        fontWeight: "bold",
                        backgroundColor: "#f5f5f5",
                        fontFamily: "Roboto Condensed, sans-serif",
                        fontSize: "13px",
                        height: "22px",
                        padding: "0 6px",
                      }}
                    >
                      c. VALUE CONSIDERED AT DEATH
                    </td>
                    <td
                      className="align-middle text-right"
                      style={{
                        border: "1px solid #d0d0d0",
                        height: "22px",
                        padding: "0",
                        backgroundColor: "#fffacd",
                      }}
                    >
                      <input
  type="text"
  {...getCurrencyInputProps("gross-loss")}
                        style={{
                          width: "100%",
                          height: "100%",
                          border: "none",
                          background: "transparent",
                          textAlign: "right",
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "13px",
                          padding: "0 6px",
                          fontWeight: "bold",
                          boxSizing: "border-box",
                         
                        }}
                       
                      />
                    </td>
                    <td
                      className="align-middle"
                      style={{
                        border: "1px solid #d0d0d0",
                        fontFamily: "Roboto Condensed, sans-serif",
                        fontSize: "12px",
                        height: "22px",
                        padding: "0",
                      }}
                    >
                      <input
                        type="text"
                        value={mergedFieldData["notes-gross-loss"] || ""}
                        onChange={(e) =>
                          handleLocalFieldChange(
                            "notes-gross-loss",
                            e.target.value,
                          )
                        }
                        style={{
                          width: "100%",
                          height: "100%",
                          border: "none",
                          background: "transparent",
                          fontFamily: "Roboto Condensed, sans-serif",
                          fontSize: "12px",
                          fontStyle: "italic",
                          padding: "0 6px",
                          fontWeight: "bold",
                          boxSizing: "border-box",
                        }}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td
                      className="align-middle"
                      style={{
                        border: "1px solid #d0d0d0",
                        fontWeight: "bold",
                        backgroundColor: "#f5f5f5",
                        fontFamily: "Roboto Condensed, sans-serif",
                        fontSize: "13px",
                        height: "22px",
                        padding: "0 6px",
                      }}
                    >
                      d. Deduction for PTD (Yield)
                    </td>
                    <td
                      className="align-middle text-right"
                      style={{
                        border: "1px solid #d0d0d0",
                        height: "22px",
                        padding: "0",
                      }}
                    >
                      <input
  type="text"
  {...getCurrencyInputProps("deduction-ptd")}
                        style={{
                          width: "100%",
                          height: "100%",
                          border: "none",
                          background: "transparent",
                          textAlign: "right",
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "13px",
                          padding: "0 6px",
                          boxSizing: "border-box",
                        }}
                      />
                    </td>
                    <td
                      className="align-middle"
                      style={{
                        border: "1px solid #d0d0d0",
                        fontStyle: "italic",
                        fontFamily: "Roboto Condensed, sans-serif",
                        fontSize: "12px",
                        height: "22px",
                        padding: "0",
                      }}
                    >
                      <input
                        type="text"
                        value={mergedFieldData["notes-ptd"] || ""}
                        onChange={(e) =>
                          handleLocalFieldChange("notes-ptd", e.target.value)
                        }
                        style={{
                          width: "100%",
                          height: "100%",
                          border: "none",
                          background: "transparent",
                          fontFamily: "Roboto Condensed, sans-serif",
                          fontSize: "12px",
                          fontStyle: "italic",
                          padding: "0 6px",
                          boxSizing: "border-box",
                        }}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td
                      className="align-middle"
                      style={{
                        border: "1px solid #d0d0d0",
                        fontWeight: "bold",
                        backgroundColor: "#f5f5f5",
                        fontFamily: "Roboto Condensed, sans-serif",
                        fontSize: "13px",
                        height: "22px",
                        padding: "0 6px",
                      }}
                    >
                      e. Less Excess
                    </td>
                    <td
                      className="align-middle text-right"
                      style={{
                        border: "1px solid #d0d0d0",
                        height: "22px",
                        padding: "0",
                      }}
                    >
                     <input
  type="text"
  {...getCurrencyInputProps("less-excess")}
                        style={{
                          width: "100%",
                          height: "100%",
                          border: "none",
                          background: "transparent",
                          textAlign: "right",
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "13px",
                          padding: "0 6px",
                          boxSizing: "border-box",
                        }}
                      />
                    </td>
                    <td
                      className="align-middle"
                      style={{
                        border: "1px solid #d0d0d0",
                        fontStyle: "italic",
                        fontFamily: "Roboto Condensed, sans-serif",
                        fontSize: "12px",
                        height: "22px",
                        padding: "0",
                      }}
                    >
                      <input
                        type="text"
                        value={mergedFieldData["notes-excess"] || ""}
                        onChange={(e) =>
                          handleLocalFieldChange("notes-excess", e.target.value)
                        }
                        style={{
                          width: "100%",
                          height: "100%",
                          border: "none",
                          background: "transparent",
                          fontFamily: "Roboto Condensed, sans-serif",
                          fontSize: "12px",
                          fontStyle: "italic",
                          padding: "0 6px",
                          boxSizing: "border-box",
                        }}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td
                      className="align-middle"
                      style={{
                        border: "1px solid #d0d0d0",
                        fontWeight: "bold",
                        backgroundColor: "#f5f5f5",
                        fontFamily: "Roboto Condensed, sans-serif",
                        fontSize: "13px",
                        height: "22px",
                        padding: "0 6px",
                      }}
                    >
                      f. NET LOSS (Assessed)
                    </td>
                    <td
                      className="align-middle text-right"
                      style={{
                        border: "1px solid #d0d0d0",
                        height: "22px",
                        padding: "0",
                        backgroundColor: "#fffacd",
                      }}
                    >
                      <input
                        type="text"
value={formatCurrency(
  mergedFieldData["net-loss"] || 0
)}
readOnly
                        style={{
                          width: "100%",
                          height: "100%",
                          border: "none",
                          background: "transparent",
                          textAlign: "right",
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "13px",
                          padding: "0 6px",
                          fontWeight: "bold",
                          boxSizing: "border-box",
                          cursor: "not-allowed",
                          color: "#0066cc",
                        }}
                        title="Auto-calculated: VALUATION AT DEATH - Less Excess - Deduction for PTD"
                      />
                    </td>
                    <td
                      className="align-middle"
                      style={{
                        border: "1px solid #d0d0d0",
                        fontFamily: "Roboto Condensed, sans-serif",
                        fontSize: "12px",
                        height: "22px",
                        padding: "0",
                      }}
                    >
                      <input
                        type="text"
                        value={mergedFieldData["notes-net-loss"] || ""}
                        onChange={(e) =>
                          handleLocalFieldChange(
                            "notes-net-loss",
                            e.target.value,
                          )
                        }
                        style={{
                          width: "100%",
                          height: "100%",
                          border: "none",
                          background: "transparent",
                          fontFamily: "Roboto Condensed, sans-serif",
                          fontSize: "12px",
                          fontStyle: "italic",
                          padding: "0 6px",
                          fontWeight: "bold",
                          boxSizing: "border-box",
                        }}
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Comment Section */}
            <div style={{ marginTop: "12px", lineHeight: "1.3" }}>
              <div
                style={{
                  fontWeight: "bold",
                  marginBottom: "3px",
                  fontFamily: "Roboto Condensed, sans-serif",
                  fontSize: "13px",
                }}
              >
                6. VI. COMMENT
              </div>
              {/* TODO: Integrate DB here - Assessment Comment text field */}
              <AutoResizeTextarea
                value={mergedFieldData["assessment-comment"] || ""}
                onChange={(e) =>
                  handleLocalFieldChange("assessment-comment", e.target.value)
                }
                style={{
                  border: "1px solid #d0d0d0",
                  padding: "5px 8px",
                  minHeight: "60px",
                  textAlign: "justify",
                  width: "100%",
                  fontFamily: "Times New Roman, serif",
                  fontSize: "12pt",
                  backgroundColor: "#fff",
                }}
              />
            </div>
          </fieldset>
        </div>
      );
    },
  ),
);

AssessmentPageNew.displayName = "AssessmentPage";

export default AssessmentPageNew;
