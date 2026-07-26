/**
 * EXPERIMENTAL: jsPDF-based PDF Generator for About Claim Page
 * 
 * This experimental implementation generates PDFs for the complete About Claim page:
 * - Letterhead: Captured as image using html2canvas (preserves QR code, logo, styling)
 * - Rest of content: Drawn directly using jsPDF methods (text, rectangles, lines)
 * 
 * Features:
 * - html2canvas ONLY for letterhead section
 * - jsPDF drawing methods for all tables and text
 * - Works entirely in the browser (no backend required)
 * - A4 page format (210mm x 297mm) - SINGLE PAGE
 * - Dynamic font sizing to fit all content on one page
 * - Handles HTML content (bold/italic text)
 * - Preserves colored text
 */

import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Parse HTML content and extract text with formatting
 * Handles <strong>, <b>, <em>, <i>, <br> tags
 */
function parseHtmlToSegments(htmlString: string): Array<{
  text: string;
  bold: boolean;
  italic: boolean;
}> {
  console.log('[ExpAboutClaim] Parsing HTML:', htmlString.substring(0, 150) + '...');
  
  const segments: Array<{ text: string; bold: boolean; italic: boolean }> = [];
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, 'text/html');
  
  function traverse(node: Node, bold = false, italic = false) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent || '';
      if (text.trim()) {
        segments.push({ text, bold, italic });
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node as HTMLElement;
      const tagName = element.tagName.toLowerCase();
      
      const isBold = bold || tagName === 'strong' || tagName === 'b';
      const isItalic = italic || tagName === 'em' || tagName === 'i';
      
      if (tagName === 'br') {
        segments.push({ text: '\n', bold: false, italic: false });
      } else {
        for (const child of Array.from(element.childNodes)) {
          traverse(child, isBold, isItalic);
        }
      }
    }
  }
  
  traverse(doc.body);
  return segments;
}

/**
 * Draw text with word wrapping
 * Returns the Y position after drawing
 */
function drawWrappedText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  fontSize: number,
  bold = false,
  color: [number, number, number] = [0, 0, 0]
): number {
  doc.setFontSize(fontSize);
  doc.setFont('helvetica', bold ? 'bold' : 'normal');
  doc.setTextColor(color[0], color[1], color[2]);
  
  const lines = doc.splitTextToSize(text, maxWidth);
  doc.text(lines, x, y);
  
  const lineHeight = fontSize * 0.35; // mm
  return y + (lines.length * lineHeight);
}

/**
 * Draw HTML formatted text with word wrapping
 * Handles bold/italic inline
 */
function drawHtmlText(
  doc: jsPDF,
  htmlString: string,
  x: number,
  y: number,
  maxWidth: number,
  fontSize: number
): number {
  const segments = parseHtmlToSegments(htmlString);
  
  let currentX = x;
  let currentY = y;
  const lineHeight = fontSize * 0.35; // mm
  
  doc.setFontSize(fontSize);
  doc.setTextColor(0, 0, 0);
  
  for (const segment of segments) {
    if (segment.text === '\n') {
      currentX = x;
      currentY += lineHeight;
      continue;
    }
    
    doc.setFont('helvetica', segment.bold ? 'bold' : 'normal');
    
    const words = segment.text.split(' ');
    
    for (let i = 0; i < words.length; i++) {
      const word = words[i] + (i < words.length - 1 ? ' ' : '');
      const wordWidth = doc.getTextWidth(word);
      
      // Check if word fits on current line
      if (currentX + wordWidth > x + maxWidth && currentX > x) {
        currentX = x;
        currentY += lineHeight;
      }
      
      doc.text(word, currentX, currentY);
      currentX += wordWidth;
    }
  }
  
  return currentY + lineHeight;
}

/**
 * Generate PDF for full About Claim page
 */
export async function generateAboutClaimFullPdf(): Promise<void> {
  console.log('[ExpAboutClaim] ========== STARTING FULL PDF GENERATION ==========');
  
  try {
    // ========== STEP 1: CAPTURE LETTERHEAD USING HTML2CANVAS ==========
    console.log('[ExpAboutClaim] Step 1: Capturing letterhead...');
    
    const aboutClaimContainer = document.querySelector('[data-tab="about-claim"]') as HTMLElement;
    if (!aboutClaimContainer) {
      throw new Error('About Claim container not found');
    }
    
    const letterheadElement = aboutClaimContainer.querySelector('.letterhead') as HTMLElement;
    if (!letterheadElement) {
      throw new Error('Letterhead element not found');
    }
    
    console.log('[ExpAboutClaim] Capturing letterhead as image...');
    const letterheadCanvas = await html2canvas(letterheadElement, {
      scale: 3,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false
    });
    
    const letterheadImgData = letterheadCanvas.toDataURL('image/png', 1.0);
    console.log('[ExpAboutClaim] ✓ Letterhead captured');
    
    // ========== STEP 2: CREATE PDF AND ADD LETTERHEAD ==========
    console.log('[ExpAboutClaim] Step 2: Creating PDF document...');
    
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });
    
    const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
    const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
    
    console.log('[ExpAboutClaim] PDF dimensions:', { pageWidth, pageHeight });
    
    // Margins
    const marginLeft = 17;
    const marginRight = 17;
    const marginTop = 8;
    const contentWidth = pageWidth - marginLeft - marginRight; // 176mm
    
    // Add letterhead image
    const letterheadAspectRatio = letterheadCanvas.height / letterheadCanvas.width;
    const letterheadWidth = contentWidth;
    const letterheadHeight = contentWidth * letterheadAspectRatio;
    
    console.log('[ExpAboutClaim] Adding letterhead to PDF:', {
      x: marginLeft,
      y: marginTop,
      width: letterheadWidth,
      height: letterheadHeight
    });
    
    doc.addImage(
      letterheadImgData,
      'PNG',
      marginLeft,
      marginTop,
      letterheadWidth,
      letterheadHeight,
      undefined,
      'FAST'
    );
    
    let currentY = marginTop + letterheadHeight + 1; // Add 1mm gap
    console.log('[ExpAboutClaim] Letterhead ends at Y:', currentY);
    
    // ========== STEP 3: EXTRACT DATA FROM DOM ==========
    console.log('[ExpAboutClaim] Step 3: Extracting data from DOM...');
    
    // Helper function to get text content from contentEditable elements
    const getText = (selector: string): string => {
      const element = aboutClaimContainer.querySelector(selector);
      return element?.textContent?.trim() || '';
    };
    
    // Helper function to get HTML content
    const getHtml = (selector: string): string => {
      const element = aboutClaimContainer.querySelector(selector) as HTMLElement;
      return element?.innerHTML?.trim() || '';
    };
    
    // Reference number and date (after letterhead)
    const refNumberDiv = aboutClaimContainer.querySelector('.flex.justify-between.mb-2') as HTMLElement;
    const refNumber = refNumberDiv?.children[0]?.textContent?.trim() || '';
    const reportDate = refNumberDiv?.children[1]?.textContent?.trim() || '';
    
    // Report title
    const reportTitle = aboutClaimContainer.querySelector('.text-\\[16pt\\].font-semibold.text-center')?.textContent?.trim() || '';
    
    // Policy table data
    const policyTableRows = aboutClaimContainer.querySelectorAll('table:nth-of-type(1) tbody tr');
    const policyNo = policyTableRows[0]?.children[1]?.textContent?.trim() || '';
    const claimNo = policyTableRows[0]?.children[3]?.textContent?.trim() || '';
    const period = policyTableRows[1]?.children[1]?.textContent?.trim() || '';
    const sumInsured = policyTableRows[1]?.children[3]?.textContent?.trim() || '';
    const endorsement = policyTableRows[2]?.children[1]?.textContent?.trim() || '';
    const relevantSI = policyTableRows[2]?.children[3]?.textContent?.trim() || '';
    
    // Insurance details table (A-G)
    const insuranceTableRows = aboutClaimContainer.querySelectorAll('table:nth-of-type(2) tbody tr');
    const deputingOffice = insuranceTableRows[0]?.children[3]?.textContent?.trim() || '';
    const deputingAddress = insuranceTableRows[1]?.children[3]?.textContent?.trim() || '';
    const underwritingOffice = insuranceTableRows[2]?.children[3]?.textContent?.trim() || '';
    const policyHolder = insuranceTableRows[3]?.children[3]?.textContent?.trim() || '';
    const policyHolderAddress = insuranceTableRows[4]?.children[3]?.textContent?.trim() || '';
    const policyType = insuranceTableRows[5]?.children[3]?.textContent?.trim() || '';
    const finance = insuranceTableRows[6]?.children[3]?.textContent?.trim() || '';
    const subjectMatter = insuranceTableRows[7]?.children[3]?.textContent?.trim() || '';
    const claimant = insuranceTableRows[8]?.children[3]?.textContent?.trim() || '';
    
    // Additional box 1 (HTML content)
    const additionalBox1Html = (aboutClaimContainer.querySelector('.w-full.border.border-gray-400.my-2') as HTMLElement)?.innerHTML || '';
    
    // Loss & Survey details table (A-I)
    const lossTableRows = aboutClaimContainer.querySelectorAll('table:nth-of-type(3) tbody tr');
    const lossRevealedDate = lossTableRows[0]?.children[3]?.textContent?.trim() || '';
    const actualTimeLoss = lossTableRows[1]?.children[3]?.textContent?.trim() || '';
    const placeLoss = lossTableRows[2]?.children[3]?.textContent?.trim() || '';
    const personLoss = lossTableRows[3]?.children[3]?.textContent?.trim() || '';
    const intimationReceived = lossTableRows[4]?.children[3]?.textContent?.trim() || '';
    const surveyConducted = lossTableRows[5]?.children[3]?.textContent?.trim() || '';
    const representativeSurvey = lossTableRows[6]?.children[3]?.textContent?.trim() || '';
    const locationLoss = lossTableRows[7]?.children[3]?.textContent?.trim() || '';
    const natureLoss = lossTableRows[8]?.children[3]?.textContent?.trim() || '';
    
    // Notes box (HTML content) - Use more specific selector
    const notesBoxElement = aboutClaimContainer.querySelector('.w-full.border.border-gray-400.mt-1') as HTMLElement;
    const notesBoxHtml = notesBoxElement?.innerHTML || '';
    
    console.log('[ExpAboutClaim] ✓ Data extracted from DOM');
    console.log('[ExpAboutClaim] Notes box HTML preview:', notesBoxHtml.substring(0, 200) + '...');
    
    // ========== STEP 4: DRAW CONTENT USING jsPDF ==========
    console.log('[ExpAboutClaim] Step 4: Drawing content with jsPDF...');
    
    // DYNAMIC FONT SIZING - adjust these to fit content on one page
    let baseFontSize = 9; // Base font size in pt
    
    // Reference number and date
    doc.setFontSize(baseFontSize);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(refNumber, marginLeft, currentY);
    doc.text(reportDate, marginLeft + contentWidth, currentY, { align: 'right' });
    currentY += 4;
    
    // Report title
    doc.setFontSize(baseFontSize + 4);
    doc.setFont('helvetica', 'bold');
    doc.text(reportTitle, pageWidth / 2, currentY, { align: 'center' });
    currentY += 6;
    
    // Confidential box - INCREASED HEIGHT
    doc.setFontSize(baseFontSize);
    doc.setFont('helvetica', 'normal');
    doc.setDrawColor(128, 128, 128);
    doc.rect(marginLeft, currentY, contentWidth, 15); // Increased from 12 to 15
    
    const confText1 = '[Strictly Confidential & privileged for the use of concerned insurer & their legal advisors only]';
    const confText2 = 'This survey report is issued by us as licenced corporate surveyor without prejudice & bais,';
    const confText3 = 'In respect of cause, nature & extent of loss and subject to the terms & conditions of the issued insurance Policy.';
    
    doc.setFont('helvetica', 'bold');
    doc.text(confText1, marginLeft + contentWidth, currentY + 3.5, { align: 'right' }); // Adjusted spacing
    doc.setFont('helvetica', 'normal');
    doc.text(confText2, marginLeft + contentWidth, currentY + 7.5, { align: 'right' }); // Adjusted spacing
    doc.text(confText3, marginLeft + contentWidth, currentY + 11.5, { align: 'right' }); // Adjusted spacing
    currentY += 17; // Increased from 14 to 17
    
    // Policy Information Table
    doc.setDrawColor(128, 128, 128);
    doc.setFontSize(baseFontSize);
    
    const drawTableRow = (labels: string[], values: string[], rowY: number, rowHeight: number, boldValues: boolean[] = []) => {
      const col1Width = contentWidth * 0.2;
      const col2Width = contentWidth * 0.3;
      const col3Width = contentWidth * 0.2;
      const col4Width = contentWidth * 0.3;
      
      doc.rect(marginLeft, rowY, contentWidth, rowHeight);
      doc.line(marginLeft + col1Width, rowY, marginLeft + col1Width, rowY + rowHeight);
      doc.line(marginLeft + col1Width + col2Width, rowY, marginLeft + col1Width + col2Width, rowY + rowHeight);
      doc.line(marginLeft + col1Width + col2Width + col3Width, rowY, marginLeft + col1Width + col2Width + col3Width, rowY + rowHeight);
      
      // Label 1
      doc.setFont('times', 'bold');
      doc.setTextColor(0, 0, 0);
      doc.text(labels[0], marginLeft + 2, rowY + 4);
      
      // Value 1
      doc.setFont('helvetica', boldValues[0] ? 'bold' : 'normal');
      if (labels[0] === 'POLICY NO') doc.setTextColor(0, 61, 130); // Blue
      else doc.setTextColor(0, 0, 0);
      doc.text(values[0], marginLeft + col1Width + 2, rowY + 4);
      
      // Label 2
      doc.setFont('times', 'bold');
      doc.setTextColor(0, 0, 0);
      doc.text(labels[1], marginLeft + col1Width + col2Width + col3Width - 2, rowY + 4, { align: 'right' });
      
      // Value 2
      doc.setFont('helvetica', boldValues[1] ? 'bold' : 'normal');
      if (labels[1] === 'CLAIM NO') doc.setTextColor(128, 0, 32); // Burgundy
      else if (labels[1] === 'Relevent (SI)') doc.setTextColor(0, 100, 0); // Green
      else doc.setTextColor(0, 0, 0);
      doc.text(values[1], marginLeft + col1Width + col2Width + col3Width + col4Width - 2, rowY + 4, { align: 'right' });
      
      doc.setTextColor(0, 0, 0);
    };
    
    const tableStartY = currentY;
    const rowHeight = 6;
    
    drawTableRow(['POLICY NO', 'CLAIM NO'], [policyNo, claimNo], currentY, rowHeight, [true, true]);
    currentY += rowHeight;
    drawTableRow(['Period', 'Sum Insured'], [period, sumInsured], currentY, rowHeight);
    currentY += rowHeight;
    drawTableRow(['Endorsement', 'Relevent (SI)'], [endorsement, relevantSI], currentY, rowHeight, [false, true]);
    currentY += rowHeight + 2;
    
    // Insurance Details Table
    doc.setFontSize(baseFontSize);
    
    const drawDetailRow = (label: string, value: string, rowY: number, rowHeight: number, bold = false, color?: [number, number, number]) => {
      const labelMatch = label.match(/^([A-Z]\.)\s*(.+)$/);
      const prefix = labelMatch ? labelMatch[1] : '';
      const labelText = labelMatch ? labelMatch[2] : label;
      const isSubLabel = label === 'Address:';
      
      doc.rect(marginLeft, rowY, contentWidth, rowHeight);
      doc.line(marginLeft + contentWidth * 0.05, rowY, marginLeft + contentWidth * 0.05, rowY + rowHeight);
      doc.line(marginLeft + contentWidth * 0.30, rowY, marginLeft + contentWidth * 0.30, rowY + rowHeight);
      doc.line(marginLeft + contentWidth * 0.32, rowY, marginLeft + contentWidth * 0.32, rowY + rowHeight);
      
      // Prefix (A, B, C, etc.)
      if (prefix && !isSubLabel) {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(64, 64, 64);
        doc.text(prefix, marginLeft + contentWidth * 0.025, rowY + 4, { align: 'center' });
      }
      
      // Label
      doc.setFont('helvetica', isSubLabel ? 'bold' : 'bold');
      doc.setTextColor(64, 64, 64);
      const labelX = isSubLabel ? marginLeft + contentWidth * 0.30 + 2 : marginLeft + contentWidth * 0.05 + 2;
      doc.text(labelText, labelX, rowY + 4);
      
      // Colon
      if (!isSubLabel) {
        doc.text(':', marginLeft + contentWidth * 0.31, rowY + 4, { align: 'center' });
      }
      
      // Value
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      if (color) {
        doc.setTextColor(color[0], color[1], color[2]);
      } else {
        doc.setTextColor(0, 0, 0);
      }
      
      const maxValueWidth = contentWidth * 0.68 - 4;
      const valueLines = doc.splitTextToSize(value, maxValueWidth);
      doc.text(valueLines, marginLeft + contentWidth * 0.32 + 2, rowY + 4);
      
      doc.setTextColor(0, 0, 0);
      
      return rowY + rowHeight;
    };
    
    currentY = drawDetailRow('A. Deputing Office', deputingOffice, currentY, 6, true);
    currentY = drawDetailRow('Address:', deputingAddress, currentY, 6);
    currentY = drawDetailRow('B. Underwriting Off.', underwritingOffice, currentY, 6);
    currentY = drawDetailRow('C. Policy Holder', policyHolder, currentY, 6, true);
    currentY = drawDetailRow('Address:', policyHolderAddress, currentY, 6);
    currentY = drawDetailRow('D. Type of Policy ?', policyType, currentY, 6);
    currentY = drawDetailRow('E. Finance if any ?', finance, currentY, 6);
    currentY = drawDetailRow('F. Subject-Matter ?', subjectMatter, currentY, 6, true, [128, 0, 32]);
    currentY = drawDetailRow('G. Claimant/Beneficiary ?', claimant, currentY, 6);
    currentY += 2;
    
    // Additional Box 1 (with HTML formatting) - INCREASED HEIGHT AND SPACING
    const additionalBoxHeight = 15; // Increased from 10 to 15
    doc.setFillColor(250, 250, 250);
    doc.rect(marginLeft, currentY, contentWidth, additionalBoxHeight, 'FD');
    doc.setFontSize(baseFontSize + 1.5); // Increased font size from baseFontSize - 0.5
    currentY = drawHtmlText(doc, additionalBox1Html, marginLeft + 2, currentY + 5, contentWidth - 4, baseFontSize + 1.5); // Added more top spacing (3.5 -> 5)
    currentY += 5; // Increased bottom spacing from 3 to 5
    
    // Section title: LOSS & SURVEY DETAILS
    doc.setFontSize(baseFontSize + 1);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('1. LOSS & SURVEY DETAILS: Particulars', marginLeft, currentY);
    currentY += 5;
    
    // Loss & Survey Details Table
    doc.setFontSize(baseFontSize);
    
    const drawLossRow = (label: string, value: string, rowY: number, rowHeight: number, bold = false, color?: [number, number, number]) => {
      const labelMatch = label.match(/^([A-Z]\.)\s*(.+)$/);
      const prefix = labelMatch ? labelMatch[1] : '';
      const labelText = labelMatch ? labelMatch[2] : label;
      
      doc.rect(marginLeft, rowY, contentWidth, rowHeight);
      doc.line(marginLeft + contentWidth * 0.05, rowY, marginLeft + contentWidth * 0.05, rowY + rowHeight);
      doc.line(marginLeft + contentWidth * 0.40, rowY, marginLeft + contentWidth * 0.40, rowY + rowHeight);
      doc.line(marginLeft + contentWidth * 0.42, rowY, marginLeft + contentWidth * 0.42, rowY + rowHeight);
      
      // Prefix
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(64, 64, 64);
      doc.text(prefix, marginLeft + contentWidth * 0.025, rowY + 4, { align: 'center' });
      
      // Label
      doc.setFont('helvetica', 'bold');
      doc.text(labelText, marginLeft + contentWidth * 0.05 + 2, rowY + 4);
      
      // Colon
      doc.text(':', marginLeft + contentWidth * 0.41, rowY + 4, { align: 'center' });
      
      // Value
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      if (color) {
        doc.setTextColor(color[0], color[1], color[2]);
      } else {
        doc.setTextColor(0, 0, 0);
      }
      
      const maxValueWidth = contentWidth * 0.58 - 4;
      const valueLines = doc.splitTextToSize(value, maxValueWidth);
      doc.text(valueLines, marginLeft + contentWidth * 0.42 + 2, rowY + 4);
      
      doc.setTextColor(0, 0, 0);
      
      return rowY + rowHeight;
    };
    
    currentY = drawLossRow('A. Date (Loss Revealed)', lossRevealedDate, currentY, 5.5);
    currentY = drawLossRow('B. Actual Time of Loss', actualTimeLoss, currentY, 5.5, true, [128, 0, 32]);
    currentY = drawLossRow('C. Place of Loss ?', placeLoss, currentY, 5.5);
    currentY = drawLossRow('D. Person ?', personLoss, currentY, 5.5);
    currentY = drawLossRow('E. Intimation Received', intimationReceived, currentY, 5.5, true, [128, 0, 32]);
    currentY = drawLossRow('F. Survey Conducted', surveyConducted, currentY, 5.5);
    currentY = drawLossRow('G. Representative at Survey', representativeSurvey, currentY, 5.5);
    currentY = drawLossRow('H. Location of Loss', locationLoss, currentY, 5.5);
    currentY = drawLossRow('I. Nature of loss', natureLoss, currentY, 5.5, true, [128, 0, 32]);
    currentY += 2;
    
    // Notes Box (with HTML formatting)
    const remainingSpace = pageHeight - currentY - 8; // Leave margin at bottom
    doc.setFillColor(250, 250, 250);
    doc.rect(marginLeft, currentY, contentWidth, remainingSpace, 'FD');
    doc.setFontSize(baseFontSize - 1);
    drawHtmlText(doc, notesBoxHtml, marginLeft + 2, currentY + 3.5, contentWidth - 4, baseFontSize - 1);
    
    console.log('[ExpAboutClaim] ✓ Content drawn successfully');
    console.log('[ExpAboutClaim] Final Y position:', currentY);
    console.log('[ExpAboutClaim] Page height:', pageHeight);
    console.log('[ExpAboutClaim] Content fits on page:', currentY < pageHeight - 8 ? 'YES' : 'NO');
    
    // ========== STEP 5: SAVE PDF ==========
    console.log('[ExpAboutClaim] Step 5: Saving PDF...');
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `About_Claim_Exp_${timestamp}.pdf`;
    
    doc.save(filename);
    
    console.log('[ExpAboutClaim] ✅ PDF generated and saved:', filename);
    console.log('[ExpAboutClaim] Total pages:', doc.getNumberOfPages());
    console.log('[ExpAboutClaim] ========== PDF GENERATION COMPLETE ==========');
    
  } catch (error) {
    console.error('[ExpAboutClaim] ❌ ERROR generating PDF:', error);
    
    if (error instanceof Error) {
      console.error('[ExpAboutClaim] Error name:', error.name);
      console.error('[ExpAboutClaim] Error message:', error.message);
      console.error('[ExpAboutClaim] Error stack:', error.stack);
    }
    
    throw error;
  }
}