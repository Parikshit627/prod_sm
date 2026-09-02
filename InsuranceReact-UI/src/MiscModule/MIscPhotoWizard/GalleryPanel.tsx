/**
 * GalleryPanel Component
 * Left sidebar containing photo and document galleries:
 * - Tabbed interface (Photos/Documents)
 * - Category filtering (Initial, Intermediate, Complete, Spot)
 * - Drag-and-drop source for sheet placement
 * - "Used" tag indicator for placed photos
 * - 4:3 aspect ratio thumbnails
 */
import { useState } from "react";
import type { GalleryItem } from "../../App";
import { ImageWithFallback } from "../../components/figma/ImageWithFallback";
import type { Department } from "./config/nomenclature";
import {
  Image as ImageIcon,
  FileText,
  Video as VideoIcon,
  Eye,
  Download,
  Trash2,
  Upload,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface GalleryPanelProps {
  activeTab: "photos" | "documents";
  onTabChange: (tab: "photos" | "documents") => void;
  items: GalleryItem[];
  width: number;
  onUpload?: () => void;
  usedPhotoIds: Set<string>;
  selectedForAI: Set<string>;
  onSelectForAI: (id: string) => void;
  photoCount: number;
  documentCount: number;
  department: Department;
  onUpdateItemName: (id: string, customName: string) => void;
  onUpdateItemCategory: (
    id: string,
    category: "spot" | "ini" | "int" | "com",
  ) => void;
  isGridView: boolean;
  onToggleGridView: (isGrid: boolean) => void;
  isLoading?: boolean;
  // Pagination
  currentPage: number;
  hasNextPage: boolean;
  onPreviousPage: () => void;
  onNextPage: () => void;
  onDeleteFile: (uuid: string, type: "images" | "documents") => void; // ✅ ADD THIS
  onDeleteItem: (id: string) => void;
  onDownloadItem: (item: GalleryItem) => void;
  selectedItems: string[];
  setSelectedItems: React.Dispatch<React.SetStateAction<string[]>>;
  onPreviewItem: (item: GalleryItem) => void;
}

export function GalleryPanel({
  activeTab,
  onTabChange,
  items,
  width,
  onUpload,
  currentPage,
  hasNextPage,
  onPreviousPage,
  onNextPage,

  usedPhotoIds = new Set(), // Add default value
  photoCount,
  documentCount,
  onDeleteFile,
  onDeleteItem,
  onDownloadItem,
  selectedItems,
  setSelectedItems,
  isLoading = false,
  onPreviewItem,
}: GalleryPanelProps) {
  const [searchQuery] = useState("");
  const [selectedCategory] = useState<
    "all" | "initial" | "intermediate" | "complete" | "spot"
  >("all");

  const filteredItems = items.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  /**
   * Handle drag start for photo/document items
   */
  const handleDragStart = (e: React.DragEvent, item: GalleryItem) => {
    if (usedPhotoIds.has(item.id)) {
      e.preventDefault();
      return;
    }

    e.dataTransfer.effectAllowed = "copy";
    const dataString = JSON.stringify(item);
    e.dataTransfer.setData("text/plain", dataString);
  };

  /**
   * Handle viewing PDF in new tab
   */
  const handleViewPDF = (item: GalleryItem) => {
    console.log("[GalleryPanel] Opening PDF in new tab:", item.name);
    console.log("[GalleryPanel] PDF URL:", item.imageUrl);

    if (!item.imageUrl) {
      console.error("[GalleryPanel] No imageUrl available for PDF:", item.name);
      return;
    }

    try {
      // Check if it's a base64 data URL
      if (item.imageUrl.startsWith("data:")) {
        console.log("[GalleryPanel] Processing base64 data URL...");

        // Extract base64 data from data URL
        const base64Data = item.imageUrl.includes("base64,")
          ? item.imageUrl.split("base64,")[1]
          : item.imageUrl;

        console.log("[GalleryPanel] Base64 data length:", base64Data.length);

        // Decode base64 to binary
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: "application/pdf" });

        console.log("[GalleryPanel] Blob created, size:", blob.size, "bytes");

        // Create URL and open in new tab
        const url = URL.createObjectURL(blob);
        window.open(url, "_blank");

        console.log("[GalleryPanel] PDF opened in new tab:", item.name);

        // Clean up the URL after a delay
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else {
        // If it's already a blob URL or regular URL, just open it
        console.log("[GalleryPanel] Opening blob/regular URL directly");
        window.open(item.imageUrl, "_blank");
        console.log("[GalleryPanel] PDF opened successfully");
      }
    } catch (error) {
      console.error("[GalleryPanel] Error opening PDF:", error);
      if (error instanceof Error) {
        console.error("[GalleryPanel] Error message:", error.message);
      }
    }
  };

  return (
    <div
      className="h-full flex flex-col bg-white shadow-xl overflow-hidden flex-shrink-0 w-full lg:w-auto px-1.5 py-1 sm:px-2 sm:py-1.5 md:px-2.5 md:py-2"
      style={{ width: `${width}px` }}
    >
      {/* Tabs */}
      <div className="flex gap-1 py-1 sm:gap-1.5 sm:py-1.5 md:gap-2 md:py-2 bg-gradient-to-r from-slate-50 to-slate-100">
        <button
          onClick={() => onTabChange("photos")}
          className={`flex-1 py-1.5 text-[9px] sm:py-2 sm:text-[10px] md:py-2.5 md:text-xs rounded-lg transition-all duration-200 ${
            activeTab === "photos"
              ? "text-white bg-gradient-to-br from-indigo-600 to-purple-600"
              : "text-slate-700 bg-white"
          }`}
        >
          <span className="flex items-center justify-center gap-1 font-bold">
            <ImageIcon className="w-3 h-3 md:w-3.5 md:h-3.5" />
            PHOTOS
            <span className="px-1.5 py-0.5 text-[9px] rounded-full ml-0.5 bg-white/20 text-white">
              {photoCount}
            </span>
          </span>
        </button>

        <button
          onClick={() => onTabChange("documents")}
          className={`flex-1 py-1.5 text-[9px] sm:py-2 sm:text-[10px] md:py-2.5 md:text-xs rounded-lg transition-all duration-200 ${
            activeTab === "documents"
              ? "text-white bg-gradient-to-br from-emerald-600 to-teal-600"
              : "text-slate-700 bg-white"
          }`}
        >
          <span className="flex items-center justify-center gap-1 font-bold">
            <FileText className="w-3 h-3 md:w-3.5 md:h-3.5" />
            DOCS
            <span className="px-1.5 py-0.5 text-[9px] rounded-full ml-0.5 bg-white/20 text-white">
              {documentCount}
            </span>
          </span>
        </button>
      </div>

      <div className="p-2">
        <button
          onClick={onUpload}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 mb-2 bg-purple-600 hover:bg-purple-700 text-white rounded-md transition-all text-xs font-bold duration-100"
        >
          <Upload className="w-4 h-4" />
          Upload
        </button>
        <button
          onClick={() => {
            items
              .filter((item) => selectedItems.includes(item.id))
              .forEach((item) => onDownloadItem(item));
          }}
          disabled={selectedItems.length === 0}
          className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-2 rounded text-xs font-bold"
        >
          Download Selected
        </button>
      </div>
      {/* Gallery Grid */}
      <div
        className={`flex-1 py-1 sm:py-1.5 md:py-2 overflow-y-auto ${
          activeTab === "photos"
            ? "bg-gradient-to-br from-[#f0f8ff] to-[#e8f4ff]"
            : "bg-gradient-to-br from-[#f0fdf4] to-[#dcfce7]"
        }`}
      >
        <div className="grid grid-cols-2 gap-2 px-1">
          {isLoading ? (
            Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="rounded-md bg-slate-200 aspect-[4/3]" />
              </div>
            ))
          ) : filteredItems.length > 0 ? (
            filteredItems.map((item) => {
              const isUsed = usedPhotoIds.has(item.id);
              const aspectRatio = activeTab === "documents" ? "5/7" : "4/3";

              return (
                <div key={item.id} className="flex flex-col gap-1 group">
                  <div
                    draggable={!isUsed}
                    onDragStart={(e) => handleDragStart(e, item)}
                    className={`rounded-md overflow-hidden border-2 transition-all relative ${
                      isUsed
                        ? "border-green-500 opacity-60 cursor-not-allowed"
                        : "border-transparent cursor-move hover:shadow-md"
                    }`}
                    style={{ aspectRatio }}
                  >
                    {/* ❌ DELETE BUTTON (TOP RIGHT) */}
                    {/* {(item as any).uuid && ( */}
                    {/* <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteFile(
                            (item as any).uuid,
                            activeTab === "documents" ? "documents" : "images"
                          );
                        }}
                        className="absolute top-1 right-1 z-[9999] bg-black/80 hover:bg-red-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs shadow-lg"
                      >
                        ✕
                      </button> */}
                    {/* )} */}

                    {/* ✅ USED TAG (TOP LEFT) */}
                    {isUsed && (
                      <div className="absolute top-1 left-1 text-[7px] px-1 py-0.5 bg-green-600 text-white rounded z-10 font-bold">
                        ✓ USED
                      </div>
                    )}
                    {/* CHECKBOX */}
                    <input
                      type="checkbox"
                      checked={selectedItems.includes(item.id)}
                      onChange={() => {
                        setSelectedItems((prev) =>
                          prev.includes(item.id)
                            ? prev.filter((id) => id !== item.id)
                            : [...prev, item.id],
                        );
                      }}
                      className="absolute top-1 left-1 z-20 w-4 h-4"
                    />
                    {/* ACTION BUTTONS */}
                    <div className="absolute bottom-1 right-1 z-20 flex gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onPreviewItem(item);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white p-1 rounded"
                      >
                        <Eye className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDownloadItem(item);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white p-1 rounded"
                      >
                        <Download className="w-3 h-3" />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteItem(item.id);
                        }}
                        className="bg-red-600 hover:bg-red-700 text-white p-1 rounded"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>

                    {/* PREVIEW */}
                    {item.type === "video" ? (
                      <div className="w-full h-full flex items-center justify-center bg-purple-100">
                        <VideoIcon className="text-purple-600 w-6 h-6" />
                      </div>
                    ) : item.imageUrl ? (
                      activeTab === "documents" && (item as any).isPDF ? (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-amber-100 relative">
                          <FileText className="text-amber-700 w-8 h-8" />

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleViewPDF(item);
                            }}
                            className="mt-1 text-[10px] bg-amber-600 text-white px-2 py-1 rounded"
                          >
                            VIEW
                          </button>
                        </div>
                      ) : (
                        <ImageWithFallback
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      )
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-200">
                        <FileText className="text-slate-400 w-6 h-6" />
                      </div>
                    )}
                  </div>

                  {activeTab === "documents" && (
                    <div className="text-[10px] text-slate-600 truncate px-1">
                      {item.name}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="col-span-2 text-center text-slate-400 py-10">
              No {activeTab} available
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 px-2 py-2 border-t bg-white">
        <button
          type="button"
          onClick={onPreviousPage}
          disabled={currentPage === 0 || isLoading}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-200 hover:bg-slate-300 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Previous
        </button>

        <span className="text-xs font-semibold text-slate-600">
          Page {currentPage + 1}
        </span>

        <button
          type="button"
          onClick={onNextPage}
          disabled={!hasNextPage || isLoading}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-200 hover:bg-slate-300 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Next
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
