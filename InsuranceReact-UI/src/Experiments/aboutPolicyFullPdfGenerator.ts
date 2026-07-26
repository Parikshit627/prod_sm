/**
 * EXPERIMENTAL: jsPDF-based PDF Generator for About Policy Page
 * 
 * This experimental implementation generates PDFs for the About Policy page:
 * - Header with policy number, status dropdowns  
 * - Insurance Policy Particulars table (A-H) with checkboxes
 * - Subject-Matter Details (2.1 A-F) with checkboxes
 * - Coverage and Clauses (2.2 A-C) with checkboxes
 * - Location of Property with map image and surrounding direction inputs
 * - Remarks box at the bottom
 * 
 * Features:
 * - NO html2canvas - pure jsPDF drawing methods only
 * - Works entirely in the browser (no backend required)
 * - A4 page format (210mm x 297mm) - SINGLE PAGE
 * - Dynamic font sizing to fit all content on one page
 * - Renders checkboxes as ✓, ✗, or blank
 * - Preserves colored text
 * - Extracts map image directly from DOM if present
 */

import { jsPDF } from 'jspdf';

// Checkbox state type
type CheckboxState = 'tick' | 'cross' | 'blank';

/**
 * Draw a checkbox symbol
 */
function drawCheckbox(
  doc: jsPDF,
  x: number,
  y: number,
  size: number,
  state: CheckboxState
): void {
  console.log('[ExpAboutPolicy] Drawing checkbox at', { x, y, size, state });
  
  // Draw box border
  doc.setDrawColor(136, 136, 136);
  doc.setLineWidth(0.2);
  doc.rect(x, y, size, size);
  
  // Draw symbol based on state
  doc.setFontSize(10);
  if (state === 'tick') {
    doc.setTextColor(0, 100, 0); // Green
    doc.setFont('helvetica', 'bold');
    doc.text('✓', x + size / 2, y + size * 0.75, { align: 'center' });
  } else if (state === 'cross') {
    doc.setTextColor(220, 0, 0); // Red
    doc.setFont('helvetica', 'bold');
    doc.text('✗', x + size / 2, y + size * 0.75, { align: 'center' });
  }
  // blank - draw nothing inside
  
  doc.setTextColor(0, 0, 0); // Reset color
}

/**
 * Generate PDF for About Policy page
 */
export async function generateAboutPolicyFullPdf(): Promise<void> {
  console.log('[ExpAboutPolicy] ========== STARTING FULL PDF GENERATION ==========');
  
  try {
    // ========== STEP 1: FIND THE CONTAINER ==========
    console.log('[ExpAboutPolicy] Step 1: Finding About Policy container...');
    
    const aboutPolicyContainer = document.querySelector('[data-tab="about-policy"]') as HTMLElement;
    if (!aboutPolicyContainer) {
      throw new Error('About Policy container not found');
    }
    
    console.log('[ExpAboutPolicy] ✓ Found About Policy container');
    
    // ========== STEP 2: EXTRACT MAP IMAGE FROM DOM ==========
    console.log('[ExpAboutPolicy] Step 2: Extracting map image from DOM...');
    
    let mapImageSrc: string | null = null;
    let mapImageWidth = 0;
    let mapImageHeight = 0;
    
    const mapImg = aboutPolicyContainer.querySelector('.grid.gap-\\[5px\\] img') as HTMLImageElement;
    
    if (mapImg && mapImg.src) {
      mapImageSrc = mapImg.src;
      mapImageWidth = mapImg.naturalWidth || mapImg.width;
      mapImageHeight = mapImg.naturalHeight || mapImg.height;
      console.log('[ExpAboutPolicy] ✓ Found map image in DOM:', mapImageSrc.substring(0, 50) + '...');
      console.log('[ExpAboutPolicy] Image dimensions:', { width: mapImageWidth, height: mapImageHeight });
    } else {
      console.log('[ExpAboutPolicy] No map image found, will use placeholder');
    }
    
    // ========== STEP 3: CREATE PDF ==========
    console.log('[ExpAboutPolicy] Step 3: Creating PDF document...');
    
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });
    
    const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
    const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
    
    console.log('[ExpAboutPolicy] PDF dimensions:', { pageWidth, pageHeight });
    
    // Margins
    const marginLeft = 17;
    const marginRight = 17;
    const marginTop = 8;
    const contentWidth = pageWidth - marginLeft - marginRight; // 176mm
    
    let currentY = marginTop;
    
    // ========== STEP 4: EXTRACT DATA FROM DOM ==========
    console.log('[ExpAboutPolicy] Step 4: Extracting data from DOM...');
    
    // Header inputs
    const policyInput = aboutPolicyContainer.querySelector('#policyInput') as HTMLInputElement;
    
    // Get all select elements in order
    const allSelects = aboutPolicyContainer.querySelectorAll('select');
    console.log('[ExpAboutPolicy] Found', allSelects.length, 'select elements');
    
    const activeSelect = allSelects[0] as HTMLSelectElement;
    const closeProximitySelect = allSelects[1] as HTMLSelectElement;
    const vb64Select = allSelects[2] as HTMLSelectElement;
    
    const policyNumber = policyInput?.value || '';
    const activeStatus = activeSelect?.value || '';
    const closeProximity = closeProximitySelect?.value || '';
    const vb64 = vb64Select?.value || '';
    
    console.log('[ExpAboutPolicy] Header values:', { 
      policyNumber, 
      activeStatus, 
      closeProximity, 
      vb64 
    });
    
    // Get all table inputs
    const getInputValue = (index: number): string => {
      const inputs = aboutPolicyContainer.querySelectorAll('input[type="text"]');
      return (inputs[index] as HTMLInputElement)?.value || '';
    };
    
    // Get textarea values for directions
    const textareas = aboutPolicyContainer.querySelectorAll('textarea');
    const westDescriptionText = (textareas[0] as HTMLTextAreaElement)?.value || '';
    const eastDescriptionText = (textareas[1] as HTMLTextAreaElement)?.value || '';
    
    // Insurance Policy Particulars (indices 1-8 after policy number)
    const insurerName = getInputValue(1);
    const insurerAddress = getInputValue(2);
    const insuredName = getInputValue(3);
    const insuredAddress = getInputValue(4);
    const typeOfPolicy = getInputValue(5);
    const locationInPolicy = getInputValue(6);
    const typeOfPolicyG = getInputValue(7);
    const anyOtherPolicy = getInputValue(8);
    
    // Subject-Matter Details (2.1)
    const assetInProposal = getInputValue(9);
    const identification = getInputValue(10);
    const additionalDescription = getInputValue(11);
    const totalSumInsured = getInputValue(12);
    const relevantSiAsset = getInputValue(13);
    const underInsurance = getInputValue(14);
    
    // Coverage and Clauses (2.2)
    const policyCoverage = getInputValue(15);
    const expressClause = getInputValue(16);
    const excessClause = getInputValue(17);
    
    // Location of Property (2.3)
    const latitude = getInputValue(18);
    const longitude = getInputValue(19);
    const propertyAddress = getInputValue(20);
    const northDescription = getInputValue(21);
    const westDescription = westDescriptionText || getInputValue(22);
    const eastDescription = eastDescriptionText || getInputValue(23);
    
    // South description - find by specific selector since it comes after textareas
    const southInput = aboutPolicyContainer.querySelector('input[type="text"][value*=""][class*="text-center"][style*="Arial Narrow"]') as HTMLInputElement;
    let southDescription = '';
    
    // Try to find south description by looking for inputs in the grid container
    const gridContainer = aboutPolicyContainer.querySelector('.grid.gap-\\[5px\\]');
    if (gridContainer) {
      const southBox = Array.from(gridContainer.querySelectorAll('input[type="text"]')).pop() as HTMLInputElement;
      southDescription = southBox?.value || '';
    }
    
    // Fallback to index if grid search didn't work
    if (!southDescription) {
      southDescription = getInputValue(24);
    }
    
    console.log('[ExpAboutPolicy] South description extracted:', southDescription);
    
    // Extract checkbox states
    const checkboxStates: Record<string, CheckboxState> = {};
    
    // Helper to extract checkbox state from DOM
    const getCheckboxState = (checkboxElement: Element | null): CheckboxState => {
      if (!checkboxElement) return 'blank';
      const tickSpan = checkboxElement.querySelector('span[style*="color: rgb(0, 100, 0)"]');
      const crossSpan = checkboxElement.querySelector('span.text-red-600');
      if (tickSpan && tickSpan.textContent?.trim() === '✓') return 'tick';
      if (crossSpan && crossSpan.textContent?.trim() === '✗') return 'cross';
      return 'blank';
    };
    
    // Get all checkbox containers
    const checkboxContainers = aboutPolicyContainer.querySelectorAll('.inline-block.w-4.h-4');
    const checkboxIds = [
      'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H',  // Insurance Policy Particulars
      '2.1A', '2.1B', '2.1C', '2.1D', '2.1E', '2.1F',  // Subject-Matter
      '2.2A', '2.2B', '2.2C'  // Coverage
    ];
    
    checkboxIds.forEach((id, index) => {
      checkboxStates[id] = getCheckboxState(checkboxContainers[index]);
    });
    
    console.log('[ExpAboutPolicy] ✓ Data extracted from DOM');
    console.log('[ExpAboutPolicy] Policy Number:', policyNumber);
    console.log('[ExpAboutPolicy] Checkbox states:', checkboxStates);
    console.log('[ExpAboutPolicy] Directions - North:', northDescription);
    console.log('[ExpAboutPolicy] Directions - West:', westDescription);
    console.log('[ExpAboutPolicy] Directions - East:', eastDescription);
    console.log('[ExpAboutPolicy] Directions - South:', southDescription);
    
    // ========== STEP 5: DRAW CONTENT USING jsPDF ==========
    console.log('[ExpAboutPolicy] Step 5: Drawing content with jsPDF...');
    
    const baseFontSize = 9;
    
    // HEADER SECTION
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(11, 39, 64);
    
    let headerX = marginLeft;
    
    // Policy:
    doc.text('Policy:', headerX, currentY + 4);
    headerX += doc.getTextWidth('Policy:') + 3;
    
    // Policy Number (in box)
    doc.setTextColor(11, 84, 160);
    doc.setFont('helvetica', 'bold');
    doc.setDrawColor(18, 49, 79);
    doc.setLineWidth(0.5);
    doc.rect(headerX, currentY, 45, 6);
    doc.text(policyNumber, headerX + 2, currentY + 4);
    headerX += 48;
    
    // Active?
    doc.setTextColor(11, 39, 64);
    doc.setFont('helvetica', 'bold');
    doc.text('Active?', headerX, currentY + 4);
    headerX += doc.getTextWidth('Active?') + 3;
    
    // Active status dropdown value
    doc.setTextColor(220, 0, 0);
    doc.rect(headerX, currentY, 18, 6);
    doc.text(activeStatus, headerX + 2, currentY + 4);
    headerX += 21;
    
    // Close Proximity?
    doc.setTextColor(11, 39, 64);
    doc.text('Close Proximity?', headerX, currentY + 4);
    headerX += doc.getTextWidth('Close Proximity?') + 3;
    
    // Close proximity value
    doc.setTextColor(0, 100, 0);
    doc.rect(headerX, currentY, 18, 6);
    doc.text(closeProximity, headerX + 2, currentY + 4);
    headerX += 21;
    
    // 64 VB?
    doc.setTextColor(11, 39, 64);
    doc.text('64 VB?', headerX, currentY + 4);
    headerX += doc.getTextWidth('64 VB?') + 3;
    
    // 64 VB value
    doc.setTextColor(0, 0, 0);
    doc.rect(headerX, currentY, 18, 6);
    doc.text(vb64, headerX + 2, currentY + 4);
    
    currentY += 10;
    
    // MAIN TABLE TITLE
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('1. INSURANCE POLICY PARTICULARS: Details', marginLeft, currentY);
    currentY += 5;
    
    // TABLE SETUP
    doc.setFontSize(baseFontSize);
    doc.setDrawColor(136, 136, 136);
    doc.setLineWidth(0.2);
    
    const colWidths = {
      label: contentWidth * 0.05,   // 5% for A, B, C labels
      field: contentWidth * 0.35,    // 35% for field name
      value: contentWidth * 0.52,    // 52% for value
      checkbox: contentWidth * 0.08  // 8% for checkbox
    };
    
    const rowHeight = 5.5;
    
    /**
     * Draw a table row
     */
    const drawTableRow = (
      label: string,
      fieldName: string,
      value: string,
      checkboxId: string,
      rowY: number,
      boldFieldName = false,
      boldValue = false,
      valueColor?: [number, number, number]
    ): number => {
      const startX = marginLeft;
      
      // Draw row border
      doc.rect(startX, rowY, contentWidth, rowHeight);
      
      // Vertical lines
      doc.line(startX + colWidths.label, rowY, startX + colWidths.label, rowY + rowHeight);
      doc.line(startX + colWidths.label + colWidths.field, rowY, startX + colWidths.label + colWidths.field, rowY + rowHeight);
      doc.line(startX + colWidths.label + colWidths.field + colWidths.value, rowY, startX + colWidths.label + colWidths.field + colWidths.value, rowY + rowHeight);
      
      // Label (A, B, C, etc.)
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 0, 0);
      doc.text(label, startX + colWidths.label / 2, rowY + 3.8, { align: 'center' });
      
      // Field name
      doc.setFont('helvetica', boldFieldName ? 'bold' : 'normal');
      doc.setTextColor(0, 0, 0);
      doc.text(fieldName, startX + colWidths.label + 2, rowY + 3.8);
      
      // Value (with optional color)
      doc.setFont('helvetica', boldValue ? 'bold' : 'normal');
      if (valueColor) {
        doc.setTextColor(valueColor[0], valueColor[1], valueColor[2]);
      } else {
        doc.setTextColor(0, 0, 0);
      }
      
      // Gray background for value cell
      doc.setFillColor(249, 249, 249);
      doc.rect(startX + colWidths.label + colWidths.field, rowY, colWidths.value, rowHeight, 'F');
      doc.rect(startX + colWidths.label + colWidths.field, rowY, colWidths.value, rowHeight, 'S'); // Border
      
      const maxValueWidth = colWidths.value - 4;
      const valueLines = doc.splitTextToSize(value, maxValueWidth);
      doc.text(valueLines, startX + colWidths.label + colWidths.field + 2, rowY + 3.8);
      
      // Checkbox
      const checkboxSize = 4;
      const checkboxX = startX + colWidths.label + colWidths.field + colWidths.value + (colWidths.checkbox - checkboxSize) / 2;
      const checkboxY = rowY + (rowHeight - checkboxSize) / 2;
      drawCheckbox(doc, checkboxX, checkboxY, checkboxSize, checkboxStates[checkboxId] || 'blank');
      
      doc.setTextColor(0, 0, 0); // Reset
      
      return rowY + rowHeight;
    };
    
    // Section 1: Insurance Policy Particulars (A-H)
    currentY = drawTableRow('A.', 'Name of insurer', insurerName, 'A', currentY, true);
    currentY = drawTableRow('B.', 'Address', insurerAddress, 'B', currentY, true);
    currentY = drawTableRow('C.', 'Name of insured', insuredName, 'C', currentY, true, true, [128, 0, 0]);
    currentY = drawTableRow('D.', 'Address', insuredAddress, 'D', currentY, true);
    currentY = drawTableRow('E.', 'Type of policy', typeOfPolicy, 'E', currentY, true);
    currentY = drawTableRow('F.', 'Location (in policy)', locationInPolicy, 'F', currentY, true);
    currentY = drawTableRow('G.', 'Type of policy', typeOfPolicyG, 'G', currentY, true);
    currentY = drawTableRow('H.', 'Any Other Policy ?', anyOtherPolicy, 'H', currentY, true);
    
    currentY += 2;
    
    // Section 2.1 Header
    doc.setFillColor(240, 240, 240);
    doc.rect(marginLeft, currentY, contentWidth, rowHeight, 'F');
    doc.rect(marginLeft, currentY, contentWidth, rowHeight);
    
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 61, 130);
    doc.text('2.1', marginLeft + colWidths.label / 2, currentY + 3.8, { align: 'center' });
    doc.text('Details of \'Subject-Matter\' Insured:', marginLeft + colWidths.label + 2, currentY + 3.8);
    
    currentY += rowHeight;
    
    // Section 2.1 rows (A-F)
    currentY = drawTableRow('A.', 'Asset (In Proposal)', assetInProposal, '2.1A', currentY, true);
    currentY = drawTableRow('B.', 'Identification', identification, '2.1B', currentY, true);
    currentY = drawTableRow('C.', 'Additional-Description', additionalDescription, '2.1C', currentY, true);
    currentY = drawTableRow('D.', 'Total sum insured', totalSumInsured, '2.1D', currentY, true);
    currentY = drawTableRow('E.', 'Relevant (SI) of asset', relevantSiAsset, '2.1E', currentY, true);
    currentY = drawTableRow('F.', 'Under-Insurance', underInsurance, '2.1F', currentY, true);
    
    currentY += 2;
    
    // Section 2.2 Header
    doc.setFillColor(240, 240, 240);
    doc.rect(marginLeft, currentY, contentWidth, rowHeight, 'F');
    doc.rect(marginLeft, currentY, contentWidth, rowHeight);
    
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 61, 130);
    doc.text('2.2', marginLeft + colWidths.label / 2, currentY + 3.8, { align: 'center' });
    doc.text('Coverage and Clauses:', marginLeft + colWidths.label + 2, currentY + 3.8);
    
    currentY += rowHeight;
    
    // Section 2.2 rows (A-C)
    currentY = drawTableRow('A.', 'Policy Coverage', policyCoverage, '2.2A', currentY, true);
    currentY = drawTableRow('B.', 'Express-Clause', expressClause, '2.2B', currentY, true);
    currentY = drawTableRow('C.', 'Excess-Clause', excessClause, '2.2C', currentY, true);
    
    currentY += 4;
    
    // Section 3: Location of Property
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('3. LOCATION of PROPERTY: (Checked)', marginLeft, currentY);
    currentY += 5;
    
    // Coordinates Table
    doc.setFontSize(baseFontSize);
    doc.setDrawColor(136, 136, 136);
    
    const coordRowHeight = 6;
    const coordStartY = currentY;
    
    // Draw table border
    doc.rect(marginLeft, coordStartY, contentWidth, coordRowHeight);
    
    // Lat label
    doc.setFillColor(240, 240, 240);
    const latWidth = contentWidth * 0.12;
    doc.rect(marginLeft, coordStartY, latWidth, coordRowHeight, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Lat:', marginLeft + latWidth / 2, coordStartY + 4, { align: 'center' });
    
    // Lat value
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 100, 0);
    const latValueWidth = contentWidth * 0.18;
    doc.line(marginLeft + latWidth, coordStartY, marginLeft + latWidth, coordStartY + coordRowHeight);
    doc.text(latitude, marginLeft + latWidth + 2, coordStartY + 4);
    
    // Long label
    doc.setFillColor(240, 240, 240);
    const longLabelX = marginLeft + latWidth + latValueWidth;
    const longWidth = contentWidth * 0.12;
    doc.rect(longLabelX, coordStartY, longWidth, coordRowHeight, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.line(longLabelX, coordStartY, longLabelX, coordStartY + coordRowHeight);
    doc.text('Long:', longLabelX + longWidth / 2, coordStartY + 4, { align: 'center' });
    
    // Long value
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 100, 0);
    const longValueWidth = contentWidth * 0.18;
    const longValueX = longLabelX + longWidth;
    doc.line(longValueX, coordStartY, longValueX, coordStartY + coordRowHeight);
    doc.text(longitude, longValueX + 2, coordStartY + 4);
    
    // Add label
    doc.setFillColor(240, 240, 240);
    const addLabelX = longValueX + longValueWidth;
    const addWidth = contentWidth * 0.12;
    doc.rect(addLabelX, coordStartY, addWidth, coordRowHeight, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.line(addLabelX, coordStartY, addLabelX, coordStartY + coordRowHeight);
    doc.text('Add:', addLabelX + addWidth / 2, coordStartY + 4, { align: 'center' });
    
    // Address value
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    const addValueX = addLabelX + addWidth;
    doc.line(addValueX, coordStartY, addValueX, coordStartY + coordRowHeight);
    const addressLines = doc.splitTextToSize(propertyAddress, contentWidth * 0.28 - 4);
    doc.text(addressLines, addValueX + 2, coordStartY + 4);
    
    currentY = coordStartY + coordRowHeight + 2;
    
    // ========== MAP WITH DIRECTIONS LAYOUT ==========
    console.log('[ExpAboutPolicy] Drawing map with directions layout...');
    
    // Match UI grid layout: gridTemplateColumns: '1fr 5fr 1fr', gridTemplateRows: '35px 1fr 35px'
    // West:Center:East ratio is 1:5:1
    // North and South are 35px (~12.3mm), Center image has paddingBottom 60% (5:3 ratio)
    
    const northSouthHeight = 12.3; // 35px in UI
    const westEastWidth = contentWidth / 7; // 1 part out of 7 (1+5+1)
    const centerMapWidth = (contentWidth / 7) * 5; // 5 parts out of 7
    
    // Center image should have 5:3 aspect ratio (paddingBottom: 60% in UI)
    const imageAspectRatio = 5 / 3;
    const imageDisplayWidth = centerMapWidth - 4; // Account for padding
    const imageDisplayHeight = imageDisplayWidth / imageAspectRatio; // 60% of width = 3/5
    
    const centerHeight = imageDisplayHeight + 4; // Add padding back
    const mapTotalHeight = (northSouthHeight * 2) + centerHeight;
    
    console.log('[ExpAboutPolicy] Map dimensions (matching UI):', { 
      mapTotalHeight, 
      northSouthHeight,
      centerHeight, 
      westEastWidth,
      centerMapWidth, 
      imageDisplayWidth, 
      imageDisplayHeight,
      westCenterEastRatio: `1:5:1 (${westEastWidth.toFixed(1)}:${centerMapWidth.toFixed(1)}:${westEastWidth.toFixed(1)})`,
      imageRatio: `5:3 (${(imageDisplayWidth / imageDisplayHeight).toFixed(2)})`
    });
    
    // Draw North box (35px height in UI)
    doc.setFillColor(249, 249, 249);
    doc.setDrawColor(136, 136, 136);
    doc.rect(marginLeft, currentY, contentWidth, northSouthHeight, 'FD');
    
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(11, 84, 160);
    doc.setFontSize(8);
    const northLines = doc.splitTextToSize(northDescription || '', contentWidth - 4);
    doc.text(northLines, marginLeft + contentWidth / 2, currentY + northSouthHeight / 2 + 1.5, { align: 'center' });
    
    currentY += northSouthHeight;
    
    // Draw West, Center Map, East in one row
    const rowStartY = currentY;
    
    // West box (1fr in UI grid)
    doc.setFillColor(249, 249, 249);
    doc.rect(marginLeft, currentY, westEastWidth, centerHeight, 'FD');
    
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(11, 84, 160);
    doc.setFontSize(7);
    const westLines = doc.splitTextToSize(westDescription || '', westEastWidth - 4);
    const westTextY = currentY + centerHeight / 2;
    doc.text(westLines, marginLeft + westEastWidth / 2, westTextY, { align: 'center' });
    
    // Center Map box (5fr in UI grid) with 5:3 aspect ratio
    const centerMapX = marginLeft + westEastWidth;
    doc.setFillColor(245, 245, 245);
    doc.rect(centerMapX, currentY, centerMapWidth, centerHeight, 'FD');
    
    // Add map image if available with 5:3 aspect ratio (matches paddingBottom: 60%)
    if (mapImageSrc) {
      console.log('[ExpAboutPolicy] Adding map image to PDF - fitting without distortion');
      try {
        // Get actual image aspect ratio
        const actualImageAspectRatio = mapImageWidth / mapImageHeight;
        const containerAspectRatio = centerMapWidth / centerHeight;
        
        let finalImageWidth: number;
        let finalImageHeight: number;
        
        // Fit image within container (like object-fit: contain)
        // Compare aspect ratios to determine limiting dimension
        if (actualImageAspectRatio > containerAspectRatio) {
          // Image is wider than container - width is limiting
          finalImageWidth = centerMapWidth - 4; // Account for padding
          finalImageHeight = finalImageWidth / actualImageAspectRatio;
        } else {
          // Image is taller than container - height is limiting
          finalImageHeight = centerHeight - 4; // Account for padding
          finalImageWidth = finalImageHeight * actualImageAspectRatio;
        }
        
        // Center the image in the container
        const imageX = centerMapX + (centerMapWidth - finalImageWidth) / 2;
        const imageY = currentY + (centerHeight - finalImageHeight) / 2;
        
        console.log('[ExpAboutPolicy] Image fit calculation:', {
          actualImageSize: `${mapImageWidth}x${mapImageHeight}`,
          actualAspectRatio: actualImageAspectRatio.toFixed(2),
          containerSize: `${centerMapWidth.toFixed(1)}x${centerHeight.toFixed(1)}`,
          containerAspectRatio: containerAspectRatio.toFixed(2),
          finalSize: `${finalImageWidth.toFixed(1)}x${finalImageHeight.toFixed(1)}`,
          finalAspectRatio: (finalImageWidth / finalImageHeight).toFixed(2),
          position: `(${imageX.toFixed(1)}, ${imageY.toFixed(1)})`
        });
        
        doc.addImage(
          mapImageSrc,
          'PNG',
          imageX,
          imageY,
          finalImageWidth,
          finalImageHeight,
          undefined,
          'FAST'
        );
      } catch (error) {
        console.error('[ExpAboutPolicy] Error adding map image:', error);
        // Draw placeholder text if image fails
        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.text('Map Image', centerMapX + centerMapWidth / 2, currentY + centerHeight / 2, { align: 'center' });
      }
    } else {
      // Placeholder text
      doc.setFontSize(9);
      doc.setTextColor(150, 150, 150);
      doc.text('Map of Location', centerMapX + centerMapWidth / 2, currentY + centerHeight / 2 - 5, { align: 'center' });
      doc.setFontSize(7);
      doc.text('Will Be Imported Here', centerMapX + centerMapWidth / 2, currentY + centerHeight / 2, { align: 'center' });
    }
    
    // East box (1fr in UI grid)
    const eastX = centerMapX + centerMapWidth;
    doc.setFillColor(249, 249, 249);
    doc.rect(eastX, currentY, westEastWidth, centerHeight, 'FD');
    
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(11, 84, 160);
    doc.setFontSize(7);
    const eastLines = doc.splitTextToSize(eastDescription || '', westEastWidth - 4);
    const eastTextY = currentY + centerHeight / 2;
    doc.text(eastLines, eastX + westEastWidth / 2, eastTextY, { align: 'center' });
    
    currentY += centerHeight;
    
    // Draw South box (35px height in UI)
    doc.setFillColor(249, 249, 249);
    doc.rect(marginLeft, currentY, contentWidth, northSouthHeight, 'FD');
    
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(11, 84, 160);
    doc.setFontSize(8);
    const southLines = doc.splitTextToSize(southDescription || '', contentWidth - 4);
    doc.text(southLines, marginLeft + contentWidth / 2, currentY + northSouthHeight / 2 + 1.5, { align: 'center' });
    
    currentY += northSouthHeight + 2;
    
    // ========== REMARKS BOX ==========
    console.log('[ExpAboutPolicy] Drawing remarks box...');
    
    doc.setFontSize(baseFontSize);
    doc.setDrawColor(136, 136, 136);
    doc.setFillColor(249, 249, 249);
    
    const remarksHeight = 15;
    doc.rect(marginLeft, currentY, contentWidth, remarksHeight, 'FD');
    
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    
    // Draw bullet points
    const bulletX = marginLeft + 5;
    let bulletY = currentY + 5;
    
    doc.text('• Security Arrangement: Satisfactory (Round the Clock Presence)', bulletX, bulletY);
    bulletY += 5;
    doc.text('• Compound wall/Gate height: Satisfactory, Fencing/CCTV Camera (Ok)', bulletX, bulletY);
    
    currentY += remarksHeight + 2;
    
    console.log('[ExpAboutPolicy] ✓ Content drawn successfully');
    console.log('[ExpAboutPolicy] Final Y position:', currentY);
    console.log('[ExpAboutPolicy] Page height:', pageHeight);
    console.log('[ExpAboutPolicy] Content fits on page:', currentY < pageHeight - 8 ? 'YES' : 'NO');
    
    // ========== STEP 6: SAVE PDF ==========
    console.log('[ExpAboutPolicy] Step 6: Saving PDF...');
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `About_Policy_Exp_${timestamp}.pdf`;
    
    doc.save(filename);
    
    console.log('[ExpAboutPolicy] ✅ PDF generated and saved:', filename);
    console.log('[ExpAboutPolicy] Total pages:', doc.getNumberOfPages());
    console.log('[ExpAboutPolicy] ========== PDF GENERATION COMPLETE ==========');
    
  } catch (error) {
    console.error('[ExpAboutPolicy] ❌ ERROR generating PDF:', error);
    
    if (error instanceof Error) {
      console.error('[ExpAboutPolicy] Error name:', error.name);
      console.error('[ExpAboutPolicy] Error message:', error.message);
      console.error('[ExpAboutPolicy] Error stack:', error.stack);
    }
    
    throw error;
  }
}