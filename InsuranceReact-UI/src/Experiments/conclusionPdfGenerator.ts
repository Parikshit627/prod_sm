/**
 * EXPERIMENTAL: jsPDF-based PDF Generator for Conclusion Page
 * 
 * This is an experimental implementation that generates PDFs directly in the browser
 * using jsPDF library instead of sending HTML to the backend.
 * 
 * Features:
 * - Generates real PDF (text is selectable, not an image)
 * - Works entirely in the browser (no backend required)
 * - A4 page format (210mm x 297mm)
 * - Matches exact styling from ConclusionPage component
 * - Optimized to fit on single page
 */

import jsPDF from 'jspdf';
import type { SurveyFieldData } from '../../MISC_DUMMY_DATA/SurveyFieldData';

interface ConclusionData {
  observations: string;
  proximateCause: string;
  concludingRemarks: string;
  boldDisclaimer: string;
  disclosureText: string;
  thankYouText: string;
  signatureName: string;
  signatureSla: string;
  signatureCompany: string;
  enclosures: string;
  legalName: string;
  bankName: string;
  aadhaar: string;
  accountNumber: string;
  pan: string;
  ifsc: string;
  signatureBase64?: string;
}

/**
 * Extract plain text from HTML string (removes tags)
 */
function stripHtmlTags(html: string): string {
  console.log('[ExpPdfGenerator] Stripping HTML tags from:', html);
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  const text = tmp.textContent || tmp.innerText || '';
  console.log('[ExpPdfGenerator] Stripped text:', text);
  return text;
}

/**
 * Calculate optimal font size for text to fit within box
 * Returns the font size and calculated box height
 */
function calculateOptimalFontSize(
  doc: jsPDF,
  text: string,
  maxWidth: number,
  maxHeight: number,
  startFontSize: number = 11,
  minFontSize: number = 8
): { fontSize: number; boxHeight: number; textLines: string[] } {
  console.log('[ExpPdfGenerator] Calculating optimal font size for text length:', text.length);
  
  let currentFontSize = startFontSize;
  let textLines: string[] = [];
  let calculatedHeight = 0;
  const boxPadding = 2;
  const minBoxHeight = 25; // Minimum box height
  
  // Try to fit text starting with the initial font size
  while (currentFontSize >= minFontSize) {
    doc.setFontSize(currentFontSize);
    textLines = doc.splitTextToSize(text, maxWidth - (boxPadding * 2));
    
    // Calculate line height based on font size (adjust this ratio as needed)
    const lineHeight = currentFontSize * 0.35; // 0.35mm per point (adjustable)
    calculatedHeight = textLines.length * lineHeight + (boxPadding * 2);
    
    console.log('[ExpPdfGenerator] Testing fontSize:', currentFontSize, 
                'lines:', textLines.length, 
                'calculated height:', calculatedHeight,
                'max height:', maxHeight);
    
    // If it fits within max height, we're good
    if (calculatedHeight <= maxHeight || currentFontSize === minFontSize) {
      const finalHeight = Math.max(calculatedHeight, minBoxHeight);
      console.log('[ExpPdfGenerator] Optimal fontSize found:', currentFontSize, 
                  'final height:', finalHeight);
      return { 
        fontSize: currentFontSize, 
        boxHeight: finalHeight,
        textLines 
      };
    }
    
    // Reduce font size and try again
    currentFontSize -= 0.5;
  }
  
  // Fallback (should never reach here)
  const finalHeight = Math.max(calculatedHeight, minBoxHeight);
  return { 
    fontSize: minFontSize, 
    boxHeight: finalHeight,
    textLines 
  };
}

/**
 * Parse field data from SurveyFieldData to structured format
 */
export function parseConclusionData(
  fieldData: SurveyFieldData,
  signatureBase64?: string
): ConclusionData {
  console.log('[ExpPdfGenerator] Parsing conclusion data from fieldData');
  console.log('[ExpPdfGenerator] Raw fieldData:', fieldData);
  
  const data: ConclusionData = {
    observations: stripHtmlTags(fieldData['observations-content'] || ''),
    proximateCause: stripHtmlTags(fieldData['proximate-cause-content'] || ''),
    concludingRemarks: stripHtmlTags(fieldData['concluding-remarks-content'] || ''),
    boldDisclaimer: fieldData['bold-disclaimer'] || '',
    disclosureText: fieldData['disclosure-text'] || '',
    thankYouText: fieldData['thank-you-text'] || '',
    signatureName: fieldData['signature-name'] || '',
    signatureSla: fieldData['signature-sla'] || '',
    signatureCompany: fieldData['signature-company'] || '',
    enclosures: fieldData['enclosures'] || '',
    legalName: fieldData['legal-name'] || '',
    bankName: fieldData['bank-name'] || '',
    aadhaar: fieldData['aadhaar'] || '',
    accountNumber: fieldData['account-number'] || '',
    pan: fieldData['pan'] || '',
    ifsc: fieldData['ifsc'] || '',
    signatureBase64
  };
  
  console.log('[ExpPdfGenerator] Parsed conclusion data:', data);
  return data;
}

/**
 * Generate PDF for Conclusion Page using jsPDF
 * Matches exact styling from ConclusionPage.tsx
 * Optimized to fit on single page
 */
export async function generateConclusionPdf(data: ConclusionData): Promise<void> {
  console.log('[ExpPdfGenerator] ========== STARTING PDF GENERATION ==========');
  console.log('[ExpPdfGenerator] Input data:', data);
  
  try {
    // Create new PDF document (A4 format: 210mm x 297mm)
    console.log('[ExpPdfGenerator] Creating jsPDF instance (A4 format)');
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });
    
    // Page dimensions
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    
    // Match the exact margins from Conclusion.tsx
    // Content is at left: 17mm, width: 176mm
    const leftMargin = 17;
    const contentWidth = 176;
    let yPosition = 8; // ⚙️ ADJUSTABLE: Top margin (start position)
    
    console.log('[ExpPdfGenerator] Page dimensions:', {
      width: pageWidth,
      height: pageHeight,
      leftMargin,
      contentWidth,
      startY: yPosition
    });
    
    // Set default font to Times New Roman (matching UI)
    doc.setFont('times', 'normal');
    
    // ========== SECTION 10: OBSERVATIONS & NOTES ==========
    console.log('[ExpPdfGenerator] Adding Section 10: Observations & Notes');
    
    // Section header - 11pt bold, color #800000 (maroon)
    doc.setFontSize(11);
    doc.setFont('times', 'bold');
    doc.setTextColor(128, 0, 0); // #800000
    doc.text('10. OBSERVATIONS & NOTES:', leftMargin, yPosition);
    yPosition += 7; // ⚙️ ADJUSTABLE: Space after Section 10 heading (currently 7mm)
    
    // Observations content box (border, padding, min-height)
    if (data.observations) {
      const boxY = yPosition;
      const boxPadding = 2;
      const maxBoxHeight = 60; // ⚙️ ADJUSTABLE: Max height for Observations box (currently 60mm)
      
      // Calculate optimal font size and box height
      doc.setFont('times', 'normal');
      doc.setTextColor(0, 0, 0);
      const optimal = calculateOptimalFontSize(
        doc,
        data.observations,
        contentWidth,
        maxBoxHeight,
        11, // Start with 11pt
        8   // Don't go below 8pt
      );
      
      console.log('[ExpPdfGenerator] Observations - using fontSize:', optimal.fontSize, 
                  'boxHeight:', optimal.boxHeight);
      
      // Draw border (1px solid #ddd)
      doc.setDrawColor(221, 221, 221);
      doc.setLineWidth(0.1);
      doc.rect(leftMargin, boxY, contentWidth, optimal.boxHeight);
      
      // Set the calculated font size and add text
      doc.setFontSize(optimal.fontSize);
      const lineHeight = optimal.fontSize * 0.35;
      let textY = boxY + boxPadding + lineHeight;
      
      for (const line of optimal.textLines) {
        doc.text(line, leftMargin + boxPadding, textY);
        textY += lineHeight;
      }
      
      yPosition += optimal.boxHeight + 6; // ⚙️ ADJUSTABLE: Space after Observations box (currently 6mm)
      console.log('[ExpPdfGenerator] Observations box added, height:', optimal.boxHeight);
    } else {
      yPosition += 4;
    }
    
    // ========== SECTION 11: PROXIMATE CAUSE OF LOSS ==========
    console.log('[ExpPdfGenerator] Adding Section 11: Proximate Cause of Loss');
    
    // Section header - 11pt bold, color #800000
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(128, 0, 0); // #800000
    doc.text('11. PROXIMATE CAUSE OF LOSS: ', leftMargin, yPosition);
    
    // Italic part
    doc.setFont('times', 'italic');
    doc.text('(Checked by undersigned)', leftMargin + 72, yPosition);
    yPosition += 7; // ⚙️ ADJUSTABLE: Space after Section 11 heading (currently 7mm)
    
    // Proximate cause content box
    if (data.proximateCause) {
      const boxY = yPosition;
      const boxPadding = 2;
      const maxBoxHeight = 55; // ⚙️ ADJUSTABLE: Max height for Proximate Cause box (currently 55mm)
      
      // Calculate optimal font size and box height
      doc.setFont('times', 'normal');
      doc.setTextColor(0, 0, 0);
      const optimal = calculateOptimalFontSize(
        doc,
        data.proximateCause,
        contentWidth,
        maxBoxHeight,
        11, // Start with 11pt
        8   // Don't go below 8pt
      );
      
      console.log('[ExpPdfGenerator] Proximate Cause - using fontSize:', optimal.fontSize, 
                  'boxHeight:', optimal.boxHeight);
      
      // Draw border
      doc.setDrawColor(221, 221, 221);
      doc.setLineWidth(0.1);
      doc.rect(leftMargin, boxY, contentWidth, optimal.boxHeight);
      
      // Set the calculated font size and add text
      doc.setFontSize(optimal.fontSize);
      const lineHeight = optimal.fontSize * 0.35;
      let textY = boxY + boxPadding + lineHeight;
      
      for (const line of optimal.textLines) {
        doc.text(line, leftMargin + boxPadding, textY);
        textY += lineHeight;
      }
      
      yPosition += optimal.boxHeight + 6; // ⚙️ ADJUSTABLE: Space after Proximate Cause box (currently 6mm)
      console.log('[ExpPdfGenerator] Proximate cause box added, height:', optimal.boxHeight);
    } else {
      yPosition += 4;
    }
    
    // ========== SECTION 12: CONCLUDING REMARKS ==========
    console.log('[ExpPdfGenerator] Adding Section 12: Concluding Remarks');
    
    // Section header
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(128, 0, 0);
    doc.text('12. CONCLUDING REMARKS:', leftMargin, yPosition);
    yPosition += 7; // ⚙️ ADJUSTABLE: Space after Section 12 heading (currently 7mm)
    
    // Concluding remarks content box
    if (data.concludingRemarks) {
      const boxY = yPosition;
      const boxPadding = 2;
      const maxBoxHeight = 65; // ⚙️ ADJUSTABLE: Max height for Concluding Remarks box (currently 65mm)
      
      // Calculate optimal font size and box height
      doc.setFont('times', 'normal');
      doc.setTextColor(0, 0, 0);
      const optimal = calculateOptimalFontSize(
        doc,
        data.concludingRemarks,
        contentWidth,
        maxBoxHeight,
        11, // Start with 11pt
        8   // Don't go below 8pt
      );
      
      console.log('[ExpPdfGenerator] Concluding Remarks - using fontSize:', optimal.fontSize, 
                  'boxHeight:', optimal.boxHeight);
      
      // Draw border
      doc.setDrawColor(221, 221, 221);
      doc.setLineWidth(0.1);
      doc.rect(leftMargin, boxY, contentWidth, optimal.boxHeight);
      
      // Set the calculated font size and add text
      doc.setFontSize(optimal.fontSize);
      const lineHeight = optimal.fontSize * 0.35;
      let textY = boxY + boxPadding + lineHeight;
      
      for (const line of optimal.textLines) {
        doc.text(line, leftMargin + boxPadding, textY);
        textY += lineHeight;
      }
      
      yPosition += optimal.boxHeight + 5; // ⚙️ ADJUSTABLE: Space after Concluding Remarks box (currently 5mm)
      console.log('[ExpPdfGenerator] Concluding remarks box added, height:', optimal.boxHeight);
    } else {
      yPosition += 4;
    }
    
    // ========== DISCLAIMERS ==========
    console.log('[ExpPdfGenerator] Adding disclaimers section');
    
    // Bold disclaimer - 10pt, Times New Roman, bold
    if (data.boldDisclaimer) {
      doc.setFont('times', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(0, 0, 0);
      const disclaimerLines = doc.splitTextToSize(data.boldDisclaimer, contentWidth);
      doc.text(disclaimerLines, leftMargin, yPosition);
      yPosition += disclaimerLines.length * 3.5 + 1; // Reduced spacing
    }
    
    // Disclosure text - 10pt, Times New Roman, normal
    if (data.disclosureText) {
      doc.setFont('times', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(0, 0, 0);
      const disclosureLines = doc.splitTextToSize(data.disclosureText, contentWidth);
      doc.text(disclosureLines, leftMargin, yPosition);
      yPosition += disclosureLines.length * 3.5 + 1; // Reduced spacing
    }
    
    // Thank you text - 10pt, Times New Roman, bold, color #000080 (navy blue)
    if (data.thankYouText) {
      doc.setFont('times', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(0, 0, 128); // #000080
      doc.text(data.thankYouText, leftMargin, yPosition);
      yPosition += 5; // Reduced from 8 to 5
    }
    
    // ========== SIGNATURE SECTION ==========
    console.log('[ExpPdfGenerator] Adding signature section');
    yPosition += 3; // Reduced from 5 to 3
    
    const signatureY = yPosition;
    
    // Left side (60% width = 105.6mm)
    const leftSideWidth = contentWidth * 0.6;
    
    // "With regards"
    doc.setFont('times', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text('With regards', leftMargin, yPosition);
    yPosition += 10; // Reduced from 12 to 10
    
    // Signature Name - bold
    if (data.signatureName) {
      doc.setFont('times', 'bold');
      doc.text(data.signatureName, leftMargin, yPosition);
      yPosition += 4.5; // Reduced from 5 to 4.5
    }
    
    // Signature SLA - normal
    if (data.signatureSla) {
      doc.setFont('times', 'normal');
      doc.text(data.signatureSla, leftMargin, yPosition);
      yPosition += 4.5;
    }
    
    // Signature Company - bold
    if (data.signatureCompany) {
      doc.setFont('times', 'bold');
      doc.text(data.signatureCompany, leftMargin, yPosition);
      yPosition += 4.5;
    }
    
    // Enclosures - 11pt
    if (data.enclosures) {
      doc.setFont('times', 'normal');
      doc.setFontSize(11);
      doc.text(data.enclosures, leftMargin, yPosition);
    }
    
    // Right side: Signature Box (35% width = 61.6mm)
    const signatureBoxX = leftMargin + leftSideWidth + 8; // Add some gap
    const signatureBoxWidth = contentWidth * 0.35;
    const signatureBoxHeight = 30; // Reduced from 35 to 30
    
    // Draw signature box border (1px solid #ccc)
    doc.setDrawColor(204, 204, 204); // #ccc
    doc.setLineWidth(0.1);
    doc.rect(signatureBoxX, signatureY, signatureBoxWidth, signatureBoxHeight);
    
    // Add signature image if available
    if (data.signatureBase64) {
      console.log('[ExpPdfGenerator] Adding signature image');
      try {
        doc.addImage(
          data.signatureBase64, 
          'PNG', 
          signatureBoxX + 2, 
          signatureY + 2, 
          signatureBoxWidth - 4, 
          signatureBoxHeight - 4,
          undefined,
          'FAST'
        );
      } catch (error) {
        console.error('[ExpPdfGenerator] Error adding signature image:', error);
        // Fallback text if image fails
        doc.setFont('times', 'italic');
        doc.setFontSize(10);
        doc.setTextColor(136, 136, 136); // #888
        doc.text('[Digital Signature]', signatureBoxX + signatureBoxWidth / 2, signatureY + signatureBoxHeight / 2, { align: 'center' });
      }
    } else {
      // No signature image - show placeholder
      doc.setFont('times', 'italic');
      doc.setFontSize(10);
      doc.setTextColor(136, 136, 136);
      doc.text('[Digital Signature]', signatureBoxX + signatureBoxWidth / 2, signatureY + signatureBoxHeight / 2, { align: 'center' });
    }
    
    // "(Signature)" text below box - 10pt
    doc.setFont('times', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text('(Signature)', signatureBoxX + signatureBoxWidth / 2, signatureY + signatureBoxHeight + 4, { align: 'center' });
    
    yPosition = Math.max(yPosition, signatureY + signatureBoxHeight + 6); // Reduced from 10 to 6
    
    // ========== ACCOUNT DETAILS TABLE ==========
    console.log('[ExpPdfGenerator] Adding account details table');
    yPosition += 3; // Reduced from 5 to 3
    
    // "Insured Details" heading - 14pt bold
    doc.setFont('times', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text('Insured Details', leftMargin, yPosition);
    yPosition += 5; // Reduced from 7 to 5
    
    // Table styling
    const tableY = yPosition;
    const rowHeight = 6; // Reduced from 7 to 6
    const fontSize = 11;
    
    // Column widths (percentages of contentWidth)
    const col1Width = contentWidth * 0.18; // 18%
    const col2Width = contentWidth * 0.32; // 32%
    const col3Width = contentWidth * 0.18; // 18%
    const col4Width = contentWidth * 0.32; // 32%
    
    // Set table font
    doc.setFont('times', 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(0, 0, 0);
    
    // Border color (1px solid #888)
    doc.setDrawColor(136, 136, 136); // #888
    doc.setLineWidth(0.1);
    
    // Row 1: Legal Name | Bank
    let currentY = tableY;
    let currentX = leftMargin;
    
    // Legal Name header (background #f0f0f0)
    doc.setFillColor(240, 240, 240); // #f0f0f0
    doc.rect(currentX, currentY, col1Width, rowHeight, 'FD');
    doc.setFont('times', 'bold');
    doc.text('Legal Name:', currentX + 1, currentY + 4);
    currentX += col1Width;
    
    // Legal Name value
    doc.setFillColor(255, 255, 255); // White background
    doc.rect(currentX, currentY, col2Width, rowHeight, 'FD');
    doc.setFont('times', 'normal');
    doc.text(data.legalName || '', currentX + 1, currentY + 4);
    currentX += col2Width;
    
    // Bank header
    doc.setFillColor(240, 240, 240);
    doc.rect(currentX, currentY, col3Width, rowHeight, 'FD');
    doc.setFont('times', 'bold');
    doc.text('Bank:', currentX + 1, currentY + 4);
    currentX += col3Width;
    
    // Bank value
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col4Width, rowHeight, 'FD');
    doc.setFont('times', 'normal');
    doc.text(data.bankName || '', currentX + 1, currentY + 4);
    
    // Row 2: AADHAAR | Account
    currentY += rowHeight;
    currentX = leftMargin;
    
    // AADHAAR header
    doc.setFillColor(240, 240, 240);
    doc.rect(currentX, currentY, col1Width, rowHeight, 'FD');
    doc.setFont('times', 'bold');
    doc.text('AADHAAR:', currentX + 1, currentY + 4);
    currentX += col1Width;
    
    // AADHAAR value (Courier New, bold)
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col2Width, rowHeight, 'FD');
    doc.setFont('courier', 'bold'); // Courier New equivalent
    doc.text(data.aadhaar || '', currentX + 1, currentY + 4);
    currentX += col2Width;
    
    // Account header
    doc.setFillColor(240, 240, 240);
    doc.rect(currentX, currentY, col3Width, rowHeight, 'FD');
    doc.setFont('times', 'bold');
    doc.text('Account:', currentX + 1, currentY + 4);
    currentX += col3Width;
    
    // Account value (Courier New, bold)
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col4Width, rowHeight, 'FD');
    doc.setFont('courier', 'bold');
    doc.text(data.accountNumber || '', currentX + 1, currentY + 4);
    
    // Row 3: PAN | IFSC
    currentY += rowHeight;
    currentX = leftMargin;
    
    // PAN header
    doc.setFillColor(240, 240, 240);
    doc.rect(currentX, currentY, col1Width, rowHeight, 'FD');
    doc.setFont('times', 'bold');
    doc.text('PAN:', currentX + 1, currentY + 4);
    currentX += col1Width;
    
    // PAN value (Courier New, bold)
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col2Width, rowHeight, 'FD');
    doc.setFont('courier', 'bold');
    doc.text(data.pan || '', currentX + 1, currentY + 4);
    currentX += col2Width;
    
    // IFSC header
    doc.setFillColor(240, 240, 240);
    doc.rect(currentX, currentY, col3Width, rowHeight, 'FD');
    doc.setFont('times', 'bold');
    doc.text('IFSC:', currentX + 1, currentY + 4);
    currentX += col3Width;
    
    // IFSC value (Courier New, bold)
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col4Width, rowHeight, 'FD');
    doc.setFont('courier', 'bold');
    doc.text(data.ifsc || '', currentX + 1, currentY + 4);
    
    console.log('[ExpPdfGenerator] Account details table complete');
    console.log('[ExpPdfGenerator] Final yPosition:', currentY + rowHeight);
    console.log('[ExpPdfGenerator] Page height:', pageHeight);
    console.log('[ExpPdfGenerator] Total pages:', doc.getNumberOfPages());
    
    // ========== SAVE PDF ==========
    console.log('[ExpPdfGenerator] Saving PDF to user system');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `Conclusion_Report_${timestamp}.pdf`;
    
    doc.save(filename);
    
    console.log('[ExpPdfGenerator] ✅ PDF generated and saved successfully:', filename);
    console.log('[ExpPdfGenerator] ========== PDF GENERATION COMPLETE ==========');
    
  } catch (error) {
    console.error('[ExpPdfGenerator] ❌ ERROR generating PDF:', error);
    throw error;
  }
}