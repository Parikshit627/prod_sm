import {
  useState,
  useRef,
  useEffect,
  useImperativeHandle,
  forwardRef,
} from "react";
import {
  Type,
  Pen,
  ArrowRight,
  Circle,
  Square,
  Grid3x3,
  Printer,
  Image,
  FileText,
  Download,
  X,
  Stamp,
} from "lucide-react";
import type { GalleryItem, DroppedItem, DrawnShape } from "./types";
import { SheetCanvas } from "./SheetCanvas";
import { generateAndUploadPDF, downloadPDF } from "./services/pdfGenerator";
import { miscReportService } from "../services/misc-report-service";
import { toast } from "sonner@2.0.3";
import { useAppSelector } from "../../store/hooks";
import { RootState } from "../../store/store";

interface EditorAreaProps {
  sheets: number[];
  droppedItems: DroppedItem[];
  currentTool: string | null;
  onToolChange: (tool: string | null) => void;
  onAddSheet: (afterSheet?: number) => void;
  onDeleteSheet: (sheetId: number) => void;
  onToggleLock: (sheetId: number) => void;
  onMoveSheet: (sheetId: number, direction: "up" | "down") => void;
  lockedSheets: Set<number>;
  onDrop: (
    item: GalleryItem,
    sheetId: number,
    x: number,
    y: number,
    frameIndex?: number
  ) => void;
  currentColor: string;
  onColorChange: (color: string) => void;
  showColorPicker: boolean;
  onShowColorPicker: (show: boolean) => void;
  showLayoutDropdown: boolean;
  onShowLayoutDropdown: (show: boolean) => void;
  galleryItems: GalleryItem[];
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onLayoutSelect: (count: number, sheetId: number) => void;
  totalDraggedPhotos: number;
  totalDraggedDocuments: number;
  onRemovePhoto: (droppedItemId: string, frameIndex?: number) => void;
  sheetLayouts: { [key: number]: number };
  drawnShapes: DrawnShape[];
  onAddShape: (shape: DrawnShape) => void;
  onUpdateShapes: (shapes: DrawnShape[]) => void;
  onDeleteShape: (shapeId: string) => void;
  activeTab?: "photos" | "documents";
  isGridView?: boolean;
  onToggleGridView?: (isGrid: boolean) => void;
  surveyDetails?: {
    entityType: "Individual" | "Company";
    surveyorName?: string;
    companyName?: string;
    department?: string;
    referenceNumber?: string;
    assetDetails?: string;
    vehicleNumber?: string;
  } | null;
  selectedDepartment?: string;
  stampMode?: boolean;
  onToggleStampMode?: (mode: boolean) => void;
  stampImage?: string | null;
  urlReferenceNumber?: string;
  urlAssetDetail?: string;
  cattleIntimationGenId?: string;
  companyGenId?: string;
  sheetStamps?: {
    [sheetId: number]: {
      visible: boolean;
      x: number;
      y: number;
      width: number;
      height: number;
    };
  };
  onAddStamp?: (
    sheetId: number,
    x: number,
    y: number,
    width: number,
    height: number
  ) => void;
  onRemoveStamp?: (sheetId: number) => void;
}

export interface EditorAreaHandle {
  handlePrint: () => void;
}

export const EditorArea = forwardRef<EditorAreaHandle, EditorAreaProps>(
  (
    {
      sheets,
      droppedItems,
      currentTool,
      onToolChange,
      onAddSheet,
      onDeleteSheet,
      onToggleLock,
      onMoveSheet,
      lockedSheets,
      onDrop,
      currentColor,
      onColorChange,
      showColorPicker,
      onShowColorPicker,
      showLayoutDropdown,
      onShowLayoutDropdown,
      galleryItems,
      onUndo,
      onRedo,
      canUndo,
      canRedo,
      onLayoutSelect,
      totalDraggedPhotos,
      totalDraggedDocuments,
      onRemovePhoto,
      sheetLayouts,
      drawnShapes,
      onAddShape,
      onUpdateShapes,
      onDeleteShape,
      activeTab,
      isGridView,
      onToggleGridView,
      surveyDetails,
      selectedDepartment,
      stampMode,
      onToggleStampMode,
      stampImage,
      urlReferenceNumber,
      urlAssetDetail,
      cattleIntimationGenId,
      companyGenId,
      sheetStamps,
      onAddStamp,
      onRemoveStamp,
    },
    ref
  ) => {
    const [zoomLevel, setZoomLevel] = useState(1.0);
    const containerRef = useRef<HTMLDivElement>(null);
    const [textBoxes, setTextBoxes] = useState<
      Array<{
        id: string;
        sheetId: number;
        x: number;
        y: number;
        text: string;
      }>
    >([]);
    const [showStampDropdown, setShowStampDropdown] = useState(false);
    const colorPickerRef = useRef<HTMLDivElement>(null);
    const layoutDropdownRef = useRef<HTMLDivElement>(null);
    const stampDropdownRef = useRef<HTMLDivElement>(null);

    const tools = [
      { id: "text", Icon: Type, label: "Text" },
      { id: "pen", Icon: Pen, label: "Pen" },
      { id: "arrow", Icon: ArrowRight, label: "Arrow" },
      { id: "circle", Icon: Circle, label: "Circle" },
      { id: "rectangle", Icon: Square, label: "Rectangle" },
    ];

    // Get Redux data for API calls
    const companyRegistration = useAppSelector(
      (state: RootState) => state.companyRegistration
    );

    // Helper function to convert base64 to Blob (same as FileMerge.tsx)
    const base64ToBlob = (base64: string, contentType: string = 'application/pdf'): Blob => {
      console.log('[EditorArea] Converting base64 to blob...');
      console.log('[EditorArea] Base64 length:', base64.length);
      console.log('[EditorArea] Content type:', contentType);

      const byteCharacters = atob(base64);
      const byteArrays: Uint8Array[] = [];

      for (let offset = 0; offset < byteCharacters.length; offset += 512) {
        const slice = byteCharacters.slice(offset, offset + 512);
        const byteNumbers = new Array(slice.length);

        for (let i = 0; i < slice.length; i++) {
          byteNumbers[i] = slice.charCodeAt(i);
        }

        const byteArray = new Uint8Array(byteNumbers);
        byteArrays.push(byteArray);
      }

      const blob = new Blob(byteArrays, { type: contentType });
      console.log('[EditorArea] Blob created, size:', blob.size, 'bytes');

      return blob;
    };

    const handlePrint = async () => {
      try {
        console.log(
          "[EditorArea] ========== STARTING PDF GENERATION AND UPLOAD =========="
        );

        // Get reference number from survey details or URL
        const referenceNo =
          surveyDetails?.referenceNumber || urlReferenceNumber;

        if (!referenceNo) {
          console.error("[EditorArea] No reference number available");
          toast.error("❌ Reference number is required to generate PDF");
          return;
        }

        console.log("[EditorArea] Reference number:", referenceNo);

        // Set zoom to 1.0 for PDF generation (no setTimeout needed)
        console.log("[EditorArea] Setting zoom to 1.0 for PDF generation...");
        const previousZoom = zoomLevel;
        setZoomLevel(1.0);

        // Step 1: Generate PDF
        console.log("[EditorArea] ========== STEP 1: GENERATING PDF ==========");
        const result = await generateAndUploadPDF(referenceNo, "document");
        setZoomLevel(previousZoom);

        if (!result) {
          console.error("[EditorArea] PDF generation failed");
          toast.error("❌ Failed to generate PDF. Please try again.");
          return;
        }

        console.log("[EditorArea] PDF generated successfully!");
        console.log("[EditorArea] Result:", result);

        // Download PDF locally
        downloadPDF(result.localDownloadUrl, result.fileName);

        // Step 2: Upload PDF to server using miscReportService
        console.log(
          "[EditorArea] ========== STEP 2: UPLOADING PDF TO SERVER =========="
        );
        console.log("[EditorArea] Creating blob for upload using base64ToBlob...");

        // Convert base64 to blob using the helper function
        const uploadBlob = base64ToBlob(result.base64String, "application/pdf");
        console.log(
          "[EditorArea] Upload blob created, size:",
          uploadBlob.size,
          "bytes"
        );

        // Create a File object from the Blob to ensure it has a name
        const fileToUpload = new File(
          [uploadBlob],
          "Photo_Wizard_Report.pdf",
          { type: "application/pdf" }
        );

        console.log("[EditorArea] Calling uploadFile API...");
        const uploadResponse = await miscReportService.uploadFile({
          file: fileToUpload,
          referenceNo: referenceNo,
          uploadType: "document",
        });

        console.log("[EditorArea] Upload response:", uploadResponse);

        if (!uploadResponse.uuid) {
          console.error("[EditorArea] Upload failed: No UUID in response");
          toast.error("❌ File upload failed. No UUID returned.");
          return;
        }

        const docUuid = uploadResponse.uuid;
        console.log("[EditorArea] PDF uploaded successfully! UUID:", docUuid);

        // Step 3: Submit final document
        console.log(
          "[EditorArea] ========== STEP 3: FINAL DOCUMENT SUBMISSION =========="
        );

        // Get current timestamp
        const currentTimestamp = new Date().toISOString();

        // Get companyGenId from Redux
        const genId = companyGenId || companyRegistration?.companyGenId || "";

        console.log("[EditorArea] Company Gen ID:", genId);
        console.log(
          "[EditorArea] Vehicle Number (Asset Detail):",
          urlAssetDetail || ""
        );
        console.log(
          "[EditorArea] Insurance Gen ID (Cattle Intimation Gen ID):",
          cattleIntimationGenId || ""
        );

        // Create submission payload
        const submissionPayload = {
          vehicleNumber: urlAssetDetail || "",
          companyGenId: genId,
          referenceNo: referenceNo,
          insurenceGenId: cattleIntimationGenId || "",
          action: "submit",
          documents: [
            {
              docUuid: docUuid,
              docName: "Photo_Wizard_Report.pdf",
              docType: "application/pdf",
              docUploadTime: currentTimestamp,
            },
          ],
        };

        console.log("[EditorArea] Submission payload:", submissionPayload);

        const submissionResponse =
          await miscReportService.finalDocumentSubmission(submissionPayload);

        console.log("[EditorArea] Submission response:", submissionResponse);

        if (
          submissionResponse.httpStatus === "SUCCESS" ||
          submissionResponse.message === "Success"
        ) {
          console.log("[EditorArea] ✅ Final document submitted successfully!");
          toast.success(
            "✅ PDF generated, uploaded, and submitted successfully!",
            {
              description: `UUID: ${docUuid}`,
              duration: 5000,
            }
          );
        } else {
          console.warn(
            "[EditorArea] Submission completed with status:",
            submissionResponse.httpStatus
          );
          // toast.warning(
          //   `⚠️ PDF uploaded but submission returned: ${submissionResponse.message}`
          // );
        }

        console.log("[EditorArea] ========== PDF WORKFLOW COMPLETED ==========");
      } catch (error) {
        console.error("[EditorArea] Error in PDF workflow:", error);
        toast.error("❌ An error occurred during PDF generation or submission");
      }
    };

    const colors = ["#ff0000", "#0000ff", "#00ff00"];

    const handleToolClick = (toolId: string) => {
      if (toolId === "pen") {
        onToolChange("pen");
        onShowColorPicker(!showColorPicker);
        onShowLayoutDropdown(false);
      } else if (toolId === "layout") {
        onToolChange(null);
        onShowColorPicker(false);
        onShowLayoutDropdown(false);
      } else {
        onToolChange(toolId);
        onShowColorPicker(false);
        onShowLayoutDropdown(false);
      }
    };

    const handleColorSelect = (color: string) => {
      onColorChange(color);
      onShowColorPicker(false);
    };

    const handleLayoutSelect = (layout: string, sheetId: number) => {
      const count = parseInt(layout);
      onLayoutSelect(count, sheetId);
    };

    useEffect(() => {
      const handleClickOutside = (e: MouseEvent) => {
        if (
          colorPickerRef.current &&
          !colorPickerRef.current.contains(e.target as Node) &&
          !(e.target as HTMLElement).closest('[data-tool="pen"]')
        ) {
          onShowColorPicker(false);
        }
        if (
          layoutDropdownRef.current &&
          !layoutDropdownRef.current.contains(e.target as Node) &&
          !(e.target as HTMLElement).closest('[data-tool="layout"]')
        ) {
          onShowLayoutDropdown(false);
        }
        if (
          stampDropdownRef.current &&
          !stampDropdownRef.current.contains(e.target as Node) &&
          !(e.target as HTMLElement).closest('[data-tool="stamp"]')
        ) {
          setShowStampDropdown(false);
        }
      };

      document.addEventListener("click", handleClickOutside);
      return () => document.removeEventListener("click", handleClickOutside);
    }, []);

    useImperativeHandle(ref, () => ({
      handlePrint,
    }));

    // Auto-fit zoom on mount and window resize
    useEffect(() => {
      const handleResize = () => {
        if (!containerRef.current || isGridView) return;

        const containerWidth = containerRef.current.offsetWidth;
        const padding =
          window.innerWidth < 640 ? 32 : window.innerWidth < 1024 ? 64 : 100;
        const availableWidth = containerWidth - padding;
        const a4WidthPx = 210 * 3.78; // 210mm in pixels at 96dpi (standard A4)

        const fitZoom = Math.min(
          0.85,
          Math.max(0.3, availableWidth / a4WidthPx)
        );

        // Only auto-scale down if the current zoom would cause overflow
        if (a4WidthPx * zoomLevel > availableWidth) {
          setZoomLevel(fitZoom);
        }
      };

      handleResize();
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }, [isGridView]);

    return (
      <div className="flex-1 flex flex-col bg-slate-100 overflow-hidden min-w-0">
        <div className="flex justify-center sticky top-0 z-50 flex-shrink-0 print:hidden bg-gradient-to-b from-sky-100 via-sky-50 to-sky-100 py-2 sm:py-3 md:py-4 px-2 sm:px-4 md:px-6 shadow-md border-b border-sky-200">
          <div className="flex items-center justify-between gap-1.5 sm:gap-2 md:gap-2.5 lg:gap-3 px-2 sm:px-3 md:px-4 lg:px-5 py-2 md:py-3 bg-gradient-to-br from-slate-50 via-white to-slate-50/80 rounded-xl md:rounded-2xl shadow-xl md:shadow-2xl border-2 border-slate-200/60 w-full max-w-[95%] xl:max-w-[800px] backdrop-blur-md relative">
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-indigo-400 to-transparent opacity-60" />

            <div className="flex items-center gap-1.5 sm:gap-2 md:gap-2.5 flex-1 min-w-0">
              <div className="hidden sm:block w-px h-8 md:h-10 bg-gradient-to-b from-transparent via-slate-300 to-transparent opacity-60 flex-shrink-0" />

              {/* Counter Display - Responsive */}
              <div className="flex items-center gap-1.5 sm:gap-2 md:gap-2.5 px-2 sm:px-3 md:px-3.5 py-2 md:py-2.5 bg-gradient-to-br from-white to-slate-50 border-2 border-slate-200 rounded-lg md:rounded-xl shadow-sm hover:shadow-md transition-all hover:border-slate-300 flex-shrink-0">
                {activeTab === "documents" ? (
                  <>
                    <div className="flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-lg md:rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-200 shadow-inner">
                      <FileText
                        className="text-emerald-700"
                        size={14}
                        strokeWidth={2.5}
                      />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] sm:text-xs font-medium text-slate-500 leading-none">
                        Docs
                      </span>
                      <span className="text-base md:text-lg font-bold text-slate-800 leading-none mt-0.5 sm:mt-1">
                        {totalDraggedDocuments}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded-lg md:rounded-xl bg-gradient-to-br from-indigo-100 to-indigo-200 shadow-inner">
                      <Image
                        className="text-indigo-700"
                        size={14}
                        strokeWidth={2.5}
                      />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] sm:text-xs font-medium text-slate-500 leading-none">
                        Photos
                      </span>
                      <span className="text-base md:text-lg font-bold text-slate-800 leading-none mt-0.5 sm:mt-1">
                        {totalDraggedPhotos}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Grid View Toggle - Responsive */}
              {onToggleGridView && (
                <>
                  <div className="hidden sm:block w-px h-8 md:h-10 bg-gradient-to-b from-transparent via-slate-300 to-transparent opacity-60 flex-shrink-0" />
                  <button
                    onClick={() => onToggleGridView(!isGridView)}
                    title={
                      isGridView ? "Switch to List View" : "Switch to Grid View"
                    }
                    draggable={false}
                    className={`px-2 sm:px-2.5 md:px-3.5 py-2 md:py-2.5 rounded-lg md:rounded-xl transition-all duration-200 flex items-center gap-1.5 sm:gap-2 border-2 group flex-shrink-0 ${isGridView
                      ? "bg-gradient-to-br from-purple-600 to-indigo-600 text-white border-purple-500 shadow-lg shadow-purple-300/50"
                      : "bg-white text-slate-700 border-slate-200 hover:border-purple-400 hover:bg-gradient-to-br hover:from-purple-50 hover:to-indigo-50 hover:shadow-md active:scale-95"
                      }`}
                  >
                    <Grid3x3
                      className="group-hover:rotate-90 transition-transform duration-300"
                      size={16}
                      strokeWidth={2.5}
                    />
                    <span className="font-semibold text-xs sm:text-sm">
                      {isGridView ? "List" : "Grid"}
                    </span>
                  </button>
                </>
              )}

              {/* Drawing Tools
            <div className="hidden sm:block w-px h-8 md:h-10 bg-gradient-to-b from-transparent via-slate-300 to-transparent opacity-60 flex-shrink-0" />

            <div className="hidden md:flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
              {tools.map(({ id, Icon, label }) => (
                <button
                  key={id}
                  onClick={() => handleToolClick(id)}
                  title={`${label} Tool`}
                  data-tool={id}
                  className={`p-2 sm:p-2.5 rounded-lg transition-all duration-200 group relative flex flex-col items-center ${
                    currentTool === id
                      ? "bg-indigo-600 text-white shadow-lg scale-105"
                      : "bg-white text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 active:scale-95"
                  }`}
                >
                  <Icon
                    size={16}
                    className={
                      currentTool === id
                        ? "scale-110"
                        : "group-hover:scale-110 transition-transform"
                    }
                  />
                  {currentTool === id && (
                    <span className="absolute -bottom-1 w-1 h-1 bg-white rounded-full" />
                  )}
                </button>
              ))}
            </div>

            <div className="hidden sm:block w-px h-8 md:h-10 bg-gradient-to-b from-transparent via-slate-300 to-transparent opacity-60 flex-shrink-0" />
            */}

              {/* Undo/Redo
            <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
              <button
                onClick={onUndo}
                disabled={!canUndo}
                title="Undo (Ctrl+Z)"
                className={`p-2 sm:p-2.5 rounded-lg transition-all border-2 ${
                  canUndo
                    ? "bg-white text-slate-700 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 active:scale-95 shadow-sm"
                    : "bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed opacity-50"
                }`}
              >
                <Undo size={16} />
              </button>
              <button
                onClick={onRedo}
                disabled={!canRedo}
                title="Redo (Ctrl+Y)"
                className={`p-2 sm:p-2.5 rounded-lg transition-all border-2 ${
                  canRedo
                    ? "bg-white text-slate-700 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 active:scale-95 shadow-sm"
                    : "bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed opacity-50"
                }`}
              >
                <Redo size={16} />
              </button>
            </div>
            */}
            </div>

            {/* Right Side Actions - Responsive */}
            <div className="flex items-center gap-1.5 sm:gap-2 md:gap-2.5 relative flex-shrink-0">
              {/* Stamp Button - Responsive */}
              {onToggleStampMode && stampImage && (
                <>
                  <div className="relative">
                    <button
                      data-tool="stamp"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowStampDropdown(!showStampDropdown);
                        onToggleStampMode(!stampMode);
                      }}
                      title={
                        stampMode ? "Exit Stamp Mode" : "Apply Stamp to Sheets"
                      }
                      draggable={false}
                      className={`px-2 sm:px-2.5 md:px-3.5 py-2 md:py-2.5 rounded-lg md:rounded-xl transition-all duration-200 flex items-center gap-1.5 sm:gap-2 border-2 shadow-lg relative group ${stampMode
                        ? "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-emerald-500 shadow-emerald-300/50 scale-105"
                        : "bg-gradient-to-br from-rose-700 to-rose-800 text-white border-rose-600 hover:from-rose-800 hover:to-rose-900 hover:shadow-rose-300/50 active:scale-95"
                        }`}
                    >
                      <Stamp
                        className={
                          stampMode
                            ? "animate-bounce"
                            : "group-hover:rotate-12 transition-transform"
                        }
                        size={16}
                        strokeWidth={2.5}
                      />
                      <span className="font-semibold text-xs sm:text-sm">
                        Stamp
                      </span>
                      {sheetStamps &&
                        Object.values(sheetStamps).filter((s) => s.visible)
                          .length > 0 && (
                          <span className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 px-1 sm:px-1.5 py-0.5 bg-white text-rose-900 rounded-full text-[10px] sm:text-xs font-bold border-2 border-rose-700 shadow-md min-w-[18px] sm:min-w-[20px] text-center">
                            {
                              Object.values(sheetStamps).filter(
                                (s) => s.visible
                              ).length
                            }
                          </span>
                        )}
                    </button>

                    {/* Stamp Dropdown - Responsive */}
                    {showStampDropdown && stampMode && (
                      <div
                        ref={stampDropdownRef}
                        className="absolute top-full right-0 mt-2 bg-white rounded-xl shadow-2xl border-2 border-slate-200 z-[100] w-48 sm:w-56 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div
                          onClick={() => {
                            if (onAddStamp) {
                              const mmToPx = (mm: number) => (mm * 96) / 25.4;
                              const sheetWidthPx = mmToPx(210);
                              const sheetHeightPx = mmToPx(297);
                              const stampWidth = mmToPx(40);
                              const stampHeight = mmToPx(26.67);
                              const marginBottom = mmToPx(5);

                              const defaultX = (sheetWidthPx - stampWidth) / 2;
                              const defaultY =
                                sheetHeightPx - marginBottom - stampHeight;

                              sheets.forEach((sheetId) => {
                                onAddStamp(
                                  sheetId,
                                  defaultX,
                                  defaultY,
                                  stampWidth,
                                  stampHeight
                                );
                              });
                            }
                            setShowStampDropdown(false);
                          }}
                          className="px-3 sm:px-4 py-2.5 sm:py-3.5 cursor-pointer hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 text-xs sm:text-sm font-semibold text-slate-700 hover:text-blue-700 transition-all flex items-center gap-2 sm:gap-3 border-b border-slate-100 group"
                        >
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-colors shadow-sm">
                            <Download
                              className="rotate-180 text-blue-600"
                              size={14}
                              strokeWidth={2.5}
                            />
                          </div>
                          <span className="text-xs sm:text-sm">
                            Apply to All Sheets
                          </span>
                        </div>

                        <div
                          onClick={() => {
                            if (onRemoveStamp) {
                              sheets.forEach((sheetId) => {
                                onRemoveStamp(sheetId);
                              });
                            }
                            setShowStampDropdown(false);
                          }}
                          className="px-3 sm:px-4 py-2.5 sm:py-3.5 cursor-pointer hover:bg-gradient-to-r hover:from-red-50 hover:to-rose-50 text-xs sm:text-sm font-semibold text-slate-700 hover:text-red-700 transition-all flex items-center gap-2 sm:gap-3 group"
                        >
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-red-100 flex items-center justify-center group-hover:bg-red-200 transition-colors shadow-sm">
                            <X
                              className="text-red-600"
                              size={14}
                              strokeWidth={2.5}
                            />
                          </div>
                          <span className="text-xs sm:text-sm">
                            Clear All Stamps
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="hidden sm:block w-px h-8 md:h-10 bg-gradient-to-b from-transparent via-slate-300 to-transparent opacity-60" />
                </>
              )}

              {/* Print Button - Responsive */}
              <button
                onClick={handlePrint}
                title="Print All Sheets (Ctrl+P)"
                draggable={false}
                className="px-2 sm:px-3 md:px-4 py-2 md:py-2.5 rounded-lg md:rounded-xl transition-all duration-200 flex items-center gap-1.5 sm:gap-2 md:gap-2.5 border-2 shadow-lg group bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-emerald-500 hover:from-emerald-600 hover:to-emerald-700 hover:shadow-xl hover:shadow-emerald-300/50 active:scale-95"
              >
                <Printer
                  className="group-hover:scale-110 transition-transform"
                  size={16}
                  strokeWidth={2.5}
                />
                <span className="font-bold text-xs sm:text-sm">Print</span>
              </button>

              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-xl border border-slate-200 ml-2 group hover:border-indigo-300 transition-all">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Zoom
                </span>
                <input
                  type="range"
                  min="0.3"
                  max="1.0"
                  step="0.05"
                  value={zoomLevel}
                  onChange={(e) => setZoomLevel(parseFloat(e.target.value))}
                  className="w-20 sm:w-24 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 hover:accent-indigo-500"
                />
                <span className="text-[11px] font-bold text-indigo-700 min-w-[35px] text-right">
                  {Math.round(zoomLevel * 100)}%
                </span>
              </div>
            </div>
          </div>

          {showColorPicker && (
            <div
              ref={colorPickerRef}
              className="absolute top-14 sm:top-16 bg-white rounded-lg md:rounded-xl shadow-xl md:shadow-2xl border-2 border-slate-200 p-2 sm:p-3 z-[100] flex gap-2 sm:gap-2.5 animate-in fade-in slide-in-from-top-2 duration-200"
              style={{
                left: "50%",
                transform: "translateX(-50%)",
              }}
            >
              <div className="text-[10px] sm:text-xs font-semibold text-slate-600 mr-1 flex items-center">
                Color:
              </div>
              {colors.map((color) => (
                <button
                  key={color}
                  onClick={() => handleColorSelect(color)}
                  className={`w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 rounded-lg cursor-pointer border-2 sm:border-3 shadow-md hover:scale-125 active:scale-95 transition-all duration-200 relative group ${currentColor === color
                    ? "ring-3 sm:ring-4 ring-slate-900 ring-offset-2 scale-110"
                    : "hover:ring-2 hover:ring-slate-400 hover:ring-offset-1"
                    }`}
                  style={{ background: color }}
                  title={`Select ${color}`}
                >
                  {currentColor === color && (
                    <span className="absolute inset-0 flex items-center justify-center text-white text-base sm:text-lg">
                      ✓
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {showLayoutDropdown && (
            <div
              ref={layoutDropdownRef}
              className="absolute top-14 sm:top-16 bg-white rounded-lg md:rounded-xl shadow-xl md:shadow-2xl border-2 border-slate-200 p-2 z-[100] w-40 sm:w-44 animate-in fade-in slide-in-from-top-2 duration-200"
              style={{
                left: "50%",
                transform: "translateX(-50%)",
              }}
            >
              {activeTab === "documents"
                ? ["1", "2", "4"].map((num) => (
                  <div
                    key={num}
                    onClick={() => handleLayoutSelect(num, 1)}
                    className="px-3 sm:px-4 py-2 sm:py-2.5 cursor-pointer rounded-lg hover:bg-gradient-to-r hover:from-emerald-50 hover:to-emerald-100 text-xs sm:text-sm font-semibold text-slate-700 hover:text-emerald-700 transition-all flex items-center justify-between group"
                  >
                    <span>
                      {num} {num === "1" ? "Doc" : "Docs"}
                    </span>
                    <FileText
                      className="text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity"
                      size={14}
                      strokeWidth={2.5}
                    />
                  </div>
                ))
                : ["8", "6", "4", "2"].map((num) => (
                  <div
                    key={num}
                    onClick={() => handleLayoutSelect(num, 1)}
                    className="px-3 sm:px-4 py-2 sm:py-2.5 cursor-pointer rounded-lg hover:bg-gradient-to-r hover:from-indigo-50 hover:to-indigo-100 text-xs sm:text-sm font-semibold text-slate-700 hover:text-indigo-700 transition-all flex items-center justify-between group"
                  >
                    <span>{num} Photos</span>
                    <Image
                      className="text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"
                      size={14}
                      strokeWidth={2.5}
                    />
                  </div>
                ))}
            </div>
          )}
        </div>

        {isGridView ? (
          <div className="flex-1 overflow-y-auto px-8 sm:px-12 md:px-20 lg:px-24 xl:px-32 py-8 sm:py-10 md:py-12 bg-gradient-to-br from-slate-100 to-slate-200 print:hidden">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-8 sm:gap-10 md:gap-12 lg:gap-16 auto-rows-min max-w-7xl mx-auto">
              {sheets.map((sheetId, index) => (
                <div
                  key={`grid-sheet-${sheetId}`}
                  className="relative group cursor-pointer"
                  onClick={() => {
                    if (onToggleGridView) {
                      onToggleGridView(false);
                      setTimeout(() => {
                        document
                          .getElementById(`sheet-${sheetId}`)
                          ?.scrollIntoView({
                            behavior: "smooth",
                            block: "center",
                          });
                      }, 100);
                    }
                  }}
                >
                  <div className="absolute -top-2 sm:-top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-lg z-10 group-hover:scale-110 transition-transform">
                    Sheet {index + 1}
                  </div>

                  <div
                    className="relative overflow-hidden rounded-lg sm:rounded-xl border-2 sm:border-4 border-slate-300 shadow-xl sm:shadow-2xl hover:border-indigo-500 hover:shadow-indigo-200 transition-all duration-300 bg-white"
                    style={{
                      width: "100%",
                      paddingBottom: "141.42%",
                    }}
                  >
                    <div
                      className="absolute inset-0"
                      style={{
                        transform: "scale(0.28)",
                        transformOrigin: "top left",
                        width: "210mm",
                        height: "297mm",
                      }}
                    >
                      <SheetCanvas
                        sheetId={sheetId}
                        sheetNumber={index + 1}
                        droppedItems={droppedItems.filter(
                          (item) => item.sheetId === sheetId
                        )}
                        isLocked={true}
                        onAddSheet={() => { }}
                        onDeleteSheet={() => { }}
                        onToggleLock={() => { }}
                        onMoveUp={() => { }}
                        onMoveDown={() => { }}
                        canMoveUp={false}
                        canMoveDown={false}
                        canDelete={false}
                        onDrop={() => { }}
                        currentTool={null}
                        currentColor={currentColor}
                        galleryItems={galleryItems}
                        textBoxes={textBoxes.filter(
                          (tb) => tb.sheetId === sheetId
                        )}
                        onAddTextBox={() => { }}
                        selectedLayout={sheetLayouts[sheetId] || null}
                        onRemovePhoto={() => { }}
                        onLayoutSelect={() => { }}
                        drawnShapes={drawnShapes.filter(
                          (s) => s.sheetId === sheetId
                        )}
                        onAddShape={() => { }}
                        onUpdateShapes={() => { }}
                        onDeleteShape={() => { }}
                        activeTab={activeTab}
                        surveyDetails={surveyDetails}
                        selectedDepartment={selectedDepartment}
                        stampMode={stampMode}
                        onToggleStampMode={onToggleStampMode}
                        stampImage={stampImage}
                        sheetStamps={sheetStamps}
                        onAddStamp={onAddStamp}
                        onRemoveStamp={onRemoveStamp}
                        urlReferenceNumber={urlReferenceNumber}
                        urlAssetDetail={urlAssetDetail}
                      />
                    </div>
                  </div>

                  <div className="absolute inset-0 bg-indigo-600 bg-opacity-0 group-hover:bg-opacity-10 rounded-lg sm:rounded-xl transition-all duration-300 flex items-center justify-center pointer-events-none">
                    <span className="opacity-0 group-hover:opacity-100 bg-white text-indigo-600 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold shadow-lg transform scale-0 group-hover:scale-100 transition-all duration-300">
                      Click to View
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 sm:mt-8 text-center text-slate-600">
              <p className="text-xs sm:text-sm font-medium">
                Grid View - {sheets.length} sheet
                {sheets.length !== 1 ? "s" : ""} | Click any sheet to edit
              </p>
            </div>
          </div>
        ) : (
          <div
            ref={containerRef}
            className="flex-1 overflow-y-auto px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 py-4 pt-52 flex flex-col items-center gap-1 sm:gap-2 bg-sky-100"
          >
            {sheets.map((sheetId, index) => {
              const isLastSheet = index === sheets.length - 1;
              return (
                <div
                  key={`wrapper-${sheetId}`}
                  className={`sheet-print-wrapper ${isLastSheet ? "" : "mb-2"
                    } w-full flex justify-center overflow-visible`}
                  style={{
                    height: "297mm",
                  }}
                >
                  <div
                    id={`sheet-${sheetId}`}
                    className="origin-top overflow-visible"
                    style={{
                      width: "210mm",
                      height: "297mm",
                      transform: `scale(${zoomLevel})`,
                      flexShrink: 0,
                    }}
                  >
                    <SheetCanvas
                      sheetId={sheetId}
                      sheetNumber={index + 1}
                      droppedItems={droppedItems.filter(
                        (item) => item.sheetId === sheetId
                      )}
                      isLocked={lockedSheets.has(sheetId)}
                      onAddSheet={() => onAddSheet(sheetId)}
                      onDeleteSheet={() => onDeleteSheet(sheetId)}
                      onToggleLock={() => onToggleLock(sheetId)}
                      onMoveUp={() => onMoveSheet(sheetId, "up")}
                      onMoveDown={() => onMoveSheet(sheetId, "down")}
                      canMoveUp={index > 0}
                      canMoveDown={index < sheets.length - 1}
                      canDelete={sheets.length > 1}
                      onDrop={onDrop}
                      currentTool={currentTool}
                      currentColor={currentColor}
                      galleryItems={galleryItems}
                      textBoxes={textBoxes.filter(
                        (tb) => tb.sheetId === sheetId
                      )}
                      onAddTextBox={(x, y) => {
                        if (currentTool === "text") {
                          setTextBoxes([
                            ...textBoxes,
                            {
                              id: `text-${Date.now()}`,
                              sheetId,
                              x,
                              y,
                              text: "Type here...",
                            },
                          ]);
                        }
                      }}
                      selectedLayout={sheetLayouts[sheetId] || null}
                      onRemovePhoto={onRemovePhoto}
                      onLayoutSelect={(layout) =>
                        handleLayoutSelect(layout.toString(), sheetId)
                      }
                      drawnShapes={drawnShapes.filter(
                        (s) => s.sheetId === sheetId
                      )}
                      onAddShape={onAddShape}
                      onUpdateShapes={onUpdateShapes}
                      onDeleteShape={onDeleteShape}
                      activeTab={activeTab}
                      surveyDetails={surveyDetails}
                      selectedDepartment={selectedDepartment}
                      stampMode={stampMode}
                      onToggleStampMode={onToggleStampMode}
                      stampImage={stampImage}
                      sheetStamps={sheetStamps}
                      onAddStamp={onAddStamp}
                      onRemoveStamp={onRemoveStamp}
                      urlReferenceNumber={urlReferenceNumber}
                      urlAssetDetail={urlAssetDetail}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }
);

EditorArea.displayName = "EditorArea";