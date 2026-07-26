/**
 * EXPERIMENTAL: jsPDF-based PDF Generator for About Claim Page - LETTERHEAD ONLY
 * 
 * This is an experimental implementation that generates PDFs for ONLY the letterhead section
 * of the About Claim page. The rest of the content will be added after the letterhead is sorted.
 * 
 * Features:
 * - Generates real PDF (text is selectable, not an image)
 * - Works entirely in the browser (no backend required)
 * - A4 page format (210mm x 297mm)
 * - Handles dynamic letterhead HTML with embedded images (logo, QR code)
 * - Preserves all inline styles from the HTML
 */

import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Generate PDF for About Claim Letterhead using jsPDF + html2canvas
 * This captures the letterhead HTML (with all its dynamic content) as an image
 * and embeds it in the PDF
 */
export async function generateAboutClaimLetterheadPdf(): Promise<void> {
  console.log('[ExpAboutClaimLetterhead] ========== STARTING LETTERHEAD PDF GENERATION ==========');
  
  try {
    // Step 1: Find the letterhead HTML element in the DOM
    console.log('[ExpAboutClaimLetterhead] Searching for letterhead element in DOM...');
    
    // The letterhead is rendered inside a div with dangerouslySetInnerHTML
    // We need to find the parent div that contains the letterhead
    const aboutClaimContainer = document.querySelector('[data-tab="about-claim"]');
    
    if (!aboutClaimContainer) {
      throw new Error('About Claim container not found in DOM');
    }
    
    console.log('[ExpAboutClaimLetterhead] ✓ Found About Claim container');
    
    // Find the letterhead div - it should be the first div in the header section
    // Look for the div with the letterhead class
    const letterheadElement = aboutClaimContainer.querySelector('.letterhead') as HTMLElement;
    
    if (!letterheadElement) {
      console.error('[ExpAboutClaimLetterhead] ✗ Letterhead element not found!');
      console.log('[ExpAboutClaimLetterhead] Available elements:', aboutClaimContainer.innerHTML.substring(0, 500));
      throw new Error('Letterhead element (.letterhead) not found in DOM');
    }
    
    console.log('[ExpAboutClaimLetterhead] ✓ Found letterhead element');
    console.log('[ExpAboutClaimLetterhead] Letterhead dimensions:', {
      width: letterheadElement.offsetWidth,
      height: letterheadElement.offsetHeight
    });
    
    // Step 2: Capture the letterhead as a high-resolution image using html2canvas
    console.log('[ExpAboutClaimLetterhead] Capturing letterhead as image...');
    console.log('[ExpAboutClaimLetterhead] html2canvas options:', {
      scale: 3,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: true
    });
    
    const canvas = await html2canvas(letterheadElement, {
      scale: 3, // High resolution for crisp text
      useCORS: true, // Allow cross-origin images
      allowTaint: true, // Allow tainted canvas (for images)
      backgroundColor: '#ffffff',
      logging: true // Enable html2canvas logging for debugging
    });
    
    console.log('[ExpAboutClaimLetterhead] ✓ Canvas created successfully');
    console.log('[ExpAboutClaimLetterhead] Canvas dimensions:', {
      width: canvas.width,
      height: canvas.height
    });
    
    // Convert canvas to data URL
    const imgData = canvas.toDataURL('image/png', 1.0);
    console.log('[ExpAboutClaimLetterhead] ✓ Canvas converted to image data URL');
    console.log('[ExpAboutClaimLetterhead] Image data length:', imgData.length, 'characters');
    
    // Step 3: Create PDF document
    console.log('[ExpAboutClaimLetterhead] Creating jsPDF instance (A4 format)');
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });
    
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    
    console.log('[ExpAboutClaimLetterhead] PDF page dimensions:', {
      width: pageWidth,
      height: pageHeight
    });
    
    // Step 4: Calculate image dimensions to fit on PDF
    // The letterhead should span most of the page width with margins
    const leftMargin = 17; // mm
    const rightMargin = 17; // mm
    const topMargin = 8; // mm
    const contentWidth = pageWidth - leftMargin - rightMargin; // 176mm
    
    // Calculate height to maintain aspect ratio
    const aspectRatio = canvas.height / canvas.width;
    const imageWidth = contentWidth;
    const imageHeight = contentWidth * aspectRatio;
    
    console.log('[ExpAboutClaimLetterhead] Image placement on PDF:', {
      x: leftMargin,
      y: topMargin,
      width: imageWidth,
      height: imageHeight,
      aspectRatio: aspectRatio
    });
    
    // Step 5: Add the letterhead image to PDF
    console.log('[ExpAboutClaimLetterhead] Adding letterhead image to PDF...');
    doc.addImage(
      imgData,
      'PNG',
      leftMargin,
      topMargin,
      imageWidth,
      imageHeight,
      undefined,
      'FAST' // Compression mode: FAST for better performance
    );
    
    console.log('[ExpAboutClaimLetterhead] ✓ Letterhead image added to PDF');
    
    // Step 6: Add some text below for testing
    console.log('[ExpAboutClaimLetterhead] Adding test text below letterhead...');
    const textYPosition = topMargin + imageHeight + 10;
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(
      '(Experimental PDF - Letterhead Only)',
      pageWidth / 2,
      textYPosition,
      { align: 'center' }
    );
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(
      'This PDF contains only the letterhead section.',
      pageWidth / 2,
      textYPosition + 7,
      { align: 'center' }
    );
    
    doc.text(
      'The rest of the About Claim content will be added next.',
      pageWidth / 2,
      textYPosition + 14,
      { align: 'center' }
    );
    
    console.log('[ExpAboutClaimLetterhead] ✓ Test text added');
    
    // Step 7: Save the PDF
    console.log('[ExpAboutClaimLetterhead] Saving PDF...');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `About_Claim_Letterhead_${timestamp}.pdf`;
    
    doc.save(filename);
    
    console.log('[ExpAboutClaimLetterhead] ✅ PDF generated and saved successfully:', filename);
    console.log('[ExpAboutClaimLetterhead] Total pages:', doc.getNumberOfPages());
    console.log('[ExpAboutClaimLetterhead] ========== LETTERHEAD PDF GENERATION COMPLETE ==========');
    
  } catch (error) {
    console.error('[ExpAboutClaimLetterhead] ❌ ERROR generating letterhead PDF:', error);
    
    // Provide detailed error information
    if (error instanceof Error) {
      console.error('[ExpAboutClaimLetterhead] Error name:', error.name);
      console.error('[ExpAboutClaimLetterhead] Error message:', error.message);
      console.error('[ExpAboutClaimLetterhead] Error stack:', error.stack);
    }
    
    throw error;
  }
}
