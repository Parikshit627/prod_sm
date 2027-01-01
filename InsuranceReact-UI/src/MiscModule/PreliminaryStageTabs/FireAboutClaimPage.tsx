import React from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
console.log("FireAboutClaimPage Loaded");
import {
  aboutClaimFieldData,
  type AboutClaimFieldData,
} from "../../MISC_DUMMY_DATA/AboutClaimPageDummyData";
import { letterheadJsonData } from "../../MISC_DUMMY_DATA/letterheadJsonDummy";
import QRCode from "qrcode";
import { RootState } from "../../store/store";
import {
  selectPolicyPeriod,
  selectFormattedDateOfIntimation,
  selectFormattedDateOfLoss,
} from "../../store/selectors/miscIntimationSelectors";
import { generatePdfFromElement } from "../helperFunction/pdfGenerator";
import { shortcutSwapper } from "../helperFunction/shortcutSwapper";
import { formatLicenseValidity } from "../helperFunction/dateFormatters";
import { buildOfficeAddress } from "../helperFunction/companyHelpers";
import {
  miscEngineeringService,
  EngineeringFieldSurveyData,
} from "../services/misc-engineering-service"; //Abhi
import { fireSurveyService } from "../services/fire-survey-service";
import {
  mapFireAnswersToPrefill,
  overlayNonEmpty,
} from "../helperFunction/fireFieldSurveyPrefill";
/**
 * Interface for letterhead dynamic data
 * This data will be used to replace placeholders in the letterhead HTML
 */
interface LetterheadDynamicData {
  name: string;
  title: string;
  serviceType: string;
  licenseNumber: string;
  licenseValidity: string;
  registeredOffice: string;
  mobile: string;
  email: string;
  website?: string;
}

interface FireAboutClaimPageProps {
  fieldData?: AboutClaimFieldData;
  currentFocusedElement: HTMLElement | null;
  onFocus: (element: HTMLElement) => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFormatUpdate: () => void;
  surveyId?: string;
  readOnly?: boolean;
}

export interface FireAboutClaimPageRef {
  generatePdfBase64: () => Promise<string>;
}

const FireAboutClaimPage: React.FC<FireAboutClaimPageProps> = React.memo(
  React.forwardRef<FireAboutClaimPageRef, FireAboutClaimPageProps>(
    (
      {
        fieldData = aboutClaimFieldData,
        onFocus,
        onFieldChange,
        onFormatUpdate,
        surveyId,
        readOnly = false,
      },
      ref,
    ) => {
      const { refNo } = useParams<{ refNo: string }>();
      const decodedRefNo = refNo ? decodeURIComponent(refNo) : "";

      const [letterheadHtml, setLetterheadHtml] = React.useState("");
      //Abhi
      const [engineeringFieldSurveyData, setEngineeringFieldSurveyData] =
        React.useState<EngineeringFieldSurveyData | null>(null);
      const [fireSurveyPrefill, setFireSurveyPrefill] = React.useState<
        Record<string, string>
      >({});

      // Get Redux state data
      const cattleIntimationDetails = useSelector(
        (state: RootState) =>
          state?.miscIntimation?.cattleIntimationDetails || null,
      );
      const incidentFormData = useSelector(
        (state: RootState) => state?.incidentDetail?.formData || null,
      );
      const selectedCase = useSelector(
        (state: RootState) => state.selectedCase.selectedCase,
      );

      const companyRegistration = useSelector(
        (state: RootState) => state.companyRegistration,
      );

      const companyGenId = useSelector(
        (state: RootState) =>
          state?.miscIntimation?.cattleIntimationDetails?.metaData
            ?.companyGenId || "",
      );

      const policyPeriod = useSelector(selectPolicyPeriod); // Use selector for formatted policy period
      const formattedDateOfIntimation = useSelector(
        selectFormattedDateOfIntimation,
      ); // Use selector for formatted date of intimation
      const formattedDateOfLoss = useSelector(selectFormattedDateOfLoss);
      const preambleIntimationDate = formattedDateOfIntimation //abhi
        ? formattedDateOfIntimation.replace(/\//g, ".")
        : "";

      console.log("[FireAboutClaimPage] Component rendering");
      console.log("[FireAboutClaimPage] Survey ID from URL:", surveyId);
      console.log(
        "[FireAboutClaimPage] Cattle Intimation Details from Redux:",
        cattleIntimationDetails,
      );
      console.log(
        "[FireAboutClaimPage] Incident Form Data from Redux:",
        incidentFormData,
      );
      console.log(
        "[FireAboutClaimPage] Company Registration from Redux:",
        companyRegistration,
      );
      console.log(
        "[FireAboutClaimPage] Policy Period from Redux:",
        policyPeriod,
      );
      console.log(
        "[FireAboutClaimPage] Formatted Date of Intimation from Redux:",
        formattedDateOfIntimation,
      );

      React.useImperativeHandle(ref, () => ({
        generatePdfBase64: async () => {
          console.log(
            "[FireAboutClaimPage] === PDF GENERATION START (Safe Clone) ===",
          );

          const container = document.querySelector('[data-tab="about-claim"]');
          if (!container) {
            throw new Error("About Claim container not found");
          }

          // Off-screen holder keeps the captured A4 wrapper itself in normal flow
          // so HTML -> PDF (Playwright) renders it on the page instead of blank.
          const holder = document.createElement("div");
          holder.style.position = "fixed";
          holder.style.top = "-10000px";
          holder.style.left = "-10000px";
          holder.style.width = "210mm";
          holder.style.height = "297mm";
          holder.style.overflow = "hidden";
          holder.style.pointerEvents = "none";

          // Create A4 wrapper with 17mm margins for the content
          const wrapper = document.createElement("div");
          wrapper.style.position = "static";
          wrapper.style.width = "210mm";
          wrapper.style.height = "297mm";
          wrapper.style.backgroundColor = "#ffffff";
          wrapper.style.display = "flex";
          wrapper.style.justifyContent = "center";
          wrapper.style.alignItems = "flex-start";
          wrapper.style.boxSizing = "border-box";
          wrapper.style.overflow = "hidden";
          
          // Clone container off-screen
          const clone = container.cloneNode(true) as HTMLElement;
          clone.style.position = "static";
          clone.style.width = "176mm";
          clone.style.height = "auto";
          clone.style.backgroundColor = "transparent";

          // Fix disclaimer wrapping in PDF (same as Engineering)
          const disclaimer = clone.querySelector<HTMLElement>(
            '[data-pdf-disclaimer="true"]',
          );
          if (disclaimer) {
            disclaimer.style.fontSize = "9pt";
            disclaimer.style.lineHeight = "1.15";
            disclaimer.style.whiteSpace = "nowrap";
            disclaimer.style.overflow = "visible";
            disclaimer.style.width = "100%";
            disclaimer.style.boxSizing = "border-box";
          }

          // Prevent inner overflow clipping and tighten table cell height for 1-page A4 fit
          const innerDiv = clone.querySelector<HTMLElement>("fieldset > div");
          if (innerDiv) {
            innerDiv.style.height = "auto";
            innerDiv.style.overflow = "visible";
          }
          clone.querySelectorAll<HTMLElement>("table").forEach((tbl) => {
            tbl.style.marginBottom = "4px";
          });
          clone.querySelectorAll<HTMLElement>("td").forEach((td) => {
            td.style.paddingTop = "1px";
            td.style.paddingBottom = "1px";
            td.style.lineHeight = "1.15";
          });

          wrapper.appendChild(clone);
          holder.appendChild(wrapper);
          document.body.appendChild(holder);

          try {
            const result = await generatePdfFromElement({
              element: wrapper,
              scale: 2,
              quality: 0.95,
              margins: { top: 0, right: 0, bottom: 0, left: 0 },
              orientation: "p",
              format: "a4",
              enableLogging: true,
              logPrefix: "[FireAboutClaimPage]",
              fitToWidth: true,
            });

            console.log(
              "[FireAboutClaimPage] PDF generation completed using helper function",
            );
            console.log("[FireAboutClaimPage] Result:", {
              fileSizeKB: result.fileSizeKB,
              fileSizeMB: result.fileSizeMB,
              pageCount: result.pageCount,
            });
            console.log("[FireAboutClaimPage] === PDF GENERATION COMPLETE ===");

            return result.base64;
          } finally {
            if (holder.parentNode) holder.parentNode.removeChild(holder);
          }
        },
      }));
      const editableProps = {
        contentEditable: !readOnly,
        suppressContentEditableWarning: true,
      };
      // Get current date in DD/MM/YYYY format
      const getCurrentDate = (): string => {
        const now = new Date();
        const day = String(now.getDate()).padStart(2, "0");
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const year = now.getFullYear();
        const formatted = `${day}/${month}/${year}`;
        console.log("[FireAboutClaimPage] Current date formatted:", formatted);
        return formatted;
      };

      // Use surveyId from URL, fallback to letterhead data
      // Use surveyId from URL parameter (decoded refNo), fallback to surveyId prop, then default
      const referenceNumber =
        decodedRefNo || surveyId || letterheadJsonData.data.referenceNo;
      const reportDate = getCurrentDate();

      // Merge Redux data with field data - Priority: GET API (fieldData prop) > Redux > default
      const mergedFieldData: AboutClaimFieldData = React.useMemo(() => {
        console.log("[FireAboutClaimPage] Creating merged field data");
        console.log(
          "[FireAboutClaimPage] Priority: GET API (fieldData prop) > Redux state > default",
        );

        const merged = { ...aboutClaimFieldData }; // Start with default data
      if (!merged["report-title"] || /cattle/i.test(String(merged["report-title"]))) {
        merged["report-title"] = "FIRE LOSS SURVEY REPORT";
      }

        // First, apply Redux data if available (lower priority - fallback)
        if (cattleIntimationDetails) {
          console.log(
            "[FireAboutClaimPage] Using cattle intimation details from Redux",
          );

          // 1. Deputing Office
          if (cattleIntimationDetails.insurerName) {
            merged["deputing-office"] = cattleIntimationDetails.insurerName;
            console.log(
              "[FireAboutClaimPage] Set deputing-office from Redux:",
              cattleIntimationDetails.insurerName,
            );
          }

          // 2. Address (Deputing Office Address)
          if (cattleIntimationDetails.deputingAddress) {
            merged["deputing-office-address"] =
              cattleIntimationDetails.deputingAddress;
            console.log(
              "[FireAboutClaimPage] Set deputing-office-address from Redux:",
              cattleIntimationDetails.deputingAddress,
            );
          }

          // 3. Underwriting Office
          if (cattleIntimationDetails.underwritingOfficeName) {
            merged["underwriting-office"] =
              cattleIntimationDetails.underwritingOfficeName;
            console.log(
              "[FireAboutClaimPage] Set underwriting-office from Redux:",
              cattleIntimationDetails.underwritingOfficeName,
            );
          }

          // 5. Policy No
          if (cattleIntimationDetails.policyNo) {
            merged["policy-no"] = cattleIntimationDetails.policyNo;
            console.log(
              "[FireAboutClaimPage] Set policy-no from Redux:",
              cattleIntimationDetails.policyNo,
            );
          }

          // 6. Claim No
          if (cattleIntimationDetails.claimNo) {
            merged["claim-no"] = cattleIntimationDetails.claimNo;
            console.log(
              "[FireAboutClaimPage] Set claim-no from Redux:",
              cattleIntimationDetails.claimNo,
            );
          }

          // Date of Survey/Insp.
          if (cattleIntimationDetails?.dateSurvey) {
            const formattedDate = new Date(
              cattleIntimationDetails.dateSurvey,
            ).toLocaleDateString("en-GB");

            merged["date-survey"] = formattedDate;

            console.log(
              "[FireAboutClaimPage] Set Date of Survey from Intimation:",
              formattedDate,
            );
          }

          // Actual Time of Loss
          if (cattleIntimationDetails.lossTime) {
            merged["actual-time-loss"] = cattleIntimationDetails.lossTime;
            console.log(
              "[FireAboutClaimPage] Set actual-time-loss from Redux:",
              cattleIntimationDetails.lossTime,
            );
          }

          // Place of Loss
          if (cattleIntimationDetails.placeLoss) {
            merged["place-loss"] = cattleIntimationDetails.placeLoss;
            console.log(
              "[FireAboutClaimPage] Set place-loss from Redux:",
              cattleIntimationDetails.placeLoss,
            );
          }

          // ===== NEW: Fields from cattleIntimationDetails (intimationData) =====

          // Policy Holder - from insuredName
          if (cattleIntimationDetails.insuredName) {
            merged["policy-holder"] = cattleIntimationDetails.insuredName;
            console.log(
              "[FireAboutClaimPage] Set policy-holder from Redux (insuredName):",
              cattleIntimationDetails.insuredName,
            );
          }

          // Policy Holder Address - from insuredAddress
          if (cattleIntimationDetails.insuredAddress) {
            merged["policy-holder-address"] =
              cattleIntimationDetails.insuredAddress;
            console.log(
              "[FireAboutClaimPage] Set policy-holder-address from Redux (insuredAddress):",
              cattleIntimationDetails.insuredAddress,
            );
          }

          //  Date of Loss - from Intimation
          if (formattedDateOfLoss) {
            merged["loss-revealed-date"] = formattedDateOfLoss;

            console.log(
              "[FireAboutClaimPage] Set Date of Loss from formatted Intimation:",
              formattedDateOfLoss,
            );
          }

          // Date of Intimation Received - from formatted date of intimation selector
          if (formattedDateOfIntimation) {
            merged["intimation-received"] = formattedDateOfIntimation;
            console.log(
              "[FireAboutClaimPage] Set intimation-received from Redux (formatted dateIntimation):",
              formattedDateOfIntimation,
            );
          }
        }

        // ===== GET API DATA FIRST =====
        console.log("[FireAboutClaimPage] Merging fieldData from GET API");

        Object.keys(fieldData).forEach((key) => {
          const value = fieldData[key as keyof AboutClaimFieldData];

          if (
            value &&
            value !== aboutClaimFieldData[key as keyof AboutClaimFieldData]
          ) {
            merged[key as keyof AboutClaimFieldData] = value;

            console.log(
              "[FireAboutClaimPage] Set",
              key,
              "from GET API:",
              value,
            );
          }
        });

        // ===== NOW APPLY INCIDENT DETAIL REDUX DATA =====
        // Redux data should have higher priority than GET API

        // Use incident form data for policy type, endorsement, finance, and subject-matter
        if (incidentFormData) {
          console.log(
            "[FireAboutClaimPage] Using incident form data from Redux",
          );

          // 4. Type of Policy
          console.log(
            "[FireAboutClaimPage] Type of Policy from Redux:",
            incidentFormData?.policyType,
          );
          if (incidentFormData.policyType) {
            merged["policy-type"] = incidentFormData.policyType;
            console.log(
              "[FireAboutClaimPage] Set policy-type from Redux:",
              incidentFormData.policyType,
            );
          }

          // 7. Endorsement
          if (incidentFormData.endorsement) {
            merged["endorsement"] = incidentFormData.endorsement;
            console.log(
              "[FireAboutClaimPage] Set endorsement from Redux:",
              incidentFormData.endorsement,
            );
          }

          // E. Finance if any?
          if (incidentFormData.financeBank) {
            merged["finance"] = incidentFormData.financeBank;
            console.log(
              "[FireAboutClaimPage] Set finance from Redux:",
              incidentFormData.financeBank,
            );
          }

          // G. Representative at Survey
          if (incidentFormData.representativeAtSurvey) {
            merged["representative-survey"] =
              incidentFormData.representativeAtSurvey;
            console.log(
              "[FireAboutClaimPage] Set representative-survey from Redux:",
              incidentFormData.representativeAtSurvey,
            );
          }

          // H. Deputation
          if (incidentFormData.deputation) {
            merged["deputation"] = incidentFormData.deputation;

            console.log(
              "[FireAboutClaimPage] Set deputation from Redux:",
              incidentFormData.deputation,
            );
          }

          // I. Nature of Loss
          if (incidentFormData.natureOfLoss) {
            merged["nature-loss"] = incidentFormData.natureOfLoss;

            console.log(
              "[FireAboutClaimPage] Set nature-of-loss from Redux:",
              incidentFormData.natureOfLoss,
            );
          }
        }

        // ============================================================
        // ENGINEERING FIELD SURVEY → ABOUT CLAIM
        // ============================================================

        if (engineeringFieldSurveyData) {
          // Sum Insured
          if (engineeringFieldSurveyData.sumInsuredPolicy) {
            merged["sum-insured"] = engineeringFieldSurveyData.sumInsuredPolicy;

            console.log(
              "[FireAboutClaimPage] Set Sum Insured from Field Survey:",
              engineeringFieldSurveyData.sumInsuredPolicy,
            );
          }

          // Relevant (SI)
          if (engineeringFieldSurveyData.affectedItemSumInsured) {
            merged["relevant-si"] =
              engineeringFieldSurveyData.affectedItemSumInsured;

            console.log(
              "[FireAboutClaimPage] Set Relevant (SI) from Field Survey:",
              engineeringFieldSurveyData.affectedItemSumInsured,
            );
          }

          // Sr. No.

          if (engineeringFieldSurveyData.assetNumberSchedule) {
            merged["proposal-asset-sr-no"] = String(
              engineeringFieldSurveyData.assetNumberSchedule,
            );

            console.log(
              "[FireAboutClaimPage] Set Sr. No. from Field Survey:",
              engineeringFieldSurveyData.assetNumberSchedule,
            );
          }

          // Person -
          if (engineeringFieldSurveyData?.nameOfPersonOperating) {
            merged["person-loss"] =
              engineeringFieldSurveyData.nameOfPersonOperating;

            console.log(
              "[FireAboutClaimPage] Set person-loss from Field Survey:",
              engineeringFieldSurveyData.nameOfPersonOperating,
            );
          }
          // Subject Matter - from Engineering Field Survey
          if (engineeringFieldSurveyData.descriptionOfMachineEquipment) {
            merged["subject-matter"] =
              engineeringFieldSurveyData.descriptionOfMachineEquipment;

            console.log(
              "[FireAboutClaimPage] Set subject-matter from Field Survey:",
              engineeringFieldSurveyData.descriptionOfMachineEquipment,
            );
          }
        }

        // Period - from formatted policy period selector
        if (policyPeriod) {
          merged["period"] = policyPeriod;
          console.log(
            "[FireAboutClaimPage] Set period from Redux (selectPolicyPeriod):",
            policyPeriod,
          );
        }

        Object.assign(merged, overlayNonEmpty(merged, fireSurveyPrefill));

        console.log("[FireAboutClaimPage] Final merged field data:", merged);
        return merged;
      }, [
        fieldData,
        cattleIntimationDetails,
        incidentFormData,
        selectedCase,
        policyPeriod,
        formattedDateOfIntimation,
        engineeringFieldSurveyData, //abhi
        fireSurveyPrefill,
      ]);
      React.useEffect(() => {
        Object.entries(mergedFieldData).forEach(([key, value]) => {
          if (value && value !== fieldData[key as keyof AboutClaimFieldData]) {
            onFieldChange(key, value);
          }
        });
      }, [mergedFieldData]);

      // Fetch Engineering Field Survey data
      React.useEffect(() => {
        const fetchEngineeringFieldSurvey = async () => {
          try {
            const intimationGenId =
              cattleIntimationDetails?.metaData?.cattleIntimationGenId;

            if (!intimationGenId) {
              console.log(
                "[FireAboutClaimPage] intimationGenId not available yet",
              );
              return;
            }

            console.log(
              "[FireAboutClaimPage] Fetching Engineering Field Survey:",
              intimationGenId,
            );

            const response = await fireSurveyService.getFieldSurvey(
              Number(intimationGenId),
            );

            console.log(
              "[FireAboutClaimPage] Fire field survey supplement response:",
              response,
            );

            const fieldSurveyData = (response as any)?.data?.payload;

            if (fieldSurveyData) {
              setEngineeringFieldSurveyData(fieldSurveyData);

              console.log(
                "[FireAboutClaimPage] Engineering Field Survey actual data loaded:",
                fieldSurveyData,
              );
            }
          } catch (error) {
            console.error(
              "[FireAboutClaimPage] Failed to fetch Engineering Field Survey:",
              error,
            );
          }
        };

        fetchEngineeringFieldSurvey();
      }, [cattleIntimationDetails]);

      React.useEffect(() => {
        const intimationGenId =
          cattleIntimationDetails?.metaData?.cattleIntimationGenId;
        if (!intimationGenId) return;
        let cancelled = false;
        fireSurveyService
          .getCaseByIntimation(Number(intimationGenId))
          .then((response) => {
            if (
              !cancelled &&
              response?.httpStatus === "OK" &&
              response.data?.answers
            ) {
              setFireSurveyPrefill(
                mapFireAnswersToPrefill(response.data.answers).claim,
              );
            }
          })
          .catch((error) => {
            console.warn(
              "[FireAboutClaimPage] Unable to load Fire survey prefill:",
              error,
            );
          });
        return () => {
          cancelled = true;
        };
      }, [cattleIntimationDetails]);

      // Generate QR code and inject into letterhead HTML
      React.useEffect(() => {
        console.log(
          "[FireAboutClaimPage] Generating QR code and injecting dynamic data into letterhead",
        );

        const generateDynamicLetterhead = async () => {
          try {
            console.log(
              "[FireAboutClaimPage] === LETTERHEAD DYNAMIC DATA INJECTION START ===",
            );

            // Step 1: Get dynamic letterhead data from Redux companyRegistration state (priority) and localStorage (fallback)
            const sanitizeName = (value: string | null) =>
              value
                ? value
                    .replace(
                      /\bSurveyors\s*(?:&|and)\s*Loss\s*Assessors\b/gi,
                      "",
                    )
                    .trim()
                : null;

            const letterheadData: LetterheadDynamicData = {
              // Name - Priority: Redux > localStorage > fallback
              name:
                sanitizeName(companyRegistration.fullName) ||
                sanitizeName(localStorage.getItem("fullName")) ||
                "NA",
              title: "Surveyors & Loss Assessors",

              serviceType:
                companyRegistration.service &&
                companyRegistration.service.length > 0
                  ? companyRegistration.service
                      .map((s) => s.toUpperCase())
                      .join(" | ")
                  : localStorage.getItem("service") || "MISCELLANEOUS",

              licenseNumber: companyRegistration.licenseNumber || "NA",
              licenseValidity:
                formatLicenseValidity(companyRegistration.licenseValidity) ||
                "NA",
              registeredOffice:
                buildOfficeAddress(companyRegistration, "[AboutClaimPage]") ||
                "NA",

              mobile: companyRegistration.phoneNo
                ? `+91${companyRegistration.phoneNo}`
                : localStorage.getItem("phoneNo")
                  ? `+91${localStorage.getItem("phoneNo")}`
                  : "NA",

              email:
                companyRegistration.emailId ||
                localStorage.getItem("emailId") ||
                localStorage.getItem("userName") ||
                "NA",

              website: " ",
            };

            console.log(
              "[FireAboutClaimPage] Letterhead dynamic data extracted:",
            );
            console.log("  - Name:", letterheadData.name);
            console.log("  - Title:", letterheadData.title);
            console.log("  - Service Type:", letterheadData.serviceType);
            console.log(
              "  - License:",
              letterheadData.licenseNumber,
              "Validity:",
              letterheadData.licenseValidity,
            );
            console.log(
              "  - Registered Office:",
              letterheadData.registeredOffice,
            );
            console.log("  - Mobile:", letterheadData.mobile);
            console.log("  - Email:", letterheadData.email);
            console.log("  - Website:", letterheadData.website);

            // Step 2: Generate QR code with proper URL
            // URL format: https://motosurvey.in/survey?assetNumber=CATTLE-TAG-8130&companyGenId=admin@allied.co.in&referenceNo=SM0012/ATLS/2026-27/131&insuranceGenId=46

            console.log(
              "[FireAboutClaimPage] Building QR code URL from multiple sources...",
            );

            // Determine base URL based on environment
            const isProduction =
              window.location.hostname.includes("surveymaster");
            const baseUrl = window.location.origin;

            console.log("[FireAboutClaimPage] Environment detection:");
            console.log("  - Hostname:", window.location.hostname);
            console.log("  - Is Production:", isProduction);
            console.log("  - Base URL:", baseUrl);

            // Get parameters from different sources
            // assetNumber - from cattleIntimationDetails (Redux)
            const assetNumber = cattleIntimationDetails?.assetDetail || "";
            console.log(
              "[FireAboutClaimPage] assetNumber from Redux:",
              assetNumber,
            );

            // companyGenId - from localStorage
            const companyGenId = localStorage.getItem("companyGenId") || "";
            console.log(
              "[FireAboutClaimPage] companyGenId from localStorage:",
              companyGenId,
            );

            // referenceNo - from URL parameter (decoded), surveyId prop, or cattleIntimationDetails (metaData)
            const referenceNo =
              decodedRefNo ||
              surveyId ||
              cattleIntimationDetails?.metaData?.referenceNo ||
              cattleIntimationDetails?.referenceNo ||
              "";
            console.log(
              "[FireAboutClaimPage] referenceNo from URL/Redux:",
              referenceNo,
            );

            // insuranceGenId - from cattleIntimationDetails or URL params
            // Try to get from URL first, then from Redux
            const urlParams = new URLSearchParams(window.location.search);
            const insuranceGenId =
              urlParams.get("cattleIntimationGenId") ||
              urlParams.get("insuranceGenId") ||
              cattleIntimationDetails?.metaData?.cattleIntimationGenId?.toString() ||
              "";
            console.log(
              "[FireAboutClaimPage] insuranceGenId from URL/Redux:",
              insuranceGenId,
            );

            // Build the QR code URL with environment-specific base URL
            const qrCodeUrl = `${baseUrl}/misc/photowizardView?assetNumber=${encodeURIComponent(assetNumber)}&companyGenId=${encodeURIComponent(companyGenId)}&referenceNo=${encodeURIComponent(referenceNo)}&insuranceGenId=${encodeURIComponent(insuranceGenId)}`;

            console.log("[FireAboutClaimPage] === QR CODE URL CONSTRUCTED ===");
            console.log("[FireAboutClaimPage] Final QR Code URL:", qrCodeUrl);
            console.log("[FireAboutClaimPage] URL Parameters:");
            console.log("  - assetNumber:", assetNumber);
            console.log("  - companyGenId:", companyGenId);
            console.log("  - referenceNo:", referenceNo);
            console.log("  - insuranceGenId:", insuranceGenId);

            const qrCodeDataUrl = await QRCode.toDataURL(qrCodeUrl, {
              width: 130,
              margin: 1,
              color: {
                dark: "#000000",
                light: "#FFFFFF",
              },
            });
            console.log(
              "[FireAboutClaimPage] ✓ QR Code generated successfully",
            );

            // Step 3: Start with original HTML
            let updatedHtml = letterheadJsonData.data.letterheadHtml;

            // Step 4: Replace QR code placeholder
            // The placeholder text is: <span ...>QR Code<br />(130x130px)</span>
            const qrPlaceholderRegex =
              /<span[^>]*>QR Code<br \/>\(130x130px\)<\/span>/i;
            const qrImageTag = `<img src="${qrCodeDataUrl}" alt="QR Code" style="width: 130px; height: 130px; display: block;" />`;

            console.log(
              "[FireAboutClaimPage] Attempting to replace QR code placeholder...",
            );
            console.log(
              "[FireAboutClaimPage] Placeholder regex:",
              qrPlaceholderRegex,
            );

            const beforeReplace = updatedHtml.includes("QR Code");
            updatedHtml = updatedHtml.replace(qrPlaceholderRegex, qrImageTag);
            const afterReplace = updatedHtml.includes("data:image/png;base64");

            console.log(
              "[FireAboutClaimPage] QR Code placeholder found before replace:",
              beforeReplace,
            );
            console.log(
              "[FireAboutClaimPage] QR Code image found after replace:",
              afterReplace,
            );

            if (afterReplace) {
              console.log(
                "[FireAboutClaimPage] ✓ QR Code injected successfully",
              );
            } else {
              console.error(
                "[FireAboutClaimPage] ✗ QR Code replacement failed - trying alternative method...",
              );
              // Alternative: try to find and replace with a simpler pattern
              updatedHtml = updatedHtml.replace(
                /QR Code<br \/>\(130x130px\)/i,
                qrImageTag,
              );
            }

            console.log(
              "[FireAboutClaimPage] QR Code image tag length:",
              qrImageTag.length,
            );

            // Step 5: Replace logo placeholder with company logo from Redux
            console.log(
              "[FireAboutClaimPage] Attempting to replace logo placeholder...",
            );

            const logoBase64 = companyRegistration.logoBase64;
            console.log(
              "[FireAboutClaimPage] Logo base64 available:",
              !!logoBase64,
            );
            console.log(
              "[FireAboutClaimPage] Logo base64 length:",
              logoBase64 ? logoBase64.length : 0,
            );

            if (logoBase64) {
              const logoPlaceholderRegex =
                /<span[^>]*>Company Logo<br \/>\(130x130px\)<\/span>/i;
              const logoImageTag = `
    <img
      src="data:image/png;base64,${logoBase64}"
      alt="Company Logo"
      style="
        width: 130px;
        height: 130px;
        display: block;
        object-fit: contain;
        border-radius: 4px;
      "
    />
  `;

              console.log(
                "[FireAboutClaimPage] Logo placeholder regex:",
                logoPlaceholderRegex,
              );

              const beforeLogoReplace = updatedHtml.includes("Company Logo");
              updatedHtml = updatedHtml.replace(
                logoPlaceholderRegex,
                logoImageTag,
              );
              const afterLogoReplace =
                updatedHtml.match(
                  /data:image\/png;base64.*Company Logo.*alt/i,
                ) === null &&
                updatedHtml.includes("Company Logo<br />") === false;

              console.log(
                "[FireAboutClaimPage] Logo placeholder found before replace:",
                beforeLogoReplace,
              );
              console.log(
                "[FireAboutClaimPage] Logo image injected (no placeholder remaining):",
                afterLogoReplace,
              );

              if (!beforeLogoReplace || afterLogoReplace) {
                console.log(
                  "[FireAboutClaimPage] ✓ Company logo injected successfully",
                );
              } else {
                console.error(
                  "[FireAboutClaimPage] ✗ Logo replacement failed - trying alternative method...",
                );
                updatedHtml = updatedHtml.replace(
                  /Company Logo<br \/>\(130x130px\)/i,
                  logoImageTag,
                );
              }
            } else {
              console.warn(
                "[FireAboutClaimPage] ⚠ No logo base64 data available in Redux - keeping placeholder",
              );
            }

            // Step 6: Replace dynamic data placeholders

            // Line 1 - Company/User Name
            console.log(
              '[FireAboutClaimPage] Replacing name: "COMPANY_NAME" → "' +
                letterheadData.name +
                '"',
            );
            updatedHtml = updatedHtml.replace(
              "COMPANY_NAME",
              letterheadData.name,
            );

            // Line 2 - Suffix/Title
            console.log(
              '[FireAboutClaimPage] Replacing title: "Surveyor & Loss Assessor" → "' +
                letterheadData.title +
                '"',
            );
            updatedHtml = updatedHtml.replace(
              /Surveyor & Loss Assessor/g,
              letterheadData.title,
            );

            // Line 3 - Service Type/Departments
            console.log(
              '[FireAboutClaimPage] Replacing service type: "MISCELLANEOUS" → "' +
                letterheadData.serviceType +
                '"',
            );
            updatedHtml = updatedHtml.replace(
              /MISCELLANEOUS/g,
              letterheadData.serviceType.toUpperCase(),
            );

            // Line 4 - IRDA License
            const licenseText = `${letterheadData.licenseNumber} Validity: ${letterheadData.licenseValidity}`;
            console.log(
              '[FireAboutClaimPage] Replacing license: "432432 Validity: December 9, 2025" → "' +
                licenseText +
                '"',
            );
            updatedHtml = updatedHtml.replace(
              "432432 Validity: December 9, 2025",
              licenseText,
            );

            // Line 5 - Registered Office Address
            console.log(
              '[FireAboutClaimPage] Replacing address: "Reg. Off: 126, Gate 10, Pocket 1, Jasola Vohar" → "Reg. Off: ' +
                letterheadData.registeredOffice +
                '"',
            );
            updatedHtml = updatedHtml.replace(
              "Reg. Off: 126, Gate 10, Pocket 1, Jasola Vohar",
              "Reg. Off: " + letterheadData.registeredOffice,
            );

            // Line 6 - Mobile Number
            console.log(
              '[FireAboutClaimPage] Replacing mobile: "Mob: +918448601233" → "Mob: ' +
                letterheadData.mobile +
                '"',
            );
            updatedHtml = updatedHtml.replace(
              "Mob: +918448601233",
              "Mob: " + letterheadData.mobile,
            );

            // Line 7 - Email
            console.log(
              '[FireAboutClaimPage] Replacing email: "Email: atazir2018@gmail.com" → "Email: ' +
                letterheadData.email +
                '"',
            );
            updatedHtml = updatedHtml.replace(
              "Email: atazir2018@gmail.com",
              "Email: " + letterheadData.email,
            );

            // Website (if exists)
            if (letterheadData.website) {
              console.log(
                '[FireAboutClaimPage] Replacing website: "www.yourwebsite.com" → "' +
                  letterheadData.website +
                  '"',
              );
              updatedHtml = updatedHtml.replace(
                "www.yourwebsite.com",
                letterheadData.website,
              );
            }

            console.log(
              "[FireAboutClaimPage] === ALL DYNAMIC DATA INJECTED SUCCESSFULLY ===",
            );
            setLetterheadHtml(updatedHtml);
          } catch (error) {
            console.error(
              "[FireAboutClaimPage] ✗ Error generating dynamic letterhead:",
              error,
            );
            // Fallback to original HTML if generation fails
            setLetterheadHtml(letterheadJsonData.data.letterheadHtml);
          }
        };

        generateDynamicLetterhead();
      }, [companyRegistration]);

      // Console log for debugging
      console.log(
        "FireAboutClaimPage: Rendering with letterhead data",
        letterheadJsonData,
      );

      const nonMotorType = useSelector(
        (state: any) => state.miscIntimation.nonMotorType,
      );
      console.log("[FireAboutClaimPage] Selected Case:", selectedCase);

      console.log(
        "[FireAboutClaimPage] Selected Case S.No.:",
        selectedCase?.sNo,
      );

      console.log("Selected Type:", nonMotorType);
      const titleMap: Record<string, string> = {
        fire: "FIRE LOSS SURVEY REPORT",
        cattle: "Misc.(Cattle) SURVEY REPORT",
        shopkeeper: "Misc.(ShopKeeper) SURVEY REPORT",
        burglary: "Misc.(Burglary) SURVEY REPORT",
        property: "Misc.(Property) SURVEY REPORT",
        liability: "Misc.(Liability) SURVEY REPORT",
        marine: "Misc.(Marine) SURVEY REPORT",
      };

      return (
        <div className="w-full h-full" data-tab="about-claim">
          <fieldset disabled={readOnly}>
            <div className="w-full h-full flex flex-col bg-white relative overflow-hidden">
              {/* CRITICAL: Inline Print Styles to Force Single Page */}
              <style
                dangerouslySetInnerHTML={{
                  __html: `
            @media print {
              /* Force A4 dimensions */
              @page {
                size: A4 portrait;
                margin: 0;
              }
              
              /* Lock body and HTML to exact A4 height */
              html, body {
                width: 210mm !important;
                height: 297mm !important;
                max-height: 297mm !important;
                overflow: hidden !important;
                margin: 0 !important;
                padding: 0 !important;
                background: white !important;
              }
              
              /* Force this component to stay within one page */
              [data-tab="about-claim"] {
                width: 100% !important;
                height: 297mm !important;
                max-height: 297mm !important;
                overflow: hidden !important;
                page-break-after: avoid !important;
                page-break-inside: avoid !important;
                position: relative !important;
              }
              
              /* Lock the inner container */
              [data-tab="about-claim"] > div {
                width: 100% !important;
                height: 297mm !important;
                max-height: 297mm !important;
                overflow: hidden !important;
                page-break-after: avoid !important;
                page-break-inside: avoid !important;
              }
              
              /* Prevent all child elements from causing page breaks */
              [data-tab="about-claim"] * {
                page-break-after: avoid !important;
                page-break-before: avoid !important;
                page-break-inside: avoid !important;
                orphans: 999 !important;
                widows: 999 !important;
              }
              
              /* Remove all backgrounds except content */
              * {
                background: transparent !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              
              /* Ensure tables don't cause breaks */
              table {
                page-break-inside: avoid !important;
              }
              
              /* Remove transitions and animations */
              * {
                transition: none !important;
                animation: none !important;
              }
              
              /* NUCLEAR OPTION: Force single page by cutting off overflow */
              body {
                position: relative !important;
                display: block !important;
              }
              
              /* Hide anything that might extend beyond page 1 */
              body::after {
                content: "";
                display: block;
                height: 0 !important;
                clear: both !important;
              }
            }
          `,
                }}
              />

              {/* Header Section */}
              <div className="mb-0">
                {/* Letter Head - Rendered from Backend HTML */}
                <div
                  className="w-full mb-0"
                  style={{
                    all: "initial",
                    display: "block",
                    width: "100%",
                    marginBottom: "0px",
                    height: "170px",
                    overflow: "hidden",
                  }}
                  dangerouslySetInnerHTML={{
                    __html: letterheadHtml,
                  }}
                />

                <div className="flex justify-between mb-1 text-[11pt] font-roboto-condensed">
                  <div>{referenceNumber}</div>
                  <div>Dated: {reportDate}</div>
                </div>

                <div
                  className="text-[16pt] font-semibold text-center mb-0 py-0 px-1 bg-gray-0 rounded focus:outline-blue-500 focus:outline-1 font-roboto"
                  contentEditable={!readOnly}
                  suppressContentEditableWarning
                  onFocus={(e) => onFocus(e.target as HTMLElement)}
                  onBlur={(e) =>
                    onFieldChange("report-title", e.target.textContent || "")
                  }
                  onInput={onFormatUpdate}
                >
                  {titleMap[nonMotorType || ""] || "Fire Survey Report"}
                </div>
              </div>

              {/* Confidential Box */}
              <div  data-pdf-disclaimer="true"  className="border border-gray-400 py-1 px-2 text-[10pt] mb-1 text-right leading-tight font-roboto-condensed">
                <span className="font-semibold">
                  [Strictly Confidential & privileged for the use of concerned
                  insurer & their legal advisors only]
                </span>
                <br />
                This survey report is issued by us as licenced corporate
                surveyor without prejudice & bais,
                <br />
                In respect of cause, nature & extent of loss and subject to the
                terms & conditions of the issued insurance Policy.
              </div>

              {/* Policy Information Table */}
              <table className="w-full border-collapse mb-[7.62mm] border border-gray-400">
                <tbody>
                  <tr className="border-b border-gray-400">
                    <td className="font-semibold whitespace-nowrap w-1/5 border-r border-gray-400 px-1.5 text-[12pt] font-['Times_New_Roman']">
                      Policy No.
                    </td>
                    <td
                      className="w-[30%] border-r border-gray-400 px-1.5 text-[11pt] bg-gray-0 focus:outline-blue-500 font-roboto font-semibold"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange("policy-no", e.target.textContent || "")
                      }
                      onInput={onFormatUpdate}
                      style={{ color: "#003D82" }}
                    >
                      {mergedFieldData["policy-no"]}
                    </td>
                    <td className="font-semibold whitespace-nowrap w-1/5 border-r border-gray-400 px-1.5 text-[12pt] text-right font-['Times_New_Roman']">
                      Claim No.
                    </td>
                    <td
                      className="w-[30%] px-1.5 text-[11pt] text-right bg-gray-0 focus:outline-blue-500 font-roboto font-semibold"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange("claim-no", e.target.textContent || "")
                      }
                      onInput={onFormatUpdate}
                      style={{ color: "#800020" }}
                    >
                      {mergedFieldData["claim-no"]}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td className="font-semibold whitespace-nowrap w-1/5 border-r border-gray-400 px-1.5 text-[12pt] font-['Times_New_Roman']">
                      Period
                    </td>
                    <td
                      className="w-[30%] border-r border-gray-400 px-1.5 text-[11pt] bg-gray-0 focus:outline-blue-500 font-roboto"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange("period", e.target.textContent || "")
                      }
                      onInput={onFormatUpdate}
                    >
                      {mergedFieldData["period"]}
                    </td>
                    <td className="font-semibold whitespace-nowrap w-1/5 border-r border-gray-400 px-1.5 text-[12pt] text-right font-['Times_New_Roman']">
                      Relevant (SI)
                    </td>
                    <td
                      className="w-[30%] px-1.5 text-[11pt] text-right bg-gray-0 focus:outline-blue-500 font-mono font-roboto"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange("relevant-si", e.target.textContent || "")
                      }
                      onInput={onFormatUpdate}
                    >
                      {mergedFieldData["relevant-si"]}
                    </td>
                  </tr>
                  <tr>
                    <td className="font-semibold whitespace-nowrap w-1/5 border-r border-gray-400 px-1.5 text-[12pt] font-['Times_New_Roman']">
                      Endorsement
                    </td>
                    <td
                      className="w-[30%] border-r border-gray-400 px-1.5 text-[11pt] bg-gray-0 focus:outline-blue-500 font-roboto"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange("endorsement", e.target.textContent || "")
                      }
                      onInput={onFormatUpdate}
                    >
                      {mergedFieldData["endorsement"]}
                    </td>
                    <td className="font-semibold whitespace-nowrap w-1/5 border-r border-gray-400 px-1.5 text-[12pt] text-right font-['Times_New_Roman']">
                      Sr. No.
                    </td>
                    <td
                      className="w-[30%] px-1.5 text-[11pt] text-right bg-gray-0 focus:outline-blue-500 font-mono font-roboto font-semibold"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange(
                          "proposal-asset-sr-no",
                          e.target.textContent || "",
                        )
                      }
                      onInput={onFormatUpdate}
                      style={{ color: "#006400" }}
                    >
                      {mergedFieldData["proposal-asset-sr-no"]}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Insurance Details Section */}
              <table className="w-full border-collapse mb-0 border border-gray-400 text-[11pt]">
                <tbody>
                  <tr className="border-b border-gray-400">
                    <td
                      className="font-semibold whitespace-nowrap w-[5%] border-r border-gray-400 px-2 text-center font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      A.
                    </td>
                    <td
                      className="font-semibold whitespace-nowrap w-1/4 border-r border-gray-400 px-2 font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      Deputing Office
                    </td>
                    <td
                      className="w-[2%] border-r border-gray-400 text-center font-semibold font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      :
                    </td>
                    <td
                      className="w-[68%] px-2 bg-gray-0 focus:outline-blue-500 font-semibold text-[11pt] font-roboto"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange(
                          "deputing-office",
                          e.target.textContent || "",
                        )
                      }
                      onInput={onFormatUpdate}
                    >
                      {mergedFieldData["deputing-office"]}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td className="border-r border-gray-400"></td>
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      Address:
                    </td>
                    <td className="border-r border-gray-400"></td>
                    <td
                      className="px-2 bg-gray-0 focus:outline-blue-500 text-[11pt] font-roboto-condensed"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange(
                          "deputing-office-address",
                          e.target.textContent || "",
                        )
                      }
                      onInput={onFormatUpdate}
                    >
                      {mergedFieldData["deputing-office-address"]}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      B.
                    </td>
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      Underwriting Off.
                    </td>
                    <td
                      className="border-r border-gray-400 text-center font-semibold font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      :
                    </td>
                    <td
                      className="px-2 bg-gray-0 focus:outline-blue-500 text-[11pt] font-roboto-condensed"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange(
                          "underwriting-office",
                          e.target.textContent || "",
                        )
                      }
                      onInput={onFormatUpdate}
                    >
                      {mergedFieldData["underwriting-office"]}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      C.
                    </td>
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      Policy Holder
                    </td>
                    <td
                      className="border-r border-gray-400 text-center font-semibold font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      :
                    </td>
                    <td
                      className="px-2 bg-gray-0 focus:outline-blue-500 font-semibold text-[11pt] font-roboto"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange(
                          "policy-holder",
                          e.target.textContent || "",
                        )
                      }
                      onInput={onFormatUpdate}
                    >
                      {mergedFieldData["policy-holder"]}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td className="border-r border-gray-400"></td>
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      Address:
                    </td>
                    <td className="border-r border-gray-400"></td>
                    <td
                      className="px-2 bg-gray-0 focus:outline-blue-500 text-[11pt] font-roboto-condensed"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange(
                          "policy-holder-address",
                          e.target.textContent || "",
                        )
                      }
                      onInput={onFormatUpdate}
                    >
                      {mergedFieldData["policy-holder-address"]}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      D.
                    </td>
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      Type of Policy ?
                    </td>
                    <td
                      className="border-r border-gray-400 text-center font-semibold font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      :
                    </td>
                    <td
                      className="px-2 bg-gray-0 focus:outline-blue-500 text-[11pt] font-roboto"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange("policy-type", e.target.textContent || "")
                      }
                      onInput={onFormatUpdate}
                    >
                      {mergedFieldData["policy-type"]}
                    </td>
                  </tr>

                  <tr className="border-b border-gray-400">
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      E.
                    </td>
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      <strong>Subject-Matter</strong> ?
                    </td>
                    <td
                      className="border-r border-gray-400 text-center font-semibold font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      :
                    </td>
                    <td
                      className="px-2 bg-gray-0 focus:outline-blue-500 font-semibold text-[11pt] font-roboto"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange(
                          "subject-matter",
                          e.target.textContent || "",
                        )
                      }
                      onInput={onFormatUpdate}
                      style={{ color: "#800020" }}
                    >
                      {mergedFieldData["subject-matter"]}
                    </td>
                  </tr>

                  <tr className="border-b border-gray-400">
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      F.
                    </td>
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      Insurable-Interest / Finance.
                    </td>
                    <td
                      className="border-r border-gray-400 text-center font-semibold font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      :
                    </td>
                    <td
                      className="px-2 bg-gray-0 focus:outline-blue-500 text-[11pt] font-roboto"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange("finance", e.target.textContent || "")
                      }
                      onInput={onFormatUpdate}
                    >
                      {mergedFieldData["finance"]}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Additional Box */}
              <div
                className="w-full border border-gray-400 my-2 px-2 py-[2mm] text-[13pt] bg-gray-0 min-h-[50px] text-justify focus:outline-blue-500 font-['Times_New_Roman']"
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) =>
                  onFieldChange("additional-box-1", e.target.textContent || "")
                }
                onInput={onFormatUpdate}
                style={{ lineHeight: 1 }}
                dangerouslySetInnerHTML={{
                  __html: `<strong>Preamble:</strong> Upon the receipt of instructions on dated <strong>${preambleIntimationDate}</strong> from the respected deputing-office of the insurer for the Survey & Inspection of the effected subject-matter covered under the issued policy, we visited the insured’s virtually for the same and collected information.`,
                }}
              />

              {/* Loss & Survey Details Section */}
              <div className="font-semibold text-[13pt] mb-1 mt-[2mm] font-roboto-condensed">
                1. LOSS & SURVEY DETAILS: Particulars
              </div>

              <table className="w-full border-collapse mb-1 border border-gray-400 text-[11pt]">
                <tbody>
                  <tr className="border-b border-gray-400">
                    <td
                      className="font-semibold whitespace-nowrap w-[5%] border-r border-gray-400 px-2 text-center font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      A.
                    </td>
                    <td
                      className="font-semibold whitespace-nowrap w-[35%] border-r border-gray-400 px-2 font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      Date of Loss
                    </td>
                    <td
                      className="w-[2%] border-r border-gray-400 text-center font-semibold font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      :
                    </td>
                    <td
                      className="w-[58%] px-2 bg-gray-0 focus:outline-blue-500 font-roboto"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange(
                          "loss-revealed-date",
                          e.target.textContent || "",
                        )
                      }
                      onInput={onFormatUpdate}
                    >
                      {mergedFieldData["loss-revealed-date"]}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      B.
                    </td>
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      Actual Time of Loss
                    </td>
                    <td
                      className="border-r border-gray-400 text-center font-semibold font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      :
                    </td>
                    <td
                      className="px-2 bg-gray-0 focus:outline-blue-500 font-semibold font-roboto"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange(
                          "actual-time-loss",
                          e.target.textContent || "",
                        )
                      }
                      onInput={onFormatUpdate}
                      style={{ color: "#800020" }}
                    >
                      {mergedFieldData["actual-time-loss"]}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      C.
                    </td>
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      Place of Loss
                    </td>
                    <td
                      className="border-r border-gray-400 text-center font-semibold font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      :
                    </td>
                    <td
                      className="px-2 bg-gray-0 focus:outline-blue-500 font-roboto"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange("place-loss", e.target.textContent || "")
                      }
                      onInput={onFormatUpdate}
                    >
                      {mergedFieldData["place-loss"]}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      D.
                    </td>
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      Person
                    </td>
                    <td
                      className="border-r border-gray-400 text-center font-semibold font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      :
                    </td>
                    <td
                      className="px-2 bg-gray-0 focus:outline-blue-500 font-roboto"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange("person-loss", e.target.textContent || "")
                      }
                      onInput={onFormatUpdate}
                    >
                      {mergedFieldData["person-loss"]}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      E.
                    </td>
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      <strong>Date of Intimation</strong>
                    </td>
                    <td
                      className="border-r border-gray-400 text-center font-semibold font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      :
                    </td>
                    <td
                      className="px-2 bg-gray-0 focus:outline-blue-500 font-semibold font-roboto"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange(
                          "intimation-received",
                          e.target.textContent || "",
                        )
                      }
                      onInput={onFormatUpdate}
                      style={{ color: "#800020" }}
                    >
                      {mergedFieldData["intimation-received"]}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      F.
                    </td>

                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      Deputation
                    </td>

                    <td
                      className="border-r border-gray-400 text-center font-semibold font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      :
                    </td>

                    <td
                      className="px-2 bg-gray-0 focus:outline-blue-500 font-roboto"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange("deputation", e.target.textContent || "")
                      }
                      onInput={onFormatUpdate}
                    >
                      {mergedFieldData["deputation"]}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      G.
                    </td>
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      Date of Survey/Insp.
                    </td>
                    <td
                      className="border-r border-gray-400 text-center font-semibold font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      :
                    </td>
                    <td
                      className="px-2 bg-gray-0 focus:outline-blue-500 font-roboto"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange("date-survey", e.target.textContent || "")
                      }
                      onInput={onFormatUpdate}
                    >
                      {mergedFieldData["date-survey"]}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      H.
                    </td>
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      Representative at Survey
                    </td>
                    <td
                      className="border-r border-gray-400 text-center font-semibold font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      :
                    </td>
                    <td
                      className="px-2 bg-gray-0 focus:outline-blue-500 font-roboto"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange(
                          "representative-survey",
                          e.target.textContent || "",
                        )
                      }
                      onInput={onFormatUpdate}
                    >
                      {mergedFieldData["representative-survey"]}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      I.
                    </td>
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      Nature of loss
                    </td>
                    <td
                      className="border-r border-gray-400 text-center font-semibold font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      :
                    </td>
                    <td
                      className="px-2 bg-gray-0 focus:outline-blue-500 font-semibold font-roboto"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange("nature-loss", e.target.textContent || "")
                      }
                      onInput={onFormatUpdate}
                      style={{ color: "#800020" }}
                    >
                      {mergedFieldData["nature-loss"]}
                    </td>
                  </tr>

                  <tr className="border-b border-gray-400">
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 text-center font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      J.
                    </td>
                    <td
                      className="font-semibold whitespace-nowrap border-r border-gray-400 px-2 font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      Location of survey
                    </td>
                    <td
                      className="border-r border-gray-400 text-center font-semibold font-roboto-condensed"
                      style={{ color: "#404040" }}
                    >
                      :
                    </td>
                    <td
                      className="px-2 bg-gray-0 focus:outline-blue-500 font-roboto"
                      contentEditable={!readOnly}
                      suppressContentEditableWarning
                      onFocus={(e) => onFocus(e.target as HTMLElement)}
                      onBlur={(e) =>
                        onFieldChange(
                          "location-survey",
                          e.target.textContent || "",
                        )
                      }
                      onInput={onFormatUpdate}
                    >
                      {mergedFieldData["location-survey"]}
                    </td>
                  </tr>
                </tbody>
              </table>

              <div
                className="w-full border border-gray-400 mt-1 px-1.5 py-[2mm] text-[11pt] bg-gray-0 min-h-[50px] focus:outline-blue-500 font-['Times_New_Roman']"
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => onFocus(e.target as HTMLElement)}
                onBlur={(e) =>
                  onFieldChange("notes-box-1", e.target.textContent || "")
                }
                onInput={onFormatUpdate}
                style={{
                  whiteSpace: "pre-wrap",
                  lineHeight: 1,
                  color: "#505050",
                }}
                dangerouslySetInnerHTML={{
                  __html:
                    `• While survey location & 'Subject-Matter' insured found same as written in the policy wordings.
• Prima-Facie, 'Peril' causing the 'Loss' not found excluded in the issued insurance policy.
• Policy conditions, warranties & clauses observed keenly and considered for our assessment
• Mandatory 6 P's Checked; (Policy, Period, Property, Person, Place & Premium)`
                      .replace(
                        /'Subject-Matter'/g,
                        "<strong>'Subject-Matter'</strong>",
                      )
                      .replace(/'Peril'/g, "<strong>'Peril'</strong>")
                      .replace(/'Loss'/g, "<strong>'Loss'</strong>")
                      .replace(
                        /warranties & clauses/g,
                        "<strong>warranties & clauses</strong>",
                      )
                      .replace(/6 P's/g, "<strong>6 P's</strong>"),
                }}
              />

              {/* Watermark - Bottom Left (17mm from left edge) */}
              <div className="absolute bottom-1 left-0"></div>

              {/* Page Number - Bottom Right */}
              {/* <div className="absolute bottom-1 right-1 text-[10pt] font-semibold font-roboto-condensed">Page-1</div> */}
            </div>
          </fieldset>
        </div>
      );
    },
  ),
);

FireAboutClaimPage.displayName = "FireAboutClaimPage";

export default FireAboutClaimPage;


