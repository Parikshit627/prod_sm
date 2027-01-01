import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  useImperativeHandle,
} from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "../../../store/store";
import {
  selectPolicyPeriod,
  selectFormattedDateOfLoss,
  selectSelectedDeputingOffice,
} from "../../../store";
import { AnnexureFieldData } from "../data/annexure-data";
import { generatePdfFromElement } from "../../helperFunction/pdfGenerator";
import QRCode from "qrcode";
import axios from "axios";
import { buildOfficeAddress } from "../../helperFunction/companyHelpers";
import { API_BASE_URL } from "../../../api-constants/baseUrls";
import { miscSurveyWizardService } from "../../services/misc-survey-wizard-service";
import { fireSurveyService } from "../../services/fire-survey-service";
import { accountService } from "../../../services/account-service";

interface CoverPageProps {
  fieldData: AnnexureFieldData;
  currentFocusedElement: HTMLElement | null;
  onFocus: (element: HTMLElement) => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFormatUpdate: () => void;
  currentTheme?: string;
  printFriendlyMode?: boolean;
  selectedPattern?: string;
  editMode?: boolean;
  readOnly?: boolean;
  onDataReady?: () => void;
  manualPhotoOverride?: string | null;
onManualPhotoChange?: (photo: string | null) => void;
}

export interface CoverPageRef {
  generatePdfBase64: () => Promise<string>;
  waitForCoverImage: () => Promise<void>;
}

const getCurrentFinancialYear = (date = new Date()) => {
  const year = date.getFullYear();
  const financialYearStart = date.getMonth() >= 3 ? year : year - 1;
  return `${financialYearStart}-${String((financialYearStart + 1) % 100).padStart(2, "0")}`;
};

// Theme definitions
const themes = {
  blue: {
    name: "Professional Blue",
    primary: "#1e3a8a",
    secondary: "#f5c518",
    darkSecondary: "#e0b10f",
    qrColor: "1e3a8a",
  },
  green: {
    name: "Corporate Green",
    primary: "#2e7d32",
    secondary: "#4caf50",
    darkSecondary: "#388e3c",
    qrColor: "2e7d32",
  },
  purple: {
    name: "Executive Purple",
    primary: "#6d28d9",
    secondary: "#a78bfa",
    darkSecondary: "#8b5cf6",
    qrColor: "6d28d9",
  },
};

// Pattern definitions
const getPatterns = (themeColor: string) => {
  // Convert hex to rgb for pattern colors
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : { r: 30, g: 58, b: 138 }; // fallback to blue
  };

  const rgb = hexToRgb(themeColor);

  return {
    stripes: `repeating-linear-gradient(45deg, rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.2) 0%, rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.2) 1.5mm, transparent 1.5mm, transparent 3mm)`,
    dots: `repeating-radial-gradient(circle at 1.5mm 1.5mm, rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.15) 0%, rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.15) 0.4mm, transparent 0.4mm, transparent 3mm)`,
    "dense-dots": `repeating-radial-gradient(circle at 1mm 1mm, rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1) 0%, rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1) 0.3mm, transparent 0.3mm, transparent 2mm)`,
    checker: `repeating-conic-gradient(rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1) 0deg 90deg, transparent 90deg 180deg) 0 0/3mm 3mm`,
    diagonal: `repeating-linear-gradient(135deg, rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.15) 0%, rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.15) 1mm, transparent 1mm, transparent 2mm)`,
  };
};

const CoverPage: React.FC<CoverPageProps> = React.memo(
  React.forwardRef<CoverPageRef, CoverPageProps>(
    (
      {
        onFieldChange,
        currentTheme: propTheme = "blue",
        printFriendlyMode: propPrintFriendly = false,
        selectedPattern: propPattern = "stripes",
        editMode: propEditMode = false,
    readOnly = false,
    onDataReady,
     manualPhotoOverride,
  onManualPhotoChange,
  },
  ref,
) => {
      // ===== GET URL PARAMS =====
      const { refNo } = useParams<{ refNo: string }>();
      const decodedRefNo = refNo ? decodeURIComponent(refNo) : "";

      // Use props directly - controlled by parent
      const currentTheme = propTheme as "blue" | "green" | "purple";
      const printFriendlyMode = propPrintFriendly;
      const selectedPattern = propPattern as
        | "stripes"
        | "dots"
        | "dense-dots"
        | "checker"
        | "diagonal";
      const editMode = propEditMode;

      const [brokerName, setBrokerName] = useState("");

      // const [isUploading, setIsUploading] = useState(false);
      // const [previousUuid, setPreviousUuid] = useState<string | null>(null);
      // const [imageUuid, setImageUuid] = useState<string | null>(null);
      // const [uploadedImage, setUploadedImage] = useState<string | null>(null);
      // const [isUploading, setIsUploading] = useState(false);
      // const [previousUuid, setPreviousUuid] = useState<string | null>(null);
      // const [imageUuid, setImageUuid] = useState<string | null>(null);
      // const [uploadedImage, setUploadedImage] = useState<string | null>(null);

      // IMPORTANT: fix referenceNo
      const referenceNo = decodedRefNo;

      // Redux - Get cattle intimation details
      const cattleIntimationDetails = useSelector(
        (state: RootState) => state.miscIntimation.cattleIntimationDetails,
      );
      const coverNonMotorType = useSelector(
        (state: any) => state.miscIntimation.nonMotorType,
      );

      // Redux - Get formatted policy period
      const policyPeriod = useSelector(selectPolicyPeriod);

      // Redux - Get formatted date of loss
      const formattedDateOfLoss = useSelector(selectFormattedDateOfLoss);

      // Redux - Get company registration data for bank details fallback
      const companyRegistration = useSelector(
        (state: RootState) => state.companyRegistration,
      );

      // Redux - Get selected deputing office
      const selectedDeputingOffice = useSelector(selectSelectedDeputingOffice);

      const fireInsurerName = useSelector(
  (state: RootState) =>
state.miscIntimation.cattleIntimationDetails?.insurerName,
);

      // Redux - Get map snapshot from store
      const mapSnapshotData = useSelector((state: RootState) => {
        const details = state.miscIntimation.cattleIntimationDetails;
        const genId =
          details?.metaData?.cattleIntimationGenId ??
          (details as any)?.insuranceGenId;
        if (!genId) return undefined;
        return state.mapSnapshot.snapshots?.[String(genId)];
      });

      const assetDetail = useSelector(
        (state: RootState) =>
          state.miscIntimation.cattleIntimationDetails?.assetDetail,
      );
      console.log(assetDetail);
      const companyGenId = useSelector(
        (state: RootState) =>
          state.miscIntimation.cattleIntimationDetails?.metaData?.companyGenId,
      );

      console.log(
        "[CoverPage] Cattle Intimation Details from Redux:",
        cattleIntimationDetails,
      );
      console.log("[CoverPage] Policy Period from Redux:", policyPeriod);
      console.log(
        "[CoverPage] Formatted Date of Loss from Redux:",
        formattedDateOfLoss,
      );
      console.log("[CoverPage] Company Registration from Redux:", {
        bankName: companyRegistration.bankName,
        accountNumber: companyRegistration.accountNumber,
        ifscCode: companyRegistration.ifscCode,
        fullName: companyRegistration.fullName,
        licenseNumber: companyRegistration.licenseNumber,
        licenseValidity: companyRegistration.licenseValidity,
        location: companyRegistration.location,
        phoneNo: companyRegistration.phoneNo,
        emailId: companyRegistration.emailId,
        logoBase64: companyRegistration.logoBase64
          ? `[Base64 string exists - Length: ${companyRegistration.logoBase64.length}]`
          : "No logo",
      });

      console.log("[CoverPage] === LOGO DEBUG ===");
      console.log(
        "[CoverPage] Logo Base64 Available:",
        !!companyRegistration.logoBase64,
      );
      console.log(
        "[CoverPage] Logo Base64 Length:",
        companyRegistration.logoBase64?.length || 0,
      );
      if (companyRegistration.logoBase64) {
        console.log(
          "[CoverPage] Logo Base64 starts with:",
          companyRegistration.logoBase64.substring(0, 50),
        );
      }
      console.log("[CoverPage] ===================");

      // Log insured details for fallback tracking
      console.log("[CoverPage] === INSURED DETAILS FALLBACK LOGIC ===");
      console.log(
        "[CoverPage] Insured Name from Redux:",
        cattleIntimationDetails?.insuredName,
      );
      console.log(
        "[CoverPage] Insured Address from Redux:",
        cattleIntimationDetails?.insuredAddress,
      );
      console.log(
        "[CoverPage] Insured Email from Redux:",
        cattleIntimationDetails?.insuredEmail,
      );
      console.log(
        "[CoverPage] Insured Mobile from Redux:",
        cattleIntimationDetails?.insuredMobile,
      );
      console.log(
        "[CoverPage] Insured Aadhaar from Redux:",
        cattleIntimationDetails?.insuredAadhaar,
      );
      console.log(
        "[CoverPage] Insured PAN from Redux:",
        cattleIntimationDetails?.insuredPAN,
      );
      console.log(
        "[CoverPage] Insured Bank Name from Redux:",
        cattleIntimationDetails?.insuredBankName,
      );
      console.log(
        "[CoverPage] Insured Account No from Redux:",
        cattleIntimationDetails?.insuredAccountNo,
      );
      console.log(
        "[CoverPage] Insured IFSC from Redux:",
        cattleIntimationDetails?.insuredIFSC,
      );
      console.log("[CoverPage] ==============================================");

      // Log selected deputing office details
      console.log("[CoverPage] === SELECTED DEPUTING OFFICE FROM REDUX ===");
      if (selectedDeputingOffice) {
        console.log("[CoverPage] Selected Deputing Office - ALL FIELDS:");
        console.log("[CoverPage]   - SR:", selectedDeputingOffice.sr);
        console.log(
          "[CoverPage]   - Office Code:",
          selectedDeputingOffice.office_code,
        );
        console.log(
          "[CoverPage]   - Office Name:",
          selectedDeputingOffice.office_name,
        );
        console.log("[CoverPage]   - Address:", selectedDeputingOffice.address);
        console.log("[CoverPage]   - City:", selectedDeputingOffice.city);
        console.log("[CoverPage]   - State:", selectedDeputingOffice.state);
        console.log(
          "[CoverPage]   - State Code:",
          selectedDeputingOffice.state_code,
        );
        console.log("[CoverPage]   - Pincode:", selectedDeputingOffice.pincode);
        console.log("[CoverPage]   - GSTN:", selectedDeputingOffice.gstn);
        console.log(
          "[CoverPage]   - Insurer Abbreviation:",
          selectedDeputingOffice.insurer_abbreviation,
        );
        console.log(
          "[CoverPage]   - Insurer Name:",
          selectedDeputingOffice.insurer_name,
        );
        console.log(
          "[CoverPage] Full object:",
          JSON.stringify(selectedDeputingOffice, null, 2),
        );
      } else {
        console.log("[CoverPage] No deputing office selected in Redux");
      }
      console.log("[CoverPage] ==============================================");

      // Helper function to build insurance company name from deputing office
      const buildInsuranceCompanyName = () => {
        if (coverNonMotorType?.toLowerCase() === "fire") {
         return fireInsurerName || selectedDeputingOffice?.insurer_name || "";
       }
      return selectedDeputingOffice?.insurer_name || "THE NEW INDIA ASSURANCE CO. LTD.";
      };

      const cattleIntimationGenId = useSelector(
        (state: RootState) =>
          state.miscIntimation.cattleIntimationDetails?.metaData
            ?.cattleIntimationGenId,
      );

      const urlParams = new URLSearchParams(window.location.search);
      const effectiveCattleIntimationGenId =
        cattleIntimationGenId ??
        (Number(
          urlParams.get("cattleIntimationGenId") ||
            urlParams.get("insuranceGenId") ||
            0,
        ) ||
          null);
      const effectiveCompanyGenId =
        companyGenId || localStorage.getItem("companyGenId") || "";
      const effectiveAssetDetail =
        assetDetail ||
        localStorage.getItem("assetNumber") ||
        urlParams.get("assetNumber") ||
        "";

      // Helper function to build insurance company address from deputing office
      const buildInsuranceCompanyAddress = () => {
        console.log(
          "[CoverPage] Building insurance company address from deputing office",
        );
        if (selectedDeputingOffice) {
          const parts = [];
          if (selectedDeputingOffice.office_code)
            parts.push(`[${selectedDeputingOffice.office_code}]`);
          if (selectedDeputingOffice.office_name)
            parts.push(selectedDeputingOffice.office_name + ":");
          if (selectedDeputingOffice.address)
            parts.push(selectedDeputingOffice.address);
          if (selectedDeputingOffice.city)
            parts.push(selectedDeputingOffice.city);
          if (selectedDeputingOffice.state)
            parts.push(`(${selectedDeputingOffice.state})`);
          if (selectedDeputingOffice.pincode)
            parts.push(`-${selectedDeputingOffice.pincode}`);
          parts.push("(India)");

          const address = parts.join(" ");
          console.log(
            "[CoverPage] Built insurance company address from deputing office:",
            address,
          );
          return address;
        }
        console.log(
          "[CoverPage] No deputing office data, using fallback address",
        );
        return "[356003] CCH-Rohtak: 313, Delhi Road, Model Town Rohtak (HR)-124001 (India)";
      };
      const buildContactNumbers = () => {
        const parts = [];
        if (companyRegistration.phoneNo)
          parts.push(`Mob: +91-${companyRegistration.phoneNo}`);
        if (companyRegistration.emailId)
          parts.push(`Email: ${companyRegistration.emailId}`);
        const contacts = parts.length > 0 ? parts.join(" | ") : null;
        return contacts;
      };
      const buildIRDALicense = () => {
        if (
          companyRegistration.licenseNumber &&
          companyRegistration.licenseValidity
        ) {
          const license = `${companyRegistration.licenseNumber} till: ${companyRegistration.licenseValidity}`;
          return license;
        }
        if (companyRegistration.licenseNumber) {
          return companyRegistration.licenseNumber;
        }
        return null;
      };
      const [apiPayload, setApiPayload] = useState({
        considerationText: "For the consideration of...",
        insuranceCompanyName: buildInsuranceCompanyName(),
        insuranceCompanyAddress: buildInsuranceCompanyAddress(),
        claimNo: cattleIntimationDetails?.claimNo || "",
        policyNo: cattleIntimationDetails?.policyNo || "",
        policyPeriod: policyPeriod || "",
        dateOfLoss: (formattedDateOfLoss || "").split(" at ")[0],
        assetDetail: cattleIntimationDetails?.assetDetail || "",
        insuredName: cattleIntimationDetails?.insuredName || "",
        insuredAddress: cattleIntimationDetails?.insuredAddress || "",
        insuredEmail: cattleIntimationDetails?.insuredEmail || "",
        insuredContact: cattleIntimationDetails?.insuredMobile || "",
        legalName: cattleIntimationDetails?.insuredName || "",
        aadhar: cattleIntimationDetails?.insuredAadhaar || "",
        pan: cattleIntimationDetails?.insuredPAN || "",
        bankName: cattleIntimationDetails?.insuredBankName || "",
        accountNumber: cattleIntimationDetails?.insuredAccountNo || "",
        ifsc: cattleIntimationDetails?.insuredIFSC || "",
        reportTitle:coverNonMotorType?.toLowerCase() === "fire"? "MISCELLANEOUS (FIRE) SURVEY REPORT": "MISCELLANEOUS (CATTLE) SURVEY REPORT",
        reportYear: getCurrentFinancialYear(),
        taskCompanyName: companyRegistration.fullName || "",
        taskCompanyTitle: "",
        taskIRDALicense: buildIRDALicense() || "",
        taskOfficeAddress:
          buildOfficeAddress(companyRegistration, "[CoverPage]") || "",
        taskContactNumbers: buildContactNumbers() || "",
        copyrightYear: "",
        copyrightCompany: "",
        brokerName: "",
        qrData: "",
      });
      React.useImperativeHandle(ref, () => ({
        generatePdfBase64: async () => {
          console.log("[CoverPage] === PDF GENERATION START ===");
          const result = await generatePdfFromElement({
            element: ".cover-page-container",
            scale: 2,
            quality: 0.95,
            margins: { top: 0, right: 0, bottom: 0, left: 0 },
            orientation: "p",
            format: "a4",
            enableLogging: true,
            logPrefix: "[CoverPage]",
            fitToWidth: true,
          });
          return result.base64;
        },
   
        //KISHORE CHANGE 24-12-2026
        waitForCoverImage: async () => {
  // 1. Wait for any in-flight DMS fetch to finish
  await coverImageFetchRef.current;

  // 2. Give React up to 3 seconds to mount the <img alt="Survey"> with a non-empty src
  const maxWaitMs = 3000;
  const start = Date.now();
  let img: HTMLImageElement | null = null;

  while (Date.now() - start < maxWaitMs) {
    img = document.querySelector<HTMLImageElement>(
      ".cover-page-container img[alt='Survey']"
    );
    if (img && img.getAttribute("src")) break;
    await new Promise((r) => setTimeout(r, 100));
  }

  // 3. Wait until the browser finishes loading & decoding the base64 image
  if (img) {
    if (!img.complete) {
      await new Promise<void>((resolve) => {
        img!.onload = () => resolve();
        img!.onerror = () => resolve();
      });
    }
    if (typeof img.decode === "function") {
      try {
        await img.decode();
      } catch {
        // Ignore decode errors so PDF generation still proceeds
      }
    }
  }

  console.log("[CoverPage] DMS cover image ready:", {
    found: Boolean(img),
    complete: img?.complete,
    naturalWidth: img?.naturalWidth,
  });
},
        //KISHORE END 24-12-2026

      }));
      const [surveyPhoto, setSurveyPhoto] = useState<string | null>(null);
     
  useState<string | null>(null);
      const [fetchedCompanyLogo, setFetchedCompanyLogo] = useState<string | null>(null);
      const coverImageFetchRef = useRef<Promise<void>>(Promise.resolve());
      const [isUploading, setIsUploading] = useState(false);

const [previousCoverUuid, setPreviousCoverUuid] =
  useState<string | null>(null);
      const [insuranceLogo, setInsuranceLogo] = useState<string | null>(null);
      const [identicalLogo, setIdenticalLogo] = useState<string | null>(null);
      const [taskLogo, setTaskLogo] = useState<string | null>(null);
      const [qrCode, setQrCode] = useState<string | null>("");
      const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>("");
      const [isDraggingInsurance, setIsDraggingInsurance] = useState(false);
      const [isDraggingIdentical, setIsDraggingIdentical] = useState(false);
      const [isDraggingTask, setIsDraggingTask] = useState(false);
      const photoInputRef = useRef<HTMLInputElement>(null);
      const insuranceLogoInputRef = useRef<HTMLInputElement>(null);
      const identicalLogoInputRef = useRef<HTMLInputElement>(null);
      const taskLogoInputRef = useRef<HTMLInputElement>(null);
      const qrInputRef = useRef<HTMLInputElement>(null);

      useEffect(() => {
  if (companyRegistration.logoBase64) return;
  const logoUUID = companyRegistration.logoUUID;
  const regAbbreviation = companyRegistration.regAbbreviation;
  if (!logoUUID || !regAbbreviation) return;
  let cancelled = false;
  const uuid = logoUUID.endsWith(".png") ? logoUUID : `${logoUUID}.png`;
  accountService
    .getCompanyLogo({ uuid, regAbbreviation, uploadType: "logo" })
    .then((logoResponse) => {
      if (cancelled) return;
      if (logoResponse?.httpStatus === "OK" && logoResponse.base64Data) {
        const base64 = logoResponse.base64Data;
        setFetchedCompanyLogo(
          base64.startsWith("data:image")
            ? base64
            : `data:image/png;base64,${base64}`,
        );
      }
    })
    .catch(() => {});
  return () => {
    cancelled = true;
  };
}, [
  companyRegistration.logoBase64,
  companyRegistration.logoUUID,
  companyRegistration.regAbbreviation,
]);

  useEffect(() => {
  if (!effectiveCattleIntimationGenId) return;
  let cancelled = false;

  const loadConclusionAccount = async () => {
    if (coverNonMotorType?.toLowerCase() === "fire") {
      const response = await fireSurveyService.getConclusionUi(
        Number(effectiveCattleIntimationGenId),
      );
      return { data: { data: response?.httpStatus === "OK" ? response.data : null } };
    }
    return miscSurveyWizardService.getConclusion({
      cattleIntimationGenId: effectiveCattleIntimationGenId,
    });
  };

  loadConclusionAccount()
    .then((response: any) => {
      if (cancelled) return;
      const account = response?.data?.data?.accountDetails;
      if (!account) return;

      setApiPayload((prev) => ({
        ...prev,
        insuredName: prev.insuredName || account.legalName || "",
        legalName: account.legalName || prev.legalName,
        aadhar: account.aadhaar || prev.aadhar,
        pan: account.pan || prev.pan,
        bankName: account.bankName || prev.bankName,
        accountNumber: account.accountNumber || prev.accountNumber,
        ifsc: account.ifsc || prev.ifsc,
      }));
    })
    .catch((error: any) => {
      console.log(
        "[CoverPage] Unable to load Conclusion account details:",
        error?.message || error,
      );
    })
    .finally(() => {
      if (!cancelled) onDataReady?.();
    });

  return () => {
    cancelled = true;
  };
}, [effectiveCattleIntimationGenId, coverNonMotorType]);
  useEffect(() => {
  setApiPayload((prev) => ({
    ...prev,
    taskCompanyName: companyRegistration.fullName || "",
    taskIRDALicense: buildIRDALicense() || "",
    taskOfficeAddress:
      buildOfficeAddress(companyRegistration, "[CoverPage]") || "",
    taskContactNumbers: buildContactNumbers() || "",
  }));
}, [companyRegistration]);
  useEffect(() => {
    const theme = themes[currentTheme];
    const newQr = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${apiPayload.qrData}&format=png&margin=0&color=${theme.qrColor}&bgcolor=ffffff`;
        setQrCode(newQr);
      }, [currentTheme, apiPayload.qrData]);

    useEffect(() => {
  const newInsuranceCompanyName = buildInsuranceCompanyName();
  const newInsuranceCompanyAddress = buildInsuranceCompanyAddress();
  setApiPayload((prev) => ({
    ...prev,
    insuranceCompanyName: newInsuranceCompanyName,
    insuranceCompanyAddress: newInsuranceCompanyAddress,
  }));
}, [selectedDeputingOffice, fireInsurerName, coverNonMotorType]);

      useEffect(() => {
        console.log("[CoverPage] Checking for map snapshot in Redux...");
        const localSnapshot =
          effectiveCattleIntimationGenId != null
            ? localStorage.getItem(
                `surveymaster_map_snapshot_${effectiveCattleIntimationGenId}`,
              )
            : null;

        if (mapSnapshotData?.snapshot) {
          setSurveyPhoto(mapSnapshotData.snapshot);
        } else if (localSnapshot) {
          setSurveyPhoto(localSnapshot);
        } else {
          console.log("[CoverPage] No map snapshot found in Redux");
        }
      }, [mapSnapshotData?.snapshot, effectiveCattleIntimationGenId]);

    useEffect(() => {
  if (
    referenceNo &&
    effectiveCompanyGenId &&
    effectiveCattleIntimationGenId &&
    effectiveAssetDetail
  ) {
    coverImageFetchRef.current = fetchCoverImage();
  }
}, [
  referenceNo,
  effectiveCompanyGenId,
  effectiveCattleIntimationGenId,
  effectiveAssetDetail,
]);
    useEffect(() => {
  if (
    referenceNo &&
    effectiveCompanyGenId &&
    effectiveCattleIntimationGenId &&
    effectiveAssetDetail
  ) {
    coverImageFetchRef.current = fetchCoverImage();
  }
}, [
  referenceNo,
  effectiveCompanyGenId,
  effectiveCattleIntimationGenId,
  effectiveAssetDetail,
]);
      useEffect(() => {
        const generateQRCode = async () => {
          try {
            const isProduction =
              window.location.hostname.includes("surveymaster");
            const baseUrl = window.location.origin;
            const assetNumber = cattleIntimationDetails?.assetDetail || "";
            const companyGenId = localStorage.getItem("companyGenId") || "";
            const referenceNo =
              decodedRefNo || cattleIntimationDetails?.referenceNo || "";
            const urlParams = new URLSearchParams(window.location.search);
            const insuranceGenId =
              urlParams.get("cattleIntimationGenId") ||
              urlParams.get("insuranceGenId") ||
              cattleIntimationDetails?.insuranceGenId ||
              "";
            const qrCodeUrl = `${baseUrl}/misc/photowizardView?assetNumber=${encodeURIComponent(assetNumber)}&companyGenId=${encodeURIComponent(companyGenId)}&referenceNo=${encodeURIComponent(referenceNo)}&insuranceGenId=${encodeURIComponent(insuranceGenId)}`;

            const qrCodeDataUrl = await QRCode.toDataURL(qrCodeUrl, {
              width: 130,
              margin: 1,
              color: {
                dark: "#000000",
                light: "#FFFFFF",
              },
            });
            setQrCodeDataUrl(qrCodeDataUrl);
          } catch (error) {
            console.error("[CoverPage] QR Code generation error:", error);
          }
        };

        generateQRCode();
      }, [cattleIntimationDetails]);

      // const handleImageUploadFlow = async (file: File) => {
      //   try {
      //     setIsUploading(true);
      // const handleImageUploadFlow = async (file: File) => {
      //   try {
      //     setIsUploading(true);

      //     // STEP 1: Upload new image
      //     const formData = new FormData();
      //     formData.append("file", file);
      //     formData.append("referenceNo", referenceNo);
      //     formData.append("uploadType", "images");
      //     // STEP 1: Upload new image
      //     const formData = new FormData();
      //     formData.append("file", file);
      //     formData.append("referenceNo", referenceNo);
      //     formData.append("uploadType", "images");

      //     const uploadRes = await axios.post(
      //       `${API_BASE_URL}/restore/uploadFile`,
      //       formData,
      //     );
      //     const uploadRes = await axios.post(
      //       `${API_BASE_URL}/restore/uploadFile`,
      //       formData,
      //     );

      //     const uuid = uploadRes.data?.uuid;
      //     if (!uuid) throw new Error("Upload failed");

      //     const fileType = file.type.split("/")[1];
      //     const fileType = file.type.split("/")[1];

      //     // STEP 2: Delete old image if exists (REPLACE CASE)
      //     if (previousUuid) {
      //       await deletePreviousImage(previousUuid);
      //     }
      //     // STEP 2: Delete old image if exists (REPLACE CASE)
      //     if (previousUuid) {
      //       await deletePreviousImage(previousUuid);
      //     }

      //     // STEP 3: Submit document
      //     await submitFinalDocument(uuid, fileType);
      //     // STEP 3: Submit document
      //     await submitFinalDocument(uuid, fileType);

      //     // STEP 4: Give backend a moment to persist the image
      //     await new Promise((resolve) => setTimeout(resolve, 1000));
      //     // STEP 4: Give backend a moment to persist the image
      //     await new Promise((resolve) => setTimeout(resolve, 1000));

      //     // STEP 5: Fetch latest image
      //     await fetchLatestImage();
      //   } catch (err) {
      //     console.error("Upload flow failed:", err);
      //   } finally {
      //     setIsUploading(false);
      //   }
      // };
      // const handleImageChange = async (
      //   e: React.ChangeEvent<HTMLInputElement>,
      // ) => {
      //   const file = e.target.files?.[0];
      //   if (!file) return;

      //   await handleImageUploadFlow(file);
      // };
      // //const FINAL_DOCUMENT_COMPANY_ID = "admin@allied.co.in";
      // const FINAL_DOCUMENT_COMPANY_ID = effectiveCompanyGenId;
      // const submitFinalDocument = async (uuid: string, fileType: string) => {
      //   try {
      //     const urlParams = new URLSearchParams(window.location.search);

      //     const insuranceGenId =
      //       urlParams.get("cattleIntimationGenId") ||
      //       urlParams.get("insuranceGenId") ||
      //       cattleIntimationDetails?.insuranceGenId ||
      //       cattleIntimationDetails?.cattleIntimationGenId ||
      //       null;

      //     if (!insuranceGenId) {
      //       console.error("❌ insuranceGenId NOT FOUND ANYWHERE", {
      //         fromRedux: cattleIntimationDetails,
      //         fromURL: window.location.search,
      //       });
      //       return;
      //     }

      //     const payload = {
      //       vehicleNumber: effectiveAssetDetail,
      //       insurenceGenId: Number(insuranceGenId),
      //       referenceNo,
      //       companyGenId: FINAL_DOCUMENT_COMPANY_ID,
      //       applicationType: nonMotorType || "cattle",
      //       images: [
      //         {
      //           imgUuid: uuid,
      //           imgName: `${uuid.split(".")[0]}_cover.${fileType}`,
      //           imgType: fileType,
      //           imgUploadTime: new Date().toISOString(),
      //           imgTime: new Date().toISOString(),
      //         },
      //       ],
      //       video: [],
      //       documents: [],
      //       action: "submit",
      //     };

      //     console.log("🔥 FINAL SUBMIT WILL RUN NOW:", payload);

      //     await axios.post(
      //       `${API_BASE_URL}/surveyWizad/finalDocumentSubmission`,
      //       payload,
      //     );

      //     console.log("✅ FINAL SUBMIT SUCCESS");
      //   } catch (error) {
      //     console.error("❌ Final submission failed:", error);
      //   }
      // };
      // const deletePreviousImage = async (uuid: string) => {
      //   try {
      //     await axios.post(
      //       `${API_BASE_URL}/restore/deleteFileByReferenceNoAndUid`,
      //       null,
      //       {
      //         params: {
      //           uuid,
      //           referenceNo,
      //           uploadType: "images",
      //         },
      //       },
      //     );
      //   } catch (error) {
      //     console.error("Delete failed:", error);
      //   }
      // };
      // const fetchLatestImage = async () => {
      //   try {
      //     console.log("🚀 Fetching latest Cover Page image...");

      //     const response = await axios.get(
      //       `${API_BASE_URL}/surveyWizad/finalDocumentView`,
      //       {
      //         params: {
      //           companyGenId: FINAL_DOCUMENT_COMPANY_ID,
      //           insurenceGenId: effectiveCattleIntimationGenId,
      //           vehicleNumber: effectiveAssetDetail,
      //           requestFor: "images",
      //         },
      //       },
      //     );

      //     console.log("🔥 FINAL DOCUMENT VIEW STATUS:", response.status);
      //     console.log("🔥 FINAL DOCUMENT VIEW FULL RESPONSE:", response.data);
      //     console.log("🔥 FINAL DOCUMENT VIEW PARAMS:", {
      //       companyGenId,
      //       cattleIntimationGenId,
      //       assetDetail,
      //       referenceNo,
      //     });

      //     const images =
      //       response.data?.data?.images || response.data?.data || [];

      //     console.log("📦 FINAL DOCUMENT VIEW IMAGES:", images);

      //     console.log("📦 Images found:", images);

      //     if (!Array.isArray(images) || images.length === 0) {
      //       console.log("⚠️ No images found");
      //       return;
      //     }

      //     // Prefer the dedicated cover image, then non-map images, then any image
      //     const coverImage = images.find((img: any) =>
      //       String(img.docName || "").toLowerCase().includes("_cover"),
      //     );
      //     const nonMapImages = images.filter(
      //       (img: any) =>
      //         !String(img.docName || "").toLowerCase().includes("_map"),
      //     );
      //     const latestImage =
      //       coverImage ||
      //       [...nonMapImages].sort(
      //         (a: any, b: any) =>
      //           new Date(b.docUploadTime).getTime() -
      //           new Date(a.docUploadTime).getTime(),
      //       )[0] ||
      //       [...images].sort(
      //         (a: any, b: any) =>
      //           new Date(b.docUploadTime).getTime() -
      //           new Date(a.docUploadTime).getTime(),
      //       )[0];

      //     console.log("🖼️ Latest image:", latestImage);

      //     // IMPORTANT: finalDocumentView only returns metadata.
      //     // We need to fetch the actual file using docUuid.
      //     const uuid = latestImage.docUuid;

      //     if (!uuid) {
      //       console.error("❌ No docUuid found");
      //       return;
      //     }

      //     console.log("🔑 Fetching file using UUID:", uuid);

      //     const fileResponse = await axios.get(
      //       `${API_BASE_URL}/restore/getFileByReferenceNoAndUid`,
      //       {
      //         params: {
      //           uuid: uuid,
      //           referenceNo: referenceNo,
      //           uploadType: "images",
      //         },
      //       },
      //     );

      //     console.log("📥 File response:", fileResponse.data);

      //     const base64Data = fileResponse.data?.data?.base64Data;

      //     if (!base64Data) {
      //       console.error("❌ No base64Data returned for image");
      //       return;
      //     }

      //     const fileType = latestImage.docType || "jpeg";

      //     const imageUrl = `data:image/${fileType};base64,${base64Data}`;

      //     console.log("✅ Cover Page image loaded:", imageUrl.substring(0, 80));

      //     setSurveyPhoto(imageUrl);
      //     setImageUuid(uuid);
      //     setPreviousUuid(uuid);
      //   } catch (error: any) {
      //     console.error(
      //       "❌ Error in fetchLatestImage:",
      //       error?.response?.data || error,
      //     );
      //   }
      // };
      // useEffect(() => {
      //   if (
      //     referenceNo &&
      //     effectiveCompanyGenId &&
      //     effectiveCattleIntimationGenId &&
      //     effectiveAssetDetail
      //   ) {
      //     fetchLatestImage();
      //   }
      // }, [
      //   referenceNo,
      //   effectiveCompanyGenId,
      //   effectiveCattleIntimationGenId,
      //   effectiveAssetDetail,
      // ]);

    
// const fetchCoverImage = async () => {
//   try {
//     const response = await axios.get(
//       `${API_BASE_URL}/surveyWizad/finalDocumentView`,
//       {
//         params: {
//           companyGenId: effectiveCompanyGenId,
//           insurenceGenId: effectiveCattleIntimationGenId,
//           vehicleNumber: effectiveAssetDetail,
//           requestFor: "images",
//         },
//       }
//     );

//     const images =
//       response.data?.data?.images ||
//       response.data?.data ||
//       [];

//     const coverImages = images.filter((img: any) =>
//       String(img.docName || img.imgName || "")
//         .toLowerCase()
//         .includes("_cover")
//     );

//     if (!coverImages.length) {
//       setPreviousCoverUuid(null);
//       onManualPhotoChange?.(null);
//       return;
//     }

//     const latestImage = [...coverImages].sort(
//       (a: any, b: any) =>
//         new Date(b.docUploadTime).getTime() -
//         new Date(a.docUploadTime).getTime()
//     )[0];

//     const uuid = latestImage.docUuid || latestImage.imgUuid;
//     if (!uuid) return;

//     const fileResponse = await axios.get(
//       `${API_BASE_URL}/restore/getFileByReferenceNoAndUid`,
//       {
//         params: {
//           uuid,
//           referenceNo,
//           uploadType: "images",
//         },
//       }
//     );

//     const base64 = fileResponse.data?.data?.base64Data;
//     if (!base64) return;

//     const type = (latestImage.docType || latestImage.imgType || "jpeg")
//       .toLowerCase();

//     onManualPhotoChange?.(
//       `data:image/${type === "jpg" ? "jpeg" : type};base64,${base64}`
//     );

//     setPreviousCoverUuid(uuid);

//   } catch (error) {
//     console.error("Cover image fetch error:", error);
//   }
// };


// const handleImageChange = async (
//   e: React.ChangeEvent<HTMLInputElement>
// ) => {
//   const file = e.target.files?.[0];
//   if (!file) return;
      //     // STEP 5: Fetch latest image
      //     await fetchLatestImage();
      //   } catch (err) {
      //     console.error("Upload flow failed:", err);
      //   } finally {
      //     setIsUploading(false);
      //   }
      // };
      // const handleImageChange = async (
      //   e: React.ChangeEvent<HTMLInputElement>,
      // ) => {
      //   const file = e.target.files?.[0];
      //   if (!file) return;

      //   await handleImageUploadFlow(file);
      // };
      // //const FINAL_DOCUMENT_COMPANY_ID = "admin@allied.co.in";
      // const FINAL_DOCUMENT_COMPANY_ID = effectiveCompanyGenId;
      // const submitFinalDocument = async (uuid: string, fileType: string) => {
      //   try {
      //     const urlParams = new URLSearchParams(window.location.search);

      //     const insuranceGenId =
      //       urlParams.get("cattleIntimationGenId") ||
      //       urlParams.get("insuranceGenId") ||
      //       cattleIntimationDetails?.insuranceGenId ||
      //       cattleIntimationDetails?.cattleIntimationGenId ||
      //       null;

      //     if (!insuranceGenId) {
      //       console.error("❌ insuranceGenId NOT FOUND ANYWHERE", {
      //         fromRedux: cattleIntimationDetails,
      //         fromURL: window.location.search,
      //       });
      //       return;
      //     }

      //     const payload = {
      //       vehicleNumber: effectiveAssetDetail,
      //       insurenceGenId: Number(insuranceGenId),
      //       referenceNo,
      //       companyGenId: FINAL_DOCUMENT_COMPANY_ID,
      //       applicationType: nonMotorType || "cattle",
      //       images: [
      //         {
      //           imgUuid: uuid,
      //           imgName: `${uuid.split(".")[0]}_cover.${fileType}`,
      //           imgType: fileType,
      //           imgUploadTime: new Date().toISOString(),
      //           imgTime: new Date().toISOString(),
      //         },
      //       ],
      //       video: [],
      //       documents: [],
      //       action: "submit",
      //     };

      //     console.log("🔥 FINAL SUBMIT WILL RUN NOW:", payload);

      //     await axios.post(
      //       `${API_BASE_URL}/surveyWizad/finalDocumentSubmission`,
      //       payload,
      //     );

      //     console.log("✅ FINAL SUBMIT SUCCESS");
      //   } catch (error) {
      //     console.error("❌ Final submission failed:", error);
      //   }
      // };
      // const deletePreviousImage = async (uuid: string) => {
      //   try {
      //     await axios.post(
      //       `${API_BASE_URL}/restore/deleteFileByReferenceNoAndUid`,
      //       null,
      //       {
      //         params: {
      //           uuid,
      //           referenceNo,
      //           uploadType: "images",
      //         },
      //       },
      //     );
      //   } catch (error) {
      //     console.error("Delete failed:", error);
      //   }
      // };
      // const fetchLatestImage = async () => {
      //   try {
      //     console.log("🚀 Fetching latest Cover Page image...");

      //     const response = await axios.get(
      //       `${API_BASE_URL}/surveyWizad/finalDocumentView`,
      //       {
      //         params: {
      //           companyGenId: FINAL_DOCUMENT_COMPANY_ID,
      //           insurenceGenId: effectiveCattleIntimationGenId,
      //           vehicleNumber: effectiveAssetDetail,
      //           requestFor: "images",
      //         },
      //       },
      //     );

      //     console.log("🔥 FINAL DOCUMENT VIEW STATUS:", response.status);
      //     console.log("🔥 FINAL DOCUMENT VIEW FULL RESPONSE:", response.data);
      //     console.log("🔥 FINAL DOCUMENT VIEW PARAMS:", {
      //       companyGenId,
      //       cattleIntimationGenId,
      //       assetDetail,
      //       referenceNo,
      //     });

      //     const images =
      //       response.data?.data?.images || response.data?.data || [];

      //     console.log("📦 FINAL DOCUMENT VIEW IMAGES:", images);

      //     console.log("📦 Images found:", images);

      //     if (!Array.isArray(images) || images.length === 0) {
      //       console.log("⚠️ No images found");
      //       return;
      //     }

      //     // Prefer the dedicated cover image, then non-map images, then any image
      //     const coverImage = images.find((img: any) =>
      //       String(img.docName || "").toLowerCase().includes("_cover"),
      //     );
      //     const nonMapImages = images.filter(
      //       (img: any) =>
      //         !String(img.docName || "").toLowerCase().includes("_map"),
      //     );
      //     const latestImage =
      //       coverImage ||
      //       [...nonMapImages].sort(
      //         (a: any, b: any) =>
      //           new Date(b.docUploadTime).getTime() -
      //           new Date(a.docUploadTime).getTime(),
      //       )[0] ||
      //       [...images].sort(
      //         (a: any, b: any) =>
      //           new Date(b.docUploadTime).getTime() -
      //           new Date(a.docUploadTime).getTime(),
      //       )[0];

      //     console.log("🖼️ Latest image:", latestImage);

      //     // IMPORTANT: finalDocumentView only returns metadata.
      //     // We need to fetch the actual file using docUuid.
      //     const uuid = latestImage.docUuid;

      //     if (!uuid) {
      //       console.error("❌ No docUuid found");
      //       return;
      //     }

      //     console.log("🔑 Fetching file using UUID:", uuid);

      //     const fileResponse = await axios.get(
      //       `${API_BASE_URL}/restore/getFileByReferenceNoAndUid`,
      //       {
      //         params: {
      //           uuid: uuid,
      //           referenceNo: referenceNo,
      //           uploadType: "images",
      //         },
      //       },
      //     );

      //     console.log("📥 File response:", fileResponse.data);

      //     const base64Data = fileResponse.data?.data?.base64Data;

      //     if (!base64Data) {
      //       console.error("❌ No base64Data returned for image");
      //       return;
      //     }

      //     const fileType = latestImage.docType || "jpeg";

      //     const imageUrl = `data:image/${fileType};base64,${base64Data}`;

      //     console.log("✅ Cover Page image loaded:", imageUrl.substring(0, 80));

      //     setSurveyPhoto(imageUrl);
      //     setImageUuid(uuid);
      //     setPreviousUuid(uuid);
      //   } catch (error: any) {
      //     console.error(
      //       "❌ Error in fetchLatestImage:",
      //       error?.response?.data || error,
      //     );
      //   }
      // };
      // useEffect(() => {
      //   if (
      //     referenceNo &&
      //     effectiveCompanyGenId &&
      //     effectiveCattleIntimationGenId &&
      //     effectiveAssetDetail
      //   ) {
      //     fetchLatestImage();
      //   }
      // }, [
      //   referenceNo,
      //   effectiveCompanyGenId,
      //   effectiveCattleIntimationGenId,
      //   effectiveAssetDetail,
      // ]);

    
const fetchCoverImage = async () => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/surveyWizad/finalDocumentView`,
      {
        params: {
          companyGenId: effectiveCompanyGenId,
          insurenceGenId: effectiveCattleIntimationGenId,
          vehicleNumber: effectiveAssetDetail,
          requestFor: "images",
        },
      }
    );

    const images =
      response.data?.data?.images ||
      response.data?.data ||
      [];

    const coverImages = images.filter((img: any) =>
      String(img.docName || img.imgName || "")
        .toLowerCase()
        .includes("_cover")
    );

    if (!coverImages.length) {
      setPreviousCoverUuid(null);
      onManualPhotoChange?.(null);
      return;
    }

    const latestImage = [...coverImages].sort(
      (a: any, b: any) =>
        new Date(b.docUploadTime).getTime() -
        new Date(a.docUploadTime).getTime()
    )[0];

    const uuid = latestImage.docUuid || latestImage.imgUuid;
    if (!uuid) return;

    const fileResponse = await axios.get(
      `${API_BASE_URL}/restore/getFileByReferenceNoAndUid`,
      {
        params: {
          uuid,
          referenceNo,
          uploadType: "images",
        },
      }
    );

    const base64 = fileResponse.data?.data?.base64Data;
    if (!base64) return;

    const type = (latestImage.docType || latestImage.imgType || "jpeg")
      .toLowerCase();

    const dataUrl = `data:image/${type === "jpg" ? "jpeg" : type};base64,${base64}`;
    setSurveyPhoto(dataUrl);
    onManualPhotoChange?.(dataUrl);

    setPreviousCoverUuid(uuid);

  } catch (error) {
    console.error("Cover image fetch error:", error);
  }
};


const handleImageChange = async (
  e: React.ChangeEvent<HTMLInputElement>
) => {
  const file = e.target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Please upload a valid image");
    e.target.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert("Image size must be less than 5MB");
    e.target.value = "";
    return;
  }

  try {
    setIsUploading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("referenceNo", referenceNo);
    formData.append("uploadType", "images");

    // 1. Upload image
    const uploadResponse = await axios.post(
      `${API_BASE_URL}/restore/uploadFile`,
      formData
    );

    const uuid = uploadResponse.data?.uuid;

    if (!uuid) {
      throw new Error("Upload UUID not received");
    }

    const fileType = file.type.split("/")[1] || "jpeg";

    // 2. Save as cover image
    const payload = {
      vehicleNumber: effectiveAssetDetail,
      insurenceGenId: Number(effectiveCattleIntimationGenId),
      referenceNo,
      companyGenId: effectiveCompanyGenId,
      applicationType: nonMotorType || "cattle",
      images: [
        {
          imgUuid: uuid,
          imgName: `${uuid.split(".")[0]}_cover.${fileType}`,
          imgType: fileType,
          imgUploadTime: new Date().toISOString(),
          imgTime: new Date().toISOString(),
        },
      ],
      video: [],
      documents: [],
      action: "submit",
    };

    await axios.post(
      `${API_BASE_URL}/surveyWizad/finalDocumentSubmission`,
      payload
    );

    // 3. Delete only previous cover image
    if (previousCoverUuid && previousCoverUuid !== uuid) {
      await axios.post(
        `${API_BASE_URL}/restore/deleteFileByReferenceNoAndUid`,
        null,
        {
          params: {
            uuid: previousCoverUuid,
            referenceNo,
            uploadType: "images",
          },
        }
      );
    }

    // 4. Fetch saved image
    await fetchCoverImage();

    alert("Cover page image saved successfully");

  } catch (error: any) {
    console.error(
      "Cover image upload failed:",
      error?.response?.data || error
    );

    alert("Cover image upload failed");

  } finally {
    setIsUploading(false);
    e.target.value = "";
  }
};

      const handleImageUpload = useCallback(
        (
          file: File,
          setter: React.Dispatch<React.SetStateAction<string | null>>,
        ) => {
          if (file && file.type.startsWith("image/")) {
            const reader = new FileReader();
            reader.onload = (e) => {
              setter(e.target?.result as string);
            };
            reader.readAsDataURL(file);
          }
        },
        [],
      );

      const handleBrokerNameChange = useCallback(
        (value: string) => {
          setBrokerName(value);
          onFieldChange("cover-page-broker-name", value);
        },
        [onFieldChange],
      );

      const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
      }, []);

      const handleDragEnter = useCallback(
        (
          e: React.DragEvent,
          setDragging: React.Dispatch<React.SetStateAction<boolean>>,
        ) => {
          e.preventDefault();
          e.stopPropagation();
          setDragging(true);
        },
        [],
      );

      const handleDragLeave = useCallback(
        (
          e: React.DragEvent,
          setDragging: React.Dispatch<React.SetStateAction<boolean>>,
        ) => {
          e.preventDefault();
          e.stopPropagation();
          setDragging(false);
        },
        [],
      );

      const handleDrop = useCallback(
        (
          e: React.DragEvent,
          setter: React.Dispatch<React.SetStateAction<string | null>>,
          setDragging: React.Dispatch<React.SetStateAction<boolean>>,
        ) => {
          e.preventDefault();
          e.stopPropagation();
          setDragging(false);

          const files = e.dataTransfer.files;
          if (files && files[0] && files[0].type.startsWith("image/")) {
            handleImageUpload(files[0], setter);
          }
        },
        [handleImageUpload],
      );

      // API fetching for logos
      const fetchLogoFromAPI = useCallback(
        async (
          apiUrl: string,
          setter: React.Dispatch<React.SetStateAction<string | null>>,
        ) => {
          try {
            const response = await fetch(apiUrl);
            if (response.ok) {
              const blob = await response.blob();
              const reader = new FileReader();
              reader.onload = (e) => {
                setter(e.target?.result as string);
              };
              reader.readAsDataURL(blob);
            }
          } catch (error) {
            console.error("Error fetching logo from API:", error);
          }
        },
        [],
      );

      const theme = themes[currentTheme];

      const nonMotorType = useSelector(
        (state: any) => state.miscIntimation.nonMotorType,
      );

      console.log("Selected Type:", nonMotorType);
      const titleMap: Record<string, string> = {
        cattle: "Miscellaneous (Cattle) SURVEY REPORT",
        shopkeeper: "Miscellaneous (ShopKeeper) SURVEY REPORT",
        burglary: "Miscellaneous (Burglary) SURVEY REPORT",
        property: "Miscellaneous (Property) SURVEY REPORT",
        liability: "ENGINEERING SURVEY REPORT",
        marine: "Miscellaneous (Marine) SURVEY REPORT",
        fire: "Miscellaneous (Fire) SURVEY REPORT",
      };

      const displayClaimNo =
        cattleIntimationDetails?.claimNo || apiPayload.claimNo || "";
      const displayPolicyNo =
        cattleIntimationDetails?.policyNo || apiPayload.policyNo || "";
      const displayPolicyPeriod =
        policyPeriod || apiPayload.policyPeriod || "";
      const displayDateOfLoss = (
        formattedDateOfLoss ||
        apiPayload.dateOfLoss ||
        ""
      ).split(" at ")[0];
      const displayAssetDetail =
        cattleIntimationDetails?.assetDetail || apiPayload.assetDetail || "";

        const displayedSurveyPhoto =
  manualPhotoOverride || surveyPhoto;
      return (
        <>
          <style>{`
        /* Google Fonts Import */
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&family=Roboto+Condensed:wght@300;400;500;700&family=Inter:wght@400;500;600;700&display=swap');\n        
        .cover-page-container {
          font-family: 'Roboto Condensed', system-ui, -apple-system, sans-serif;
          width: 210mm;
          height: 297mm;
          position: relative;
          background: white;
          display: grid;
          grid-template-columns: 157mm 3mm 50mm;
          overflow: hidden;
        }

        /* Theme-based CSS variables */
        .cover-page-container {
          --primary-color: ${theme.primary};
          --secondary-color: ${theme.secondary};
          --dark-secondary: ${theme.darkSecondary};
          --dark-gray: #333333;
          --medium-gray: #666666;
          --light-gray: #f5f5f5;
          --border-gray: #cccccc;
          --white: #ffffff;
          --black: #000000;
          --maroon: #8b0000;
        }

        /* Print-friendly pattern overlay */
        ${
          printFriendlyMode
            ? `
        .yellow-vertical-bar::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: ${getPatterns(theme.primary)[selectedPattern]};
          background-color: rgba(255, 255, 255, 0.95);
          pointer-events: none;
          z-index: 1;
        }
        
        .yellow-vertical-bar > * {
          position: relative;
          z-index: 2;
        }
        `
            : ""
        }

        /* Left column */
/* 1. Reduce bottom padding so content can go closer to the edge */
.left-column {
  padding: 8mm 6mm 3mm 8mm;   /* changed bottom from 14mm/8mm -> 3mm */
  position: relative;
  background: white;
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

        /* Grey vertical bar */
        .grey-vertical-bar {
          background: linear-gradient(to bottom, #e0e0e0 0%, #d0d0d0 100%);
          width: 3mm;
          height: 100%;
        }

        /* Yellow vertical bar */
        .yellow-vertical-bar {
          background: linear-gradient(135deg, var(--secondary-color) 0%, var(--dark-secondary) 100%);
          padding: 10mm 3mm 0 3mm;
          display: flex;
          flex-direction: column;
          position: relative;
          overflow: hidden;
        }

        /* Divider lines */
        .divider-line {
          position: absolute;
          left: 157mm;
          top: 0;
          bottom: 0;
          width: 1.2mm;
          background: linear-gradient(to bottom, var(--black) 0%, #444 50%, var(--black) 100%);
          z-index: 5;
        }

        .divider-gap {
          position: absolute;
          left: 157mm;
          top: 50%;
          transform: translateY(-50%);
          width: 1.2mm;
          height: 20mm;
          background: var(--white);
          z-index: 6;
          border-radius: 0 1mm 1mm 0;
        }

        /* Typography */
        .consideration-text {
          font-size: 3mm;
          color: var(--medium-gray);
          font-style: italic;
          margin-bottom: 1.2mm;
        }

        .company-name {
          font-family: 'Montserrat', sans-serif;
          font-size: 5.2mm;
          font-weight: 800;
          color: var(--primary-color);
          margin-bottom: 0.8mm;
          text-transform: uppercase;
          line-height: 1.1;
        }

        .company-address {
          font-size: 3.88mm;
          color: var(--medium-gray);
          line-height: 1.3;
          max-width: 143mm;
          margin-bottom: 1mm;
          word-wrap: break-word;
          overflow-wrap: break-word;
        }

        .separator-line {
          width: 42mm;
          height: 0.6mm;
          background: linear-gradient(to right, var(--primary-color) 0%, var(--secondary-color) 100%);
          margin: 2mm 0 2.5mm 0;
          border-radius: 1mm;
        }

        /* Claim details */
        .claim-details {
          margin-bottom: 2mm;
          display: flex;
          flex-direction: column;
          gap: 1.2mm;
          padding-bottom: 2mm;
          margin-top: 3mm;
        }

        .claim-row {
          font-size: 3.2mm;
          line-height: 1.4;
          display: flex;
          align-items: center;
        }

        .claim-label {
          font-weight: 800 !important;
          color: #0f2b48 !important;              
          width: 24mm !important;
          min-width: 24mm !important;
          background: #f1f5f9 !important;         
          padding: 0.8mm 1.5mm !important;
          border-radius: 1mm !important;
          font-size: 3.3mm !important;
          display: inline-flex !important;
          align-items: center !important;
          border-right: 1px solid #cbd5e1 !important;
        }

        .claim-value {
          font-weight: 700;
          color: var(--black);
          padding: 0.8mm 1.5mm;
          background: var(--white);
          border-radius: 1mm;
          flex: 1;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
          font-size: 4.6mm;
          border: 1px solid rgba(0,0,0,0.05);
        }

        .claim-value.maroon-text {
          color: var(--maroon);
          font-weight: 800;
        }

        /* Insured section */
        .insured-section {
          margin-bottom: 3mm;
          text-align: center;
          padding: 1.5mm 0;
          background: linear-gradient(90deg, rgba(30, 58, 138, 0.05) 0%, rgba(245, 197, 24, 0.05) 100%);
          width: 143mm;
        }

        .insured-name {
          font-family: 'Montserrat', sans-serif;
          font-size: 4.5mm;
          font-weight: 700;
          color: var(--primary-color);
          margin-bottom: 0.8mm;
          text-transform: uppercase;
          letter-spacing: 0.1mm;
        }

        .insured-address, .insured-contact {
          font-size: 3.88mm;
          color: var(--medium-gray);
          line-height: 1.3;
        }

        /* Personal and bank details */
        .personal-details-grid {
          display: grid;
          grid-template-columns: 1fr 0.8fr;
          gap: 2.5mm;
          margin-bottom: 3mm;
          padding-bottom: 3mm;
          border-bottom: 1px solid var(--border-gray);
        }

        .personal-column {
          display: flex;
          flex-direction: column;
          gap: 1.2mm;
        }

        .personal-item {
          display: flex;
          font-size: 3mm;
          line-height: 1.3;
          align-items: center;
        }

        .personal-label {
          font-weight: 800 !important;
          color: #0f2b48 !important;
          width: 22mm !important;
          min-width: 22mm !important;
          padding: 0.6mm 1.2mm !important;
          border-radius: 1mm !important;
          background: #f1f5f9 !important;
          font-size: 3mm !important;
          display: inline-flex !important;
          align-items: center !important;
          border-right: 1px solid #cbd5e1 !important;
        }

        .personal-value {
          font-weight: 700;
          color: var(--black);
          flex: 1;
          padding: 0.6mm 1.2mm;
          border-radius: 1mm;
          background: var(--white);
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
          font-size: 4.6mm;
        }

        .bank-column {
          display: flex;
          flex-direction: column;
          gap: 0.5mm;
          padding: 1.2mm 1.5mm 1.2mm 1.2mm;
          background: linear-gradient(90deg, rgba(30, 58, 138, 0.05) 0%, rgba(245, 197, 24, 0.05) 100%);
          border-radius: 1mm 0 0 1mm;
          border-left: 2px solid var(--primary-color);
          width: 48mm;
          justify-content: center;
          margin-left: auto;
        }

        .bank-item {
          font-size: 4.2mm;
          line-height: 1.2;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .bank-name {
          font-weight: 700;
          color: var(--primary-color);
          font-size: 4.2mm;
        }

        /* Title section */
        .grey-bar-title {
          font-family: 'Montserrat', sans-serif;
          font-size: 5.2mm;
          font-weight: 800;
          color: var(--primary-color);
          text-transform: uppercase;
          padding: 1.5mm 0;
          text-align: center;
          width: 100%;
          letter-spacing: 0.1mm;
        }

        .year-in-front {
          position: absolute;
          right: -48mm;
          top: 50%;
          transform: translateY(-50%);
          font-family: 'Montserrat', sans-serif;
          font-size: 5.8mm;
          font-weight: 800;
          color: var(--primary-color);
          background: rgba(255, 255, 255, 0.4);
          padding: 1.2mm 4mm;
          border-radius: 1mm;
          backdrop-filter: blur(5px);
          border: 2px solid rgba(255, 255, 255, 0.3);
          z-index: 10;
          box-shadow: 0 4px 8px rgba(0,0,0,0.08);
        }

        /* Photo container — strictly fixed box, never grows or shrinks */
.photo-container {
  width: 143mm;
  height: 88mm;
  min-height: 88mm;
  max-height: 88mm;
  flex: 0 0 88mm;
  border: 1.5px solid var(--border-gray);
  margin: 0 0 2mm 0;
  position: relative;
  overflow: hidden;
  background: #f8f8f8;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 2mm;
  cursor: pointer;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08);
  box-sizing: border-box;
}

.photo-image {
  width: 100%;
  height: 100%;
  object-fit: contain;    /* Change to 'cover' if you want no empty sidebars */
  display: block;
}

        .photo-placeholder {
          text-align: center;
          color: var(--medium-gray);
          font-size: 3.2mm;
        }

        .task-company-name {
          font-family: 'Montserrat', sans-serif;
          font-size: 5.5mm;
          font-weight: 700;
          margin-bottom: 0.6mm;
          color: var(--primary-color);
          letter-spacing: 0.1mm;
        }

        .company-details {
          font-weight: 500;
          color: var(--dark-gray);
        }

        .company-details strong {
          color: var(--primary-color);
          font-weight: 600;
        }

        /* Copyright notice */
        .copyright-notice {
          position: absolute;
          bottom: 5mm;
          left: 8mm;
          display: flex;
          align-items: center;
          gap: 1.5mm;
          font-size: 2.2mm;
          color: var(--medium-gray);
        }

        .copyright-logo {
          width: 6mm;
          height: 6mm;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--primary-color);
          color: white;
          border-radius: 1mm;
          font-weight: 700;
          font-size: 3mm;
          font-family: 'Montserrat', sans-serif;
        }

        .copyright-text {
          font-style: italic;
          opacity: 0.8;
        }

        .copyright-text strong {
          color: var(--primary-color);
          font-weight: 600;
        }

        /* Yellow bar elements */
        .logo-container {
          width: 42mm;
          height: 42mm;
          display: flex;
          align-items: center;
          justify-content: center;
          background: white;
          border-radius: 2mm;
          padding: 0;
          border: none;
          cursor: pointer;
          box-shadow: 0 4px 8px rgba(0,0,0,0.08);
          margin: 0 auto;
          position: relative;
          overflow: hidden;
        }

        .identical-logo-container {
          margin-top: 10mm;
        }

        .broker-name-input {
          width: 42mm;
          margin: 1mm auto 0;
          background: transparent;
          border: none;
          border-bottom: 1px solid rgba(255, 255, 255, 0.5);
          padding: 1.5mm 0;
          font-size: 3.2mm;
          color: var(--dark-gray);
          text-align: center;
          outline: none;
        }

        .broker-name-input:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .broker-name-input:enabled {
          cursor: text;
          border-bottom-color: rgba(255, 255, 255, 0.8);
        }

        .broker-name-input::placeholder {
          color: rgba(51, 51, 51, 0.5);
        }

        .year-qr-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-top: auto;
          width: 100%;
          position: relative;
          top: -76.2mm;
        }

        .year-container-in-yellow {
          font-family: 'Montserrat', sans-serif;
          font-size: 6mm;
          font-weight: 800;
          color: var(--primary-color);
          background: rgba(255, 255, 255, 0.4);
          padding: 1.5mm 5mm;
          border-radius: 2mm;
          backdrop-filter: blur(5px);
          border: 2px solid rgba(255, 255, 255, 0.3);
          box-shadow: 0 4px 8px rgba(0,0,0,0.08);
          margin-bottom: 3mm;
        }

        .qr-container {
  width: 42mm;
  height: 42mm;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 2mm;
  box-shadow: 0 4px 8px rgba(0,0,0,0.08);
  padding: 3mm;
  border: none;
  cursor: pointer;
  margin-bottom: 3mm;
  overflow: hidden;
}

        .qr-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          border-radius: 0;
        }

        .task-logo-container {
          width: 35mm;
          height: 35mm;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--maroon);
          border-radius: 2mm;
          padding: 0;
          cursor: pointer;
          box-shadow: 0 4px 8px rgba(0,0,0,0.08);
          border: none;
          position: absolute;
          bottom: 8mm;
          left: 50%;
          transform: translateX(-50%);
          overflow: hidden;
        }

        .logo-img {
          max-width: 100%;
          max-height: 100%;
          width: auto;
          height: auto;
          object-fit: contain;
          border-radius: 0;
          padding: 2mm;
        }

        .logo-container.dragging {
          border: 2px dashed var(--primary-color);
          background: rgba(30, 58, 138, 0.05);
        }

        .dummy-logo {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          font-family: 'Montserrat', sans-serif;
          font-weight: 700;
          color: var(--primary-color);
          padding: 1.5mm;
        }

/* Remove flex pushing — let spacer stay empty */
.content-spacer {
  display: none;
}

/* Lock company info strictly at the bottom of the left column (above copyright) */
.task-company-info {
  position: absolute;
  bottom: 3mm;       /* lowered from 10mm -> 5mm (try 3mm if you want it even closer to the edge) */
  left: 8mm;
  width: 143mm;
  text-align: center;
  font-size: 3.4mm;
  color: var(--medium-gray);
  line-height: 1.3;
  padding: 0;
  box-sizing: border-box;
}

        /* Hidden file inputs */
        .hidden-input {
          display: none;
        }

        /* Print styles - Perfect A4 Replica */
        @media print {
          body {
            width: 210mm !important;
            height: 297mm !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          .cover-page-container {
            width: 210mm !important;
            height: 297mm !important;
            box-shadow: none !important;
            page-break-inside: avoid !important;
            page-break-after: avoid !important;
          }

          .broker-name-input {
            border: none !important;
            background: transparent !important;
          }

          .photo-placeholder {
            display: none !important;
          }

          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .yellow-vertical-bar,
          .grey-vertical-bar,
          .task-logo-container,
          .bank-column,
          .insured-section,
          .personal-label,
          .claim-label,
          .separator-line,
          .divider-line,
          .divider-gap {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .left-column::before {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

        }
      `}</style>

          {/* Hidden file inputs */}
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            className="hidden-input"
            onChange={handleImageChange}
            disabled={readOnly}
          />
          <input
            ref={insuranceLogoInputRef}
            type="file"
            accept="image/*"
            className="hidden-input"
            onChange={(e) =>
              e.target.files &&
              handleImageUpload(e.target.files[0], setInsuranceLogo)
            }
          />
          <input
            ref={identicalLogoInputRef}
            type="file"
            accept="image/*"
            className="hidden-input"
            onChange={(e) =>
              e.target.files &&
              handleImageUpload(e.target.files[0], setIdenticalLogo)
            }
          />
          <input
            ref={taskLogoInputRef}
            type="file"
            accept="image/*"
            className="hidden-input"
            onChange={(e) =>
              e.target.files &&
              handleImageUpload(e.target.files[0], setTaskLogo)
            }
          />
          <input
            ref={qrInputRef}
            type="file"
            accept="image/*"
            className="hidden-input"
            onChange={(e) =>
              e.target.files && handleImageUpload(e.target.files[0], setQrCode)
            }
          />

          {/* A4 Page Container */}
          <div className="cover-page-container">
            {/* Divider lines */}
            <div className="divider-line"></div>
            <div className="divider-gap"></div>

            {/* Left Column */}
            <div className="left-column">
              {/* Header */}
              <div className="header-section">
                <div className="consideration-text">
                  {apiPayload.considerationText}
                </div>
                <div className="company-name">
  {apiPayload.insuranceCompanyName}
</div>

<div className="company-address">
  {apiPayload.insuranceCompanyAddress}
</div>
                <div className="separator-line"></div>
              </div>

              {/* Claim Details */}
              <div className="claim-details">
                <div className="claim-row">
                  <span className="claim-label">Claim No:</span>
              <span className="claim-value maroon-text">
                {displayClaimNo}
              </span>
                </div>
                <div className="claim-row">
                  <span className="claim-label">Policy No:</span>
                  <span className="claim-value">{displayPolicyNo}</span>
                </div>
                <div className="claim-row">
                  <span className="claim-label">Period:</span>
                  <span className="claim-value">{displayPolicyPeriod}</span>
                </div>
                <div className="claim-row">
                  <span className="claim-label">Date of Loss:</span>
              <span className="claim-value maroon-text">
                {displayDateOfLoss}
              </span>
                </div>
                <div className="claim-row">
                  <span className="claim-label">Asset-Detail:</span>
              <span className="claim-value maroon-text">
                {displayAssetDetail}
              </span>
                </div>
              </div>

              {/* Insured Information */}
              <div className="insured-section">
                <div className="insured-name">{apiPayload.insuredName}</div>
                <div className="insured-address">
                  Add: {apiPayload.insuredAddress}
                </div>
                <div className="insured-contact">
                  Email: {apiPayload.insuredEmail} | Contact:{" "}
                  {apiPayload.insuredContact}
                </div>
              </div>

              {/* Personal and Bank Details */}
              <div className="personal-details-grid">
                <div
                  className="personal-column"
                  style={{ width: "100%", maxWidth: "100%" }}
                >
                  <div className="personal-item" style={{ width: "100%" }}>
                    <span className="personal-label">Legal Name:</span>
                    <span
                      className="personal-value"
                      style={{ minWidth: "65mm", flex: "auto" }}
                    >
                      {apiPayload.legalName}
                    </span>
                  </div>
                  <div className="personal-item" style={{ width: "100%" }}>
                    <span className="personal-label">AADHAR:</span>
                    <span className="personal-value">{apiPayload.aadhar}</span>
                  </div>
                  <div className="personal-item" style={{ width: "100%" }}>
                    <span className="personal-label">PAN:</span>
                    <span className="personal-value">{apiPayload.pan}</span>
                  </div>
                </div>

                <div
                  className="bank-column"
                  style={{ marginLeft: "auto", marginRight: 0, width: "48mm" }}
                >
                  <div className="bank-item bank-name">
                    {apiPayload.bankName}
                  </div>
                  <div className="bank-item">
                    A/c No.: {apiPayload.accountNumber}
                  </div>
                  <div className="bank-item">IFSC: {apiPayload.ifsc}</div>
                </div>
              </div>

              {/* Title Section */}
              <div
                className="grey-bar-container"
                style={{ position: "relative", marginBottom: "3mm" }}
              >
                <div className="grey-bar-title">
                  {" "}
                  {titleMap[nonMotorType || ""] ||
                (effectiveCattleIntimationGenId ? titleMap.cattle : "Select Insurance Type")}
                </div>
                <div className="year-in-front">{apiPayload.reportYear}</div>
              </div>
              {/* Photo Section */}
<div
  className="photo-container"
  onClick={
    !readOnly ? () => photoInputRef.current?.click() : undefined
  }
>
  {displayedSurveyPhoto ? (
    <img
      src={displayedSurveyPhoto}
      alt="Survey"
      className="photo-image"
      style={{
        width: "100%",
        height: "100%",
        objectFit: "contain",
        display: "block",
      }}
    />
  ) : (
    <div className="photo-placeholder">
      <div style={{ marginBottom: "1.5mm", fontSize: "6mm" }}>
        📷
      </div>

      <div style={{ fontWeight: 600, marginBottom: "1mm" }}>
        Survey Photo
      </div>

      <div style={{ fontSize: "2.5mm", marginTop: "0.8mm" }}>
        Drag & drop or click to upload
        <br />
        <span style={{ fontSize: "2.2mm" }}>
          Max size: 5MB • Formats: JPG, PNG, WebP
        </span>
      </div>
    </div>
  )}
</div>

              {/* Spacer */}
              <div className="content-spacer"></div>

              {/* Task Company Info */}
              <div className="task-company-info">
                <div className="task-company-name">
                  {apiPayload.taskCompanyName}
                </div>
                <div className="company-details">
                  <strong>{apiPayload.taskCompanyTitle}</strong>
                  <br />
                  {apiPayload.taskIRDALicense}
                  <br />
                  Off: {apiPayload.taskOfficeAddress}
                  <br />
                  {apiPayload.taskContactNumbers}
                </div>
              </div>

              {/* Copyright Notice */}
              <div className="copyright-notice">
                <div className="copyright-logo">SM</div>
                <div className="copyright-text">
                  © Copyright <strong>{apiPayload.copyrightYear}</strong> by{" "}
                  {apiPayload.copyrightCompany}
                </div>
              </div>
            </div>

            {/* Grey Vertical Bar */}
            <div className="grey-vertical-bar"></div>

            {/* Yellow Vertical Bar */}
            <div className="yellow-vertical-bar">
              <div
                className="yellow-bar-content"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                  position: "relative",
                }}
              >
               {/* Company Logo - Display from Company Registration */}
<div className="logo-container">
  {coverNonMotorType?.toLowerCase() === "fire" ? (
    <div
      className="dummy-logo"
      style={{
        background: "linear-gradient(135deg, #0a2a5a 0%, #1e4f91 100%)",
        color: "white",
        borderRadius: "1mm",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "2mm",
        fontWeight: 700,
        fontSize: "4mm",
        letterSpacing: "0.3mm",
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
      }}
    >
      {companyRegistration.fullName || "SURVEY COMPANY"}
    </div>
  ) : companyRegistration.logoBase64 || fetchedCompanyLogo ? (
    <img
      src={(() => {
        const logo =
          companyRegistration.logoBase64 || fetchedCompanyLogo || "";
        return logo.startsWith("data:image")
          ? logo
          : `data:image/png;base64,${logo}`;
      })()}
      alt="Company Logo"
      className="logo-img"
    />
  ) : (
    <div
      className="dummy-logo"
      style={{
        background: "linear-gradient(135deg, #1e3a8a 0%, #2d4da0 100%)",
        color: "white",
        borderRadius: "1mm",
      }}
    >
      <div style={{ fontSize: "4mm", fontWeight: 700 }}>
        {companyRegistration.fullName || "COMPANY LOGO"}
      </div>
      <div style={{ fontSize: "2mm", marginTop: "1mm" }}>
        No Logo Available
      </div>
    </div>
  )}
</div>
                {qrCodeDataUrl && (
                  <div className="qr-container" style={{ marginTop: "10mm" }}>
                    <img
                      src={qrCodeDataUrl}
                      alt="QR Code - PhotoWizard View"
                      className="qr-img"
                    />
                  </div>
                )}
              </div>

              {/* Task Logo - Commented out for now */}
              {/* <div
            className={`task-logo-container ${isDraggingTask ? 'dragging' : ''}`}
            onClick={() => taskLogoInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDragEnter={(e) => handleDragEnter(e, setIsDraggingTask)}
            onDragLeave={(e) => handleDragLeave(e, setIsDraggingTask)}
            onDrop={(e) => handleDrop(e, setTaskLogo, setIsDraggingTask)}
          >
            {taskLogo ? (
              <img src={taskLogo} alt="Task Logo" className="logo-img" />
            ) : (
              <div className="dummy-logo" style={{ color: 'white' }}>
                <div style={{ fontSize: '7mm', marginBottom: '1mm' }}>TASK</div>
                <div style={{ fontSize: '2.5mm', opacity: 0.9 }}>INSURANCE</div>
                <div style={{ fontSize: '2mm', marginTop: '1.5mm', opacity: 0.7 }}>Drag & drop or click</div>
              </div>
            )}
          </div> */}
            </div>
          </div>
        </>
      );
    },
  ),
);

CoverPage.displayName = "CoverPage";

export default CoverPage;
