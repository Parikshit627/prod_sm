/**
 * EXPERIMENTAL: jsPDF-based PDF Generator for Schedule Page
 * 
 * This is an experimental implementation that generates PDFs directly in the browser
 * using jsPDF library instead of sending HTML to the backend.
 * 
 * Features:
 * - Generates real PDF (text is selectable, not an image)
 * - Works entirely in the browser (no backend required)
 * - A4 page format (210mm x 297mm)
 * - Matches exact styling from SchedulePage component
 * - Preserves inline bold and italic formatting within paragraphs
 */

import { jsPDF } from 'jspdf';
import type { SurveyFieldData } from '../MISC_DUMMY_DATA/ScheduleDummyData';

/**
 * Normalize text for jsPDF rendering.
 * jsPDF's built-in fonts use WinAnsiEncoding (Windows-1252),
 * which does NOT include certain Unicode characters like U+2011 (non-breaking hyphen).
 * When jsPDF encounters an unmapped character, getTextWidth() returns 0 for it,
 * causing cascading position errors and character spacing artifacts.
 */
function normalizeTextForPdf(text: string): string {
  let normalized = text;
  // U+2011 (NON-BREAKING HYPHEN) → U+002D (HYPHEN-MINUS)
  normalized = normalized.replace(/\u2011/g, '-');
  // U+2010 (HYPHEN) → U+002D (HYPHEN-MINUS)
  normalized = normalized.replace(/\u2010/g, '-');
  // U+2012 (FIGURE DASH) → U+002D (HYPHEN-MINUS)
  normalized = normalized.replace(/\u2012/g, '-');
  // U+00AD (SOFT HYPHEN) → empty string
  normalized = normalized.replace(/\u00AD/g, '');
  // U+200B (ZERO WIDTH SPACE) → empty string
  normalized = normalized.replace(/\u200B/g, '');
  // U+FEFF (BOM / ZERO WIDTH NO-BREAK SPACE) → empty string
  normalized = normalized.replace(/\uFEFF/g, '');
  
  if (normalized !== text) {
    console.log('[ExpSchedulePdf] normalizeTextForPdf: replaced problematic Unicode characters');
  }
  
  return normalized;
}

/**
 * Strip HTML tags from a string
 */
function stripHtml(html: string): string {
  console.log('[ExpSchedulePdf] Stripping HTML from string, length:', html.length);
  const temp = document.createElement('div');
  temp.innerHTML = html;
  const text = temp.textContent || temp.innerText || '';
  console.log('[ExpSchedulePdf] Stripped text length:', text.length);
  return text;
}

/**
 * Text run represents a continuous piece of text with the same formatting
 */
interface TextRun {
  text: string;
  isBold: boolean;
  isItalic: boolean;
}

/**
 * Paragraph with text runs that preserve inline formatting
 */
interface ParsedParagraph {
  runs: TextRun[];
}

/**
 * Parse HTML content and extract formatted text runs
 * This preserves inline bold, italic, and normal text within paragraphs
 */
function parseHtmlContent(html: string): ParsedParagraph[] {
  console.log('[ExpSchedulePdf] Parsing HTML content, length:', html.length);
  const temp = document.createElement('div');
  temp.innerHTML = html;
  
  const paragraphs: ParsedParagraph[] = [];
  
  // Process each paragraph
  const pElements = temp.querySelectorAll('p');
  console.log('[ExpSchedulePdf] Found', pElements.length, 'paragraphs');
  
  pElements.forEach((p, pIndex) => {
    const runs: TextRun[] = [];
    
    console.log(`[ExpSchedulePdf] Processing paragraph ${pIndex + 1}`);
    
    // Recursively process nodes to extract text runs with formatting
    function processNode(node: Node, isBold: boolean, isItalic: boolean) {
      if (node.nodeType === Node.TEXT_NODE) {
        // Text node - add it as a run with current formatting
        const rawText = node.textContent || '';
        // Normalize Unicode characters that are outside jsPDF's WinAnsiEncoding
        const text = normalizeTextForPdf(rawText);
        if (text) { // Keep whitespace for proper spacing
          runs.push({ text, isBold, isItalic });
          console.log(`[ExpSchedulePdf]   Text run: "${text.substring(0, 50)}..." bold=${isBold} italic=${isItalic}`);
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const element = node as Element;
        const tagName = element.tagName.toLowerCase();
        
        // Update formatting flags based on element type
        const newBold = isBold || tagName === 'strong' || tagName === 'b';
        const newItalic = isItalic || tagName === 'em' || tagName === 'i';
        
        // Process child nodes
        node.childNodes.forEach(child => processNode(child, newBold, newItalic));
      }
    }
    
    // Start processing from paragraph node
    p.childNodes.forEach(child => processNode(child, false, false));
    
    // Only add paragraph if it has content
    if (runs.length > 0) {
      paragraphs.push({ runs });
      console.log(`[ExpSchedulePdf]   Paragraph ${pIndex + 1} has ${runs.length} text runs`);
    }
  });
  
  console.log('[ExpSchedulePdf] Parsed', paragraphs.length, 'paragraphs with formatting preserved');
  return paragraphs;
}

/**
 * Calculate optimal font size for content to fit within box
 * Returns the font size that makes content fit in the specified max height
 */
function calculateOptimalFontSize(
  doc: jsPDF,
  paragraphs: ParsedParagraph[],
  maxWidth: number,
  maxHeight: number,
  startFontSize: number = 12,
  minFontSize: number = 7
): { fontSize: number; calculatedHeight: number } {
  console.log('[ExpSchedulePdf] === Calculating optimal font size ===');
  console.log('[ExpSchedulePdf] Max width:', maxWidth, 'mm');
  console.log('[ExpSchedulePdf] Max height:', maxHeight, 'mm');
  console.log('[ExpSchedulePdf] Start font size:', startFontSize, 'pt');
  console.log('[ExpSchedulePdf] Min font size:', minFontSize, 'pt');
  console.log('[ExpSchedulePdf] Number of paragraphs:', paragraphs.length);
  
  let currentFontSize = startFontSize;
  
  // Try to fit text starting with the initial font size
  while (currentFontSize >= minFontSize) {
    console.log(`[ExpSchedulePdf] Testing font size: ${currentFontSize}pt`);
    
    // Calculate total height needed with this font size
    let totalHeight = 0;
    const lineHeight = currentFontSize * 0.45; // ⚙️ ADJUSTABLE: Line height multiplier
    const paragraphSpacing = 2; // ⚙️ ADJUSTABLE: Space between paragraphs (mm)
    
    // For each paragraph, calculate how many lines it needs
    paragraphs.forEach((para, pIndex) => {
      // Build full paragraph text
      let fullText = '';
      para.runs.forEach(run => {
        fullText += run.text;
      });
      
      // Set font size and split into lines
      doc.setFontSize(currentFontSize);
      doc.setFont('times', 'normal'); // Use normal font for width calculation
      const lines = doc.splitTextToSize(fullText.trim(), maxWidth);
      
      const paraHeight = lines.length * lineHeight;
      totalHeight += paraHeight;
      
      // Add paragraph spacing (except for last paragraph)
      if (pIndex < paragraphs.length - 1) {
        totalHeight += paragraphSpacing;
      }
      
      console.log(`[ExpSchedulePdf]   Para ${pIndex + 1}: ${lines.length} lines, height: ${paraHeight.toFixed(2)}mm`);
    });
    
    console.log(`[ExpSchedulePdf] Total height needed: ${totalHeight.toFixed(2)}mm (max: ${maxHeight}mm)`);
    
    // If it fits, we're done
    if (totalHeight <= maxHeight) {
      console.log(`[ExpSchedulePdf] ✓ Content fits! Using font size: ${currentFontSize}pt`);
      return { fontSize: currentFontSize, calculatedHeight: totalHeight };
    }
    
    // Reduce font size and try again
    currentFontSize -= 0.5;
  }
  
  // Fallback - use minimum font size
  console.log(`[ExpSchedulePdf] ⚠️ Using minimum font size: ${minFontSize}pt (content may overflow)`);
  return { fontSize: minFontSize, calculatedHeight: maxHeight };
}

/**
 * A word token carries its text and formatting from the original HTML run.
 */
interface WordToken {
  word: string;
  isBold: boolean;
  isItalic: boolean;
}

/**
 * A line segment is a group of consecutive same-formatted words on a single line.
 */
interface LineSegment {
  text: string;
  isBold: boolean;
  isItalic: boolean;
}

/**
 * Helper to set the jsPDF font style
 */
function setFontStyle(doc: jsPDF, isBold: boolean, isItalic: boolean) {
  if (isBold && isItalic) {
    doc.setFont('times', 'bolditalic');
  } else if (isBold) {
    doc.setFont('times', 'bold');
  } else if (isItalic) {
    doc.setFont('times', 'italic');
  } else {
    doc.setFont('times', 'normal');
  }
}

/**
 * Build word tokens from a paragraph's runs.
 */
function buildWordTokens(para: ParsedParagraph): WordToken[] {
  const tokens: WordToken[] = [];
  para.runs.forEach(run => {
    const words = run.text.split(/\s+/).filter(w => w.length > 0);
    words.forEach(word => {
      tokens.push({ word, isBold: run.isBold, isItalic: run.isItalic });
    });
  });
  console.log(`[ExpSchedulePdf]   Built ${tokens.length} word tokens from ${para.runs.length} runs`);
  return tokens;
}

/**
 * Line-wrap word tokens into lines, measuring each word with its proper font.
 */
function wrapTokensIntoLines(
  doc: jsPDF,
  tokens: WordToken[],
  maxWidth: number,
  fontSize: number
): WordToken[][] {
  console.log(`[ExpSchedulePdf]   Wrapping ${tokens.length} tokens into lines (maxWidth=${maxWidth}mm)`);
  const lines: WordToken[][] = [];
  let currentLine: WordToken[] = [];
  let currentLineWidth = 0;
  
  doc.setFont('times', 'normal');
  doc.setFontSize(fontSize);
  const spaceWidth = doc.getTextWidth(' ');
  
  tokens.forEach(token => {
    setFontStyle(doc, token.isBold, token.isItalic);
    doc.setFontSize(fontSize);
    const wordWidth = doc.getTextWidth(token.word);
    const neededWidth = currentLine.length > 0 ? spaceWidth + wordWidth : wordWidth;
    
    if (currentLine.length > 0 && currentLineWidth + neededWidth > maxWidth) {
      lines.push(currentLine);
      currentLine = [token];
      currentLineWidth = wordWidth;
    } else {
      currentLine.push(token);
      currentLineWidth += neededWidth;
    }
  });
  
  if (currentLine.length > 0) {
    lines.push(currentLine);
  }
  
  console.log(`[ExpSchedulePdf]   Wrapped into ${lines.length} lines`);
  return lines;
}

/**
 * Group consecutive same-formatted word tokens on a line into segments.
 */
function groupIntoSegments(lineTokens: WordToken[]): LineSegment[] {
  const segments: LineSegment[] = [];
  
  lineTokens.forEach((token, i) => {
    const prefix = i > 0 ? ' ' : '';
    
    if (
      segments.length > 0 &&
      segments[segments.length - 1].isBold === token.isBold &&
      segments[segments.length - 1].isItalic === token.isItalic
    ) {
      segments[segments.length - 1].text += prefix + token.word;
    } else {
      if (prefix && segments.length > 0) {
        segments[segments.length - 1].text += prefix;
      }
      segments.push({
        text: token.word,
        isBold: token.isBold,
        isItalic: token.isItalic
      });
    }
  });
  
  return segments;
}

/**
 * Generate PDF for Schedule Page using jsPDF
 * Matches exact styling from SchedulePage.tsx
 */
export async function generateSchedulePdf(data: SurveyFieldData): Promise<void> {
  console.log('[ExpSchedulePdf] ========== STARTING PDF GENERATION ==========');
  console.log('[ExpSchedulePdf] Input data:', data);
  
  try {
    // Create new PDF document (A4 format: 210mm x 297mm)
    console.log('[ExpSchedulePdf] Creating jsPDF instance (A4 format)');
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });
    
    // Page dimensions
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    
    // Margins - matching the component
    const leftMargin = 17;
    const rightMargin = 17;
    const contentWidth = pageWidth - leftMargin - rightMargin;
    let yPosition = 8; // ⚙️ ADJUSTABLE: Top margin (start position)
    
    console.log('[ExpSchedulePdf] Page dimensions:', {
      width: pageWidth,
      height: pageHeight,
      leftMargin,
      rightMargin,
      contentWidth,
      startY: yPosition
    });
    
    // Set default font to Times New Roman
    doc.setFont('times', 'normal');
    
    // ========== DOCUMENT TITLE ==========
    console.log('[ExpSchedulePdf] Adding document title');
    
    // Add bottom border line
    doc.setDrawColor(224, 224, 224); // #e0e0e0
    doc.setLineWidth(0.5);
    doc.line(leftMargin, yPosition + 8, pageWidth - rightMargin, yPosition + 8);
    
    // Add title - right aligned, blue color, Helvetica Bold (Roboto substitute)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(44, 90, 160); // #2c5aa0 - Blue color
    doc.text('THE-SCHEDULE', pageWidth - rightMargin, yPosition + 6, { align: 'right' });
    
    yPosition += 15; // ⚙️ ADJUSTABLE: Space after title (currently 15mm)
    
    // ========== RECIPIENT TABLE ==========
    console.log('[ExpSchedulePdf] Adding recipient table');
    
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    
    // "To," label
    doc.text('To,', leftMargin, yPosition);
    
    // Recipient Authority (strip HTML if present)
    const recipientAuthority = stripHtml(data['schedule-recipient-authority'] || 'The Competent Authority');
    doc.setFont('times', 'normal');
    doc.text(recipientAuthority, leftMargin + 10, yPosition);
    yPosition += 5; // ⚙️ ADJUSTABLE: Line spacing (currently 5mm)
    
    // Company Name (strip HTML tags but preserve bold text)
    const companyNameHtml = data['schedule-company-name'] || 'Enter_Company_Name';
    const companyName = stripHtml(companyNameHtml);
    doc.setFont('times', 'bold'); // Company name is typically bold
    doc.text(companyName, leftMargin + 10, yPosition);
    yPosition += 5;
    
    // Company Address
    const companyAddress = stripHtml(data['schedule-company-address'] || 'Enter_Company_Address');
    doc.setFont('times', 'normal');
    doc.text(companyAddress, leftMargin + 10, yPosition);
    yPosition += 10; // ⚙️ ADJUSTABLE: Space after address (currently 10mm)
    
    // ========== SALUTATION ==========
    console.log('[ExpSchedulePdf] Adding salutation');
    
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.text('Sir/Madam,', leftMargin, yPosition);
    yPosition += 8; // ⚙️ ADJUSTABLE: Space after salutation (currently 8mm)
    
    // ========== SCHEDULE CONTENT BOX ==========
    console.log('[ExpSchedulePdf] Adding schedule content');
    
    // Parse HTML content from schedule-content field
    const scheduleContent = data['schedule-content'] || '';
    console.log('[ExpSchedulePdf] Schedule content HTML length:', scheduleContent.length);
    
    // Draw border box (matching the component's blue border)
    const boxStartY = yPosition;
    const boxPadding = 5;
    const boxMinHeight = 150;
    
    doc.setDrawColor(221, 221, 221); // #ddd - Light gray border
    doc.setLineWidth(0.3);
    
    // Set text formatting for content
    doc.setFontSize(12);
    doc.setTextColor(17, 17, 17); // #111 - Almost black
    
    const lineHeight = 5.5; // ⚙️ ADJUSTABLE: Line height for content (currently 5.5mm)
    const maxWidth = contentWidth - (boxPadding * 2);
    
    // Parse paragraphs from HTML
    const paragraphs = parseHtmlContent(scheduleContent);
    console.log('[ExpSchedulePdf] Parsed', paragraphs.length, 'paragraphs from HTML content');
    
    // Calculate optimal font size to fit content within box
    const maxContentHeight = 220; // ⚙️ ADJUSTABLE: Max height for content box (currently 220mm - fits on single page)
    const { fontSize, calculatedHeight } = calculateOptimalFontSize(
      doc, 
      paragraphs, 
      maxWidth, 
      maxContentHeight,
      12,  // Start font size
      7    // Min font size
    );
    console.log('[ExpSchedulePdf] Optimal font size:', fontSize, 'pt');
    console.log('[ExpSchedulePdf] Calculated content height:', calculatedHeight, 'mm');
    
    // Set the calculated font size for all text
    doc.setFontSize(fontSize);
    const calculatedLineHeight = fontSize * 0.45; // Match the line height used in calculation
    
    let currentY = boxStartY + boxPadding;
    
    // Render each paragraph using word-token approach (v3)
    paragraphs.forEach((para, pIndex) => {
      console.log(`[ExpSchedulePdf] Rendering paragraph ${pIndex + 1}/${paragraphs.length} with ${para.runs.length} runs`);
      
      // Build word tokens from runs
      const tokens = buildWordTokens(para);
      
      if (tokens.length === 0) {
        console.log(`[ExpSchedulePdf]   Empty paragraph, skipping`);
        return;
      }
      
      // Check if all tokens have uniform formatting (fast path)
      const firstToken = tokens[0];
      const isUniform = tokens.every(
        t => t.isBold === firstToken.isBold && t.isItalic === firstToken.isItalic
      );
      
      if (isUniform) {
        // FAST PATH: use splitTextToSize for perfect line breaks
        console.log(`[ExpSchedulePdf]   FAST PATH: uniform formatting (bold=${firstToken.isBold}, italic=${firstToken.isItalic})`);
        const fullText = tokens.map(t => t.word).join(' ');
        setFontStyle(doc, firstToken.isBold, firstToken.isItalic);
        doc.setFontSize(fontSize);
        
        const lines: string[] = doc.splitTextToSize(fullText, maxWidth);
        lines.forEach((line: string) => {
          // Check page overflow
          if (currentY > pageHeight - 20) {
            console.log('[ExpSchedulePdf] Adding new page');
            doc.addPage();
            currentY = 10;
          }
          doc.text(line, leftMargin + boxPadding, currentY);
          currentY += calculatedLineHeight;
        });
      } else {
        // MIXED FORMAT PATH: word-token based wrapping and rendering
        console.log(`[ExpSchedulePdf]   MIXED FORMAT PATH`);
        const wrappedLines = wrapTokensIntoLines(doc, tokens, maxWidth, fontSize);
        
        wrappedLines.forEach((lineTokens, lineIndex) => {
          // Check page overflow
          if (currentY > pageHeight - 20) {
            console.log('[ExpSchedulePdf] Adding new page');
            doc.addPage();
            currentY = 10;
          }
          
          const segments = groupIntoSegments(lineTokens);
          console.log(`[ExpSchedulePdf]   Line ${lineIndex + 1}: ${lineTokens.length} words → ${segments.length} segments`);
          
          if (segments.length === 1) {
            const seg = segments[0];
            setFontStyle(doc, seg.isBold, seg.isItalic);
            doc.setFontSize(fontSize);
            doc.text(seg.text, leftMargin + boxPadding, currentY);
          } else {
            let xPos = leftMargin + boxPadding;
            segments.forEach((seg, sIndex) => {
              setFontStyle(doc, seg.isBold, seg.isItalic);
              doc.setFontSize(fontSize);
              doc.text(seg.text, xPos, currentY);
              const segWidth = doc.getTextWidth(seg.text);
              xPos += segWidth;
              console.log(`[ExpSchedulePdf]     Segment ${sIndex + 1}/${segments.length}: "${seg.text.substring(0, 40)}" bold=${seg.isBold} italic=${seg.isItalic} width=${segWidth.toFixed(2)}mm`);
            });
          }
          
          currentY += calculatedLineHeight;
        });
      }
      
      // Paragraph spacing
      currentY += 2;
      
      // Check if we need a new page for next paragraph
      if (currentY > pageHeight - 20) {
        console.log('[ExpSchedulePdf] Adding new page');
        doc.addPage();
        currentY = 10;
      }
    });
    
    // If no content, show placeholder
    if (paragraphs.length === 0) {
      doc.setFont('times', 'italic');
      doc.setTextColor(150, 150, 150); // Gray color for placeholder
      doc.text('(No schedule content provided)', leftMargin + boxPadding, currentY);
      currentY += lineHeight;
    }
    
    // Draw the border box around content (draw on first page)
    const boxHeight = Math.max(currentY - boxStartY + boxPadding, boxMinHeight);
    doc.rect(leftMargin, boxStartY, contentWidth, boxHeight);
    
    console.log('[ExpSchedulePdf] Schedule PDF complete');
    console.log('[ExpSchedulePdf] Total pages:', doc.getNumberOfPages());
    
    // ========== SAVE PDF ==========
    console.log('[ExpSchedulePdf] Saving PDF to user system');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `Schedule_Report_${timestamp}.pdf`;
    
    doc.save(filename);
    
    console.log('[ExpSchedulePdf] ✅ PDF generated and saved successfully:', filename);
    console.log('[ExpSchedulePdf] ========== PDF GENERATION COMPLETE ==========');
    
  } catch (error) {
    console.error('[ExpSchedulePdf] ❌ ERROR generating PDF:', error);
    throw error;
  }
}