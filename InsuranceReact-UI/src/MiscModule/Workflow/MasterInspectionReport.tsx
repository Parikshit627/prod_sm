import React, { useState, useEffect, useRef, useMemo } from "react";
import { useReactToPrint } from "react-to-print";
import { toast } from "sonner";
import QRCode from "qrcode";
import {
  Loader2,
  Car,
  CarFront,
  Wrench,
  CircleDot,
  Armchair,
  Package,
  PanelsTopLeft,
} from "lucide-react";

import {
  miscInspectionService,
  InspectionCard,
  InspectionField,
} from "../services/misc-inspection-service";
import html2canvas from "html2canvas-pro";
import jsPDF from "jspdf";
import html2pdf from "html2pdf.js";

// ============================================================================
// TYPE DEFINITIONS & INTERFACES
// ============================================================================
interface VehicleInfo {
  reg: string;
  make: string;
  dor: string;
  chassis: string;
  fuel: string;
  mfg: string;
  engine: string;
  color: string;
  odo: string;
  owner: string;
  mobile: string;
  insurer: string;
  office: string;
  hpa?: string;
  "hpa-other"?: string;
  branch?: string;
  vehicleCategory?: string;
  referenceNo?: string;
}

interface MetaInfo {
  vehicleType: string;
  rcStatus: string;
  reportRef: string;
  inspectedOn: string;
  location: string;
}

interface PhotoItem {
  id: string;
  url: string;
  caption: string;
  aiFlagged: boolean;
}

interface AIFinding {
  photoId: string;
  section: string;
  partName: string;
  status: string;
  confidence: number;
}

interface MarineInspectionReportProps {
  cattleIntimationGenId: number | undefined;
  referenceNo: string;
  inspectionGenId?: number;
}

// ============================================================================
// CONFIGURATION CONSTANTS
// ============================================================================
const CONFIG = {
  MAX_PARTS_PER_SECTION: 12,
  SEVERITY_WEIGHTS: {
    Intact: 0,
    Dent: 0.5,
    Pressed: 0.6,
    Missing: 1,
    Broken: 1,
    "Not Available": 0.4,
  } as Record<string, number>,
  DAMAGE_THRESHOLDS: { review: 15, reject: 35 },
};

const TYPE_COLORS: Record<string, string> = {
  PRIVATE: "#2F75B5",
  COMMERCIAL: "#FF9800",
  TAXI: "#f59e0b",
  TWO_WHEELER: "#D81B60",
  MISC: "#E53935",
  THREE_WHEELER: "#10b981",
};

const CARD_COLORS: Record<string, string> = {
  "Left Side Parts": "#3B82F6",
  "Right Side Parts": "#8B5CF6",
  "Glass Parts": "#06B6D4",
  "Front Parts": "#10B981",
  "Rear Parts": "#F59E0B",
  "Interior Parts": "#EC4899",
  "Interior / Accessories": "#EC4899",
  "Engine Chamber": "#EF4444",
  Wheels: "#6366F1",
  "Misc Parts": "#64748B",
};

const MOCK_STATUS_OPTIONS = [
  { value: "Intact", color: "#10b981", clazz: "status-intact" },
  { value: "Dent", color: "#f59e0b", clazz: "status-damage" },
  { value: "Pressed", color: "#fb923c", clazz: "status-damage" },
  { value: "Missing", color: "#a855f7", clazz: "status-damage" },
  { value: "Broken", color: "#ef4444", clazz: "status-damage" },
  { value: "Not Available", color: "#6b7280", clazz: "status-na" },
];

const MOCK_AI_FINDINGS: AIFinding[] = [
  {
    photoId: "db-1",
    section: "Front Section Layout",
    partName: "Front Bumper",
    status: "Dent",
    confidence: 0.91,
  },
  {
    photoId: "db-1",
    section: "Front Section Layout",
    partName: "Fr. Head Light RHS",
    status: "Broken",
    confidence: 0.86,
  },
  {
    photoId: "db-1",
    section: "Front Section Layout",
    partName: "Fr. Indicator RHS",
    status: "Dent",
    confidence: 0.77,
  },
  {
    photoId: "db-1",
    section: "Front Section Layout",
    partName: "Front Panel / Bonnet",
    status: "Broken",
    confidence: 0.68,
  },
  {
    photoId: "db-1",
    section: "Right Side Components",
    partName: "RHS Fender",
    status: "Dent",
    confidence: 0.72,
  },
  {
    photoId: "db-1",
    section: "Right Side Components",
    partName: "RHS RVM",
    status: "Missing",
    confidence: 0.93,
  },
  {
    photoId: "db-2",
    section: "Left Side Components",
    partName: "LHS Front Door",
    status: "Pressed",
    confidence: 0.79,
  },
  {
    photoId: "db-2",
    section: "Left Side Components",
    partName: "LHS Fender",
    status: "Dent",
    confidence: 0.84,
  },
  {
    photoId: "db-2",
    section: "Left Side Components",
    partName: "LHS RVM",
    status: "Missing",
    confidence: 0.95,
  },
  {
    photoId: "db-2",
    section: "Left Side Components",
    partName: "LHS Pillar Front (A)",
    status: "Dent",
    confidence: 0.66,
  },
  {
    photoId: "db-2",
    section: "Glass Matrix Elements",
    partName: "Front W/S Glass",
    status: "Broken",
    confidence: 0.81,
  },
  {
    photoId: "db-3",
    section: "Rear Structural Cluster",
    partName: "Rear Bumper",
    status: "Broken",
    confidence: 0.97,
  },
  {
    photoId: "db-3",
    section: "Rear Structural Cluster",
    partName: "Rear Indicator RHS",
    status: "Broken",
    confidence: 0.9,
  },
  {
    photoId: "db-3",
    section: "Rear Structural Cluster",
    partName: "Tail Light RHS",
    status: "Not Available",
    confidence: 0.88,
  },
  {
    photoId: "db-3",
    section: "Rear Structural Cluster",
    partName: "Dickey/Trunk LID",
    status: "Pressed",
    confidence: 0.73,
  },
  {
    photoId: "db-3",
    section: "Glass Matrix Elements",
    partName: "Rear W/S Glass",
    status: "Broken",
    confidence: 0.7,
  },
  {
    photoId: "db-3",
    section: "Right Side Components",
    partName: "RHS Front Door",
    status: "Pressed",
    confidence: 0.62,
  },
];

// ============================================================================
// HELPER UTILITIES
// ============================================================================
const hexToRgba = (hex: string, alpha: number) => {
  const h = hex.replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  const n = parseInt(full, 16);
  return `rgba(${(n >>> 16) & 255}, ${(n >>> 8) & 255}, ${n & 255}, ${alpha})`;
};

const formatDate = (dateString: string) => {
  if (!dateString) return "";

  const [year, month, day] = dateString.split("T")[0].split("-");

  return `${day}/${month}/${year}`;
};

// ============================================================================
// WORKSPACE MAIN CONTAINER COMPONENT
// ============================================================================
export default function MasterInspectionReport({
  cattleIntimationGenId,
  referenceNo,
  inspectionGenId,
}: MarineInspectionReportProps) {
  const [activeStage, setActiveStage] = useState<"analysis" | "inspection">(
    "analysis",
  );
  const [vehicleType, setVehicleType] = useState<string | null>(null);
  const [cards, setCards] = useState<InspectionCard[]>([]);
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [qrCodeImage, setQrCodeImage] = useState("");
  const [meta, setMeta] = useState<MetaInfo>({
    vehicleType: "COMMERCIAL",
    rcStatus: "Active (Verified)",
    reportRef: referenceNo || "SM23112025XXX",
    inspectedOn: "12/12/2025 at 13:40",
    location: "Baraut-250611 ( Longitude, Latitude)",
  });

  // State variables for dynamic vehicle profile integration
  const [vehicleInfo, setVehicleInfo] = useState<VehicleInfo>({
    reg: "",
    make: "",
    dor: "",
    chassis: "",
    fuel: "",
    mfg: "",
    engine: "",
    color: "",
    odo: "",
    owner: "",
    mobile: "",
    insurer: "",
    office: "",
    hpa: "",
    "hpa-other": "",
    branch: "",
    vehicleCategory: "",
    referenceNo: "",
  });

  const [inspectionNote, setInspectionNote] = useState<string>(
    `<strong>Note:</strong>This report generated by SURVEYMASTER's AI-powered auto-damage detection system & should be read together with the attached vehicle photos showing the damages. A human-verified inspection report is also available on request for legal purposes. Please keep original photos and the generated report for evidence. Contact support for verification & legal assistance.`,
  );
  const [recommendation, setRecommendation] = useState<string>("recommended");
  const [isDataReady, setIsDataReady] = useState(false);
  const [isAIFetching, setIsAIFetching] = useState(false);
  const [isPhotoLoading, setIsPhotoLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [toastInstance, setToast] = useState<{
    msg: string;
    type: string;
  } | null>(null);

  // STEP 1: DYNAMIC VEHICLE PROFILE SYNCHRONIZATION DATA FETCH (GET DETAILS)
  useEffect(() => {
    const fetchVehicleDetails = async () => {
      if (!inspectionGenId) {
        setIsDataReady(true);
        return;
      }

      try {
        const res =
          await miscInspectionService.getInspectionDetails(inspectionGenId);

        if (res?.data) {
          const d = res.data;

          if ((d.caseType || "").toUpperCase() === "VALUATION") {
  setRecommendation("valuation");
}

          setVehicleInfo({
            reg: d.registrationNumber || "",
            make: `${d.make || ""} ${d.model || ""} ${d.variant || ""}`.trim(),
            owner: d.ownerName || "",
            mobile: d.ownerPhone || "",
            fuel: d.fuelType || "",
            color: d.color || "",
            mfg: d.year || "",
            dor: formatDate(d.registrationDate),
            chassis: d.chassisNumber || "",
            engine: d.engineNumber || "",
            odo: d.odometer || "",
            insurer: d.assigningBankName || "",
            office: d.branch || "",
            branch: d.branch || "",
            vehicleCategory: d.vehicleCategory || "",
            referenceNo: d.metaData?.referenceNo || "",
          });

          const category = (d.vehicleCategory || "").toLowerCase();
          if (category.includes("private")) {
            setVehicleType("PRIVATE");
          } else if (category.includes("commercial")) {
            setVehicleType("COMMERCIAL");
          } else if (category.includes("taxi") || category.includes("cab")) {
            setVehicleType("TAXI");
          } else if (category.includes("two")) {
            setVehicleType("TWO_WHEELER");
          } else if (category.includes("three")) {
            setVehicleType("THREE_WHEELER");
          } else {
            setVehicleType("MISC");
          }

          setMeta((prev) => ({
            ...prev,
            //reportRef: d.metaData?.referenceNo || prev.reportRef,
            reportRef: d.metaData?.referenceNo || "",
            inspectedOn: `${formatDate(d.assignmentDate)} at ${d.assignmentTime || ""}`,
            location: d.branch || "",
          }));
        }
      } catch (err) {
        console.error("Failed executing vehicle details hydration:", err);
      } finally {
        setIsDataReady(true);
      }
    };

    fetchVehicleDetails();
  }, [inspectionGenId]);

  // STEP 2: DYNAMIC ENDPOINT SYNCHRONIZATION DATA FETCH (GET INSPECTION SHEET)
  useEffect(() => {
    const fetchDynamicSheetData = async () => {
      console.log("fetchDynamicSheetData called", vehicleType);

      if (!inspectionGenId || !vehicleType) {
        console.log("RETURNING EARLY");
        return;
      }

      console.log("ACTUALLY CALLING API");

      try {
        setIsDataReady(false);

        const res = await miscInspectionService.getInspectionSheet(
          inspectionGenId,
          vehicleType,
        );

        if (res.httpStatus === "OK" && res.data?.cards) {
          setCards(res.data.cards);
          setMeta((prev) => ({
            ...prev,
            vehicleType: res.data.cardType,
          }));
          setIsDirty(false);
        }
      } finally {
        setIsDataReady(true);
      }
    };

    fetchDynamicSheetData();
  }, [inspectionGenId, vehicleType]);

  // STEP 3: FETCH PHOTOS FROM FILE SYSTEM
  useEffect(() => {
    const fetchPhotos = async () => {
      if (!vehicleInfo.referenceNo) return;

      setIsPhotoLoading(true);

      try {
        console.log("Fetching Photos :", vehicleInfo.referenceNo);

        const response = await miscInspectionService.fetchPhotos(
          vehicleInfo.referenceNo,
        );

        if (response && response.data) {
          const formattedPhotos = response.data.map(
            (photo: any, index: number) => ({
              id: String(index + 1),

              url: `data:image/jpeg;base64,${photo.base64Data}`,

              caption: photo.docName,

              aiFlagged: false,
            }),
          );

          setPhotos(formattedPhotos);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setIsPhotoLoading(false);
      }
    };

    fetchPhotos();
  }, [vehicleInfo.referenceNo, referenceNo]);

  useEffect(() => {
    if (!inspectionGenId) return;

    const generateQR = async () => {
      try {
        const companyGenId = localStorage.getItem("companyGenId") || "";

        const assetNumber = vehicleInfo.reg; // or actual asset number field if available

        const baseUrl = window.location.origin;

        const qrUrl =
          `${baseUrl}/misc/photowizardView` +
          `?assetNumber=${encodeURIComponent(assetNumber)}` +
          `&companyGenId=${encodeURIComponent(companyGenId)}` +
          `&referenceNo=${encodeURIComponent(vehicleInfo.referenceNo || referenceNo)}` +
          `&insuranceGenId=${inspectionGenId}`;

        console.log(qrUrl);

        console.log("Master Inspection QR URL :", qrUrl);

        const qr = await QRCode.toDataURL(qrUrl, {
          width: 180,
          margin: 1,
        });

        setQrCodeImage(qr);
      } catch (err) {
        console.error("QR Generation Failed", err);
      }
    };

    generateQR();
  }, [inspectionGenId, vehicleInfo.referenceNo, referenceNo]);

  const showToast = (msg: string, type = "info") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2400);
  };

  const handleRunAIDetection = async () => {
    if (!isDataReady) return;
    setIsAIFetching(true);
    await new Promise((resolve) => setTimeout(resolve, 1600));

    setCards((prevCards) => {
      return prevCards.map((card) => {
        const updatedFields = card.fields.map((field) => {
          const matchAI = MOCK_AI_FINDINGS.find(
            (f) =>
              f.section === card.cardName && f.partName === field.fieldName,
          );
          if (matchAI) {
            const statusOpt = MOCK_STATUS_OPTIONS.find(
              (o) => o.value === matchAI.status,
            );
            return {
              ...field,
              fieldValue: matchAI.status,
              statusClass: statusOpt?.clazz || "status-damage",
            };
          }
          return field;
        });
        return { ...card, fields: updatedFields };
      });
    });

    setIsDirty(true);
    showToast("AI scan complete — issues flagged across workspace", "success");
    setIsAIFetching(false);
  };

  const handleSaveInspection = async () => {
    if (!inspectionGenId) return;
    try {
      setIsSaving(true);
      const payload = {
        inspectionGenId: Number(inspectionGenId),
        cardType: vehicleType,
        updatedBy: "TASK Administrator",
        createdBy: "TASK Administrator",
        cards: cards,
      };

      const res = await miscInspectionService.saveInspectionSheet(payload);
      if (res.httpStatus === "OK") {
        setIsDirty(false);
        showToast(
          res.message || "Inspection record sync saved to cloud registry",
          "success",
        );
      }
    } catch (err: any) {
      toast.error("Save processing fault error trace: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        fontFamily: "Inter, sans-serif",
        background: "#f8fafc",
        color: "#0f172a",
      }}
    >
      <nav
        className="workspace-nav"
        style={{
          position: "relative",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          padding: "10px 22px",
          background: "#fff",
          borderBottom: "1px solid #e2e8f0",
          boxShadow: "0 2px 10px rgba(15,23,42,.04)",
          zIndex: 100,
        }}
      >
        <div
          className="brand"
          style={{ display: "flex", alignItems: "center", gap: "10px" }}
        >
          <div
            className="brand-mark"
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "10px",
              background: "linear-gradient(90deg,#3b82f6,#6366f1,#8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow:
                "0 4px 12px rgba(99,102,241,.35), 0 0 0 2px #fff inset",
            }}
          >
            <svg
              style={{
                width: "20px",
                height: "20px",
                stroke: "#fff",
                fill: "none",
                strokeWidth: 2,
              }}
              viewBox="0 0 24 24"
            >
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
          </div>
          <div className="brand-text">
            <div
              className="brand-name"
              style={{
                fontSize: "15.5px",
                fontWeight: 700,
                background: "linear-gradient(90deg,#1e40af,#7c3aed)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              SurveyMaster
            </div>
            <div
              className="brand-eyebrow"
              style={{
                fontFamily: "Roboto Condensed",
                fontSize: "10px",
                fontWeight: 700,
                textTransform: "uppercase",
                color: "#94a3b8",
                letterSpacing: ".06em",
              }}
            >
              Motor Claim Workspace
            </div>
          </div>
        </div>

        <div
          className="stage-track"
          role="tablist"
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            background: "#eef2f7",
            borderRadius: "999px",
            padding: "4px",
          }}
        >
          <button
            className={`stage-btn ${activeStage === "analysis" ? "active" : ""}`}
            onClick={() => setActiveStage("analysis")}
            style={{
              position: "relative",
              zIndex: 2,
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 18px",
              borderRadius: "999px",
              border: "none",
              background: "transparent",
            }}
          >
            <svg
              style={{
                width: "16px",
                height: "16px",
                stroke: activeStage === "analysis" ? "#6366f1" : "#94a3b8",
                fill: "none",
                strokeWidth: 2,
              }}
              viewBox="0 0 24 24"
            >
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            <span
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                lineLight: 1.15,
              }}
            >
              <span
                style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  color: activeStage === "analysis" ? "#0f172a" : "#64748b",
                }}
              >
                Analysis
              </span>
              <span
                style={{
                  fontFamily: "Roboto Condensed",
                  fontSize: "9.5px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  color: "#94a3b8",
                }}
              >
                Photo &amp; damage capture
              </span>
            </span>
          </button>
          <button
            className={`stage-btn ${activeStage === "inspection" ? "active" : ""}`}
            onClick={() => setActiveStage("inspection")}
            style={{
              position: "relative",
              zIndex: 2,
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 18px",
              borderRadius: "999px",
              border: "none",
              background: "transparent",
            }}
          >
            <svg
              style={{
                width: "16px",
                height: "16px",
                stroke: activeStage === "inspection" ? "#6366f1" : "#94a3b8",
                fill: "none",
                strokeWidth: 2,
              }}
              viewBox="0 0 24 24"
            >
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
              <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
              <polyline points="9 14 11 16 15 12" />
            </svg>
            <span
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                lineLight: 1.15,
              }}
            >
              <span
                style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  color: activeStage === "inspection" ? "#0f172a" : "#64748b",
                }}
              >
                Inspection
              </span>
              <span
                style={{
                  fontFamily: "Roboto Condensed",
                  fontSize: "9.5px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  color: "#94a3b8",
                }}
              >
                Senior review &amp; report
              </span>
            </span>
          </button>
        </div>

        <div
          className="workflow-hint"
          style={{ fontSize: "11.5px", color: "#94a3b8", whiteSpace: "nowrap" }}
        >
          <b>Analysis</b> flags damage from photos → <b>Inspection</b> issues
          the final signed-off report
        </div>
      </nav>

      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        {!isDataReady && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifycontent: "center",
              gap: "12px",
              background: "#f8fafc",
              zIndex: 50,
            }}
          >
            <div
              style={{
                width: "34px",
                height: "34px",
                border: "3px solid #e2e8f0",
                borderTopColor: "#6366f1",
                borderRadius: "50%",
                animation: "spin .8s linear infinite",
              }}
            />
            <span
              style={{ fontSize: "12.5px", color: "#64748b", fontWeight: 500 }}
            >
              Hydrating workspace context...
            </span>
          </div>
        )}

        {isPhotoLoading && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 9999,
              background: "rgba(255,255,255,0.92)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Loader2
              size={48}
              className="animate-spin"
              style={{
                color: "#2563eb",
              }}
            />

            <h2
              style={{
                marginTop: 20,
                fontWeight: 600,
              }}
            >
              Loading Inspection Photos...
            </h2>

            <p
              style={{
                color: "#64748b",
                marginTop: 8,
              }}
            >
              Please wait while SurveyMaster prepares the workspace.
            </p>
          </div>
        )}

        {activeStage === "analysis" ? (
          <AnalysisWorkspace
            vehicleType={vehicleType}
            setVehicleType={setVehicleType}
            cards={cards}
            setCards={setCards}
            photos={photos}
            qrCodeImage={qrCodeImage}
            setPhotos={setPhotos}
            isAIFetching={isAIFetching}
            onRunAI={handleRunAIDetection}
            isSaving={isSaving}
            onSave={handleSaveInspection}
            isDirty={isDirty}
            vehicleInfo={vehicleInfo}
            inspectionGenId={inspectionGenId}
            referenceNo={referenceNo}
          />
        ) : (
          <SeniorInspectionReport
            vehicleType={vehicleType}
            setVehicleType={setVehicleType}
            cards={cards}
            setCards={setCards}
            meta={meta}
            setMeta={setMeta}
            qrCodeImage={qrCodeImage}
            vehicleInfo={vehicleInfo}
            setVehicleInfo={setVehicleInfo}
            note={inspectionNote}
            setNote={setInspectionNote}
            recommendation={recommendation}
            setRecommendation={setRecommendation}
            showToast={showToast}
            inspectionGenId={inspectionGenId}
            referenceNo={referenceNo}
            vehicleInfo={vehicleInfo}
            isSaving={isSaving}
            isDirty={isDirty}
          />
        )}
      </div>

      {toastInstance && (
        <div
          style={{
            position: "fixed",
            right: "16px",
            bottom: "16px",
            background: "#0f172a",
            color: "#fff",
            padding: "12px 16px",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "13px",
            boxShadow: "0 4px 12px rgba(0,0,0,.2)",
            zIndex: 9999,
          }}
        >
          <svg
            style={{
              width: "14px",
              height: "14px",
              stroke: "currentColor",
              fill: "none",
              strokeWidth: 2,
            }}
            viewBox="0 0 24 24"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{toastInstance.msg}</span>
        </div>
      )}

      <style>{`
  @keyframes spin { to { transform: rotate(360deg); } }
  .stage-btn.active { position: relative; }
  .stage-btn.active::after {
    content: ''; position: absolute; left: 14%; right: 14%; bottom: 3px; height: 2px; border-radius: 2px;
    background: linear-gradient(90deg,#3b82f6,#6366f1,#8b5cf6);
  }

  @media print {
    @page {
      size: A4 portrait;
      margin: 0;
    }

    * {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }

    html, body {
      background: white !important;
      margin: 0 !important;
      padding: 0 !important;
      height: 100% !important;
    }

    .remarks-content {
    line-height: 1.05 !important;
    padding: 2px 6px !important;
}

.report-footer {
    margin-top: 0 !important;
    padding-top: 2px !important;
    padding-bottom: 2px !important;
}

  .summary-grid {
    gap: 2px !important;
  }

  .summary-heading {
    margin: 2px 4px 3px !important;
  }

  .note-box {
    padding: 3px 5px !important;
  }


    /* Hide non-printable UI elements */
    nav,
    .workspace-nav,
    .tabs-container,
    .toolbar-container,
    .action-buttons-container,
    .stage-track,
    .workflow-hint {
      display: none !important;
    }

    /* Lock Page Container to exact A4 Bounds */
    .page-container {
  width: 210mm !important;

  min-height: 297mm !important;
  height: auto !important;
  max-height: none !important;

  margin: 0 !important;
  padding: 0 !important;
  box-shadow: none !important;

  overflow: visible !important;

  box-sizing: border-box !important;
  background: white !important;

  page-break-after: avoid !important;
  page-break-inside: avoid !important;
}

    /* Force Header & Title Bars to render Background Colors in Print */
    .report-header{
    background:${TYPE_COLORS[vehicleType]} !important;
    color:#fff !important;
    -webkit-print-color-adjust:exact;
    print-color-adjust:exact;
}

    /* Ensure matrix cards do not stretch past single page */
    .new-a4-design {
    min-height: 297mm !important;
    height: auto !important;

    display: flex !important;
    flex-direction: column !important;

    overflow: visible !important;
}
  }
`}</style>
    </div>
  );
}

// ============================================================================
// STAGE 1 Component: Photo Analysis & Damage Capture
// ============================================================================
interface AnalysisProps {
  vehicleType: string;
  setVehicleType: (t: string) => void;
  cards: InspectionCard[];
  setCards: React.Dispatch<React.SetStateAction<InspectionCard[]>>;
  photos: PhotoItem[];
  setPhotos: React.Dispatch<React.SetStateAction<PhotoItem[]>>;
  isAIFetching: boolean;
  onRunAI: () => void;
  isSaving: boolean;
  onSave: () => void;
  isDirty: boolean;
  vehicleInfo: VehicleInfo;
  referenceNo: string;
  inspectionGenId?: number;
  qrCodeImage: string;
}

const getCardIcon = (name: string) => {
  switch (name) {
    case "Left Side Parts":
      return <Car size={16} />;

    case "Right Side Parts":
      return <Car size={16} style={{ transform: "scaleX(-1)" }} />;

    case "Front Parts":
      return <CarFront size={16} />;

    case "Rear Parts":
      return <Car size={16} style={{ transform: "rotate(180deg)" }} />;

    case "Glass Parts":
      return <PanelsTopLeft size={16} />;

    case "Engine Chamber":
      return <Wrench size={16} />;

    case "Wheels":
      return <CircleDot size={16} />;

    case "Interior Parts":
      return <Armchair size={16} />;

    case "Misc Parts":
      return <Package size={16} />;

    default:
      return null;
  }
};

function AnalysisWorkspace({
  vehicleType,
  setVehicleType,
  cards,
  setCards,
  photos,
  setPhotos,
  qrCodeImage,
  isAIFetching,
  onRunAI,
  inspectionGenId,
  isSaving,
  onSave,
  isDirty,
  vehicleInfo,
  referenceNo,
}: AnalysisProps) {
  const [photoFilter, setPhotoFilter] = useState<"all" | "ai">("all");
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const filteredPhotos = useMemo(() => {
    return photoFilter === "ai" ? photos.filter((p) => p.aiFlagged) : photos;
  }, [photos, photoFilter]);

  useEffect(() => {
    setCurrentImgIndex(0);
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, [photoFilter]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || filteredPhotos.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement?.getBoundingClientRect();
    const cw = rect?.width || 400;
    const ch = rect?.height || 320;

    canvas.width = cw * dpr;
    canvas.height = ch * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    const image = new Image();
    image.onload = () => {
      const r = Math.min(cw / image.width, ch / image.height);
      const dw = image.width * r * scale;
      const dh = image.height * r * scale;
      const x = (cw - dw) / 2 + offset.x;
      const y = (ch - dh) / 2 + offset.y;
      ctx.drawImage(image, x, y, dw, dh);
    };
    image.src = filteredPhotos[currentImgIndex]?.url;
  }, [filteredPhotos, currentImgIndex, scale, offset]);

  const metrics = useMemo(() => {
    let totalWeight = 0;
    let totalFields = 0;
    let flaggedCount = 0;
    let activeSectionCount = 0;

    cards.forEach((card) => {
      let cardHasDamage = false;
      const activeFields = card.fields.filter((f) => f.isActive !== false);
      activeFields.forEach((field) => {
        totalFields++;
        const w =
          CONFIG.SEVERITY_WEIGHTS[field.fieldValue] !== undefined
            ? CONFIG.SEVERITY_WEIGHTS[field.fieldValue]
            : 0.5;
        totalWeight += w;
        if (field.fieldValue !== "Intact") {
          flaggedCount++;
          cardHasDamage = true;
        }
      });
      if (cardHasDamage) activeSectionCount++;
    });

    const pct = totalFields ? Math.round((totalWeight / totalFields) * 100) : 0;
    let tier = "recommended";
    if (pct > CONFIG.DAMAGE_THRESHOLDS.reject) tier = "not-recommended";
    else if (pct > CONFIG.DAMAGE_THRESHOLDS.review) tier = "review";

    return {
      pct,
      tier,
      flaggedCount,
      totalFields,
      sectionsAffected: activeSectionCount,
    };
  }, [cards]);

  const tierMeta = {
    recommended: {
      label: "Recommended for Insurance",
      color: "#10b981",
      bg: "linear-gradient(90deg,#d1fae5,#a7f3d0)",
    },
    review: {
      label: "Needs Manual Review",
      color: "#d97706",
      bg: "linear-gradient(90deg,#fef3c7,#fde68a)",
    },
    "not-recommended": {
      label: "Not Recommended",
      color: "#dc2626",
      bg: "linear-gradient(90deg,#fecaca,#fca5a5)",
    },
  }[metrics.tier as "recommended" | "review" | "not-recommended"];

  const handleStatusChange = (
    cardIdx: number,
    fieldIdx: number,
    nextVal: string,
  ) => {
    setCards((prevCards) => {
      const next = JSON.parse(JSON.stringify(prevCards));
      const targetField = next[cardIdx].fields[fieldIdx];
      const matchOpt = MOCK_STATUS_OPTIONS.find((o) => o.value === nextVal);

      targetField.fieldValue = nextVal;
      targetField.statusClass = matchOpt?.clazz || "status-intact";
      return next;
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;

    if (!files || files.length === 0) return;
    const toastId = toast.loading("Uploading photo(s), please wait...");

    try {
      for (const file of Array.from(files)) {
        // ==============================
        // STEP 1 - Upload File
        // ==============================
        const ref = vehicleInfo.referenceNo || referenceNo;

        const uploadResponse = await miscInspectionService.uploadPhoto(
          file,
          ref,
        );

        console.log("Upload Response :", uploadResponse);

        // ==============================
        // STEP 2 - Final Submission
        // ==============================
        await miscInspectionService.finalDocumentSubmission(
          inspectionGenId!,
          vehicleInfo.referenceNo || referenceNo,
          vehicleInfo.reg,
          uploadResponse,
        );

        console.log("Final Submission Success");
      }

      // ==============================
      // STEP 3 - Refresh Photos
      // ==============================
      const photoResponse = await miscInspectionService.fetchPhotos(
        vehicleInfo.referenceNo || referenceNo,
      );

      console.log("Photos :", photoResponse);

      if (
        photoResponse &&
        photoResponse.data &&
        Array.isArray(photoResponse.data)
      ) {
        const formattedPhotos: PhotoItem[] = photoResponse.data.map(
          (photo: any, index: number) => ({
            id: String(index + 1),
            url: `data:image/jpeg;base64,${photo.base64Data}`,
            caption: photo.docName,
            aiFlagged: false,
          }),
        );

        setPhotos(formattedPhotos);
        toast.success("Photo uploaded successfully!", {
          id: toastId,
        });
      }
    } catch (error) {
      console.error("Photo Upload Failed :", error);
      toast.error("Photo upload failed!", {
        id: toastId,
      });
    }

    // Clear file input
    e.target.value = "";
  };

  const downloadAnnotated = () => {
    if (!canvasRef.current || filteredPhotos.length === 0) return;
    const url = canvasRef.current.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `annotated-${vehicleInfo.reg || "vehicle"}.png`;
    a.click();
  };

  const handleDeletePhoto = (photoId: string) => {
    setPhotos((prev) => prev.filter((photo) => photo.id !== photoId));

    // Later you can also call your backend delete API here.
    // await miscInspectionService.deletePhoto(photoId);
  };

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        padding: "16px",
        overflowY: "auto",
      }}
    >
      <div
        className="report-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          marginBottom: "20px",
          flexWrap: "wrap",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: "22px",
              fontWeight: 700,
              background: "linear-gradient(90deg,#1e40af,#7c3aed)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            SurveyMaster — Professional Photo Workspace
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#64748b" }}>
            Claim {vehicleInfo.reg} • Source: Imagery Registry Matrix
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <button
            onClick={onSave}
            disabled={isSaving}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-3px)";
              e.currentTarget.style.boxShadow =
                "0 12px 24px rgba(59,130,246,.35)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow =
                "0 4px 12px rgba(59,130,246,.30)";
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 18px",
              borderRadius: "12px",
              border: "none",
              background: "linear-gradient(135deg,#3b82f6,#6366f1)",
              color: "#fff",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
              transform: "translateY(0)",
              transition: "all .25s ease",
              boxShadow: "0 4px 12px rgba(59,130,246,.3)",
            }}
          >
            {isSaving && (
              <span
                className="btn-spin"
                style={{
                  width: "13px",
                  height: "13px",
                  border: "2px solid rgba(255,255,255,.4)",
                  borderTopColor: "#fff",
                  borderRadius: "50%",
                  animation: "spin .7s linear infinite",
                }}
              />
            )}
            <span>Save Report</span>
            {isDirty && (
              <span
                style={{
                  width: "10px",
                  height: "10px",
                  borderRadius: "50%",
                  background: "#f97316",
                  border: "2px solid #fff",
                  marginLeft: "4px",
                }}
              />
            )}
          </button>
          <label
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-3px) scale(1.02)";
              e.currentTarget.style.boxShadow =
                "0 12px 24px rgba(59,130,246,.20)";
              e.currentTarget.style.borderColor = "#3b82f6";
              e.currentTarget.style.background = "#f8fbff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0) scale(1)";
              e.currentTarget.style.boxShadow = "none";
              e.currentTarget.style.borderColor = "#94a3b8";
              e.currentTarget.style.background = "#fff";
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 18px",
              borderRadius: "12px",
              border: "2px dashed #94a3b8",
              background: "#fff",
              color: "#475569",
              fontSize: "13px",
              fontWeight: 500,
              cursor: "pointer",
              transform: "translateY(0)",
              transition: "all .25s ease",
            }}
          >
            <svg
              style={{
                width: "16px",
                height: "16px",
                fill: "none",
                stroke: "currentColor",
                strokeWidth: 2,
              }}
              viewBox="0 0 24 24"
            >
              <polyline points="16 16 12 12 8 16" />
              <line x1="12" y1="12" x2="12" y2="21" />
              <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
            </svg>
            Upload Photos
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileUpload}
              style={{ display: "none" }}
            />
          </label>
        </div>
      </div>

      <div
        style={{
          background: "#fff",
          border: "1px solid #e2e8f0",
          borderRadius: "12px",
          padding: "20px",
          boxShadow: "0 10px 25px rgba(0,0,0,.04)",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 240px",
            gap: "20px",
            marginBottom: "20px",
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #f8fafc, #eef2f6)",
              borderRadius: "10px",
              border: "1px solid #e2e8f0",
              padding: "14px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                paddingBottom: "8px",
                borderBottom: "1px solid #e2e8f0",
                marginBottom: "10px",
              }}
            >
              <svg
                style={{
                  width: "22px",
                  height: "22px",
                  stroke: "#3b82f6",
                  fill: "none",
                  strokeWidth: 2,
                }}
                viewBox="0 0 24 24"
              >
                <rect x="1" y="3" width="15" height="13" />
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
              <h2 style={{ fontSize: "17px", fontWeight: 600 }}>
                Vehicle Metadata Registry
              </h2>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: "12px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "10px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "#64748b",
                    marginBottom: "2px",
                  }}
                >
                  Registration Number
                </label>
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #e5e9ef",
                    padding: "5px 8px",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                >
                  {vehicleInfo.reg || "N/A"}
                </div>
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "10px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "#64748b",
                    marginBottom: "2px",
                  }}
                >
                  Make &amp; Model
                </label>
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #e5e9ef",
                    padding: "5px 8px",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                >
                  {vehicleInfo.make || "N/A"}
                </div>
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "10px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "#64748b",
                    marginBottom: "2px",
                  }}
                >
                  Registration Date
                </label>
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #e5e9ef",
                    padding: "5px 8px",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                >
                  {vehicleInfo.dor || "N/A"}
                </div>
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "10px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "#64748b",
                    marginBottom: "2px",
                  }}
                >
                  Chassis Number
                </label>
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #e5e9ef",
                    padding: "5px 8px",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                >
                  {vehicleInfo.chassis || "N/A"}
                </div>
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "10px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "#64748b",
                    marginBottom: "2px",
                  }}
                >
                  Fuel Type
                </label>
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #e5e9ef",
                    padding: "5px 8px",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                >
                  {vehicleInfo.fuel || "N/A"}
                </div>
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "10px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "#64748b",
                    marginBottom: "2px",
                  }}
                >
                  Manufacturing Year
                </label>
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #e5e9ef",
                    padding: "5px 8px",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                >
                  {vehicleInfo.mfg || "N/A"}
                </div>
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "10px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "#64748b",
                    marginBottom: "2px",
                  }}
                >
                  Engine Number
                </label>
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #e5e9ef",
                    padding: "5px 8px",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                >
                  {vehicleInfo.engine || "N/A"}
                </div>
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "10px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "#64748b",
                    marginBottom: "2px",
                  }}
                >
                  Color
                </label>
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #e5e9ef",
                    padding: "5px 8px",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                >
                  {vehicleInfo.color || "N/A"}
                </div>
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "10px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "#64748b",
                    marginBottom: "2px",
                  }}
                >
                  Odometer
                </label>
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #e5e9ef",
                    padding: "5px 8px",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                >
                  {vehicleInfo.odo || "N/A"}
                </div>
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "10px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "#64748b",
                    marginBottom: "2px",
                  }}
                >
                  Owner Name
                </label>
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #e5e9ef",
                    padding: "5px 8px",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                >
                  {vehicleInfo.owner || "N/A"}
                </div>
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "10px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "#64748b",
                    marginBottom: "2px",
                  }}
                >
                  Owner Mobile
                </label>
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #e5e9ef",
                    padding: "5px 8px",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                >
                  {vehicleInfo.mobile || "N/A"}
                </div>
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "10px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "#64748b",
                    marginBottom: "2px",
                  }}
                >
                  Insurance Company
                </label>
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #e5e9ef",
                    padding: "5px 8px",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                >
                  {vehicleInfo.insurer || "N/A"}
                </div>
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "10px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "#64748b",
                    marginBottom: "2px",
                  }}
                >
                  Branch
                </label>
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #e5e9ef",
                    padding: "5px 8px",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                >
                  {vehicleInfo.office || "N/A"}
                </div>
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "10px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    color: "#64748b",
                    marginBottom: "2px",
                  }}
                >
                  Workspace Context
                </label>
                <span
                  style={{
                    display: "inline-block",
                    padding: "4px 10px",
                    borderRadius: "6px",
                    background: TYPE_COLORS[vehicleType] || "#3b82f6",
                    WebkitPrintColorAdjust: "exact",
                    printColorAdjust: "exact",

                    color: "#fff",
                    fontSize: "11px",
                    fontWeight: 700,
                  }}
                >
                  {vehicleType}
                </span>
              </div>
            </div>
          </div>

          <aside
            style={{
              padding: "16px",
              borderRadius: "10px",
              border: "1px solid #e2e8f0",
              background: "linear-gradient(135deg, #fbfdff, #f1f7ff)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: "120px",
                height: "120px",
                background: "#fff",
                border: "2px solid #e2e8f0",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              {qrCodeImage ? (
                <img
                  src={qrCodeImage}
                  alt="Inspection QR"
                  style={{
                    width: "110px",
                    height: "110px",
                  }}
                />
              ) : (
                <span
                  style={{
                    fontSize: "11px",
                    color: "#64748b",
                  }}
                >
                  Loading...
                </span>
              )}
            </div>
            <div
              style={{
                marginTop: "10px",
                fontSize: "12px",
                color: "#64748b",
                textAlign: "center",
                lineHeight: "16px",
              }}
            >
              Scan to open Inspection Workspace
            </div>
            <div
              style={{ fontSize: "9px", color: "#94a3b8", fontWeight: "bold" }}
            >
              DEMO-REGISTRY
            </div>
          </aside>
        </div>

        <div style={{ position: "relative", marginBottom: "20px" }}>
          <svg
            style={{
              position: "absolute",
              left: "14px",
              top: "50%",
              transform: "translateY(-50%)",
              width: "16px",
              height: "16px",
              stroke: "#64748b",
              fill: "none",
              strokeWidth: 2,
            }}
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            className="search-input"
            type="text"
            placeholder="Search system component keys..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "11px 16px 11px 40px",
              border: "1px solid #e2e8f0",
              borderRadius: "10px",
              fontSize: "14px",
              outline: "none",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "#2563eb";
              e.currentTarget.style.boxShadow = "0 0 0 2px rgba(37,99,235,.15)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "#e2e8f0";
              e.currentTarget.style.boxShadow = "none";
            }}
          />
        </div>

        <div
          style={{
            marginBottom: "20px",
            padding: "10px 14px",
            borderRadius: "10px",
            border: "1px solid #e2e8f0",
            background: "linear-gradient(135deg, #fbfdff, #f5f3ff)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              flexWrap: "wrap",
              marginBottom: "8px",
            }}
          >
            <span style={{ display: "inline-flex", color: "#6d28d9" }}>
              <svg
                style={{ width: "14px", height: "14px", fill: "currentColor" }}
                viewBox="0 0 24 24"
              >
                <path d="M12 2l1.6 5.2L19 9l-5.4 1.8L12 16l-1.6-5.2L5 9l5.4-1.8L12 2z" />
              </svg>
            </span>
            <span
              style={{
                fontSize: "11.5px",
                fontWeight: 700,
                color: "#6d28d9",
                textTransform: "uppercase",
              }}
            >
              AI Evaluation Index
            </span>
            <span
              style={{ fontSize: "15px", fontWeight: 800, color: "#0f172a" }}
            >
              {metrics.pct}%
            </span>
            <span
              style={{
                padding: "3px 12px",
                borderRadius: "999px",
                fontSize: "11px",
                fontWeight: 700,
                background: tierMeta?.bg,
                color: tierMeta?.color,
              }}
            >
              {tierMeta?.label}
            </span>
            <span
              style={{
                fontSize: "11.5px",
                color: "#64748b",
                marginLeft: "auto",
              }}
            >
              {metrics.flaggedCount
                ? `${metrics.flaggedCount} component damage faults logged across ${metrics.sectionsAffected} localized focus matrix zones`
                : `All ${metrics.totalFields} operational keys verified Intact`}
            </span>
          </div>
          <div
            style={{
              height: "6px",
              borderRadius: "999px",
              background: "#eef2f7",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${metrics.pct}%`,
                background: tierMeta?.color,
                transition: "width .7s ease",
              }}
            />
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "380px 1fr",
            gap: "20px",
          }}
        >
          <aside
            style={{
              background: "#fbfdff",
              border: "1px solid #e2e8f0",
              borderRadius: "10px",
              padding: "16px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ display: "flex", gap: "8px", marginBottom: "14px" }}>
              <button
                onClick={onRunAI}
                disabled={isAIFetching}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform =
                    "translateY(-3px) scale(1.02)";
                  e.currentTarget.style.boxShadow =
                    "0 12px 24px rgba(139,92,246,.45)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0) scale(1)";
                  e.currentTarget.style.boxShadow =
                    "0 4px 12px rgba(139,92,246,.35)";
                }}
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  padding: "10px 12px",
                  borderRadius: "10px",
                  border: "none",
                  background: "linear-gradient(135deg,#6366f1,#8b5cf6,#c026b3)",
                  color: "#fff",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                  transform: "translateY(0)",
                  transition: "all .25s ease",
                  boxShadow: "0 4px 12px rgba(139,92,246,.35)",
                }}
              >
                {isAIFetching && (
                  <span
                    className="btn-spin"
                    style={{
                      width: "13px",
                      height: "13px",
                      border: "2px solid rgba(255,255,255,.4)",
                      borderTopColor: "#fff",
                      borderRadius: "50%",
                      animation: "spin .7s linear infinite",
                    }}
                  />
                )}
                <svg
                  style={{ width: "15px", height: "14px", fill: "#fff" }}
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2l1.6 5.2L19 9l-5.4 1.8L12 16l-1.6-5.2L5 9l5.4-1.8L12 2z" />
                </svg>
                <span>
                  {isAIFetching ? "Processing Frames..." : "Run AI Evaluation"}
                </span>
              </button>
              <button
                onClick={downloadAnnotated}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-3px)";
                  e.currentTarget.style.boxShadow =
                    "0 10px 20px rgba(0,0,0,.12)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "10px 14px",
                  borderRadius: "10px",
                  border: "1px solid #e2e8f0",
                  background: "#fff",
                  color: "#0f172a",
                  fontSize: "12px",
                  cursor: "pointer",
                  transform: "translateY(0)",
                  transition: "all .25s ease",
                }}
              >
                <svg
                  style={{
                    width: "14px",
                    height: "14px",
                    fill: "none",
                    stroke: "currentColor",
                    strokeWidth: 2,
                  }}
                  viewBox="0 0 24 24"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Download
              </button>
            </div>

            <div
              style={{
                position: "relative",
                borderRadius: "10px",
                overflow: "hidden",
                border: "1px solid #e2e8f0",
                height: "320px",
                background: "#eef4fb",
              }}
            >
              {filteredPhotos.length === 0 ? (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%",
                    color: "#94a3b8",
                  }}
                >
                  <svg
                    style={{
                      width: "40px",
                      height: "40px",
                      stroke: "currentColor",
                      fill: "none",
                      strokeWidth: 1.5,
                    }}
                    viewBox="0 0 24 24"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  <p style={{ fontSize: "13px", marginTop: "10px" }}>
                    No frame buffers mapped to file metrics matching filter
                    parameters
                  </p>
                </div>
              ) : (
                <>
                  <canvas
                    ref={canvasRef}
                    onMouseDown={(e) => {
                      if (scale > 1) {
                        setIsDragging(true);
                        dragStart.current = {
                          x: e.clientX - offset.x,
                          y: e.clientY - offset.y,
                        };
                      }
                    }}
                    onMouseMove={(e) => {
                      if (isDragging)
                        setOffset({
                          x: e.clientX - dragStart.current.x,
                          y: e.clientY - dragStart.current.y,
                        });
                    }}
                    onMouseUp={() => setIsDragging(false)}
                    onMouseLeave={() => setIsDragging(false)}
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "block",
                      cursor:
                        scale > 1
                          ? isDragging
                            ? "grabbing"
                            : "grab"
                          : "default",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: "10px",
                      bottom: "10px",
                      background: "rgba(15,23,36,.72)",
                      color: "#fff",
                      fontSize: "11px",
                      padding: "4px 10px",
                      borderRadius: "999px",
                    }}
                  >
                    Frame {currentImgIndex + 1} of {filteredPhotos.length}{" "}
                    {filteredPhotos[currentImgIndex]?.caption
                      ? `• ${filteredPhotos[currentImgIndex].caption}`
                      : ""}
                  </div>
                </>
              )}
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: "12px",
                gap: "8px",
              }}
            >
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  className="ic-btn"
                  onClick={() =>
                    setCurrentImgIndex(
                      (prev) =>
                        (prev - 1 + filteredPhotos.length) %
                        filteredPhotos.length,
                    )
                  }
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform =
                      "translateY(-3px) scale(1.08)";
                    e.currentTarget.style.boxShadow =
                      "0 10px 20px rgba(59,130,246,.20)";
                    e.currentTarget.style.borderColor = "#3b82f6";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0) scale(1)";
                    e.currentTarget.style.boxShadow = "none";
                    e.currentTarget.style.borderColor = "#e2e8f0";
                  }}
                  style={{
                    padding: "9px",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    background: "#fff",
                    color: "#64748b",
                    cursor: "pointer",
                    transform: "translateY(0)",
                    transition: "all .25s ease",
                  }}
                >
                  <svg
                    style={{
                      width: "14px",
                      height: "14px",
                      fill: "none",
                      stroke: "currentColor",
                      strokeWidth: 2,
                    }}
                    viewBox="0 0 24 24"
                  >
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>
                <button
                  className="ic-btn"
                  onClick={() =>
                    setCurrentImgIndex(
                      (prev) => (prev + 1) % filteredPhotos.length,
                    )
                  }
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform =
                      "translateY(-3px) scale(1.08)";
                    e.currentTarget.style.boxShadow =
                      "0 10px 20px rgba(59,130,246,.20)";
                    e.currentTarget.style.borderColor = "#3b82f6";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0) scale(1)";
                    e.currentTarget.style.boxShadow = "none";
                    e.currentTarget.style.borderColor = "#e2e8f0";
                  }}
                  style={{
                    padding: "9px",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    background: "#fff",
                    color: "#64748b",
                    cursor: "pointer",
                    transform: "translateY(0)",
                    transition: "all .25s ease",
                  }}
                >
                  <svg
                    style={{
                      width: "14px",
                      height: "14px",
                      fill: "none",
                      stroke: "currentColor",
                      strokeWidth: 2,
                    }}
                    viewBox="0 0 24 24"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  onClick={() => setScale((s) => s * 1.2)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform =
                      "translateY(-3px) scale(1.08)";
                    e.currentTarget.style.boxShadow =
                      "0 10px 20px rgba(16,185,129,.35)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0) scale(1)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                  style={{
                    padding: "6px 12px",
                    background: "#10b981",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",

                    transform: "translateY(0)",
                    transition: "all .25s ease",
                  }}
                >
                  +
                </button>
                <button
                  onClick={() => setScale((s) => Math.max(1, s * 0.8))}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform =
                      "translateY(-3px) scale(1.08)";
                    e.currentTarget.style.boxShadow =
                      "0 10px 20px rgba(245,158,11,.35)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0) scale(1)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                  style={{
                    padding: "6px 12px",
                    background: "#f59e0b",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",

                    transform: "translateY(0)",
                    transition: "all .25s ease",
                  }}
                >
                  -
                </button>
                <button
                  onClick={() => {
                    setScale(1);
                    setOffset({ x: 0, y: 0 });
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform =
                      "translateY(-3px) scale(1.08)";
                    e.currentTarget.style.boxShadow =
                      "0 10px 20px rgba(99,102,241,.35)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0) scale(1)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                  style={{
                    padding: "6px 10px",
                    background: "#6366f1",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",

                    transform: "translateY(0)",
                    transition: "all .25s ease",
                  }}
                >
                  Reset
                </button>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "12px",
              }}
            >
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "#64748b",
                  textTransform: "uppercase",
                }}
              >
                Frame Directory
              </span>
              <div
                style={{
                  display: "flex",
                  gap: "3px",
                  background: "#eef2f7",
                  borderRadius: "8px",
                  padding: "3px",
                }}
              >
                <button
                  className={`pv-filter-btn ${photoFilter === "all" ? "active" : ""}`}
                  onClick={() => setPhotoFilter("all")}
                  style={{
                    border: "none",
                    background: photoFilter === "all" ? "#fff" : "transparent",
                    padding: "5px 9px",
                    borderRadius: "6px",
                    fontSize: "11px",
                    fontWeight: 600,
                    color: photoFilter === "all" ? "#6d28d9" : "#64748b",
                    cursor: "pointer",
                  }}
                >
                  All
                </button>
                <button
                  className={`pv-filter-btn ${photoFilter === "ai" ? "active" : ""}`}
                  onClick={() => setPhotoFilter("ai")}
                  style={{
                    border: "none",
                    background: photoFilter === "ai" ? "#fff" : "transparent",
                    padding: "5px 9px",
                    borderRadius: "6px",
                    fontSize: "11px",
                    fontWeight: 600,
                    color: photoFilter === "ai" ? "#6d28d9" : "#64748b",
                    cursor: "pointer",
                  }}
                >
                  AI Flagged
                </button>
              </div>
            </div>

            <div
              className="thumbnails"
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "8px",
                marginTop: "10px",
                maxHeight: "420px",
                overflowY: "auto",
                padding: "8px",
                background: "#f8fafc",
                borderRadius: "8px",
                border: "1px solid #e2e8f0",
              }}
            >
              {filteredPhotos.map((img, i) => (
                <div
                  key={img.id}
                  onClick={() => setCurrentImgIndex(i)}
                  style={{ position: "relative", cursor: "pointer" }}
                >
                  <img
                    src={img.url}
                    alt={img.caption}
                    style={{
                      width: "100%",
                      aspectRatio: "4/3",
                      objectFit: "cover",
                      borderRadius: "5px",
                      border:
                        currentImgIndex === i
                          ? "2px solid #3b82f6"
                          : "2px solid #e2e8f0",
                    }}
                  />

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeletePhoto(img.id);
                    }}
                    style={{
                      position: "absolute",
                      top: "6px",
                      right: "6px",
                      width: "22px",
                      height: "22px",
                      border: "none",
                      borderRadius: "50%",
                      background: "rgba(220,38,38,0.95)",
                      color: "#fff",
                      fontSize: "14px",
                      fontWeight: "bold",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      zIndex: 10,
                    }}
                    title="Delete Photo"
                  >
                    ×
                  </button>
                  {img.aiFlagged && (
                    <span
                      style={{
                        position: "absolute",
                        top: "4px",
                        right: "4px",
                        width: "18px",
                        height: "18px",
                        borderRadius: "50%",
                        background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 2px 4px rgba(0,0,0,.3)",
                      }}
                    >
                      <svg
                        style={{ width: "10px", height: "10px", fill: "#fff" }}
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 2l1.6 5.2L19 9l-5.4 1.8L12 16l-1.6-5.2L5 9l5.4-1.8L12 2z" />
                      </svg>
                    </span>
                  )}
                </div>
              ))}
            </div>
            <div
              style={{
                marginTop: "16px",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <button
                onClick={onSave}
                disabled={isSaving}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-3px)";
                  e.currentTarget.style.boxShadow =
                    "0 12px 24px rgba(37,99,235,.40)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow =
                    "0 8px 20px rgba(37,99,235,.30)";
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  width: "100%",
                  padding: "12px 18px",
                  borderRadius: "12px",
                  border: "none",
                  background: "linear-gradient(135deg,#2563eb,#4f46e5)",
                  color: "#fff",
                  fontSize: "14px",
                  fontWeight: 700,
                  cursor: "pointer",
                  transition: "all .25s ease",
                  transform: "translateY(0)",
                  boxShadow: "0 8px 20px rgba(37,99,235,.30)",
                }}
              >
                {isSaving && (
                  <span
                    className="btn-spin"
                    style={{
                      width: "13px",
                      height: "13px",
                      border: "2px solid rgba(255,255,255,.4)",
                      borderTopColor: "#fff",
                      borderRadius: "50%",
                      animation: "spin .7s linear infinite",
                    }}
                  />
                )}

                <span>Save Report</span>

                {isDirty && (
                  <span
                    style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "50%",
                      background: "#f97316",
                      border: "2px solid #fff",
                      marginLeft: "4px",
                    }}
                  />
                )}
              </button>
            </div>
          </aside>

          {/* DYNAMIC BACKEND CARD RENDERING GRID */}
          <div
            style={{ display: "flex", flexDirection: "column", gap: "14px" }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: "14px",
              }}
            >
              {cards.map((card, cardIdx) => {
                //const activeFields = card.fields.filter(f => f.isActive);
                const activeFields = card.fields.filter(
                  (f) => f.isActive !== false,
                );
                return (
                  <div
                    key={cardIdx}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-5px)";
                      e.currentTarget.style.boxShadow =
                        "0 16px 32px rgba(0,0,0,.15)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow =
                        "0 4px 12px rgba(0,0,0,.04)";
                    }}
                    style={{
                      borderRadius: "10px",
                      border: "1px solid #e2e8f0",
                      background: "#fff",
                      display: "flex",
                      flexDirection: "column",
                      overflow: "hidden",

                      transform: "translateY(0)",
                      transition: "all .25s ease",

                      boxShadow: "0 4px 12px rgba(0,0,0,.04)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "7px 12px",
                        fontSize: "12.5px",
                        color: "#fff",
                        fontWeight: 500,
                        background: CARD_COLORS[card.cardName] ?? "#64748b",
                        WebkitPrintColorAdjust: "exact",
                        printColorAdjust: "exact",
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          fontWeight: 600,
                        }}
                      >
                        {getCardIcon(card.cardName)}
                        {card.cardName}
                      </span>
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: 700,
                          background: "rgba(255,255,255,.28)",
                          padding: "2px 8px",
                          borderRadius: "999px",
                        }}
                      >
                        {activeFields.length}/{CONFIG.MAX_PARTS_PER_SECTION}
                      </span>
                    </div>

                    <div
                      style={{
                        padding: "8px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "2px",
                        flex: 1,
                      }}
                    >
                      {activeFields.map((field, fieldIdx) => {
                        const isMatch =
                          !searchQuery ||
                          field.fieldName
                            .toLowerCase()
                            .includes(searchQuery.toLowerCase());
                        if (!isMatch) return null;

                        const activeOpt = MOCK_STATUS_OPTIONS.find(
                          (o) => o.value === field.fieldValue,
                        );
                        const badgeColor = activeOpt?.color || "#6b7280";

                        return (
                          <div
                            key={fieldIdx}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              padding: "1px 8px",
                              border: "1px solid #f0f4f8",
                              borderRadius: "5px",
                              background: "#fff",
                              minHeight: "27px",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "4px",
                                flex: 1,
                                overflow: "hidden",
                              }}
                            >
                              <span
                                style={{
                                  fontSize: "12px",
                                  color: "#0f172a",
                                  whiteSpace: "nowrap",
                                  textOverflow: "ellipsis",
                                  overflow: "hidden",
                                }}
                              >
                                {field.fieldName}
                              </span>
                            </div>
                            <select
                              value={field.fieldValue}
                              onChange={(e) =>
                                handleStatusChange(
                                  cardIdx,
                                  fieldIdx,
                                  e.target.value,
                                )
                              }
                              style={{
                                border: "none",
                                background: hexToRgba(badgeColor, 0.12),
                                color: badgeColor,
                                fontSize: "11px",
                                fontWeight: 500,
                                cursor: "pointer",
                                padding: "2px 4px",
                                borderRadius: "4px",
                                minWidth: "98px",
                                textAlign: "right",
                                outline: "none",
                              }}
                            >
                              {MOCK_STATUS_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.value}
                                </option>
                              ))}
                            </select>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// STAGE 2 Component: Final Inspection Report Rendering (A4 Print Engine Layout)
// ============================================================================
interface InspectionProps {
  vehicleType: string;
  setVehicleType: (t: string) => void;
  cards: InspectionCard[];
  setCards: React.Dispatch<React.SetStateAction<InspectionCard[]>>;
  meta: MetaInfo;
  setMeta: React.Dispatch<React.SetStateAction<MetaInfo>>;
  vehicleInfo: VehicleInfo;
  qrCodeImage: string;
  setVehicleInfo: React.Dispatch<React.SetStateAction<VehicleInfo>>;
  note: string;
  setNote: (n: string) => void;
  recommendation: string;
  setRecommendation: (r: string) => void;
  showToast: (m: string, t?: string) => void;
  onSave: () => void;
  //isSaving: boolean;
}

function SeniorInspectionReport({
  vehicleType,
  setVehicleType,
  cards,
  setCards,
  meta,
  setMeta,
  vehicleInfo,
  setVehicleInfo,
  note,
  setNote,
  qrCodeImage,
  recommendation,
  onSave,
  inspectionGenId,
  referenceNo,
  //isSaving,
  setRecommendation,
  showToast,
}: InspectionProps) {
  const [isLocked, setIsLocked] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const handleMetaChange = (field: keyof MetaInfo, val: string) => {
    if (isLocked) return;
    setMeta((prev) => ({ ...prev, [field]: val }));
  };

  const handleInfoChange = (field: keyof VehicleInfo, val: string) => {
    if (isLocked) return;
    setVehicleInfo((prev) => ({ ...prev, [field]: val }));
  };

  const toggleBadgeStatus = (cardIdx: number, fieldIdx: number) => {
    if (isLocked) return;
    const seq = [
      "Intact",
      "Dent",
      "Pressed",
      "Missing",
      "Broken",
      "Not Available",
    ];

    setCards((prevCards) => {
      const updated = JSON.parse(JSON.stringify(prevCards));
      const targetField = updated[cardIdx].fields[fieldIdx];
      const nextIdx = (seq.indexOf(targetField.fieldValue) + 1) % seq.length;
      const nextStatus = seq[nextIdx];
      const matchOpt = MOCK_STATUS_OPTIONS.find((o) => o.value === nextStatus);

      targetField.fieldValue = nextStatus;
      targetField.statusClass = matchOpt?.clazz || "status-intact";
      return updated;
    });
  };

  const executeFormat = (cmd: string, val = "") => {
    if (isLocked) return;
    document.execCommand(cmd, false, val);
  };
  const currentColor = TYPE_COLORS[vehicleType] || "#2F75B5";

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    onBeforePrint: async () => {
      document.body.classList.add("printing");
    },

    onAfterPrint: () => {
      document.body.classList.remove("printing");
    },
    documentTitle: "Marine Inspection Report",
    pageStyle: `
@page{
  size:A4;
  margin:0;
}

html,
body{
  margin:0 !important;
  padding:0 !important;
}

.page-container{
  width:210mm !important;
  height:auto !important;

  min-height:auto !important;
  max-height:none !important;

  overflow:visible !important;
  box-shadow:none !important;
}
.report-footer{
    background: ${currentColor} !important;
    color: #fff !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
}

body.printing .page-container{
    height:297mm !important;
    overflow:hidden !important;
}

body.printing .new-a4-design{
    height:297mm !important;
    overflow:hidden !important;
}

body.printing .remarks-content{
    line-height:1.1 !important;
}

body.printing .report-footer{
    margin-top:0 !important;
}
.recommended-badge{
    display:inline-block !important;
    background:#5b8a2a !important;
    color:#fff !important;
    border-radius:14px !important;
    padding:6px 12px !important;

    -webkit-print-color-adjust:exact !important;
    print-color-adjust:exact !important;
}

.recommended-badge.success{
    background:#5b8a2a !important;
    color:#fff !important;
}

.recommended-badge.danger{
    background:#c62828 !important;
    color:#fff !important;
}

button{
    -webkit-print-color-adjust:exact !important;
    print-color-adjust:exact !important;
}

.new-a4-design{
  display:block !important;
  min-height:297mm !important;
  height:auto !important;
}
 .summary-card-header{
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    background: ${currentColor} !important;
    color: #fff !important;
}

.report-header,
footer{
  -webkit-print-color-adjust:exact;
  print-color-adjust:exact;
}
  

`,
  });

  const generatePdfFile = async (): Promise<File> => {
    if (!printRef.current) {
      throw new Error("Report not found");
    }

    // 👇 YEH ADD KARO
    setIsGeneratingPdf(true);

    // 👇 React ko render update karne ka time do
    await new Promise((resolve) => setTimeout(resolve, 100));

    try {
      const canvas = await html2canvas(printRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",

        scrollX: 0,
        scrollY: 0,

        width: printRef.current.scrollWidth,
        height: printRef.current.scrollHeight,

        windowWidth: printRef.current.scrollWidth,
        windowHeight: printRef.current.scrollHeight,
      });

      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = 210;
      const pageHeight = 297;

      const margin = 0;

      const maxWidth = pageWidth - margin * 2;
      const maxHeight = pageHeight - margin * 2;

      let imgWidth = maxWidth;
      let imgHeight = (canvas.height * imgWidth) / canvas.width;

      if (imgHeight > maxHeight) {
        imgHeight = maxHeight;
        imgWidth = (canvas.width * imgHeight) / canvas.height;
        // Fit in single page
        pdf.addImage(imgData, "PNG", margin, margin, imgWidth, imgHeight);
      } else {
        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);

        heightLeft -= pageHeight;
        const tolerance = 1;

        while (heightLeft > tolerance) {
          position = -(imgHeight - heightLeft);

          pdf.addPage();

          pdf.addImage(
            imgData,
            "PNG",
            margin,
            position + margin,
            imgWidth,
            imgHeight,
          );

          heightLeft -= pageHeight;
        }
      }
      pdf.save("InspectionReport.pdf");

      const blob = pdf.output("blob");

      return new File([blob], "InspectionReport.pdf", {
        type: "application/pdf",
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };
  const handleSave = async () => {
    setIsSaving(true);

    try {
      console.log("Step 1 : Generating PDF");

      const pdfFile = await generatePdfFile();

      console.log("PDF Size:", pdfFile.size);
      console.log("PDF Size MB:", (pdfFile.size / 1024 / 1024).toFixed(2));

      console.log("PDF Generated :", pdfFile);

      console.log("Step 2 : Uploading PDF");

      const uploadResponse = await miscInspectionService.uploadDocument(
        pdfFile,
        vehicleInfo.referenceNo,
      );

      console.log("Upload Response :", uploadResponse);

      console.log("Step 3 : Final Submission");

      await miscInspectionService.finalInspectionReportSubmission(
        inspectionGenId,
        referenceNo,
        vehicleInfo.referenceNo || referenceNo,
        uploadResponse,
      );

      toast.success("Report Saved Successfully");
    } catch (err: any) {
      console.error("ERROR =>", err);

      if (err.response) {
        console.log("Response:", err.response.data);
      }

      if (err.message) {
        console.log("Message:", err.message);
      }

      toast.error(err.message || "Failed to save report");
    } finally {
      setIsSaving(false);
    }
  };
  const downloadCSV = () => {
    let csv = '"Category/Field","Component Key","Status/Value"\n';

    Object.entries(meta).forEach(([k, v]) => {
      csv += `"Registry Meta","meta:${k}","${v}"\n`;
    });
    Object.entries(vehicleInfo).forEach(([k, v]) => {
      csv += `"Vehicle Profile","info:${k}","${v}"\n`;
    });

    cards.forEach((card, cardIdx) => {
      card.fields.forEach((field) => {
        csv += `"Structural Layout","part:${cardIdx}:${field.fieldName}","${field.fieldValue}"\n`;
      });
    });

    csv += `"Registry Notes","note_blob","${editorRef.current?.innerText || ""}"\n`;
    csv += `"Final Signoff","recommendation_state","${recommendation}"\n`;

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `inspection_registry_${vehicleInfo.reg || "export"}.csv`;
    link.click();
    showToast("Registry instance CSV packet exported successfully", "success");
  };

  const handleCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      if (!content) return;
      const lines = content.split(/\r?\n/);

      setCards((prevCards) => {
        const nextCards = JSON.parse(JSON.stringify(prevCards));
        lines.forEach((line, idx) => {
          if (idx === 0 || !line.trim()) return;
          const matches = line.match(/"([^"]*)"/g);
          if (!matches || matches.length < 3) return;

          const rawKey = matches[1].replace(/"/g, "");
          const rawVal = matches[2].replace(/"/g, "");

          if (rawKey.startsWith("part:")) {
            const [_, cardIdxStr, name] = rawKey.split(":");
            const cardIndex = parseInt(cardIdxStr, 10);
            if (nextCards[cardIndex]) {
              const fIdx = nextCards[cardIndex].fields.findIndex(
                (f: any) => f.fieldName === name,
              );
              if (fIdx !== -1) {
                const matchOpt = MOCK_STATUS_OPTIONS.find(
                  (o) => o.value === rawVal,
                );
                nextCards[cardIndex].fields[fIdx].fieldValue = rawVal;
                nextCards[cardIndex].fields[fIdx].statusClass =
                  matchOpt?.clazz || "status-intact";
              }
            }
          } else if (rawKey.startsWith("info:")) {
            const f = rawKey.replace("info:", "") as keyof VehicleInfo;
            handleInfoChange(f, rawVal);
          } else if (rawKey.startsWith("meta:")) {
            const f = rawKey.replace("meta:", "") as keyof MetaInfo;
            handleMetaChange(f, rawVal);
          } else if (rawKey === "recommendation_state") {
            setRecommendation(rawVal);
          }
        });
        return nextCards;
      });
      showToast(
        "CSV metrics injected back to current workspace state",
        "success",
      );
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflowY: "auto",
        padding: "12px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        background: "#f0f0f0",
      }}
    >
      <div
        className="tabs-container"
        style={{
          width: "100%",
          maxWidth: "1100px",
          margin: "0 auto 10px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "10px",
        }}
      >
        <div
          className="tabs"
          style={{
            display: "flex",
            background: "#f5f5f5",
            border: "1px solid #ddd",
            borderRadius: "4px",
          }}
        >
          <div
            className="tab"
            style={{
              padding: "10px 22px",
              fontWeight: "bold",
              background: "#4a86e8",
              color: "#fff",
              borderRadius: "4px",
            }}
          >
            Inspection{" "}
          </div>
        </div>

        <div
          className="dev-preview"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "6px 12px",
            border: "1px dashed #b3a100",
            borderRadius: "4px",
            background: "#fff9e6",
            fontSize: "12px",
            color: "#444",
          }}
        >
          <span
            style={{
              background: "#333",
              color: "#fff",
              fontSize: "9px",
              fontWeight: 700,
              padding: "2px 6px",
              borderRadius: "3px",
            }}
          >
            CONFIG
          </span>
          <label htmlFor="typeSelect">Context Switcher:</label>
          <select
            id="typeSelect"
            value={vehicleType}
            disabled={true}
            onChange={(e) => setVehicleType(e.target.value)}
            style={{
              padding: "3px 6px",
              borderRadius: "3px",
              border: "1px solid #ccc",
            }}
          >
            <option value="COMMERCIAL">Commercial</option>
            <option value="PRIVATE">Private Car</option>
            <option value="TAXI">Taxi (Cab)</option>
            <option value="TWO_WHEELER">Two_Wheeler</option>
            <option value="MISC">Misc</option>
            <option value="THREE_WHEELER">Three_Wheeler</option>
          </select>
        </div>

        <div className="csv-buttons" style={{ display: "flex", gap: "8px" }}>
          <button
            onClick={downloadCSV}
            className="csv-btn"
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "4px",
              border: "none",
              background: "#28a745",
              color: "#fff",
              cursor: "pointer",
            }}
            title="Export Local Configuration state CSV"
          >
            ↓
          </button>
          <label
            className="csv-btn"
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "4px",
              border: "none",
              background: "#ffc107",
              color: "#212529",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "bold",
            }}
            title="Import Sheet Dataset CSV"
          >
            ↑
            <input
              type="file"
              accept=".csv"
              disabled={isLocked}
              onChange={handleCSVImport}
              style={{ display: "none" }}
            />
          </label>
        </div>
      </div>

      <div
        className="toolbar-container"
        style={{
          width: "100%",
          maxWidth: "1100px",
          margin: "0 auto 10px",
          background: "#f5f5f5",
          border: "1px solid #ddd",
          borderRadius: "4px",
          padding: "8px",
          boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "12px",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <select
            disabled={isLocked}
            onChange={(e) => executeFormat("fontName", e.target.value)}
            style={{ padding: "4px", fontSize: "13px" }}
          >
            <option value="Arial">Arial</option>
            <option value="Times New Roman">Times New Roman</option>
            <option value="Courier New">Courier New</option>
            <option value="Georgia">Georgia</option>
          </select>
          <select
            disabled={isLocked}
            onChange={(e) => executeFormat("fontSize", e.target.value)}
            style={{ padding: "4px", fontSize: "13px" }}
          >
            <option value="1">8pt</option>
            <option value="2">10pt</option>
            <option value="3" selected>
              12pt
            </option>
            <option value="4">14pt</option>
            <option value="5">18pt</option>
          </select>
          <div style={{ display: "flex", gap: "4px" }}>
            <button
              disabled={isLocked}
              onClick={() => executeFormat("bold")}
              style={{
                padding: "4px 8px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              B
            </button>
            <button
              disabled={isLocked}
              onClick={() => executeFormat("italic")}
              style={{
                padding: "4px 8px",
                fontStyle: "italic",
                cursor: "pointer",
              }}
            >
              I
            </button>
            <button
              disabled={isLocked}
              onClick={() => executeFormat("underline")}
              style={{
                padding: "4px 8px",
                textDecoration: "underline",
                cursor: "pointer",
              }}
            >
              U
            </button>
          </div>
          <select
            disabled={isLocked}
            onChange={(e) => executeFormat(e.target.value)}
            style={{ padding: "4px", fontSize: "13px" }}
          >
            <option value="justifyLeft">Align Left</option>
            <option value="justifyCenter">Align Center</option>
            <option value="justifyRight">Align Right</option>
            <option value="justifyFull" selected>
              Justify
            </option>
          </select>
          <input
            type="color"
            disabled={isLocked}
            onChange={(e) => executeFormat("foreColor", e.target.value)}
            style={{
              width: "30px",
              height: "24px",
              padding: 0,
              cursor: "pointer",
            }}
          />
          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              gap: "10px",
            }}
          >
            <button
              onClick={handleSave}
              disabled={isSaving}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-3px)";
                e.currentTarget.style.boxShadow =
                  "0 12px 24px rgba(59,130,246,.35)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 4px 12px rgba(59,130,246,.30)";
              }}
              style={{
                padding: "4px 12px",
                background: "#2563eb",
                color: "#fff",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontWeight: 600,
                transition: "all .25s ease",
                transform: "translateY(0)",
                boxShadow: "0 4px 12px rgba(59,130,246,.30)",
              }}
            >
              {isSaving ? "Saving..." : "Save"}
            </button>

            <button
              onClick={handlePrint}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-3px)";
                e.currentTarget.style.boxShadow =
                  "0 12px 24px rgba(107,114,128,.25)";
                e.currentTarget.style.borderColor = "#2563eb";
                e.currentTarget.style.background = "#f8fbff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 4px 12px rgba(107,114,128,.20)";
                e.currentTarget.style.borderColor = "#ccc";
                e.currentTarget.style.background = "#fff";
              }}
              style={{
                padding: "4px 10px",
                background: "#fff",
                border: "1px solid #ccc",
                borderRadius: "4px",
                cursor: "pointer",
                transition: "all .25s ease",
                transform: "translateY(0)",
                boxShadow: "0 4px 12px rgba(107,114,128,.20)",
              }}
            >
              🖨️
            </button>
          </div>
        </div>
      </div>

      <div
        ref={printRef}
        className="page-container"
        style={{
          width: "210mm",
          // minHeight: "297mm",
          height: "auto",
          background: "#fff",
          overflow: "visible",
          margin: "0 auto",
          boxSizing: "border-box",
          pageBreakAfter: "avoid",
          breakAfter: "avoid",
        }}
      >
        <div
          className={`new-a4-design ${vehicleType.toLowerCase().replace(" ", "-")}`}
          style={{
            width: "100%",
            // minHeight: "297mm",
            height: "auto",
            boxSizing: "border-box",
            overflow: "visible",
          }}
        >
          <div
            className="report-header"
            style={{
              background: TYPE_COLORS[vehicleType] || "#64748b",
              WebkitPrintColorAdjust: "exact",
              printColorAdjust: "exact",

              color: "#fff",
              padding: "10px 14px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "10px",
            }}
          >
            <div>
              <h1
                style={{
                  fontSize: "18px",
                  fontWeight: "bold",
                  margin: 0,
                  color: "#fff",
                }}
              >
                VEHICLE RECONNAISSANCE REGISTRY SHEET
              </h1>
              <div style={{ fontSize: "11px", color: "#ffd700" }}>
                Context Module Focus: {vehicleType}
              </div>
            </div>
            <div style={{ textAlign: "right", fontSize: "11px" }}>
              <div>
                Ref:{" "}
                <span
                  contentEditable={!isLocked}
                  suppressContentEditableWarning
                  onBlur={(e) =>
                    handleMetaChange("reportRef", e.target.innerText)
                  }
                  style={{
                    outline: "none",
                    color: "#ffd700",
                    fontWeight: "bold",
                  }}
                >
                  {meta.reportRef}
                </span>
              </div>
              <div>
                Date:{" "}
                <span
                  contentEditable={!isLocked}
                  suppressContentEditableWarning
                  onBlur={(e) =>
                    handleMetaChange("inspectedOn", e.target.innerText)
                  }
                  style={{ outline: "none" }}
                >
                  {meta.inspectedOn}
                </span>
              </div>
              <div>
                Loc:{" "}
                <span
                  contentEditable={!isLocked}
                  suppressContentEditableWarning
                  onBlur={(e) =>
                    handleMetaChange("location", e.target.innerText)
                  }
                  style={{ outline: "none" }}
                >
                  {meta.location}
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              fontSize: "11px",
              fontWeight: "bold",
              color: "#2F75B5",
              margin: "4px 4px 6px",
            }}
          >
            CORE VEHICLE SPECS INDEX
          </div>

          <div
            style={{
              display: "flex",
              gap: "10px",
              padding: "0 4px",
              marginBottom: "12px",
            }}
          >
            <div style={{ flex: 1 }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "10px",
                }}
              >
                <tbody>
                  <tr>
                    <td
                      style={{
                        fontWeight: "bold",
                        width: "15%",
                        padding: "3px 0",
                      }}
                    >
                      Reg. No
                    </td>
                    <td
                      contentEditable={!isLocked}
                      suppressContentEditableWarning
                      onBlur={(e) =>
                        handleInfoChange("reg", e.target.innerText)
                      }
                      style={{
                        color: "#7a0010",
                        fontWeight: "bold",
                        padding: "3px 0",
                        outline: "none",
                      }}
                    >
                      {vehicleInfo.reg}
                    </td>
                    <td
                      style={{
                        fontWeight: "bold",
                        width: "12%",
                        padding: "3px 0",
                      }}
                    >
                      Make/Model
                    </td>
                    <td
                      contentEditable={!isLocked}
                      suppressContentEditableWarning
                      onBlur={(e) =>
                        handleInfoChange("make", e.target.innerText)
                      }
                      style={{ padding: "3px 0", outline: "none" }}
                    >
                      {vehicleInfo.make}
                    </td>
                    <td
                      style={{
                        fontWeight: "bold",
                        width: "10%",
                        padding: "3px 0",
                      }}
                    >
                      DOR
                    </td>
                    <td
                      contentEditable={!isLocked}
                      suppressContentEditableWarning
                      onBlur={(e) =>
                        handleInfoChange("dor", e.target.innerText)
                      }
                      style={{
                        color: "#7a0010",
                        fontWeight: "bold",
                        textAlign: "right",
                        padding: "3px 0",
                        outline: "none",
                      }}
                    >
                      {vehicleInfo.dor}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: "bold", padding: "3px 0" }}>
                      Chassis
                    </td>
                    <td
                      contentEditable={!isLocked}
                      suppressContentEditableWarning
                      onBlur={(e) =>
                        handleInfoChange("chassis", e.target.innerText)
                      }
                      style={{
                        color: "#001f5b",
                        fontWeight: "bold",
                        padding: "3px 0",
                        outline: "none",
                      }}
                    >
                      {vehicleInfo.chassis}
                    </td>
                    <td style={{ fontWeight: "bold", padding: "3px 0" }}>
                      Fuel Type
                    </td>
                    <td
                      contentEditable={!isLocked}
                      suppressContentEditableWarning
                      onBlur={(e) =>
                        handleInfoChange("fuel", e.target.innerText)
                      }
                      style={{ padding: "3px 0", outline: "none" }}
                    >
                      {vehicleInfo.fuel}
                    </td>
                    <td style={{ fontWeight: "bold", padding: "3px 0" }}>
                      Mfg Yr
                    </td>
                    <td
                      contentEditable={!isLocked}
                      suppressContentEditableWarning
                      onBlur={(e) =>
                        handleInfoChange("mfg", e.target.innerText)
                      }
                      style={{
                        textAlign: "right",
                        padding: "3px 0",
                        outline: "none",
                      }}
                    >
                      {vehicleInfo.mfg}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: "bold", padding: "3px 0" }}>
                      Engine No
                    </td>
                    <td
                      contentEditable={!isLocked}
                      suppressContentEditableWarning
                      onBlur={(e) =>
                        handleInfoChange("engine", e.target.innerText)
                      }
                      style={{
                        color: "#001f5b",
                        fontWeight: "bold",
                        padding: "3px 0",
                        outline: "none",
                      }}
                    >
                      {vehicleInfo.engine}
                    </td>
                    <td style={{ fontWeight: "bold", padding: "3px 0" }}>
                      Color Spec
                    </td>
                    <td
                      contentEditable={!isLocked}
                      suppressContentEditableWarning
                      onBlur={(e) =>
                        handleInfoChange("color", e.target.innerText)
                      }
                      style={{ padding: "3px 0", outline: "none" }}
                    >
                      {vehicleInfo.color}
                    </td>
                    <td style={{ fontWeight: "bold", padding: "3px 0" }}>
                      Odometer
                    </td>
                    <td
                      contentEditable={!isLocked}
                      suppressContentEditableWarning
                      onBlur={(e) =>
                        handleInfoChange("odo", e.target.innerText)
                      }
                      style={{
                        textAlign: "right",
                        padding: "3px 0",
                        outline: "none",
                      }}
                    >
                      {vehicleInfo.odo}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: "bold", padding: "3px 0" }}>
                      Owner Name
                    </td>
                    <td
                      colSpan={3}
                      contentEditable={!isLocked}
                      suppressContentEditableWarning
                      onBlur={(e) =>
                        handleInfoChange("owner", e.target.innerText)
                      }
                      style={{ padding: "3px 0", outline: "none" }}
                    >
                      {vehicleInfo.owner}
                    </td>
                    <td style={{ fontWeight: "bold", padding: "3px 0" }}>
                      Mobile
                    </td>
                    <td
                      contentEditable={!isLocked}
                      suppressContentEditableWarning
                      onBlur={(e) =>
                        handleInfoChange("mobile", e.target.innerText)
                      }
                      style={{
                        textAlign: "right",
                        padding: "3px 0",
                        outline: "none",
                      }}
                    >
                      {vehicleInfo.mobile}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: "bold", padding: "3px 0" }}>
                      Insurer
                    </td>
                    <td
                      colSpan={3}
                      contentEditable={!isLocked}
                      suppressContentEditableWarning
                      onBlur={(e) =>
                        handleInfoChange("insurer", e.target.innerText)
                      }
                      style={{ padding: "3px 0", outline: "none" }}
                    >
                      {vehicleInfo.insurer}
                    </td>
                    <td style={{ fontWeight: "bold", padding: "3px 0" }}>
                      BO Office
                    </td>
                    <td
                      contentEditable={!isLocked}
                      suppressContentEditableWarning
                      onBlur={(e) =>
                        handleInfoChange("office", e.target.innerText)
                      }
                      style={{
                        textAlign: "right",
                        padding: "3px 0",
                        outline: "none",
                      }}
                    >
                      {vehicleInfo.office}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: "bold", padding: "3px 0" }}>
                      HPA Finance
                    </td>

                    <td
                      colSpan={5}
                      style={{ padding: "3px 0", width: "260px" }}
                    >
                      {isGeneratingPdf ? (
                        <span
                          style={{
                            fontSize: "10px",
                            fontFamily: "inherit",
                          }}
                        >
                          {vehicleInfo.hpa === "__other__"
                            ? vehicleInfo["hpa-other"]
                            : vehicleInfo.hpa ||
                              "None (No Hypothecation Mapped)"}
                        </span>
                      ) : (
                        <>
                          <select
                            id="hpaSelect"
                            value={vehicleInfo.hpa || ""}
                            disabled={isLocked}
                            onChange={(e) =>
                              handleInfoChange("hpa", e.target.value)
                            }
                            style={{
                              padding: "1px 4px",
                              fontSize: "10px",
                              fontFamily: "inherit",
                              width: "260px",
                            }}
                          >
                            <option value="">
                              None (No Hypothecation Mapped)
                            </option>
                            <option value="M/s ICICI Bank Ltd.">
                              M/s ICICI Bank Ltd.
                            </option>
                            <option value="M/s HDFC Bank">M/s HDFC Bank</option>
                            <option value="State Bank of India">
                              State Bank of India
                            </option>
                            <option value="__other__">
                              Other Specifier (Declare parameters below)
                            </option>
                          </select>

                          {vehicleInfo.hpa === "__other__" && (
                            <input
                              type="text"
                              value={vehicleInfo["hpa-other"] || ""}
                              disabled={isLocked}
                              onChange={(e) =>
                                handleInfoChange("hpa-other", e.target.value)
                              }
                              placeholder="Provide lender validation details..."
                              style={{
                                marginLeft: "8px",
                                fontSize: "10px",
                                padding: "1px 4px",
                                width: "200px",
                              }}
                            />
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div
              style={{
                width: "80px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div className="qr-box">
                {qrCodeImage ? (
                  <img
                    src={qrCodeImage}
                    alt="Inspection QR"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                    }}
                  />
                ) : (
                  "Loading..."
                )}
              </div>
            </div>
          </div>

          <div
            style={{
              fontSize: "11px",
              fontWeight: "bold",
              color: "#2F75B5",
              margin: "4px 4px 6px",
            }}
          >
            REGISTRY RECONNAISSANCE SUMMARY MATRIX
          </div>

          {/* DYNAMIC 3X3 DISPLAY SUMMARY BAR */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "4px",
              padding: "0 4px",
              marginBottom: "0px",
            }}
          >
            {cards.map((card, cardIdx) => {
              //const activeFields = card.fields.filter(f => f.isActive);
              const activeFields = card.fields.filter(
                (f) => f.isActive !== false,
              );
              return (
                <div
                  key={cardIdx}
                  style={{
                    border: "1px solid #dfdfdf",
                    background: "#fafafa",
                    borderRadius: "3px",
                    padding: "2px",
                    boxSizing: "border-box",
                  }}
                >
                  <div
                    className="summary-card-header"
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      background: CARD_COLORS[card.cardName] ?? "#3B82F6",
                      boxShadow: `inset 0 0 0 1000px ${CARD_COLORS[card.cardName] ?? "#3B82F6"}`,
                      WebkitBoxShadow: `inset 0 0 0 1000px ${CARD_COLORS[card.cardName] ?? "#3B82F6"}`,
                      color: "#fff",
                      fontSize: "9px",
                      padding: "1px 3px",
                      margin: "0 0 2px 0",
                      borderRadius: "3px 3px 0 0",
                    }}
                  >
                    <span
                      style={{
                        fontWeight: "bold",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      {getCardIcon(card.cardName)}
                      {card.cardName}
                    </span>
                    <span style={{ fontSize: "8.5px" }}>
                      ({activeFields.length})
                    </span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "0px",
                      height: "auto",
                      overflow: "visible",
                    }}
                  >
                    {activeFields.map((field, fieldIdx) => {
                      const statusColors: Record<
                        string,
                        { bg: string; color: string }
                      > = {
                        Intact: {
                          bg: "#E8F5E8",
                          color: "#10B981",
                        },
                        Dent: {
                          bg: "#FEF3C7",
                          color: "#F59E0B",
                        },
                        Pressed: {
                          bg: "#FFF3E0",
                          color: "#FB923C",
                        },
                        Missing: {
                          bg: "#F3E8FF",
                          color: "#A855F7",
                        },
                        Broken: {
                          bg: "#FEE2E2",
                          color: "#EF4444",
                        },
                        "Not Available": {
                          bg: "#F3F4F6",
                          color: "#6B7280",
                        },
                        NA: {
                          bg: "#F3F4F6",
                          color: "#6B7280",
                        },
                      };

                      const badgeBg =
                        statusColors[field.fieldValue]?.bg || "#F3F4F6";

                      const badgeColor =
                        statusColors[field.fieldValue]?.color || "#6B7280";

                      return (
                        <div
                          key={fieldIdx}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            fontSize: "7px",
                            borderBottom: "1px dashed #eaeaea",
                            padding: "0",
                          }}
                        >
                          <span
                            style={{
                              whiteSpace: "normal",
                              wordBreak: "break-word",
                              overflow: "visible",
                              maxWidth: "110px",
                            }}
                            title={field.fieldName}
                          >
                            {field.fieldName}
                          </span>
                          <span
                            onClick={() => toggleBadgeStatus(cardIdx, fieldIdx)}
                            style={{
                              padding: "1px 4px",
                              borderRadius: "2px",
                              fontSize: "8px",
                              fontWeight: "bold",
                              background: badgeBg,
                              color: badgeColor,

                              cursor: isLocked ? "default" : "pointer",
                            }}
                          >
                            {field.fieldValue === "Intact"
                              ? "✓ "
                              : field.fieldValue === "NA"
                                ? ""
                                : "✗ "}
                            {field.fieldValue}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legal statement note footer block system */}
          <div style={{ padding: "0 4px", marginBottom: "4px" }}>
            <div
              style={{
                display: "flex",
                border: "1px solid #b2b2b2",
                borderRadius: "3px",
                marginTop: "5px",
                overflow: "hidden",
              }}
            >
              <div style={{ flex: 1, padding: "4px 6px", background: "#fff" }}>
                <div
                  ref={editorRef}
                  id="inspectionNote"
                  className="note-text"
                  contentEditable={!isLocked}
                  dangerouslySetInnerHTML={{ __html: note }}
                  onBlur={(e) => setNote(e.target.innerHTML)}
                  style={{
                    fontSize: "9px",
                    textAlign: "justify",
                    outline: "none",
                    fontFamily: "inherit",
                    lineHeight: "1.45",
                    padding: "2px",
                  }}
                />
              </div>
              <div
                style={{
                  width: "200px",
                  background: "rgba(91,138,42,0.06)",
                  borderLeft: "1px solid #b2b2b2",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "6px",
                  gap: "4px",
                }}
              >
                {recommendation === "recommended" ? (
                  <div
                    className="recommended-badge success"
                    onClick={() =>
                      !isLocked && setRecommendation("valuation")
                    }
                    style={{
                      padding: "3px 8px",
                      background: "#5b8a2a",
                      color: "#fff",
                      border: "none",
                      borderRadius: "12px",
                      fontSize: "10px",
                      fontWeight: "bold",
                      cursor: isLocked ? "default" : "pointer",
                    }}
                  >
                    ✓ Recommended
                  </div>
                ) : recommendation === "valuation" ? (
  <div
    className="recommended-badge valuation"
    onClick={() =>
      !isLocked && setRecommendation("not-recommended")
    }
    style={{
      padding: "3px 8px",
      background: "#1565c0",
      color: "#fff",
      border: "none",
      borderRadius: "12px",
      fontSize: "10px",
      fontWeight: "bold",
      cursor: isLocked ? "default" : "pointer",
    }}
  >
    📋 Valuation
  </div>
) : (
                  <div
                    className="recommended-badge danger"
                    onClick={() =>
                      !isLocked && setRecommendation("recommended")
                    }
                    style={{
                      padding: "3px 8px",
                      background: "#c62828",
                      color: "#fff",
                      border: "none",
                      borderRadius: "12px",
                      fontSize: "10px",
                      fontWeight: "bold",
                      cursor: isLocked ? "default" : "pointer",
                    }}
                  >
                    ✗ Not Recommended
                  </div>
                )}
              </div>
            </div>
          </div>

          <div style={{ padding: "0 4px", marginTop: "2px", flexShrink: 0 }}>
            <table
              style={{
                width: "100%",
                fontSize: "8.5px",
                borderCollapse: "collapse",
              }}
            >
              <tbody>
                <tr>
                  <td
                    style={{
                      border: "1px solid #ccc",
                      padding: "4px",
                      fontSize: "8.5px",
                      lineHeight: "1.4",
                      fontStyle: "italic",
                      textAlign: "justify",
                    }}
                  >
                    <b>Declaration:</b> I/We declare that the vehicle presented
                    for pre-inspection is the same vehicle proposed for
                    insurance and has not been involved in any accident or
                    incident giving rise to a claim since the break in cover.
                    Identification details and photographs taken are correct,
                    the vehicle inspected keenly, and no material fact has been
                    hidden, withheld, or misrepresented. If it is later found
                    that the inspected vehicle or material facts differs, no
                    claim or indemnity shall be admissible. Damages recorded in
                    this report or its photographs/video may be excluded from
                    any future claim. This report is valid for one year from the
                    date of issue.
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: 0, borderTop: "none" }}>
                    <div
                      style={{
                        background: "#e9e9e9",
                        padding: "2px 6px",
                        marginTop: "2px",
                        fontSize: "7px",
                        fontStyle: "italic",
                        fontWeight: "bold",
                        borderBottom: "1px solid #d5d5d5",
                      }}
                    >
                      Remarks:
                    </div>
                    <div
                      className="remarks-content"
                      style={{
                        padding: "3px 6px",
                        fontSize: "8px",
                        lineHeight: "1.2",
                        background: "#fff",
                        marginBottom: "2px",
                        paddingBottom: "0px",
                      }}
                    >
                      <div>
                        # This is a computer-generated report and does not
                        require any signature.
                      </div>
                      <div>
                        # Our responsibility is limited to proven negligence.
                      </div>
                      <div>
                        # Damages mentioned in report/photographs are not
                        admissible in the event of any claim lodged.
                      </div>
                      <div>
                        # Surveymaster is not responsible for manipulation or
                        tampering of the report.
                      </div>
                      <div>
                        # This report is valid for one year from the date of
                        issue.
                      </div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <footer
              className="report-footer"
              style={{
                backgroundColor: TYPE_COLORS[vehicleType],
                color: "#fff",
                padding: "3px 12px", // 5px se 4px
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                alignItems: "center",
                fontSize: "8px",
                marginTop: "2px", // 4px se 2px

                pageBreakInside: "avoid",
                breakInside: "avoid",

                WebkitPrintColorAdjust: "exact",
                printColorAdjust: "exact",
              }}
            >
              <span style={{ textAlign: "left" }}>
                Copyright Registry © SurveyMaster 2026
              </span>

              <span style={{ textAlign: "center", fontWeight: 600 }}>
                www.surveymaster.in
              </span>

              <span style={{ textAlign: "right" }}>
                A-279, Asian Games Complex, New Delhi
              </span>
            </footer>
          </div>
        </div>
      </div>

      <div
        className="action-buttons-container"
        style={{
          width: "210mm",
          margin: "20px auto",
          display: "flex",
          justifyContent: "space-between",
          paddingBottom: "20px",
          position: "relative",
          zIndex: 1,
        }}
      >
        <button
          id="back-button"
          style={{
            padding: "10px 20px",
            background: "#6c757d",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          ← Back to System
        </button>
        <button
          onClick={() => setIsLocked(!isLocked)}
          style={{
            padding: "10px 20px",
            background: isLocked ? "#218838" : "#007bff",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          {isLocked ? "Unlock Manifest for Edits" : "Lock Document Manifest"}
        </button>
      </div>
    </div>
  );
}
