/**
 * EXPERIMENTAL: jsPDF-based PDF Generator for Assessment Page
 * 
 * This is an experimental implementation that generates PDFs directly in the browser
 * using jsPDF library instead of sending HTML to the backend.
 * 
 * Features:
 * - Generates real PDF (text is selectable, not an image)
 * - Works entirely in the browser (no backend required)
 * - A4 page format (210mm x 297mm)
 * - Matches exact styling from AssessmentPageNew component
 * - Optimized to fit on single page with dynamic font sizing
 */

import { jsPDF } from 'jspdf';
import type { AssessmentFieldData } from '../MISC_DUMMY_DATA/AssessmentPageDummyData';

/**
 * Incident Form Data interface (subset of fields we need for milk status)
 */
interface IncidentFormData {
  milkAtStart?: string;
  milk2MonthBefore?: string;
  milkAtDeath?: string;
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
  startFontSize: number = 9,
  minFontSize: number = 7
): { fontSize: number; boxHeight: number; textLines: string[] } {
  console.log('[ExpAssessmentPdf] Calculating optimal font size for text length:', text.length);
  
  let currentFontSize = startFontSize;
  let textLines: string[] = [];
  let calculatedHeight = 0;
  const boxPadding = 2;
  const minBoxHeight = 10;
  
  // Try to fit text starting with the initial font size
  while (currentFontSize >= minFontSize) {
    doc.setFontSize(currentFontSize);
    textLines = doc.splitTextToSize(text, maxWidth - (boxPadding * 2));
    
    // Calculate line height based on font size
    const lineHeight = currentFontSize * 0.4;
    calculatedHeight = textLines.length * lineHeight + (boxPadding * 2);
    
    console.log('[ExpAssessmentPdf] Testing fontSize:', currentFontSize, 
                'lines:', textLines.length, 
                'calculated height:', calculatedHeight,
                'max height:', maxHeight);
    
    // If it fits, we're done
    if (calculatedHeight <= maxHeight) {
      console.log('[ExpAssessmentPdf] ✓ Text fits! Using fontSize:', currentFontSize);
      return { fontSize: currentFontSize, boxHeight: calculatedHeight, textLines };
    }
    
    // Reduce font size and try again
    currentFontSize -= 0.5;
  }
  
  // Fallback
  const finalHeight = Math.max(calculatedHeight, minBoxHeight);
  return { 
    fontSize: minFontSize, 
    boxHeight: finalHeight,
    textLines 
  };
}

/**
 * Generate PDF for Assessment Page using jsPDF
 * Matches exact styling from AssessmentPageNew.tsx
 */
export async function generateAssessmentPdf(
  data: AssessmentFieldData,
  incidentFormData?: IncidentFormData
): Promise<void> {
  console.log('[ExpAssessmentPdf] ========== STARTING PDF GENERATION ==========');
  console.log('[ExpAssessmentPdf] Input data:', data);
  console.log('[ExpAssessmentPdf] Incident form data:', incidentFormData);
  console.log('[ExpAssessmentPdf] Comment field value:', data['assessment-comment']);
  console.log('[ExpAssessmentPdf] Comment field type:', typeof data['assessment-comment']);
  console.log('[ExpAssessmentPdf] Comment field length:', data['assessment-comment']?.length || 0);
  
  try {
    // Create new PDF document (A4 format: 210mm x 297mm)
    console.log('[ExpAssessmentPdf] Creating jsPDF instance (A4 format)');
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });
    
    // Page dimensions
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    
    // Margins - matching the 17mm left margin from component
    const leftMargin = 17;
    const contentWidth = 176;
    let yPosition = 8; // ⚙️ ADJUSTABLE: Top margin (start position)
    
    console.log('[ExpAssessmentPdf] Page dimensions:', {
      width: pageWidth,
      height: pageHeight,
      leftMargin,
      contentWidth,
      startY: yPosition
    });
    
    // Set default font to Times New Roman (matching component)
    doc.setFont('times', 'normal');
    
    // ========== PAGE HEADER ==========
    console.log('[ExpAssessmentPdf] Adding page header');
    doc.setFont('times', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text('ASSESSMENT', contentWidth + leftMargin, yPosition, { align: 'right' });
    yPosition += 6; // ⚙️ ADJUSTABLE: Space after header (currently 6mm)
    
    // ========== SECTION I: HEALTH CERTIFICATE DETAILS ==========
    console.log('[ExpAssessmentPdf] Adding Section I: Health Certificate Details');
    
    // Section header - 11pt bold Times New Roman
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text('I. DETAILS AS PER HEALTH CERTIFICATE', leftMargin, yPosition);
    yPosition += 5; // ⚙️ ADJUSTABLE: Space after section header (currently 5mm)
    
    // Field styling - using Roboto Condensed equivalent (Helvetica)
    const labelFont = 'helvetica';
    const labelSize = 9;
    const valueSize = 9;
    const fieldSpacing = 4.5; // ⚙️ ADJUSTABLE: Space between fields (currently 4.5mm)
    
    // Health Certificate Date
    doc.setFont(labelFont, 'normal');
    doc.setFontSize(labelSize);
    doc.text('a. Health Certificate Date', leftMargin + 2, yPosition);
    doc.setFont(labelFont, 'normal');
    doc.setFontSize(valueSize);
    doc.text(data['health-cert-date'] || '', leftMargin + 65, yPosition);
    yPosition += fieldSpacing;
    
    // Health Certificate Number
    doc.setFont(labelFont, 'normal');
    doc.setFontSize(labelSize);
    doc.text('b. Health Certificate (Number)', leftMargin + 2, yPosition);
    doc.setFont(labelFont, 'normal');
    doc.setFontSize(valueSize);
    doc.text(data['health-cert-number'] || '', leftMargin + 65, yPosition);
    yPosition += fieldSpacing;
    
    // Value in Health Certificate
    doc.setFont(labelFont, 'normal');
    doc.setFontSize(labelSize);
    doc.text('c. Value in Health Certificate', leftMargin + 2, yPosition);
    doc.setFont(labelFont, 'normal');
    doc.setFontSize(valueSize);
    doc.text(data['health-cert-value'] || '', leftMargin + 65, yPosition);
    yPosition += 7; // ⚙️ ADJUSTABLE: Space after section (currently 7mm)
    
    // ========== SECTION II: TREATMENT HISTORY ==========
    console.log('[ExpAssessmentPdf] Adding Section II: Treatment History');
    
    // Section header
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.text('II. TREATMENT HISTORY', leftMargin, yPosition);
    yPosition += 5;
    
    // Doctor Name
    doc.setFont(labelFont, 'normal');
    doc.setFontSize(labelSize);
    doc.text('a. Name of Doctor ?', leftMargin + 2, yPosition);
    doc.setFont(labelFont, 'normal');
    doc.setFontSize(valueSize);
    doc.text(data['doctor-name'] || '', leftMargin + 65, yPosition);
    yPosition += fieldSpacing;
    
    // Disease Start Date
    doc.setFont(labelFont, 'normal');
    doc.setFontSize(labelSize);
    doc.text('b. Disease Start on ?', leftMargin + 2, yPosition);
    doc.setFont(labelFont, 'normal');
    doc.setFontSize(valueSize);
    doc.text(data['disease-start-date'] || '', leftMargin + 65, yPosition);
    yPosition += fieldSpacing;
    
    // Treatment Details - with adaptive sizing
    doc.setFont(labelFont, 'normal');
    doc.setFontSize(labelSize);
    doc.text('c. Treatment Details ?', leftMargin + 2, yPosition);
    
    if (data['treatment-details']) {
      const maxTreatmentHeight = 18; // ⚙️ ADJUSTABLE: Max height for treatment details (currently 18mm)
      
      doc.setFont('times', 'normal');
      doc.setTextColor(0, 0, 0);
      const optimal = calculateOptimalFontSize(
        doc,
        data['treatment-details'],
        contentWidth - 65,
        maxTreatmentHeight,
        9,
        7
      );
      
      doc.setFontSize(optimal.fontSize);
      const lineHeight = optimal.fontSize * 0.4;
      let textY = yPosition;
      
      for (const line of optimal.textLines) {
        doc.text(line, leftMargin + 65, textY);
        textY += lineHeight;
      }
      
      yPosition = textY + 2;
    } else {
      yPosition += fieldSpacing;
    }
    
    yPosition += 3; // ⚙️ ADJUSTABLE: Space after section (currently 3mm)
    
    // ========== SECTION III: POSTMORTEM & VALUATION DETAIL ==========
    console.log('[ExpAssessmentPdf] Adding Section III: Postmortem & Valuation Detail');
    
    // Section header
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.text('III. POSTMORTEM & VALUATION DETAIL', leftMargin, yPosition);
    yPosition += 5;
    
    // Post-Mortem held by
    doc.setFont(labelFont, 'normal');
    doc.setFontSize(labelSize);
    doc.text('a. Post-Mortem held by ?', leftMargin + 2, yPosition);
    doc.setFont(labelFont, 'normal');
    doc.setFontSize(valueSize);
    doc.text(data['postmortem-by'] || '', leftMargin + 65, yPosition);
    yPosition += fieldSpacing;
    
    // Date & Time (Death)
    doc.setFont(labelFont, 'normal');
    doc.setFontSize(labelSize);
    doc.text('b. Date & Time (Death) ?', leftMargin + 2, yPosition);
    doc.setFont(labelFont, 'normal');
    doc.setFontSize(valueSize);
    doc.text(data['death-datetime'] || '', leftMargin + 65, yPosition);
    yPosition += fieldSpacing;
    
    // Post-Mortem held
    doc.setFont(labelFont, 'normal');
    doc.setFontSize(labelSize);
    doc.text('c. Post-Mortem held ?', leftMargin + 2, yPosition);
    doc.setFont(labelFont, 'normal');
    doc.setFontSize(valueSize);
    doc.text(data['postmortem-datetime'] || '', leftMargin + 65, yPosition);
    yPosition += 7;
    
    // ========== ANIMAL DETAIL/CARCASS DETAILS TABLE ==========
    console.log('[ExpAssessmentPdf] Adding Animal Detail/Carcass Details Table');
    
    // Section header
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.text('ANIMAL DETAIL/CARCASS DETAILS', leftMargin, yPosition);
    yPosition += 5;
    
    // Table styling - matching component exactly
    const tableY = yPosition;
    const rowHeight = 5; // ⚙️ ADJUSTABLE: Row height (currently 5mm)
    const col1Width = contentWidth * 0.18; // 18%
    const col2Width = contentWidth * 0.22; // ⚙️ ADJUSTABLE: Reduced from 26% to 22% to give more space to milk status
    const col3Width = contentWidth * 0.28; // ⚙️ ADJUSTABLE: Increased from 24% to 28% to fit "Milk Status ? At Start" in one line
    const col4Width = contentWidth * 0.32; // 32%
    
    doc.setDrawColor(208, 208, 208); // #d0d0d0
    doc.setLineWidth(0.1);
    doc.setFontSize(9);
    
    let currentY = tableY;
    let currentX = leftMargin;
    
    // Row 1: TAG NO ? | TAG INTACT ?
    // TAG NO ? header
    doc.setFillColor(249, 249, 249); // #f9f9f9
    doc.rect(currentX, currentY, col1Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('TAG NO ?', currentX + 1.5, currentY + 3.5);
    currentX += col1Width;
    
    // TAG NO ? value
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col2Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'bold');
    doc.setTextColor(0, 102, 204); // #0066cc - Blue color
    doc.text(data['tag-no'] || '', currentX + 1.5, currentY + 3.5);
    currentX += col2Width;
    
    // TAG INTACT ? header
    doc.setFillColor(249, 249, 249);
    doc.rect(currentX, currentY, col3Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('TAG INTACT ?', currentX + 1.5, currentY + 3.5);
    currentX += col3Width;
    
    // TAG INTACT ? value
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col4Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(data['tag-intact'] || '', currentX + 1.5, currentY + 3.5);
    
    // Row 2: BREED ? | Milk Status ? At Start
    currentY += rowHeight;
    currentX = leftMargin;
    
    doc.setFillColor(249, 249, 249);
    doc.rect(currentX, currentY, col1Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('BREED ?', currentX + 1.5, currentY + 3.5);
    currentX += col1Width;
    
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col2Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'bold');
    doc.setTextColor(34, 139, 34); // #228B22 - Green color
    doc.text(data['breed'] || '', currentX + 1.5, currentY + 3.5);
    currentX += col2Width;
    
    doc.setFillColor(249, 249, 249);
    doc.rect(currentX, currentY, col3Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'bold');
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(7.5); // ⚙️ ADJUSTABLE: Smaller font to fit in one line
    doc.text('Milk Status ? At Start', currentX + 1.5, currentY + 3.5);
    doc.setFontSize(9); // Reset to normal size
    currentX += col3Width;
    
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col4Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'normal');
    doc.setTextColor(0, 102, 204); // #0066cc
    doc.text(incidentFormData?.milkAtStart || '', currentX + 1.5, currentY + 3.5); // This comes from Redux incidentFormData
    
    // Row 3: AGE ? | Milk Status ? 2-Month Before
    currentY += rowHeight;
    currentX = leftMargin;
    
    doc.setFillColor(249, 249, 249);
    doc.rect(currentX, currentY, col1Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('AGE ?', currentX + 1.5, currentY + 3.5);
    currentX += col1Width;
    
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col2Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(data['age'] || '', currentX + 1.5, currentY + 3.5);
    currentX += col2Width;
    
    doc.setFillColor(249, 249, 249);
    doc.rect(currentX, currentY, col3Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'bold');
    doc.setFontSize(6.5); // ⚙️ ADJUSTABLE: Smaller font to fit "2-Month Before" in one line
    doc.text('Milk Status ? 2-Month Before', currentX + 1.5, currentY + 3.5);
    doc.setFontSize(9); // Reset to normal size
    currentX += col3Width;
    
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col4Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'normal');
    doc.setTextColor(0, 102, 204);
    doc.text(incidentFormData?.milk2MonthBefore || '', currentX + 1.5, currentY + 3.5); // This comes from Redux incidentFormData
    
    // Row 4: COLOUR ? | Milk Status ? At Death
    currentY += rowHeight;
    currentX = leftMargin;
    
    doc.setFillColor(249, 249, 249);
    doc.rect(currentX, currentY, col1Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('COLOUR ?', currentX + 1.5, currentY + 3.5);
    currentX += col1Width;
    
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col2Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'normal');
    doc.text(data['colour'] || '', currentX + 1.5, currentY + 3.5);
    currentX += col2Width;
    
    doc.setFillColor(249, 249, 249);
    doc.rect(currentX, currentY, col3Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'bold');
    doc.setFontSize(7.5); // ⚙️ ADJUSTABLE: Smaller font to fit in one line
    doc.text('Milk Status ? At Death', currentX + 1.5, currentY + 3.5);
    doc.setFontSize(9); // Reset to normal size
    currentX += col3Width;
    
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col4Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'normal');
    doc.setTextColor(0, 102, 204);
    doc.text(incidentFormData?.milkAtDeath || '', currentX + 1.5, currentY + 3.5); // This comes from Redux incidentFormData
    
    // Row 5: HORNS ? | CALVING ?
    currentY += rowHeight;
    currentX = leftMargin;
    
    doc.setFillColor(249, 249, 249);
    doc.rect(currentX, currentY, col1Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('HORNS ?', currentX + 1.5, currentY + 3.5);
    currentX += col1Width;
    
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col2Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'normal');
    doc.text(data['horns'] || '', currentX + 1.5, currentY + 3.5);
    currentX += col2Width;
    
    doc.setFillColor(249, 249, 249);
    doc.rect(currentX, currentY, col3Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'bold');
    doc.text('CALVING ?', currentX + 1.5, currentY + 3.5);
    currentX += col3Width;
    
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col4Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'normal');
    doc.text(data['calving'] || '', currentX + 1.5, currentY + 3.5);
    
    // Row 6: MARKS ? | PREGNANCY ?
    currentY += rowHeight;
    currentX = leftMargin;
    
    doc.setFillColor(249, 249, 249);
    doc.rect(currentX, currentY, col1Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'bold');
    doc.text('MARKS ?', currentX + 1.5, currentY + 3.5);
    currentX += col1Width;
    
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col2Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'normal');
    doc.text(data['marks'] || '', currentX + 1.5, currentY + 3.5);
    currentX += col2Width;
    
    doc.setFillColor(249, 249, 249);
    doc.rect(currentX, currentY, col3Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'bold');
    doc.text('PREGNANCY ?', currentX + 1.5, currentY + 3.5);
    currentX += col3Width;
    
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col4Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'normal');
    doc.text(data['pregnancy'] || '', currentX + 1.5, currentY + 3.5);
    
    // Row 7: Condition ? | Others?
    currentY += rowHeight;
    currentX = leftMargin;
    
    doc.setFillColor(249, 249, 249);
    doc.rect(currentX, currentY, col1Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'bold');
    doc.text('Condition ?', currentX + 1.5, currentY + 3.5);
    currentX += col1Width;
    
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col2Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'normal');
    doc.text(data['condition'] || '', currentX + 1.5, currentY + 3.5);
    currentX += col2Width;
    
    doc.setFillColor(249, 249, 249);
    doc.rect(currentX, currentY, col3Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'bold');
    doc.text('Others?', currentX + 1.5, currentY + 3.5);
    currentX += col3Width;
    
    doc.setFillColor(255, 255, 255);
    doc.rect(currentX, currentY, col4Width, rowHeight, 'FD');
    doc.setFont(labelFont, 'normal');
    doc.text(data['others'] || '', currentX + 1.5, currentY + 3.5);
    
    yPosition = currentY + rowHeight + 5; // ⚙️ ADJUSTABLE: Space after table (currently 5mm)
    
    // ========== CAUSE OF DEATH ==========
    console.log('[ExpAssessmentPdf] Adding Cause of Death section');
    
    // Cause of Death header
    doc.setFont(labelFont, 'bold');
    doc.setFontSize(9);
    doc.setTextColor(0, 0, 0);
    doc.text('Cause of Death:', leftMargin, yPosition);
    yPosition += 4;
    
    if (data['cause-death-text']) {
      const maxCauseHeight = 18; // ⚙️ ADJUSTABLE: Max height for cause of death (currently 18mm)
      
      doc.setFont('times', 'normal');
      const optimal = calculateOptimalFontSize(
        doc,
        data['cause-death-text'],
        contentWidth - 4,
        maxCauseHeight,
        9,
        7
      );
      
      doc.setFontSize(optimal.fontSize);
      const lineHeight = optimal.fontSize * 0.4;
      let textY = yPosition;
      
      for (const line of optimal.textLines) {
        doc.text(line, leftMargin + 2, textY);
        textY += lineHeight;
      }
      
      yPosition = textY + 3;
    }
    
    // ========== VALUATION AT DEATH & MARKET VALUE ==========
    // This is a horizontal row with two fields
    doc.setFont(labelFont, 'bold');
    doc.setFontSize(9);
    doc.setTextColor(0, 0, 0);
    doc.text('VALUATION AT DEATH :', leftMargin, yPosition);
    doc.setFont(labelFont, 'bold');
    doc.setTextColor(0, 102, 204); // Blue color for value
    doc.text(data['valuation-death'] || '', leftMargin + 48, yPosition);
    
    // MARKET VALUE on the same line
    doc.setFont(labelFont, 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('MARKET VALUE :', leftMargin + 75, yPosition);
    doc.setFont(labelFont, 'bold');
    doc.setTextColor(128, 0, 0); // #800000 - Maroon color for value
    doc.text(data['market-value'] || '', leftMargin + 108, yPosition);
    
    yPosition += 7;
    
    // ========== SECTION 5: ASSESSMENT TABLE ==========
    console.log('[ExpAssessmentPdf] Adding Section 5: Assessment Table');
    
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text('5. ASSESSMENT', leftMargin, yPosition);
    yPosition += 5;
    
    const assessTableY = yPosition;
    const assessRowHeight = 5.5; // ⚙️ ADJUSTABLE: Assessment row height (currently 5.5mm)
    const labelColWidth = contentWidth * 0.35;
    const valueColWidth = contentWidth * 0.25;
    const notesColWidth = contentWidth * 0.40;
    
    doc.setFontSize(9);
    
    // Assessment rows data - matching exact structure from component
    const assessmentRows = [
      { label: 'a. Value at Commencement', value: data['value-commencement'], notes: data['notes-commencement'] },
      { label: 'b. Market Value (At Death)', value: data['market-value-death'], notes: data['notes-market-value'] },
      { label: 'd. GROSS LOSS CONSIDERED', value: data['gross-loss'], notes: data['notes-gross-loss'], highlight: true },
      { label: 'e. Deduction for PTD (Yield)', value: data['deduction-ptd'], notes: data['notes-ptd'] },
      { label: 'f. Less Excess', value: data['less-excess'], notes: data['notes-excess'] },
      { label: 'g. NET LOSS (Assessed)', value: data['net-loss'], notes: data['notes-net-loss'], highlight: true }
    ];
    
    currentY = assessTableY;
    
    assessmentRows.forEach((row, index) => {
      currentX = leftMargin;
      
      // Label column - gray background
      doc.setFillColor(245, 245, 245); // #f5f5f5
      doc.rect(currentX, currentY, labelColWidth, assessRowHeight, 'FD');
      doc.setFont(labelFont, 'bold');
      doc.setTextColor(0, 0, 0);
      doc.text(row.label, currentX + 1.5, currentY + 3.5);
      currentX += labelColWidth;
      
      // Value column - special background for GROSS LOSS
      if (row.highlight && row.label.includes('GROSS LOSS')) {
        doc.setFillColor(255, 250, 205); // #fffacd - Light yellow
      } else {
        doc.setFillColor(255, 255, 255);
      }
      doc.rect(currentX, currentY, valueColWidth, assessRowHeight, 'FD');
      doc.setFont(labelFont, row.highlight ? 'bold' : 'normal');
      doc.setTextColor(row.highlight ? 0 : 0, row.highlight ? 102 : 0, row.highlight ? 204 : 0); // Blue if highlighted
      doc.text(row.value || '', currentX + valueColWidth - 2, currentY + 3.5, { align: 'right' });
      currentX += valueColWidth;
      
      // Notes column
      doc.setFillColor(255, 255, 255);
      doc.rect(currentX, currentY, notesColWidth, assessRowHeight, 'FD');
      doc.setFont(labelFont, row.highlight ? 'bold' : 'italic');
      doc.setTextColor(0, 0, 0);
      doc.text(row.notes || '', currentX + 1.5, currentY + 3.5);
      
      currentY += assessRowHeight;
    });
    
    yPosition = currentY + 5;
    
    // ========== COMMENT SECTION (ALWAYS SHOWN) ==========
    console.log('[ExpAssessmentPdf] Adding Comment section');
    
    // Always show the "Comment" header
    doc.setFont(labelFont, 'bold');
    doc.setFontSize(9);
    doc.setTextColor(0, 0, 0);
    doc.text('Comment', leftMargin, yPosition);
    yPosition += 4;
    
    // Show comment text if available
    if (data['assessment-comment'] && data['assessment-comment'].trim() !== '') {
      const maxCommentHeight = 18; // ⚙️ ADJUSTABLE: Max height for comment (currently 18mm)
      
      doc.setFont('times', 'normal');
      const optimal = calculateOptimalFontSize(
        doc,
        data['assessment-comment'],
        contentWidth - 4,
        maxCommentHeight,
        9,
        7
      );
      
      doc.setFontSize(optimal.fontSize);
      const lineHeight = optimal.fontSize * 0.4;
      let textY = yPosition;
      
      for (const line of optimal.textLines) {
        doc.text(line, leftMargin + 2, textY);
        textY += lineHeight;
      }
    } else {
      // Show placeholder or empty space when no comment
      doc.setFont('times', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(150, 150, 150); // Gray color for placeholder
      doc.text('(No comment provided)', leftMargin + 2, yPosition);
    }
    
    console.log('[ExpAssessmentPdf] Assessment PDF complete');
    console.log('[ExpAssessmentPdf] Total pages:', doc.getNumberOfPages());
    
    // ========== SAVE PDF ==========
    console.log('[ExpAssessmentPdf] Saving PDF to user system');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `Assessment_Report_${timestamp}.pdf`;
    
    doc.save(filename);
    
    console.log('[ExpAssessmentPdf] ✅ PDF generated and saved successfully:', filename);
    console.log('[ExpAssessmentPdf] ========== PDF GENERATION COMPLETE ==========');
    
  } catch (error) {
    console.error('[ExpAssessmentPdf] ❌ ERROR generating PDF:', error);
    throw error;
  }
}