import jsPDF from "jspdf";
import html2canvas from "html2canvas-pro";


export interface PDFGenerationResult {
  fileName: string;
  localDownloadUrl: string;
  pdfBlob: Blob;
  base64String: string;
}

/**
 * Generate PDF from all sheets
 * Returns PDF data (blob, base64String, filename) without uploading
 * Upload should be handled separately by the calling function
 */
export async function generateAndUploadPDF(
  referenceNo: string,
  uploadType: "document" = "document"
): Promise<PDFGenerationResult | null> {
  try {
    console.log("📄 Starting PDF generation...");

    const sheetElements = document.querySelectorAll(".sheet-print-wrapper");
    if (sheetElements.length === 0) {
      throw new Error("No sheets found to generate PDF");
    }

    console.log(`📄 Found ${sheetElements.length} sheet(s)`);

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    for (let i = 0; i < sheetElements.length; i++) {
      const sheetElement = sheetElements[i] as HTMLElement;

      console.log(`📸 Capturing sheet ${i + 1}/${sheetElements.length}...`);

      // Create a temporary container for the clone
      const tempContainer = document.createElement("div");
      tempContainer.style.cssText = `
        position: fixed;
        top: -10000px;
        left: -10000px;
        width: 794px;
        height: 1123px;
        overflow: hidden;
        pointer-events: none;
      `;
      document.body.appendChild(tempContainer);

      // Clone the sheet element
      const clone = sheetElement.cloneNode(true) as HTMLElement;
      clone.style.transform = "none"; // Remove any transforms
      clone.style.zoom = "1"; // Reset zoom
      clone.style.margin = "0";
      clone.style.padding = "0";
      clone.style.width = "794px"; // Fixed A4 width (96dpi)
      clone.style.height = "1123px"; // Fixed A4 height

      const sheetRoot = clone.querySelector(
        "div.relative.flex.flex-col.items-center.pt-14"
      );
      if (sheetRoot) {
        (sheetRoot as HTMLElement).style.paddingTop = "0";
      }

      tempContainer.appendChild(clone);

      // Hide elements that should not be in PDF (respect print:hidden classes)
      const elementsToHide = clone.querySelectorAll(
        '.print\\:hidden, [class*="print:hidden"]'
      );
      elementsToHide.forEach((el) => {
        (el as HTMLElement).style.display = "none";
      });

      // Also hide any elements that have display:none in print media queries
      // by checking their computed styles
      const allElements = clone.querySelectorAll("*");
      allElements.forEach((el) => {
        const htmlEl = el as HTMLElement;
        const classes = htmlEl.className;

        // Check for Tailwind print utility classes
        if (typeof classes === "string") {
          if (classes.includes("print:hidden")) {
            htmlEl.style.display = "none";
          }
          // Apply other print-specific styles
          if (classes.includes("print:shadow-none")) {
            htmlEl.style.boxShadow = "none";
          }
          if (classes.includes("print:border-0")) {
            htmlEl.style.border = "0";
          }
          if (classes.includes("print:bg-white")) {
            htmlEl.style.backgroundColor = "white";
          }
          if (classes.includes("print:overflow-visible")) {
            htmlEl.style.overflow = "visible";
          }
        }
      });

      // Wait for clone to render
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Capture the clone instead of the original
      const canvas = await html2canvas(tempContainer, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        width: 794,
        height: 1123,
        windowWidth: 794,
        windowHeight: 1123,
      });

      // Clean up temp container
      document.body.removeChild(tempContainer);

      const imgData = canvas.toDataURL("image/jpeg", 0.95);

      if (i > 0) {
        pdf.addPage();
      }

      pdf.addImage(imgData, "JPEG", 0, 0, 210, 297);

      console.log(`✅ Sheet ${i + 1} added to PDF`);
    }

    console.log("📄 PDF generation complete!");

    const pdfBlob = pdf.output("blob");
    const fileName = `Photo_Wizard_Report_${Date.now()}.pdf`;

    console.log(`📦 PDF size: ${(pdfBlob.size / 1024 / 1024).toFixed(2)} MB`);

    // Convert PDF blob to base64 string
    const base64String = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        // Remove the data URL prefix (data:application/pdf;base64,)
        const base64 = result.split(",")[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(pdfBlob);
    });

    console.log("📝 PDF Base64 String:");
    console.log(base64String);
    console.log(`📏 Base64 Length: ${base64String.length} characters`);

    // Create local download URL
    const localDownloadUrl = URL.createObjectURL(pdfBlob);

    return {
      fileName,
      localDownloadUrl,
      pdfBlob,
      base64String,
    };
  } catch (error) {
    console.error("❌ PDF generation/upload failed:", error);
    return null;
  }
}

/**
 * Trigger download of PDF from blob URL
 */
export function downloadPDF(
  blobUrl: string,
  fileName: string = "Photo_Wizard_Report.pdf"
) {
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
}