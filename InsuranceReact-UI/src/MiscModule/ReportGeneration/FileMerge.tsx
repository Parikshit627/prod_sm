import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { Eye, EyeOff, GripVertical, FileText, Calendar, HardDrive, FileStack, Loader2, CheckCircle, X, Trash2 } from 'lucide-react';
import { useAppSelector } from '../../store/hooks';
import { selectAllFiles } from '../../store/selectors/fileInfoSelectors';
import {
  selectReferenceNo,
  selectCattleIntimationGenIdFromMisc,
  selectCompanyGenId,
  selectAssetDetail
} from '../../store/selectors/miscIntimationSelectors';
import type { FileEntry } from '../../store/slices/fileInfoSlice';
import PDFPreviewModal from '../components/PDFPreviewModal';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../components/ui/alert-dialog';
// 1. Updated Import: Added StandardFonts and rgb
import { PDFDocument } from 'pdf-lib';
import { miscReportService } from '../services/misc-report-service';
import { toast } from 'sonner@2.0.3';

// Mapping between docName from API and page/tab in our file structure
const DOC_NAME_MAPPING: Record<string, { page: string; tab: string }> = {
  'Cover_page_report': { page: 'Annexure', tab: 'Cover-Page' },
  'Parameters_report': { page: 'Schedule', tab: 'Parameters' },
  'Assessment_report': { page: 'Assessment', tab: 'Assessment' },
  'About_claim_report': { page: 'Preliminary Stage', tab: 'About Claim' },
  'About_loss_report': { page: 'Preliminary Stage', tab: 'About Loss' },
  'About_policy_report': { page: 'Preliminary Stage', tab: 'About Policy' },
  'Schedule_report': { page: 'Schedule', tab: 'Schedule' },
  'Conclusion_report': { page: 'Conclusion', tab: 'Conclusion' },
  'Check_list_report': { page: 'Annexure', tab: 'Check-List' },
};

// Pages that are hidden from merge by default
const DEFAULT_HIDDEN_PAGES = ['Schedule', 'Annexure'];

/**
 * Helper to create a unique key for a file entry used in the hiddenFiles set
 */
function fileKey(file: FileEntry): string {
  return `${file.page}::${file.tab}`;
}

function isChecklistReport(file: FileEntry): boolean {
  return file.page === 'Annexure' && file.tab === 'Check-List';
}

function enforceReportOrder(files: FileEntry[]): FileEntry[] {
  const checklistReports = files.filter(isChecklistReport);
  const otherReports = files.filter((file) => !isChecklistReport(file));
  return [...otherReports, ...checklistReports];
}

export default function FileMerge() {
  console.log('[FileMerge] Component rendered');
  const location = useLocation();
  const [selectedReportKey, setSelectedReportKey] = useState('');
  const [selectedReportKeys, setSelectedReportKeys] = useState<Set<string>>(new Set());
  const [generationProgress, setGenerationProgress] = useState({ done: 0, total: 0 });
  const [generationFrameUrl, setGenerationFrameUrl] = useState('');
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [resetKeys, setResetKeys] = useState<Set<string>>(new Set());
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const generationResolverRef = useRef<((ok: boolean) => void) | null>(null);
  const generationTimeoutRef = useRef<number | null>(null);
  const generationTotalRef = useRef(0);
  const generationDoneRef = useRef(0);

  // Get all files from Redux
  const allFiles = useAppSelector(selectAllFiles);

  // Get intimation data from Redux
  const referenceNo = useAppSelector(selectReferenceNo);
  const cattleIntimationGenId = useAppSelector(selectCattleIntimationGenIdFromMisc);
  const companyGenId = useAppSelector(selectCompanyGenId);
  const assetDetail = useAppSelector(selectAssetDetail);

  console.log('[FileMerge] Redux Data:', {
    referenceNo,
    cattleIntimationGenId,
    companyGenId,
    assetDetail
  });
  const nonMotorType = useAppSelector(
    (state) => state.miscIntimation.nonMotorType
  );

  
  const filteredInitialFiles = allFiles.filter(file => {
    if (nonMotorType !== "cattle") {
      if (file.page === "Schedule") return false;
      if (file.page === "Annexure" && file.tab === "Check-List") return false;
    }

    return true;
  });

  const [orderedFiles, setOrderedFiles] = useState<FileEntry[]>(() =>
    enforceReportOrder(filteredInitialFiles),
  );
  const [hiddenFiles, setHiddenFiles] = useState<Set<string>>(() => {
    console.log('[FileMerge] Initializing hiddenFiles set with default hidden pages:', DEFAULT_HIDDEN_PAGES);
    const initialHidden = new Set<string>();
    allFiles.forEach(f => {
      if (DEFAULT_HIDDEN_PAGES.includes(f.page)) {
        const key = fileKey(f);
        initialHidden.add(key);
        console.log('[FileMerge] Default hidden:', key);
      }
    });
    console.log('[FileMerge] Total default hidden files:', initialHidden.size);
    return initialHidden;
  });

  // Preview modal state
  const [previewFile, setPreviewFile] = useState<FileEntry | null>(null);

  // Drag state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Loading state for merging
  const [isMerging, setIsMerging] = useState(false);

  // Loading state for fetching files
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);

  // Success modal state — shown after API calls complete successfully
  const [showSuccessModal, setShowSuccessModal] = useState(false);



  useEffect(() => {
    const filtered = allFiles.filter(file => {
      if (nonMotorType !== "cattle") {
        if (file.page === "Schedule") return false;
        if (file.page === "Annexure" && file.tab === "Check-List") return false;
      }
      return true;
    });

    setOrderedFiles(enforceReportOrder(filtered));
    setHiddenFiles(new Set());

  }, [nonMotorType, allFiles]);


  // ===== FETCH FILES FROM FILE SYSTEM ON MOUNT =====
  useEffect(() => {
    console.log('[FileMerge] ========== FETCH FILES FROM FILE SYSTEM EFFECT ==========');

    // Validate referenceNo before making API call
    if (!referenceNo) {
      console.warn('[FileMerge] No referenceNo available, skipping file fetch');
      console.log('[FileMerge] Will use files from Redux state only');
      return;
    }

    console.log('[FileMerge] ReferenceNo found:', referenceNo);
    console.log('[FileMerge] Calling fetchFilesFromFileSystem API...');

    const fetchFiles = async () => {
      setIsLoadingFiles(true);
      console.log('[FileMerge] Setting isLoadingFiles to true - showing loading overlay');

      try {
        const response = await miscReportService.fetchFilesFromFileSystem({
          referenceNo: referenceNo,
          type: 'report',
          page: 0,
          size: 100
        });

        console.log('[FileMerge] ========== FETCH FILES API RESPONSE ==========');
        console.log('[FileMerge] Response:', response);
        console.log('[FileMerge] Message:', response.message);
        console.log('[FileMerge] Number of files fetched:', response.data?.length || 0);

        if (response.data && response.data.length > 0) {
          console.log('[FileMerge] ✅ Files found! Processing file mapping...');

          // Map the files from API to our orderedFiles array
          const updatedFiles = allFiles.map(file => {
            console.log(`[FileMerge] Processing file: ${file.page} - ${file.tab}`);

            // Find matching docName from API response
            const shouldAttachSavedFile = !resetKeys.has(fileKey(file));
            const matchingApiFile = shouldAttachSavedFile
              ? response.data.find(apiFile => {
                  const mapping = DOC_NAME_MAPPING[apiFile.docName];

                  if (mapping) {
                    const matches = mapping.page === file.page && mapping.tab === file.tab;
                    if (matches) {
                      console.log(`[FileMerge] ✓ Match found! docName: ${apiFile.docName} -> ${file.page} - ${file.tab}`);
                    }
                    return matches;
                  }
                  return false;
                })
              : undefined;

            if (matchingApiFile) {
              console.log(`[FileMerge] Setting base64 data for ${file.page} - ${file.tab}`);
              console.log(`[FileMerge] Base64 data length: ${matchingApiFile.base64Data.length}`);

              // Add data URI prefix if not present
              const base64WithPrefix = matchingApiFile.base64Data.startsWith('data:')
                ? matchingApiFile.base64Data
                : `data:application/pdf;base64,${matchingApiFile.base64Data}`;

              // Calculate file size
              const base64Length = matchingApiFile.base64Data.length;
              const fileSizeBytes = (base64Length * 3) / 4;
              const fileSizeKB = `${(fileSizeBytes / 1024).toFixed(2)} KB`;

              return {
                ...file,
                fileBase64: base64WithPrefix,
                fileSizeKB: fileSizeKB,
                generatedAt: new Date().toISOString() // Current timestamp
              };
            }

          
            return file;
          });

          console.log('[FileMerge] Files updated with API data');
          console.log('[FileMerge] Files with base64 data:', updatedFiles.filter(f => f.fileBase64).length);
          console.log('[FileMerge] Files without base64 data:', updatedFiles.filter(f => !f.fileBase64).length);

         
          const filteredUpdatedFiles = updatedFiles.filter(file => {
            if (nonMotorType !== "cattle") {
              if (file.page === "Schedule") return false;
               if (file.page === "Assessment") return false;
                if (file.page === "Conclusion") return false;
              if (file.page === "Annexure" && file.tab === "Check-List") return false;
            }
            return true;
          });

          setOrderedFiles(enforceReportOrder(filteredUpdatedFiles));
          console.log('[FileMerge] ✅ orderedFiles state updated successfully!');

        } else {
          console.log('[FileMerge] ℹ️ No files found in API response');
          console.log('[FileMerge] Will use files from Redux state only');
        }

        console.log('[FileMerge] =================================================');

      } catch (error) {
        console.error('[FileMerge] ========== FETCH FILES API ERROR ==========');
        console.error('[FileMerge] Error:', error);

        if (error instanceof Error) {
          console.error('[FileMerge] Error message:', error.message);
          console.error('[FileMerge] Error stack:', error.stack);
        }

        console.log('[FileMerge] ❌ Failed to fetch files from file system');
        console.log('[FileMerge] Will use files from Redux state only');
        console.log('[FileMerge] =================================================');
      } finally {
        setIsLoadingFiles(false);
        console.log('[FileMerge] Setting isLoadingFiles to false - hiding loading overlay');
      }
    };

    fetchFiles();
  }, [referenceNo, allFiles, nonMotorType, refreshKey, resetKeys]);

  useEffect(() => {
    const handleReportGenerated = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type !== 'CATTLE_REPORT_GENERATED') return;
      generationResolverRef.current?.(true);
    };

    window.addEventListener('message', handleReportGenerated);
    return () => window.removeEventListener('message', handleReportGenerated);
  }, []);
  const handleDragStart = (index: number) => {
    if (isChecklistReport(orderedFiles[index])) return;
    setDraggedIndex(index);
  };

  // Handle drag over
  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    if (
      isChecklistReport(orderedFiles[draggedIndex]) ||
      isChecklistReport(orderedFiles[index])
    ) {
      return;
    }

    // Reorder the array
    const newFiles = [...orderedFiles];
    const draggedItem = newFiles[draggedIndex];
    newFiles.splice(draggedIndex, 1);
    newFiles.splice(index, 0, draggedItem);

    const reorderedFiles = enforceReportOrder(newFiles);
    setOrderedFiles(reorderedFiles);
    setDraggedIndex(
      reorderedFiles.findIndex(
        (file) => fileKey(file) === fileKey(draggedItem),
      ),
    );
  };

  // Handle drag end
  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  // Handle preview click
  const handlePreview = (file: FileEntry) => {
    if (!file.fileBase64) return;
    setPreviewFile(file);
  };

  const handleResetSelectedReports = async () => {
    setShowResetConfirm(false);
    if (!cattleIntimationGenId) {
      toast.error('Cattle Intimation ID is missing.');
      return;
    }

    const filesToReset = orderedFiles.filter((file) =>
      selectedReportKeys.has(fileKey(file)),
    );

    if (filesToReset.length === 0) {
      toast.error('Select at least one generated report to reset.');
      return;
    }

    const resetReportKeys = new Set<string>();
    let failureMessage = '';

    for (const file of filesToReset) {
      const reportDocName = Object.entries(DOC_NAME_MAPPING).find(
        ([, mapping]) =>
          mapping.page === file.page && mapping.tab === file.tab,
      )?.[0];

      if (!reportDocName) {
        failureMessage = `Unable to identify ${file.page} - ${file.tab}.`;
        continue;
      }

      try {
        const response = await miscReportService.deleteCattleReport(
          Number(cattleIntimationGenId),
          reportDocName,
        );

        if (
          response?.httpStatus === 'OK' ||
          response?.httpStatus === 'NO_CONTENT'
        ) {
          resetReportKeys.add(fileKey(file));
        } else {
          failureMessage =
            response?.message || `Unable to reset ${file.page} - ${file.tab}.`;
        }
      } catch (error: any) {
        failureMessage =
          error?.message || `Unable to reset ${file.page} - ${file.tab}.`;
      }
    }

    if (resetReportKeys.size > 0) {
      setResetKeys((previous) => {
        const next = new Set(previous);
        resetReportKeys.forEach((key) => next.add(key));
        return next;
      });
      setSelectedReportKeys((previous) => {
        const next = new Set(previous);
        resetReportKeys.forEach((key) => next.delete(key));
        return next;
      });
      setSelectedReportKey('');
      setRefreshKey((value) => value + 1);
    }

    if (resetReportKeys.size === filesToReset.length) {
      toast.success(
        `${resetReportKeys.size} selected report${resetReportKeys.size === 1 ? '' : 's'} reset.`,
      );
    } else if (resetReportKeys.size > 0) {
      toast.warning(
        `${resetReportKeys.size} of ${filesToReset.length} selected reports reset.`,
        { description: failureMessage },
      );
    } else {
      toast.error('Reset failed', {
        description: failureMessage || 'Unable to reset the selected reports.',
      });
    }
  };

  const handleResetSingleReport = async (file: FileEntry) => {
    const reportDocName = Object.entries(DOC_NAME_MAPPING).find(
      ([, mapping]) =>
        mapping.page === file.page && mapping.tab === file.tab,
    )?.[0];

    if (!reportDocName || !cattleIntimationGenId) {
      toast.error('Unable to identify this report for reset.');
      return;
    }
    if (
      !window.confirm(
        `Delete the generated ${file.page} – ${file.tab} report? You can regenerate it afterwards.`,
      )
    ) {
      return;
    }

    try {
      const response = await miscReportService.deleteCattleReport(
        Number(cattleIntimationGenId),
        reportDocName,
      );
      if (response?.httpStatus !== 'OK') {
        toast.error('Reset failed', {
          description: response?.message || 'Unable to delete the report.',
        });
        return;
      }

      setResetKeys((previous) => {
        const next = new Set(previous);
        next.add(fileKey(file));
        return next;
      });
      setRefreshKey((value) => value + 1);
      toast.success('Report deleted. Generate it again when needed.');
    } catch (error: any) {
      toast.error('Reset failed', {
        description: error?.message || 'Unable to delete the report.',
      });
    }
  };

  const buildReportGenerationUrl = (file: FileEntry) => {
    const params = new URLSearchParams(location.search);
    params.set('tab', file.page);
    params.set('autoGenerate', '1');
    params.set('iframe', '1');
    params.set('nonMotorType', nonMotorType || 'cattle');
    params.delete('prelimTab');
    params.delete('annexureTab');
    params.delete('scheduleTab');

    if (file.page === 'Preliminary Stage') {
      const prelimTabs: Record<string, string> = {
        'About Claim': 'about-claim',
        'About Policy': 'about-policy',
        'About Loss': 'about-loss',
      };
      params.set('prelimTab', prelimTabs[file.tab] || 'about-claim');
    } else if (file.page === 'Annexure') {
      params.set(
        'annexureTab',
        file.tab === 'Check-List' ? 'check-list' : 'cover-page',
      );
    } else if (file.page === 'Schedule') {
      params.set(
        'scheduleTab',
        file.tab === 'Parameters' ? 'parameters' : 'schedule',
      );
    }

    return `${location.pathname}?${params.toString()}`;
  };

  const generateReportForFile = (file: FileEntry) =>
    new Promise<boolean>((resolve) => {
      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        if (generationTimeoutRef.current !== null) {
          window.clearTimeout(generationTimeoutRef.current);
          generationTimeoutRef.current = null;
        }
        generationResolverRef.current = null;
        resolve(ok);
      };

      generationResolverRef.current = finish;
      setSelectedReportKey(fileKey(file));
      setIsGeneratingReport(true);
      setGenerationFrameUrl(buildReportGenerationUrl(file));

      generationTimeoutRef.current = window.setTimeout(() => {
        finish(false);
      }, 90000);
    });

  const handleGenerateSelected = async () => {
    if (isGeneratingReport) return;

    const filesToGenerate = orderedFiles.filter((file) =>
      selectedReportKeys.has(fileKey(file)),
    );

    if (filesToGenerate.length === 0) {
      toast.error('Select at least one report to generate.');
      return;
    }

    generationTotalRef.current = filesToGenerate.length;
    generationDoneRef.current = 0;
    setGenerationProgress({ done: 0, total: filesToGenerate.length });

    let failed = false;
    const generatedKeys = new Set<string>();

    for (const file of filesToGenerate) {
      const ok = await generateReportForFile(file);
      setGenerationFrameUrl('');

      if (!ok) {
        failed = true;
        toast.error(`Report generation timed out: ${file.page} - ${file.tab}`);
        break;
      }

      generationDoneRef.current += 1;
      generatedKeys.add(fileKey(file));
      setGenerationProgress({
        done: generationDoneRef.current,
        total: generationTotalRef.current,
      });

      await new Promise((resolve) => window.setTimeout(resolve, 200));
    }

    if (generatedKeys.size > 0) {
      await new Promise((resolve) => window.setTimeout(resolve, 600));
      setResetKeys((previous) => {
        const next = new Set(previous);
        generatedKeys.forEach((key) => next.delete(key));
        return next.size === previous.size ? previous : next;
      });
      setRefreshKey((value) => value + 1);
    }

    setIsGeneratingReport(false);

    if (!failed) {
      toast.success(
        `${generationDoneRef.current} of ${generationTotalRef.current} reports generated.`,
      );
    }
  };

  const allReportsSelected =
    orderedFiles.length > 0 &&
    orderedFiles.every((file) => selectedReportKeys.has(fileKey(file)));

  const toggleSelectAllReports = () => {
    if (allReportsSelected) {
      setSelectedReportKeys(new Set());
    } else {
      setSelectedReportKeys(new Set(orderedFiles.map((file) => fileKey(file))));
    }
  };

  const toggleReportSelection = (file: FileEntry) => {
    const key = fileKey(file);
    setSelectedReportKeys((previous) => {
      const next = new Set(previous);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  // Close preview modal
  const closePreview = () => {
    setPreviewFile(null);
  };

  // Toggle hide/show for a file
  const handleToggleHide = (file: FileEntry) => {
    const key = fileKey(file);
    console.log('[FileMerge] Toggle hide/show for:', key);
    setHiddenFiles(prev => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
        console.log('[FileMerge] File SHOWN (included in merge):', key);
      } else {
        next.add(key);
        console.log('[FileMerge] File HIDDEN (excluded from merge):', key);
      }
      console.log('[FileMerge] Hidden files count:', next.size);
      return next;
    });
  };

  // Helper function to convert base64 to Blob
  const base64ToBlob = (base64: string, contentType: string = 'application/pdf'): Blob => {
    console.log('[FileMerge] Converting base64 to blob...');
    console.log('[FileMerge] Base64 length:', base64.length);
    console.log('[FileMerge] Content type:', contentType);

    const byteCharacters = atob(base64);
    const byteArrays: Uint8Array[] = [];

    for (let offset = 0; offset < byteCharacters.length; offset += 512) {
      const slice = byteCharacters.slice(offset, offset + 512);
      const byteNumbers = new Array(slice.length);

      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }

      byteArrays.push(new Uint8Array(byteNumbers));
    }

    const blob = new Blob(byteArrays, { type: contentType });
    console.log('[FileMerge] Blob created successfully, size:', blob.size, 'bytes');

    return blob;
  };
  const handleMergeFiles = async () => {
    console.log('[FileMerge] ========== MERGE FILES BUTTON CLICKED ==========');
    setIsMerging(true);

    try {
      const filesWithPDF = orderedFiles.filter(file => {
        const key = fileKey(file);

        if (nonMotorType !== "cattle") {
          if (file.page === "Schedule") return false;
          if (file.page === "Annexure" && file.tab === "Check-List") {
            return false;
          }
        }

        const isHidden = hiddenFiles.has(key);
        const hasPdf = file.fileBase64 && file.fileBase64.length > 0;

        return !isHidden && hasPdf;
      });

      if (filesWithPDF.length === 0) {
        alert("No PDF files available to merge. Some files may be hidden — toggle them back to include.");
        setIsMerging(false);
        return;
      }

      console.log(`[FileMerge] Merging ${filesWithPDF.length} files (${hiddenFiles.size} hidden, excluded)...`);
      const mergedPdf = await PDFDocument.create();
      for (const file of filesWithPDF) {
        if (file.fileBase64) {
          const existingPdfBytes = await fetch(file.fileBase64).then((res) => res.arrayBuffer());
          const pdf = await PDFDocument.load(existingPdfBytes);

          const copiedPages = await mergedPdf.copyPages(
            pdf,
            pdf.getPageIndices()
          );

          copiedPages.forEach((page) => mergedPdf.addPage(page));
        }
      }

      // =========================================================
      // PAGINATION LOGIC STARTS HERE
      // =========================================================

      // Helper function to convert text to image using Canvas
      const textToImage = (text: string) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;

        // Use a scale factor for high-resolution (sharp) images
        const scale = 4; // Higher scale = sharper image
        const baseFontSize = 10; // Slightly smaller than before (was 12)
        const scaledFontSize = baseFontSize * scale;

        ctx.font = `${scaledFontSize}px Helvetica`;

        // Measure text
        const textMetrics = ctx.measureText(text);
        const textWidth = textMetrics.width;
        const textHeight = scaledFontSize * 1.2; // Moderate padding

        // Set canvas size to the scaled dimensions
        canvas.width = textWidth;
        canvas.height = textHeight;

        // Redraw background (transparent) and text
        // Need to reset font after resizing canvas as context state can be lost/reset dependent on browser
        ctx.font = `${scaledFontSize}px Helvetica`;
        ctx.fillStyle = 'black';
        ctx.textBaseline = 'middle';
        // Allow for sub-pixel rendering if possible, though canvas is integer based mostly.
        ctx.fillText(text, 0, textHeight / 2);

        return {
          dataUrl: canvas.toDataURL('image/png'),
          // Return logical widths for the PDF (scaled down)
          width: textWidth / scale,
          height: textHeight / scale
        };
      };

      // B. Get all pages in the final document
      const pages = mergedPdf.getPages();

      // C. Loop through every page to add the footer text
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        const { width } = page.getSize();

        const text = `Page-${i + 1}`;
        const imageData = textToImage(text);

        if (imageData) {
          const imageBytes = await fetch(imageData.dataUrl).then(res => res.arrayBuffer());
          const embeddedImage = await mergedPdf.embedPng(imageBytes);

          // Draw the image in the bottom right corner
          // x: Page Width - Image Width - Margin (20)
          // y: Margin from bottom (20)
          page.drawImage(embeddedImage, {
            x: width - imageData.width - 20,
            y: 10,
            width: imageData.width,
            height: imageData.height,
          });
        }
      }

      // =========================================================
      // PAGINATION LOGIC ENDS HERE
      // =========================================================

      // 3. Generate the final PDF as a Base64 string (for logging)
      const mergedBase64 = await mergedPdf.saveAsBase64();
      console.log("First 10 chars of merged PDF Base64:", mergedBase64.substring(0, 10));

      // 4. Generate the final PDF as bytes (for downloading)
      const mergedPdfBytes = await mergedPdf.save();

      // 5. Trigger Browser Download
      const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `Merged_Report_${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      console.log('[FileMerge] PDF downloaded to local system successfully');
      toast.success('PDF downloaded successfully');

      console.log('[FileMerge] Merge complete, pagination added, and download started.');

      // =========================================================
      // API INTEGRATION: Upload and Submit Document
      // =========================================================

      console.log('[FileMerge] ========== STARTING API CALLS ==========');

      // Step 1: Validate required data from Redux
      if (!referenceNo) {
        console.error('[FileMerge] Missing referenceNo from Redux state');
        alert('Missing reference number. Cannot upload file.');
        return;
      }

      if (!cattleIntimationGenId) {
        console.error('[FileMerge] Missing cattleIntimationGenId from Redux state');
        alert('Missing cattle intimation ID. Cannot submit document.');
        return;
      }

      if (!companyGenId) {
        console.error('[FileMerge] Missing companyGenId from Redux state');
        alert('Missing company ID. Cannot submit document.');
        return;
      }

      if (!assetDetail) {
        console.error('[FileMerge] Missing assetDetail from Redux state');
        alert('Missing vehicle number. Cannot submit document.');
        return;
      }

      console.log('[FileMerge] All required data available:', {
        referenceNo,
        cattleIntimationGenId,
        companyGenId,
        assetDetail
      });

      // Step 2: Upload the merged PDF file
      console.log('[FileMerge] ========== STEP 1: UPLOADING FILE ==========');
      console.log('[FileMerge] Creating blob for upload using base64ToBlob...');

      // Convert base64 to blob using the helper function
      const uploadBlob = base64ToBlob(mergedBase64, 'application/pdf');
      console.log('[FileMerge] Upload blob created, size:', uploadBlob.size, 'bytes');

      // Create a File object from the Blob to ensure it has a name
      const fileToUpload = new File([uploadBlob], "merged_report.pdf", { type: "application/pdf" });

      try {
        console.log('[FileMerge] Calling uploadFile API...');
        const uploadResponse = await miscReportService.uploadFile({
          file: fileToUpload,
          referenceNo: referenceNo,
          uploadType: 'document'
        });

        console.log('[FileMerge] Upload response received:', uploadResponse);

        if (!uploadResponse.uuid) {
          console.error('[FileMerge] Upload failed: No UUID in response');
          alert('File upload failed. No UUID returned.');
          return;
        }

        const docUuid = uploadResponse.uuid;
        console.log('[FileMerge] File uploaded successfully! UUID:', docUuid);

        // Step 3: Submit final document
        console.log('[FileMerge] ========== STEP 2: SUBMITTING FINAL DOCUMENT ==========');

        const currentTimestamp = new Date().toISOString();
        console.log('[FileMerge] Current timestamp:', currentTimestamp);

        const submissionPayload = {
          vehicleNumber: assetDetail,
          companyGenId: companyGenId,
          referenceNo: referenceNo,
          insurenceGenId: cattleIntimationGenId.toString(),
          action: 'submit',
          documents: [
            {
              docUuid: docUuid,
              docName: 'MergeFile.pdf',
              docType: 'application/pdf',
              docUploadTime: currentTimestamp
            }
          ]
        };

        console.log('[FileMerge] Submission payload:', submissionPayload);
        console.log('[FileMerge] Calling finalDocumentSubmission API...');

        const submissionResponse = await miscReportService.finalDocumentSubmission(submissionPayload);

        console.log('[FileMerge] Submission response received:', submissionResponse);

        if (submissionResponse.httpStatus === 'SUCCESS' || submissionResponse.message === 'Success') {
          console.log('[FileMerge] ✅ Final document submitted successfully!');
          console.log('[FileMerge] Dismissing merge overlay before showing success modal');
          setIsMerging(false);
          console.log('[FileMerge] Showing success modal');
          setShowSuccessModal(true);
        } else {
          // Even if the API returns a different status (e.g. "Data Saved"), treat it as success
          // The old alert showed "Document uploaded but submission returned: Data Saved" — no longer needed
          console.log('[FileMerge] Submission completed with status:', submissionResponse.httpStatus, '| message:', submissionResponse.message);
          console.log('[FileMerge] Dismissing merge overlay before showing success modal');
          setIsMerging(false);
          console.log('[FileMerge] Treating as success — showing success modal');
          setShowSuccessModal(true);
        }

        console.log('[FileMerge] ========== API CALLS COMPLETED ==========');

      } catch (apiError) {
        console.error('[FileMerge] API Error:', apiError);
        toast.error(`An error occurred during upload/submission: ${apiError instanceof Error ? apiError.message : 'Unknown error'}`);
      }

    } catch (error) {
      console.error('Error merging PDFs:', error);
      alert('An error occurred while merging the files.');
    } finally {
      setIsMerging(false);
    }
  };

  // Format timestamp
  const formatTimestamp = (timestamp?: string) => {
    if (!timestamp) return 'Not generated';
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="h-full w-full p-8 relative z-10">
      {/* Loading Overlay - Fetching Files from File System */}
      {isLoadingFiles && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl">
            <svg className="animate-spin h-12 w-12 text-blue-600" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span className="text-lg font-semibold text-gray-700">Loading saved reports...</span>
            <span className="text-sm text-gray-500">Fetching files from server</span>
          </div>
        </div>
      )}

      {generationFrameUrl && (
        <iframe
          title="Cattle report generator"
          src={generationFrameUrl}
          aria-hidden="true"
          tabIndex={-1}
          style={{
            position: 'fixed',
            left: '-12000px',
            top: 0,
            width: '1200px',
            height: '1200px',
            opacity: 0,
            pointerEvents: 'none',
            border: 0,
          }}
        />
      )}

      {/* Loading Overlay - Generating Reports Sequentially */}
      {isGeneratingReport &&
        createPortal(
          <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 2147483647,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 24,
              background: 'rgba(15, 23, 42, 0.82)',
              backdropFilter: 'blur(3px)',
            }}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl flex flex-col items-center"
              style={{ width: 'min(92vw, 330px)', padding: '30px 28px 26px' }}
            >
              <Loader2 className="h-12 w-12 text-blue-600 animate-spin" />
              <div className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                Generating Reports
              </div>
              <div className="mt-1 text-4xl font-black text-slate-900">
                {generationProgress.done}
                <span className="text-slate-400 font-semibold"> / </span>
                {generationProgress.total}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {generationProgress.done >= generationProgress.total &&
                generationProgress.total > 0
                  ? 'Finishing up…'
                  : 'Please wait…'}
              </div>
              <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{
                    width: `${
                      generationProgress.total > 0
                        ? (generationProgress.done /
                            generationProgress.total) *
                          100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Loading Overlay - Merging and Uploading PDFs */}
      {isMerging && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl max-w-md">
            <svg className="animate-spin h-16 w-16 text-purple-600" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <div className="text-center">
              <span className="text-xl font-bold text-gray-800 block mb-2">Merging PDFs</span>
              <span className="text-sm text-gray-600 block mb-4">This may take a few moments...</span>
            </div>
            <div className="w-full bg-gray-100 rounded-lg p-4 space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse"></div>
                <span>Combining PDF files</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse delay-75"></div>
                <span>Adding pagination</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse delay-150"></div>
                <span>Uploading to server</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse delay-200"></div>
                <span>Submitting final document</span>
              </div>
            </div>
            <span className="text-xs text-gray-400 text-center">Please do not close this window</span>
          </div>
        </div>
      )}

      {/* Header Section */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            File Merge
          </h1>
          <p className="text-gray-600">
            Drag cards to reorder • Click preview to view PDFs
          </p>
        </div>

        {/* Merge Files Button */}
        <button
          onClick={handleMergeFiles}
          disabled={isMerging}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all font-semibold shadow-lg hover:shadow-xl text-white
            ${isMerging
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700'
            }`}
        >
          {isMerging ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <FileStack className="w-5 h-5" />
          )}
          <span>{isMerging ? 'Merging...' : 'Merge Files'}</span>
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="text-sm text-blue-600 font-medium mb-1">Total Files</div>
          <div className="text-2xl font-bold text-blue-900">{orderedFiles.length}</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="text-sm text-green-600 font-medium mb-1">Generated</div>
          <div className="text-2xl font-bold text-green-900">
            {orderedFiles.filter(f => f.fileBase64).length}
          </div>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="text-sm text-orange-600 font-medium mb-1">Pending</div>
          <div className="text-2xl font-bold text-orange-900">
            {orderedFiles.filter(f => !f.fileBase64).length}
          </div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="text-sm text-red-600 font-medium mb-1">Hidden</div>
          <div className="text-2xl font-bold text-red-900">
            {hiddenFiles.size}
          </div>
        </div>
      </div>

      {/* File Cards */}
      {/* Report type selector */}
      <div className="mb-5 flex flex-col gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 sm:flex-row sm:items-center">
        <div className="flex-1 min-w-[260px]">
          <select
            id="reportType"
            aria-label="Select report type to add to selection"
            value={selectedReportKey}
            onChange={(event) => {
              const key = event.target.value;
              setSelectedReportKey(key);
              if (key) {
                setSelectedReportKeys((previous) => {
                  const next = new Set(previous);
                  next.add(key);
                  return next;
                });
              }
            }}
            className="h-10 w-full rounded-md border border-blue-300 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Choose a report…</option>
            {orderedFiles.map((file) => {
              const key = fileKey(file);
              return (
                <option key={key} value={key}>
                  {file.page} — {file.tab} {file.fileBase64 ? '(generated)' : '(pending)'}
                </option>
              );
            })}
          </select>
        </div>
        <label className="flex h-10 items-center gap-2 whitespace-nowrap text-sm font-semibold text-blue-900">
          <input
            type="checkbox"
            checked={allReportsSelected}
            onChange={toggleSelectAllReports}
            disabled={isGeneratingReport || orderedFiles.length === 0}
            className="h-4 w-4 accent-blue-700"
          />
          Select All ({selectedReportKeys.size}/{orderedFiles.length})
        </label>
        <button
          type="button"
          onClick={() => setShowResetConfirm(true)}
          disabled={
            selectedReportKeys.size === 0 ||
            isGeneratingReport ||
            isLoadingFiles
          }
          className="h-10 whitespace-nowrap rounded-md border border-red-300 bg-red-50 px-5 font-semibold text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset Selected ({selectedReportKeys.size})
        </button>
        <button
          type="button"
          onClick={handleGenerateSelected}
          disabled={selectedReportKeys.size === 0 || isGeneratingReport}
          className="h-10 rounded-md border-2 border-[#2e7d32] bg-[#e8f5e9] px-5 font-semibold text-[#1b5e20] hover:bg-[#c8e6c9] disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-200 disabled:text-[#1b5e20]"
        >
          {isGeneratingReport
            ? `Generating ${generationProgress.done}/${generationProgress.total}…`
            : `Generate Selected (${selectedReportKeys.size})`}
        </button>
      </div>

      <div className="space-y-3">
        {orderedFiles.map((file, index) => {
          const hasFile = !!file.fileBase64;
          const isDragging = draggedIndex === index;
          const isHidden = hiddenFiles.has(fileKey(file));
          const isChecklist = isChecklistReport(file);

          return (
            <div
              key={`${file.page}-${file.tab}-${file.index}`}
              draggable={!isChecklist}
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={`
                border-2 rounded-lg p-4 transition-all duration-200
                ${isDragging ? 'opacity-50 scale-95' : 'opacity-100 scale-100'}
                ${isHidden
                  ? 'bg-gray-50 border-red-200 hover:border-red-300'
                  : hasFile
                    ? 'bg-white border-green-300 hover:border-green-400 hover:shadow-md'
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }
                ${isChecklist ? 'cursor-default' : 'cursor-move'}
              `}
            >
              <div className={`flex items-center gap-4 ${isHidden ? 'opacity-50' : ''}`}>
                <input
                  type="checkbox"
                  checked={selectedReportKeys.has(fileKey(file))}
                  onChange={(e) => {
                    e.stopPropagation();
                    toggleReportSelection(file);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                  disabled={isGeneratingReport}
                  className="h-4 w-4 flex-shrink-0 accent-blue-700"
                  title="Select this report for generation"
                />
                {/* Drag Handle */}
                <div className="flex-shrink-0">
                  <GripVertical className="w-5 h-5 text-gray-400" />
                </div>

                {/* Order Badge */}
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${isHidden
                  ? 'bg-red-100 text-red-400'
                  : 'bg-blue-100 text-blue-700'
                  }`}>
                  {index + 1}
                </div>

                {/* File Icon */}
                <div className="flex-shrink-0">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isHidden
                    ? 'bg-red-50'
                    : hasFile ? 'bg-green-100' : 'bg-gray-100'
                    }`}>
                    <FileText className={`w-5 h-5 ${isHidden
                      ? 'text-red-300'
                      : hasFile ? 'text-green-600' : 'text-gray-400'
                      }`} />
                  </div>
                </div>

                {/* File Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 mb-1">
                    <h3 className={`font-semibold truncate ${isHidden ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                      {file.page}
                    </h3>
                    <span className="text-gray-400">•</span>
                    <span className={`text-sm truncate ${isHidden ? 'text-gray-400 line-through' : 'text-gray-600'}`}>
                      {file.tab}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${hasFile ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                      {hasFile ? 'DONE' : 'PENDING'}
                    </span>
                    {isHidden && (
                      <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                        HIDDEN
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{formatTimestamp(file.generatedAt)}</span>
                    </div>

                    {file.fileSizeKB && (
                      <div className="flex items-center gap-1">
                        <HardDrive className="w-3 h-3" />
                        <span>{file.fileSizeKB}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Hide/Show Toggle Button */}
                <div className="flex-shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      console.log('[FileMerge] Hide/Show button clicked for:', file.page, '-', file.tab);
                      handleToggleHide(file);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors font-medium text-sm ${isHidden
                      ? 'bg-red-100 hover:bg-red-200 text-red-600'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                      }`}
                    title={isHidden ? 'Click to include in merge' : 'Click to exclude from merge'}
                  >
                    {isHidden ? (
                      <>
                        <EyeOff className="w-4 h-4" />
                        <span>Show</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-4 h-4" />
                        <span>Hide</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Preview Action */}
              <div className="flex flex-shrink-0 items-center gap-2">
                {hasFile ? (
                  <>
                    <button
                      onClick={() => handlePreview(file)}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium text-sm"
                      title="Preview PDF"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Preview</span>
                    </button>
                    <button
                      onClick={() => handleResetSingleReport(file)}
                      className="flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                      title="Delete this generated report for regeneration"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Reset</span>
                    </button>
                  </>
                ) : (
                  <div className="px-4 py-2 bg-gray-100 text-gray-400 rounded-lg text-sm font-medium">
                    No PDF
                  </div>
                )}
              </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Preview Modal */}
      {previewFile && previewFile.fileBase64 && (
        <PDFPreviewModal
          file={previewFile}
          onClose={closePreview}
        />
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-[320px] overflow-hidden">
            {/* Top colored strip */}
            <div className="h-1.5 bg-gradient-to-r from-green-400 to-emerald-500" />

            <div className="px-6 pt-6 pb-5 flex flex-col items-center">
              {/* Icon */}
              <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>

              {/* Title */}
              <p className="text-base font-semibold text-gray-900 mb-1">
                File Created Successfully
              </p>

              {/* Subtitle */}
              <p className="text-sm text-gray-500 text-center mb-5">
                Your merged report has been uploaded and submitted.
              </p>

              {/* OK Button */}
              <button
                onClick={() => {
                  console.log('[FileMerge] Success modal closed by user');
                  setShowSuccessModal(false);
                }}
                className="w-full py-2.5 rounded-lg text-sm font-semibold text-white bg-green-600 hover:bg-green-700 active:bg-green-800 transition-colors"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
      <AlertDialog open={showResetConfirm} onOpenChange={setShowResetConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Reset {selectedReportKeys.size} selected report
              {selectedReportKeys.size === 1 ? '' : 's'}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete only the selected report
              {selectedReportKeys.size === 1 ? '' : 's'} from the database and
              file system. Reports that are not selected will remain unchanged.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>No, keep reports</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 text-white hover:bg-red-700"
              onClick={handleResetSelectedReports}
            >
              Yes, reset selected reports
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
