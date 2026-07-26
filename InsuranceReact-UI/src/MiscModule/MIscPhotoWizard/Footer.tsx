import { Upload, FileDown, ClipboardList } from "lucide-react";
import { useState } from "react";
import type { GalleryItem } from "../../App";
import { ReelViewer } from "./ReelViewer";
// import reelIcon from "figma:asset/fba2b491fc5bda4a3b479790ad6275b577467d9e.png";

interface FooterProps {
  onUpload: () => void;
  onDownloadPDF?: () => void;
  onSurveyDetails?: () => void;
  photoItems?: GalleryItem[];
  documentItems?: GalleryItem[];
  activeGalleryTab?: "photos" | "documents";
}

export function Footer({
  onUpload,
  onDownloadPDF,
  onSurveyDetails,
  photoItems = [],
  documentItems = [],
  activeGalleryTab = "photos",
}: FooterProps) {
  const [isReelOpen, setIsReelOpen] = useState(false);

  return (
    <>
      <div className="h-[45px] bg-black flex items-center px-5 text-[#ffd96b] justify-between flex-shrink-0">
        {/* Left Section - Reel & Upload */}
        <div className="flex items-center gap-2.5">
          {/* Reel Viewer Button */}
          <button
            onClick={() => setIsReelOpen(true)}
            title="Open Reel Viewer"
            className="group relative w-11 h-11 bg-gradient-to-br from-gray-900 via-gray-800 to-black rounded-lg flex items-center justify-center hover:shadow-2xl transition-all duration-300 active:scale-95 border-2 border-yellow-500/40 hover:border-yellow-400/60 overflow-visible shadow-[0_0_20px_rgba(255,217,107,0.3),inset_0_1px_2px_rgba(255,255,255,0.1)]"
          >
            {/* Animated glow backdrop */}
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/20 to-orange-500/10 rounded-lg blur-sm group-hover:blur-md transition-all duration-300" />

            {/* <img
              src={reelIcon}
              alt="Reel"
              className="relative w-7 h-7 transition-all duration-300 group-hover:scale-125 group-hover:rotate-[360deg] z-10 brightness-[1.3] contrast-[1.2] saturate-[1.3] [image-rendering:crisp-edges]"
              style={{
                filter:
                  "drop-shadow(0 0 12px rgba(255, 217, 107, 0.9)) drop-shadow(0 0 24px rgba(255, 217, 107, 0.6)) drop-shadow(0 0 36px rgba(255, 165, 0, 0.4))",
              }}
            /> */}

            {/* Pulsing glow ring */}
            <div className="absolute inset-0 rounded-lg border-2 border-yellow-400/0 group-hover:border-yellow-400/50 transition-all duration-300 animate-pulse shadow-[0_0_30px_rgba(255,217,107,0.5)]" />
          </button>

          <button
            onClick={onUpload}
            title="Upload Files"
            className="w-9 h-9 bg-[#2c0066] text-white rounded-md flex items-center justify-center hover:bg-[#3a0080] hover:shadow-md transition-all active:scale-95"
          >
            <Upload size={16} />
          </button>
        </div>

        {/* Center Section - Survey Details */}
        <div className="flex items-center">
          {onSurveyDetails && (
            <button
              onClick={onSurveyDetails}
              className="flex items-center gap-2.5 px-5 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg hover:from-amber-600 hover:to-orange-600 hover:shadow-lg transition-all text-sm font-semibold active:scale-95 border-2 border-amber-600"
              title="Survey Details Form"
            >
              <ClipboardList size={18} />
              <span>Survey-Details</span>
            </button>
          )}
        </div>

        {/* Right Section - Share & Download PDF */}
        <div className="flex gap-2.5 mr-[1in]">
          {onDownloadPDF && (
            <button
              onClick={onDownloadPDF}
              title="Download PDF"
              className="flex items-center gap-2 px-4 py-2 bg-[#2c0066] text-white rounded-lg hover:bg-[#3a0080] hover:shadow-lg transition-all text-sm font-medium active:scale-95"
            >
              <FileDown size={18} />
              <span>Download PDF</span>
            </button>
          )}
        </div>
      </div>

      {/* Reel Viewer Component */}
      <ReelViewer
        isOpen={isReelOpen}
        onClose={() => setIsReelOpen(false)}
        items={[...photoItems, ...documentItems]}
        initialTab={activeGalleryTab}
        photoItems={photoItems}
        documentItems={documentItems}
      />
    </>
  );
}