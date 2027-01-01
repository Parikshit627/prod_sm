import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import { Save, Printer } from "lucide-react";
import { Button } from "../../components/ui/button";
import { toast } from "sonner";
import printJS from "print-js";
import { useSelector, useDispatch } from "react-redux";
import { useAutoGenerateReport } from "../helperFunction/useAutoGenerateReport";
import {
  selectIntimationData,
  selectFormData,
} from "../../store/selectors/incidentDetailSelectors";
import { updateFileBase64 } from "../../store/slices/fileInfoSlice";
import { incrementStatusRefreshTrigger } from "../../store/slices/miscIntimationSlice";
import {
  selectFileByPageAndTab,
  selectIsFileGenerated,
} from "../../store/selectors/fileInfoSelectors";
import { updateCoordinates } from "../../store/slices/mapSnapshotSlice";
import {
  setActualTimeOfLoss,
  setLossRevealedDate,
  setLossData,
} from "../../store/slices/actualTimeOfLossSlice";
import type { RootState } from "../../store/store";
import { useSearchParams } from "react-router-dom";
import NavigationTabs from "../survey/NavigationTabs";
import RichTextToolbar from "../survey/RichTextToolbar";
import AboutClaimPage, {
  AboutClaimPageRef,
} from "../PreliminaryStageTabs/AboutClaimPage";
import EngineeringAboutClaimPage from "../PreliminaryStageTabs/EngineeringAboutClaimPage";
import AboutPolicyPageNew, {
  AboutPolicyPageRef,
} from "../PreliminaryStageTabs/AboutPolicyPageNew";
import AboutPolicyEngineeringPage, {
  AboutPolicyEngineeringPageRef,
} from "../PreliminaryStageTabs/AboutPolicyEngineeringPage";
import AboutLossPageNew, {
  AboutLossPageRef,
} from "../PreliminaryStageTabs/AboutLossPageNew";
import CommunicationPage, {
  CommunicationPageRef,
} from "../PreliminaryStageTabs/CommunicationPage";
import MapPageNew from "../PreliminaryStageTabs/MapPageNew";
import { useRichTextEditor } from "../hooks/useRichTextEditor";
import { useCSVManager } from "../hooks/useCSVManager";
import { miscPreliminaryService } from "../services/misc-preliminary-service";
import type { SaveCattleAboutPolicyRequest } from "../services/misc-preliminary-service";
import { miscSurveyWizardService } from "../services/misc-survey-wizard-service";
import { miscReportService } from "../services/misc-report-service";
import type { SaveCattleReportRequest } from "../services/misc-report-service";
import { shortcutSwapper } from "../helperFunction/shortcutSwapper";
import type {
  SaveAboutLossRequest,
  SaveAboutClaimRequest,
} from "../services/misc-survey-wizard-service";
import { miscPhotoWizardService } from "../services/misc-photo-wizard-service";
import { generateAboutClaimFullPdf } from "../../Experiments/aboutClaimFullPdfGenerator";
import { generateAboutPolicyFullPdf } from "../../Experiments/aboutPolicyFullPdfGenerator";
import { generateAboutLossPdf } from "../../Experiments/aboutLossPdfGenerator";
import {
  transformAboutPolicyApiResponseToFieldData,
  buildAboutPolicySaveRequest,
  transformAboutClaimApiResponseToFieldData,
  transformMarineAboutPolicyApiResponseToFieldData,
  transformEngineeringAboutPolicyApiResponseToFieldData,
} from "../helperFunction/preliminaryStageHelpers";
import {
  downloadPdfFromBase64,
  createPdfBackendPayload,
} from "../helperFunction/pdfGenerator";
import {
  downloadHtmlWithInlineStyles,
  generateHtmlWithInlineStyles,
} from "../helperFunction/htmlDownloader";
import {
  initialSurveyData,
  tabsConfig,
} from "../../MISC_DUMMY_DATA/SurveyFieldData";
import type { SurveyFieldData } from "../../MISC_DUMMY_DATA/SurveyFieldData";
import AboutPolicyMarinePage, {
  AboutPolicyMarinePageRef,
} from "../PreliminaryStageTabs/AboutPolicyMarinePage";
import MarineAboutLoss, {
  MarineAboutLossRef,
} from "../PreliminaryStageTabs/MarineAboutLoss";
import MarineCommunication, {
  MarineCommunicationFormData,
  MarineCommunicationPageRef,
} from "../PreliminaryStageTabs/MarineCommunication";
import EngineeringCommunication, {
  EngineeringCommunicationFormData,
  EngineeringCommunicationPageRef,
} from "../PreliminaryStageTabs/EngineeringCommunication";
import { miscIntimationService } from "../services/misc-intimation-service";
import FireAboutClaimPage from "../PreliminaryStageTabs/FireAboutClaimPage"; //abhi
import FireAboutPolicyPage, {
  FireAboutPolicyPageRef,
} from "../PreliminaryStageTabs/FireAboutPolicyPage"; //abhi
import FireAboutLossPage, {
  FireAboutLossPageRef,
} from "../PreliminaryStageTabs/FireAboutLossPage"; //abhi
import { firePreliminaryService } from "../services/fire-preliminary-service";
import {
  loadFireFieldSurveyPrefill,
  overlayNonEmpty,
} from "../helperFunction/fireFieldSurveyPrefill";
const CURRENT_REPORT_ID = "preliminary-stage-001";

const FIRE_LOSS_DEFAULTS = {
  initialInformation:
    "<p>The insured holds the captioned Fire policy covering the subject matter at the reported place of loss. The policy was in force on the date of loss. The operative peril and coverage are recorded in the Policy Verification section.</p><p>On the reported date of loss, a fire incident occurred at the insured premises. The insured intimated the loss and the undersigned surveyed the premises, verified the damaged property and reviewed the available records.</p>",
  assetDescription:
    "<p>The affected property comprises building, plant &amp; machinery, stock and contents as per the policy schedule. Damage was verified against purchase invoices, fixed asset register, stock statements and site photographs.</p>",
  lorRequirements: [
    { left: "Policy copy with schedule and endorsements", right: "Claim form" },
    { left: "FIR / police complaint (if applicable)", right: "Fire brigade report / attendance certificate" },
    { left: "Panchnama / spot survey report", right: "Photographs and video evidence" },
    { left: "Purchase invoices / fixed asset register", right: "Stock statements / stock register / GST returns" },
    { left: "Repair estimates / OEM report", right: "Salvage segregation statement" },
    { left: "Previous loss history", right: "Any other relevant document" },
  ],
};

type PrelimRequiredField = { key: string; label: string };

const CATTLE_PRELIM_REQUIRED: Record<string, PrelimRequiredField[]> = {
  // Preliminary fields save independently. Assessment gating is driven by the
  // saved About Policy record/status, not by blocking form fields.
  "about-claim": [],
  "about-policy": [],
  "about-loss": [],
};

const isEmptyFieldValue = (value?: string): boolean =>
  !String(value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();



export function PreliminaryStage({ surveyId }: { surveyId: string }) {
  const [searchParams] = useSearchParams();
  const readOnly = searchParams.get("readOnly") === "true";
  const cattleIntimationGenId = searchParams.get("cattleIntimationGenId");
  const companyGenId = localStorage.getItem("companyGenId");
  const dispatch = useDispatch();
  const intimationData = useSelector(selectIntimationData);
  const formData = useSelector(selectFormData);
  const [activeTab, setActiveTab] = useState("about-claim");
  const [fieldData, setFieldData] =
    useState<SurveyFieldData>(initialSurveyData);
  const [showMap, setShowMap] = useState(false);
  const [aboutPolicyData, setAboutPolicyData] = useState<any>(null);
  const [isLoadingPolicyData, setIsLoadingPolicyData] = useState(false);
  const [isLoadingAboutClaim, setIsLoadingAboutClaim] = useState(false);
  const [isLoadingAboutLoss, setIsLoadingAboutLoss] = useState(false);
  const [isLoadingCommunication, setIsLoadingCommunication] = useState(false);
  const [aboutClaimDataLoaded, setAboutClaimDataLoaded] = useState(false);
  const [aboutPolicyDataLoaded, setAboutPolicyDataLoaded] = useState(false);
  const [aboutLossDataLoaded, setAboutLossDataLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<
    PrelimRequiredField[]
  >([]);

  useEffect(() => {
    setValidationErrors([]);
  }, [activeTab]);
  const [refreshAboutPolicy, setRefreshAboutPolicy] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const aboutLossPageRef = useRef<AboutLossPageRef>(null);
  const fireAboutLossPageRef = useRef<FireAboutLossPageRef>(null); //abhi
  const aboutPolicyPageRef = useRef<AboutPolicyPageRef>(null);
  const aboutPolicyEngineeringPageRef =
    useRef<AboutPolicyEngineeringPageRef>(null);
  const fireAboutPolicyPageRef = useRef<FireAboutPolicyPageRef>(null); //abhi
  const aboutClaimPageRef = useRef<AboutClaimPageRef>(null);
  const communicationPageRef = useRef<MarineCommunicationPageRef>(null);
  const engineeringCommunicationPageRef =
    useRef<EngineeringCommunicationPageRef>(null);

  const printContentRef = useRef<HTMLDivElement>(null);
  const nonMotorType = useSelector(
    (state: any) => state.miscIntimation.nonMotorType,
  );
  const isCattlePrelim =
    !nonMotorType || ["cattle", "misc"].includes(String(nonMotorType).toLowerCase());
  const activeType = useSelector(
    (state: any) => state.miscIntimation.activeType,
  );
  const aboutPolicyMarinePageRef = useRef<AboutPolicyMarinePageRef>(null);

  const marineAboutLossRef = useRef<MarineAboutLossRef>(null);
  const [signatureBase64, setSignatureBase64] = useState("");
  const cattleIntimationDetails = useSelector(
    (state: RootState) => state.miscIntimation.cattleIntimationDetails,
  );
  const isMarine = nonMotorType?.toLowerCase() === "marine";
  const isMarineOrLiability = ["marine", "liability"].includes(
    nonMotorType?.toLowerCase() || "",
  );
  const type = nonMotorType?.toLowerCase();

  const showCommunication = type === "marine" || type === "liability" || type === "fire" ;
  const [surveyorName, setSurveyorName] = useState("");

  const computedTabs = useMemo(() => {
    if (showCommunication) {
      return [...tabsConfig, { id: "communication", label: "Communication" }];
    }
    return tabsConfig;
  }, [showCommunication]);

  // const handleMapImageUpdate = (
  //   image: string,
  //   uuid?: string,
  //   lat?: number,
  //   lng?: number,
  // ) => {
  //   // Refresh About Policy component after map capture
  //   setRefreshAboutPolicy((prev) => prev + 1);

  //   // Force About Policy to reload after localStorage has been updated
  //   setTimeout(() => {
  //     setRefreshAboutPolicy((prev) => prev + 1);
  //   }, 300);
  // };
  const handleMapImageUpdate = (
    image: string,
    imageUuid?: string,
    lat?: number,
    lng?: number,
    address?: string,
  ) => {
    console.log("[PreliminaryStage] ===== MAP EXPORTED =====");
    console.log("[PreliminaryStage] image exists:", !!image);
    console.log("[PreliminaryStage] image length:", image?.length);
    console.log("[PreliminaryStage] imageUuid:", imageUuid);
    console.log("[PreliminaryStage] latitude:", lat);
    console.log("[PreliminaryStage] longitude:", lng);
    console.log("[PreliminaryStage] address:", address);

    setFieldData((prev) => ({
      ...prev,
      mapImageBase64: image || prev.mapImageBase64 || "",
      latitude: lat !== undefined ? lat.toFixed(6) : prev.latitude || "",
      longitude: lng !== undefined ? lng.toFixed(6) : prev.longitude || "",
      "property-address":
        address !== undefined ? address : prev["property-address"] || "",
    }));

    console.log("[PreliminaryStage] Field data updated");
  };
  const {
    currentFocusedElement,
    activeFormats,
    setCurrentFocusedElement,
    execCommand,
    updateFormatStates,
  } = useRichTextEditor();
  const { downloadCSV, uploadCSV } = useCSVManager({
    fieldData,
    onDataImport: setFieldData,
  });
  const handleFieldChange = useCallback((fieldId: string, value: string) => {
    setFieldData((prev) => ({
      ...prev,
      [fieldId]: value,
    }));
  }, []);
  const handleImageUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file || !currentFocusedElement) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        document.execCommand("insertImage", false, result);
        currentFocusedElement.focus();
      };
      reader.readAsDataURL(file);
      event.target.value = "";
    },
    [currentFocusedElement],
  );
  const printDocument = useCallback(async () => {
    if (!cattleIntimationGenId) {
      return;
    }
    if (!printContentRef.current) {
      return;
    }
    try {
      setIsPrinting(true);
      try {
        let filename = "preliminary-stage.html";
        let pageTitle = "Preliminary Stage Report";
        let docName = "Preliminary_stage_report";
        switch (activeTab) {
          case "about-claim":
            filename = "about-claim.html";
            pageTitle = "About Claim Report";
            docName = "About_claim_report";
            break;
          case "about-policy":
            filename = "about-policy.html";
            pageTitle = "About Policy Report";
            docName = "About_policy_report";
            break;
          case "about-loss":
            filename = "about-loss.html";
            pageTitle = "About Loss Report";
            docName = "About_loss_report";
            break;
          case "communication":
            filename = "communication.html";
            pageTitle = "Communication Report";
            docName = "Communication_report";
            break;
          default:
        }
        await downloadHtmlWithInlineStyles(
          printContentRef.current,
          filename,
          pageTitle,
        );
        toast.success(`HTML file downloaded locally: ${filename}`, {
          duration: 3000,
        });
      } catch (htmlError) {
        toast.error("Failed to download HTML file locally");
      }
      let docName = "Preliminary_stage_report";
      let pageTitle = "Preliminary Stage Report";
      switch (activeTab) {
        case "about-claim":
          docName = "About_claim_report";
          pageTitle = "About Claim Report";
          break;
        case "about-policy":
          docName = "About_policy_report";
          pageTitle = "About Policy Report";
          break;
        case "about-loss":
          docName = "About_loss_report";
          pageTitle = "About Loss Report";
          break;
        case "communication":
          docName = "Communication_report";
          pageTitle = "Communication Report";
          break;
        default:
      }
      if (activeTab === "about-loss" && aboutLossPageRef.current) {
  await aboutLossPageRef.current.waitForImageReady();
}

      let completeHtml = await generateHtmlWithInlineStyles(
        printContentRef.current,
        pageTitle,
      );

      // ======================================================
      // PDF ONLY - FIX ENGINEERING LOR TABLE WIDTH
      // ======================================================
      if (
        activeTab === "communication" &&
        (type === "liability" || nonMotorType?.toLowerCase() === "marine")
      ) {
        const pdfLorCss = `
        <style>
            table[data-pdf-lor="true"] {
                width: 100% !important;
                max-width: 100% !important;
                min-width: 0 !important;
                table-layout: fixed !important;
                box-sizing: border-box !important;
                margin-left: 0 !important;
                margin-right: 0 !important;
            }

            table[data-pdf-lor="true"] td:nth-child(1) {
                width: 4% !important;
                max-width: 4% !important;
                min-width: 0 !important;
                box-sizing: border-box !important;
            }

            table[data-pdf-lor="true"] td:nth-child(2) {
                width: 46% !important;
                max-width: 46% !important;
                min-width: 0 !important;
                box-sizing: border-box !important;
            }

            table[data-pdf-lor="true"] td:nth-child(3) {
                width: 4% !important;
                max-width: 4% !important;
                min-width: 0 !important;
                box-sizing: border-box !important;
            }

            table[data-pdf-lor="true"] td:nth-child(4) {
                width: 46% !important;
                max-width: 46% !important;
                min-width: 0 !important;
                box-sizing: border-box !important;
            }

            table[data-pdf-lor="true"] td {
                overflow: hidden !important;
                word-break: break-word !important;
                overflow-wrap: break-word !important;
            }

            table[data-pdf-lor="true"] td > div {
                width: 100% !important;
                max-width: 100% !important;
                min-width: 0 !important;
                box-sizing: border-box !important;
                overflow-wrap: break-word !important;
                word-break: break-word !important;
            }
        </style>
    `;

        if (completeHtml.includes("</head>")) {
          completeHtml = completeHtml.replace("</head>", `${pdfLorCss}</head>`);
        } else {
          completeHtml = `${pdfLorCss}${completeHtml}`;
        }
      }
      // ======================================================

      const htmlBlob = new Blob([completeHtml], {
        type: "text/html",
      });
      toast.info("Uploading HTML to server...", { duration: 2000 });
      const reportRequest: SaveCattleReportRequest = {
        file: htmlBlob,
        cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
        docName: docName,
      };
      const response = await miscReportService.saveCattleReport(reportRequest);
      toast.success(
        `Report uploaded to server! Document ID: ${response.data.documentId}`,
        { duration: 5000 },
      );
      try {
        const docUuid = response.data.docUuid;
        const referenceNo = response.data.referenceNo;
        toast.info("Fetching PDF from server...", { duration: 2000 });
        const pdfResponse = await miscReportService.getFileByReferenceNoAndUid({
          uuid: docUuid,
          referenceNo: referenceNo,
          uploadType: "report",
        });
        const base64Data = pdfResponse.data.base64Data;
        if (base64Data) {
          let pdfFilename = "preliminary-stage-report.pdf";
          switch (activeTab) {
            case "about-claim":
              pdfFilename = "about-claim-report.pdf";
              break;
            case "about-policy":
              pdfFilename = "about-policy-report.pdf";
              break;
            case "about-loss":
              pdfFilename = "about-loss-report.pdf";
              break;
            case "communication":
              pdfFilename = "communication-report.pdf";
              break;
          }
          const base64WithPrefix = `data:application/pdf;base64,${base64Data}`;
          downloadPdfFromBase64(base64WithPrefix, pdfFilename, true);
          toast.success(`PDF downloaded: ${pdfFilename}`, { duration: 3000 });
          const fileSizeBytes = (base64Data.length * 3) / 4;
          const fileSizeKB = (fileSizeBytes / 1024).toFixed(2);
          let reduxTab = "About Claim";
          switch (activeTab) {
            case "about-claim":
              reduxTab = "About Claim";
              break;
            case "about-policy":
              reduxTab = "About Policy";
              break;
            case "about-loss":
              reduxTab = "About Loss";
              break;
            case "communication":
              reduxTab = "Communication";
              break;
          }
          dispatch(
            updateFileBase64({
              page: "Preliminary Stage",
              tab: reduxTab,
              fileBase64: base64WithPrefix,
              fileSizeKB: fileSizeKB,
            }),
          );
        } else {
          toast.warning("PDF fetched but no data available");
        }
      } catch (pdfFetchError) {
        if (pdfFetchError instanceof Error) {
          toast.warning(
            `Report uploaded but PDF download failed: ${pdfFetchError.message}`,
          );
        } else {
          toast.warning("Report uploaded but PDF download failed");
        }
      }
    } catch (error) {
      if (error instanceof Error) {
        toast.error(`Failed to process report: ${error.message}`);
      } else {
        toast.error("Failed to process report. Please try again.");
      }
    } finally {
      setIsPrinting(false);
    }
  }, [activeTab, cattleIntimationGenId]);

  useAutoGenerateReport(
  printDocument,
  activeTab,
  setActiveTab,
  nonMotorType !== "fire" &&
    !(
      activeTab === "about-claim"
        ? !aboutClaimDataLoaded
        : activeTab === "about-policy"
          ? !aboutPolicyDataLoaded
          : activeTab === "about-loss"
            ? !aboutLossDataLoaded
            : false
    ),
);

  const handleSave = useCallback(() => {
    if (isCattlePrelim) {
      const required = CATTLE_PRELIM_REQUIRED[activeTab] || [];
      const missing = required.filter((field) =>
        isEmptyFieldValue(fieldData[field.key]),
      );

      if (missing.length > 0) {
        setValidationErrors(missing);
        toast.error(
          `${missing.length} mandatory field${missing.length > 1 ? "s are" : " is"} missing`,
          {
            description:
              "Fill the highlighted section fields before saving. The next section will unlock only after a successful save.",
            duration: 6000,
          },
        );
        setTimeout(() => {
          document
            .getElementById("prelim-validation-summary")
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 50);
        return;
      }
    }

    setValidationErrors([]);

    if (activeTab === "about-claim") {
      if (!cattleIntimationGenId) {
        toast.error("Unable to save - Missing cattleIntimationGenId in URL");
        return;
      }
      if (!companyGenId) {
        toast.error(
          "Unable to save - Missing companyGenId. Please log in again.",
        );
        return;
      }
      const apiPayload: SaveAboutClaimRequest = {
        reportHeader: {
          reportTitle: fieldData["report-title"] || "",
          reportNumber: fieldData["report-number"] || "",
          reportDate: fieldData["report-date"] || new Date().toISOString(),
        },
        policyInformation: {
          policyNo: fieldData["policy-no"] || "",
          claimNo: fieldData["claim-no"] || "",
          period: fieldData["period"] || "",
          sumInsured: fieldData["sum-insured"] || "",
          endorsement: fieldData["endorsement"] || "",
          relevantSumInsured: fieldData["relevant-si"] || "",
          proposalAssetSrNo: fieldData["proposal-asset-sr-no"] || "",
        },
        insuranceDetails: {
          deputingOffice: fieldData["deputing-office"] || "",
          deputingOfficeAddress: fieldData["deputing-office-address"] || "",
          underwritingOffice: fieldData["underwriting-office"] || "",
          policyHolder: fieldData["policy-holder"] || "",
          policyHolderAddress: fieldData["policy-holder-address"] || "",
          policyType: fieldData["policy-type"] || "",
          finance: fieldData["finance"] || "",
          subjectMatter: fieldData["subject-matter"] || "",
          claimant: fieldData["claimant"] || "",
        },
        additionalInformation: {
          additionalBox1: fieldData["additional-box-1"] || "",
        },
        lossAndSurveyDetails: {
          lossRevealedDate: fieldData["loss-revealed-date"] || "",
          actualTimeLoss: fieldData["actual-time-loss"] || "",
          placeLoss: fieldData["place-loss"] || "",
          personLoss: fieldData["person-loss"] || "",
          intimationReceived: fieldData["intimation-received"] || "",
          surveyConducted: fieldData["survey-conducted"] || "",
          representativeSurvey: fieldData["representative-survey"] || "",
          locationLoss: fieldData["location-loss"] || "",
          natureLoss: fieldData["nature-loss"] || "",
          deputation: fieldData["deputation"] || "",
          locationSurvey: fieldData["location-survey"] || "",
        },
        notes: {
          notesBox1: fieldData["notes-box-1"] || "",
        },
        metaData: {
          companyGenId: companyGenId,
          cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
        },
      };
      toast.info("Saving about claim data...", { duration: 2000 });
      const aboutClaimSave =
        nonMotorType === "fire"
          ? firePreliminaryService.saveAboutClaim({
              ...apiPayload,
              metaData: {
                formVersion: "fire-v1",
                companyGenId,
                intimationGenId: parseInt(cattleIntimationGenId, 10),
              },
            })
          : miscSurveyWizardService.saveAboutClaim(apiPayload);
      aboutClaimSave
        .then((response) => {
          if (response?.httpStatus && response.httpStatus !== "OK") {
            toast.error(response.message || "Failed to save about claim data.");
            return;
          }
          const lossDataPayload: {
            actualTimeOfLoss?: string;
            lossRevealedDate?: string;
          } = {};
          if (fieldData["actual-time-loss"]) {
            lossDataPayload.actualTimeOfLoss = fieldData["actual-time-loss"];
          }
          if (fieldData["loss-revealed-date"]) {
            lossDataPayload.lossRevealedDate = fieldData["loss-revealed-date"];
          }
          if (Object.keys(lossDataPayload).length > 0) {
            dispatch(setLossData(lossDataPayload));
          }
          toast.success("About claim data saved successfully to backend!", {
            duration: 3000,
          });
          dispatch(incrementStatusRefreshTrigger());
        })
        .catch((error) => {
          if (error instanceof Error) {
            toast.error(`Failed to save about claim: ${error.message}`);
          } else {
            toast.error("Failed to save about claim data. Please try again.");
          }
        })
        .finally(() => {
          setIsSaving(false);
        });
      return;
    }
    if (activeTab === "about-policy") {
      if (!cattleIntimationGenId) {
        toast.error("Missing intimation ID. Cannot save policy details.");
        return;
      }
      if (!companyGenId) {
        toast.error("Missing company ID. Please log in again.");
        return;
      }

      // ====================================================================
      // BRANCH A: MARINE-CARGO POLICY PERSISTENCE
      // ====================================================================
      if (nonMotorType === "marine" && aboutPolicyMarinePageRef.current) {
        const marinePolicyApiPayload =
          aboutPolicyMarinePageRef.current.getFormData();

        console.log(
          "[PreliminaryStage] MARINE About Policy payload BEFORE SAVE:",
          JSON.stringify(marinePolicyApiPayload, null, 2),
        );

        console.log(
          "[PreliminaryStage] MARINE propertyAddress:",
          marinePolicyApiPayload.data?.locationOfProperty?.propertyAddress,
        );

        const saveMarineRequest = {
          data: marinePolicyApiPayload.data,
          metadata: {
            // formVersion: '1.0',
            companyGenId: companyGenId,
            cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
          },
        };

        toast.info("Saving Marine Cargo policy details...", { duration: 2000 });
        setIsSaving(true);

        miscPreliminaryService
          .saveMarineAboutPolicy(saveMarineRequest)
          .then((response) => {
            toast.success("Marine policy details saved successfully!");
            dispatch(incrementStatusRefreshTrigger());
          })
          .catch((error) => {
            console.error(
              "[PreliminaryStage] Marine policy save failure:",
              error,
            );
            toast.error(
              "Failed to save Marine policy details. Please try again.",
            );
          })
          .finally(() => {
            setIsSaving(false);
          });
      }

      // ====================================================================
      // BRANCH B: ENGINEERING / LIABILITY POLICY PERSISTENCE
      // ====================================================================
      else if (
        nonMotorType === "liability" &&
        aboutPolicyEngineeringPageRef.current
      ) {
        const engineeringPolicyApiPayload =
          aboutPolicyEngineeringPageRef.current.getFormData();

        console.log(
          "[PreliminaryStage] ENGINEERING About Policy payload BEFORE SAVE:",
          JSON.stringify(engineeringPolicyApiPayload, null, 2),
        );

        toast.info("Saving Engineering About Policy details...", {
          duration: 2000,
        });

        setIsSaving(true);

        miscPreliminaryService
          .saveMarineAboutPolicy(engineeringPolicyApiPayload)
          .then((response) => {
            console.log(
              "[PreliminaryStage] ENGINEERING About Policy SAVE RESPONSE:",
              response,
            );

            if (response?.httpStatus === "OK") {
              toast.success(
                "Engineering About Policy details saved successfully!",
              );
              dispatch(incrementStatusRefreshTrigger());
            } else {
              toast.error(
                response?.message ||
                  "Failed to save Engineering About Policy details",
              );
            }
          })
          .catch((error) => {
            console.error(
              "[PreliminaryStage] ENGINEERING About Policy SAVE ERROR:",
              error,
            );

            toast.error(
              "Failed to save Engineering About Policy details. Please try again.",
            );
          })
          .finally(() => {
            setIsSaving(false);
          });
      }

      else if (nonMotorType === "fire" && aboutPolicyPageRef.current) {
  const firePolicyApiPayload = aboutPolicyPageRef.current.getFormData();
  setIsSaving(true);
  toast.info("Saving Fire policy details...", { duration: 2000 });
  firePreliminaryService
    .saveAboutPolicy({
      data: firePolicyApiPayload.data,
      metadata: {
        formVersion: "fire-v1",
        companyGenId,
        intimationGenId: parseInt(cattleIntimationGenId, 10),
      },
    })
    .then((response) => {
      if (response?.httpStatus === "OK") {
        toast.success("Fire policy details saved successfully!");
        dispatch(incrementStatusRefreshTrigger());
      } else {
        toast.error(response?.message || "Failed to save Fire policy details");
      }
    })
    .catch((error) => {
      console.error("[PreliminaryStage] Fire policy save error:", error);
      toast.error("Failed to save Fire policy details. Please try again.");
    })
    .finally(() => setIsSaving(false));
}
      // ====================================================================
      // BRANCH B: CATTLE POLICY PERSISTENCE (Pristine Fallback)
      // ====================================================================
      else if (aboutPolicyPageRef.current) {
        const aboutPolicyApiPayload = aboutPolicyPageRef.current.getFormData();

        console.log(
          "[PreliminaryStage] CATTLE About Policy payload BEFORE SAVE:",
          JSON.stringify(aboutPolicyApiPayload, null, 2),
        );

        console.log(
          "[PreliminaryStage] CATTLE propertyAddress:",
          aboutPolicyApiPayload.data?.locationOfProperty?.propertyAddress,
        );

        const saveRequest: SaveCattleAboutPolicyRequest =
          buildAboutPolicySaveRequest(
            aboutPolicyApiPayload,
            companyGenId,
            parseInt(cattleIntimationGenId, 10),
          );

        toast.info("Saving Cattle policy details...", { duration: 2000 });
        setIsSaving(true);

        miscPreliminaryService
          .saveCattleAboutPolicy(saveRequest)
          .then((response) => {
            toast.success("Policy details saved successfully!");
            dispatch(incrementStatusRefreshTrigger());
          })
          .catch((error) => {
            toast.error("Failed to save policy details. Please try again.");
          })
          .finally(() => {
            setIsSaving(false);
          });
      }
    }
    const lossRef = isMarineOrLiability ? marineAboutLossRef : aboutLossPageRef;

    if (activeTab === "about-loss" && lossRef.current) {
      const shortcutValues: Record<string, string> = {
        department: intimationData.department || "",
        nonMotorType: intimationData.nonMotorType || "",
        surveyType: intimationData.surveyType || "",
        dateOfIntimation: intimationData.dateOfIntimation || "",
        dateOfLoss: intimationData.dateOfLoss || "",
        placeOfLoss: intimationData.placeOfLoss || "",
        assetDetail: intimationData.assetDetail || "",
        insurerName: intimationData.insurerName || "",
        insuredName: intimationData.insuredName || "",
        mobileNo: intimationData.mobileNo || "",
        estimatedLossAmount: intimationData.estimatedLossAmount || "",
        provisionalAmount: intimationData.provisionalAmount || "",
        reinstatementWith: intimationData.reinstatementWith || "",
        reinstatementMobile: intimationData.reinstatementMobile || "",
        reinstatementEmail: intimationData.reinstatementEmail || "",
        financeBank: formData.financeBank || "",
        policyType: formData.policyType || "",
        subjectMatterAsset: formData.subjectMatter || "",
        endorsement: formData.endorsement || "",
        totalSumInsured: formData.totalSumInsured || "",
        relevantSumInsured: formData.relevantSumInsured || "",
        lossRevealedDate: formData.lossRevealedDate || "",
        personAtLoss: formData.personAtLoss || "",
        witnessAtLoss: formData.witnessAtLoss || "",
        surveyLocation: formData.surveyLocation || "",
        representativeAtSurvey: formData.representativeAtSurvey || "",
        firStatus: formData.firStatus || "",
        otherAuthority: formData.otherAuthority || "",
        purposeOfLivestock: formData.purposeOfLivestock || "",
        numberOfLivestock: formData.numberOfLivestock || "",
        healthCertificateDate: formData.healthCertificateDate || "",
        healthCertificateNo: formData.healthCertificateNo || "",
        valueInHealthCert: formData.valueInHealthCertificate || "",
        treatmentByDoctor: formData.treatmentByDoctor || "",
        diseaseStartDate: formData.diseaseStartOn || "",
        treatmentDetails: formData.treatmentDetails || "",
        postMortemHeldBy: formData.postMortemHeldBy || "",
        dateTimeDeath: formData.dateTimeDeath || "",
        postMortemHeld: formData.postMortemHeld || "",
        identificationTagNo: formData.identificationTagNo || "",
        tagIntact: formData.identificationTagIntact || "",
        breed: formData.breed || "",
        age: formData.age || "",
        colour: formData.colour || "",
        horns: formData.horns || "",
        marks: formData.marks || "",
        condition: formData.condition || "",
        milkAtStart: formData.milkAtStart || "",
        milk2MonthBefore: formData.milk2MonthBefore || "",
        milkAtDeath: formData.milkAtDeath || "",
        valuationByDoctor: formData.valuationByDoctor || "",
        marketValueAtLoss: formData.marketValueAtLoss || "",
        disposalMethod: formData.disposalMethod || "",
        causeOfLossByDoctor: formData.causeOfLossByDoctor || "",
      };
      lossRef.current.replaceShortcuts(shortcutValues);
      setTimeout(() => {
        const aboutLossData = lossRef.current!.getFormData();
        const isMarineLoss = isMarineOrLiability;
        const stripHtml = (html: string): string => {
          const tmp = document.createElement("div");
          tmp.innerHTML = html;
          return tmp.textContent || tmp.innerText || "";
        };
        const aboutLossApiPayload = {
          reportId: CURRENT_REPORT_ID,
          reportType: "preliminary-stage",
          pageSection: "about-loss",
          data: {
            initialInformationHTML: aboutLossData.initialInformation,
            assetDescriptionHTML: aboutLossData.assetDescription,
            lorRequirements: aboutLossData.lorRequirements.map(
              (req, index) => ({
                id: index + 1,
                serialNumberLeft: index * 2 + 1,
                requirementLeftHTML: req.left,
                serialNumberRight: index * 2 + 2,
                requirementRightHTML: req.right,
              }),
            ),
            imageBase64: lossRef.current?.getUploadedImage() || "",
          },
          metadata: {
            savedAt: new Date().toISOString(),
            version: "1.0",
            totalLorItems: aboutLossData.lorRequirements.length * 2,
          },
        };
        const aboutLossTextOnlyPayload = {
          reportId: CURRENT_REPORT_ID,
          reportType: "preliminary-stage",
          pageSection: "about-loss",
          data: {
            initialInformationText: stripHtml(aboutLossData.initialInformation),
            assetDescriptionText: stripHtml(aboutLossData.assetDescription),
            lorRequirements: aboutLossData.lorRequirements.map(
              (req, index) => ({
                id: index + 1,
                serialNumberLeft: index * 2 + 1,
                requirementLeftText: stripHtml(req.left),
                serialNumberRight: index * 2 + 2,
                requirementRightText: stripHtml(req.right),
              }),
            ),
          },
          metadata: {
            savedAt: new Date().toISOString(),
            version: "1.0",
            totalLorItems: aboutLossData.lorRequirements.length * 2,
          },
        };
        aboutLossData.lorRequirements.forEach((req, index) => {});
        aboutLossData.lorRequirements.forEach((req, index) => {});
        if (!cattleIntimationGenId) {
          toast.error("Unable to save - Missing cattleIntimationGenId in URL");
          return;
        }
        if (!companyGenId) {
          toast.error(
            "Unable to save - Missing companyGenId. Please log in again.",
          );
          return;
        }
        const saveAboutLossPayload: SaveAboutLossRequest = {
          data: {
            initialInformationHTML: aboutLossData.initialInformation,
            assetDescriptionHTML: aboutLossData.assetDescription,
            lorRequirements: isMarineLoss
              ? []
              : aboutLossData.lorRequirements.map((req, index) => ({
                  id: index + 1,
                  serialNumberLeft: index * 2 + 1,
                  requirementLeftHTML: req.left,
                  serialNumberRight: index * 2 + 2,
                  requirementRightHTML: req.right,
                })),
          },
          metaData: {
            formVersion: "2.0",
            companyGenId: companyGenId,
            cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
          },
        };
        toast.info("Saving about loss data...", { duration: 2000 });
        const aboutLossSave =
          nonMotorType === "fire"
            ? firePreliminaryService.saveAboutLoss({
                ...saveAboutLossPayload,
                metaData: {
                  formVersion: "fire-v1",
                  companyGenId,
                  intimationGenId: parseInt(cattleIntimationGenId, 10),
                },
              })
            : miscSurveyWizardService.saveAboutLoss(saveAboutLossPayload);
        aboutLossSave
          .then((response) => {
            if (response?.httpStatus && response.httpStatus !== "OK") {
              toast.error(response.message || "Failed to save about loss data.");
              return;
            }
            toast.success("About loss data saved successfully to backend!", {
              duration: 3000,
            });
            dispatch(incrementStatusRefreshTrigger());
          })
          .catch((error) => {
            if (error instanceof Error) {
              toast.error(`Failed to save about loss: ${error.message}`);
            } else {
              toast.error("Failed to save about loss data. Please try again.");
            }
          })
          .finally(() => {
            setIsSaving(false);
          });
      }, 100);
    }

    if (
      activeTab === "communication" &&
      (communicationPageRef.current || engineeringCommunicationPageRef.current)
    ) {
      const communicationData =
        type === "liability" || type === "fire"
          ? engineeringCommunicationPageRef.current?.getFormData()
          : communicationPageRef.current?.getFormData();

      if (!communicationData) {
        toast.error("Communication data not found");
        return;
      }
      const payload = {
        data: {
          lorRequirements: communicationData.lorRequirements.map(
            (item, index) => ({
              id: index + 1,
              serialNumberLeft: index + 1,
              requirementLeftHTML: item.left,
              serialNumberRight: index + 6,
              requirementRightHTML: item.right,
            }),
          ),
          lorRemark: communicationData.lorRemark,
          communicationInsurer: communicationData.communicationInsurer,
          preservationContent: communicationData.preservationContent,
          preservationRemark: communicationData.preservationRemark,
          segregationContent: communicationData.segregationContent,
          segregationSteps: communicationData.segregationSteps,
          proximateCause: communicationData.proximateCause,
        },
        metaData: {
          formVersion: "1.0",
          companyGenId,
          cattleIntimationGenId: parseInt(cattleIntimationGenId!, 10),
        },
      };

      setIsSaving(true);

      miscSurveyWizardService
        .saveMarineCommunication(payload)
        .then(() => {
          toast.success("Marine Communication saved successfully");

          dispatch(incrementStatusRefreshTrigger());
        })
        .catch((error) => {
          toast.error(error?.message);
        })
        .finally(() => {
          setIsSaving(false);
        });

      return;
    }
  }, [
    fieldData,
    activeTab,
    intimationData,
    formData,
    cattleIntimationGenId,
    companyGenId,
    isCattlePrelim,
    dispatch,
  ]);

  const handleGeneratePdfTest = useCallback(async () => {
    let pageRef: any = null;
    let tabName = "";
    switch (activeTab) {
      case "about-claim":
        pageRef = aboutClaimPageRef;
        tabName = "About Claim";
        break;
      case "about-policy":
        pageRef = aboutPolicyPageRef;
        tabName = "About Policy";
        break;
      case "about-loss":
        pageRef = isMarineOrLiability ? marineAboutLossRef : aboutLossPageRef;
        tabName = "About Loss";
        break;
      case "communication":
        pageRef = communicationPageRef;
        tabName = "Communication";
        break;
      default:
        toast.error("Cannot generate PDF for unknown tab");
        return;
    }
    if (!pageRef.current) {
      toast.error(
        `Unable to generate PDF - ${tabName} page reference not found`,
      );
      return;
    }
    try {
      toast.info("Generating PDF... Please wait", { duration: 2000 });
      const pdfBase64 = await pageRef.current.generatePdfBase64();
      const backendPayload = createPdfBackendPayload(pdfBase64, {
        reportId: CURRENT_REPORT_ID,
        reportType: "preliminary-stage",
        section: activeTab,
      });
      const base64Length = pdfBase64.split(",")[1]?.length || 0;
      const fileSizeBytes = (base64Length * 3) / 4;
      const fileSizeKB = (fileSizeBytes / 1024).toFixed(2);
      dispatch(
        updateFileBase64({
          page: "Preliminary Stage",
          tab: tabName,
          fileBase64: pdfBase64,
          fileSizeKB: fileSizeKB,
        }),
      );
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const filename = `${activeTab}-${timestamp}.pdf`;
      downloadPdfFromBase64(pdfBase64, filename, true);
      toast.success(`PDF generated and saved as ${filename}`, {
        duration: 5000,
      });
    } catch (error) {
      toast.error("Failed to generate PDF. Check console for details");
    }
  }, [activeTab, dispatch]);

  const handleExperimentalPrint = useCallback(async () => {
    if (
      activeTab !== "about-claim" &&
      activeTab !== "about-policy" &&
      activeTab !== "about-loss"
    ) {
      toast.warning(
        "Experimental PDF is currently only available for About Claim, About Policy, and About Loss tabs",
      );
      return;
    }
    try {
      toast.info("Generating PDF... Please wait", { duration: 2000 });
      if (activeTab === "about-claim") {
        await generateAboutClaimFullPdf();
        toast.success("About Claim PDF downloaded successfully!");
      } else if (activeTab === "about-policy") {
        await generateAboutPolicyFullPdf();
        toast.success("About Policy PDF downloaded successfully!");
      } else if (activeTab === "about-loss") {
        await generateAboutLossPdf();
        toast.success("About Loss PDF downloaded successfully!");
      }
    } catch (error) {
      toast.error(
        "Failed to generate PDF. Please check the console for details.",
      );
    }
  }, [activeTab]);

  const fetchCoordinates = async () => {
    if (!cattleIntimationGenId) return;

    try {
      const coordinatesResponse =
        await miscPhotoWizardService.getCattleCoordinates({
          cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
        });

      console.log(
        "[PreliminaryStage] Engineering/Cattle coordinates response:",
        coordinatesResponse,
      );

      if (coordinatesResponse) {
        const latestLat = parseFloat(coordinatesResponse.latitude).toFixed(6);

        const latestLng = parseFloat(coordinatesResponse.longitude).toFixed(6);

        const address = coordinatesResponse.address || "";

        console.log("[PreliminaryStage] Coordinates address:", address);

        dispatch(
          updateCoordinates({
            uuid: cattleIntimationGenId.toString(),
            lat: parseFloat(latestLat),
            lng: parseFloat(latestLng),
          }),
        );

        setFieldData((prev) => ({
          ...prev,
          latitude: latestLat,
          longitude: latestLng,
          ...(address ? { "property-address": address } : {}),
        }));
      }
    } catch (error) {
      console.error("[PreliminaryStage] Failed to fetch coordinates:", error);
    }
  };
  useEffect(() => {
    if (activeTab === "about-policy") {
      if (!cattleIntimationGenId) {
        return;
      }
      setIsLoadingPolicyData(true);
      //const request = {cattleIntimationGenId: parseInt(cattleIntimationGenId, 10)};
      const request =
        nonMotorType === "marine"
          ? { cattleIntimationGenId: parseInt(cattleIntimationGenId, 10) }
          : { cattleIntimationGenId: parseInt(cattleIntimationGenId, 10) };
      console.log("nonMotorType =", nonMotorType);
      const apiCall =
  nonMotorType === "marine" || nonMotorType === "liability"
    ? miscPreliminaryService.getMarineAboutPolicy(request)
    : nonMotorType === "fire"
      ? firePreliminaryService.getAboutPolicy(
          parseInt(cattleIntimationGenId, 10),
        )
      : miscPreliminaryService.getCattleAboutPolicy(request);
      apiCall
        .then(async (response) => {
          let cattleCoordinatesData = null;
          try {
            const coordinatesResponse =
              await miscPhotoWizardService.getCattleCoordinates({
                cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
              });
            if (coordinatesResponse) {
              const latestLat = parseFloat(
                coordinatesResponse.latitude,
              ).toFixed(6);
              const latestLng = parseFloat(
                coordinatesResponse.longitude,
              ).toFixed(6);
              const address = coordinatesResponse.address || "";
              cattleCoordinatesData = {
                lat: latestLat,
                lng: latestLng,
                address: address,
              };
              dispatch(
                updateCoordinates({
                  uuid: cattleIntimationGenId.toString(),
                  lat: parseFloat(latestLat),
                  lng: parseFloat(latestLng),
                }),
              );
            }
          } catch (error) {}
          if (
            response.httpStatus === "OK" &&
            response.data &&
            response.data.data
          ) {
            const apiData = response.data.data;
            console.log(
              `[PreliminaryStage] ${nonMotorType} GET API response:`,
              apiData,
            );
            const transformedData =
              nonMotorType?.toLowerCase() === "marine"
                ? transformMarineAboutPolicyApiResponseToFieldData(apiData)
                : nonMotorType?.toLowerCase() === "liability"
                  ? transformEngineeringAboutPolicyApiResponseToFieldData(
                      apiData,
                    )
                  : transformAboutPolicyApiResponseToFieldData(apiData);
            console.log(
              `[PreliminaryStage] ${nonMotorType} Transformed Field Data:`,
              transformedData,
            );
            if (cattleCoordinatesData) {
              transformedData["latitude"] = cattleCoordinatesData.lat;
              transformedData["longitude"] = cattleCoordinatesData.lng;

              // Only overwrite the saved address if the coordinates API
              // actually returned an address.
              if (cattleCoordinatesData.address) {
                transformedData["property-address"] =
                  cattleCoordinatesData.address;
              }
            }
            
            if (nonMotorType?.toLowerCase() === "fire") {
  const prefill = await loadFireFieldSurveyPrefill(
    parseInt(cattleIntimationGenId, 10),
  );
  Object.assign(
    transformedData,
    overlayNonEmpty(transformedData, prefill.policy),
  );
}
            setAboutPolicyData(transformedData);
            setFieldData((prev) => ({
              ...prev,
              ...transformedData,
              // Preserve the latest map image fetched from Photo Wizard.
              // The Marine GET API currently returns a stale mapImageBase64,
              // so do not overwrite the latest image with the older API value.
              //mapImageBase64: prev.mapImageBase64,
              mapImageBase64:
                prev.mapImageBase64 || transformedData.mapImageBase64,
            }));
          } else {
            setAboutPolicyData(null);
            if (cattleCoordinatesData) {
              setFieldData((prev) => ({
                ...prev,
                latitude: cattleCoordinatesData.lat,
                longitude: cattleCoordinatesData.lng,
                ...(cattleCoordinatesData.address
                  ? { "property-address": cattleCoordinatesData.address }
                  : {}),
              }));
            }
          }
          setIsLoadingPolicyData(false);
        })
        .catch((error) => {
          setAboutPolicyData(null);
          setIsLoadingPolicyData(false);
        })
        .finally(() => {
          setAboutPolicyDataLoaded(true);
        });
    }
  }, [activeTab, cattleIntimationGenId, refreshAboutPolicy, nonMotorType]);

  useEffect(() => {
    if (activeTab === "about-loss") {
      if (!cattleIntimationGenId) {
        return;
      }
      setIsLoadingAboutLoss(true);
      miscIntimationService
        .getCattleIntimationDetails({
          cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
        })
        .then((response) => {
          console.log(
            "[PreliminaryStage] Liability Intimation Details:",
            response.data,
          );

          setSurveyorName(response.data?.surveyor || "");
        })
        .catch((error) => {
          console.error(
            "[PreliminaryStage] Failed to fetch Liability intimation details:",
            error,
          );
        });

      miscSurveyWizardService
        .getAboutLossDetails({
          cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
        })
        .then((response) => {
          if (
            response.httpStatus === "OK" &&
            response.data &&
            response.data.data
          ) {
            const apiData = response.data.data;
            const transformedData = {
              initialInformation: apiData.initialInformationHTML || "",
              assetDescription: apiData.assetDescriptionHTML || "",
              lorRequirements:
                apiData.lorRequirements?.map((req: any) => ({
                  left: req.requirementLeftHTML || "",
                  right: req.requirementRightHTML || "",
                })) || [],
            };
            setTimeout(() => {
              const lossRef = isMarineOrLiability
                ? marineAboutLossRef
                : aboutLossPageRef;
              if (lossRef.current) {
                lossRef.current.setFormData(transformedData);
              } else {
              }
            }, 100);
          } else if (
            response.httpStatus === "NO_CONTENT" ||
            !response.data ||
            !response.data.data
          ) {
            const templateInitialInfo = initialSurveyData["initial-info"];
            console.log(
              "[PreliminaryStage] Original template (before swap):",
              templateInitialInfo,
            );
            const processedInitialInfo = shortcutSwapper(templateInitialInfo);
            const transformedData = {
              initialInformation: processedInitialInfo,
              assetDescription: initialSurveyData["asset-description"],
              lorRequirements: [
                {
                  left: "Policy with the list of the Insured Items.",
                  right: "Health-Certificate at policy commencement.",
                },
                {
                  left: "Pre-Inspection if any?",
                  right: "Claim-form mentioning brief details of loss.",
                },
                {
                  left: "Post Mortem Report by the qualified doctor.",
                  right: "Valuation Report by the qualified doctor.",
                },
                {
                  left: "Witness (5) for Panchama",
                  right: "Any other documents relevant",
                },
              ],
            };
            setTimeout(() => {
              const lossRef = isMarineOrLiability
                ? marineAboutLossRef
                : aboutLossPageRef;
              if (lossRef.current) {
                lossRef.current.setFormData(transformedData);
              } else {
              }
            }, 100);
          } else {
            const templateInitialInfo = initialSurveyData["initial-info"];
            const processedInitialInfo = shortcutSwapper(templateInitialInfo);
            const transformedData = {
              initialInformation: processedInitialInfo,
              assetDescription: initialSurveyData["asset-description"],
              lorRequirements: [
                {
                  left: "Policy with the list of the Insured Items.",
                  right: "Health-Certificate at policy commencement.",
                },
                {
                  left: "Pre-Inspection if any?",
                  right: "Claim-form mentioning brief details of loss.",
                },
                {
                  left: "Post Mortem Report by the qualified doctor.",
                  right: "Valuation Report by the qualified doctor.",
                },
                {
                  left: "Witness (5) for Panchama",
                  right: "Any other documents relevant",
                },
              ],
            };
            setTimeout(() => {
              const lossRef = isMarineOrLiability
                ? marineAboutLossRef
                : aboutLossPageRef;
              if (lossRef.current) {
                lossRef.current.setFormData(transformedData);
              } else {
              }
            }, 100);
          }
        })
        .catch((error) => {
          if (error instanceof Error) {
          }
        })
        .finally(() => {
          setIsLoadingAboutLoss(false);
          setAboutLossDataLoaded(true);
        });
    }
  }, [activeTab, cattleIntimationGenId]);
  useEffect(() => {
    if (activeTab === "about-claim") {
      if (!cattleIntimationGenId) {
        return;
      }
      setIsLoadingAboutClaim(true);
      miscSurveyWizardService
        .getAboutClaim({
          cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
        })
        .then((response) => {
          if (response.httpStatus === "OK" && response.data) {
            const transformedFieldData =
              transformAboutClaimApiResponseToFieldData(response.data);
            setFieldData((prev) => ({
              ...prev,
              ...transformedFieldData,
            }));
            const lossDataPayload: {
              actualTimeOfLoss?: string;
              lossRevealedDate?: string;
            } = {};
            if (transformedFieldData["actual-time-loss"]) {
              lossDataPayload.actualTimeOfLoss =
                transformedFieldData["actual-time-loss"];
            }
            if (transformedFieldData["loss-revealed-date"]) {
              lossDataPayload.lossRevealedDate =
                transformedFieldData["loss-revealed-date"];
            }
            if (Object.keys(lossDataPayload).length > 0) {
              dispatch(setLossData(lossDataPayload));
            }
          } else if (response.httpStatus === "NO_CONTENT" || !response.data) {
          } else {
          }
        })
        .catch((error) => {
          if (error instanceof Error) {
          }
        })
        .finally(() => {
          setIsLoadingAboutClaim(false);
          setAboutClaimDataLoaded(true);
        });
    }
  }, [activeTab, cattleIntimationGenId]);

  useEffect(() => {
    if (!showCommunication && activeTab === "communication") {
      setActiveTab("about-claim");
    }
  }, [showCommunication, activeTab]);

  useEffect(() => {
    const fetchSignature = async () => {
      const surveyorSignUUID = cattleIntimationDetails?.surveyorSignUUID;
      const regAbbreviation = localStorage.getItem("regAbbreviation");

      if (!surveyorSignUUID || !regAbbreviation) return;

      try {
        const response = await miscReportService.getFileByRegAbbreviationAndUid(
          {
            uuid: surveyorSignUUID,
            regAbbreviation,
            uploadType: "sign",
          },
        );

        if (response.base64Data) {
          setSignatureBase64(`data:image/png;base64,${response.base64Data}`);
        }
      } catch (e) {
        console.error("Signature fetch failed", e);
      }
    };

    fetchSignature();
  }, [cattleIntimationDetails]);

  useEffect(() => {
    if (activeTab !== "communication") return;

    if (!cattleIntimationGenId) return;

    setIsLoadingCommunication(true);

    miscSurveyWizardService
      .getMarineCommunication(parseInt(cattleIntimationGenId, 10))
      .then((response) => {
        if (response.httpStatus === "OK" && response.data) {
          const apiData = response.data.data;

          const transformedData = {
            lorRequirements:
              apiData.lorRequirements?.map((item: any) => ({
                left: item.requirementLeftHTML || "",
                right: item.requirementRightHTML || "",
              })) || [],

            lorRemark: apiData.lorRemark || "",

            communicationInsurer: apiData.communicationInsurer || "",

            preservationContent: apiData.preservationContent || "",

            preservationRemark: apiData.preservationRemark || "",

            segregationContent: apiData.segregationContent || "",

            segregationSteps: apiData.segregationSteps || "",

            proximateCause: apiData.proximateCause || "",
          };

          setTimeout(() => {
            if (type === "liability" || type === "fire") {
              engineeringCommunicationPageRef.current?.setFormData(
                transformedData as EngineeringCommunicationFormData,
              );
            } else {
              communicationPageRef.current?.setFormData(
                transformedData as MarineCommunicationFormData,
              );
            }
          }, 100);
        }
      })
      .finally(() => {
        setIsLoadingCommunication(false);
      });

    miscIntimationService
      .getCattleIntimationDetails({
        cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
      })
      .then((response) => {
        setSurveyorName(response.data?.surveyor || "");
      })
      .catch(console.error)
      .finally(() => {
        setIsLoadingCommunication(false);
      });
  }, [activeTab, cattleIntimationGenId]);
  return (
    <div className="h-full w-full overflow-auto print:overflow-visible print:h-auto">
      {isLoadingAboutClaim && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl">
            <svg
              className="animate-spin h-12 w-12 text-blue-600"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span className="text-lg font-semibold text-gray-700">
              Loading about claim data...
            </span>
          </div>
        </div>
      )}
      {isLoadingPolicyData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl">
            <svg
              className="animate-spin h-12 w-12 text-blue-600"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span className="text-lg font-semibold text-gray-700">
              Loading about policy data...
            </span>
          </div>
        </div>
      )}
      {isLoadingAboutLoss && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl">
            <svg
              className="animate-spin h-12 w-12 text-blue-600"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span className="text-lg font-semibold text-gray-700">
              Loading about loss data...
            </span>
          </div>
        </div>
      )}
      {isLoadingCommunication && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl">
            <svg
              className="animate-spin h-12 w-12 text-blue-600"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span className="text-lg font-semibold text-gray-700">
              Loading communication data...
            </span>
          </div>
        </div>
      )}
      {isSaving && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl">
            <svg
              className="animate-spin h-12 w-12 text-green-600"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span className="text-lg font-semibold text-gray-700">
              {activeTab === "about-claim" && "Saving about claim data..."}
              {activeTab === "about-policy" && "Saving about policy data..."}
              {activeTab === "about-loss" && "Saving about loss data..."}
              {activeTab === "communication" && "Saving communication data..."}
            </span>
            <span className="text-sm text-gray-500">
              Please wait while we save your work
            </span>
          </div>
        </div>
      )}
      {isPrinting && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl max-w-md">
            <svg
              className="animate-spin h-12 w-12 text-purple-600"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span className="text-lg font-semibold text-gray-700">
              Processing print request...
            </span>
            <div className="text-sm text-gray-500 text-center">
              <p>Uploading to server</p>
              <p>Generating PDF</p>
              <p>Downloading report</p>
            </div>
          </div>
        </div>
      )}
      {showMap && (
        <MapPageNew
          cattleintimationgenid={cattleIntimationGenId}
          referenceNo={surveyId}
          uuid={cattleIntimationGenId || surveyId}
          tagNo={fieldData["asset-in-proposal"] || ""}
          // refreshParent = {handleCaptureSnapshot}
          onMapImageUpdate={handleMapImageUpdate}
          onClose={() => {
            setRefreshAboutPolicy(1);
            setShowMap(false);
          }}
        />
      )}
      <div className="min-h-full bg-gray-200 py-4 print:p-0 print:m-0 print:bg-white print:h-[297mm]">
        <NavigationTabs
          tabs={computedTabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onDownloadCSV={downloadCSV}
          onUploadCSV={() => fileInputRef.current?.click()}
         onOpenMap={() => {
  if (!readOnly && activeTab === "about-policy") {
    setShowMap(true);
  }
}}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={uploadCSV}
          aria-label="Upload CSV file"
          disabled={readOnly}
        />
    {validationErrors.length > 0 && (
      <div
        id="prelim-validation-summary"
        className="w-[210mm] mx-auto mb-3 rounded-lg border-2 border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 shadow-sm"
      >
        <div className="font-semibold">
          Mandatory fields are missing in this section
        </div>
        <div className="mt-1">
          Please fill the following fields, then click Save Now. The next
          section will remain locked until this section saves successfully.
        </div>
        <ul className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 pl-5 list-disc">
          {validationErrors.map((field) => (
            <li key={field.key}>{field.label}</li>
          ))}
        </ul>
      </div>
    )}

    <RichTextToolbar
      currentFocusedElement={currentFocusedElement}
      activeFormats={activeFormats}
      onCommand={execCommand}
      onImageUpload={() => imageInputRef.current?.click()}
      readOnly={readOnly}
    />
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          aria-label="handleImageUpload"
          onChange={handleImageUpload}
          disabled={readOnly}
        />
        <div className="w-[210mm] h-[297mm] mx-auto bg-white shadow-lg relative overflow-hidden print:shadow-none print:mx-0">
          <div className="absolute inset-0 border-2 border-red-500 pointer-events-none z-20 print:hidden" />
          <div className="absolute top-[4mm] left-[4mm] right-[4mm] bottom-[4mm] border-2 border-magenta-500 pointer-events-none z-20 print:hidden" />
          <div
            ref={printContentRef}
            className="absolute top-[4mm] left-[17mm] w-[176mm] h-[240mm] overflow-auto"
          >
            {activeTab === "about-claim" &&
              (nonMotorType?.toLowerCase() === "liability" ? (
                <EngineeringAboutClaimPage
                  fieldData={fieldData}
                  currentFocusedElement={currentFocusedElement}
                  onFocus={setCurrentFocusedElement}
                  onFieldChange={handleFieldChange}
                  onFormatUpdate={updateFormatStates}
                  surveyId={surveyId}
                  ref={aboutClaimPageRef}
                  readOnly={readOnly}
                />
              ) : (
                <AboutClaimPage
                  fieldData={fieldData}
                  currentFocusedElement={currentFocusedElement}
                  onFocus={setCurrentFocusedElement}
                  onFieldChange={handleFieldChange}
                  onFormatUpdate={updateFormatStates}
                  surveyId={surveyId}
                  ref={aboutClaimPageRef}
                  readOnly={readOnly}
                />
              ))}
            {activeTab === "about-policy" &&
              (nonMotorType?.toLowerCase() === "marine" ? (
                <AboutPolicyMarinePage
                  cattleintimationgenid={Number(cattleIntimationGenId)}
                  tagNo={fieldData["asset-in-proposal"]}
                  refreshTrigger={refreshAboutPolicy}
                  fieldData={fieldData}
                  onFieldChange={handleFieldChange}
                  referenceNo={surveyId}
                  ref={aboutPolicyMarinePageRef}
                  readOnly={readOnly}
                />
              ) : nonMotorType?.toLowerCase() === "liability" ? (
                <AboutPolicyEngineeringPage
                  uuid={surveyId}
                  fieldData={fieldData as any}
                  currentFocusedElement={currentFocusedElement}
                  onFocus={setCurrentFocusedElement}
                  onFieldChange={handleFieldChange}
                  onFormatUpdate={updateFormatStates}
                  referenceNo={surveyId}
                  refreshTrigger={refreshAboutPolicy}
                  cattleintimationgenid={Number(cattleIntimationGenId)}
                  tagNo={fieldData["asset-in-proposal"] || ""}
                  ref={aboutPolicyEngineeringPageRef}
                  readOnly={readOnly}
                />
              ) : (
                <AboutPolicyPageNew
                  cattleintimationgenid={cattleIntimationGenId}
                  uuid={cattleIntimationGenId || surveyId}
                  tagNo={fieldData["asset-in-proposal"] || ""}
                  fieldData={fieldData}
                  currentFocusedElement={currentFocusedElement}
                  onFocus={setCurrentFocusedElement}
                  onFieldChange={handleFieldChange}
                  onFormatUpdate={updateFormatStates}
                  referenceNo={surveyId}
                  refreshTrigger={refreshAboutPolicy}
                  ref={aboutPolicyPageRef}
                  readOnly={readOnly}
                />
              ))}
            {/* {activeTab === 'about-loss' && (
              <AboutLossPageNew
                fieldData={fieldData}
                currentFocusedElement={currentFocusedElement}
                onFocus={setCurrentFocusedElement}
                onFieldChange={handleFieldChange}
                onFormatUpdate={updateFormatStates}
                referenceNo={surveyId}
                cattleintimationgenid={cattleIntimationGenId}
                ref={aboutLossPageRef}
              />
            )} */}
            {activeTab === "about-loss" &&
              (nonMotorType?.toLowerCase() === "marine" ||
                nonMotorType?.toLowerCase() === "liability" ? (
                <MarineAboutLoss
                  fieldData={fieldData}
                  currentFocusedElement={currentFocusedElement}
                  onFocus={setCurrentFocusedElement}
                  onFieldChange={handleFieldChange}
                  onFormatUpdate={updateFormatStates}
                  referenceNo={surveyId}
                  cattleintimationgenid={cattleIntimationGenId}
                  ref={marineAboutLossRef}
                  readOnly={readOnly}
                />
              ) : (
                <AboutLossPageNew
                  fieldData={fieldData}
                  currentFocusedElement={currentFocusedElement}
                  onFocus={setCurrentFocusedElement}
                  onFieldChange={handleFieldChange}
                  onFormatUpdate={updateFormatStates}
                  referenceNo={surveyId}
                  cattleintimationgenid={cattleIntimationGenId}
                  ref={aboutLossPageRef}
                  readOnly={readOnly}
                  disableTemplateFetch={
                    nonMotorType?.toLowerCase() === "fire" ||
                    new URLSearchParams(window.location.search)
                      .get("nonMotorType")
                      ?.toLowerCase() === "fire"
                  }
                />
              ))}
            {activeTab === "communication" &&
              (type === "liability" || type === "fire" ? (
                <EngineeringCommunication
                  fieldData={fieldData}
                  currentFocusedElement={currentFocusedElement}
                  onFocus={setCurrentFocusedElement}
                  onFieldChange={handleFieldChange}
                  onFormatUpdate={updateFormatStates}
                  ref={engineeringCommunicationPageRef}
                  surveyorName={surveyorName}
                  signatureBase64={signatureBase64}
                  readOnly={readOnly}
                />
              ) : (
                <MarineCommunication
                  fieldData={fieldData}
                  currentFocusedElement={currentFocusedElement}
                  onFocus={setCurrentFocusedElement}
                  onFieldChange={handleFieldChange}
                  onFormatUpdate={updateFormatStates}
                  ref={communicationPageRef}
                  surveyorName={surveyorName}
                  signatureBase64={signatureBase64}
                  readOnly={readOnly}
                />
              ))}
          </div>
        </div>
        <div className="w-[210mm] mx-auto mt-6 flex justify-end border-t border-slate-200 pt-4 print:hidden">
          <Button
            disabled={readOnly}
            onClick={handleSave}
            className="h-10 min-w-[160px] rounded-md border-2 border-[#1565c0] bg-[#e3f2fd] px-6 font-semibold text-black shadow-sm hover:bg-[#bbdefb] disabled:bg-slate-200 disabled:text-black disabled:opacity-100"
          >
            <Save className="w-4 h-4" />
            Save Now
          </Button>
        </div>
          <style
            dangerouslySetInnerHTML={{
              __html: `
          @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&family=Roboto+Condensed:wght@300;400;700&display=swap');
          
          .font-roboto {
            font-family: 'Roboto', sans-serif;
          }
          
          .font-roboto-condensed {
            font-family: 'Roboto Condensed', sans-serif;
          }
          
          /* Enhanced focus states for better UX */
          [contenteditable]:focus {
            outline: 2px solid #3b82f6;
            outline-offset: 1px;
            background-color: #eff6ff;
          }
          
          /* Smooth transitions for interactive elements */
          button, [contenteditable] {
            transition: all 0.2s ease-in-out;
          }

          /* Print styles */
          @media print {
            @page {
              size: A4;
              margin: 0;
            }
            
            body {
              margin: 0 !important;
              padding: 0 !important;
              background: white !important;
            }

            /* Remove all backgrounds and ensure white background */
            * {
              background: transparent !important;
            }
          }
        `,
            }}
          />
      </div>
    </div>
  );
}
