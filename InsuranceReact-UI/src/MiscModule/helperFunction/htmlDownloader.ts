/**
 * HTML Downloader Utility
 * 
 * Extracts HTML content, converts Tailwind classes to inline styles,
 * and downloads as a standalone HTML file that can be opened in a browser.
 * 
 * This is used to prepare HTML for backend PDF generation.
 */

/**
 * Downloads HTML content as a standalone file with inline styles
 * 
 * @param element - The HTML element to extract (can be selector string or HTMLElement)
 * @param filename - Name of the downloaded file (default: 'document.html')
 * @param pageTitle - Title for the HTML document (default: 'Document')
 * 
 * @example
 * ```typescript
 * downloadHtmlWithInlineStyles(
 *   document.querySelector('[data-tab="conclusion"]'),
 *   'conclusion.html',
 *   'Survey Conclusion Report'
 * );
 * ```
 */

import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

export async function downloadHtmlWithInlineStyles(
  element: HTMLElement | string,
  filename: string = 'document.html',
  pageTitle: string = 'Document'
): Promise<void> {
  if (typeof window !== 'undefined' && (window as any).__CATTLE_AUTO_REPORT_GENERATION__) {
    return;
  }
  console.log('[HTML Downloader] === STARTING HTML DOWNLOAD ===');
  console.log('[HTML Downloader] Filename:', filename);
  console.log('[HTML Downloader] Page Title:', pageTitle);

  // Step 1: Get the HTML element
  let targetElement: HTMLElement | null = null;

  if (typeof element === 'string') {
    console.log('[HTML Downloader] Looking for element with selector:', element);
    targetElement = document.querySelector(element) as HTMLElement;
  } else {
    targetElement = element;
  }

  if (!targetElement) {
    console.error('[HTML Downloader] ERROR: Element not found!');
    throw new Error('Target element not found');
  }

  console.log('[HTML Downloader] ✓ Element found');

  // Step 2: Clone the element to avoid modifying the original
  console.log('[HTML Downloader] Step 1: Cloning element...');
  const clonedElement = targetElement.cloneNode(true) as HTMLElement;
  console.log('[HTML Downloader] ✓ Element cloned');

  // Step 3: Convert all styles to inline styles
  console.log('[HTML Downloader] Step 2: Converting styles to inline...');
  await convertStylesToInline(clonedElement, targetElement);
  console.log('[HTML Downloader] ✓ Styles converted to inline');

  // Step 3.5: Remove all hidden elements from the clone (AFTER style conversion)
  console.log('[HTML Downloader] Step 2.5: Removing hidden elements...');
  removeHiddenElements(clonedElement);
  console.log('[HTML Downloader] ✓ Hidden elements removed');

  // Step 4: Extract all used fonts from the page
  console.log('[HTML Downloader] Step 3: Extracting fonts...');
  const fontFaces = extractFontFaces();
  console.log('[HTML Downloader] ✓ Fonts extracted');

  // Step 5: Get the HTML content
  const bodyContent = clonedElement.outerHTML;

  // Step 6: Create standalone HTML document
  console.log('[HTML Downloader] Step 4: Creating standalone HTML document...');
  const standaloneHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${pageTitle}</title>
  <style>
    /* Google Fonts */
    @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&family=Roboto+Condensed:wght@300;400;500;700&family=Inter:wght@400;500;600;700&display=swap');
    
    /* Extracted Font Faces */
    ${fontFaces}
    
    /* Reset and Base Styles */
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    html, body {
      width: 210mm;
      height: 297mm;
      margin: 0;
      padding: 0;
      overflow: hidden;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      background: white;
    }
    
    /* Print Styles */
    html, body {
      width: 210mm;
      min-height: 297mm;
      margin: 0;
      padding: 0;
      overflow: visible;
    }
      
      @page {
        size: A4;
        margin: 0;
      }
    }
  </style>
</head>
<body>
  ${bodyContent}
</body>
</html>`;

  console.log('[HTML Downloader] ✓ Standalone HTML created');
  console.log('[HTML Downloader] HTML size:', standaloneHtml.length, 'characters');

  // Step 7: Download the HTML file
  console.log('[HTML Downloader] Step 5: Downloading HTML file...');
  downloadFile(standaloneHtml, filename, 'text/html');
  console.log('[HTML Downloader] ✓ HTML file downloaded');

  console.log('[HTML Downloader] === HTML DOWNLOAD COMPLETE ===');
}

/**
 * Generates HTML content with inline styles and returns it as a string
 * This is identical to downloadHtmlWithInlineStyles but returns the HTML instead of downloading
 * 
 * @param element - The HTML element to extract (can be selector string or HTMLElement)
 * @param pageTitle - Title for the HTML document (default: 'Document')
 * @returns Promise<string> - The complete HTML document as a string
 * 
 * @example
 * ```typescript
 * const htmlString = await generateHtmlWithInlineStyles(
 *   document.querySelector('[data-tab=\"conclusion\"]'),
 *   'Survey Conclusion Report'
 * );
 * ```
 */
/**
 * Fast HTML builder for background report generation.
 * Reuses the already-loaded stylesheet rules instead of walking every element
 * and calling getComputedStyle, which is very slow on Schedule/Parameters.
 */
function buildFastReportHtml(target: HTMLElement, pageTitle: string): string {
  const clone = target.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('script, input[type="file"]').forEach((el) => el.remove());

  let css = '';
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      for (const rule of Array.from(sheet.cssRules || [])) {
        const text = rule.cssText;
        if (text && !text.startsWith('@import')) css += text + '\n';
      }
    } catch {
      // Cross-origin/font stylesheet: skip; fallback fonts still render.
    }
  }

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <base href="${document.baseURI}" />
  <title>${pageTitle}</title>
  <style>
    ${css}
    @page { size: A4; margin: 8mm; }
    html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; }
    .print\\:hidden, [data-html2canvas-ignore="true"] { display: none !important; }
  </style>
</head>
<body>${clone.outerHTML}</body>
</html>`;
}


async function compressReportImages(root: HTMLElement): Promise<void> {
  const images = Array.from(root.querySelectorAll("img"));

  await Promise.all(
    images.map(async (img) => {
      const src = img.currentSrc || img.src || img.getAttribute("src");

      if (!src || src.startsWith("blob:")) return;

      try {
        const compressedSrc = await new Promise<string>((resolve, reject) => {
          const image = new Image();

          image.onload = () => {
            const maxWidth = 1200;
            const scale = Math.min(1, maxWidth / image.naturalWidth);

            const canvas = document.createElement("canvas");
            canvas.width = Math.round(image.naturalWidth * scale);
            canvas.height = Math.round(image.naturalHeight * scale);

            const ctx = canvas.getContext("2d");

            if (!ctx) {
              reject(new Error("Canvas unavailable"));
              return;
            }

            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

            resolve(canvas.toDataURL("image/jpeg", 0.65));
          };

          image.onerror = () => reject(new Error("Image load failed"));
          image.src = src;
        });

        img.setAttribute("src", compressedSrc);
      } catch (error) {
        console.warn("[HTML Generator] Compression skipped:", error);
      }
    })
  );
}

export async function generateHtmlWithInlineStyles(
  element: HTMLElement | string,
  pageTitle: string = 'Document'
): Promise<string> {
  console.log('[HTML Generator] === GENERATING HTML WITH INLINE STYLES ===');
  console.log('[HTML Generator] Page Title:', pageTitle);

  // Step 1: Get the HTML element
  let targetElement: HTMLElement | null = null;

  if (typeof element === 'string') {
    console.log('[HTML Generator] Looking for element with selector:', element);
    targetElement = document.querySelector(element) as HTMLElement;
  } else {
    targetElement = element;
  }

  if (!targetElement) {
    console.error('[HTML Generator] ERROR: Element not found!');
    throw new Error('Target element not found');
  }

  console.log('[HTML Generator] ✓ Element found');

  // Step 2: Clone the element to avoid modifying the original
  console.log('[HTML Generator] Step 1: Cloning element...');
  const clonedElement = targetElement.cloneNode(true) as HTMLElement;
  console.log('[HTML Generator] ✓ Element cloned');

  // Step 3: Convert all styles to inline styles
  console.log('[HTML Generator] Step 2: Converting styles to inline...');
  await convertStylesToInline(clonedElement, targetElement);
  console.log('[HTML Generator] ✓ Styles converted to inline');

  // Step 3.5: Remove all hidden elements from the clone (AFTER style conversion)
  console.log('[HTML Generator] Step 2.5: Removing hidden elements...');
  removeHiddenElements(clonedElement);
  console.log('[HTML Generator] ✓ Hidden elements removed');
// Step 3.6: Compress all report images
console.log("[HTML Generator] Compressing report images...");

await compressReportImages(clonedElement);

console.log("[HTML Generator] ✓ Images compressed");

console.log(
  "[HTML Generator] Final HTML image count:",
  clonedElement.querySelectorAll("img").length
); 
  // Step 4: Extract all used fonts from the page
  console.log('[HTML Generator] Step 3: Extracting fonts...');
  const fontFaces = extractFontFaces();
  console.log('[HTML Generator] ✓ Fonts extracted');

  // Step 5: Get the HTML content
  const bodyContent = clonedElement.outerHTML;

  // Step 6: Create standalone HTML document
  console.log('[HTML Generator] Step 4: Creating standalone HTML document...');
  const standaloneHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${pageTitle}</title>
  <style>
    /* Google Fonts */
    @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&family=Roboto+Condensed:wght@300;400;500;700&family=Inter:wght@400;500;600;700&display=swap');
    
    /* Extracted Font Faces */
    ${fontFaces}
    
    /* Reset and Base Styles */
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    html, body {
      width: 210mm;
      height: 297mm;
      margin: 0;
      padding: 0;
      overflow: hidden;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      background: white;
    }
    
    /* Print Styles */
    @media print {
      html, body {
        width: 210mm;
        height: 297mm;
        margin: 0;
        padding: 0;
      }
      
      @page {
        size: A4;
        margin: 0;
      }
    }
  </style>
</head>
<body>
  ${bodyContent}
</body>
</html>`;

  console.log('[HTML Generator] ✓ Standalone HTML created');
  console.log('[HTML Generator] HTML size:', standaloneHtml.length, 'characters');
  console.log('[HTML Generator] === HTML GENERATION COMPLETE ===');

  return standaloneHtml;
}

/**
 * Converts all computed styles to inline styles
 * Recursively processes the element and all its children
 */
async function convertStylesToInline(
  clonedElement: HTMLElement,
  originalElement: HTMLElement
): Promise<void> {
  console.log('[HTML Downloader] Processing element:', originalElement.tagName);

  // Get computed styles from the original element (which is in the DOM)
  const computedStyle = window.getComputedStyle(originalElement);

  // Build inline style string with all important CSS properties
  const inlineStyles: string[] = [];

  // Critical properties that should always be included
  const criticalProperties = [
    // Layout
    'display', 'position', 'top', 'right', 'bottom', 'left',
    'width', 'height', 'min-width', 'min-height', 'max-width', 'max-height',
    'margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
    'padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'box-sizing',

    // Flexbox
    'flex', 'flex-direction', 'flex-wrap', 'flex-grow', 'flex-shrink', 'flex-basis',
    'justify-content', 'align-items', 'align-self', 'align-content', 'gap', 'row-gap', 'column-gap',

    // Grid
    'grid', 'grid-template-columns', 'grid-template-rows', 'grid-column', 'grid-row',
    'grid-gap', 'grid-column-gap', 'grid-row-gap',

    // Typography
    'font-family', 'font-size', 'font-weight', 'font-style', 'font-variant',
    'line-height', 'letter-spacing', 'word-spacing', 'text-align', 'text-decoration',
    'text-transform', 'text-indent', 'white-space', 'word-wrap', 'word-break',

    // Colors
    'color', 'background', 'background-color', 'background-image', 'background-size',
    'background-position', 'background-repeat', 'opacity',

    // Borders
    'border', 'border-top', 'border-right', 'border-bottom', 'border-left',
    'border-width', 'border-style', 'border-color', 'border-radius',
    'border-top-left-radius', 'border-top-right-radius',
    'border-bottom-left-radius', 'border-bottom-right-radius',

    // Shadows
    'box-shadow', 'text-shadow',

    // Overflow
    'overflow', 'overflow-x', 'overflow-y',

    // Transform
    'transform', 'transform-origin',

    // Visibility
    'visibility', 'z-index',

    // Table
    'border-collapse', 'border-spacing', 'vertical-align',

    // List
    'list-style', 'list-style-type', 'list-style-position'
  ];

  // Add all critical properties
  criticalProperties.forEach(property => {
    const value = computedStyle.getPropertyValue(property);

    // Skip default/empty/auto values for most properties
    if (value && value !== 'none' && value !== 'auto' && value !== 'normal' && value !== '') {
      if (!shouldSkipProperty(property)) {
        inlineStyles.push(`${property}: ${value}`);
      }
    } else if (property === 'display' || property === 'position' || property === 'box-sizing') {
      // Always include display, position, and box-sizing even if "normal"
      inlineStyles.push(`${property}: ${value}`);
    }
  });

  // Set inline styles on cloned element
  if (inlineStyles.length > 0) {
    clonedElement.setAttribute('style', inlineStyles.join('; ') + ';');
    console.log('[HTML Downloader] Applied', inlineStyles.length, 'styles to', originalElement.tagName);
  }

  // Remove class attribute (no longer needed since styles are inline)
  clonedElement.removeAttribute('class');

  // Process all child elements recursively
  const originalChildren = Array.from(originalElement.children) as HTMLElement[];
  const clonedChildren = Array.from(clonedElement.children) as HTMLElement[];

  for (let i = 0; i < originalChildren.length; i++) {
    if (originalChildren[i] instanceof HTMLElement && clonedChildren[i] instanceof HTMLElement) {
      await convertStylesToInline(clonedChildren[i], originalChildren[i]);
    }
  }
}

/**
 * Properties that should not be converted to inline styles
 */
function shouldSkipProperty(property: string): boolean {
  const skipProperties = [
    'transition',
    'animation',
    'cursor',
    'pointer-events',
    'user-select',
    '-webkit-user-select',
    '-moz-user-select',
    '-ms-user-select',
    'scroll-behavior',
    'overscroll-behavior',
    'touch-action'
  ];

  return skipProperties.includes(property) || property.startsWith('webkit-');
}

/**
 * Extracts all @font-face rules from the page
 */
function extractFontFaces(): string {
  console.log('[HTML Downloader] Extracting font faces from stylesheets...');

  let fontFaces = '';

  try {
    // Get all stylesheets
    const styleSheets = Array.from(document.styleSheets);

    for (const styleSheet of styleSheets) {
      try {
        // Skip external stylesheets from different origins (CORS)
        if (styleSheet.href && !styleSheet.href.startsWith(window.location.origin)) {
          console.log('[HTML Downloader] Skipping external stylesheet:', styleSheet.href);
          continue;
        }

        // Get all CSS rules
        const rules = styleSheet.cssRules || styleSheet.rules;

        if (rules) {
          for (let i = 0; i < rules.length; i++) {
            const rule = rules[i];

            // Check if it's a @font-face rule
            if (rule instanceof CSSFontFaceRule) {
              fontFaces += rule.cssText + '\n';
            }
          }
        }
      } catch (e) {
        // CORS error - skip this stylesheet
        console.warn('[HTML Downloader] Could not access stylesheet (CORS):', styleSheet.href);
      }
    }

    console.log('[HTML Downloader] Found', fontFaces.split('@font-face').length - 1, 'font faces');
  } catch (error) {
    console.error('[HTML Downloader] Error extracting font faces:', error);
  }

  return fontFaces;
}

/**
 * Downloads a file to the user's device
 */
function downloadFile(content: string, filename: string, mimeType: string): void {
  console.log('[HTML Downloader] Creating download blob...');

  // Create blob
  const blob = new Blob([content], { type: mimeType });

  // Create download link
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';

  // Append to body, click, and remove
  document.body.appendChild(link);
  console.log('[HTML Downloader] Triggering download...');
  link.click();
  document.body.removeChild(link);

  // Clean up
  setTimeout(() => {
    URL.revokeObjectURL(url);
    console.log('[HTML Downloader] Download URL revoked');
  }, 100);
}

/**
 * Removes all hidden elements from the cloned element tree
 * Checks inline styles, HTML attributes, and common hidden patterns
 * This runs AFTER style conversion, so we check inline styles
 */
function removeHiddenElements(clonedElement: HTMLElement): void {
  console.log('[HTML Downloader] Scanning for hidden elements...');

  // Find all elements with display: none or visibility: hidden in inline styles
  const allElements = clonedElement.querySelectorAll('*');
  let hiddenByStyleCount = 0;
  allElements.forEach((el) => {
    const style = el.getAttribute('style') || '';
    if (style.includes('display: none') || style.includes('visibility: hidden')) {
      el.remove();
      hiddenByStyleCount++;
    }
  });
  console.log('[HTML Downloader] Found', hiddenByStyleCount, 'elements with display:none or visibility:hidden');

  // Find all <input> elements (commonly hidden)
  const inputElements = clonedElement.querySelectorAll('input[type="file"], input[type="hidden"]');
  console.log('[HTML Downloader] Found', inputElements.length, 'hidden input elements');
  inputElements.forEach(el => el.remove());

  // Find all elements with [hidden] attribute
  const hiddenAttrElements = clonedElement.querySelectorAll('[hidden]');
  console.log('[HTML Downloader] Found', hiddenAttrElements.length, 'elements with [hidden] attribute');
  hiddenAttrElements.forEach(el => el.remove());

  console.log('[HTML Downloader] ✓ All hidden elements removed');
}

/**
 * Alternative implementation using html2canvas for image-based conversion
 * (Not used in current implementation but kept for reference)
 */
export async function downloadHtmlAsImage(
  element: HTMLElement | string,
  filename: string = 'document.png'
): Promise<void> {
  console.log('[HTML Downloader] Image download not implemented yet');
  throw new Error('Image download not implemented');
}

export async function htmlToPdfBase64(
  element: HTMLElement
): Promise<string> {
  // Capture HTML as canvas
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    allowTaint: true,
    logging: false,
  });

  const imgData = canvas.toDataURL("image/jpeg", 0.95);

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

  pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);

  // Convert PDF to Blob
  const pdfBlob = pdf.output("blob");

  // Blob → Base64
  return await blobToBase64(pdfBlob);
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onloadend = () => {
      const base64 = (reader.result as string).split(",")[1];
      resolve(base64);
    };

    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
