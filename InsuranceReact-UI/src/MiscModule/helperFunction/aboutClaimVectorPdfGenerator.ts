import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { AboutClaimFieldData } from '../../MISC_DUMMY_DATA/AboutClaimPageDummyData';

function cleanText(text: string | undefined | null): string {
  if (!text) return '';
  return text.replace(/₹/g, 'Rs.').replace(/\u20B9/g, 'Rs.');
}

/**
 * Parse HTML content and extract text with formatting
 * Handles <strong>, <b>, <em>, <i>, <br> tags
 */
function parseHtmlToSegments(htmlString: string): Array<{
  text: string;
  bold: boolean;
  italic: boolean;
}> {
  const segments: Array<{ text: string; bold: boolean; italic: boolean }> = [];
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, 'text/html');
  
  function traverse(node: Node, bold = false, italic = false) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent || '';
      if (text.trim() || text === ' ') {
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
    
    const words = cleanText(segment.text).split(/(\s+)/);
    
    for (const word of words) {
      const wordWidth = doc.getTextWidth(word);
      
      // Check if word fits on current line (if it's not a space at the start of a line)
      if (currentX + wordWidth > x + maxWidth && currentX > x) {
        currentX = x;
        currentY += lineHeight;
        // Skip leading space on new line
        if (word.trim() === '') continue;
      }
      
      doc.text(word, currentX, currentY);
      currentX += wordWidth;
    }
  }
  
  return currentY + lineHeight;
}

/**
 * Generate PDF for full About Claim page using vector drawing primitives
 */
export async function generateAboutClaimVectorPdf(
  container: HTMLElement,
  data: AboutClaimFieldData,
  reportTitle: string,
  referenceNumber: string,
  reportDate: string
): Promise<string> {
  console.log('[AboutClaimVectorPdf] ========== STARTING VECTOR PDF GENERATION ==========');
  
  // 1. Capture letterhead using html2canvas
  const letterheadElement = container.querySelector('.letterhead') as HTMLElement;
  if (!letterheadElement) {
    throw new Error('Letterhead element not found');
  }
  
  console.log('[AboutClaimVectorPdf] Capturing letterhead...');
  const letterheadCanvas = await html2canvas(letterheadElement, {
    scale: 3,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    logging: false
  });
  
  const letterheadImgData = letterheadCanvas.toDataURL('image/png', 1.0);
  console.log('[AboutClaimVectorPdf] Letterhead captured successfully');
  
  // 2. Create PDF document
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true
  });
  
  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  
  // Margins
  const marginLeft = 17;
  const marginRight = 17;
  const marginTop = 8;
  const contentWidth = pageWidth - marginLeft - marginRight; // 176mm
  
  // Add letterhead image
  const letterheadAspectRatio = letterheadCanvas.height / letterheadCanvas.width;
  const letterheadWidth = contentWidth;
  const letterheadHeight = contentWidth * letterheadAspectRatio;
  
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
  
  let currentY = marginTop + letterheadHeight + 2; // Add 2mm gap
  
  // Reference number and date
  const baseFontSize = 8.5; // Base font size
  doc.setFontSize(baseFontSize);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  doc.text(referenceNumber, marginLeft, currentY);
  doc.text(`Dated: ${reportDate}`, marginLeft + contentWidth, currentY, { align: 'right' });
  currentY += 4;
  
  // Report title
  doc.setFontSize(baseFontSize + 3.5);
  doc.setFont('helvetica', 'bold');
  doc.text(reportTitle, pageWidth / 2, currentY, { align: 'center' });
  currentY += 6;
  
  // Confidential box
  doc.setFontSize(baseFontSize - 0.5);
  doc.setFont('helvetica', 'normal');
  doc.setDrawColor(128, 128, 128);
  doc.rect(marginLeft, currentY, contentWidth, 14);
  
  const confText1 = '[Strictly Confidential & privileged for the use of concerned insurer & their legal advisors only]';
  const confText2 = 'This survey report is issued by us as licenced corporate surveyor without prejudice & bias,';
  const confText3 = 'In respect of cause, nature & extent of loss and subject to the terms & conditions of the issued insurance Policy.';
  
  doc.setFont('helvetica', 'bold');
  doc.text(confText1, marginLeft + contentWidth - 2, currentY + 3.5, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.text(confText2, marginLeft + contentWidth - 2, currentY + 7.5, { align: 'right' });
  doc.text(confText3, marginLeft + contentWidth - 2, currentY + 11.5, { align: 'right' });
  currentY += 16;
  
  // Policy Information Table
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
    if (labels[0] === 'POLICY NO') doc.setTextColor(0, 61, 130);
    else doc.setTextColor(0, 0, 0);
    doc.text(cleanText(values[0] || ''), marginLeft + col1Width + 2, rowY + 4);
    
    // Label 2
    doc.setFont('times', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text(labels[1], marginLeft + col1Width + col2Width + col3Width - 2, rowY + 4, { align: 'right' });
    
    // Value 2
    doc.setFont('helvetica', boldValues[1] ? 'bold' : 'normal');
    if (labels[1] === 'CLAIM NO') doc.setTextColor(128, 0, 32);
    else if (labels[1] === 'Relevent (SI)') doc.setTextColor(0, 100, 0);
    else doc.setTextColor(0, 0, 0);
    doc.text(cleanText(values[1] || ''), marginLeft + col1Width + col2Width + col3Width + col4Width - 2, rowY + 4, { align: 'right' });
    
    doc.setTextColor(0, 0, 0);
  };
  
  const rowHeight = 5.5;
  drawTableRow(['POLICY NO', 'CLAIM NO'], [data['policy-no'], data['claim-no']], currentY, rowHeight, [true, true]);
  currentY += rowHeight;
  drawTableRow(['Period', 'Sum Insured'], [data['period'], data['sum-insured']], currentY, rowHeight);
  currentY += rowHeight;
  drawTableRow(['Endorsement', 'Relevent (SI)'], [data['endorsement'], data['relevant-si']], currentY, rowHeight, [false, true]);
  currentY += rowHeight + 2;
  
  // Insurance Details Table
  const drawDetailRow = (label: string, value: string, rowY: number, rowHeight: number, bold = false, color?: [number, number, number]) => {
    const labelMatch = label.match(/^([A-Z]\.)\s*(.+)$/);
    const prefix = labelMatch ? labelMatch[1] : '';
    const labelText = labelMatch ? labelMatch[2] : label;
    const isSubLabel = label === 'Address:';
    
    doc.rect(marginLeft, rowY, contentWidth, rowHeight);
    doc.line(marginLeft + contentWidth * 0.05, rowY, marginLeft + contentWidth * 0.05, rowY + rowHeight);
    doc.line(marginLeft + contentWidth * 0.30, rowY, marginLeft + contentWidth * 0.30, rowY + rowHeight);
    doc.line(marginLeft + contentWidth * 0.32, rowY, marginLeft + contentWidth * 0.32, rowY + rowHeight);
    
    // Prefix
    if (prefix && !isSubLabel) {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(64, 64, 64);
      doc.text(prefix, marginLeft + contentWidth * 0.025, rowY + 3.8, { align: 'center' });
    }
    
    // Label
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(64, 64, 64);
    const labelX = isSubLabel ? marginLeft + contentWidth * 0.30 + 2 : marginLeft + contentWidth * 0.05 + 2;
    doc.text(labelText, labelX, rowY + 3.8);
    
    // Colon
    if (!isSubLabel) {
      doc.text(':', marginLeft + contentWidth * 0.31, rowY + 3.8, { align: 'center' });
    }
    
    // Value
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    if (color) {
      doc.setTextColor(color[0], color[1], color[2]);
    } else {
      doc.setTextColor(0, 0, 0);
    }
    
    const maxValueWidth = contentWidth * 0.68 - 4;
    const valueLines = doc.splitTextToSize(cleanText(value || ''), maxValueWidth);
    doc.text(valueLines, marginLeft + contentWidth * 0.32 + 2, rowY + 3.8);
    
    doc.setTextColor(0, 0, 0);
    
    return rowY + rowHeight;
  };
  
  currentY = drawDetailRow('A. Deputing Office', data['deputing-office'], currentY, 5.5, true);
  currentY = drawDetailRow('Address:', data['deputing-office-address'], currentY, 5.5);
  currentY = drawDetailRow('B. Underwriting Off.', data['underwriting-office'], currentY, 5.5);
  currentY = drawDetailRow('C. Policy Holder', data['policy-holder'], currentY, 5.5, true);
  currentY = drawDetailRow('Address:', data['policy-holder-address'], currentY, 5.5);
  currentY = drawDetailRow('D. Type of Policy ?', data['policy-type'], currentY, 5.5);
  currentY = drawDetailRow('E. Finance if any ?', data['finance'], currentY, 5.5);
  currentY = drawDetailRow('F. Subject-Matter ?', data['subject-matter'], currentY, 5.5, true, [128, 0, 32]);
  currentY = drawDetailRow('G. Claimant/Beneficiary ?', data['claimant'], currentY, 5.5);
  currentY += 2;
  
  // Additional Box 1 (HTML formatted)
  const additionalBoxHeight = 11;
  doc.setFillColor(250, 250, 250);
  doc.rect(marginLeft, currentY, contentWidth, additionalBoxHeight, 'FD');
  
  // Extract content of additional box 1
  const additionalBoxElement = container.querySelector('[data-field="additional-box-1"]') || container.querySelector('.w-full.border.border-gray-400.my-2');
  const additionalBoxHtml = additionalBoxElement?.innerHTML || '';
  
  currentY = drawHtmlText(doc, additionalBoxHtml, marginLeft + 2, currentY + 4, contentWidth - 4, baseFontSize - 0.5);
  currentY += 4;
  
  // Section title: LOSS & SURVEY DETAILS
  doc.setFontSize(baseFontSize + 0.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.text('1. LOSS & SURVEY DETAILS: Particulars', marginLeft, currentY);
  currentY += 4.5;
  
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
    doc.text(prefix, marginLeft + contentWidth * 0.025, rowY + 3.8, { align: 'center' });
    
    // Label
    doc.setFont('helvetica', 'bold');
    doc.text(labelText, marginLeft + contentWidth * 0.05 + 2, rowY + 3.8);
    
    // Colon
    doc.text(':', marginLeft + contentWidth * 0.41, rowY + 3.8, { align: 'center' });
    
    // Value
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    if (color) {
      doc.setTextColor(color[0], color[1], color[2]);
    } else {
      doc.setTextColor(0, 0, 0);
    }
    
    const maxValueWidth = contentWidth * 0.58 - 4;
    const valueLines = doc.splitTextToSize(cleanText(value || ''), maxValueWidth);
    doc.text(valueLines, marginLeft + contentWidth * 0.42 + 2, rowY + 3.8);
    
    doc.setTextColor(0, 0, 0);
    
    return rowY + rowHeight;
  };
  
  currentY = drawLossRow('A. Date (Loss Revealed)', data['loss-revealed-date'], currentY, 5.2);
  currentY = drawLossRow('B. Actual Time of Loss', data['actual-time-loss'], currentY, 5.2, true, [128, 0, 32]);
  currentY = drawLossRow('C. Place of Loss ?', data['place-loss'], currentY, 5.2);
  currentY = drawLossRow('D. Person ?', data['person-loss'], currentY, 5.2);
  currentY = drawLossRow('E. Intimation Received', data['intimation-received'], currentY, 5.2, true, [128, 0, 32]);
  currentY = drawLossRow('F. Survey Conducted', data['survey-conducted'], currentY, 5.2);
  currentY = drawLossRow('G. Representative at Survey', data['representative-survey'], currentY, 5.2);
  currentY = drawLossRow('H. Location of Loss', data['location-loss'], currentY, 5.2);
  currentY = drawLossRow('I. Nature of loss', data['nature-loss'], currentY, 5.2, true, [128, 0, 32]);
  currentY += 2;
  
  // Notes Box (HTML formatted)
  const remainingSpace = pageHeight - currentY - marginTop;
  doc.setFillColor(250, 250, 250);
  doc.rect(marginLeft, currentY, contentWidth, remainingSpace, 'FD');
  
  const notesBoxElement = container.querySelector('[data-field="notes-box"]') || container.querySelector('.w-full.border.border-gray-400.mt-1');
  const notesBoxHtml = notesBoxElement?.innerHTML || '';
  
  drawHtmlText(doc, notesBoxHtml, marginLeft + 2, currentY + 3.8, contentWidth - 4, baseFontSize - 1);
  
  // Return the generated PDF as base64 string
  const base64String = doc.output('datauristring');
  return base64String.substring(base64String.indexOf(',') + 1);
}
