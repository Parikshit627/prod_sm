import React, { useState, useRef, useEffect } from "react";
import {
  ChevronUp,
  ChevronDown,
  Plus,
  X,
  Lock,
  Unlock,
  Trash2,
  Move,
} from "lucide-react";
import type { GalleryItem, DroppedItem, DrawnShape } from "./types";
import { ImageWithFallback } from "../../components/figma/ImageWithFallback";

interface SheetCanvasProps {
  sheetId: number;
  sheetNumber: number;
  droppedItems: DroppedItem[];
  isLocked: boolean;
  onAddSheet: () => void;
  onDeleteSheet: () => void;
  onToggleLock: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  canDelete: boolean;
  onDrop: (
    item: GalleryItem,
    sheetId: number,
    x: number,
    y: number,
    frameIndex?: number
  ) => void;
  currentTool: string | null;
  currentColor: string;
  galleryItems: GalleryItem[];
  textBoxes: Array<{
    id: string;
    sheetId: number;
    x: number;
    y: number;
    text: string;
  }>;
  onAddTextBox: (x: number, y: number) => void;
  selectedLayout: number | null;
  onRemovePhoto: (
    itemId: string,
    frameIndex?: number,
    sheetId?: number
  ) => void;
  onLayoutSelect: (layout: number) => void;
  drawnShapes: DrawnShape[];
  onAddShape: (shape: DrawnShape) => void;
  onUpdateShapes: (shapes: DrawnShape[]) => void;
  onDeleteShape: (shapeId: string) => void;
  activeTab?: "photos" | "documents";
  surveyDetails?: any;
  selectedDepartment?: string;
  stampMode?: boolean;
  onToggleStampMode?: (mode: boolean) => void;
  stampImage?: string | null;
  urlReferenceNumber?: string;
  urlAssetDetail?: string;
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

interface TextBox {
  id: string;
  sheetId: number;
  x: number;
  y: number;
  text: string;
}

export function SheetCanvas({
  sheetId,
  sheetNumber,
  droppedItems,
  isLocked,
  onAddSheet,
  onDeleteSheet,
  onToggleLock,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
  canDelete,
  onDrop,
  currentTool,
  currentColor,
  galleryItems,
  textBoxes,
  onAddTextBox,
  selectedLayout,
  onRemovePhoto,
  onLayoutSelect,
  drawnShapes,
  onAddShape,
  onUpdateShapes,
  onDeleteShape,
  activeTab = "photos",
  surveyDetails,
  selectedDepartment,
  stampMode,
  onToggleStampMode,
  stampImage,
  urlReferenceNumber,
  urlAssetDetail,
  sheetStamps,
  onAddStamp,
  onRemoveStamp,
}: SheetCanvasProps) {
  const [showLayoutDropdown, setShowLayoutDropdown] = useState(false);

  const [headerData, setHeaderData] = useState({
    company: "Task Insurance",
    subtitle: "Surveyors & Loss Assessors",
    claimType: "Cattle-Claim",
    asset: "Asset: UP-17C-9291",
    refNo: "Ref No.: SM0021/TASK/2025-26/00001",
    instructions:
      "Pursuant to instructions received from the insurer's deputing office, the claimant was promptly contacted and all vital particulars relating to the insured Subject-Matter were collected for the survey and inspection under the issued policy. Photographs as below;",
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastPos, setLastPos] = useState({ x: 0, y: 0 });
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });

  // Shape and text box management - using global state from props
  const [selectedShape, setSelectedShape] = useState<string | null>(null);
  const [isDraggingShape, setIsDraggingShape] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    type: "shape" | "textbox";
    id: string;
  } | null>(null);

  const [isDraggingStamp, setIsDraggingStamp] = useState(false);
  const [stampDragOffset, setStampDragOffset] = useState({
    x: 0,
    y: 0,
  });
  const [showStampControls, setShowStampControls] = useState(false);

  // Get shapes for this specific sheet from global state
  const sheetShapes = drawnShapes.filter((s) => s.sheetId === sheetId);

  // Text box dragging
  const [localTextBoxes, setLocalTextBoxes] = useState<TextBox[]>(textBoxes);
  const [draggingTextBox, setDraggingTextBox] = useState<string | null>(null);
  const [textBoxOffset, setTextBoxOffset] = useState({
    x: 0,
    y: 0,
  });

  // Helper to get normalized coordinates taking CSS transform: scale into account
  const getNormalizedCoords = (clientX: number, clientY: number) => {
    const rect = sheetRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };

    // Standard A4 width in pixels (8.27in * 96dpi)
    const originalWidth = 8.27 * 96;
    const currentScale = rect.width / originalWidth;

    return {
      x: (clientX - rect.left) / currentScale,
      y: (clientY - rect.top) / currentScale,
    };
  };

  useEffect(() => {
    setLocalTextBoxes(textBoxes);
  }, [textBoxes]);

  // Auto-select default layout if none is selected
  useEffect(() => {
    if (selectedLayout === null) {
      // Default layout based on activeTab
      const defaultLayout = activeTab === "documents" ? 1 : 8;
      onLayoutSelect(defaultLayout);
    }
  }, [selectedLayout, activeTab, onLayoutSelect]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set canvas dimensions to match intrinsic A4 pixels for 1:1 coordinate mapping
    // A4 at 96dpi: 8.27in (793.92px) x 11.69in (1122.24px)
    canvas.width = 8.27 * 96;
    canvas.height = 11.69 * 96;
  }, []);

  useEffect(() => {
    redrawCanvas(sheetShapes);
  }, [sheetShapes, selectedShape]);

  // Close context menu on click outside
  useEffect(() => {
    const handleClickOutside = () => setContextMenu(null);
    if (contextMenu) {
      document.addEventListener("click", handleClickOutside);
      return () => document.removeEventListener("click", handleClickOutside);
    }
  }, [contextMenu]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (sheetRef.current) {
      sheetRef.current.style.border = "2px dashed #2c0066";
    }
  };

  const handleDragLeave = () => {
    if (sheetRef.current) {
      sheetRef.current.style.border = "1px solid #e0e0e0";
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (sheetRef.current) {
      sheetRef.current.style.border = "1px solid #e0e0e0";
    }

    try {
      const dataStr = e.dataTransfer.getData("text/plain");

      if (!dataStr || dataStr.trim() === "") {
        return;
      }

      const cleanedStr = dataStr.trim();

      if (
        cleanedStr.startsWith("http://") ||
        cleanedStr.startsWith("https://")
      ) {
        console.warn(
          "Image URL detected instead of gallery item data. Please drag from the gallery panel."
        );
        return;
      }

      const data = JSON.parse(cleanedStr);

      if (!data.id || !data.name || !data.type) {
        return;
      }

      // General drop on sheet - do nothing if not on a frame (Option 1)
      console.log("Photo dropped on sheet background - no action taken.");
    } catch (err) {
      console.error("Drop error:", err);
      return;
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isLocked) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const { x, y } = getNormalizedCoords(e.clientX, e.clientY);

    // Check if clicking on an existing shape
    const clickedShape = sheetShapes.find((shape) => {
      if (shape.type === "circle" && shape.radius) {
        const dx = x - shape.x;
        const dy = y - shape.y;
        return Math.sqrt(dx * dx + dy * dy) <= shape.radius;
      } else if (shape.type === "rectangle" && shape.width && shape.height) {
        return (
          x >= shape.x &&
          x <= shape.x + shape.width &&
          y >= shape.y &&
          y <= shape.y + shape.height
        );
      } else if (shape.type === "arrow" && shape.endX && shape.endY) {
        // Simple distance check for arrow line segment
        const dist =
          Math.abs(
            (shape.endY - shape.y) * x -
            (shape.endX - shape.x) * y +
            shape.endX * shape.y -
            shape.endY * shape.x
          ) /
          Math.sqrt((shape.endY - shape.y) ** 2 + (shape.endX - shape.x) ** 2);
        return dist < 10;
      } else if (shape.type === "pen" && shape.endX && shape.endY) {
        // For pen, check if click is near the line segment
        const dist =
          Math.abs(
            (shape.endY - shape.y) * x -
            (shape.endX - shape.x) * y +
            shape.endX * shape.y -
            shape.endY * shape.x
          ) /
          Math.sqrt((shape.endY - shape.y) ** 2 + (shape.endX - shape.x) ** 2);
        // Also check if within bounding box of the line segment
        const minX = Math.min(shape.x, shape.endX);
        const maxX = Math.max(shape.x, shape.endX);
        const minY = Math.min(shape.y, shape.endY);
        const maxY = Math.max(shape.y, shape.endY);
        return (
          dist < 5 &&
          x >= minX - 5 &&
          x <= maxX + 5 &&
          y >= minY - 5 &&
          y <= maxY + 5
        );
      }
      return false;
    });

    if (clickedShape && !currentTool) {
      setSelectedShape(clickedShape.id);
      setIsDraggingShape(true);
      setDragOffset({
        x: x - clickedShape.x,
        y: y - clickedShape.y,
      });
      return;
    }

    if (!currentTool) return;

    setIsDrawing(true);
    setStartPos({ x, y });
    setLastPos({ x, y });

    if (currentTool === "text") {
      onAddTextBox(x, y);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const { x, y } = getNormalizedCoords(e.clientX, e.clientY);

    if (isDraggingShape && selectedShape) {
      const newShapes = drawnShapes.map((shape) => {
        if (shape.id === selectedShape) {
          const newX = x - dragOffset.x;
          const newY = y - dragOffset.y;
          const deltaX = newX - shape.x;
          const deltaY = newY - shape.y;
          return {
            ...shape,
            x: newX,
            y: newY,
            endX: shape.endX !== undefined ? shape.endX + deltaX : undefined,
            endY: shape.endY !== undefined ? shape.endY + deltaY : undefined,
          };
        }
        return shape;
      });
      onUpdateShapes(newShapes);
      return;
    }

    if (!isDrawing || !currentTool || currentTool === "text" || isLocked)
      return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (currentTool === "pen") {
      ctx.strokeStyle = currentColor;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(lastPos.x, lastPos.y);
      ctx.lineTo(x, y);
      ctx.stroke();

      // Track points for persistence - we'll use startPos/lastPos conceptually or just endX/endY for simple pen
      setLastPos({ x, y });
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDraggingShape) {
      setIsDraggingShape(false);
      return;
    }

    if (!isDrawing || !currentTool || currentTool === "text" || isLocked)
      return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const { x, y } = getNormalizedCoords(e.clientX, e.clientY);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let newShape: any = null;

    if (currentTool === "pen") {
      // Save pen as a shape to persist it
      newShape = {
        id: `shape-${Date.now()}`,
        type: "pen",
        sheetId,
        x: startPos.x,
        y: startPos.y,
        endX: x,
        endY: y,
        color: currentColor,
      };
    } else if (currentTool === "arrow") {
      drawArrow(ctx, startPos.x, startPos.y, x, y, currentColor);
      newShape = {
        id: `shape-${Date.now()}`,
        type: "arrow",
        sheetId,
        x: startPos.x,
        y: startPos.y,
        endX: x,
        endY: y,
        color: currentColor,
      };
    } else if (currentTool === "circle") {
      const radius = Math.sqrt(
        Math.pow(x - startPos.x, 2) + Math.pow(y - startPos.y, 2)
      );
      ctx.strokeStyle = currentColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(startPos.x, startPos.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      newShape = {
        id: `shape-${Date.now()}`,
        type: "circle",
        sheetId,
        x: startPos.x,
        y: startPos.y,
        radius,
        color: currentColor,
      };
    } else if (currentTool === "rectangle") {
      const width = x - startPos.x;
      const height = y - startPos.y;
      ctx.strokeStyle = currentColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(startPos.x, startPos.y, width, height);
      newShape = {
        id: `shape-${Date.now()}`,
        type: "rectangle",
        sheetId,
        x: startPos.x,
        y: startPos.y,
        width,
        height,
        color: currentColor,
      };
    }

    if (newShape) {
      onAddShape(newShape);
    }

    setIsDrawing(false);
  };

  const redrawCanvas = (shapes: typeof drawnShapes) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    shapes.forEach((shape) => {
      ctx.lineWidth = 2;
      if (shape.type === "arrow" && shape.endX && shape.endY) {
        drawArrow(ctx, shape.x, shape.y, shape.endX, shape.endY, shape.color);
      } else if (shape.type === "circle" && shape.radius) {
        ctx.strokeStyle = shape.color;
        ctx.beginPath();
        ctx.arc(shape.x, shape.y, shape.radius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (shape.type === "rectangle" && shape.width && shape.height) {
        ctx.strokeStyle = shape.color;
        ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
      } else if (shape.type === "pen" && shape.endX && shape.endY) {
        ctx.strokeStyle = shape.color;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(shape.x, shape.y);
        ctx.lineTo(shape.endX, shape.endY);
        ctx.stroke();
      }

      if (shape.id === selectedShape) {
        ctx.strokeStyle = "#10b981";
        ctx.lineWidth = 3;
        if (shape.type === "circle" && shape.radius) {
          ctx.beginPath();
          ctx.arc(shape.x, shape.y, shape.radius + 5, 0, Math.PI * 2);
          ctx.stroke();
        } else if (shape.type === "rectangle" && shape.width && shape.height) {
          ctx.strokeRect(
            shape.x - 5,
            shape.y - 5,
            shape.width + 10,
            shape.height + 10
          );
        } else if (shape.type === "arrow" && shape.endX && shape.endY) {
          ctx.beginPath();
          ctx.moveTo(shape.x, shape.y);
          ctx.lineTo(shape.endX, shape.endY);
          ctx.stroke();
        } else if (shape.type === "pen" && shape.endX && shape.endY) {
          ctx.beginPath();
          ctx.moveTo(shape.x, shape.y);
          ctx.lineTo(shape.endX, shape.endY);
          ctx.stroke();
        }
      }
    });
  };

  const handleDeleteShape = () => {
    if (selectedShape) {
      onDeleteShape(selectedShape);
      setSelectedShape(null);
      setContextMenu(null);
    }
  };

  const handleDeleteTextBox = (id: string) => {
    setLocalTextBoxes(localTextBoxes.filter((tb) => tb.id !== id));
    setContextMenu(null);
  };

  const handleTextBoxMouseDown = (e: React.MouseEvent, textBoxId: string) => {
    if (isLocked) return;
    e.stopPropagation();

    const textBoxElement = e.currentTarget.getBoundingClientRect();
    setDraggingTextBox(textBoxId);
    setTextBoxOffset({
      x: e.clientX - textBoxElement.left,
      y: e.clientY - textBoxElement.top,
    });
  };

  const handleTextBoxMouseMove = (e: React.MouseEvent) => {
    if (!draggingTextBox || isLocked) return;

    const sheetRect = sheetRef.current?.getBoundingClientRect();
    if (!sheetRect) return;

    const { x, y } = getNormalizedCoords(e.clientX, e.clientY);
    const newX = x - textBoxOffset.x;
    const newY = y - textBoxOffset.y;

    setLocalTextBoxes(
      localTextBoxes.map((tb) =>
        tb.id === draggingTextBox ? { ...tb, x: newX, y: newY } : tb
      )
    );
  };

  const handleTextBoxMouseUp = () => {
    setDraggingTextBox(null);
  };

  const drawArrow = (
    ctx: CanvasRenderingContext2D,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    color: string
  ) => {
    const headlen = 15;
    const dx = toX - fromX;
    const dy = toY - fromY;
    const angle = Math.atan2(dy, dx);

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(
      toX - headlen * Math.cos(angle - Math.PI / 6),
      toY - headlen * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
      toX - headlen * Math.cos(angle + Math.PI / 6),
      toY - headlen * Math.sin(angle + Math.PI / 6)
    );
    ctx.lineTo(toX, toY);
    ctx.fill();
  };

  // Photo frame calculation functions
  const get6PhotoFrames = () => {
    const frames = [];
    const frameWidth = 101;
    const frameHeight = 80;
    const marginLeft = 3;
    const marginBottom = 3; // Changed from marginTop
    const headerHeight = 47;
    const gap = 2;

    const mmToPx = (mm: number) => (mm * 96) / 25.4;

    const frameWidthPx = mmToPx(frameWidth);
    const frameHeightPx = mmToPx(frameHeight);
    const marginLeftPx = mmToPx(marginLeft);
    const marginBottomPx = mmToPx(marginBottom);
    const headerHeightPx = mmToPx(headerHeight);
    const gapPx = mmToPx(gap);
    const sheetHeightPx = mmToPx(297);

    const photoNumbers = [
      [1, 2],
      [3, 4],
      [5, 6],
    ];

    const labels = [
      ["Front-Left", "Front-Right"],
      ["Back-Left", "Back-Right"],
      ["Meter", "Chassis"],
    ];

    // Calculate total height needed
    const totalContentHeight = 3 * frameHeightPx + 2 * gapPx;

    // Start from bottom, accounting for bottom margin
    const startY = sheetHeightPx - marginBottomPx - totalContentHeight;

    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 2; col++) {
        const x = marginLeftPx + col * (frameWidthPx + gapPx);
        const y = startY + row * (frameHeightPx + gapPx);

        frames.push({
          x,
          y,
          width: frameWidthPx,
          height: frameHeightPx,
          index: photoNumbers[row][col] - 1,
          label: photoNumbers[row][col],
          // position: labels[row][col],
        });
      }
    }

    return frames;
  };

  const get8PhotoFrames = () => {
    const frames = [];
    const frameWidth = 101;
    const frameHeight = 68;
    const marginLeft = 3;
    const marginBottom = 3; // Changed from marginTop
    const headerHeight = 10;
    const gap = 2;

    const mmToPx = (mm: number) => (mm * 96) / 25.4;

    const frameWidthPx = mmToPx(frameWidth);
    const frameHeightPx = mmToPx(frameHeight);
    const marginLeftPx = mmToPx(marginLeft);
    const marginBottomPx = mmToPx(marginBottom);
    const headerHeightPx = mmToPx(headerHeight);
    const gapPx = mmToPx(gap);
    const sheetHeightPx = mmToPx(297);

    const photoNumbers = [
      [1, 2],
      [3, 4],
      [5, 6],
      [7, 8],
    ];

    // Calculate total height needed
    const totalContentHeight = 4 * frameHeightPx + 3 * gapPx;

    // Start from bottom, accounting for bottom margin
    const startY = sheetHeightPx - marginBottomPx - totalContentHeight;

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 2; col++) {
        const x = marginLeftPx + col * (frameWidthPx + gapPx);
        const y = startY + row * (frameHeightPx + gapPx);

        frames.push({
          x,
          y,
          width: frameWidthPx,
          height: frameHeightPx,
          index: photoNumbers[row][col] - 1,
          label: photoNumbers[row][col],
        });
      }
    }

    return frames;
  };

  const get4PhotoFrames = () => {
    const frames = [];
    const frameWidth = 101;
    const frameHeight = 130;
    const marginLeft = 3;
    const marginBottom = 3; // Changed from marginTop
    const headerHeight = 25;
    const gap = 2;

    const mmToPx = (mm: number) => (mm * 96) / 25.4;

    const frameWidthPx = mmToPx(frameWidth);
    const frameHeightPx = mmToPx(frameHeight);
    const marginLeftPx = mmToPx(marginLeft);
    const marginBottomPx = mmToPx(marginBottom);
    const headerHeightPx = mmToPx(headerHeight);
    const gapPx = mmToPx(gap);
    const sheetHeightPx = mmToPx(297);

    const photoNumbers = [
      [1, 2],
      [3, 4],
    ];

    // Calculate total height needed
    const totalContentHeight = 2 * frameHeightPx + gapPx;

    // Start from bottom, accounting for bottom margin
    const startY = sheetHeightPx - marginBottomPx - totalContentHeight;

    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        const x = marginLeftPx + col * (frameWidthPx + gapPx);
        const y = startY + row * (frameHeightPx + gapPx);

        frames.push({
          x,
          y,
          width: frameWidthPx,
          height: frameHeightPx,
          index: photoNumbers[row][col] - 1,
          label: photoNumbers[row][col],
        });
      }
    }

    return frames;
  };

  const get2PhotoFrames = () => {
    const frames = [];

    // For PHOTOS mode: Landscape orientation, stacked vertically
    if (activeTab === "photos") {
      const frameWidth = 204; // Maximum width: 208mm minus 4mm margins
      const frameHeight = 120; // Landscape ratio (16:9 approximately)
      const marginLeft = 3;
      const marginBottom = 3; // Changed from marginTop for bottom alignment
      const gap = 3;
      const headerHeight = 25; // Account for header

      const mmToPx = (mm: number) => (mm * 96) / 25.4;

      const frameWidthPx = mmToPx(frameWidth);
      const frameHeightPx = mmToPx(frameHeight);
      const marginLeftPx = mmToPx(marginLeft);
      const marginBottomPx = mmToPx(marginBottom);
      const gapPx = mmToPx(gap);
      const sheetHeightPx = mmToPx(297);

      // Calculate total height needed
      const totalContentHeight = 2 * frameHeightPx + gapPx;

      // Start from bottom, accounting for bottom margin
      const startY = sheetHeightPx - marginBottomPx - totalContentHeight;

      // Stack vertically: Photo-1 on top, Photo-2 below
      return [
        {
          x: marginLeftPx,
          y: startY,
          width: frameWidthPx,
          height: frameHeightPx,
          index: 0,
          label: 1,
        },
        {
          x: marginLeftPx,
          y: startY + frameHeightPx + gapPx,
          width: frameWidthPx,
          height: frameHeightPx,
          index: 1,
          label: 2,
        },
      ];
    } else {
      // For DOCUMENTS mode: Portrait orientation (4:3 aspect ratio), 2-column layout
      const frameWidth = 101;
      const frameHeight = 135;
      const marginLeft = 3;
      const marginBottom = 3; // Changed from marginTop for bottom alignment
      const gap = 2;

      const mmToPx = (mm: number) => (mm * 96) / 25.4;

      const frameWidthPx = mmToPx(frameWidth);
      const frameHeightPx = mmToPx(frameHeight);
      const marginLeftPx = mmToPx(marginLeft);
      const marginBottomPx = mmToPx(marginBottom);
      const gapPx = mmToPx(gap);
      const sheetHeightPx = mmToPx(297);

      // Bottom-align: calculate from bottom margin
      const startY = sheetHeightPx - marginBottomPx - frameHeightPx;

      for (let col = 0; col < 2; col++) {
        frames.push({
          x: marginLeftPx + col * (frameWidthPx + gapPx),
          y: startY,
          width: frameWidthPx,
          height: frameHeightPx,
          index: col,
          label: col + 1,
        });
      }

      return frames;
    }
  };

  const get1DocFrames = () => {
    const frames = [];
    // MAXIMIZED: Increased size while keeping within safe print area (3mm margins)
    const frameWidth = 200; // Increased from 150mm - maximizes width within safe area
    const frameHeight = 270; // Increased from 200mm - maximizes height while leaving letterhead space
    const marginLeft = 3;
    const marginBottom = 3; // Use bottom alignment

    const mmToPx = (mm: number) => (mm * 96) / 25.4;

    const frameWidthPx = mmToPx(frameWidth);
    const frameHeightPx = mmToPx(frameHeight);
    const marginBottomPx = mmToPx(marginBottom);
    const sheetWidthPx = mmToPx(210);
    const sheetHeightPx = mmToPx(297);

    // Center horizontally, align to bottom margin
    const startX = (sheetWidthPx - frameWidthPx) / 2;
    const startY = sheetHeightPx - marginBottomPx - frameHeightPx;

    frames.push({
      x: startX,
      y: startY,
      width: frameWidthPx,
      height: frameHeightPx,
      index: 0,
      label: 1,
    });

    return frames;
  };

  // Calculate frame positions based on selected layout
  // Each layout has precise mm dimensions converted to pixels
  const photoFrames =
    selectedLayout === 8
      ? get8PhotoFrames()
      : selectedLayout === 6
        ? get6PhotoFrames()
        : selectedLayout === 4
          ? get4PhotoFrames()
          : selectedLayout === 2
            ? get2PhotoFrames()
            : selectedLayout === 1
              ? get1DocFrames()
              : [];

  return (
    <div className="relative flex flex-col items-center pt-14">
      {/* Consolidated Top Bar - Floating above sheet */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between print:hidden z-[100] w-full px-1">
        {/* Left Side: Sheet Identity and Layout Selector */}
        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 bg-white border border-slate-200 rounded-md shadow-sm text-sm text-[#2c0066] flex items-center gap-1">
            <span className="font-bold">Sheet {sheetNumber}</span>
          </div>

          {selectedShape && (
            <button
              onClick={handleDeleteShape}
              className="px-2 py-1.5 bg-red-500 text-white rounded-md shadow-sm text-xs hover:bg-red-600 flex items-center gap-1 font-medium transition-colors"
              title="Delete Selected Shape"
            >
              <Trash2 size={14} />
              Delete
            </button>
          )}

          <div className="relative">
            <button
              onClick={() => setShowLayoutDropdown(!showLayoutDropdown)}
              className={`px-3 py-1.5 border-2 rounded-md shadow-sm text-sm font-medium transition-all flex items-center gap-2 ${activeTab === "documents"
                ? "bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-400 text-emerald-800 hover:from-emerald-100 hover:to-teal-100"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
            >
              <span>
                {selectedLayout
                  ? activeTab === "documents"
                    ? `${selectedLayout}-${selectedLayout === 1 ? "Doc" : "Docs"
                    }`
                    : `${selectedLayout} Photos`
                  : "Select Layout"}
              </span>
              <ChevronDown
                size={14}
                className={`transition-transform ${showLayoutDropdown ? "rotate-180" : ""
                  }`}
              />
            </button>
            {showLayoutDropdown && (
              <div
                className={`absolute top-full left-0 mt-1 bg-white rounded-lg shadow-xl z-[110] min-w-[140px] overflow-hidden border-2 ${activeTab === "documents"
                  ? "border-emerald-300"
                  : "border-indigo-300"
                  }`}
              >
                {activeTab === "documents"
                  ? // Document layouts: 1, 2, 4
                  [1, 2, 4].map((num) => (
                    <button
                      key={num}
                      onClick={() => {
                        onLayoutSelect(num);
                        setShowLayoutDropdown(false);
                      }}
                      className={`w-full px-4 py-2.5 text-left text-sm font-medium transition-colors ${selectedLayout === num
                        ? "bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-900 border-l-4 border-emerald-600"
                        : "text-slate-700 hover:bg-gradient-to-r hover:from-emerald-50 hover:to-teal-50 hover:text-emerald-800"
                        }`}
                    >
                      {num === 1 ? "1 Doc" : `${num} Docs`}
                    </button>
                  ))
                  : // Photo layouts: 8, 6, 4, 2
                  [8, 6, 4, 2].map((num) => (
                    <button
                      key={num}
                      onClick={() => {
                        onLayoutSelect(num);
                        setShowLayoutDropdown(false);
                      }}
                      className={`w-full px-4 py-2.5 text-left text-sm font-medium transition-colors ${selectedLayout === num
                        ? "bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-900 border-l-4 border-indigo-600"
                        : "text-slate-700 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 hover:text-indigo-800"
                        }`}
                    >
                      {num} Photos
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Action Controls */}
        <div className="flex gap-1.5">
          <button
            onClick={onMoveUp}
            title="Move Sheet Up"
            disabled={!canMoveUp}
            className={`w-8 h-8 rounded-md bg-white border border-slate-200 flex items-center justify-center transition-all shadow-sm ${canMoveUp
              ? "hover:bg-blue-50 hover:shadow-md hover:-translate-y-0.5 cursor-pointer text-blue-600"
              : "opacity-40 cursor-not-allowed text-slate-400"
              }`}
          >
            <ChevronUp size={18} />
          </button>
          <button
            onClick={onMoveDown}
            title="Move Sheet Down"
            disabled={!canMoveDown}
            className={`w-8 h-8 rounded-md bg-white border border-slate-200 flex items-center justify-center transition-all shadow-sm ${canMoveDown
              ? "hover:bg-blue-50 hover:shadow-md hover:-translate-y-0.5 cursor-pointer text-blue-600"
              : "opacity-40 cursor-not-allowed text-slate-400"
              }`}
          >
            <ChevronDown size={18} />
          </button>

          <button
            onClick={onAddSheet}
            title="Add Sheet After"
            className="w-8 h-8 rounded-md bg-white border border-slate-200 flex items-center justify-center hover:bg-green-50 hover:shadow-md hover:-translate-y-0.5 transition-all shadow-sm text-green-600"
          >
            <Plus size={18} />
          </button>
          <button
            onClick={() => canDelete && onDeleteSheet()}
            title="Delete Sheet"
            disabled={!canDelete}
            className={`w-8 h-8 rounded-md bg-white border border-slate-200 flex items-center justify-center transition-all shadow-sm ${canDelete
              ? "hover:bg-red-50 hover:shadow-md hover:-translate-y-0.5 cursor-pointer text-red-600"
              : "opacity-40 cursor-not-allowed text-slate-400"
              }`}
          >
            <X size={18} />
          </button>
          <button
            onClick={onToggleLock}
            title={isLocked ? "Unlock Sheet" : "Lock Sheet"}
            className={`w-8 h-8 rounded-md border flex items-center justify-center hover:shadow-md hover:-translate-y-0.5 transition-all shadow-sm ${isLocked
              ? "bg-yellow-400 border-yellow-500 text-yellow-900"
              : "bg-white border-slate-200 hover:bg-slate-50 text-slate-600"
              }`}
          >
            {isLocked ? <Unlock size={18} /> : <Lock size={18} />}
          </button>
        </div>
      </div>

      {/* A4 Sheet */}
      <div
        ref={sheetRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onMouseMove={(e) => {
          // Handle text box dragging
          handleTextBoxMouseMove(e);

          // Handle stamp dragging
          if (isDraggingStamp && onAddStamp && sheetStamps?.[sheetId]) {
            const rect = sheetRef.current?.getBoundingClientRect();
            if (!rect) return;

            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const newX = x - stampDragOffset.x;
            const newY = y - stampDragOffset.y;

            onAddStamp(
              sheetId,
              newX,
              newY,
              sheetStamps[sheetId].width,
              sheetStamps[sheetId].height
            );
          }
        }}
        onMouseUp={() => {
          handleTextBoxMouseUp();
          if (isDraggingStamp) {
            setIsDraggingStamp(false);
            setShowStampControls(false);
          }
        }}
        className="shadow-2xl border border-slate-200 relative overflow-hidden bg-white"
        style={{
          width: "210mm",
          height: "297mm",
        }}
      >
        {/* Safe Area Guide */}
        <div className="absolute top-[3mm] left-[3mm] right-[3mm] bottom-[3mm] border border-dashed border-slate-300 pointer-events-none z-10 print:hidden" />

        {/* Letterhead - Professional 3-Section Header - ALWAYS VISIBLE ON ALL SHEETS */}
        <div className="absolute top-[3mm] left-[3mm] right-[3mm] grid grid-cols-[1fr_auto_1fr] gap-0 z-30">
          {/* Left Section - Identity (extends to safe area) */}
          <div className="flex flex-col justify-center items-start bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-slate-300 px-3 shadow-sm py-[2mm]">
            <div className="font-bold text-slate-800 text-left text-[18px] leading-[1.3]">
              {surveyDetails?.entityType === "Individual"
                ? surveyDetails?.surveyorName || "RAJIV Chauhan"
                : surveyDetails?.companyName || "TASK Insurance"}
            </div>
            <div className="text-sm text-slate-600 text-left text-[11px] leading-[1.2]">
              {surveyDetails?.entityType === "Individual"
                ? "Surveyor & Loss Assessor"
                : "Surveyors & Loss Assessors"}
            </div>
          </div>

          {/* Middle Section - Sheet Type & Reference (fixed width) */}
          <div className="flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 border-y-2 border-slate-300 px-6 shadow-sm min-w-[180px]">
            <div className="font-bold text-indigo-700 text-center text-[16px] leading-[1.2] tracking-[0.5px]">
              {activeTab === "documents" ? "DOCs-SHEET" : "PHOTO SHEET"}
            </div>
            <div className="font-semibold text-center text-[10px] leading-[1.2] text-[#0066CC]">
              {urlReferenceNumber ||
                surveyDetails?.referenceNumber ||
                "Ref. No.: SM0021/TASK/2025-26/00001"}
            </div>
          </div>

          {/* Right Section - Survey Department & Asset (extends to safe area) */}
          <div className="flex flex-col justify-center items-end bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-slate-300 px-3 shadow-sm">
            <div className="font-bold text-right text-purple-700 text-[16px] leading-[1.3]">
              {surveyDetails?.department
                ? `${surveyDetails.department} Survey`
                : selectedDepartment
                  ? `${selectedDepartment} Survey`
                  : "Motor Survey"}
            </div>
            <div className="font-semibold text-right text-purple-600 text-[11px] leading-[1.2]">
              {urlAssetDetail ||
                surveyDetails?.assetDetails ||
                surveyDetails?.vehicleNumber ||
                "Asset: UP-17C-9291"}
            </div>
          </div>
        </div>

        {/* Sheet Content */}
        <div className="w-full h-full flex items-center justify-center text-center relative">
          {/* Yellow Instructions Box - Shows on 6-photo and 2-photo layouts, positioned 3mm below letterhead */}
          {/* {(selectedLayout === 6 || selectedLayout === 2) && (
            <div className="absolute left-0 right-0 z-40 pointer-events-auto top-[18mm]">
              <div className="mx-4 p-2.5 rounded border-2 border-yellow-600 bg-[#FFF9E6]">
                <textarea
                  value={headerData.instructions}
                  onChange={(e) =>
                    setHeaderData({
                      ...headerData,
                      instructions: e.target.value,
                    })
                  }
                  className="w-full bg-transparent border-none outline-none resize-none leading-tight text-[12px] leading-[1.3] min-h-[50px]"
                  rows={3}
                  placeholder="Enter survey instructions..."
                />
              </div>
            </div>
          )} */}

          {/* Photo Layout Frames */}
          {(selectedLayout === 8 ||
            selectedLayout === 6 ||
            selectedLayout === 4 ||
            selectedLayout === 2 ||
            selectedLayout === 1) &&
            photoFrames.map((frame) => {
              // Find photo for this specific frame on this specific sheet
              // droppedItems is already filtered by sheetId from parent, so just match frameIndex
              // Find and filter frame item based on active tab
              const framePhoto = droppedItems.find(
                (item) =>
                  item.frameIndex === frame.index &&
                  (activeTab === "documents"
                    ? item.type === "document"
                    : item.type !== "document")
              );

              return (
                <div
                  key={`frame-${sheetId}-${frame.index}`}
                  className={`absolute border-2 flex items-center justify-center overflow-hidden transition-all cursor-pointer ${activeTab === "documents"
                    ? "border-emerald-300 border-dashed hover:border-emerald-400 bg-gradient-to-br from-emerald-50/60 to-teal-50/60"
                    : "border-slate-300 border-dashed hover:border-blue-400 bg-gradient-to-br from-cyan-50/40 to-blue-50/40"
                    } ${!framePhoto ? "print:hidden" : ""}`}
                  style={{
                    left: `${frame.x}px`,
                    top: `${frame.y}px`,
                    width: `${frame.width}px`,
                    height: `${frame.height}px`,
                    borderRadius: "6px",
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (isLocked) return; // Don't allow drops on locked sheets

                    try {
                      const dataStr = e.dataTransfer.getData("text/plain");
                      if (!dataStr || dataStr.trim() === "") return;

                      const cleanedStr = dataStr.trim();

                      // Check if data starts with http/https - indicates image drag instead of gallery item
                      if (
                        cleanedStr.startsWith("http://") ||
                        cleanedStr.startsWith("https://")
                      ) {
                        console.warn(
                          "Image URL detected instead of gallery item data. Please drag from the gallery panel."
                        );
                        return;
                      }

                      const data = JSON.parse(cleanedStr);

                      if (!data.id || !data.name || !data.type) return;

                      // Already inside normalized context if we use frame.x/y
                      onDrop(
                        data,
                        sheetId,
                        frame.x + 10,
                        frame.y + 10,
                        frame.index
                      );
                    } catch (err) {
                      console.error("Drop error:", err);
                      return;
                    }
                  }}
                >
                  {(frame as any).position && (
                    <div className="absolute top-1 left-1 text-xs text-blue-600 font-semibold z-10 bg-white/80 px-1.5 py-0.5 rounded print:hidden">
                      {(frame as any).position}
                    </div>
                  )}

                  {framePhoto ? (
                    <div className="w-full h-full relative group">
                      {/* Display actual photo if available */}
                      {framePhoto.imageUrl ? (
                        <ImageWithFallback
                          src={framePhoto.imageUrl}
                          alt={framePhoto.name}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-slate-400">
                          No Preview
                        </div>
                      )}
                      <div className="absolute bottom-1 left-1 bg-black/70 text-white text-xs px-2 py-0.5 rounded font-medium">
                        {activeTab === "documents"
                          ? `Document-${frame.label}`
                          : `Photo-${frame.label}`}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemovePhoto(
                            framePhoto.id,
                            framePhoto.frameIndex,
                            sheetId
                          );
                        }}
                        className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 print:hidden shadow-md"
                        title="Remove Photo"
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <div className="text-slate-500 text-center p-2">
                      <div className="text-sm">
                        {activeTab === "documents"
                          ? `Document-${frame.label}`
                          : `Photo-${frame.label}`}
                      </div>
                      <small className="text-xs text-slate-400">
                        Drag Here
                      </small>
                    </div>
                  )}
                </div>
              );
            })}

          {/* Removed blank page message - now defaults to 8-photo layout */}

          {/* Dropped Items (non-layout mode) - already filtered by sheetId from parent */}
          {!selectedLayout &&
            droppedItems
              .filter((item) => item.frameIndex === undefined)
              .map((item) => (
                <div
                  key={`dropped-${sheetId}-${item.id}`}
                  className="absolute px-3 py-2 rounded-md shadow-md text-sm max-w-[150px]"
                  style={{
                    left: `${item.x}px`,
                    top: `${item.y}px`,
                    background:
                      "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white truncate font-medium">
                      {item.name}
                    </span>
                    <div className="text-white text-xs opacity-75">
                      {item.number}
                    </div>
                  </div>
                </div>
              ))}

          {/* Text Boxes */}
          {localTextBoxes
            .filter((tb) => tb.sheetId === sheetId)
            .map((tb) => (
              <div
                key={tb.id}
                className="absolute px-3 py-2 rounded-md text-sm cursor-move group border-2 shadow-sm"
                style={{
                  left: `${tb.x}px`,
                  top: `${tb.y}px`,
                  backgroundColor: "rgba(173, 216, 230, 0.3)", // Light blue transparent
                  borderColor: "#60a5fa",
                  color: "#1e40af",
                  fontWeight: "600",
                }}
                onMouseDown={(e) => handleTextBoxMouseDown(e, tb.id)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setContextMenu({
                    x: e.clientX,
                    y: e.clientY,
                    type: "textbox",
                    id: tb.id,
                  });
                }}
                contentEditable
                suppressContentEditableWarning
              >
                <Move className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                {tb.text}
              </div>
            ))}

          {/* Drawing Canvas */}
          <canvas
            ref={canvasRef}
            className={`absolute z-20 inset-0 ${currentTool
              ? "pointer-events-auto cursor-crosshair"
              : "pointer-events-none"
              }`}
            style={{
              cursor: currentTool
                ? "crosshair"
                : selectedShape
                  ? "move"
                  : "default",
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onContextMenu={(e) => {
              e.preventDefault();
              if (selectedShape) {
                setContextMenu({
                  x: e.clientX,
                  y: e.clientY,
                  type: "shape",
                  id: selectedShape,
                });
              }
            }}
          />

          {/* STAMP OVERLAY - NEW */}
          {stampImage && sheetStamps?.[sheetId]?.visible && (
            <div
              className="absolute print:opacity-100 cursor-move group"
              style={{
                left: `${sheetStamps[sheetId].x}px`,
                top: `${sheetStamps[sheetId].y}px`,
                width: `${sheetStamps[sheetId].width}px`,
                height: `${sheetStamps[sheetId].height}px`,
                zIndex: 100,
              }}
              onMouseDown={(e) => {
                e.stopPropagation();
                if (isLocked) return;

                const rect = sheetRef.current?.getBoundingClientRect();
                if (!rect) return;

                const { x, y } = getNormalizedCoords(e.clientX, e.clientY);

                setIsDraggingStamp(true);
                setStampDragOffset({
                  x: x - sheetStamps[sheetId].x,
                  y: y - sheetStamps[sheetId].y,
                });
              }}
              onMouseEnter={() => setShowStampControls(true)}
              onMouseLeave={() =>
                !isDraggingStamp && setShowStampControls(false)
              }
            >
              <img
                src={stampImage}
                alt="Company Stamp"
                className="w-full h-full object-contain pointer-events-none select-none opacity-95"
                draggable={false}
              />

              {/* Stamp Controls - Show on Hover */}
              {(showStampControls || isDraggingStamp) && !isLocked && (
                <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 flex gap-2 print:hidden">
                  <div className="bg-emerald-600 text-white text-xs px-3 py-1.5 rounded-lg shadow-lg font-medium">
                    {isDraggingStamp
                      ? "Release to place"
                      : "Drag to reposition"}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onRemoveStamp) {
                        onRemoveStamp(sheetId);
                      }
                    }}
                    className="bg-red-600 hover:bg-red-700 text-white px-2 py-1.5 rounded-lg shadow-lg text-xs font-bold transition-colors flex items-center gap-1"
                    title="Remove Stamp"
                  >
                    <X size={14} strokeWidth={3} />
                    Remove
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Stamp Mode Click Handler - Apply stamp to this sheet */}
          {stampMode && stampImage && !sheetStamps?.[sheetId]?.visible && (
            <div
              className="absolute inset-0 bg-emerald-500/10 border-4 border-emerald-500 border-dashed rounded-lg flex items-center justify-center cursor-pointer print:hidden z-40"
              onClick={() => {
                // Calculate default position: center bottom, 5mm from bottom
                const mmToPx = (mm: number) => (mm * 96) / 25.4;
                const sheetWidthPx = mmToPx(210);
                const sheetHeightPx = mmToPx(297);
                const stampWidth = mmToPx(40); // 40mm wide stamp
                const stampHeight = mmToPx(26.67); // 3:2 ratio (40mm / 1.5)
                const marginBottom = mmToPx(5); // 5mm from bottom

                const defaultX = (sheetWidthPx - stampWidth) / 2; // Center horizontally
                const defaultY = sheetHeightPx - marginBottom - stampHeight; // 5mm from bottom

                if (onAddStamp) {
                  onAddStamp(
                    sheetId,
                    defaultX,
                    defaultY,
                    stampWidth,
                    stampHeight
                  );
                }
              }}
            >
              <div className="bg-white px-6 py-4 rounded-lg shadow-2xl border-2 border-emerald-500 text-center">
                <div className="text-emerald-700 font-bold text-lg mb-2">
                  Click to Apply Stamp
                </div>
                <div className="text-sm text-slate-600">
                  Stamp will be placed at center-bottom
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="fixed bg-white border border-slate-300 rounded-md shadow-lg z-50 py-1 min-w-[120px]"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => {
              if (contextMenu.type === "shape") {
                handleDeleteShape();
              } else {
                handleDeleteTextBox(contextMenu.id);
              }
            }}
            className="w-full px-3 py-2 text-left text-sm hover:bg-red-50 text-red-600 flex items-center gap-2"
          >
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}