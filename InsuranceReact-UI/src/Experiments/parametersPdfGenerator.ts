/**
 * EXPERIMENTAL: jsPDF-based PDF Generator for Parameters Page
 * 
 * This is an experimental implementation that generates PDFs directly in the browser
 * using jsPDF library instead of sending HTML to the backend.
 * 
 * Features:
 * - Generates real PDF (text is selectable, not an image)
 * - Works entirely in the browser (no backend required)
 * - A4 page format (210mm x 297mm)
 * - Matches exact styling from Parameters component
 * - Preserves inline bold and italic formatting within paragraphs
 * - Dynamic font sizing to fit content on single page
 */

import { jsPDF } from 'jspdf';
import type { SurveyFieldData } from '../MISC_DUMMY_DATA/ScheduleDummyData';

/**
 * Normalize text for jsPDF rendering.
 * jsPDF's built-in fonts (Times, Helvetica, Courier) use WinAnsiEncoding (Windows-1252),
 * which does NOT include certain Unicode characters. When jsPDF encounters an unmapped
 * character, getTextWidth() returns 0 for it, causing cascading position errors.
 *
 * This function replaces problematic Unicode characters with their WinAnsi-safe equivalents.
 */
function normalizeTextForPdf(text: string): string {
  let normalized = text;
  // U+2011 (NON-BREAKING HYPHEN) → U+002D (HYPHEN-MINUS)
  // This is the PRIMARY cause of "1 5 d a y" spacing issues
  normalized = normalized.replace(/\u2011/g, '-');
  // U+2010 (HYPHEN) → U+002D (HYPHEN-MINUS)
  normalized = normalized.replace(/\u2010/g, '-');
  // U+2012 (FIGURE DASH) → U+002D (HYPHEN-MINUS)
  normalized = normalized.replace(/\u2012/g, '-');
  // U+00AD (SOFT HYPHEN) → empty string (invisible in display)
  normalized = normalized.replace(/\u00AD/g, '');
  // U+200B (ZERO WIDTH SPACE) → empty string
  normalized = normalized.replace(/\u200B/g, '');
  // U+FEFF (BOM / ZERO WIDTH NO-BREAK SPACE) → empty string
  normalized = normalized.replace(/\uFEFF/g, '');
  
  if (normalized !== text) {
    console.log('[ExpParametersPdf] normalizeTextForPdf: replaced problematic Unicode characters');
    console.log('[ExpParametersPdf]   Original (first 80):', JSON.stringify(text.substring(0, 80)));
    console.log('[ExpParametersPdf]   Normalized (first 80):', JSON.stringify(normalized.substring(0, 80)));
  }
  
  return normalized;
}

/**
 * Strip HTML tags from a string
 */
function stripHtml(html: string): string {
  console.log('[ExpParametersPdf] Stripping HTML from string, length:', html.length);
  const temp = document.createElement('div');
  temp.innerHTML = html;
  const text = temp.textContent || temp.innerText || '';
  console.log('[ExpParametersPdf] Stripped text length:', text.length);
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
  console.log('[ExpParametersPdf] Parsing HTML content, length:', html.length);
  const temp = document.createElement('div');
  temp.innerHTML = html;
  
  const paragraphs: ParsedParagraph[] = [];
  
  // Process each paragraph
  const pElements = temp.querySelectorAll('p');
  console.log('[ExpParametersPdf] Found', pElements.length, 'paragraphs');
  
  pElements.forEach((p, pIndex) => {
    const runs: TextRun[] = [];
    
    console.log(`[ExpParametersPdf] Processing paragraph ${pIndex + 1}`);
    
    // Recursively process nodes to extract text runs with formatting
    function processNode(node: Node, isBold: boolean, isItalic: boolean) {
      if (node.nodeType === Node.TEXT_NODE) {
        // Text node - add it as a run with current formatting
        const rawText = node.textContent || '';
        // Normalize Unicode characters that are outside jsPDF's WinAnsiEncoding
        const text = normalizeTextForPdf(rawText);
        if (text) { // Keep whitespace for proper spacing
          runs.push({ text, isBold, isItalic });
          console.log(`[ExpParametersPdf]   Text run: "${text.substring(0, 50)}..." bold=${isBold} italic=${isItalic}`);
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
      console.log(`[ExpParametersPdf]   Paragraph ${pIndex + 1} has ${runs.length} text runs`);
    }
  });
  
  console.log('[ExpParametersPdf] Parsed', paragraphs.length, 'paragraphs with formatting preserved');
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
  startFontSize: number = 13,
  minFontSize: number = 7
): { fontSize: number; calculatedHeight: number } {
  console.log('[ExpParametersPdf] === Calculating optimal font size ===');
  console.log('[ExpParametersPdf] Max width:', maxWidth, 'mm');
  console.log('[ExpParametersPdf] Max height:', maxHeight, 'mm');
  console.log('[ExpParametersPdf] Start font size:', startFontSize, 'pt');
  console.log('[ExpParametersPdf] Min font size:', minFontSize, 'pt');
  console.log('[ExpParametersPdf] Number of paragraphs:', paragraphs.length);
  
  let currentFontSize = startFontSize;
  
  // Try to fit text starting with the initial font size
  while (currentFontSize >= minFontSize) {
    console.log(`[ExpParametersPdf] Testing font size: ${currentFontSize}pt`);
    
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
      
      console.log(`[ExpParametersPdf]   Para ${pIndex + 1}: ${lines.length} lines, height: ${paraHeight.toFixed(2)}mm`);
    });
    
    console.log(`[ExpParametersPdf] Total height needed: ${totalHeight.toFixed(2)}mm (max: ${maxHeight}mm)`);
    
    // If it fits, we're done
    if (totalHeight <= maxHeight) {
      console.log(`[ExpParametersPdf] ✓ Content fits! Using font size: ${currentFontSize}pt`);
      return { fontSize: currentFontSize, calculatedHeight: totalHeight };
    }
    
    // Reduce font size and try again
    currentFontSize -= 0.5;
  }
  
  // Fallback - use minimum font size
  console.log(`[ExpParametersPdf] ⚠️ Using minimum font size: ${minFontSize}pt (content may overflow)`);
  return { fontSize: minFontSize, calculatedHeight: maxHeight };
}

/**
 * A word token carries its text and formatting from the original HTML run.
 * By building word tokens directly from runs, we never need to map characters
 * back to formatting — each word already knows its style.
 */
interface WordToken {
  word: string;
  isBold: boolean;
  isItalic: boolean;
}

/**
 * A line segment is a group of consecutive same-formatted words on a single line,
 * joined into a single string for rendering with one doc.text() call.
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
 * Each word keeps its formatting from the run it came from.
 * Whitespace-only tokens are discarded; inter-word spacing is
 * handled during line assembly.
 */
function buildWordTokens(para: ParsedParagraph): WordToken[] {
  const tokens: WordToken[] = [];
  
  para.runs.forEach(run => {
    // Split on whitespace boundaries, keeping words only
    const words = run.text.split(/\s+/).filter(w => w.length > 0);
    words.forEach(word => {
      tokens.push({ word, isBold: run.isBold, isItalic: run.isItalic });
    });
  });
  
  console.log(`[ExpParametersPdf]   Built ${tokens.length} word tokens from ${para.runs.length} runs`);
  return tokens;
}

/**
 * Line-wrap word tokens into lines, measuring each word with its proper font.
 * Returns an array of lines, where each line is an array of word tokens.
 */
function wrapTokensIntoLines(
  doc: jsPDF,
  tokens: WordToken[],
  maxWidth: number,
  fontSize: number
): WordToken[][] {
  console.log(`[ExpParametersPdf]   Wrapping ${tokens.length} tokens into lines (maxWidth=${maxWidth}mm, fontSize=${fontSize}pt)`);
  
  const lines: WordToken[][] = [];
  let currentLine: WordToken[] = [];
  let currentLineWidth = 0;
  
  // Measure space width using normal font (spaces look the same across styles)
  doc.setFont('times', 'normal');
  doc.setFontSize(fontSize);
  const spaceWidth = doc.getTextWidth(' ');
  console.log(`[ExpParametersPdf]   Space width: ${spaceWidth.toFixed(3)}mm`);
  
  tokens.forEach((token, tIndex) => {
    // Measure this word's width in its actual font style
    setFontStyle(doc, token.isBold, token.isItalic);
    doc.setFontSize(fontSize);
    const wordWidth = doc.getTextWidth(token.word);
    
    // Calculate needed width: space + word (no space before first word on line)
    const neededWidth = currentLine.length > 0 ? spaceWidth + wordWidth : wordWidth;
    
    if (currentLine.length > 0 && currentLineWidth + neededWidth > maxWidth) {
      // Current line is full — push it and start a new one
      console.log(`[ExpParametersPdf]     Line ${lines.length + 1}: ${currentLine.length} words, width=${currentLineWidth.toFixed(2)}mm`);
      lines.push(currentLine);
      currentLine = [token];
      currentLineWidth = wordWidth;
    } else {
      currentLine.push(token);
      currentLineWidth += neededWidth;
    }
  });
  
  // Push the last line
  if (currentLine.length > 0) {
    console.log(`[ExpParametersPdf]     Line ${lines.length + 1}: ${currentLine.length} words, width=${currentLineWidth.toFixed(2)}mm`);
    lines.push(currentLine);
  }
  
  console.log(`[ExpParametersPdf]   Wrapped into ${lines.length} lines`);
  return lines;
}

/**
 * Group consecutive same-formatted word tokens on a line into segments.
 * Each segment is a multi-word string rendered with a single doc.text() call,
 * which ensures perfect internal character spacing.
 * 
 * The inter-word space is attached to the BEGINNING of each word after the first,
 * and when grouping, the space joins the segment of the CURRENT word (since
 * the space visually belongs between the previous and current word, and attaching
 * it to the current segment avoids leaving trailing spaces that affect width measurement).
 */
function groupIntoSegments(lineTokens: WordToken[]): LineSegment[] {
  const segments: LineSegment[] = [];
  
  lineTokens.forEach((token, i) => {
    const prefix = i > 0 ? ' ' : ''; // space before word (except first)
    
    if (
      segments.length > 0 &&
      segments[segments.length - 1].isBold === token.isBold &&
      segments[segments.length - 1].isItalic === token.isItalic
    ) {
      // Same formatting — extend the current segment
      segments[segments.length - 1].text += prefix + token.word;
    } else {
      // Different formatting — start a new segment
      // If there's a space prefix, attach it to the PREVIOUS segment
      // so the new segment starts cleanly with the word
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
 * Render paragraphs with inline formatting (v3 — word-token approach)
 * Returns the Y position after rendering all paragraphs.
 * 
 * Strategy: Build word tokens from HTML runs (each word carries its formatting),
 * do our own word-wrapping by measuring each word in its proper font, group
 * consecutive same-formatted words into segments, and render each segment with
 * a single doc.text() call. This eliminates:
 *  - The fragile charOffset/indexOf mapping
 *  - Per-character segment rendering
 *  - splitTextToSize-to-formatting misalignment
 */
function renderParagraphs(
  doc: jsPDF,
  paragraphs: ParsedParagraph[],
  startX: number,
  startY: number,
  maxWidth: number,
  fontSize: number,
  lineHeight: number
): number {
  console.log('[ExpParametersPdf] === Rendering paragraphs (word-token v3) ===');
  console.log('[ExpParametersPdf] Start position: (', startX, ',', startY, ')');
  console.log('[ExpParametersPdf] Max width:', maxWidth, 'mm');
  console.log('[ExpParametersPdf] Font size:', fontSize, 'pt');
  console.log('[ExpParametersPdf] Line height:', lineHeight, 'mm');
  
  let currentY = startY;
  
  paragraphs.forEach((para, pIndex) => {
    console.log(`[ExpParametersPdf] Rendering paragraph ${pIndex + 1}/${paragraphs.length} with ${para.runs.length} runs`);
    
    // Step 1: Build word tokens from runs
    const tokens = buildWordTokens(para);
    
    if (tokens.length === 0) {
      console.log(`[ExpParametersPdf]   Empty paragraph, skipping`);
      return;
    }
    
    // Step 2: Check if all tokens have uniform formatting (fast path)
    const firstToken = tokens[0];
    const isUniform = tokens.every(
      t => t.isBold === firstToken.isBold && t.isItalic === firstToken.isItalic
    );
    
    if (isUniform) {
      // FAST PATH: All same formatting — use splitTextToSize for perfect line breaks
      console.log(`[ExpParametersPdf]   FAST PATH: uniform formatting (bold=${firstToken.isBold}, italic=${firstToken.isItalic})`);
      
      const fullText = tokens.map(t => t.word).join(' ');
      setFontStyle(doc, firstToken.isBold, firstToken.isItalic);
      doc.setFontSize(fontSize);
      
      const lines: string[] = doc.splitTextToSize(fullText, maxWidth);
      console.log(`[ExpParametersPdf]   ${lines.length} lines`);
      
      lines.forEach((line: string, lineIndex: number) => {
        doc.text(line, startX, currentY);
        console.log(`[ExpParametersPdf]     Line ${lineIndex + 1}: "${line.substring(0, 60)}..."`);
        currentY += lineHeight;
      });
      
      currentY += 2; // paragraph spacing
      console.log(`[ExpParametersPdf]   Paragraph ${pIndex + 1} done (fast path), currentY=${currentY.toFixed(2)}`);
      return;
    }
    
    // MIXED FORMAT PATH
    console.log(`[ExpParametersPdf]   MIXED FORMAT PATH`);
    
    // Step 3: Wrap tokens into lines
    const wrappedLines = wrapTokensIntoLines(doc, tokens, maxWidth, fontSize);
    
    // Step 4: Render each line
    wrappedLines.forEach((lineTokens, lineIndex) => {
      // Group consecutive same-formatted tokens into segments
      const segments = groupIntoSegments(lineTokens);
      console.log(`[ExpParametersPdf]   Line ${lineIndex + 1}: ${lineTokens.length} words → ${segments.length} segments`);
      
      if (segments.length === 1) {
        // Single segment — render entire line text with one doc.text() call
        const seg = segments[0];
        setFontStyle(doc, seg.isBold, seg.isItalic);
        doc.setFontSize(fontSize);
        doc.text(seg.text, startX, currentY);
        console.log(`[ExpParametersPdf]     Single segment: "${seg.text.substring(0, 50)}..." bold=${seg.isBold} italic=${seg.isItalic}`);
      } else {
        // Multiple segments: render each with one doc.text() call, tracking xPos
        let xPos = startX;
        segments.forEach((seg, sIndex) => {
          setFontStyle(doc, seg.isBold, seg.isItalic);
          doc.setFontSize(fontSize);
          
          doc.text(seg.text, xPos, currentY);
          const segWidth = doc.getTextWidth(seg.text);
          xPos += segWidth;
          
          console.log(`[ExpParametersPdf]     Segment ${sIndex + 1}/${segments.length}: "${seg.text.substring(0, 40)}" bold=${seg.isBold} italic=${seg.isItalic} width=${segWidth.toFixed(2)}mm`);
        });
      }
      
      currentY += lineHeight;
    });
    
    // Paragraph spacing
    currentY += 2;
    console.log(`[ExpParametersPdf]   Paragraph ${pIndex + 1} done (mixed format), currentY=${currentY.toFixed(2)}`);
  });
  
  console.log('[ExpParametersPdf] Finished rendering paragraphs, final Y:', currentY);
  return currentY;
}

/**
 * Generate PDF for Parameters Page using jsPDF
 * Matches exact styling from Parameters.tsx
 */
export async function generateParametersPdf(data: SurveyFieldData): Promise<void> {
  console.log('[ExpParametersPdf] ========== STARTING PDF GENERATION ==========');
  console.log('[ExpParametersPdf] Input data:', data);
  
  try {
    // Create new PDF document (A4 format: 210mm x 297mm)
    console.log('[ExpParametersPdf] Creating jsPDF instance (A4 format)');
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
    
    console.log('[ExpParametersPdf] Page dimensions:', {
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
    console.log('[ExpParametersPdf] Adding document title');
    
    // Add bottom border line
    doc.setDrawColor(230, 230, 230); // #e6e6e6
    doc.setLineWidth(0.5);
    doc.line(leftMargin, yPosition + 8, pageWidth - rightMargin, yPosition + 8);
    
    // Add title - right aligned, blue color, Helvetica Bold (Roboto substitute)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(44, 90, 160); // #2c5aa0 - Blue color
    doc.text('Assessment-Parameters', pageWidth - rightMargin, yPosition + 6, { align: 'right' });
    
    yPosition += 15; // ⚙️ ADJUSTABLE: Space after title (currently 15mm)
    
    // ========== PARSE BOTH CONTENT SECTIONS ==========
    console.log('[ExpParametersPdf] Parsing content sections');
    
    const parametersContent = data['parameters-content'] || '';
    const preValuationContent = data['pre-valuation-content'] || '';
    
    const parametersParagraphs = parseHtmlContent(parametersContent);
    const preValuationParagraphs = parseHtmlContent(preValuationContent);
    
    console.log('[ExpParametersPdf] Parameters section:', parametersParagraphs.length, 'paragraphs');
    console.log('[ExpParametersPdf] Pre-valuation section:', preValuationParagraphs.length, 'paragraphs');
    
    // Calculate total content for optimal sizing
    const allParagraphs = [...parametersParagraphs, ...preValuationParagraphs];
    
    // ========== CALCULATE OPTIMAL FONT SIZE ==========
    const maxContentHeight = 240; // ⚙️ ADJUSTABLE: Max height for all content (currently 240mm - fits on single page)
    const { fontSize, calculatedHeight } = calculateOptimalFontSize(
      doc,
      allParagraphs,
      contentWidth,
      maxContentHeight,
      13,  // Start font size (matching component: 13pt)
      7    // Min font size
    );
    console.log('[ExpParametersPdf] Optimal font size:', fontSize, 'pt');
    console.log('[ExpParametersPdf] Calculated total content height:', calculatedHeight, 'mm');
    
    // Set the calculated font size for all text
    doc.setFontSize(fontSize);
    const calculatedLineHeight = fontSize * 0.45; // Match the line height used in calculation
    
    // ========== PARAMETERS SECTION ==========
    console.log('[ExpParametersPdf] Adding Parameters section');
    
    // Section header
    doc.setFont('times', 'bold');
    doc.setFontSize(13); // Keep section headers at 13pt
    doc.setTextColor(90, 15, 28); // #5a0f1c - Maroon color
    doc.text('Parameters', leftMargin, yPosition);
    yPosition += 6; // ⚙️ ADJUSTABLE: Space after section header
    
    // Render parameters content
    doc.setTextColor(0, 0, 0); // Black text
    doc.setFontSize(fontSize);
    
    if (parametersParagraphs.length > 0) {
      yPosition = renderParagraphs(
        doc,
        parametersParagraphs,
        leftMargin,
        yPosition,
        contentWidth,
        fontSize,
        calculatedLineHeight
      );
    } else {
      doc.setFont('times', 'italic');
      doc.setTextColor(150, 150, 150); // Gray color for placeholder
      doc.text('(No parameters content provided)', leftMargin, yPosition);
      yPosition += calculatedLineHeight + 2;
    }
    
    yPosition += 5; // ⚙️ ADJUSTABLE: Space between sections
    
    // ========== PRE-VALUATION SECTION ==========
    console.log('[ExpParametersPdf] Adding Pre-valuation section');
    
    // Section header
    doc.setFont('times', 'bold');
    doc.setFontSize(13); // Keep section headers at 13pt
    doc.setTextColor(90, 15, 28); // #5a0f1c - Maroon color
    doc.text('Pre-valuation of Asset', leftMargin, yPosition);
    yPosition += 6; // ⚙️ ADJUSTABLE: Space after section header
    
    // Render pre-valuation content
    doc.setTextColor(0, 0, 0); // Black text
    doc.setFontSize(fontSize);
    
    if (preValuationParagraphs.length > 0) {
      yPosition = renderParagraphs(
        doc,
        preValuationParagraphs,
        leftMargin,
        yPosition,
        contentWidth,
        fontSize,
        calculatedLineHeight
      );
    } else {
      doc.setFont('times', 'italic');
      doc.setTextColor(150, 150, 150); // Gray color for placeholder
      doc.text('(No pre-valuation content provided)', leftMargin, yPosition);
      yPosition += calculatedLineHeight + 2;
    }
    
    console.log('[ExpParametersPdf] Parameters PDF complete');
    console.log('[ExpParametersPdf] Total pages:', doc.getNumberOfPages());
    console.log('[ExpParametersPdf] Final Y position:', yPosition);
    
    // ========== SAVE PDF ==========
    console.log('[ExpParametersPdf] Saving PDF to user system');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `Parameters_Report_${timestamp}.pdf`;
    
    doc.save(filename);
    
    console.log('[ExpParametersPdf] ✅ PDF generated and saved successfully:', filename);
    console.log('[ExpParametersPdf] ========== PDF GENERATION COMPLETE ==========');
    
  } catch (error) {
    console.error('[ExpParametersPdf] ❌ ERROR generating PDF:', error);
    throw error;
  }
}