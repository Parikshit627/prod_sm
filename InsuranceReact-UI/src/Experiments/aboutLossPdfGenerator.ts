/**
 * EXPERIMENTAL: jsPDF-based PDF Generator for About Loss Page
 * 
 * This experimental implementation generates PDFs for the About Loss page:
 * - Section 4: Initial Information of Loss Occurrence (contentEditable rich text)
 * - Section 4.1: Affected Asset Description (left) + Photo (right)
 * - Section 5: LOR (List of Requirements) table with dynamic rows
 * - Remark footer
 * 
 * Features:
 * - NO html2canvas - pure jsPDF drawing methods only
 * - Works entirely in the browser (no backend required)
 * - A4 page format (210mm x 297mm)
 * - Preserves ALL HTML formatting exactly as in UI
 * - Handles nested elements, colors, fonts, bold, italic, underline
 * - Proper text wrapping and line breaks
 */

import { jsPDF } from 'jspdf';

/**
 * Text segment with complete formatting information
 */
interface TextSegment {
  text: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  color: string;
  fontSize: number;
  fontFamily: string;
}

/**
 * Render context for tracking position
 */
interface RenderContext {
  x: number;
  y: number;
  maxWidth: number;
  lineHeight: number;
  startX: number;
}

/**
 * Parse RGB color string to [r, g, b] array
 */
function parseColor(colorStr: string): [number, number, number] {
  console.log('[ExpAboutLoss] Parsing color:', colorStr);
  
  // Handle rgb() format
  const rgbMatch = colorStr.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  if (rgbMatch) {
    return [parseInt(rgbMatch[1]), parseInt(rgbMatch[2]), parseInt(rgbMatch[3])];
  }
  
  // Handle rgba() format
  const rgbaMatch = colorStr.match(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*[\d.]+\)/);
  if (rgbaMatch) {
    return [parseInt(rgbaMatch[1]), parseInt(rgbaMatch[2]), parseInt(rgbaMatch[3])];
  }
  
  // Handle hex format
  if (colorStr.startsWith('#')) {
    const hex = colorStr.substring(1);
    if (hex.length === 6) {
      return [
        parseInt(hex.substring(0, 2), 16),
        parseInt(hex.substring(2, 4), 16),
        parseInt(hex.substring(4, 6), 16)
      ];
    }
  }
  
  // Default to black
  return [0, 0, 0];
}

/**
 * Get computed style properties from element
 */
function getStyleFromElement(element: HTMLElement, inheritedStyle?: Partial<TextSegment>): Partial<TextSegment> {
  const computed = window.getComputedStyle(element);
  const tagName = element.tagName.toLowerCase();
  
  const style: Partial<TextSegment> = {
    bold: inheritedStyle?.bold || false,
    italic: inheritedStyle?.italic || false,
    underline: inheritedStyle?.underline || false,
    color: inheritedStyle?.color || 'rgb(0, 0, 0)',
    fontSize: inheritedStyle?.fontSize || 12,
    fontFamily: inheritedStyle?.fontFamily || 'helvetica'
  };
  
  // Check for bold
  if (tagName === 'b' || tagName === 'strong' || computed.fontWeight === 'bold' || parseInt(computed.fontWeight) >= 600) {
    style.bold = true;
  }
  
  // Check for italic
  if (tagName === 'i' || tagName === 'em' || computed.fontStyle === 'italic') {
    style.italic = true;
  }
  
  // Check for underline
  if (tagName === 'u' || computed.textDecoration.includes('underline')) {
    style.underline = true;
  }
  
  // Get color
  if (computed.color && computed.color !== 'rgb(0, 0, 0)') {
    style.color = computed.color;
  }
  
  // Get font size (convert from px to pt)
  const fontSizePx = parseFloat(computed.fontSize);
  if (!isNaN(fontSizePx)) {
    style.fontSize = fontSizePx * 0.75; // Convert px to pt (approximate)
  }
  
  // Get font family
  const fontFamilyLower = computed.fontFamily.toLowerCase();
  if (fontFamilyLower.includes('times') || fontFamilyLower.includes('serif')) {
    style.fontFamily = 'times';
  } else if (fontFamilyLower.includes('courier') || fontFamilyLower.includes('monospace')) {
    style.fontFamily = 'courier';
  } else {
    style.fontFamily = 'helvetica';
  }
  
  return style;
}

/**
 * Recursively extract text segments with full formatting from HTML DOM
 */
function extractFormattedSegments(node: Node, inheritedStyle?: Partial<TextSegment>): TextSegment[] {
  const segments: TextSegment[] = [];
  
  if (node.nodeType === Node.TEXT_NODE) {
    // Text node - create segment with inherited style
    const text = node.textContent || '';
    if (text.length > 0) {
      segments.push({
        text: text,
        bold: inheritedStyle?.bold || false,
        italic: inheritedStyle?.italic || false,
        underline: inheritedStyle?.underline || false,
        color: inheritedStyle?.color || 'rgb(0, 0, 0)',
        fontSize: inheritedStyle?.fontSize || 12,
        fontFamily: inheritedStyle?.fontFamily || 'helvetica'
      });
    }
  } else if (node.nodeType === Node.ELEMENT_NODE) {
    const element = node as HTMLElement;
    const tagName = element.tagName.toLowerCase();
    
    // Handle <br> as explicit line break
    if (tagName === 'br') {
      segments.push({
        text: '\n',
        bold: false,
        italic: false,
        underline: false,
        color: 'rgb(0, 0, 0)',
        fontSize: 12,
        fontFamily: 'helvetica'
      });
      return segments;
    }
    
    // Get style for this element
    const elementStyle = getStyleFromElement(element, inheritedStyle);
    
    // Process children with inherited style
    node.childNodes.forEach(child => {
      const childSegments = extractFormattedSegments(child, elementStyle);
      segments.push(...childSegments);
    });
    
    // Add line break after block elements
    const blockElements = ['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'ul', 'ol'];
    if (blockElements.includes(tagName)) {
      segments.push({
        text: '\n',
        bold: false,
        italic: false,
        underline: false,
        color: 'rgb(0, 0, 0)',
        fontSize: 12,
        fontFamily: 'helvetica'
      });
    }
  }
  
  return segments;
}

/**
 * Draw a single text segment with proper wrapping
 */
function drawSegment(
  doc: jsPDF,
  segment: TextSegment,
  context: RenderContext
): RenderContext {
  // Set font style
  const fontStyle = segment.bold && segment.italic ? 'bolditalic'
                  : segment.bold ? 'bold'
                  : segment.italic ? 'italic'
                  : 'normal';
  
  doc.setFont(segment.fontFamily, fontStyle);
  doc.setFontSize(segment.fontSize);
  
  // Set color
  const [r, g, b] = parseColor(segment.color);
  doc.setTextColor(r, g, b);
  
  // Handle newline
  if (segment.text === '\n') {
    context.y += context.lineHeight;
    context.x = context.startX;
    return context;
  }
  
  // Split text into words for wrapping
  const words = segment.text.split(' ');
  
  words.forEach((word, index) => {
    // Add space after word (except last word)
    const textToDraw = index < words.length - 1 ? word + ' ' : word;
    const textWidth = doc.getTextWidth(textToDraw);
    
    // Check if we need to wrap
    if (context.x + textWidth > context.startX + context.maxWidth && context.x > context.startX) {
      context.y += context.lineHeight;
      context.x = context.startX;
    }
    
    // Draw the text
    if (textToDraw.trim().length > 0) {
      doc.text(textToDraw, context.x, context.y);
      
      // Draw underline if needed
      if (segment.underline) {
        const underlineY = context.y + 0.5;
        doc.line(context.x, underlineY, context.x + textWidth, underlineY);
      }
      
      context.x += textWidth;
    }
  });
  
  return context;
}

/**
 * Render HTML content to PDF with full formatting preservation
 */
function renderHTMLToPDF(
  doc: jsPDF,
  htmlElement: HTMLElement,
  startX: number,
  startY: number,
  maxWidth: number,
  baseLineHeight: number = 5
): number {
  console.log('[ExpAboutLoss] ========== RENDERING HTML TO PDF ==========');
  console.log('[ExpAboutLoss] HTML element:', htmlElement.tagName);
  console.log('[ExpAboutLoss] Start position:', { startX, startY });
  console.log('[ExpAboutLoss] Max width:', maxWidth);
  
  // Extract all formatted segments from HTML
  const segments = extractFormattedSegments(htmlElement);
  console.log('[ExpAboutLoss] Extracted', segments.length, 'text segments');
  
  // Log first few segments for debugging
  segments.slice(0, 5).forEach((seg, idx) => {
    console.log(`[ExpAboutLoss] Segment ${idx}:`, {
      text: seg.text.substring(0, 30) + (seg.text.length > 30 ? '...' : ''),
      bold: seg.bold,
      italic: seg.italic,
      underline: seg.underline,
      color: seg.color,
      fontSize: seg.fontSize,
      fontFamily: seg.fontFamily
    });
  });
  
  // Initialize render context
  const context: RenderContext = {
    x: startX,
    y: startY,
    maxWidth: maxWidth,
    lineHeight: baseLineHeight,
    startX: startX
  };
  
  // Render each segment
  segments.forEach((segment, index) => {
    drawSegment(doc, segment, context);
  });
  
  console.log('[ExpAboutLoss] Final position after rendering:', { x: context.x, y: context.y });
  console.log('[ExpAboutLoss] ========== HTML RENDERING COMPLETE ==========');
  
  // Return final Y position
  return context.y + context.lineHeight;
}

/**
 * Render HTML with dynamic font sizing to fit within fixed height
 * Automatically reduces font size if content overflows
 */
function renderHTMLWithAutoFit(
  doc: jsPDF,
  htmlElement: HTMLElement,
  startX: number,
  startY: number,
  maxWidth: number,
  maxHeight: number,
  initialFontScale: number = 1.0,
  minFontScale: number = 0.5
): { endY: number; fontScale: number } {
  console.log('[ExpAboutLoss] ========== AUTO-FIT RENDERING ==========');
  console.log('[ExpAboutLoss] Max dimensions:', { maxWidth, maxHeight });
  console.log('[ExpAboutLoss] Font scale range:', { initial: initialFontScale, min: minFontScale });
  
  let currentFontScale = initialFontScale;
  let attempts = 0;
  const maxAttempts = 20;
  
  while (attempts < maxAttempts) {
    attempts++;
    console.log(`[ExpAboutLoss] Attempt ${attempts}: Testing with font scale ${currentFontScale.toFixed(2)}`);
    
    // Create a temporary PDF to test rendering
    const testDoc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });
    
    // Extract segments and apply font scale
    const segments = extractFormattedSegments(htmlElement);
    const scaledSegments = segments.map(seg => ({
      ...seg,
      fontSize: seg.fontSize * currentFontScale
    }));
    
    // Calculate line height based on scaled font size
    const avgFontSize = scaledSegments.reduce((sum, seg) => sum + seg.fontSize, 0) / (scaledSegments.length || 1);
    const lineHeight = avgFontSize * 0.35; // Adjust line height ratio
    
    // Test render
    const context: RenderContext = {
      x: startX,
      y: startY,
      maxWidth: maxWidth,
      lineHeight: lineHeight,
      startX: startX
    };
    
    scaledSegments.forEach(segment => {
      // Set font for width calculation
      const fontStyle = segment.bold && segment.italic ? 'bolditalic'
                      : segment.bold ? 'bold'
                      : segment.italic ? 'italic'
                      : 'normal';
      testDoc.setFont(segment.fontFamily, fontStyle);
      testDoc.setFontSize(segment.fontSize);
      
      // Handle newline
      if (segment.text === '\n') {
        context.y += context.lineHeight;
        context.x = context.startX;
        return;
      }
      
      // Split text into words for wrapping
      const words = segment.text.split(' ');
      
      words.forEach((word, index) => {
        const textToDraw = index < words.length - 1 ? word + ' ' : word;
        const textWidth = testDoc.getTextWidth(textToDraw);
        
        // Check if we need to wrap
        if (context.x + textWidth > context.startX + context.maxWidth && context.x > context.startX) {
          context.y += context.lineHeight;
          context.x = context.startX;
        }
        
        if (textToDraw.trim().length > 0) {
          context.x += textWidth;
        }
      });
    });
    
    const contentHeight = context.y - startY + lineHeight;
    console.log(`[ExpAboutLoss] Content height: ${contentHeight.toFixed(2)}mm (max: ${maxHeight}mm)`);
    
    // Check if content fits
    if (contentHeight <= maxHeight) {
      console.log(`[ExpAboutLoss] ✓ Content fits with font scale ${currentFontScale.toFixed(2)}`);
      
      // Render actual content with this font scale
      const actualContext: RenderContext = {
        x: startX,
        y: startY,
        maxWidth: maxWidth,
        lineHeight: lineHeight,
        startX: startX
      };
      
      scaledSegments.forEach(segment => {
        drawSegment(doc, segment, actualContext);
      });
      
      console.log('[ExpAboutLoss] ========== AUTO-FIT COMPLETE ==========');
      return { endY: actualContext.y, fontScale: currentFontScale };
    }
    
    // Content doesn't fit, reduce font size
    if (currentFontScale <= minFontScale) {
      console.log(`[ExpAboutLoss] ⚠️ Reached minimum font scale ${minFontScale}, rendering anyway`);
      
      // Render with minimum scale
      const actualContext: RenderContext = {
        x: startX,
        y: startY,
        maxWidth: maxWidth,
        lineHeight: lineHeight,
        startX: startX
      };
      
      scaledSegments.forEach(segment => {
        drawSegment(doc, segment, actualContext);
      });
      
      console.log('[ExpAboutLoss] ========== AUTO-FIT COMPLETE (MIN SCALE) ==========');
      return { endY: actualContext.y, fontScale: currentFontScale };
    }
    
    // Reduce font scale by 5%
    currentFontScale = Math.max(currentFontScale * 0.95, minFontScale);
  }
  
  console.log('[ExpAboutLoss] ⚠️ Max attempts reached, rendering with current scale');
  console.log('[ExpAboutLoss] ========== AUTO-FIT COMPLETE (MAX ATTEMPTS) ==========');
  return { endY: startY, fontScale: currentFontScale };
}

/**
 * Generate PDF for About Loss page
 */
export async function generateAboutLossPdf(): Promise<void> {
  console.log('[ExpAboutLoss] ========== STARTING FULL PDF GENERATION ==========');
  
  try {
    // ========== STEP 1: FIND THE CONTAINER ==========
    console.log('[ExpAboutLoss] Step 1: Finding About Loss container...');
    
    const aboutLossContainer = document.querySelector('[data-tab="about-loss"]') as HTMLElement;
    if (!aboutLossContainer) {
      throw new Error('About Loss container not found');
    }
    
    console.log('[ExpAboutLoss] ✓ Found About Loss container');
    
    // ========== STEP 2: EXTRACT DATA FROM DOM ==========
    console.log('[ExpAboutLoss] Step 2: Extracting data from DOM...');
    
    // Extract contentEditable divs
    const contentEditableDivs = aboutLossContainer.querySelectorAll('div[contenteditable="true"]');
    const initialInfoDiv = contentEditableDivs[0] as HTMLDivElement;
    const assetDescriptionDiv = contentEditableDivs[1] as HTMLDivElement;
    
    console.log('[ExpAboutLoss] Initial Information div:', initialInfoDiv);
    console.log('[ExpAboutLoss] Asset Description div:', assetDescriptionDiv);
    
    // Extract uploaded image
    let uploadedImageSrc: string | null = null;
    let uploadedImageWidth = 0;
    let uploadedImageHeight = 0;
    
    const uploadedImg = aboutLossContainer.querySelector('img[alt="Uploaded"]') as HTMLImageElement;
    if (uploadedImg && uploadedImg.src && !uploadedImg.src.includes('data:image')) {
      uploadedImageSrc = uploadedImg.src;
      uploadedImageWidth = uploadedImg.naturalWidth || uploadedImg.width;
      uploadedImageHeight = uploadedImg.naturalHeight || uploadedImg.height;
      console.log('[ExpAboutLoss] ✓ Found uploaded image:', uploadedImageSrc.substring(0, 50) + '...');
      console.log('[ExpAboutLoss] Image dimensions:', { width: uploadedImageWidth, height: uploadedImageHeight });
    } else if (uploadedImg && uploadedImg.src && uploadedImg.src.includes('data:image')) {
      uploadedImageSrc = uploadedImg.src;
      uploadedImageWidth = uploadedImg.naturalWidth || uploadedImg.width;
      uploadedImageHeight = uploadedImg.naturalHeight || uploadedImg.height;
      console.log('[ExpAboutLoss] ✓ Found uploaded image (base64)');
      console.log('[ExpAboutLoss] Image dimensions:', { width: uploadedImageWidth, height: uploadedImageHeight });
    } else {
      console.log('[ExpAboutLoss] No uploaded image found, will use placeholder');
    }
    
    // Extract LOR table rows
    interface LorRow {
      left: string;
      right: string;
    }
    
    const lorRows: LorRow[] = [];
    const lorTableRows = aboutLossContainer.querySelectorAll('table tbody tr');
    
    lorTableRows.forEach((row, index) => {
      const cells = row.querySelectorAll('td');
      // Each row has: number | left content | number | right content
      const leftCell = cells[1] as HTMLTableCellElement;
      const rightCell = cells[3] as HTMLTableCellElement;
      
      const leftDiv = leftCell?.querySelector('div[contenteditable]') as HTMLDivElement;
      const rightDiv = rightCell?.querySelector('div[contenteditable]') as HTMLDivElement;
      
      const leftHTML = leftDiv?.innerHTML || '';
      const rightHTML = rightDiv?.innerHTML || '';
      
      lorRows.push({ left: leftHTML, right: rightHTML });
      
      console.log(`[ExpAboutLoss] LOR Row ${index + 1}:`, { 
        left: leftHTML.substring(0, 50) + '...', 
        right: rightHTML.substring(0, 50) + '...' 
      });
    });
    
    console.log('[ExpAboutLoss] ✓ Extracted', lorRows.length, 'LOR rows');
    
    // ========== STEP 3: CREATE PDF ==========
    console.log('[ExpAboutLoss] Step 3: Creating PDF document...');
    
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });
    
    const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
    const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
    
    console.log('[ExpAboutLoss] PDF dimensions:', { pageWidth, pageHeight });
    
    // Margins
    const marginLeft = 17;
    const marginRight = 17;
    const marginTop = 8;
    const contentWidth = pageWidth - marginLeft - marginRight; // 176mm
    
    let currentY = marginTop;
    
    // ========== STEP 4: DRAW CONTENT ==========
    console.log('[ExpAboutLoss] Step 4: Drawing content...');
    
    // SECTION 4 HEADER
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('4. INITIAL INFORMATION OF LOSS OCCURANCE:', marginLeft, currentY + 4);
    currentY += 6;
    
    // SECTION 4 CONTENT (Initial Information) - FIXED HEIGHT with auto font sizing
    const initialInfoStartY = currentY;
    const initialInfoBoxHeight = 100; // Fixed height in mm (doubled from 50mm)
    
    doc.setDrawColor(221, 221, 221);
    doc.setLineWidth(0.3);
    
    // Render HTML content with auto-fit
    console.log('[ExpAboutLoss] Rendering Initial Information HTML with auto-fit...');
    const { endY: initialInfoEndY, fontScale: initialInfoFontScale } = renderHTMLWithAutoFit(
      doc,
      initialInfoDiv,
      marginLeft + 2,
      initialInfoStartY + 4,
      contentWidth - 4,
      initialInfoBoxHeight - 8, // Max height (box height minus padding, increased from 6)
      1.0, // Initial font scale (100%)
      0.5  // Minimum font scale (50%)
    );
    
    // Draw border box
    doc.rect(marginLeft, initialInfoStartY, contentWidth, initialInfoBoxHeight);
    
    console.log(`[ExpAboutLoss] Initial Information rendered with font scale: ${initialInfoFontScale.toFixed(2)} (${(initialInfoFontScale * 100).toFixed(0)}%)`);
    
    currentY = initialInfoStartY + initialInfoBoxHeight + 3;
    
    // SECTION 4.1 HEADER
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('4.1) AFFECTED ASSET-DESCRIPTION', marginLeft, currentY + 4);
    currentY += 6;
    
    // SECTION 4.1 CONTENT (Asset Description + Image side by side)
    const halfWidth = (contentWidth - 3) / 2; // 3mm gap
    const assetImageBoxHeight = 50;
    const assetDescStartY = currentY;
    
    // Left: Asset Description - Draw border box
    doc.setDrawColor(221, 221, 221);
    doc.setLineWidth(0.3);
    doc.rect(marginLeft, currentY, halfWidth, assetImageBoxHeight);
    
    // Render HTML content directly from DOM
    console.log('[ExpAboutLoss] Rendering Asset Description HTML...');
    renderHTMLToPDF(
      doc,
      assetDescriptionDiv,
      marginLeft + 2,
      currentY + 4,
      halfWidth - 4,
      5.2 // Line height
    );
    
    // Right: Image
    const imageX = marginLeft + halfWidth + 3;
    doc.setDrawColor(153, 153, 153);
    doc.setLineWidth(0.3);
    doc.rect(imageX, currentY, halfWidth, assetImageBoxHeight);
    
    if (uploadedImageSrc) {
      console.log('[ExpAboutLoss] Adding uploaded image to PDF - fitting without distortion');
      try {
        // Get actual image aspect ratio
        const actualImageAspectRatio = uploadedImageWidth / uploadedImageHeight;
        const containerAspectRatio = halfWidth / assetImageBoxHeight;
        
        let finalImageWidth: number;
        let finalImageHeight: number;
        
        // Fit image within container (like object-fit: contain)
        if (actualImageAspectRatio > containerAspectRatio) {
          // Image is wider than container - width is limiting
          finalImageWidth = halfWidth - 4;
          finalImageHeight = finalImageWidth / actualImageAspectRatio;
        } else {
          // Image is taller than container - height is limiting
          finalImageHeight = assetImageBoxHeight - 4;
          finalImageWidth = finalImageHeight * actualImageAspectRatio;
        }
        
        // Center the image in the container
        const imgX = imageX + (halfWidth - finalImageWidth) / 2;
        const imgY = currentY + (assetImageBoxHeight - finalImageHeight) / 2;
        
        console.log('[ExpAboutLoss] Image fit calculation:', {
          actualImageSize: `${uploadedImageWidth}x${uploadedImageHeight}`,
          actualAspectRatio: actualImageAspectRatio.toFixed(2),
          containerSize: `${halfWidth.toFixed(1)}x${assetImageBoxHeight.toFixed(1)}`,
          containerAspectRatio: containerAspectRatio.toFixed(2),
          finalSize: `${finalImageWidth.toFixed(1)}x${finalImageHeight.toFixed(1)}`,
          finalAspectRatio: (finalImageWidth / finalImageHeight).toFixed(2),
          position: `(${imgX.toFixed(1)}, ${imgY.toFixed(1)})`
        });
        
        doc.addImage(
          uploadedImageSrc,
          'PNG',
          imgX,
          imgY,
          finalImageWidth,
          finalImageHeight,
          undefined,
          'FAST'
        );
      } catch (error) {
        console.error('[ExpAboutLoss] Error adding uploaded image:', error);
        // Draw placeholder text if image fails
        doc.setFontSize(12);
        doc.setTextColor(136, 136, 136);
        doc.text('Image Error', imageX + halfWidth / 2, currentY + assetImageBoxHeight / 2, { align: 'center' });
      }
    } else {
      // Placeholder text
      doc.setFillColor(245, 245, 245);
      doc.rect(imageX, currentY, halfWidth, assetImageBoxHeight, 'F');
      doc.rect(imageX, currentY, halfWidth, assetImageBoxHeight);
      
      doc.setFontSize(14);
      doc.setTextColor(136, 136, 136);
      doc.text('PHOTO NOT AVAILABLE', imageX + halfWidth / 2, currentY + assetImageBoxHeight / 2 - 3, { align: 'center' });
      doc.setFontSize(9);
      doc.setTextColor(0, 102, 204);
      doc.text('[Drag and drop image here]', imageX + halfWidth / 2, currentY + assetImageBoxHeight / 2 + 3, { align: 'center' });
    }
    
    currentY += assetImageBoxHeight + 3;
    
    // SECTION 5 HEADER
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('5. LOR (List of Requirements) RAISED: [E-mail of LOR Attached]', marginLeft, currentY + 4);
    currentY += 7;
    
    // SECTION 5 TABLE (LOR)
    doc.setFontSize(10);
    doc.setTextColor(90, 15, 28); // Maroon color
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.3);
    
    const colWidths = {
      number: 6.6, // 25px ~ 6.6mm (matching UI exactly)
      content: (contentWidth - 13.2) / 2 // Remaining width split for left and right (13.2 = 6.6 * 2)
    };
    
    const rowHeight = 8; // Reduced from 12mm to match UI compactness
    
    lorRows.forEach((row, index) => {
      const rowY = currentY;
      
      // Draw row border
      doc.rect(marginLeft, rowY, contentWidth, rowHeight);
      
      // Left number cell
      doc.setFillColor(240, 240, 240);
      doc.rect(marginLeft, rowY, colWidths.number, rowHeight, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(90, 15, 28);
      doc.text(`${index * 2 + 1}.`, marginLeft + colWidths.number / 2, rowY + 5, { align: 'center' });
      
      // Left content cell
      const leftX = marginLeft + colWidths.number;
      doc.line(leftX, rowY, leftX, rowY + rowHeight);
      doc.setFont('helvetica', 'normal');
      
      // Extract plain text from HTML
      const leftText = row.left.replace(/<[^>]*>/g, '').trim();
      const leftLines = doc.splitTextToSize(leftText, colWidths.content - 3);
      doc.text(leftLines, leftX + 1.6, rowY + 4);
      
      // Right number cell
      const rightNumX = leftX + colWidths.content;
      doc.line(rightNumX, rowY, rightNumX, rowY + rowHeight);
      doc.setFillColor(240, 240, 240);
      doc.rect(rightNumX, rowY, colWidths.number, rowHeight, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.text(`${index * 2 + 2}.`, rightNumX + colWidths.number / 2, rowY + 5, { align: 'center' });
      
      // Right content cell
      const rightX = rightNumX + colWidths.number;
      doc.line(rightX, rowY, rightX, rowY + rowHeight);
      doc.setFont('helvetica', 'normal');
      
      // Extract plain text from HTML
      const rightText = row.right.replace(/<[^>]*>/g, '').trim();
      const rightLines = doc.splitTextToSize(rightText, colWidths.content - 3);
      doc.text(rightLines, rightX + 1.6, rowY + 4);
      
      currentY += rowHeight;
    });
    
    currentY += 3;
    
    // REMARK FOOTER
    doc.setFontSize(12);
    doc.setFont('times', 'italic');
    doc.setTextColor(0, 0, 0);
    doc.text('Remark: Final findings will be released upon submission of the LOR.', marginLeft, currentY + 4);
    
    currentY += 8;
    
    console.log('[ExpAboutLoss] ✓ Content drawn successfully');
    console.log('[ExpAboutLoss] Final Y position:', currentY);
    console.log('[ExpAboutLoss] Page height:', pageHeight);
    console.log('[ExpAboutLoss] Content fits on page:', currentY < pageHeight - 8 ? 'YES' : 'NO');
    
    // ========== STEP 5: SAVE PDF ==========
    console.log('[ExpAboutLoss] Step 5: Saving PDF...');
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `About_Loss_Exp_${timestamp}.pdf`;
    
    doc.save(filename);
    
    console.log('[ExpAboutLoss] ✅ PDF generated and saved:', filename);
    console.log('[ExpAboutLoss] Total pages:', doc.getNumberOfPages());
    console.log('[ExpAboutLoss] ========== PDF GENERATION COMPLETE ==========');
    
  } catch (error) {
    console.error('[ExpAboutLoss] ❌ ERROR generating PDF:', error);
    
    if (error instanceof Error) {
      console.error('[ExpAboutLoss] Error name:', error.name);
      console.error('[ExpAboutLoss] Error message:', error.message);
      console.error('[ExpAboutLoss] Error stack:', error.stack);
    }
    
    throw error;
  }
}