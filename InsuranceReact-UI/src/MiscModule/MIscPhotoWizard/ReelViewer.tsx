/**
 * ReelViewer Component - 2025 Enhanced Edition
 * 
 * Modern cinema reel viewer for photos and documents:
 * - Draggable & Resizable popup preview
 * - No auto-play - manual control only
 * - Tab switching between PHOTOS and DOCUMENTS
 * - Cinema film strip aesthetic with thumbnails
 * - Zoom controls and repositioning
 * - Professional UI with modern React patterns
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { X, Image as ImageIcon, FileText, Play, ZoomIn, ZoomOut, Move, Maximize2, Minimize2, ChevronLeft, ChevronRight } from 'lucide-react';
import type { GalleryItem } from '../../App';
import { ImageWithFallback } from '../../components/figma/ImageWithFallback';

interface ReelViewerProps {
  isOpen: boolean;
  onClose: () => void;
  items: GalleryItem[];
  initialTab: 'photos' | 'documents';
  photoItems: GalleryItem[];
  documentItems: GalleryItem[];
}

export function ReelViewer({ isOpen, onClose, items, initialTab, photoItems, documentItems }: ReelViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'photos' | 'documents'>(initialTab);
  const [showPreview, setShowPreview] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  // Draggable & Resizable state - Modern React 2025 patterns
  const [popupPosition, setPopupPosition] = useState({ x: 50, y: 20 });
  const [popupSize, setPopupSize] = useState({ width: 1400, height: 900 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeDirection, setResizeDirection] = useState<string>('');
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });

  const popupRef = useRef<HTMLDivElement>(null);

  // Get current items based on active tab
  const currentItems = activeTab === 'photos' ? photoItems : documentItems;

  // Reset index when switching tabs
  useEffect(() => {
    setCurrentIndex(0);
  }, [activeTab]);

  // Navigation handlers for Previous/Next - MUST be defined before keyboard useEffect
  const handlePrevious = useCallback(() => {
    setCurrentIndex(prev => (prev > 0 ? prev - 1 : currentItems.length - 1));
    setZoomLevel(1);
  }, [currentItems.length]);

  const handleNext = useCallback(() => {
    setCurrentIndex(prev => (prev < currentItems.length - 1 ? prev + 1 : 0));
    setZoomLevel(1);
  }, [currentItems.length]);

  // Keyboard navigation - Modern 2025 pattern with Arrow Keys
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Only handle arrows when preview is showing
      if (showPreview) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handlePrevious();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleNext();
        } else if (e.key === 'Escape') {
          setShowPreview(false);
          setZoomLevel(1);
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, showPreview, onClose, handlePrevious, handleNext]);

  // Drag handlers - useCallback for performance
  const handleDragStart = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.no-drag')) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - popupPosition.x, y: e.clientY - popupPosition.y });
  }, [popupPosition]);

  const handleDragMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();

    const newX = Math.max(0, Math.min(e.clientX - dragStart.x, window.innerWidth - popupSize.width));
    const newY = Math.max(0, Math.min(e.clientY - dragStart.y, window.innerHeight - popupSize.height - 200));

    setPopupPosition({ x: newX, y: newY });
  }, [isDragging, dragStart, popupSize]);

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Resize handlers - Modern 2025 pattern with 8-directional resize
  const handleResizeStart = useCallback((e: React.MouseEvent, direction: string) => {
    e.stopPropagation();
    setIsResizing(true);
    setResizeDirection(direction);
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width: popupSize.width,
      height: popupSize.height
    });
  }, [popupSize]);

  const handleResizeMove = useCallback((e: MouseEvent) => {
    if (!isResizing) return;
    e.preventDefault();

    const deltaX = e.clientX - resizeStart.x;
    const deltaY = e.clientY - resizeStart.y;

    let newWidth = popupSize.width;
    let newHeight = popupSize.height;
    let newX = popupPosition.x;
    let newY = popupPosition.y;

    // Handle different resize directions
    if (resizeDirection.includes('e')) {
      newWidth = Math.max(400, Math.min(resizeStart.width + deltaX, window.innerWidth - popupPosition.x));
    }
    if (resizeDirection.includes('s')) {
      newHeight = Math.max(300, Math.min(resizeStart.height + deltaY, window.innerHeight - popupPosition.y - 200));
    }
    if (resizeDirection.includes('w')) {
      const newWidthCalc = Math.max(400, resizeStart.width - deltaX);
      if (newWidthCalc >= 400 && popupPosition.x + deltaX >= 0) {
        newWidth = newWidthCalc;
        newX = popupPosition.x + deltaX;
      }
    }
    if (resizeDirection.includes('n')) {
      const newHeightCalc = Math.max(300, resizeStart.height - deltaY);
      if (newHeightCalc >= 300 && popupPosition.y + deltaY >= 0) {
        newHeight = newHeightCalc;
        newY = popupPosition.y + deltaY;
      }
    }

    setPopupSize({ width: newWidth, height: newHeight });
    setPopupPosition({ x: newX, y: newY });
  }, [isResizing, resizeDirection, resizeStart, popupPosition, popupSize]);

  const handleResizeEnd = useCallback(() => {
    setIsResizing(false);
    setResizeDirection('');
  }, []);

  // Global mouse event listeners
  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleDragMove);
      window.addEventListener('mouseup', handleDragEnd);
    }
    return () => {
      window.removeEventListener('mousemove', handleDragMove);
      window.removeEventListener('mouseup', handleDragEnd);
    };
  }, [isDragging, handleDragMove, handleDragEnd]);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', handleResizeMove);
      window.addEventListener('mouseup', handleResizeEnd);
    }
    return () => {
      window.removeEventListener('mousemove', handleResizeMove);
      window.removeEventListener('mouseup', handleResizeEnd);
    };
  }, [isResizing, handleResizeMove, handleResizeEnd]);

  const handleTabSwitch = (tab: 'photos' | 'documents') => {
    setActiveTab(tab);
    setCurrentIndex(0);
  };

  // Thumbnail click handler - shows selected photo immediately
  const handleThumbnailClick = useCallback((idx: number) => {
    setCurrentIndex(idx);
    setShowPreview(true);
    setZoomLevel(1);
  }, []);

  if (!isOpen) return null;

  const currentItem = currentItems[currentIndex];

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 pb-0 border-t-[3px] border-[rgba(255,217,107,0.3)]"
      style={{
        background: 'linear-gradient(180deg, rgba(20,20,40,0.98) 0%, rgba(30,30,60,0.98) 100%)'
      }}
    >
      {currentItems.length === 0 ? (
        <div className="text-center text-white py-3">
          <div className="text-2xl mb-1">📭</div>
          <p className="text-xs text-white/60">No items available</p>
        </div>
      ) : (
        <>
          {/* Draggable & Resizable Preview Popup */}
          {showPreview && currentItem && (
            <>
              {/* Semi-transparent backdrop */}
              <div
                className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] pb-[220px]"
                onClick={() => setShowPreview(false)}
              />

              {/* Draggable & Resizable Popup */}
              <div
                ref={popupRef}
                className="fixed z-[60] bg-white rounded-2xl shadow-2xl overflow-hidden"
                style={{
                  left: `${popupPosition.x}px`,
                  top: `${popupPosition.y}px`,
                  width: `${popupSize.width}px`,
                  height: `${popupSize.height}px`,
                  cursor: isDragging ? 'grabbing' : 'default',
                  transition: isDragging || isResizing ? 'none' : 'box-shadow 0.2s',
                  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Draggable Title Bar */}
                <div
                  className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 cursor-grab active:cursor-grabbing select-none"
                  onMouseDown={handleDragStart}
                >
                  <div className="flex items-center gap-3">
                    <Move size={18} className="text-white/80" />

                    {/* NEW: Previous Button */}
                    <button
                      onClick={handlePrevious}
                      className="no-drag p-2 rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur-sm transition-all hover:scale-110 active:scale-95"
                      title="Previous (Ctrl+Left)"
                    >
                      <ChevronLeft size={20} className="text-white" />
                    </button>

                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-white">
                        {currentItem.name}
                      </span>
                      <span className="text-xs text-white/70">
                        Frame {currentIndex + 1} of {currentItems.length}
                      </span>
                    </div>

                    {/* NEW: Next Button */}
                    <button
                      onClick={handleNext}
                      className="no-drag p-2 rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur-sm transition-all hover:scale-110 active:scale-95"
                      title="Next (Ctrl+Right)"
                    >
                      <ChevronRight size={20} className="text-white" />
                    </button>

                    {activeTab === 'documents' && (currentItem as any).isPDF && (
                      <span className="bg-amber-500 text-white text-xs px-2 py-0.5 rounded-full font-semibold">PDF</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 no-drag">
                    {/* Zoom Controls */}
                    <button
                      onClick={() => setZoomLevel(prev => Math.min(prev + 0.25, 3))}
                      className="p-2 rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur-sm transition-all hover:scale-110"
                      title="Zoom In (25%)"
                    >
                      <ZoomIn size={16} className="text-white" />
                    </button>
                    <span className="text-xs text-white font-mono bg-white/20 px-3 py-1.5 rounded-lg backdrop-blur-sm min-w-[55px] text-center font-bold">
                      {Math.round(zoomLevel * 100)}%
                    </span>
                    <button
                      onClick={() => setZoomLevel(prev => Math.max(prev - 0.25, 0.5))}
                      className="p-2 rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur-sm transition-all hover:scale-110"
                      title="Zoom Out (25%)"
                    >
                      <ZoomOut size={16} className="text-white" />
                    </button>

                    <div className="w-px h-6 bg-white/30 mx-1" />

                    {/* Reset Zoom */}
                    <button
                      onClick={() => setZoomLevel(1)}
                      className="p-2 rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur-sm transition-all hover:scale-110"
                      title="Reset Zoom (100%)"
                    >
                      <Minimize2 size={16} className="text-white" />
                    </button>

                    {/* Close button */}
                    <button
                      onClick={() => {
                        setShowPreview(false);
                        setZoomLevel(1);
                      }}
                      className="p-2 rounded-lg bg-red-500/80 hover:bg-red-600 backdrop-blur-sm transition-all hover:scale-110"
                      title="Close Preview (Esc)"
                    >
                      <X size={16} className="text-white" />
                    </button>
                  </div>
                </div>

                {/* Preview Content with Zoom - Scrollable */}
                <div
                  className="overflow-auto bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200"
                  style={{
                    height: `${popupSize.height - 64}px` // Subtract title bar height
                  }}
                >
                  <div
                    className="flex items-center justify-center transition-transform duration-200 w-full h-full"
                    style={{
                      transform: `scale(${zoomLevel})`,
                      transformOrigin: 'center center'
                    }}
                  >
                    {/* VIDEO PREVIEW */}
                    {currentItem.type === 'video' ? (
                      <div className="relative w-full h-full bg-gradient-to-br from-purple-900 via-purple-950 to-black shadow-2xl overflow-hidden">
                        {/* Video thumbnail background */}
                        {currentItem.imageUrl && (
                          <div className="absolute inset-0">
                            <ImageWithFallback
                              src={currentItem.imageUrl}
                              alt={currentItem.name}
                              className="w-full h-full object-cover opacity-40 blur-sm"
                            />
                          </div>
                        )}

                        {/* Play overlay */}
                        <div className="relative z-10 flex flex-col items-center justify-center h-full text-center text-white p-12">
                          <div className="mb-8 relative">
                            {/* Pulsing glow effect */}
                            <div className="absolute inset-0 bg-purple-500/30 rounded-full blur-3xl animate-pulse" />
                            <div className="relative bg-gradient-to-br from-purple-500 to-purple-700 rounded-full p-8 shadow-2xl">
                              <Play size={100} className="drop-shadow-2xl" fill="white" />
                            </div>
                          </div>
                          <div className="space-y-4">
                            <div className="bg-gradient-to-r from-purple-600 via-purple-500 to-purple-600 text-white px-8 py-3 rounded-full font-bold text-xl shadow-2xl">
                              🎬 VIDEO FILE
                            </div>
                            <p className="text-2xl font-bold drop-shadow-lg">{currentItem.name}</p>
                            <p className="text-base text-white/80 max-w-md mx-auto">Click to play video content</p>
                          </div>
                        </div>
                      </div>

                      /* PDF PREVIEW */
                    ) : currentItem.imageUrl && activeTab === 'documents' && (currentItem as any).isPDF ? (
                      <div className="relative w-full h-full bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100 shadow-2xl overflow-hidden">
                        {/* PDF pattern background */}
                        <div className="absolute inset-0 opacity-5">
                          <div className="grid grid-cols-12 gap-2 p-4 h-full">
                            {Array.from({ length: 48 }).map((_, i) => (
                              <div key={i} className="bg-amber-800 rounded" />
                            ))}
                          </div>
                        </div>

                        {/* PDF content */}
                        <div className="relative z-10 flex flex-col items-center justify-center h-full text-center p-12">
                          <div className="mb-8 relative">
                            {/* Document icon with shadow */}
                            <div className="absolute inset-0 bg-amber-500/20 rounded-2xl blur-2xl" />
                            <div className="relative bg-white rounded-2xl p-10 shadow-2xl border-4 border-amber-200">
                              <FileText className="text-amber-700 drop-shadow-md" size={120} strokeWidth={1.5} />
                            </div>
                          </div>
                          <div className="space-y-4">
                            <div className="bg-gradient-to-r from-amber-600 via-orange-500 to-amber-600 text-white px-8 py-3 rounded-full font-bold text-xl shadow-2xl">
                              📄 PDF DOCUMENT
                            </div>
                            <p className="text-2xl font-bold text-amber-900 drop-shadow-sm max-w-2xl">{currentItem.name}</p>
                            <p className="text-base text-amber-800/80 max-w-md mx-auto">Portable Document Format</p>
                          </div>
                        </div>
                      </div>

                      /* PHOTO/IMAGE PREVIEW */
                    ) : currentItem.imageUrl ? (
                      <div className="relative w-full h-full flex items-center justify-center">
                        {/* Main image - Perfect fit */}
                        <ImageWithFallback
                          src={currentItem.imageUrl}
                          alt={currentItem.name}
                          className="w-full h-full object-contain"
                          style={{
                            filter: 'drop-shadow(0 10px 30px rgba(0, 0, 0, 0.2))'
                          }}
                        />

                        {/* Image info badge */}
                        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-md text-white px-6 py-2 rounded-full text-sm font-medium shadow-xl border border-white/30">
                          📸 {currentItem.name}
                        </div>
                      </div>

                      /* FALLBACK - No content */
                    ) : (
                      <div className="relative w-full h-full max-w-full max-h-full bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 rounded-2xl shadow-2xl flex flex-col items-center justify-center border-4 border-slate-600/50">
                        <div className="mb-6 relative">
                          <div className="absolute inset-0 bg-slate-500/20 rounded-2xl blur-2xl" />
                          <div className="relative bg-slate-800 rounded-2xl p-10 shadow-2xl">
                            <FileText className="text-slate-400 drop-shadow-lg" size={100} strokeWidth={1.5} />
                          </div>
                        </div>
                        <p className="text-slate-300 text-xl font-semibold">No Preview Available</p>
                        <p className="text-slate-500 text-sm mt-2">{currentItem.name}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Resize Handles - 8 directions */}
                {/* Top */}
                <div
                  className="absolute top-0 left-8 right-8 h-2 cursor-n-resize hover:bg-indigo-400/30 transition-colors"
                  onMouseDown={(e) => handleResizeStart(e, 'n')}
                />
                {/* Bottom */}
                <div
                  className="absolute bottom-0 left-8 right-8 h-2 cursor-s-resize hover:bg-indigo-400/30 transition-colors"
                  onMouseDown={(e) => handleResizeStart(e, 's')}
                />
                {/* Left */}
                <div
                  className="absolute top-8 bottom-8 left-0 w-2 cursor-w-resize hover:bg-indigo-400/30 transition-colors"
                  onMouseDown={(e) => handleResizeStart(e, 'w')}
                />
                {/* Right */}
                <div
                  className="absolute top-8 bottom-8 right-0 w-2 cursor-e-resize hover:bg-indigo-400/30 transition-colors"
                  onMouseDown={(e) => handleResizeStart(e, 'e')}
                />
                {/* Top-left */}
                <div
                  className="absolute top-0 left-0 w-4 h-4 cursor-nw-resize hover:bg-indigo-400/50 transition-colors rounded-tl-2xl"
                  onMouseDown={(e) => handleResizeStart(e, 'nw')}
                />
                {/* Top-right */}
                <div
                  className="absolute top-0 right-0 w-4 h-4 cursor-ne-resize hover:bg-indigo-400/50 transition-colors rounded-tr-2xl"
                  onMouseDown={(e) => handleResizeStart(e, 'ne')}
                />
                {/* Bottom-left */}
                <div
                  className="absolute bottom-0 left-0 w-4 h-4 cursor-sw-resize hover:bg-indigo-400/50 transition-colors rounded-bl-2xl"
                  onMouseDown={(e) => handleResizeStart(e, 'sw')}
                />
                {/* Bottom-right */}
                <div
                  className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize hover:bg-indigo-400/50 transition-colors rounded-br-2xl"
                  onMouseDown={(e) => handleResizeStart(e, 'se')}
                />
              </div>
            </>
          )}

          {/* Tab Switcher */}
          <div className="flex justify-center gap-3 px-2 pt-2 pb-1">
            <button
              onClick={() => handleTabSwitch('photos')}
              className={`flex items-center gap-2 px-6 py-2 rounded-xl transition-all text-xs font-bold shadow-lg hover:scale-105 ${activeTab === 'photos'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white ring-2 ring-white/30'
                  : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
                }`}
            >
              <ImageIcon size={16} />
              PHOTOS ({photoItems.length})
            </button>
            <button
              onClick={() => handleTabSwitch('documents')}
              className={`flex items-center gap-2 px-6 py-2 rounded-xl transition-all text-xs font-bold shadow-lg hover:scale-105 ${activeTab === 'documents'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white ring-2 ring-white/30'
                  : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
                }`}
            >
              <FileText size={16} />
              DOCUMENTS ({documentItems.length})
            </button>
          </div>

          {/* Cinema Reel Thumbnail Strip */}
          <div className="w-full px-1 pb-1">
            {/* Top perforations */}
            <div className="flex gap-1 px-1">
              {Array.from({ length: 50 }).map((_, i) => (
                <div
                  key={`perf-top-${i}`}
                  className="w-1.5 h-1.5 rounded-sm bg-[#ffd96b]/30 flex-shrink-0"
                />
              ))}
            </div>

            {/* Thumbnail Container */}
            <div
              className="relative overflow-x-auto overflow-y-hidden"
              style={{
                background: 'linear-gradient(90deg, rgba(255,217,107,0.15) 0%, rgba(255,217,107,0.05) 50%, rgba(255,217,107,0.15) 100%)',
                borderLeft: '4px solid rgba(255, 217, 107, 0.4)',
                borderRight: '4px solid rgba(255, 217, 107, 0.4)',
                scrollbarWidth: 'thin',
                scrollbarColor: '#ffd96b #1a1a2e'
              }}
            >
              <div className="flex gap-2 py-1 px-1">
                {currentItems.map((item, idx) => (
                  <div key={item.id} className="flex-shrink-0 relative">
                    {/* Film sprocket holes */}
                    <div className="absolute -left-1 top-0 bottom-0 flex flex-col justify-around">
                      {[...Array(5)].map((_, i) => (
                        <div key={`left-${i}`} className="w-1.5 h-1.5 rounded-full bg-[#ffd96b]/40" />
                      ))}
                    </div>

                    {/* Thumbnail - 2 inches */}
                    <button
                      onClick={() => handleThumbnailClick(idx)}
                      className={`w-48 h-48 rounded overflow-hidden border-2 transition-all hover:scale-105 hover:shadow-2xl ${idx === currentIndex && showPreview
                          ? 'border-[#ffd96b] ring-4 ring-[#ffd96b]/50 shadow-lg shadow-[#ffd96b]/50 scale-110'
                          : 'border-white/30 hover:border-[#ffd96b]/60'
                        }`}
                      style={{
                        boxShadow: idx === currentIndex && showPreview
                          ? '0 0 20px rgba(255, 217, 107, 0.6), 0 0 40px rgba(255, 217, 107, 0.3)'
                          : 'none'
                      }}
                    >
                      {item.imageUrl ? (
                        <ImageWithFallback
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center">
                          <FileText size={48} className="text-white/70" />
                        </div>
                      )}
                    </button>

                    {/* Film sprocket holes */}
                    <div className="absolute -right-1 top-0 bottom-0 flex flex-col justify-around">
                      {[...Array(5)].map((_, i) => (
                        <div key={`right-${i}`} className="w-1.5 h-1.5 rounded-full bg-[#ffd96b]/40" />
                      ))}
                    </div>

                    {/* Frame number */}
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-[#ffd96b]/30 text-[#ffd96b] text-xs px-2 py-0.5 rounded backdrop-blur-sm font-bold border border-[#ffd96b]/50">
                      {idx + 1}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom perforations */}
            <div className="flex gap-1 px-1">
              {Array.from({ length: 50 }).map((_, i) => (
                <div
                  key={`perf-bottom-${i}`}
                  className="w-1.5 h-1.5 rounded-sm bg-[#ffd96b]/30 flex-shrink-0"
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}