import { jsPDF } from 'jspdf';
import { AboutPolicyFieldData } from '../../MISC_DUMMY_DATA/AboutPolicyPageDummyData';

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
  // Draw box border
  doc.setDrawColor(136, 136, 136);
  doc.setLineWidth(0.2);
  doc.rect(x, y, size, size);
  
  // Draw symbol based on state
  doc.setFontSize(9);
  if (state === 'tick') {
    doc.setTextColor(0, 100, 0); // Green
    doc.setFont('helvetica', 'bold');
    doc.text('✓', x + size / 2, y + size * 0.75, { align: 'center' });
  } else if (state === 'cross') {
    doc.setTextColor(220, 0, 0); // Red
    doc.setFont('helvetica', 'bold');
    doc.text('✗', x + size / 2, y + size * 0.75, { align: 'center' });
  }
  doc.setTextColor(0, 0, 0); // Reset color
}

function cleanText(text: string | undefined | null): string {
  if (!text) return '';
  return text.replace(/₹/g, 'Rs.').replace(/\u20B9/g, 'Rs.');
}

function formatHeaderStatus(val: string | undefined | null): string {
  if (!val) return '';
  const lower = val.toLowerCase().trim();
  if (lower === 'yes') return 'Yes';
  if (lower === 'no') return 'No';
  if (lower === 'tocheck') return 'To Check';
  return val;
}

/**
 * Generate Marine About Policy PDF using pure vector drawing
 */
export async function generateAboutPolicyMarineVectorPdf(
  data: AboutPolicyFieldData,
  checkboxStates: Record<string, CheckboxState>,
  mapImageBase64: string | null
): Promise<string> {
  console.log('[AboutPolicyMarineVectorPdf] ========== STARTING VECTOR PDF GENERATION ==========');
  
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
  
  let currentY = marginTop;
  
  const baseFontSize = 8.5;
  
  // HEADER SECTION (Matching style of Policy, Active, Close Proximity, 64 VB in UI)
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(11, 39, 64);
  
  let headerX = marginLeft;
  
  // Policy Label
  doc.text('Policy:', headerX, currentY + 4);
  headerX += doc.getTextWidth('Policy:') + 2;
  
  // Policy Value Box
  doc.setTextColor(11, 84, 160);
  doc.setDrawColor(18, 49, 79);
  doc.setLineWidth(0.4);
  doc.rect(headerX, currentY, 40, 5.5);
  doc.text(cleanText(data['policy-number'] || ''), headerX + 2, currentY + 3.8);
  headerX += 43;
  
  // Active? Label
  doc.setTextColor(11, 39, 64);
  doc.text('Active?', headerX, currentY + 4);
  headerX += doc.getTextWidth('Active?') + 2;
  
  // Active Value Box
  doc.setTextColor(11, 84, 160);
  doc.rect(headerX, currentY, 16, 5.5);
  doc.text(formatHeaderStatus(data['active-status'] || 'yes'), headerX + 2, currentY + 3.8);
  headerX += 19;
  
  // Close Proximity? Label
  doc.setTextColor(11, 39, 64);
  doc.text('Close Proximity?', headerX, currentY + 4);
  headerX += doc.getTextWidth('Close Proximity?') + 2;
  
  // Close Proximity Value Box
  doc.setTextColor(11, 84, 160);
  doc.rect(headerX, currentY, 16, 5.5);
  doc.text(formatHeaderStatus(data['close-proximity'] || 'no'), headerX + 2, currentY + 3.8);
  headerX += 19;
  
  // 64 VB? Label
  doc.setTextColor(11, 39, 64);
  doc.text('64 VB?', headerX, currentY + 4);
  headerX += doc.getTextWidth('64 VB?') + 2;
  
  // 64 VB Value Box
  doc.setTextColor(11, 84, 160);
  doc.rect(headerX, currentY, 16, 5.5);
  doc.text(formatHeaderStatus(data['vb-64'] || 'tocheck'), headerX + 2, currentY + 3.8);
  
  currentY += 8.5;
  
  // SECTION 2 TITLE
  doc.setFontSize(10.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.text('2. INSURANCE POLICY PARTICULARS: (Checked)', marginLeft, currentY);
  currentY += 4.5;
  
  // TABLE SETUP
  doc.setFontSize(baseFontSize);
  doc.setDrawColor(136, 136, 136);
  doc.setLineWidth(0.25);
  
  const colWidths = {
    label: contentWidth * 0.05,   // 5%
    field: contentWidth * 0.25,   // 25%
    value: contentWidth * 0.62,   // 62%
    checkbox: contentWidth * 0.08 // 8%
  };
  
  const rowHeight = 5.2;
  
  /**
   * Draw a standard table row
   */
  const drawTableRow = (
    label: string,
    fieldName: string,
    value: string,
    checkboxId: string,
    rowY: number,
    boldValue = false,
    valueColor?: [number, number, number],
    customSubValue?: string
  ): number => {
    const startX = marginLeft;
    
    // Draw row background for value cell
    doc.setFillColor(249, 249, 249);
    doc.rect(startX + colWidths.label + colWidths.field, rowY, colWidths.value, rowHeight, 'F');
    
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
    doc.setFont('helvetica', 'bold');
    doc.text(fieldName, startX + colWidths.label + 2, rowY + 3.8);
    
    // Value
    doc.setFont('helvetica', boldValue ? 'bold' : 'normal');
    if (valueColor) {
      doc.setTextColor(valueColor[0], valueColor[1], valueColor[2]);
    } else {
      doc.setTextColor(0, 0, 0);
    }
    
    const cleanedValue = cleanText(value);
    const cleanedCustomSubValue = customSubValue ? cleanText(customSubValue) : undefined;
    
    if (cleanedCustomSubValue) {
      // Handle split layouts (like Policy Number & Period from, or Sum Insured and Relevant SI)
      const splitX = startX + colWidths.label + colWidths.field + 2;
      doc.text(cleanedValue, splitX, rowY + 3.8);
      
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 0, 0);
      const subValWidth = doc.getTextWidth(cleanedCustomSubValue);
      doc.text(cleanedCustomSubValue, startX + colWidths.label + colWidths.field + colWidths.value - subValWidth - 2, rowY + 3.8);
    } else {
      const maxValueWidth = colWidths.value - 4;
      const valueLines = doc.splitTextToSize(cleanedValue, maxValueWidth);
      doc.text(valueLines, startX + colWidths.label + colWidths.field + 2, rowY + 3.8);
    }
    
    // Checkbox
    const checkboxSize = 3.6;
    const checkboxX = startX + colWidths.label + colWidths.field + colWidths.value + (colWidths.checkbox - checkboxSize) / 2;
    const checkboxY = rowY + (rowHeight - checkboxSize) / 2;
    drawCheckbox(doc, checkboxX, checkboxY, checkboxSize, checkboxStates[checkboxId] || 'blank');
    
    doc.setTextColor(0, 0, 0); // Reset
    
    return rowY + rowHeight;
  };
  
  // Section 2 Rows (A to E)
  currentY = drawTableRow('A.', 'Type of Policy:', data['marine-policy-type'] || '', 'A', currentY, true);
  currentY = drawTableRow('B.', 'Policy No. & period', data['policy-number'] || '', 'B', currentY, false, undefined, `From: ${data['policy-period-from'] || ''}`);
  currentY = drawTableRow('C.', 'Total sum insured', data['total-sum-insured'] || '', 'C', currentY, true, [128, 0, 0], data['relevant-si'] || 'Relevant [SI] = [CIF] + 10%');
  currentY = drawTableRow('D.', 'Limit per Transit', data['limit-per-transit'] || '', 'D', currentY);
  currentY = drawTableRow('E.', 'Limit per Location', data['limit-per-location'] || '', 'E', currentY);
  
  // Section 2.1 Header Row
  doc.setFillColor(240, 240, 240);
  doc.rect(marginLeft, currentY, contentWidth, rowHeight, 'F');
  doc.rect(marginLeft, currentY, contentWidth, rowHeight);
  
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 61, 130);
  doc.text('2.1', marginLeft + colWidths.label / 2, currentY + 3.8, { align: 'center' });
  doc.text('DECLARATION DETAILS:', marginLeft + colWidths.label + 2, currentY + 3.8);
  doc.setTextColor(0, 0, 0);
  
  currentY += rowHeight;
  
  // Section 2.1 Rows (F to J)
  currentY = drawTableRow('F.', 'Document No. & Date', data['declaration-doc-details'] || '', '2.1A', currentY);
  currentY = drawTableRow('G.', 'Nature of Goods', data['nature-of-goods'] || '', '2.1B', currentY);
  currentY = drawTableRow('H.', 'Value of Goods', data['value-of-goods'] || '', '2.1C', currentY, false, undefined, data['declaration-value-of-goods'] || 'Or (As per Declaration)');
  currentY = drawTableRow('I.', 'Identification Mark', data['identification-mark'] || '', '2.1D', currentY, false, undefined, data['declaration-identification-mark'] || 'Or (As per Declaration)');
  currentY = drawTableRow('J.', 'Other Details', data['marine-other-details'] || '', '2.1E', currentY, false, undefined, data['declaration-other-details'] || 'Or (As per Declaration)');
  
  // Section 2.2 Header Row
  doc.setFillColor(240, 240, 240);
  doc.rect(marginLeft, currentY, contentWidth, rowHeight, 'F');
  doc.rect(marginLeft, currentY, contentWidth, rowHeight);
  
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 61, 130);
  doc.text('2.2', marginLeft + colWidths.label / 2, currentY + 3.8, { align: 'center' });
  doc.text('MAIN COVERAGE & CLAUSES:', marginLeft + colWidths.label + 2, currentY + 3.8);
  doc.setTextColor(0, 0, 0);
  
  currentY += rowHeight;
  
  // Section 2.2 Rows (K to N)
  currentY = drawTableRow('K.', 'Inland transit clauses:', data['inland-transit-clauses'] || '', '2.2A', currentY);
  currentY = drawTableRow('L.', 'International clauses:', data['international-clauses'] || '', '2.2B', currentY);
  currentY = drawTableRow('M.', 'Warranties & Add-On(s)', data['warranties-add-ons'] || '', '2.2C', currentY);
  currentY = drawTableRow('N.', 'Excess:', data['marine-excess-clause'] || '', '2.2D', currentY, true, [128, 0, 0]);
  
  // Check disclaimer row
  doc.setFillColor(249, 249, 249);
  doc.rect(marginLeft, currentY, contentWidth, rowHeight, 'F');
  doc.rect(marginLeft, currentY, contentWidth, rowHeight);
  doc.setFont('helvetica', 'oblique');
  doc.text('# Insurance policy document thoroughly checked by the undersigned.', marginLeft + 2, currentY + 3.8);
  currentY += rowHeight + 3;
  
  // SECTION 3: LOCATION of PROPERTY
  doc.setFontSize(10.5);
  doc.setFont('helvetica', 'bold');
  doc.text('3. LOCATION of PROPERTY: (Checked)', marginLeft, currentY);
  currentY += 4.5;
  
  // Coordinates Table (Lat, Long, Add)
  doc.setFontSize(baseFontSize);
  const coordRowHeight = 6;
  const coordStartY = currentY;
  
  doc.rect(marginLeft, coordStartY, contentWidth, coordRowHeight);
  
  // Lat label
  doc.setFillColor(240, 240, 240);
  const latLabelWidth = contentWidth * 0.12;
  doc.rect(marginLeft, coordStartY, latLabelWidth, coordRowHeight, 'F');
  doc.setFont('helvetica', 'bold');
  doc.text('Lat:', marginLeft + latLabelWidth / 2, coordStartY + 4.2, { align: 'center' });
  
  // Lat value
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 100, 0); // Green
  const latValWidth = contentWidth * 0.18;
  doc.line(marginLeft + latLabelWidth, coordStartY, marginLeft + latLabelWidth, coordStartY + coordRowHeight);
  doc.text(cleanText(data['latitude'] || ''), marginLeft + latLabelWidth + 2, coordStartY + 4.2);
  
  // Long label
  doc.setFillColor(240, 240, 240);
  const longLabelX = marginLeft + latLabelWidth + latValWidth;
  const longLabelWidth = contentWidth * 0.12;
  doc.rect(longLabelX, coordStartY, longLabelWidth, coordRowHeight, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.line(longLabelX, coordStartY, longLabelX, coordStartY + coordRowHeight);
  doc.text('Long:', longLabelX + longLabelWidth / 2, coordStartY + 4.2, { align: 'center' });
  
  // Long value
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 100, 0); // Green
  const longValWidth = contentWidth * 0.18;
  const longValX = longLabelX + longLabelWidth;
  doc.line(longValX, coordStartY, longValX, coordStartY + coordRowHeight);
  doc.text(cleanText(data['longitude'] || ''), longValX + 2, coordStartY + 4.2);
  
  // Add label
  doc.setFillColor(240, 240, 240);
  const addLabelX = longValX + longValWidth;
  const addLabelWidth = contentWidth * 0.12;
  doc.rect(addLabelX, coordStartY, addLabelWidth, coordRowHeight, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.line(addLabelX, coordStartY, addLabelX, coordStartY + coordRowHeight);
  doc.text('Add:', addLabelX + addLabelWidth / 2, coordStartY + 4.2, { align: 'center' });
  
  // Add value
  doc.setFont('helvetica', 'normal');
  const addValX = addLabelX + addLabelWidth;
  doc.line(addValX, coordStartY, addValX, coordStartY + coordRowHeight);
  const addressLines = doc.splitTextToSize(cleanText(data['property-address'] || ''), contentWidth * 0.28 - 4);
  doc.text(addressLines, addValX + 2, coordStartY + 4.2);
  
  currentY += coordRowHeight + 2;
  
  // MAP WITH DIRECTIONS LAYOUT (Aspect ratio matching UI)
  const northSouthHeight = 10;
  const westEastWidth = contentWidth / 7;
  const centerMapWidth = (contentWidth / 7) * 5;
  const centerHeight = 28; // Center Map height
  
  // North Box
  doc.setFillColor(249, 249, 249);
  doc.rect(marginLeft, currentY, contentWidth, northSouthHeight, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(11, 84, 160);
  doc.setFontSize(8);
  const northLines = doc.splitTextToSize(cleanText(data['north-description'] || ''), contentWidth - 4);
  doc.text(northLines, marginLeft + contentWidth / 2, currentY + northSouthHeight / 2 + 1, { align: 'center' });
  
  currentY += northSouthHeight;
  
  // West Box
  doc.setFillColor(249, 249, 249);
  doc.rect(marginLeft, currentY, westEastWidth, centerHeight, 'FD');
  doc.setFontSize(7);
  const westLines = doc.splitTextToSize(cleanText(data['west-description'] || ''), westEastWidth - 2);
  doc.text(westLines, marginLeft + westEastWidth / 2, currentY + centerHeight / 2, { align: 'center' });
  
  // Center Map box
  const centerMapX = marginLeft + westEastWidth;
  doc.setFillColor(245, 245, 245);
  doc.rect(centerMapX, currentY, centerMapWidth, centerHeight, 'FD');
  
  if (mapImageBase64) {
    try {
      doc.addImage(
        mapImageBase64,
        'JPEG',
        centerMapX + 1,
        currentY + 1,
        centerMapWidth - 2,
        centerHeight - 2,
        undefined,
        'FAST'
      );
    } catch (e) {
      console.error('[AboutPolicyMarineVectorPdf] Failed to add map image:', e);
    }
  } else {
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('Map of Location', centerMapX + centerMapWidth / 2, currentY + centerHeight / 2 - 2, { align: 'center' });
    doc.setFontSize(6.5);
    doc.text('Will Be Imported Here', centerMapX + centerMapWidth / 2, currentY + centerHeight / 2 + 2, { align: 'center' });
  }
  
  // East Box
  const eastX = centerMapX + centerMapWidth;
  doc.setFillColor(249, 249, 249);
  doc.rect(eastX, currentY, westEastWidth, centerHeight, 'FD');
  doc.setFontSize(7);
  doc.setTextColor(11, 84, 160);
  const eastLines = doc.splitTextToSize(cleanText(data['east-description'] || ''), westEastWidth - 2);
  doc.text(eastLines, eastX + westEastWidth / 2, currentY + centerHeight / 2, { align: 'center' });
  
  currentY += centerHeight;
  
  // South Box
  doc.setFillColor(249, 249, 249);
  doc.rect(marginLeft, currentY, contentWidth, northSouthHeight, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(11, 84, 160);
  doc.setFontSize(8);
  const southLines = doc.splitTextToSize(cleanText(data['south-description'] || ''), contentWidth - 4);
  doc.text(southLines, marginLeft + contentWidth / 2, currentY + northSouthHeight / 2 + 1, { align: 'center' });
  
  currentY += northSouthHeight + 2;
  
  // REMARKS BOX
  doc.setFontSize(baseFontSize);
  doc.setDrawColor(136, 136, 136);
  doc.setFillColor(249, 249, 249);
  
  const remarksHeight = 11;
  doc.rect(marginLeft, currentY, contentWidth, remarksHeight, 'FD');
  
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  
  // Draw bullet points
  const bulletX = marginLeft + 4;
  let bulletY = currentY + 4.2;
  
  doc.text('• Security Arrangement: Satisfactory (Round the Clock Presence)', bulletX, bulletY);
  bulletY += 4.2;
  doc.text('• Compound wall/Gate height: Satisfactory, Fencing/CCTV Camera (Ok)', bulletX, bulletY);
  
  // Save PDF as base64 data URI string and return just the base64 part
  const base64String = doc.output('datauristring');
  return base64String.substring(base64String.indexOf(',') + 1);
}
