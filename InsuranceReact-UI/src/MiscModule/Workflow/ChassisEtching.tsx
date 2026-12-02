import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ChangeEvent,
  type DragEvent,
  type MouseEvent,
} from "react";

const PLATE_WIDTH = 1600;
const PLATE_HEIGHT = 130;

const MIN_ZOOM = 0.1;
const MAX_ZOOM = 5;
const ZOOM_STEP = 0.1;

interface ImagePosition {
  x: number;
  y: number;
}

export interface ChassisEtchingProps {
  value: string;
  imageUrl?: string | null;
  alt?: string;
  className?: string;
  style?: CSSProperties;

  // Parent component handles the existing upload API.
  onImageSelected?: (file: File) => void | Promise<void>;

  // Parent component handles image removal.
  onImageRemoved?: () => void;
}

export function ChassisEtching({
  value,
  imageUrl,
  alt,
  className,
  style,
  onImageSelected,
  onImageRemoved,
}: ChassisEtchingProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sourceImageRef = useRef<HTMLImageElement | null>(null);

  const dragStartRef = useRef<ImagePosition>({ x: 0, y: 0 });
  const dragOriginRef = useRef<ImagePosition>({ x: 0, y: 0 });
  const positionRef = useRef<ImagePosition>({ x: 0, y: 0 });

  const [previewUrl, setPreviewUrl] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");

  const [zoom, setZoom] = useState(1);

  const [position, setPosition] = useState<ImagePosition>({
    x: 0,
    y: 0,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");

  const displayImage = previewUrl || imageUrl || "";

  // Revoke temporary object URLs when they are replaced or removed.
  useEffect(() => {
    return () => {
      if (previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }

      if (sourceUrl.startsWith("blob:")) {
        URL.revokeObjectURL(sourceUrl);
      }
    };
  }, [previewUrl, sourceUrl]);

  const openFilePicker = () => {
    inputRef.current?.click();
  };

  // Select an image and open the adjustment editor.
  const processFile = (file?: File) => {
    if (!file) return;

    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Image size should not exceed 10 MB.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);

    setSourceUrl(objectUrl);

    sourceImageRef.current = null;

    setZoom(1);

    setPosition({ x: 0, y: 0 });
    positionRef.current = { x: 0, y: 0 };

    setIsEditing(true);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    processFile(event.target.files?.[0]);

    // Allow selecting the same image again.
    event.target.value = "";
  };

  // Load the selected image.
  useEffect(() => {
    if (!sourceUrl || !isEditing) return;

    const image = new Image();

    image.onload = () => {
      sourceImageRef.current = image;
      drawPreview(zoom, positionRef.current);
    };

    image.onerror = () => {
      setError("Unable to load the selected image.");
    };

    image.src = sourceUrl;

    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [sourceUrl, isEditing]);

  // Draw the image into the fixed chassis crop dimensions.
  const drawPreview = (currentZoom: number, currentPosition: ImagePosition) => {
    const canvas = canvasRef.current;
    const image = sourceImageRef.current;

    if (!canvas || !image) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    canvas.width = PLATE_WIDTH;
    canvas.height = PLATE_HEIGHT;

    ctx.clearRect(0, 0, PLATE_WIDTH, PLATE_HEIGHT);

    // Background for areas outside the photograph.
    ctx.fillStyle = "#e9edf1";
    ctx.fillRect(0, 0, PLATE_WIDTH, PLATE_HEIGHT);

    // Base scale covers the fixed crop frame.
    const baseScale = Math.max(
      PLATE_WIDTH / image.width,
      PLATE_HEIGHT / image.height,
    );

    const finalScale = baseScale * currentZoom;

    const drawWidth = image.width * finalScale;
    const drawHeight = image.height * finalScale;

    const x = (PLATE_WIDTH - drawWidth) / 2 + currentPosition.x;

    const y = (PLATE_HEIGHT - drawHeight) / 2 + currentPosition.y;

    ctx.drawImage(image, x, y, drawWidth, drawHeight);
  };

  // Redraw whenever zoom or image position changes.
  useEffect(() => {
    if (isEditing) {
      drawPreview(zoom, position);
    }
  }, [zoom, position, isEditing]);

  // Start dragging the image.
  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    event.preventDefault();

    event.currentTarget.setPointerCapture(event.pointerId);

    dragStartRef.current = {
      x: event.clientX,
      y: event.clientY,
    };

    dragOriginRef.current = {
      ...positionRef.current,
    };

    setIsDragging(true);
  };

  // Move the image inside the fixed crop frame.
  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;

    const rect = event.currentTarget.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const nextPosition = {
      x:
        dragOriginRef.current.x +
        (event.clientX - dragStartRef.current.x) * (PLATE_WIDTH / rect.width),

      y:
        dragOriginRef.current.y +
        (event.clientY - dragStartRef.current.y) * (PLATE_HEIGHT / rect.height),
    };

    positionRef.current = nextPosition;

    setPosition(nextPosition);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  // Zoom can now go below 100%.
  const handleZoomChange = (value: number) => {
    const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));

    setZoom(Number(nextZoom.toFixed(2)));
  };

  const handleZoomIn = () => {
    handleZoomChange(zoom + ZOOM_STEP);
  };

  const handleZoomOut = () => {
    handleZoomChange(zoom - ZOOM_STEP);
  };

  // Reset image position and zoom.
  const handleReset = () => {
    setZoom(1);

    setPosition({ x: 0, y: 0 });

    positionRef.current = { x: 0, y: 0 };
  };

  // Export the adjusted image and send it ONCE to the parent.
  const handleApply = async () => {
    const canvas = canvasRef.current;

    if (!canvas || !sourceImageRef.current) {
      setError("Please select an image first.");
      return;
    }

    if (isApplying) return;

    setIsApplying(true);
    setError("");

    try {
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (result) => {
            if (result) {
              resolve(result);
            } else {
              reject(new Error("Unable to process chassis image."));
            }
          },
          "image/jpeg",
          0.95,
        );
      });

      const adjustedFile = new File([blob], `CHASSIS_${Date.now()}.jpg`, {
        type: "image/jpeg",
      });

      const localPreview = URL.createObjectURL(blob);

      // Existing parent upload callback - call only once.
      await onImageSelected?.(adjustedFile);

      // Show the final adjusted image in the report.
      setPreviewUrl((previous) => {
        if (previous.startsWith("blob:")) {
          URL.revokeObjectURL(previous);
        }

        return localPreview;
      });

      setIsEditing(false);
      setSourceUrl("");

      sourceImageRef.current = null;
    } catch (err) {
      console.error("Chassis image apply failed:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to save chassis photograph.",
      );
    } finally {
      setIsApplying(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setSourceUrl("");

    sourceImageRef.current = null;

    setError("");
  };

  const handleRemove = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    setPreviewUrl("");
    setError("");
    setIsEditing(false);

    onImageRemoved?.();

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();

    processFile(event.dataTransfer.files?.[0]);
  };

  return (
    <div
      className={className}
      style={{
        width: "100%",
        ...style,
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleFileChange}
        style={{ display: "none" }}
      />

      {/* FINAL IMAGE - Used in the report and PDF. */}
      <div
        onClick={!displayImage ? openFilePicker : undefined}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
        style={{
          width: "100%",
          aspectRatio: `${PLATE_WIDTH} / ${PLATE_HEIGHT}`,
          minHeight: 85,
          maxHeight: 125,
          position: "relative",
          overflow: "hidden",
          boxSizing: "border-box",
          border: displayImage ? "1px solid #cbd5e1" : "1px dashed #2563eb",
          background: "#e9edf1",
          cursor: displayImage ? "default" : "pointer",
        }}
      >
        {displayImage ? (
          <>
            <img
              src={displayImage}
              alt={alt || `Chassis photograph: ${value}`}
              style={{
                width: "100%",
                height: "100%",
                display: "block",
                objectFit: "cover",
                objectPosition: "center",
              }}
            />

            {/* Screen-only controls: never appear in PDF. */}
            <div
              className="no-print"
              data-html2canvas-ignore="true"
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "center",
                paddingBottom: 6,
                pointerEvents: "none",
              }}
            >
              {/* <span
                style={{
                  background: "rgba(15,23,42,.75)",
                  color: "#fff",
                  padding: "4px 10px",
                  borderRadius: 4,
                  fontSize: 10,
                }}
              >
                Click or drag to change chassis photo
              </span> */}
            </div>

            <button
              type="button"
              className="no-print"
              data-html2canvas-ignore="true"
              onClick={handleRemove}
              style={{
                position: "absolute",
                top: 7,
                right: 7,
                zIndex: 2,
                border: "none",
                borderRadius: 4,
                padding: "5px 10px",
                background: "#dc2626",
                color: "#fff",
                fontSize: 10,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Remove
            </button>

            <button
              type="button"
              className="no-print"
              data-html2canvas-ignore="true"
              onClick={openFilePicker}
              style={{
                position: "absolute",
                top: 7,
                left: 7,
                zIndex: 2,
                border: "none",
                borderRadius: 4,
                padding: "5px 10px",
                background: "#1d4ed8",
                color: "#fff",
                fontSize: 10,
                cursor: "pointer",
              }}
            >
              Change Photo
            </button>
          </>
        ) : (
          <div
            style={{
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              color: "#475569",
            }}
          >
            <span style={{ fontSize: 25 }}>📷</span>

            <strong
              style={{
                fontSize: 12,
                color: "#2563eb",
              }}
            >
              Upload Chassis Photograph
            </strong>

            <span style={{ fontSize: 10 }}>
              Click or drag and drop an image
            </span>
          </div>
        )}
      </div>

      {/* FIXED-SIZE CHASSIS IMAGE ADJUSTMENT EDITOR */}
      {isEditing && (
        <div
          className="no-print"
          data-html2canvas-ignore="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 99999,
            background: "rgba(15,23,42,.78)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            style={{
              width: "min(950px, 96vw)",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#fff",
              borderRadius: 12,
              padding: 20,
              boxShadow: "0 20px 60px rgba(0,0,0,.3)",
            }}
          >
            <h3
              style={{
                margin: "0 0 6px",
                fontSize: 19,
                color: "#0f172a",
              }}
            >
              Adjust Chassis Photograph
            </h3>

            <p
              style={{
                margin: "0 0 16px",
                color: "#64748b",
                fontSize: 13,
                lineHeight: 1.5,
              }}
            >
              Zoom in or out and drag the photograph to position the chassis
              number inside the fixed crop frame. The final image will be saved
              at 1600 × 130 pixels.
            </p>

            {/* Fixed output crop frame. */}
            <div
              style={{
                width: "100%",
                background: "#e2e8f0",
                border: "1px solid #94a3b8",
                overflow: "hidden",
                touchAction: "none",
              }}
            >
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onLostPointerCapture={handlePointerUp}
                style={{
                  display: "block",
                  width: "100%",
                  height: "auto",
                  aspectRatio: `${PLATE_WIDTH} / ${PLATE_HEIGHT}`,
                  cursor: isDragging ? "grabbing" : "grab",
                  touchAction: "none",
                }}
              />
            </div>

            {/* Zoom controls. */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 12,
                marginTop: 18,
              }}
            >
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoom <= MIN_ZOOM}
                style={zoomButtonStyle}
              >
                − Zoom out
              </button>

              <strong
                style={{
                  minWidth: 48,
                  textAlign: "center",
                  fontSize: 13,
                }}
              >
                {Math.round(zoom * 100)}%
              </strong>

              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoom >= MAX_ZOOM}
                style={zoomButtonStyle}
              >
                + Zoom in
              </button>

              <input
                type="range"
                min={MIN_ZOOM}
                max={MAX_ZOOM}
                step={0.05}
                value={zoom}
                onChange={(event) =>
                  handleZoomChange(Number(event.target.value))
                }
                style={{
                  flex: 1,
                  minWidth: 130,
                  accentColor: "#2563eb",
                  cursor: "pointer",
                }}
                aria-label="Chassis image zoom"
              />

              <button
                type="button"
                onClick={handleReset}
                style={zoomButtonStyle}
              >
                Reset
              </button>

              <span style={{ flex: 1 }} />

              <button
                type="button"
                onClick={handleCancel}
                disabled={isApplying}
                style={{
                  border: "none",
                  background: "#fff",
                  color: "#334155",
                  padding: "9px 15px",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleApply}
                disabled={isApplying}
                style={{
                  border: "none",
                  borderRadius: 6,
                  padding: "10px 20px",
                  background: isApplying ? "#94a3b8" : "#2563eb",
                  color: "#fff",
                  fontWeight: 600,
                  cursor: isApplying ? "wait" : "pointer",
                }}
              >
                {isApplying ? "Saving..." : "Apply Crop"}
              </button>
            </div>

            <p
              style={{
                margin: "12px 0 0",
                color: "#64748b",
                fontSize: 11,
              }}
            >
              Tip: Use the slider to zoom out below 100%, then drag the image to
              position the chassis number.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div
          style={{
            marginTop: 5,
            color: "#dc2626",
            fontSize: 11,
          }}
        >
          {error}
        </div>
      )}
    </div>
  );
}

const zoomButtonStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: 6,
  background: "#fff",
  color: "#334155",
  padding: "8px 12px",
  fontSize: 12,
  cursor: "pointer",
};
