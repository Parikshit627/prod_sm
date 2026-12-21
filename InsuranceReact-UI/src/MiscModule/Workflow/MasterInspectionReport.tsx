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
  ExpressInspectionSheetData,
} from "../services/misc-inspection-service";
import html2canvas from "html2canvas-pro";
import html2pdf from "html2pdf.js";
//import jsPDF from "jspdf";
//import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { ChassisEtching } from "./ChassisEtching";
import { useSelector } from "react-redux";
import { accountService } from "../../services/account-service";
import { useAppSelector } from "../../store/hooks";
import { miscReportService } from "../services/misc-report-service";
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

const formatYear = (dateString: string) => {
  if (!dateString) return "";

  const match = String(dateString).match(/\b(?:19|20)\d{2}\b/);

  return match ? match[0] : "";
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

  // kishore for TEMPORARY: Enable Express report for UI testing
  const [surveyorSignatureUuid, setSurveyorSignatureUuid] = useState("");
  const [surveyorName, setSurveyorName] = useState("");
  const [expressNote, setExpressNote] = useState<string>("RECOMMENDED");
  const [expressRecommended, setExpressRecommended] = useState<string>("YES");

  const loginUserInfo = useAppSelector((state) => state.user.userLoginInfo);

  // Get current authenticated user information.
  // Prefer localStorage because Angular writes the latest login here.
  const loggedInUsername = String(
    localStorage.getItem("userName") ?? loginUserInfo?.userName ?? "",
  )
    .trim()
    .toLowerCase();

  const loggedInCompanyGenId = String(
    localStorage.getItem("companyGenId") ?? loginUserInfo?.companyGenId ?? "",
  )
    .trim()
    .toLowerCase();

  // Identify Express account
  /* const isExpressLogin =
    loggedInCompanyGenId === "express@gmail.com" ||
    loggedInUsername === "express@gmail.com"; */
  const isExpressLogin = loggedInCompanyGenId === "express@gmail.com";

  console.log("[Express Report Check]", {
    loggedInUsername,
    loggedInCompanyGenId,
    isExpressLogin,
  });

  console.log("[Express Report Check]", {
    loggedInUsername,
    isExpressLogin,
  });

  const companyRegistration = useAppSelector(
    (state) => state.companyRegistration,
  );
  console.log("========== COMPANY LOGO DEBUG ==========");
  console.log("FULL LOGIN USER INFO:", loginUserInfo);
  console.log("FULL COMPANY REGISTRATION:", companyRegistration);

  console.log("LOGIN LOGO UUID:", loginUserInfo?.logouuid);
  console.log("LOGIN REG ABBREVIATION:", loginUserInfo?.regAbbreviation);

  console.log("REGISTRATION LOGO UUID:", companyRegistration?.logoUUID);
  console.log(
    "REGISTRATION ABBREVIATION:",
    companyRegistration?.regAbbreviation,
  );

  console.log("========================================");

  console.log("LOGIN USER KEYS:", Object.keys(loginUserInfo || {}));
  console.log(
    "COMPANY REGISTRATION KEYS:",
    Object.keys(companyRegistration || {}),
  );
  console.log("LOCAL STORAGE:", {
    companyGenId: localStorage.getItem("companyGenId"),
    companyLogoUuid: localStorage.getItem("companyLogoUuid"),
    regAbbreviation: localStorage.getItem("regAbbreviation"),
  });

  // Always prioritize the latest authenticated user's logo details.
  const companyLogoUuid = String(
    loginUserInfo?.logouuid || companyRegistration?.logoUUID || "",
  ).trim();

  const companyLogoRegAbbreviation = String(
    loginUserInfo?.regAbbreviation ||
      companyRegistration?.regAbbreviation ||
      "",
  ).trim();

  // Pass the same UUID and abbreviation to ExpressInspectionReport.
  const regAbbreviation = companyLogoRegAbbreviation;

  console.log("[COMPANY LOGO SELECTED]", {
    uuid: companyLogoUuid,
    regAbbreviation: companyLogoRegAbbreviation,
  });

  console.log("========== SIGNATURE DEBUG ==========");

  console.log("Login Sign UUID:", loginUserInfo?.signUUID);
  console.log("Login Sign Name:", loginUserInfo?.signName);

  console.log("Login Logo UUID:", loginUserInfo?.logouuid);
  console.log("Registration Abbreviation:", loginUserInfo?.regAbbreviation);

  console.log("====================================");
  //kishore end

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
    `<strong>Note:</strong> This report generated by SURVEYMASTER's AI-powered auto-damage detection system & should be read together with the attached vehicle photos showing the damages. A human-verified inspection report is also available on request for legal purposes. Please keep original photos and the generated report for evidence. Contact support for verification & legal assistance.`,
  );
  const [recommendation, setRecommendation] = useState<string>("recommended");
  const [isValuationCase, setIsValuationCase] = useState(false);
  const [isAIFetching, setIsAIFetching] = useState(false);
  const [isPhotoLoading, setIsPhotoLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isDataReady, setIsDataReady] = useState(false);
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
          setSurveyorSignatureUuid(d.surveyorSignUUID || "");
          setSurveyorName(d.surveyor || "");

          const isValuation =
            (d.caseType || "").trim().toUpperCase() === "VALUATION";

          setIsValuationCase(isValuation);

          if (isValuation) {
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

          let detectedType = "MISC";
          const category = (d.vehicleCategory || "").toLowerCase();
          if (category.includes("private")) {
            detectedType = "PRIVATE";
          } else if (category.includes("commercial")) {
            detectedType = "COMMERCIAL";
          } else if (category.includes("taxi") || category.includes("cab")) {
            detectedType = "TAXI";
          } else if (category.includes("two")) {
            detectedType = "TWO_WHEELER";
          } else if (category.includes("three")) {
            detectedType = "THREE_WHEELER";
          }

          setVehicleType(detectedType);

          setMeta((prev) => ({
            ...prev,
            vehicleType: detectedType,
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
  // STEP 2: FETCH INSPECTION SHEET
  useEffect(() => {
    const fetchDynamicSheetData = async () => {
      if (!inspectionGenId || !vehicleType) return;

      try {
        setIsDataReady(false);

        let res: any;

        if (isExpressLogin) {
          const expressCardType = vehicleType.toUpperCase();

          res = await miscInspectionService.getExpressInspectionSheet(
            inspectionGenId,
            expressCardType,
            loggedInCompanyGenId,
          );

          if (res?.httpStatus === "OK" && res.data?.cards?.length > 0) {
            const expressCards: InspectionCard[] = res.data.cards.map(
              (card: any) => ({
                inspCardGenId: card.cardGenId ?? null,
                cardName: card.cardName,
                colorCode: null,
                fields: (card.fields || []).map((field: any) => ({
                  inspFieldGenId: field.fieldGenId ?? null,
                  fieldName: field.fieldName,
                  fieldValue: field.fieldValue ?? "SAFE",
                  statusClass: "status-intact",
                  isActive: field.isActive !== false,
                })),
              }),
            );
            setExpressNote(res.data.note ?? "RECOMMENDED");
            setExpressRecommended(res.data.recommendedForInsurance || "YES");

            setCards(expressCards);
            setMeta((prev) => ({
              ...prev,
              vehicleType: res.data.cardType || expressCardType,
            }));
            setIsDirty(false);
          } else {
            setCards([]);
            setMeta((prev) => ({
              ...prev,
              vehicleType: expressCardType,
            }));
            toast.error(
              res?.message ||
                `No inspection master configured for ${expressCardType.replace(/_/g, " ")}.`,
            );
          }
        } else {
          // Existing API for all other companies
          res = await miscInspectionService.getInspectionSheet(
            inspectionGenId,
            vehicleType,
          );

          if (res?.httpStatus === "OK" && res.data?.cards) {
            setCards(res.data.cards);

            setMeta((prev) => ({
              ...prev,
              vehicleType: res.data.cardType,
            }));

            setIsDirty(false);
          }
        }
      } catch (error) {
        console.error("Failed to fetch inspection sheet:", error);
        toast.error("Unable to load inspection cards.");
      } finally {
        setIsDataReady(true);
      }
    };

    fetchDynamicSheetData();
  }, [inspectionGenId, vehicleType, isExpressLogin, loggedInCompanyGenId]);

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
          width: 240,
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
    if (!inspectionGenId || !vehicleType) return;

    try {
      setIsSaving(true);

      let res: any;

      if (isExpressLogin) {
        // Convert existing UI cards into Express backend model
        const payload: ExpressInspectionSheetData = {
          inspectionGenId: Number(inspectionGenId),
          companyGenId: loggedInCompanyGenId,
          cardType: vehicleType.toUpperCase(),
          createdBy: loggedInUsername || "TASK Administrator",
          updatedBy: loggedInUsername || "TASK Administrator",
          note: expressNote,
          recommendedForInsurance: expressRecommended,
          cards: cards.map((card) => ({
            cardGenId: card.inspCardGenId,
            inspectionGenId: Number(inspectionGenId),
            companyGenId: loggedInCompanyGenId,
            cardName: card.cardName,
            cardType: vehicleType.toUpperCase(),
            isActive: true,

            fields: card.fields.map((field, index) => ({
              fieldGenId: field.inspFieldGenId,
              fieldName: field.fieldName,
              fieldValue: field.fieldValue,
              displayOrder: index + 1,
              isActive: field.isActive !== false,
            })),
          })),
        };

        console.log("Express Save Payload:", payload);

        res = await miscInspectionService.saveExpressInspectionSheet(payload);
      } else {
        // Existing save API for all other companies
        const payload = {
          inspectionGenId: Number(inspectionGenId),
          cardType: vehicleType,
          updatedBy: "TASK Administrator",
          createdBy: "TASK Administrator",
          cards: cards,
        };

        res = await miscInspectionService.saveInspectionSheet(payload);
      }

      if (res?.httpStatus === "OK") {
        setIsDirty(false);

        showToast(
          res.message || "Inspection record saved successfully.",
          "success",
        );
      } else {
        toast.error(res?.message || "Failed to save inspection.");
      }
    } catch (err: any) {
      console.error("Inspection save error:", err);
      toast.error("Save failed: " + err.message);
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
            isExpressLogin={isExpressLogin}
            expressNote={expressNote}
            setExpressNote={setExpressNote}
            expressRecommended={expressRecommended}
            setExpressRecommended={setExpressRecommended}
          />
        ) : isExpressLogin ? (
          <ExpressInspectionReport
            vehicleType={vehicleType}
            cards={cards}
            meta={meta}
            vehicleInfo={vehicleInfo}
            photos={photos}
            qrCodeImage={qrCodeImage}
            recommendation={expressRecommended}
            note={expressNote}
            onSave={handleSaveInspection}
            inspectionGenId={inspectionGenId}
            referenceNo={referenceNo}
            engineerName={surveyorName || "SURVEYOR"}
            engineerTitle="SURVEYOR"
            logoUuid={companyLogoUuid}
            regAbbreviation={regAbbreviation}
            loginUserInfo={loginUserInfo}
            registrationEmail={companyRegistration?.emailId}
            surveyorSignUUID={surveyorSignatureUuid}
            surveyorName={surveyorName}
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
  width: 100% !important;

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
  isExpressLogin: boolean;
  expressNote: string;
  setExpressNote: (val: string) => void;
  expressRecommended: string;
  setExpressRecommended: (val: string) => void;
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
  isExpressLogin,
  expressNote,
  setExpressNote,
  expressRecommended,
  setExpressRecommended,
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
                            {isExpressLogin ? (
                              <input
                                type="text"
                                value={field.fieldValue}
                                maxLength={25}
                                placeholder="Enter value"
                                onChange={(e) =>
                                  handleStatusChange(
                                    cardIdx,
                                    fieldIdx,
                                    e.target.value,
                                  )
                                }
                                style={{
                                  width: "110px",
                                  border: "1px solid #d1d5db",
                                  background: "#fff",
                                  color: "#0f172a",
                                  fontSize: "12px",
                                  padding: "4px 7px",
                                  borderRadius: "5px",
                                  outline: "none",
                                  textAlign: "left",
                                }}
                              />
                            ) : (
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
                            )}
                          </div>
                        );
                      })}
                    </div>
                 </div>
                );
              })}
            </div>

            {isExpressLogin && (
              <div
                style={{
                  borderRadius: "10px",
                  border: "1px solid #e2e8f0",
                  background: "#fff",
                  padding: "14px 16px",
                  boxShadow: "0 4px 12px rgba(0,0,0,.04)",
                  display: "grid",
                  gridTemplateColumns: "1fr 240px",
                  gap: "16px",
                  alignItems: "center",
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "6px",
                    }}
                  >
                    <label
                      style={{
                        fontSize: "11px",
                        fontWeight: 700,
                        textTransform: "uppercase",
                        color: "#7e22ce",
                      }}
                    >
                      Note:-
                    </label>
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: 600,
                        color:
                          (expressNote.trim()
                            ? expressNote.trim().split(/\s+/).length
                            : 0) >= 25
                            ? "#dc2626"
                            : "#64748b",
                      }}
                    >
                      {expressNote.trim()
                        ? expressNote.trim().split(/\s+/).length
                        : 0}
                      /25 words
                    </span>
                  </div>
                  <input
                    type="text"
                    value={expressNote}
                    onChange={(e) => {
                      const val = e.target.value;
                      const words = val.trim() ? val.trim().split(/\s+/) : [];
                      if (words.length <= 25) {
                        setExpressNote(val);
                      } else {
                        setExpressNote(words.slice(0, 25).join(" "));
                      }
                    }}
                    placeholder="Enter inspection note (max 25 words)"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "13px",
                      color: "#0f172a",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "11px",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      color: "#b91c1c",
                      marginBottom: "6px",
                    }}
                  >
                    Recommended For Insurance
                  </label>
                  <select
                    value={expressRecommended}
                    onChange={(e) => setExpressRecommended(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "13px",
                      fontWeight: 700,
                      color: expressRecommended === "NO" ? "#b91c1c" : "#166534",
                      background: "#fff",
                      cursor: "pointer",
                      outline: "none",
                    }}
                  >
                    <option value="YES">YES</option>
                    <option value="NO">NO</option>
                  </select>
                </div>
              </div>
            )}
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
@page {
  size: A4 portrait;
  margin: 0 !important;
}
html,
body {
  margin: 0 !important;
  padding: 0 !important;
}

.page-container {
  width: 100% !important;
  height: auto !important;
  min-height: 0 !important;
  max-height: none !important;
  margin: 0 !important;
  padding: 0 !important;
  box-sizing: border-box !important;
  overflow: visible !important;
  box-shadow: none !important;
}

.new-a4-design {
  width: 100% !important;
  height: auto !important;
  min-height: 0 !important;
  margin: 0 !important;
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  box-sizing: border-box !important;
}

html,
body{
  margin:0 !important;
  padding:0 !important;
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

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      // Equal margins on all four sides
      // Reduced horizontal margin and no reserved vertical margin
      const marginX = 5;
      const marginY = 0;

      const availableWidth = pageWidth - marginX * 2;
      const availableHeight = pageHeight - marginY * 2;

      // Scale the complete report to fit inside the printable area
      const scale = Math.min(
        availableWidth / canvas.width,
        availableHeight / canvas.height,
      );

      const imgWidth = canvas.width * scale;
      const imgHeight = canvas.height * scale;

      // Center the report on the A4 page
      const x = (pageWidth - imgWidth) / 2;
      const y = (pageHeight - imgHeight) / 2;

      pdf.addImage(imgData, "PNG", x, y, imgWidth, imgHeight);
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
              fontSize: "11px",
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
              fontSize: "13px",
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
                  tableLayout: "fixed",
                  borderCollapse: "collapse",
                  fontSize: "11px",
                }}
              >
                <colgroup>
                  <col style={{ width: "14%" }} /> {/* Reg. No */}
                  <col style={{ width: "18%" }} /> {/* Registration value */}
                  <col style={{ width: "14%" }} /> {/* Make/Model */}
                  <col style={{ width: "20%" }} /> {/* Make value */}
                  <col style={{ width: "9%" }} /> {/* DOR */}
                  <col style={{ width: "25%" }} /> {/* DOR value */}
                </colgroup>

                <tbody>
                  <tr>
                    <td
                      style={{
                        fontWeight: "bold",
                        // width: "15%",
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
                        // width: "12%",
                        padding: "3px 0 3px 12px",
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
                      style={{ padding: "3px 0 3px 12px", outline: "none" }}
                    >
                      {vehicleInfo.make}
                    </td>
                    <td
                      style={{
                        fontWeight: "bold",
                        // width: "10%",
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
                        textAlign: "left",
                        padding: "3px 0 3px 4px",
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
                    <td
                      style={{
                        fontWeight: "bold",
                        padding: "3px 0 3px 12px",
                      }}
                    >
                      Fuel Type
                    </td>
                    <td
                      contentEditable={!isLocked}
                      suppressContentEditableWarning
                      onBlur={(e) =>
                        handleInfoChange("fuel", e.target.innerText)
                      }
                      style={{ padding: "3px 0 3px 12px", outline: "none" }}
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
                        textAlign: "left",
                        padding: "3px 0 3px 4px",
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
                    <td
                      style={{ fontWeight: "bold", padding: "3px 0 3px 12px" }}
                    >
                      Color Spec
                    </td>
                    <td
                      contentEditable={!isLocked}
                      suppressContentEditableWarning
                      onBlur={(e) =>
                        handleInfoChange("color", e.target.innerText)
                      }
                      style={{ padding: "3px 0 3px 12px", outline: "none" }}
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
                        textAlign: "left",
                        padding: "3px 0 3px 4px",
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
                        textAlign: "left",
                        padding: "3px 0 3px 4px",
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
                        textAlign: "left",
                        padding: "3px 0 3px 4px",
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
                            fontSize: "12px",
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
                              fontSize: "12px",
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
                                fontSize: "12px",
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
                width: "120px",
                flexShrink: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                transform: "translate(-9px, -7px)",
              }}
            >
              <div
                className="qr-box"
                style={{
                  width: "120px",
                  height: "120px",
                  flexShrink: 0,
                }}
              >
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
          {/*
          <div
            style={{
              fontSize: "11px",
              fontWeight: "bold",
              color: "#2F75B5",
              margin: "4px 4px 6px",
            }}
          >
            REGISTRY RECONNAISSANCE SUMMARY MATRIX
          </div>*/}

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
              const activeFields = card.fields
                .filter((f) => f.isActive !== false)
                .slice(0, 12);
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
                      fontSize: "11px",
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
                    <span style={{ fontSize: "10px" }}>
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
                            fontSize: "11px",
                            borderBottom: "1px dashed #eaeaea",
                            padding: "0",
                          }}
                        >
                          <span
                            style={{
                              fontSize: "11px",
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
                              fontSize: "10px",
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
                    fontSize: "11px",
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
                    onClick={() => !isLocked && setRecommendation("valuation")}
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
                fontSize: "12px",
                borderCollapse: "collapse",
              }}
            >
              <tbody>
                <tr>
                  <td
                    style={{
                      border: "1px solid #ccc",
                      padding: "4px",
                      fontSize: "10px",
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
                        fontSize: "11px",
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
                        fontSize: "11px",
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

interface ExpressVehicleInfo {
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
  branch?: string;
  vehicleCategory?: string;
  referenceNo?: string;
  hpa?: string;
  "hpa-other"?: string;
}

interface ExpressMetaInfo {
  vehicleType: string;
  rcStatus: string;
  reportRef: string;
  inspectedOn: string;
  location: string;
}

interface ExpressPhoto {
  id: string;
  url: string;
  caption: string;
  aiFlagged: boolean;
}

interface ExpressInspectionReportProps {
  vehicleType: string | null;
  cards: InspectionCard[];
  meta: ExpressMetaInfo;
  vehicleInfo: ExpressVehicleInfo;
  photos: ExpressPhoto[];
  qrCodeImage?: string;
  recommendation?: string;
  note?: string;
  logoUrl?: string;
  engineerName?: string;
  engineerTitle?: string;
  engineerSignatureUrl?: string;
  inspectionGenId?: number;
  referenceNo: string;
  onSave?: () => void;
  logoUuid?: string;
  regAbbreviation?: string;
  loginUserInfo?: {
    userName?: string;
    companyGenId?: string;
    regAbbreviation?: string;
  };
  registrationEmail?: string;
  surveyorSignUUID?: string;
  surveyorName?: string;
}

const textOrDash = (value?: string | number | null) => {
  const result = String(value ?? "").trim();
  return result || "—";
};

const getStatusLabel = (value?: string) => {
  const normalized = (value || "").trim().toLowerCase();

  if (
    normalized === "intact" ||
    normalized === "safe" ||
    normalized === "good"
  ) {
    return "SAFE";
  }

  if (normalized === "not available" || normalized === "n/a") {
    return "NOT AVAILABLE";
  }

  return value?.trim() || "—";
};
const getImageDataUrl = (base64Data: string, fileName?: string): string => {
  if (base64Data.startsWith("data:")) {
    return base64Data;
  }

  const extension = fileName?.split(".").pop()?.toLowerCase();

  const mimeTypes: Record<string, string> = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
    bmp: "image/bmp",
    svg: "image/svg+xml",
    avif: "image/avif",
  };

  const mimeType = mimeTypes[extension || ""] || "image/jpeg";

  return `data:${mimeType};base64,${base64Data}`;
};
const statusStyle = (value?: string): React.CSSProperties => {
  const normalized = (value || "").trim().toLowerCase();

  if (
    normalized === "intact" ||
    normalized === "safe" ||
    normalized === "good"
  ) {
    return { color: "#166534" };
  }

  if (normalized === "not available" || normalized === "n/a") {
    return { color: "#64748b" };
  }

  if (!value || value.trim() === "") {
    return { color: "#64748b" };
  }

  return {
    color: "#b91c1c",
    fontWeight: 700,
  };
};

function ExpressInspectionReport({
  vehicleType,
  cards,
  meta,
  vehicleInfo,
  photos,
  qrCodeImage,
  recommendation = "recommended",
  note,
  logoUrl,
  engineerName = "AUTOMOBILE ENGINEER",
  engineerTitle = "Automobile Engineer",
  engineerSignatureUrl,
  onSave,
  inspectionGenId,
  referenceNo,
  logoUuid: companyLogoUuid,
  regAbbreviation: companyLogoRegAbbreviation,
  loginUserInfo,
  registrationEmail,
  surveyorSignUUID,
  surveyorName,
}: ExpressInspectionReportProps) {
  const firstPhoto = photos.find((photo) => photo.url);
  const PHOTOS_PER_PAGE = 6;

  const photoPages = Array.from(
    { length: Math.ceil(photos.length / PHOTOS_PER_PAGE) },
    (_, pageIndex) =>
      photos.slice(
        pageIndex * PHOTOS_PER_PAGE,
        (pageIndex + 1) * PHOTOS_PER_PAGE,
      ),
  );

  // Flatten dynamic inspection cards while preserving API order.
  const inspectionFields = cards.flatMap((card) =>
    (card.fields || [])
      .filter((field) => field.isActive !== false)
      .map((field) => ({
        cardName: card.cardName,
        fieldName: field.fieldName,
        fieldValue: field.fieldValue,
      })),
  );

  // Split fields into two columns like the supplied PDF.

  // Split inspection fields into 3 vertical columns.
  // Express report: split inspection fields into exactly 2 columns.
  const columnSize = Math.ceil(inspectionFields.length / 2);

  const column1 = inspectionFields.slice(0, columnSize);
  const column2 = inspectionFields.slice(columnSize);

  const rowCount = Math.max(column1.length, column2.length);
  const [chassisImageUrl, setChassisImageUrl] = useState<string | null>(null);
  const [isUploadingChassis, setIsUploadingChassis] = useState(false);
  const [isLoadingChassis, setIsLoadingChassis] = useState(true);
  const getDynamicVehicleTypeHeading = (
    cardType?: string | null,
    fallbackType?: string | null,
    rawCategory?: string | null,
  ) => {
    // Prefer rawCategory (e.g. "Private Car" -> "PRIVATE", "Two Wheeler" -> "TWO WHEELER")
    // or normalize cardType (e.g. "TWO_WHEELER" -> "TWO WHEELER")
    const source = (cardType || fallbackType || rawCategory || "")
      .trim()
      .toUpperCase();

    if (!source) {
      return "CONDITION/OBSERVATION OF THE VEHICLE";
    }

    // Normalize "PRIVATE CAR" -> "PRIVATE", and replace underscores with spaces
    const formatted = source
      .replace(/^PRIVATE\s*CAR$/i, "PRIVATE")
      .replace(/_/g, " ");

    return `CONDITION/OBSERVATION OF THE (${formatted}) VEHICLE`;
  };

  useEffect(() => {
    let cancelled = false;

    const restoreChassisImage = async () => {
      const documentReference = vehicleInfo.referenceNo || referenceNo;

      if (!documentReference) {
        setIsLoadingChassis(false);
        return;
      }

      setIsLoadingChassis(true);

      try {
        console.log("Restoring chassis photograph:", documentReference);

        const response =
          await miscInspectionService.fetchPhotos(documentReference);

        if (cancelled) return;

        const savedPhotos = Array.isArray(response?.data) ? response.data : [];

        const savedChassis = [...savedPhotos]
          .reverse()
          .find((photo: any) =>
            photo.docName?.toLowerCase().startsWith("chassis_"),
          );

        if (!savedChassis?.base64Data) {
          console.log("No saved chassis photograph found.");
          setChassisImageUrl(null);
          return;
        }

        const extension = savedChassis.docName.split(".").pop()?.toLowerCase();

        const mimeType =
          extension === "png"
            ? "image/png"
            : extension === "webp"
              ? "image/webp"
              : "image/jpeg";

        const imageSrc = savedChassis.base64Data.startsWith("data:")
          ? savedChassis.base64Data
          : `data:${mimeType};base64,${savedChassis.base64Data}`;

        setChassisImageUrl(imageSrc);

        console.log("Chassis photograph restored successfully.");
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to restore chassis photograph:", error);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingChassis(false);
        }
      }
    };

    restoreChassisImage();

    return () => {
      cancelled = true;
    };
  }, [vehicleInfo.referenceNo, referenceNo]);

  const [uploadedLogo, setUploadedLogo] = useState<string>("");
  useEffect(() => {
    let cancelled = false;

    const fetchCompanyLogo = async () => {
      console.log("[EXPRESS LOGO] UUID:", companyLogoUuid);
      console.log("[EXPRESS LOGO] Abbreviation:", companyLogoRegAbbreviation);

      if (!companyLogoUuid || !companyLogoRegAbbreviation) {
        console.error("[EXPRESS LOGO] Missing UUID or abbreviation");
        setUploadedLogo("");
        return;
      }

      try {
        // Do not append .png if the filename already has an extension.
        const uuid = /\.[a-z0-9]+$/i.test(companyLogoUuid)
          ? companyLogoUuid
          : `${companyLogoUuid}.png`;

        const response = await accountService.getCompanyLogo({
          uuid,
          regAbbreviation: companyLogoRegAbbreviation,
          uploadType: "logo",
        });
        console.log("LOGO REQUEST:", {
          uuid: companyLogoUuid,
          abbreviation: companyLogoRegAbbreviation,
        });

        console.log("LOGO RESPONSE:", response);

        if (cancelled) return;

        console.log("[EXPRESS LOGO] API response:", {
          httpStatus: response?.httpStatus,
          message: response?.message,
          fileName: response?.fileName,
          uuid: response?.uuid,
          base64Length: response?.base64Data?.length || 0,
        });

        const imageData = response?.base64Data?.trim();

        if (imageData) {
          const logoSrc = imageData.startsWith("data:")
            ? imageData
            : `data:image/png;base64,${imageData}`;

          setUploadedLogo(logoSrc);
          console.log("[EXPRESS LOGO] Logo data received");
        } else {
          setUploadedLogo("");
          console.error("[EXPRESS LOGO] API returned no image data");
        }
      } catch (error) {
        if (!cancelled) {
          setUploadedLogo("");
          console.error("[EXPRESS LOGO] Fetch failed:", error);
        }
      }
    };

    fetchCompanyLogo();

    return () => {
      cancelled = true;
    };
  }, [companyLogoUuid, companyLogoRegAbbreviation]);

  const [uploadedSignature, setUploadedSignature] = useState("");
  const [isLoadingSignature, setIsLoadingSignature] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchSurveyorSignature = async () => {
      if (!surveyorSignUUID || !companyLogoRegAbbreviation) {
        console.warn("Surveyor signature details missing:", {
          hasSignatureUUID: !!surveyorSignUUID,
          hasRegAbbreviation: !!companyLogoRegAbbreviation,
        });

        setUploadedSignature("");
        setIsLoadingSignature(false);
        return;
      }

      setIsLoadingSignature(true);
      setUploadedSignature("");

      try {
        console.log("Fetching surveyor signature:", {
          uuid: surveyorSignUUID,
          regAbbreviation: companyLogoRegAbbreviation,
          uploadType: "sign",
        });

        const response = await miscReportService.getFileByRegAbbreviationAndUid(
          {
            uuid: surveyorSignUUID,
            regAbbreviation: companyLogoRegAbbreviation,
            uploadType: "sign",
          },
        );

        if (cancelled) return;

        if (response?.httpStatus === "OK" && response?.base64Data) {
          const signatureSrc = getImageDataUrl(
            response.base64Data,
            response.fileName || response.uuid || surveyorSignUUID,
          );

          setUploadedSignature(signatureSrc);

          console.log("SURVEYOR SIGNATURE LOADED SUCCESSFULLY");
        } else {
          console.error("Signature API returned no image:", response);
          setUploadedSignature("");
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Surveyor signature fetch failed:", error);
          setUploadedSignature("");
        }
      } finally {
        if (!cancelled) {
          setIsLoadingSignature(false);
        }
      }
    };

    fetchSurveyorSignature();

    return () => {
      cancelled = true;
    };
  }, [surveyorSignUUID, companyLogoRegAbbreviation]);

  const rows = Array.from({ length: rowCount }, (_, index) => ({
    first: column1[index],
    second: column2[index],
  }));
  const companyGenId = localStorage.getItem("companyGenId") || "";

  // Replace with the actual Express Automobile companyGenId
  const isExpressAutomobile = companyGenId === "express@gmail.com";

  const recommendationText = isExpressAutomobile
    ? recommendation.trim().toUpperCase() === "NO" ||
      recommendation.toLowerCase() === "not recommended" ||
      recommendation.toLowerCase() === "not recommended for insurance"
      ? "NO"
      : "YES"
    : recommendation.toLowerCase() === "valuation"
      ? "VALUATION"
      : recommendation.toLowerCase() === "not recommended" ||
          recommendation.toLowerCase() === "not recommended for insurance"
        ? "NO"
        : "YES";
  const reportReference = vehicleInfo.referenceNo || meta.reportRef || "";

  const inspectedOn = meta.inspectedOn || "";

  const reportRef = useRef<HTMLDivElement>(null);
  const [isSavingPdf, setIsSavingPdf] = useState(false);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const dragOriginRef = useRef<ImagePosition>({ x: 0, y: 0 });

  const handleChassisImageUpload = async (file: File) => {
    setIsUploadingChassis(true);

    toast.loading("Uploading chassis photograph...", {
      id: "chassis-upload",
    });

    try {
      const documentReference = vehicleInfo.referenceNo || referenceNo;

      if (!inspectionGenId || !documentReference) {
        throw new Error("Inspection ID or reference number is missing.");
      }

      // Give chassis photos a unique, identifiable filename.
      const chassisFile = new File(
        [file],
        `CHASSIS_${Date.now()}_${file.name}`,
        {
          type: file.type,
          lastModified: file.lastModified,
        },
      );

      // STEP 1: Upload the image.
      const uploadResponse = await miscInspectionService.uploadPhoto(
        chassisFile,
        documentReference,
      );

      console.log("Chassis upload response:", uploadResponse);

      if (!uploadResponse?.uuid || !uploadResponse?.fileName) {
        throw new Error(
          "Upload API did not return the image UUID and filename.",
        );
      }

      // STEP 2: Link image to the inspection.
      const submissionResponse =
        await miscInspectionService.finalDocumentSubmission(
          inspectionGenId,
          documentReference,
          vehicleInfo.reg,
          uploadResponse,
        );

      console.log("Chassis submission response:", submissionResponse);

      // STEP 3: Fetch the saved image from the backend.
      const response =
        await miscInspectionService.fetchPhotos(documentReference);

      const savedPhotos = Array.isArray(response?.data) ? response.data : [];

      const savedChassis = [...savedPhotos]
        .reverse()
        .find(
          (photo: any) =>
            photo.docName?.toLowerCase() === chassisFile.name.toLowerCase(),
        );

      if (savedChassis?.base64Data) {
        const extension = savedChassis.docName.split(".").pop()?.toLowerCase();

        const mimeType =
          extension === "png"
            ? "image/png"
            : extension === "webp"
              ? "image/webp"
              : "image/jpeg";

        const imageSrc = savedChassis.base64Data.startsWith("data:")
          ? savedChassis.base64Data
          : `data:${mimeType};base64,${savedChassis.base64Data}`;

        setChassisImageUrl(imageSrc);
      } else {
        // Keep the uploaded image visible if fetchPhotos
        // does not immediately return the newly uploaded file.
        const localImage = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();

          reader.onload = () => {
            if (typeof reader.result === "string") {
              resolve(reader.result);
            } else {
              reject(new Error("Unable to preview chassis image."));
            }
          };

          reader.onerror = () => {
            reject(new Error("Unable to read chassis image."));
          };

          reader.readAsDataURL(file);
        });

        setChassisImageUrl(localImage);

        console.warn(
          "Chassis image uploaded, but the saved image was not found in fetchPhotos.",
        );
      }

      toast.success("Chassis photograph saved successfully.", {
        id: "chassis-upload",
      });
    } catch (error) {
      console.error("Chassis image upload failed:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to upload chassis photograph.",
        { id: "chassis-upload" },
      );

      throw error;
    } finally {
      setIsUploadingChassis(false);
    }
  };

  const handleDownloadPhotoSheet = () => {
    if (!photos.length) {
      toast.error("No inspection photos available");
      return;
    }

    try {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      // A4 page dimensions
      const pageWidth = 210;
      const margin = 10;
      const columnGap = 6;
      const rowGap = 5;

      // Two equal-width columns
      const cellWidth = (pageWidth - margin * 2 - columnGap) / 2;

      // Exact 4:3 photo dimensions
      const cellHeight = cellWidth * (3 / 4);

      // Use the complete photo box without inner padding
      const imageWidth = cellWidth;
      const imageHeight = cellHeight;

      // Draw the first page header
      drawPhotoSheetHeader(pdf, 2);

      photos.forEach((photo, index) => {
        // Add a new page after every six photos
        if (index > 0 && index % 6 === 0) {
          pdf.addPage();

          drawPhotoSheetHeader(pdf, Math.floor(index / 6) + 2);
        }

        const position = index % 6;
        const column = position % 2;
        const row = Math.floor(position / 2);

        // Calculate photo position
        const x = margin + column * (cellWidth + columnGap);

        const y = 43 + row * (cellHeight + rowGap);

        // Detect original image format
        const imageFormat = photo.url.startsWith("data:image/png")
          ? "PNG"
          : "JPEG";

        // Read original image dimensions
        const properties = pdf.getImageProperties(photo.url);

        // Preserve original aspect ratio (1440 x 1080 = 4:3)
        const scale = Math.min(
          imageWidth / properties.width,
          imageHeight / properties.height,
        );

        const renderedWidth = properties.width * scale;

        const renderedHeight = properties.height * scale;

        // Center image inside the 4:3 box
        const imageX = x + (imageWidth - renderedWidth) / 2;

        const imageY = y + (imageHeight - renderedHeight) / 2;

        // Draw the image first, edge-to-edge
        pdf.addImage(
          photo.url,
          imageFormat,
          imageX,
          imageY,
          renderedWidth,
          renderedHeight,
          undefined,
          "NONE",
        );

        // Draw border directly around the image box
        pdf.setDrawColor(180, 180, 180);
        pdf.setLineWidth(0.3);
        pdf.rect(x, y, cellWidth, cellHeight);
      });

      // Download PDF
      pdf.save(`Express_Photo_Sheet_${vehicleInfo.reg || inspectionGenId}.pdf`);

      toast.success("Photo sheet PDF downloaded successfully");
    } catch (error) {
      console.error("Photo sheet PDF generation failed:", error);

      toast.error("Unable to generate photo sheet PDF");
    }
  };

  function drawPhotoSheetHeader(pdf: jsPDF, pageNumber: number) {
    pdf.setTextColor(18, 49, 107);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(16);

    pdf.text("VEHICLE INSPECTION - PHOTO SHEET", 105, 15, { align: "center" });

    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(10);

    pdf.setFont("helvetica", "bold");
    pdf.text("Vehicle:", 65, 23);

    pdf.setFont("helvetica", "normal");
    pdf.text(vehicleInfo.reg || "N/A", 81, 23);

    pdf.setFont("helvetica", "bold");
    pdf.text("Report ID:", 65, 29);

    pdf.setFont("helvetica", "normal");
    pdf.text(reportReference || "N/A", 85, 29);

    pdf.setFont("helvetica", "bold");
    pdf.text(`Page ${pageNumber}`, 105, 35, {
      align: "center",
    });

    pdf.setDrawColor(30, 41, 59);
    pdf.setLineWidth(0.5);
    pdf.line(10, 39, 200, 39);
  }

  const handleSaveExpressReport = async () => {
    if (isSavingPdf) return;

    if (!reportRef.current) {
      toast.error("Report element not found");
      return;
    }

    if (!inspectionGenId) {
      toast.error("Inspection ID not found");
      return;
    }

    const documentReference = vehicleInfo.referenceNo || referenceNo;

    if (!documentReference) {
      toast.error("Document reference number not found");
      return;
    }

    setIsSavingPdf(true);

    try {
      if (onSave) {
        await onSave();
      }

      const reportElement = reportRef.current;

      if (!reportElement) {
        throw new Error("Report element not found");
      }

      await new Promise((resolve) => setTimeout(resolve, 300));

      const canvas = await html2canvas(reportElement, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: "#ffffff",
        scrollX: 0,
        scrollY: 0,
        width: reportElement.scrollWidth,
        height: reportElement.scrollHeight,
        windowWidth: reportElement.scrollWidth,
        windowHeight: reportElement.scrollHeight,
        ignoreElements: (element) =>
          element.hasAttribute("data-html2canvas-ignore"),

        onclone: (clonedDocument) => {
          const elements = clonedDocument.querySelectorAll<HTMLElement>(
            "#express-inspection-report, #express-inspection-report *",
          );

          elements.forEach((element) => {
            const styles =
              clonedDocument.defaultView?.getComputedStyle(element);

            if (!styles) return;

            const properties = [
              "color",
              "backgroundColor",
              "borderTopColor",
              "borderRightColor",
              "borderBottomColor",
              "borderLeftColor",
            ] as const;

            properties.forEach((property) => {
              const value = styles[property];

              if (value && value.includes("oklch")) {
                const cssProperty = property.replace(
                  /[A-Z]/g,
                  (letter) => `-${letter.toLowerCase()}`,
                );

                element.style.setProperty(
                  cssProperty,
                  property === "color" ? "#111827" : "#ffffff",
                  "important",
                );
              }
            });
          });
          const reportIdValue = clonedDocument.querySelector<HTMLElement>(
            ".express-report-id span",
          );
          if (reportIdValue) {
            reportIdValue.style.transform = "translateY(-1.5px)";
          }
          const companyCenter = clonedDocument.querySelector<HTMLElement>(
            ".express-company-center",
          );
          if (companyCenter) {
            companyCenter.style.paddingLeft = "68px";
          }
        },
      });

      if (canvas.width === 0 || canvas.height === 0) {
        throw new Error("The report could not be rendered");
      }

      // Trim only the outer white space around the rendered report.
      // This centers the visible report, not the original canvas.
      const sourceContext = canvas.getContext("2d");

      if (!sourceContext) {
        throw new Error("Unable to read the rendered report");
      }

      const pixels = sourceContext.getImageData(
        0,
        0,
        canvas.width,
        canvas.height,
      ).data;

      let minX = canvas.width;
      let minY = canvas.height;
      let maxX = -1;
      let maxY = -1;

      // Ignore near-white pixels when finding the visible report bounds.
      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
          const index = (y * canvas.width + x) * 4;

          const red = pixels[index];
          const green = pixels[index + 1];
          const blue = pixels[index + 2];

          const isVisible = red < 245 || green < 245 || blue < 245;

          if (isVisible) {
            minX = Math.min(minX, x);
            minY = Math.min(minY, y);
            maxX = Math.max(maxX, x);
            maxY = Math.max(maxY, y);
          }
        }
      }

      if (maxX < minX || maxY < minY) {
        throw new Error("No visible report content was found");
      }

      // Add a small safety border around the visible content.
      const padding = 8;

      minX = Math.max(0, minX - padding);
      minY = Math.max(0, minY - padding);
      maxX = Math.min(canvas.width - 1, maxX + padding);
      maxY = Math.min(canvas.height - 1, maxY + padding);

      const croppedCanvas = document.createElement("canvas");

      croppedCanvas.width = maxX - minX + 1;
      croppedCanvas.height = maxY - minY + 1;

      const croppedContext = croppedCanvas.getContext("2d");

      if (!croppedContext) {
        throw new Error("Unable to crop the report");
      }

      croppedContext.fillStyle = "#ffffff";
      croppedContext.fillRect(0, 0, croppedCanvas.width, croppedCanvas.height);

      croppedContext.drawImage(
        canvas,
        minX,
        minY,
        croppedCanvas.width,
        croppedCanvas.height,
        0,
        0,
        croppedCanvas.width,
        croppedCanvas.height,
      );

      // Create a standard A4 portrait PDF.
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      // Equal minimum margins on all four sides.
      const marginX = 8;
      const marginY = 8;

      const availableWidth = pageWidth - 2 * marginX;
      const availableHeight = pageHeight - 2 * marginY;

      // Fit the cropped visible report into one A4 page.
      const scale = Math.min(
        availableWidth / croppedCanvas.width,
        availableHeight / croppedCanvas.height,
      );

      const imageWidth = croppedCanvas.width * scale;
      const imageHeight = croppedCanvas.height * scale;

      // Center the visible report precisely.
      // Center horizontally and maintain a controlled top margin.
      const x = (pageWidth - imageWidth) / 2;
      const y = 8; // 8mm top margin

      const imageData = croppedCanvas.toDataURL("image/jpeg", 0.95);

      pdf.addImage(
        imageData,
        "JPEG",
        x,
        y,
        imageWidth,
        imageHeight,
        undefined,
        "FAST",
      );

      const pdfBlob = pdf.output("blob");

      if (pdfBlob.size === 0) {
        throw new Error("Generated PDF is empty");
      }

      const pdfFile = new File(
        [pdfBlob],
        `Express_Inspection_${vehicleInfo.reg || inspectionGenId}.pdf`,
        { type: "application/pdf" },
      );

      // Upload the generated PDF.
      const uploadResponse = await miscInspectionService.uploadDocument(
        pdfFile,
        documentReference,
      );

      console.log("Express report upload response:", uploadResponse);

      // Submit the inspection report.
      await miscInspectionService.finalInspectionReportSubmission(
        inspectionGenId,
        referenceNo || documentReference,
        vehicleInfo.reg,
        uploadResponse,
      );

      // Download the same PDF that was uploaded.
      const downloadUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = pdfFile.name;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);

      toast.success(
        "Express inspection report generated and submitted successfully",
      );
    } catch (error: any) {
      console.error("Error generating Express inspection report:", error);

      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to generate or submit the inspection report",
      );
    } finally {
      setIsSavingPdf(false);
    }
  };

  return (
    <div className="express-report-shell">
      <div className="express-report-toolbar no-print">
        <div>
          <strong>Express Automobile Report</strong>
          <span>Preview based on current inspection data</span>
        </div>

        <div className="express-toolbar-actions">
          <div className="express-download-dropdown">
            <button
              type="button"
              className="express-primary-button express-download-trigger"
              onClick={() => setShowDownloadMenu((prev) => !prev)}
              disabled={isSavingPdf}
            >
              {isSavingPdf ? "Generating PDF..." : "Save & Download"}
              <span className="express-dropdown-arrow">
                {showDownloadMenu ? "▲" : "▼"}
              </span>
            </button>

            {showDownloadMenu && (
              <div className="express-download-menu">
                <button
                  type="button"
                  onClick={() => {
                    setShowDownloadMenu(false);
                    handleSaveExpressReport();
                  }}
                  disabled={isSavingPdf}
                >
                  <span>📄</span>
                  <span>
                    <strong>Inspection Report PDF</strong>
                    <small>Save inspection and download report</small>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowDownloadMenu(false);
                    handleDownloadPhotoSheet();
                  }}
                  disabled={photos.length === 0}
                >
                  <span>🖼️</span>
                  <span>
                    <strong>Photo Sheet PDF</strong>
                    <small>Download all inspection photos</small>
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        className="express-report-page"
        id="express-inspection-report"
        ref={reportRef}
      >
        {/* COMPANY HEADER */}
        <header className="express-company-header">
          <div className="express-logo-area">
            {uploadedLogo ? (
              <img
                className="express-logo"
                src={uploadedLogo}
                alt="Company Logo"
              />
            ) : (
              <div className="express-logo-placeholder">
                <span>Company logo unavailable</span>
              </div>
            )}
          </div>

          <div className="express-company-center">
            <h1>EXPRESS AUTOMOBILE DIVISION</h1>
            <p>121/5, B.T. ROAD, KOLKATA - 700056</p>
            <p>PHONE: 7003532707 / 7003440914</p>
          </div>

          <div className="express-header-right">
            <div className="express-engineer">
              <strong>{engineerName}</strong>
              <span>({engineerTitle})</span>
            </div>

            {qrCodeImage && (
              <div className="express-qr express-header-qr">
                <img src={qrCodeImage} alt="Inspection report QR code" />
                <span>Scan for inspection details</span>
              </div>
            )}
          </div>
        </header>

        <div className="express-vehicle-heading">
          VEHICLE INSPECTION: - {textOrDash(vehicleInfo.reg)}
        </div>

        {/* REPORT ID */}
        <div className="express-report-id">
          <strong>REPORT ID OR LEAD ID :-</strong>
          <span>{textOrDash(reportReference)}</span>
        </div>

        {/* PHOTO AND INSPECTION SUMMARY */}
        <section className="express-overview">
          <div className="express-main-photo">
            {firstPhoto ? (
              <img
                src={firstPhoto.url}
                alt={firstPhoto.caption || "Vehicle inspection"}
              />
            ) : (
              <div className="express-photo-placeholder">
                Vehicle photo not available
              </div>
            )}

            {/* {firstPhoto?.caption && (
              <div className="express-photo-caption">{firstPhoto.caption}</div>
            )} */}
          </div>

          <div className="express-summary">
            <div className="express-summary-row express-summary-request">
              <strong>REPORT REQUESTED BY:-</strong>
              <span>{textOrDash(vehicleInfo.insurer)}</span>
            </div>

            <div className="express-summary-row">
              <strong>ODOMETER READING:-</strong>
              <span>{textOrDash(vehicleInfo.odo)} K.M</span>
            </div>

            <div className="express-summary-row">
              <strong>Date &amp; Time Inspection of Vehicles:-</strong>
              <span>{textOrDash(inspectedOn)}</span>
            </div>

            <div className="express-summary-row express-summary-location">
              <strong>Place of Inspection:-</strong>
              <span>
                {textOrDash(
                  vehicleInfo.office || vehicleInfo.branch || meta.location,
                )}
              </span>
            </div>
          </div>
        </section>

        {/* VEHICLE DETAILS */}
        <section className="express-details-section">
          <h2>VEHICLE DETAILS</h2>

          <table className="express-details-table">
            <tbody>
              <tr>
                <th>OWNER NAME</th>
                <td colSpan={3}>{textOrDash(vehicleInfo.owner)}</td>
              </tr>

              <tr>
                <th>Reg.No</th>
                <td>{textOrDash(vehicleInfo.reg)}</td>
                <th>Reg. Date</th>
                <td>{textOrDash(vehicleInfo.dor)}</td>
              </tr>

              <tr>
                <th>Color</th>
                <td>{textOrDash(vehicleInfo.color)}</td>
                <th>RC Verified</th>
                <td>{textOrDash(meta.rcStatus)}</td>
              </tr>

              <tr>
                <th>Vehicle Make</th>
                <td>{textOrDash(vehicleInfo.make)}</td>
                <th>Mfg. Date</th>
                <td>{textOrDash(vehicleInfo.mfg)}</td>
              </tr>

              <tr>
                <th>Chassis No.</th>
                <td>{textOrDash(vehicleInfo.chassis)}</td>
                <th>Vehicle Model</th>
                <td>{textOrDash(vehicleInfo.make)}</td>
              </tr>

              <tr>
                <th>Engine No.</th>
                <td>{textOrDash(vehicleInfo.engine)}</td>
                <th>Fuel</th>
                <td>{textOrDash(vehicleInfo.fuel)}</td>
              </tr>

              <tr>
                <th className="express-note-label">Note:-</th>
                <td className="express-note-value">
                  {textOrDash(note || "RECOMMENDED")}
                </td>
                <th className="express-recommendation-label" colSpan={1}>
                  RECOMMENDED FOR INSURANCE
                </th>
                <td className="express-recommendation-value">
                  {recommendationText}
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* CONDITION / OBSERVATION */}
        <section className="express-condition-section">
          <h2>
            {getDynamicVehicleTypeHeading(
              vehicleType,
              vehicleInfo.vehicleCategory,
              meta.vehicleType,
            )}
          </h2>

          {inspectionFields.length > 0 ? (
            <table className="express-condition-table">
              <tbody>
                {rows.map((row, index) => (
                  <tr key={index}>
                    <td>
                      {row.first && (
                        <div className="express-condition-cell">
                          <span>{row.first.fieldName}:</span>
                          <strong style={statusStyle(row.first.fieldValue)}>
                            {getStatusLabel(row.first.fieldValue)}
                          </strong>
                        </div>
                      )}
                    </td>

                    <td>
                      {row.second && (
                        <div className="express-condition-cell">
                          <span>{row.second.fieldName}:</span>
                          <strong style={statusStyle(row.second.fieldValue)}>
                            {getStatusLabel(row.second.fieldValue)}
                          </strong>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="express-empty-state">
              No inspection observations are available.
            </p>
          )}
        </section>

        {/* DECLARATION AND SIGNATURE */}
        <div className="express-declaration-signature">
          <section className="express-declaration">
            <strong>Declaration:- </strong>I hereby confirm and declare that the
            above-mentioned identification details of the vehicle as well as the
            damages noted by the inspecting official are correct. Nothing has
            been hidden or undisclosed.
          </section>

          {/* CHASSIS PHOTO LEFT + SIGNATURE RIGHT */}
          <div className="express-chassis-signature-row">
            <div
              className="express-chassis-section"
              style={{ position: "relative" }}
            >
              <ChassisEtching
                value={vehicleInfo.chassis || ""}
                alt="Uploaded vehicle chassis photograph"
                className="express-chassis-upload-widget"
                imageUrl={chassisImageUrl}
                onImageSelected={handleChassisImageUpload}
                onImageRemoved={() => setChassisImageUrl(null)}
              />

              {(isUploadingChassis || isLoadingChassis) && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    zIndex: 1000,
                    background: "rgba(255,255,255,0.92)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: 12,
                    border: "1px solid #bfdbfe",
                    borderRadius: 6,
                    cursor: "wait",
                  }}
                >
                  <Loader2 size={38} className="animate-spin" />
                  <strong>
                    {isUploadingChassis
                      ? "Uploading Chassis Photograph..."
                      : "Loading Saved Chassis Photograph..."}
                  </strong>
                </div>
              )}
            </div>

            <div className="express-signature-inline">
              <div className="express-signature">
                {isLoadingSignature ? (
                  <div className="express-signature-loading">
                    <Loader2 size={20} className="animate-spin" />
                    <span>Loading signature...</span>
                  </div>
                ) : uploadedSignature ? (
                  <img
                    src={uploadedSignature}
                    alt="Surveyor signature"
                    className="express-signature-image"
                  />
                ) : (
                  <span className="express-signature-unavailable">
                    Signature unavailable
                  </span>
                )}

                <strong>{engineerName}</strong>
                <span>{engineerTitle}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* PHOTO SHEET PAGES - UI PREVIEW */}
      {photoPages.map((pagePhotos, pageIndex) => (
        <div
          key={`photo-page-${pageIndex}`}
          className="express-photo-sheet-page"
        >
          <div className="express-photo-sheet-header">
            <h2>VEHICLE INSPECTION - PHOTO SHEET</h2>
            <div>
              <strong>Vehicle:</strong> {vehicleInfo.reg || "N/A"}
              {" | "}
              <strong>Report ID:</strong> {reportReference || "N/A"}
            </div>
            <div className="express-photo-page-number">
              Page {pageIndex + 2}
            </div>
          </div>

          <div className="express-photo-sheet-grid">
            {pagePhotos.map((photo, photoIndex) => (
              <figure key={photo.id} className="express-photo-sheet-item">
                <img
                  src={photo.url}
                  alt={photo.caption || "Inspection photograph"}
                />
              </figure>
            ))}
          </div>
        </div>
      ))}
      <style>{`
        .express-report-shell {
          height: 100%;
          overflow: auto;
          padding: 20px;
          background: #e9edf2;
          color: #111827;
          font-family: Arial, Helvetica, sans-serif;
        }

        .express-report-toolbar {
          max-width: 900px;
          margin: 0 auto 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }

        .express-report-toolbar > div:first-child {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .express-report-toolbar span {
          color: #64748b;
          font-size: 12px;
        }

       .express-toolbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.express-download-dropdown {
  position: relative;
}

.express-toolbar-actions .express-download-trigger {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-width: 190px;
  padding: 12px 16px;
  border: 1px solid #1d4ed8;
  border-radius: 7px;
  background: #1d4ed8;
  color: white;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}

.express-dropdown-arrow {
  font-size: 10px;
}

.express-download-menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  width: 280px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  box-shadow: 0 8px 25px rgba(15, 23, 42, 0.16);
  z-index: 9999;
  overflow: hidden;
}

.express-download-menu button {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 13px 14px;
  border: none;
  background: white;
  color: #1e293b;
  text-align: left;
  cursor: pointer;
}

.express-download-menu button:hover {
  background: #f1f5f9;
}

.express-download-menu button + button {
  border-top: 1px solid #e2e8f0;
}

.express-download-menu strong {
  display: block;
  font-size: 13px;
}

.express-download-menu small {
  display: block;
  margin-top: 3px;
  color: #64748b;
  font-size: 11px;
}

.express-download-menu button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
  .express-signature-loading {
  min-height: 65px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 6px;
  color: #2563eb;
  font-size: 11px;
}

.express-signature-image {
  max-width: 150px;
  max-height: 65px;
  object-fit: contain;
}

.express-signature-unavailable {
  font-size: 10px;
  color: #64748b;
}

        .express-toolbar-actions .express-primary-button {
          background: #1d4ed8;
          color: white;
          border-color: #1d4ed8;
        }

        .express-report-page {
          width: 100%;
          max-width: 900px;
          margin: 0 auto;
          padding: 14px;
          background: white;
          box-sizing: border-box;
          font-size: 11px;
        }

        .express-company-header {
          min-height: 88px;
          display: grid;
          grid-template-columns: 150px minmax(0, 1fr) 245px;
          align-items: center;
          gap: 10px;
          border: 1px solid #111;
          padding: 8px;
          text-align: center;
        }

        .express-logo-area {
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 0;
        }

        .express-logo {
          display: block;
          max-width: 145px;
          max-height: 65px;
          object-fit: contain;
        }

        .express-logo-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          color: #8b4513;
          line-height: 1.1;
        }

        .express-logo-placeholder strong {
          font-size: 21px;
          letter-spacing: -1px;
        }

        .express-logo-placeholder span {
          color: #111;
          font-size: 9px;
          font-weight: 700;
        }

.express-company-center {
  min-width: 0;
  text-align: center;
  white-space: nowrap;
  padding-left: 96px;
}

.express-company-center h1 {
  margin: 0 0 5px;
  color: #12316b;
  font-size: 17px;
  line-height: 1.2;
  font-weight: 800;
  white-space: nowrap;
}

        .express-company-center p {
          margin: 3px 0;
          font-size: 11px;
          font-weight: 700;
        }

        .express-engineer {
          display: flex;
          flex-direction: column;
          gap: 5px;
          text-align: center;
          font-size: 11px;
        }
        .express-header-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  min-width: 0;
}

.express-header-right .express-engineer {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  font-size: 10px;
}

.express-header-qr {
  flex-shrink: 0;
  gap: 2px;
}

.express-header-qr img {
  width: 55px;
  height: 55px;
  object-fit: contain;
}

.express-header-qr span {
  font-size: 7px;
  text-align: center;
  white-space: nowrap;
}

        .express-vehicle-heading {
          width: fit-content;
          max-width: 100%;
          margin: 0 auto 6px;
          padding: 3px 7px;
          background: #fff500;
          font-size: 15px;
          font-weight: 800;
          text-align: center;
          overflow-wrap: anywhere;
        }

        .express-report-id {
          border: 1px solid #111;
          padding: 5px 8px;
          font-size: 11px;
          font-weight: 700;
          line-height: 1.2;
          display: flex;
          align-items: baseline;
          gap: 5px;
          overflow-wrap: anywhere;
        }

        .express-report-id strong,
        .express-report-id span {
          display: inline-block;
          line-height: 1.2;
          vertical-align: middle;
        }

 .express-overview {
  display: grid;
  grid-template-columns: 44% 56%;
  border: 1px solid #111;
  border-top: 0;
  align-items: stretch;
  min-height: 0;
}

.express-main-photo {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  height: auto !important;
  min-height: 0 !important;
  align-self: start;
  padding: 0 !important;
  margin: 0 !important;
  box-sizing: border-box;
  border-right: 1px solid #111;
  overflow: hidden;
}

.express-main-photo > img {
  display: block;
  width: 100% !important;
  height: 100% !important;
  object-fit: contain !important;
  object-position: center;
  margin: 0 !important;
  padding: 0 !important;
}

       

        .express-photo-placeholder {
          color: #64748b;
          text-align: center;
          padding: 30px 8px;
        }

        .express-photo-caption {
          position: absolute;
          bottom: 6px;
          left: 6px;
          right: 6px;
          background: rgba(255,255,255,.85);
          padding: 3px;
          font-size: 9px;
          overflow-wrap: anywhere;
        }

        .express-summary {
  display: grid;
  grid-template-rows: repeat(4, minmax(0, auto));
  align-content: stretch;
  min-width: 0;
}

.express-summary-row {
  padding: 6px 10px;
  border-bottom: 1px solid #111;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  gap: 6px;
  min-width: 0;
  overflow: hidden;
  line-height: 1.2;
  white-space: nowrap;
}

.express-summary-row strong {
  flex: 0 0 auto;
  font-size: 10px;
  line-height: 1.2;
  white-space: nowrap;
}

.express-summary-row span {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 10px;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.express-summary-row:last-child {
  border-bottom: 0;
}

          .express-upload-logo {
  display: inline-flex;
  align-items: center;
  padding: 10px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  font-weight: 600;
}

.express-logo {
  width: 145px;
  max-height: 65px;
  object-fit: contain;
}
  
.express-signature-dropzone {
  width: 180px;
  min-height: 65px;
  padding: 8px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed #94a3b8;
  border-radius: 5px;
  cursor: pointer;
  text-align: center;
  color: #64748b;
  font-size: 11px;
}

.express-signature-dropzone strong {
  color: #1d4ed8;
  font-size: 12px;
}

.express-signature.drag-over .express-signature-dropzone {
  border: 2px dashed #2563eb;
  background: #eff6ff;
}

.express-signature-image {
  display: block;
  max-width: 160px;
  max-height: 55px;
  object-fit: contain;
}

/* Chassis photo and surveyor signature side by side */
.express-chassis-signature-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 210px;
  align-items: center;
  gap: 12px;
  width: 100%;
  margin: 5px 0;
  break-inside: avoid;
  page-break-inside: avoid;
}

/* Chassis photo on the left */
.express-chassis-section {
  width: 100%;
  min-width: 0;
  margin: 0;
  overflow: hidden;
  break-inside: avoid;
  page-break-inside: avoid;
}

/* Signature on the right */
.express-signature-inline {
  width: 210px;
  align-self: center;
  justify-self: end;
}

.express-signature-inline .express-signature {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 3px;
  width: 100%;
  font-size: 9px;
}

/* Increase signature/stamp size for clear readability */
.express-signature-inline .express-signature-image {
  display: block;
  width: auto;
  max-width: 170px;
  max-height: 58px;
  object-fit: contain;
  margin: 0 auto 3px;
}

/* Keep surveyor name and designation */
.express-signature-inline .express-signature strong {
  font-size: 9px;
  font-weight: 700;
}

.express-signature-inline .express-signature > span {
  font-size: 8px;
}



.express-chassis-upload-widget {
  display: block;
  width: 100%;
  height: auto !important;
  max-height: none !important;
  overflow: visible !important;
  position: relative;
}

.express-chassis-upload-widget .chassis-upload-controls {
  position: relative;
  z-index: 10;
  pointer-events: auto;
}

@media print {
  .chassis-upload-controls {
    display: none !important;
  }
}
@media print {
  .express-signature-dropzone {
    border: none !important;
    background: transparent !important;
  }
}


        .express-summary-row strong {
          text-decoration: underline;
        }

        .express-details-section h2,
        .express-condition-section h2 {
          margin: 0;
          padding: 5px;
          border: 1px solid #111;
          border-top: 0;
          text-align: center;
          color: #12316b;
          font-size: 15px;
          line-height: 1.2;
          font-weight: 800;
        }

        .express-details-table,
        .express-condition-table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
        }

        .express-details-table th,
        .express-details-table td,
        .express-condition-table td {
          border: 1px solid #111;
          padding: 3px 5px;
          line-height: 1.15;
          vertical-align: middle;
          text-align: left;
          vertical-align: middle;
          overflow-wrap: anywhere;
        }

        .express-details-table th {
          width: 17%;
          font-weight: 700;
        }

        .express-details-table td {
          font-weight: 600;
        }

        .express-details-table tr:first-child td {
          text-transform: uppercase;
        }

        .express-details-table .express-note-label,
        .express-details-table .express-note-value {
          color: #7e22ce;
        }

        .express-details-table .express-recommendation-label,
        .express-details-table .express-recommendation-value {
          color: #b91c1c;
          font-weight: 800;
        }

        .express-condition-section {
          margin-top: 0;
        }

        .express-condition-section h2 {
          border-top: 0;
          margin-bottom: 18px;
        }

        
.express-condition-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
}

.express-condition-table td {
  width: 50%;
  padding: 0;
  vertical-align: middle;
}

.express-condition-cell {
  min-height: 0;
  padding: 2px 4px;
  box-sizing: border-box;
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 2px;
  font-size: 11px;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.express-condition-cell span,
.express-condition-cell strong {
  font-size: 11px;
  line-height: 1.3;
}

.express-condition-cell span {
  font-weight: 600;
}

.express-condition-cell strong {
  font-weight: 700;
}

        .express-empty-state {
          border: 1px solid #111;
          padding: 14px;
          text-align: center;
        }

        .express-declaration {
          margin-top: 7px;
          font-size: 10px;
          line-height: 1.4;
          overflow-wrap: anywhere;
        }
/* Declaration, chassis plate and signature layout */
.express-declaration-signature {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  width: 100%;
  gap: 5px;
  margin-top: 6px;
}

/* Declaration must occupy the full width */
.express-declaration-signature .express-declaration {
  display: block;
  width: 100%;
  flex: none;
  min-width: 0;
  margin: 0;
  font-size: 10px;
  line-height: 1.3;
  overflow-wrap: normal;
  word-break: normal;
}

/* Chassis number plate below declaration */
.express-chassis-section {
  display: block;
  width: 100%;
  flex: none;
  margin: 3px 0;
  overflow: hidden;
  break-inside: avoid;
  page-break-inside: avoid;
}

.express-chassis-plate {
  display: block;
  width: 100%;
  height: auto;
  max-height: 22mm;
  object-fit: fill;
}



/* Separate A4-style photo sheet pages in UI */
.express-photo-sheet-page {
  width: 100%;
  max-width: 900px;
  min-height: 1120px;
  margin: 20px auto;
  padding: 30px;
  box-sizing: border-box;
  background: #fff;
  color: #111827;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.10);
  display: flex;
  flex-direction: column;
}

.express-photo-sheet-header {
  position: relative;
  text-align: center;
  padding-bottom: 14px;
  margin-bottom: 20px;
  border-bottom: 2px solid #1e293b;
  font-size: 11px;
}

.express-photo-sheet-header h2 {
  margin: 0 0 8px;
  font-size: 17px;
  font-weight: 800;
  color: #12316b;
}

.express-photo-page-number {
  margin-top: 6px;
  font-weight: 700;
}

.express-photo-sheet-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-rows: repeat(3, auto);
  gap: 14px;
  flex: 1;
  align-content: start;
}

.express-photo-sheet-item {
  width: 100%;
  aspect-ratio: 4 / 3;
  min-width: 0;
  min-height: 0;
  margin: 0;
  padding: 0;
  border: 1px solid #cbd5e1;
  overflow: hidden;
  box-sizing: border-box;
}

.express-photo-sheet-item img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
}

.express-photo-sheet-item figcaption {
  display: none;
}
.express-photo-sheet-item figcaption {
  margin-top: 6px;
  font-size: 10px;
  text-align: center;
  overflow-wrap: anywhere;
}

@media (max-width: 650px) {
  .express-photo-sheet-page {
    min-height: auto;
    padding: 14px;
  }
}

        .express-additional-photos {
          margin-top: 14px;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          break-inside: auto;
        }

        .express-additional-photos figure {
          margin: 0;
          border: 1px solid #cbd5e1;
          padding: 4px;
          break-inside: avoid;
        }

        .express-additional-photos img {
          display: block;
          width: 100%;
          max-height: 220px;
          object-fit: contain;
        }

        .express-additional-photos figcaption {
          margin-top: 4px;
          font-size: 9px;
          overflow-wrap: anywhere;
        }

        .express-report-footer {
          margin-top: 18px;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 16px;
          break-inside: avoid;
        }

        .express-signature {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 3px;
          min-width: 150px;
          text-align: center;
          font-size: 10px;
        }

        .express-signature img {
          max-width: 150px;
          max-height: 65px;
          object-fit: contain;
        }

        .express-signature-placeholder {
          height: 45px;
          width: 150px;
          display: grid;
          place-items: center;
          color: #94a3b8;
          border-bottom: 1px solid #94a3b8;
        }

        .express-qr {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          font-size: 9px;
        }

        .express-qr img {
          width: 72px;
          height: 72px;
          object-fit: contain;
        }

        @media (max-width: 650px) {
          .express-report-shell {
            padding: 8px;
          }

          .express-report-page {
            padding: 10px;
          }

          .express-company-header {
            grid-template-columns: 1fr;
          }

          .express-company-center h1 {
            font-size: 16px;
          }

          .express-overview {
  min-height: 0 !important;
  grid-template-columns: 44% 56%;
  align-items: stretch;
}

.express-main-photo {
  width: 100%;
  aspect-ratio: 4 / 3;
  height: auto !important;
  min-height: 0 !important;
  align-self: start;
  padding: 0 !important;
  margin: 0 !important;
}

.express-main-photo > img {
  display: block;
  width: 100% !important;
  height: 100% !important;
  object-fit: contain !important;
  object-position: center;
}

.express-summary {
  grid-template-rows: repeat(4, minmax(0, 1fr));
}

.express-summary-row {
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  justify-content: flex-start !important;
  padding: 5px 7px !important;
  gap: 6px !important;
  line-height: 1.2 !important;
  white-space: nowrap !important;
}

.express-summary-row strong {
  flex: 0 0 auto !important;
  font-size: 9px !important;
  white-space: nowrap !important;
}

.express-summary-row span {
  flex: 1 1 auto !important;
  min-width: 0 !important;
  font-size: 9px !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
}
          .express-details-table th {
            width: auto;
          }

          .express-details-table th,
          .express-details-table td {
            padding: 4px 3px;
            font-size: 9px;
          }
        }

        @page {
  size: A4 portrait;
  margin: 4mm 5mm;
}

        @media print {
          body * {
            visibility: hidden !important;
          }

          #express-inspection-report,
          #express-inspection-report * {
            visibility: visible !important;
          }

          .no-print {
            display: none !important;
          }

          .express-report-shell {
            position: static !important;
            height: auto !important;
            overflow: visible !important;
            padding: 0 !important;
            background: white !important;
          }
            
.express-logo-area {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  min-height: 0 !important;
}

.express-logo-dropzone {
  width: 100%;
  min-height: 90px;
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  border: 1px dashed #94a3b8;
  border-radius: 6px;
  cursor: pointer;
  text-align: center;
}

.express-logo-area.drag-over .express-logo-dropzone {
  border: 2px dashed #2563eb;
  background: #eff6ff;
}

.express-logo-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  color: #64748b;
  font-size: 11px;
}

.express-logo-placeholder strong {
  color: #1d4ed8;
  font-size: 14px;
}

.express-logo {
  display: block;
  max-width: 100%;
  max-height: 65px;
  object-fit: contain;
}

@media print {
  .express-logo-dropzone {
    border: none !important;
    background: transparent !important;
  }
}


          #express-inspection-report {
  position: absolute;
  left: 0;
  top: 0;
  width: 100% !important;
  max-width: none !important;
  margin: 0 !important;
  padding: 0 !important;
  box-shadow: none !important;
  box-sizing: border-box !important;
  font-size: 9px !important;
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}

          .express-company-header {
            grid-template-columns: 120px minmax(0, 1fr) 125px;
            min-height: 70px;
            gap: 5px;
            padding: 5px;
          }

          .express-logo {
            max-width: 115px;
            max-height: 52px;
          }

          .express-company-center h1 {
            font-size: 14px;
          }

          .express-company-center p,
          .express-engineer {
            font-size: 9px;
          }

          .express-vehicle-heading {
            font-size: 12px;
            margin-bottom: 4px;
          }

          .express-overview {
  align-items: stretch;
  min-height: 150px;
}

.express-main-photo {
  height: auto !important;
  min-height: 150px !important;
  align-self: stretch;
}

.express-main-photo > img {
  width: 100% !important;
  height: 100% !important;
  min-height: 0 !important;
  max-height: 100% !important;
  object-fit: cover !important;
}

          .express-summary-row {
            padding: 6px;
            gap: 3px;
          }

          .express-details-section h2,
          .express-condition-section h2 {
            font-size: 12px;
            padding: 4px;
          }
            
.express-condition-table td {
  width: 50%;
  padding: 0;
}

.express-condition-cell {
  min-height: 0;
  padding: 1.5px 2px;
  gap: 2px;
  font-size: 7px;
  line-height: 1.1;
}

.express-condition-cell span,
.express-condition-cell strong {
  font-size: 7px;
  line-height: 1.1;
}


          .express-details-table th,
          .express-details-table td,

          .express-condition-section h2 {
            margin-bottom: 5px;
          }

          .express-condition-cell {
            min-height: 14px;
            padding: 2px 4px;
            gap: 3px;
          }

          .express-declaration {
            font-size: 7.5px;
            margin-top: 5px;
          }

          .express-additional-photos {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 6px;
            margin-top: 8px;
          }

          .express-additional-photos img {
            max-height: 100px;
          }

          .express-report-footer {
            margin-top: 8px;
          }

          .express-qr img {
            width: 55px;
            height: 55px;
          }

          .express-signature img {
            max-height: 45px;
          }

          .express-photo-caption {
            font-size: 7px;
          }
        }
      `}</style>
    </div>
  );
}
