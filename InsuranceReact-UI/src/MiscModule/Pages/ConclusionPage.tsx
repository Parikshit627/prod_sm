import React, { useImperativeHandle, forwardRef, useRef } from "react";
import type { SurveyFieldData } from "../../MISC_DUMMY_DATA/SurveyFieldData";
import { generatePdfFromElement } from "../helperFunction/pdfGenerator";

interface ConclusionPageProps {
  fieldData: SurveyFieldData;
  currentFocusedElement: HTMLElement | null;
  onFocus: (element: HTMLElement | null) => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFormatUpdate: (element: HTMLElement) => void;
  signatureBase64?: string;
  readOnly?: boolean;
}

export interface ConclusionPageRef {
  getFormData: () => {
    reportId: string;
    reportType: string;
    pageSection: string;
    data: {
      observationsAndNotes: string;
      proximateCauseOfLoss: string;
      concludingRemarks: string;
      disclaimers: {
        boldDisclaimer: string;
        disclosureText: string;
        thankYouText: string;
      };
      signatureSection: {
        signatureName: string;
        signatureSla: string;
        signatureCompany: string;
        enclosures: string;
      };
      accountDetails: {
        legalName: string;
        bankName: string;
        aadhaar: string;
        accountNumber: string;
        pan: string;
        ifsc: string;
      };
    };
    metadata: {
      savedAt: string;
      version: string;
    };
  };
  generatePdfBase64: () => Promise<string>;
}

const ConclusionPage = forwardRef<ConclusionPageRef, ConclusionPageProps>(
  (
    {
      fieldData,
      currentFocusedElement,
      onFocus,
      onFieldChange,
      onFormatUpdate,
      signatureBase64,
      readOnly = false,
    },
    ref,
  ) => {
    console.log(
      "[ConclusionPage] Rendering with observations-content:",
      fieldData["observations-content"],
    );
    console.log(
      "[ConclusionPage] Rendering with concluding-remarks-content:",
      fieldData["concluding-remarks-content"],
    );

    const handleLimitedInput = (
      e: React.FormEvent<HTMLTableCellElement>,
      maxLength: number,
      digitsOnly: boolean = false,
      uppercase: boolean = false,
    ) => {
      const el = e.currentTarget;
      const selection = window.getSelection();

      let caretOffset = 0;

      if (
        selection &&
        selection.rangeCount > 0 &&
        el.contains(selection.anchorNode)
      ) {
        const range = selection.getRangeAt(0).cloneRange();
        range.selectNodeContents(el);
        range.setEnd(selection.anchorNode!, selection.anchorOffset);
        caretOffset = range.toString().length;
      }

      const original = el.textContent || "";

      let value = original;

      if (digitsOnly) {
        value = value.replace(/\D/g, "");
      }

      if (uppercase) {
        value = value.toUpperCase();
      }

      value = value.slice(0, maxLength);

      if (original !== value) {
        el.textContent = value;

        const textNode = el.firstChild;
        if (textNode) {
          const range = document.createRange();
          const newOffset = Math.min(caretOffset, value.length);

          range.setStart(textNode, newOffset);
          range.collapse(true);

          selection?.removeAllRanges();
          selection?.addRange(range);
        }
      }
    };

    // Expose getFormData method to parent via ref
    useImperativeHandle(ref, () => ({
      getFormData: () => {
        console.log("[ConclusionPage] getFormData() called");
        console.log("[ConclusionPage] Current fieldData:", fieldData);

        const formData = {
          observationsAndNotes: fieldData["observations-content"] || "",
          proximateCauseOfLoss: fieldData["proximate-cause-content"] || "",
          concludingRemarks: fieldData["concluding-remarks-content"] || "",
          disclaimers: {
            boldDisclaimer: fieldData["bold-disclaimer"] || "",
            disclosureText: fieldData["disclosure-text"] || "",
            thankYouText: fieldData["thank-you-text"] || "",
          },
          signatureSection: {
            signatureName: fieldData["signature-name"] || "",
            signatureSla: fieldData["signature-sla"] || "",
            signatureCompany: fieldData["signature-company"] || "",
            enclosures: fieldData["enclosures"] || "",
          },
          accountDetails: {
            legalName: fieldData["legal-name"] || "",
            bankName: fieldData["bank-name"] || "",
            aadhaar: fieldData["aadhaar"] || "",
            accountNumber: fieldData["account-number"] || "",
            pan: fieldData["pan"] || "",
            ifsc: fieldData["ifsc"] || "",
          },
        };

        const apiPayload = {
          reportId: "preliminary-stage-001",
          reportType: "preliminary-stage",
          pageSection: "conclusion",
          data: formData,
          metadata: {
            savedAt: new Date().toISOString(),
            version: "1.0",
          },
        };

        // Console log the formatted data
        console.log("");
        console.log(
          "╔═══════════════════════════════════════════════════════════════════════╗",
        );
        console.log(
          "║            CONCLUSION PAGE - BACKEND POST API PAYLOAD                ║",
        );
        console.log(
          "╚═══════════════════════════════════════════════════════════════════════╝",
        );
        console.log("");
        console.log("JSON Payload (ready for POST request):");
        console.log(JSON.stringify(apiPayload, null, 2));
        console.log("");
        console.log(
          "─────────────────────────────────────────────────────────────────────────",
        );
        console.log("");
        console.log("📋 OBSERVATIONS & NOTES:");
        console.log(
          `  Content: ${formData.observationsAndNotes.substring(0, 100)}${formData.observationsAndNotes.length > 100 ? "..." : ""}`,
        );
        console.log(
          `  Length: ${formData.observationsAndNotes.length} characters`,
        );
        console.log("");
        console.log(
          "─────────────────────────────────────────────────────────────────────────",
        );
        console.log("");
        console.log("📋 PROXIMATE CAUSE OF LOSS:");
        console.log(
          `  Content: ${formData.proximateCauseOfLoss.substring(0, 100)}${formData.proximateCauseOfLoss.length > 100 ? "..." : ""}`,
        );
        console.log(
          `  Length: ${formData.proximateCauseOfLoss.length} characters`,
        );
        console.log("");
        console.log(
          "─────────────────────────────────────────────────────────────────────────",
        );
        console.log("");
        console.log("📋 CONCLUDING REMARKS:");
        console.log(
          `  Content: ${formData.concludingRemarks.substring(0, 100)}${formData.concludingRemarks.length > 100 ? "..." : ""}`,
        );
        console.log(
          `  Length: ${formData.concludingRemarks.length} characters`,
        );
        console.log("");
        console.log(
          "─────────────────────────────────────────────────────────────────────────",
        );
        console.log("");
        console.log("📋 DISCLAIMERS:");
        console.log(
          `  Bold Disclaimer:    ${formData.disclaimers.boldDisclaimer.substring(0, 60)}${formData.disclaimers.boldDisclaimer.length > 60 ? "..." : ""}`,
        );
        console.log(
          `  Disclosure Text:    ${formData.disclaimers.disclosureText.substring(0, 60)}${formData.disclaimers.disclosureText.length > 60 ? "..." : ""}`,
        );
        console.log(
          `  Thank You Text:     ${formData.disclaimers.thankYouText}`,
        );
        console.log("");
        console.log(
          "─────────────────────────────────────────────────────────────────────────",
        );
        console.log("");
        console.log("📋 SIGNATURE SECTION (Digital Signature excluded):");
        console.log(
          `  Signature Name:     ${formData.signatureSection.signatureName}`,
        );
        console.log(
          `  Signature SLA:      ${formData.signatureSection.signatureSla}`,
        );
        console.log(
          `  Company:            ${formData.signatureSection.signatureCompany}`,
        );
        console.log(
          `  Enclosures:         ${formData.signatureSection.enclosures}`,
        );
        console.log("");
        console.log(
          "─────────────────────────────────────────────────────────────────────────",
        );
        console.log("");
        console.log("📋 ACCOUNT DETAILS:");
        console.log(
          `  Legal Name:         ${formData.accountDetails.legalName}`,
        );
        console.log(
          `  Bank Name:          ${formData.accountDetails.bankName}`,
        );
        console.log(`  AADHAAR:            ${formData.accountDetails.aadhaar}`);
        console.log(
          `  Account Number:     ${formData.accountDetails.accountNumber}`,
        );
        console.log(`  PAN:                ${formData.accountDetails.pan}`);
        console.log(`  IFSC:               ${formData.accountDetails.ifsc}`);
        console.log("");
        console.log(
          "─────────────────────────────────────────────────────────────────────────",
        );
        console.log("");
        console.log("🔧 API PAYLOAD OBJECT (for inspection):");
        console.log(apiPayload);
        console.log("");
        console.log(
          "╔═══════════════════════════════════════════════════════════════════════╗",
        );
        console.log(
          "║                 END OF CONCLUSION PAGE DATA                          ║",
        );
        console.log(
          "╚═══════════════════════════════════════════════════════════════════════╝",
        );
        console.log("");

        return apiPayload;
      },
      generatePdfBase64: async () => {
        console.log(
          "[ConclusionPage] === PDF GENERATION START (Using Reusable Helper) ===",
        );

        // Use the reusable PDF generator function
        const result = await generatePdfFromElement({
          element: '[data-tab="conclusion"]',
          scale: 2,
          quality: 0.95,
          margins: { top: 4, right: 17, bottom: 4, left: 17 },
          orientation: "p",
          format: "a4",
          enableLogging: true,
          logPrefix: "[ConclusionPage]",
          fitToWidth: true,
        });

        console.log(
          "[ConclusionPage] PDF generation completed using helper function",
        );
        console.log("[ConclusionPage] Result:", {
          fileSizeKB: result.fileSizeKB,
          fileSizeMB: result.fileSizeMB,
          pageCount: result.pageCount,
        });

        return result.base64;
      },
    }));

    return (
      <div
        className="w-full relative"
        data-tab="conclusion"
        style={{
          width: "100%",
          maxWidth: "100%",
          boxSizing: "border-box",
          overflowX: "hidden",
          overflowWrap: "anywhere",
          wordBreak: "break-word",
          fontFamily: "Times New Roman, serif",
          lineHeight: "1.3",
          color: "#000",
        }}
      >
        {/* Section 7: Observations & Notes */}
        <div style={{ margin: "12px 0 5px 0" }}>
          <div
            style={{ fontSize: "11pt", fontWeight: "bold", color: "#800000" }}
          >
            7. OBSERVATIONS & NOTES:
          </div>
        </div>

        <div
          contentEditable={!readOnly}
          suppressContentEditableWarning
          onFocus={(e) => {
            console.log("[ConclusionPage] Observations field focused");
            onFocus(e.currentTarget);
          }}
          onBlur={(e) => {
            console.log(
              "[ConclusionPage] Observations field blurred, saving content",
            );
            onFocus(null);
            onFieldChange(
              "observations-content",
              e.currentTarget.textContent || "",
            );
          }}
          onInput={() => {
            console.log("[ConclusionPage] Observations field content changed");
            onFormatUpdate(currentFocusedElement!);
          }}
          style={{
            border: "1px solid #ddd",
            padding: "8px 12px",
            margin: "8px 0",
            backgroundColor: "#fff",
            textAlign: "justify",
            lineHeight: "1.3",
            borderRadius: "2px",
            minHeight: "150px",
            fontSize: "11pt",
            fontFamily: "Roboto, sans-serif",
            outline: "none",
            whiteSpace: "pre-wrap",
            boxSizing: "border-box",
            maxWidth: "100%",
            width: "100%",
            overflowWrap: "anywhere",
            wordBreak: "break-word",
          }}
          className="focus:border-[#0066cc] focus:bg-[#f9fbff]"
        >
          {fieldData["observations-content"] || ""}
        </div>

        {/* Section 8: Proximate Cause of Loss */}
        <div style={{ margin: "12px 0 5px 0" }}>
          <div
            style={{ fontSize: "11pt", fontWeight: "bold", color: "#800000" }}
          >
            8. PROXIMATE CAUSE OF LOSS:{" "}
            <span style={{ fontStyle: "italic" }}>
              (Checked by undersigned)
            </span>
          </div>
        </div>

        <div
          style={{
            border: "1px solid #ddd",
            padding: 0,
            margin: "8px 0",
            backgroundColor: "#fff",
            textAlign: "justify",
            lineHeight: "1.3",
            borderRadius: "2px",
          }}
        >
          <div
            contentEditable={!readOnly}
            suppressContentEditableWarning
            onFocus={(e) => onFocus(e.currentTarget)}
            onBlur={(e) => {
              onFocus(null);
              onFieldChange(
                "proximate-cause-content",
                e.currentTarget.textContent || "",
              );
            }}
            onInput={() => onFormatUpdate(currentFocusedElement!)}
            dangerouslySetInnerHTML={{
              __html: fieldData["proximate-cause-content"] || "",
            }}
            style={{
              fontSize: "12pt",
              lineHeight: "1.2",
              padding: "3px 10px",
              outline: "none",
            }}
          />
        </div>

        {/* Section 9: Concluding Remarks */}
        <div style={{ margin: "12px 0 5px 0" }}>
          <div
            style={{ fontSize: "11pt", fontWeight: "bold", color: "#800000" }}
          >
            9. CONCLUDING REMARKS:
          </div>
        </div>

        <div
          contentEditable={!readOnly}
          suppressContentEditableWarning
          onFocus={(e) => {
            console.log("[ConclusionPage] Concluding Remarks field focused");
            onFocus(e.currentTarget);
          }}
          onBlur={(e) => {
            console.log(
              "[ConclusionPage] Concluding Remarks field blurred, saving content",
            );
            onFocus(null);
            onFieldChange(
              "concluding-remarks-content",
              e.currentTarget.textContent || "",
            );
          }}
          onInput={() => {
            console.log(
              "[ConclusionPage] Concluding Remarks field content changed",
            );
            onFormatUpdate(currentFocusedElement!);
          }}
          style={{
            border: "1px solid #ddd",
            padding: "8px 12px",
            margin: "8px 0",
            backgroundColor: "#fff",
            textAlign: "justify",
            lineHeight: "1.3",
            borderRadius: "2px",
            minHeight: "150px",
            fontSize: "11pt",
            fontFamily: "Roboto, sans-serif",
            outline: "none",
            whiteSpace: "pre-wrap",
            boxSizing: "border-box",
            maxWidth: "100%",
            width: "100%",
            overflowWrap: "anywhere",
            wordBreak: "break-word",
          }}
          className="focus:border-[#0066cc] focus:bg-[#f9fbff]"
        >
          {fieldData["concluding-remarks-content"] || ""}
        </div>

        {/* Bold Disclaimer */}
        <div
          contentEditable={!readOnly}
          suppressContentEditableWarning
          onFocus={(e) => onFocus(e.currentTarget)}
          onBlur={(e) => {
            onFocus(null);
            onFieldChange("bold-disclaimer", e.currentTarget.textContent || "");
          }}
          onInput={() => onFormatUpdate(currentFocusedElement!)}
          style={{
            fontSize: "10pt",
            lineHeight: "1.2",
            marginTop: "5px",
            fontFamily: "Roboto Condensed, sans-serif",
            fontWeight: "bold",
            outline: "none",
          }}
        >
          {fieldData["bold-disclaimer"] || ""}
        </div>

        {/* Disclosure Text */}
        <div
          contentEditable={!readOnly}
          suppressContentEditableWarning
          onFocus={(e) => onFocus(e.currentTarget)}
          onBlur={(e) => {
            onFocus(null);
            onFieldChange("disclosure-text", e.currentTarget.textContent || "");
          }}
          onInput={() => onFormatUpdate(currentFocusedElement!)}
          style={{
            fontSize: "10pt",
            lineHeight: "1.2",
            marginTop: "5px",
            fontFamily: "Roboto Condensed, sans-serif",
            outline: "none",
          }}
        >
          {fieldData["disclosure-text"] || ""}
        </div>

        {/* Thank You Text */}
        <div
          contentEditable={!readOnly}
          suppressContentEditableWarning
          onFocus={(e) => onFocus(e.currentTarget)}
          onBlur={(e) => {
            onFocus(null);
            onFieldChange("thank-you-text", e.currentTarget.textContent || "");
          }}
          onInput={() => onFormatUpdate(currentFocusedElement!)}
          style={{
            fontSize: "10pt",
            lineHeight: "1.2",
            marginTop: "5px",
            fontFamily: "Roboto Condensed, sans-serif",
            color: "#000080",
            fontWeight: "bold",
            outline: "none",
          }}
        >
          {fieldData["thank-you-text"] || ""}
        </div>

        {/* Signature Section */}
        <div
          style={{
            marginTop: "25px",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          {/* Left: Signature Details */}
          <div style={{ width: "60%" }}>
            <div>With regards</div>
            <div
              contentEditable={!readOnly}
              suppressContentEditableWarning
              onFocus={(e) => onFocus(e.currentTarget)}
              onBlur={(e) => {
                onFocus(null);
                onFieldChange(
                  "signature-name",
                  e.currentTarget.textContent || "",
                );
              }}
              style={{ marginTop: "30px", fontWeight: "bold", outline: "none" }}
            >
              {fieldData["signature-name"] || ""}
            </div>
            <div
              contentEditable={!readOnly}
              suppressContentEditableWarning
              onFocus={(e) => onFocus(e.currentTarget)}
              onBlur={(e) => {
                onFocus(null);
                onFieldChange(
                  "signature-sla",
                  e.currentTarget.textContent || "",
                );
              }}
              style={{ outline: "none" }}
            >
              {fieldData["signature-sla"] || ""}
            </div>
            <div
              contentEditable={!readOnly}
              suppressContentEditableWarning
              onFocus={(e) => onFocus(e.currentTarget)}
              onBlur={(e) => {
                onFocus(null);
                onFieldChange(
                  "signature-company",
                  e.currentTarget.textContent || "",
                );
              }}
              style={{ fontWeight: "bold", outline: "none" }}
            >
              {fieldData["signature-company"] || ""}
            </div>
            <div
              contentEditable={!readOnly}
              suppressContentEditableWarning
              onFocus={(e) => onFocus(e.currentTarget)}
              onBlur={(e) => {
                onFocus(null);
                onFieldChange("enclosures", e.currentTarget.textContent || "");
              }}
              style={{
                fontSize: "11pt",
                marginTop: 0,
                marginBottom: 0,
                outline: "none",
              }}
            >
              {fieldData["enclosures"] || ""}
            </div>
          </div>

          {/* Right: Signature Box */}
          <div style={{ width: "35%", textAlign: "center" }}>
            <div
              style={{
                border: "1px solid #cccccc",
                height: "100px",
                marginBottom: "5px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#888",
                fontSize: "10pt",
                fontStyle: "italic",
              }}
            >
              {signatureBase64 ? (
                <img
                  src={signatureBase64}
                  alt="Digital Signature"
                  style={{
                    maxHeight: "100%",
                    maxWidth: "100%",
                    objectFit: "contain",
                  }}
                />
              ) : (
                "[Digital Signature]"
              )}
            </div>
            <div style={{ fontSize: "10pt" }}>(Signature)</div>
          </div>
        </div>

        {/* Account Details Table */}
        <div style={{ marginTop: "20px", width: "100%" }}>
          <h3
            style={{
              fontSize: "14pt",
              fontWeight: "bold",
              marginBottom: "10px",
              color: "#000000",
            }}
          >
            Insured Details
          </h3>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "11pt",
              marginTop: 0,
            }}
          >
            <tbody>
              <tr>
                <th
                  style={{
                    border: "1px solid #888888",
                    padding: "0 5px",
                    textAlign: "left",
                    backgroundColor: "#f0f0f0",
                    fontWeight: "bold",
                    width: "18%",
                    whiteSpace: "nowrap",
                  }}
                >
                  Legal Name:
                </th>
                <td
                  contentEditable={!readOnly}
                  suppressContentEditableWarning
                  onFocus={(e) => onFocus(e.currentTarget)}
                  onBlur={(e) => {
                    onFocus(null);
                    onFieldChange(
                      "legal-name",
                      e.currentTarget.textContent || "",
                    );
                  }}
                  style={{
                    border: "1px solid #888888",
                    padding: "0 5px",
                    textAlign: "left",
                    width: "32%",
                    outline: "none",
                  }}
                >
                  {fieldData["legal-name"] || ""}
                </td>
                <th
                  style={{
                    border: "1px solid #888888",
                    padding: "0 5px",
                    textAlign: "left",
                    backgroundColor: "#f0f0f0",
                    fontWeight: "bold",
                    width: "18%",
                    whiteSpace: "nowrap",
                  }}
                >
                  Bank:
                </th>
                <td
                  contentEditable={!readOnly}
                  suppressContentEditableWarning
                  onFocus={(e) => onFocus(e.currentTarget)}
                  onBlur={(e) => {
                    onFocus(null);
                    onFieldChange(
                      "bank-name",
                      e.currentTarget.textContent || "",
                    );
                  }}
                  style={{
                    border: "1px solid #888888",
                    padding: "0 5px",
                    textAlign: "left",
                    width: "32%",
                    outline: "none",
                  }}
                >
                  {fieldData["bank-name"] || ""}
                </td>
              </tr>
              <tr>
                <th
                  style={{
                    border: "1px solid #888888",
                    padding: "0 5px",
                    textAlign: "left",
                    backgroundColor: "#f0f0f0",
                    fontWeight: "bold",
                    whiteSpace: "nowrap",
                  }}
                >
                  AADHAAR:
                </th>
                <td
                  contentEditable={!readOnly}
                  suppressContentEditableWarning
                  onInput={(e) => handleLimitedInput(e, 12, true)}
                  onFocus={(e) => onFocus(e.currentTarget)}
                  onBlur={(e) => {
                    onFocus(null);
                    onFieldChange("aadhaar", e.currentTarget.textContent || "");
                  }}
                  style={{
                    border: "1px solid #888888",
                    padding: "0 5px",
                    textAlign: "left",
                    outline: "none",
                    fontFamily: "Courier New, monospace",
                    letterSpacing: "1.5px",
                    fontWeight: "bold",
                  }}
                >
                  {fieldData["aadhaar"] || ""}
                </td>
                <th
                  style={{
                    border: "1px solid #888888",
                    padding: "0 5px",
                    textAlign: "left",
                    backgroundColor: "#f0f0f0",
                    fontWeight: "bold",
                    whiteSpace: "nowrap",
                  }}
                >
                  Account:
                </th>
                <td
                  contentEditable={!readOnly}
                  suppressContentEditableWarning
                  onInput={(e) => handleLimitedInput(e, 18, true)}
                  onFocus={(e) => onFocus(e.currentTarget)}
                  onBlur={(e) => {
                    onFocus(null);
                    onFieldChange(
                      "account-number",
                      e.currentTarget.textContent || "",
                    );
                  }}
                  style={{
                    border: "1px solid #888888",
                    padding: "0 5px",
                    textAlign: "left",
                    outline: "none",
                    fontFamily: "Courier New, monospace",
                    letterSpacing: "1.5px",
                    fontWeight: "bold",
                  }}
                >
                  {fieldData["account-number"] || ""}
                </td>
              </tr>
              <tr>
                <th
                  style={{
                    border: "1px solid #888888",
                    padding: "0 5px",
                    textAlign: "left",
                    backgroundColor: "#f0f0f0",
                    fontWeight: "bold",
                    whiteSpace: "nowrap",
                  }}
                >
                  PAN:
                </th>
                <td
                  contentEditable={!readOnly}
                  suppressContentEditableWarning
                  onInput={(e) => handleLimitedInput(e, 10, false, true)}
                  onFocus={(e) => onFocus(e.currentTarget)}
                  onBlur={(e) => {
                    onFocus(null);
                    onFieldChange("pan", e.currentTarget.textContent || "");
                  }}
                  style={{
                    border: "1px solid #888888",
                    padding: "0 5px",
                    textAlign: "left",
                    outline: "none",
                    fontFamily: "Courier New, monospace",
                    letterSpacing: "1.5px",
                    fontWeight: "bold",
                  }}
                >
                  {fieldData["pan"] || ""}
                </td>
                <th
                  style={{
                    border: "1px solid #888888",
                    padding: "0 5px",
                    textAlign: "left",
                    backgroundColor: "#f0f0f0",
                    fontWeight: "bold",
                    whiteSpace: "nowrap",
                  }}
                >
                  IFSC:
                </th>
                <td
                  contentEditable={!readOnly}
                  suppressContentEditableWarning
                  onFocus={(e) => onFocus(e.currentTarget)}
                  onBlur={(e) => {
                    onFocus(null);
                    onFieldChange("ifsc", e.currentTarget.textContent || "");
                  }}
                  style={{
                    border: "1px solid #888888",
                    padding: "0 5px",
                    textAlign: "left",
                    outline: "none",
                    fontFamily: "Courier New, monospace",
                    letterSpacing: "1.5px",
                    fontWeight: "bold",
                  }}
                >
                  {fieldData["ifsc"] || ""}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Watermark and Page Number - Positioned at 5mm from bottom */}
      </div>
    );
  },
);

ConclusionPage.displayName = "ConclusionPage";

export default ConclusionPage;
