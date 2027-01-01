import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';
import { generateHtmlWithInlineStyles } from './htmlDownloader';

/**
 * Options for PDF generation
 */
export interface PdfGenerationOptions {
  /** Element selector (e.g., '[data-tab="conclusion"]') or HTMLElement */
  element: string | HTMLElement;
  /** Canvas scale for quality (1-3, default: 2) */
  scale?: number;
  /** JPEG quality (0-1, default: 0.95) */
  quality?: number;
  /** PDF margins in mm (default: 8mm all sides) */
  margins?: {
    top?: number;
    right?: number;
    bottom?: number;
    left?: number;
  };
  /** PDF orientation ('p' for portrait, 'l' for landscape, default: 'p') */
  orientation?: 'p' | 'l';
  /** PDF format (default: 'a4') */
  format?: string;
  /** Enable detailed console logging (default: true) */
  enableLogging?: boolean;
  /** Custom prefix for console logs (default: '[PDF Generator]') */
  logPrefix?: string;

  //aayush
  fitToWidth?: boolean;   // default false
  /** Selector for elements that represent individual pages to avoid slicing (e.g. '.sheet-page') */
  pageBreakSelector?: string;
}

/**
 * Result of PDF generation
 */
export interface PdfGenerationResult {
  /** Base64 data URI string of the PDF */
  base64: string;
  /** File size in bytes */
  fileSizeBytes: number;
  /** File size in KB */
  fileSizeKB: string;
  /** File size in MB */
  fileSizeMB: string;
  /** Number of pages in the PDF */
  pageCount: number;
}

/**
 * Generates a PDF from an HTML element and returns it as a base64 string
 * 
 * @param options - PDF generation options
 * @returns Promise<PdfGenerationResult> - PDF data and metadata
 * 
 * @example
 * ```typescript
 * const result = await generatePdfFromElement({
 *   element: '[data-tab="conclusion"]',
 *   scale: 2,
 *   quality: 0.95,
 *   margins: { top: 8, right: 8, bottom: 8, left: 8 }
 * });
 * console.log('PDF Base64:', result.base64);
 * console.log('File Size:', result.fileSizeKB, 'KB');
 * ```
 */
export async function generatePdfFromElement(
  options: PdfGenerationOptions
): Promise<PdfGenerationResult> {
  console.log('[PDF Generator] === PDF GENERATION START ===');

  const {
    element: elementOption,
    scale: requestedScale = 2,
    quality: requestedQuality = 0.95,
    margins = { top: 8, right: 8, bottom: 8, left: 8 },
    orientation = 'p',
    format = 'a4',
    enableLogging = true,
    logPrefix = '[PDF Generator]',
    fitToWidth = false,
    pageBreakSelector
  } = options;

  const fastMode =
    typeof window !== 'undefined' &&
    Boolean((window as any).__SM_REPORT_FAST_MODE__);
  const scale = fastMode ? Math.min(requestedScale, 0.88) : requestedScale;
  const quality = fastMode ? Math.min(requestedQuality, 0.76) : requestedQuality;

  const log = (...args: any[]) => {
    if (enableLogging) {
      console.log(logPrefix, ...args);
    }
  };

  // Step 1: Get the HTML element
  log('Step 1: Resolving element');

  let element: HTMLElement | null = null;

  if (typeof elementOption === 'string') {
    log(`Looking for element with selector: "${elementOption}"`);
    element = document.querySelector(elementOption) as HTMLElement;

    if (!element) {
      console.error(logPrefix, `ERROR: Element with selector "${elementOption}" not found!`);
      throw new Error(`Element with selector "${elementOption}" not found`);
    }
  } else {
    element = elementOption;

    if (!element) {
      console.error(logPrefix, 'ERROR: Provided element is null or undefined!');
      throw new Error('Provided element is null or undefined');
    }
  }

  log('✓ Element found:', element);
  log('Element dimensions:', {
    width: element.offsetWidth,
    height: element.offsetHeight,
    scrollWidth: element.scrollWidth,
    scrollHeight: element.scrollHeight
  });

  // HTML-only collection mode: serialize the exact tab DOM with inline styles
  // so all tabs can be converted to PDF in one fast server-side Chromium batch.
  const htmlOnlyMode =
    typeof window !== 'undefined' &&
    Boolean((window as any).__SM_REPORT_HTML_ONLY_MODE__);
  if (htmlOnlyMode) {
    const landscape = orientation === 'l';
    const html = await generateHtmlWithInlineStyles(
      element,
      logPrefix || 'Survey Report',
      {
        pageWidth: landscape ? '297mm' : '210mm',
        pageHeight: landscape ? '210mm' : '297mm',
        landscape,
        overflow: 'hidden',
      },
    );
    return {
      base64: `__SM_HTML__${html}`,
      fileSizeBytes: html.length,
      fileSizeKB: `${(html.length / 1024).toFixed(2)} KB`,
      fileSizeMB: `${(html.length / 1024 / 1024).toFixed(2)} MB`,
      pageCount: 1,
    };
  }

  // Page-by-page rendering if pageBreakSelector is specified
  const childElements = pageBreakSelector
    ? (Array.from(element.querySelectorAll(pageBreakSelector)) as HTMLElement[])
    : [];

  if (childElements.length > 0) {
    log(`Found ${childElements.length} child page elements using selector: "${pageBreakSelector}"`);
    log('Starting page-by-page PDF generation');

    const pdf = new jsPDF(orientation, 'mm', format);
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const marginTop = margins.top ?? 8;
    const marginRight = margins.right ?? 8;
    const marginBottom = margins.bottom ?? 8;
    const marginLeft = margins.left ?? 8;

    const availableWidth = pageWidth - marginLeft - marginRight;
    const availableHeight = pageHeight - marginTop - marginBottom;

    let pageCount = 0;

    for (let i = 0; i < childElements.length; i++) {
      const child = childElements[i];
      log(`Capturing child page ${i + 1}/${childElements.length}`);

      const childCanvas = await html2canvas(child, {
        scale,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        imageTimeout: fastMode ? 800 : 15000,
        width: child.offsetWidth,
        height: child.offsetHeight,
        onclone: (clonedDoc) => {
          const elementsToHide = clonedDoc.querySelectorAll('.print\\:hidden, .no-print');
          elementsToHide.forEach((el: any) => {
            el.style.setProperty('display', 'none', 'important');
          });
        }
      });

      const childImgData = childCanvas.toDataURL('image/jpeg', quality);
      const imgProps = pdf.getImageProperties(childImgData);
      const aspectRatio = imgProps.width / imgProps.height;

      let pdfWidth = availableWidth;
      let pdfHeight = pdfWidth / aspectRatio;

      if (!fitToWidth && pdfHeight > availableHeight) {
        pdfHeight = availableHeight;
        pdfWidth = pdfHeight * aspectRatio;
      }

      if (pageCount > 0) {
        pdf.addPage();
      }

      // Add child page canvas to PDF
      pdf.addImage(
        childImgData,
        'JPEG',
        marginLeft,
        marginTop,
        pdfWidth,
        pdfHeight
      );

      pageCount++;
    }

    log('Converting PDF to base64 data URI string');
    const pdfBase64 = pdf.output('datauristring');
    const base64Length = pdfBase64.split(',')[1]?.length || 0;
    const fileSizeBytes = (base64Length * 3) / 4;
    const fileSizeKB = (fileSizeBytes / 1024).toFixed(2);
    const fileSizeMB = (fileSizeBytes / (1024 * 1024)).toFixed(2);

    log('Estimated PDF file size:', {
      bytes: fileSizeBytes,
      kilobytes: fileSizeKB + ' KB',
      megabytes: fileSizeMB + ' MB'
    });

    return {
      base64: pdfBase64,
      fileSizeBytes,
      fileSizeKB,
      fileSizeMB,
      pageCount
    };
  }

  // Step 2: Capture element as canvas
  log('Step 2: Capturing element as canvas using html2canvas-pro');
  log('html2canvas options:', {
    scale,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    logging: false
  });

    const canvas = await html2canvas(element, {
      scale,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      imageTimeout: fastMode ? 800 : 15000,
      onclone: (clonedDoc) => {
      const elementsToHide = clonedDoc.querySelectorAll('.print\\:hidden, .no-print');
      elementsToHide.forEach((el: any) => {
        el.style.setProperty('display', 'none', 'important');
      });
    }
  });

  log('✓ Canvas created successfully');
  log('Canvas dimensions:', {
    width: canvas.width,
    height: canvas.height
  });

  // Step 3: Convert canvas to JPEG data URL
  log('Step 3: Converting canvas to JPEG data URL (compressed)');
  const imgData = canvas.toDataURL('image/jpeg', quality);
  const imgDataPreview = imgData.substring(0, 100) + '...';
  log('✓ Image data URL created (JPEG format)');
  log('Image data preview:', imgDataPreview);
  log('Image data length:', imgData.length, 'characters');

  // Step 4: Create jsPDF document
  log('Step 4: Creating jsPDF document');
  const pdf = new jsPDF(orientation, 'mm', format);
  log('✓ PDF document created');

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  log('PDF page size:', {
    width: pageWidth + 'mm',
    height: pageHeight + 'mm',
    orientation: orientation === 'p' ? 'Portrait' : 'Landscape',
    format: format.toUpperCase()
  });

  // Step 5: Get image properties
  log('Step 5: Getting image properties from PDF');
  const imgProps = pdf.getImageProperties(imgData);
  log('✓ Image properties retrieved');
  log('Image properties:', {
    width: imgProps.width,
    height: imgProps.height
  });

  // Step 6: Calculate dimensions with margins
  log('Step 6: Calculating dimensions with margins to fit page');

  const marginTop = margins.top ?? 8;
  const marginRight = margins.right ?? 8;
  const marginBottom = margins.bottom ?? 8;
  const marginLeft = margins.left ?? 8;

  const availableWidth = pageWidth - marginLeft - marginRight;
  const availableHeight = pageHeight - marginTop - marginBottom;

  log('Margins applied:', {
    top: marginTop + 'mm',
    right: marginRight + 'mm',
    bottom: marginBottom + 'mm',
    left: marginLeft + 'mm'
  });

  log('Available space:', {
    width: availableWidth + 'mm',
    height: availableHeight + 'mm'
  });

  const aspectRatio = imgProps.width / imgProps.height;
  log('Image aspect ratio:', aspectRatio.toFixed(3));

  let pdfWidth = availableWidth;
  let pdfHeight = pdfWidth / aspectRatio;

  if (!fitToWidth && pdfHeight > availableHeight) {
    log('⚠ Content height exceeds page, scaling to fit height');
    pdfHeight = availableHeight;
    pdfWidth = pdfHeight * aspectRatio;
  }

  log('✓ Final dimensions calculated');
  log('PDF image dimensions:', {
    width: pdfWidth.toFixed(2) + 'mm',
    height: pdfHeight.toFixed(2) + 'mm',
    fitsOnPage: pdfHeight <= availableHeight ? 'Yes' : 'No (will span multiple pages)'
  });

  // Step 7: Add image to PDF
  log('Step 7: Adding image to PDF document with margins');

  let pageCount = 1;

  const toleranceMm = 4.0; // 4mm tolerance for small overflows
  
  if (pdfHeight <= availableHeight + toleranceMm) {
    // Single page (or slightly overflowing within tolerance)
    log('Adding single-page content (within tolerance)');
    const displayHeight = Math.min(pdfHeight, availableHeight);
    pdf.addImage(imgData, 'JPEG', marginLeft, marginTop, pdfWidth, displayHeight);
  } else {
    // Multi-page handling
    log('Content requires multiple pages - slicing canvas');

    // Calculate how many pixels on the canvas correspond to 1mm in the PDF width
    const pxPerMm = canvas.width / pdfWidth;
    
    // Convert available height on the PDF page (in mm) to pixels on the canvas
    const availableHeightPx = Math.floor(availableHeight * pxPerMm);
    const pixelTolerance = Math.ceil(4.0 * pxPerMm); // 4mm tolerance in pixels to prevent small trailing blank page/slice

    let remainingHeightPx = canvas.height;
    let sourceYPx = 0;
    let currentPage = 1;

    while (remainingHeightPx > pixelTolerance) {
      log(`Adding page ${currentPage}`);

      if (currentPage > 1) {
        pdf.addPage();
      }

      const heightForThisPagePx = Math.min(availableHeightPx, remainingHeightPx);
      const heightForThisPageMm = heightForThisPagePx / pxPerMm;

      // Create a temporary canvas for this slice
      const sliceCanvas = document.createElement('canvas');
      sliceCanvas.width = canvas.width;
      sliceCanvas.height = heightForThisPagePx;
      const sliceCtx = sliceCanvas.getContext('2d');
      if (sliceCtx) {
        // Draw the sliced part
        sliceCtx.drawImage(
          canvas,
          0,
          sourceYPx,
          canvas.width,
          heightForThisPagePx,
          0,
          0,
          canvas.width,
          heightForThisPagePx
        );

        const sliceImgData = sliceCanvas.toDataURL('image/jpeg', quality);

        pdf.addImage(
          sliceImgData,
          'JPEG',
          marginLeft,
          marginTop,
          pdfWidth,
          heightForThisPageMm
        );
      }

      sourceYPx += heightForThisPagePx;
      remainingHeightPx -= heightForThisPagePx;
      currentPage++;
    }

    pageCount = currentPage - 1;
    log(`✓ Added ${pageCount} pages`);
  }

  log('✓ Image added to PDF');

  // Step 8: Convert PDF to base64
  log('Step 8: Converting PDF to base64 data URI string');
  const pdfBase64 = pdf.output('datauristring');
  const pdfBase64Preview = pdfBase64.substring(0, 100) + '...';
  log('✓ PDF converted to base64 string');
  log('Base64 preview:', pdfBase64Preview);
  log('Base64 length:', pdfBase64.length, 'characters');

  // Calculate file size
  const base64Length = pdfBase64.split(',')[1]?.length || 0;
  const fileSizeBytes = (base64Length * 3) / 4;
  const fileSizeKB = (fileSizeBytes / 1024).toFixed(2);
  const fileSizeMB = (fileSizeBytes / (1024 * 1024)).toFixed(2);

  log('Estimated PDF file size:', {
    bytes: fileSizeBytes,
    kilobytes: fileSizeKB + ' KB',
    megabytes: fileSizeMB + ' MB'
  });

  // Summary
  log('');
  log('╔═══════════════════════════════════════════════════════════════════════╗');
  log('║                  PDF GENERATION SUCCESSFUL                           ║');
  log('╚═══════════════════════════════════════════════════════════════════════╝');
  log('');
  log('📄 PDF BASE64 STRING READY');
  log(`   Size: ${fileSizeKB} KB (${fileSizeMB} MB)`);
  log(`   Pages: ${pageCount}`);
  log(`   Format: data:application/pdf;base64,...`);
  log(`   Length: ${pdfBase64.length} characters`);
  log('');
  log('╔═══════════════════════════════════════════════════════════════════════╗');
  log('║                 END OF PDF GENERATION PROCESS                        ║');
  log('╚═══════════════════════════════════════════════════════════════════════╝');
  log('');

  return {
    base64: pdfBase64,
    fileSizeBytes,
    fileSizeKB,
    fileSizeMB,
    pageCount
  };
}

/**
 * Downloads a PDF from a base64 string to the user's device
 * 
 * @param base64 - Base64 data URI string of the PDF
 * @param filename - Filename for the downloaded PDF (default: 'document-[timestamp].pdf')
 * @param enableLogging - Enable console logging (default: true)
 * 
 * @example
 * ```typescript
 * downloadPdfFromBase64(
 *   result.base64,
 *   'conclusion-report.pdf'
 * );
 * ```
 */
export function downloadPdfFromBase64(
  base64: string,
  filename?: string,
  enableLogging = true
): void {
  if (typeof window !== 'undefined' && (window as any).__CATTLE_AUTO_REPORT_GENERATION__) {
    return;
  }
  const logPrefix = '[PDF Downloader]';

  const log = (...args: any[]) => {
    if (enableLogging) {
      console.log(logPrefix, ...args);
    }
  };

  log('=== PDF DOWNLOAD START ===');

  // Generate filename with timestamp if not provided
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const finalFilename = filename || `document-${timestamp}.pdf`;

  log('Creating download link with filename:', finalFilename);

  const link = document.createElement('a');
  link.href = base64;
  link.download = finalFilename;
  link.style.display = 'none';

  log('Appending link to document body');
  document.body.appendChild(link);

  log('Triggering download...');
  link.click();

  log('Removing link from document body');
  document.body.removeChild(link);

  log('✓ PDF download initiated successfully!');
  log('Check your Downloads folder for:', finalFilename);
  log('');
  log('╔═══════════════════════════════════════════════════════════════════════╗');
  log('║              PDF SAVED TO DEVICE - READY FOR VERIFICATION            ║');
  log('╚═══════════════════════════════════════════════════════════════════════╝');
  log('');
}

/**
 * Generates a PDF from an HTML element and downloads it to the device
 * This is a convenience function that combines generatePdfFromElement and downloadPdfFromBase64
 * 
 * @param options - PDF generation options
 * @param filename - Filename for the downloaded PDF (optional)
 * @returns Promise<PdfGenerationResult> - PDF data and metadata
 * 
 * @example
 * ```typescript
 * const result = await generateAndDownloadPdf({
 *   element: '[data-tab="conclusion"]',
 *   scale: 2,
 *   quality: 0.95
 * }, 'conclusion-report.pdf');
 * ```
 */
export async function generateAndDownloadPdf(
  options: PdfGenerationOptions,
  filename?: string
): Promise<PdfGenerationResult> {
  console.log('[PDF Generator] === GENERATE AND DOWNLOAD PDF ===');

  const result = await generatePdfFromElement(options);

  downloadPdfFromBase64(result.base64, filename, options.enableLogging);

  return result;
}

/**
 * Creates a backend-ready payload with PDF base64 and metadata
 * 
 * @param base64 - Base64 data URI string of the PDF
 * @param metadata - Additional metadata for the backend payload
 * @returns Backend payload object ready to be sent via POST request
 * 
 * @example
 * ```typescript
 * const payload = createPdfBackendPayload(result.base64, {
 *   reportId: 'preliminary-stage-001',
 *   reportType: 'preliminary-stage',
 *   section: 'conclusion'
 * });
 * 
 * // Send to backend
 * await fetch('/api/reports/pdf', {
 *   method: 'POST',
 *   headers: { 'Content-Type': 'application/json' },
 *   body: JSON.stringify(payload)
 * });
 * ```
 */
export function createPdfBackendPayload(
  base64: string,
  metadata: {
    reportId: string;
    reportType: string;
    section: string;
    [key: string]: any;
  }
): any {
  console.log('[PDF Backend Payload] Creating payload for backend API');

  const timestamp = new Date().toISOString();
  const filename = `${metadata.section}-${timestamp}.pdf`;

  const base64Length = base64.split(',')[1]?.length || 0;
  const fileSizeBytes = (base64Length * 3) / 4;

  const payload = {
    reportId: metadata.reportId,
    reportType: metadata.reportType,
    section: metadata.section,
    pdfData: base64,
    filename: filename,
    metadata: {
      generatedAt: timestamp,
      fileSize: fileSizeBytes,
      version: '1.0',
      ...metadata
    }
  };

  console.log('');
  console.log('╔═══════════════════════════════════════════════════════════════════════╗');
  console.log('║              BACKEND API PAYLOAD (Ready to POST)                    ║');
  console.log('╚═══════════════════════════════════════════════════════════════════════╝');
  console.log('');
  console.log('Payload Structure:');
  console.log(JSON.stringify({
    ...payload,
    pdfData: `<base64-string-${base64.length}-chars>`
  }, null, 2));
  console.log('');
  console.log('📤 This payload can now be sent via POST request to your backend');
  console.log(`   Example: POST /api/reports/${metadata.section}/pdf`);
  console.log('');

  return payload;
}
