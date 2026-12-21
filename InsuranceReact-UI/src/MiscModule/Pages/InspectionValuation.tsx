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
import InspectionValuationPage, {
  InspectionValuationPageRef,
} from "./InspectionValuationPage";
import MapPageNew from "../PreliminaryStageTabs/MapPageNew";
import { useRichTextEditor } from "../hooks/useRichTextEditor";
import { useCSVManager } from "../hooks/useCSVManager";
import { miscPreliminaryService } from "../services/misc-preliminary-service";
import type { SaveCattleAboutPolicyRequest } from "../services/misc-preliminary-service";
import { miscSurveyWizardService } from "../services/misc-survey-wizard-service";
import { miscReportService } from "../services/misc-report-service";
// import type { SaveCattleReportRequest } from '../services/misc-report-service';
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
} from "../helperFunction/preliminaryStageHelpers";
import {
  downloadPdfFromBase64,
  createPdfBackendPayload,
} from "../helperFunction/pdfGenerator";
// import { downloadHtmlWithInlineStyles, generateHtmlWithInlineStyles } from '../helperFunction/htmlDownloader';
import { downloadHtmlWithInlineStyles } from "../helperFunction/htmlDownloader";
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
import { miscIntimationService } from "../services/misc-intimation-service";
import { useReactToPrint } from "react-to-print";
import { API_BASE_URL } from "../../api-constants/baseUrls";
const CURRENT_REPORT_ID = "preliminary-stage-001";
import {
  saveInspectionEvaluation,
  getInspectionEvaluation,
  transformInspectionEvaluationToFieldData,
} from "../helperFunction/saveInspectionEvaluation";

export function InspectionValuation({ surveyId }: { surveyId: string }) {
  const [searchParams] = useSearchParams();
  const inspectionGenId =
    searchParams.get("InspectionGenId") || searchParams.get("inspectionGenId");

  const referenceNo = searchParams.get("referenceNo") || surveyId || "";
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
  const [isSaving, setIsSaving] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [refreshAboutPolicy, setRefreshAboutPolicy] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const valuationPageRef = useRef<InspectionValuationPageRef>(null);
  const communicationPageRef = useRef<MarineCommunicationPageRef>(null);
  const printContentRef = useRef<HTMLDivElement>(null);
 const handlePrintValuation = useReactToPrint({
  contentRef: printContentRef,

  documentTitle: `Valuation_Report_${referenceNo || surveyId || "draft"}`,

  pageStyle: `
    @page {
      size: A4 portrait;
      margin: 0;
    }

    html, body {
      margin: 0 !important;
      padding: 0 !important;
      background: #ffffff !important;
      color: #111111 !important;
    }

    body * {
      visibility: visible !important;
      box-sizing: border-box !important;
    }

    .valuation-doc {
      display: block !important;
      width: 210mm !important;
      color: #111111 !important;
    }

    .valuation-page {
      display: block !important;
      visibility: visible !important;
      position: relative !important;
      width: 210mm !important;
      height: 297mm !important;
      min-height: 297mm !important;
      max-height: 297mm !important;
      margin: 0 !important;
      padding: 8mm 11mm 7mm 11mm !important;
      overflow: hidden !important;
      background: #ffffff !important;
      color: #111111 !important;
      box-shadow: none !important;
      break-after: page;
      page-break-after: always;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .valuation-page:last-child {
      break-after: auto !important;
      page-break-after: auto !important;
    }

    .vr-notes-add,
    .vr-notes-remove {
      display: none !important;
    }

    * {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
  `,
});
  const nonMotorType = useSelector(
    (state: any) => state.miscIntimation.nonMotorType,
  );
  const aboutPolicyMarinePageRef = useRef<AboutPolicyMarinePageRef>(null);

  const marineAboutLossRef = useRef<MarineAboutLossRef>(null);
  const [signatureBase64, setSignatureBase64] = useState("");
  const cattleIntimationDetails = useSelector(
    (state: RootState) => state.miscIntimation.cattleIntimationDetails,
  );
  const isMarine = nonMotorType?.toLowerCase() === "marine";
  const [surveyorName, setSurveyorName] = useState("");
  const [surveyorSignUUID, setSurveyorSignUUID] = useState("");
  const computedTabs = useMemo(() => {
    return [{ id: "about-claim", label: "Valuation" }];
  }, []);

  const handleMapImageUpdate = (
    image: string,
    imageUuid?: string,
    lat?: number,
    lng?: number,
    address?: string,
  ) => {
    setCapturedMap(image);

    if (lat !== undefined) {
      onFieldChange("latitude", lat.toFixed(6));
    }

    if (lng !== undefined) {
      onFieldChange("longitude", lng.toFixed(6));
    }

    if (address) {
      onFieldChange("property-address", address);
    }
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
  const base64ToBlob = (
    base64: string,
    contentType: string = "application/pdf",
  ): Blob => {
    const byteCharacters = atob(base64);
    const byteArrays: Uint8Array[] = [];

    for (let offset = 0; offset < byteCharacters.length; offset += 512) {
      const slice = byteCharacters.slice(offset, offset + 512);
      const byteNumbers = new Array(slice.length);

      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }

      byteArrays.push(new Uint8Array(byteNumbers));
    }

    return new Blob(byteArrays, { type: contentType });
  };
  const printDocument = useCallback(async () => {
    if (!cattleIntimationGenId) {
      return;
    }
    if (!printContentRef.current) {
      return;
    }
    try {
      setIsPrinting(true);
      // try {
      //   let filename = 'preliminary-stage.html';
      //   // let pageTitle = 'Preliminary Stage Report';
      //   let docName = 'Preliminary_stage_report';
      //   switch (activeTab) {
      //     case 'about-claim':
      //       filename = 'about-claim.html';
      //       // let pageTitle = 'About Claim Report';
      //       docName = 'About_claim_report';
      //       break;
      //     case 'about-policy':
      //       filename = 'about-policy.html';
      //       //pageTitle = 'About Policy Report';
      //       docName = 'About_policy_report';
      //       break;
      //     case 'about-loss':
      //       filename = 'about-loss.html';
      //       // pageTitle = 'About Loss Report';
      //       docName = 'About_loss_report';
      //       break;
      //     case 'communication':
      //       filename = 'communication.html';
      //       // pageTitle = 'Communication Report';
      //       docName = 'Communication_report';
      //       break;
      //     default:
      //   }
      //   await downloadHtmlWithInlineStyles(
      //     printContentRef.current,
      //     filename,
      //     //pageTitle
      //   );
      //   toast.success(`HTML file downloaded locally: ${filename}`, { duration: 3000 });
      // } catch (htmlError) {
      //   toast.error('Failed to download HTML file locally');
      // }
      let docName = "Preliminary_stage_report";
      // let pageTitle = 'Preliminary Stage Report';
      switch (activeTab) {
        case "about-claim":
          docName = "About_claim_report";
          // pageTitle = 'About Claim Report';
          break;
        case "about-policy":
          docName = "About_policy_report";
          // pageTitle = 'About Policy Report';
          break;
        case "about-loss":
          docName = "About_loss_report";
          // pageTitle = 'About Loss Report';
          break;
        case "communication":
          docName = "Communication_report";
          // pageTitle = 'Communication Report';
          break;
        default:
      }
      // const completeHtml = await generateHtmlWithInlineStyles(
      //   printContentRef.current,
      //   pageTitle
      // );
      // // const htmlBlob = new Blob([completeHtml], { type: 'text/html' });
      // // toast.info('Uploading HTML to server...', { duration: 2000 });
      // // const reportRequest: SaveCattleReportRequest = {
      // //   file: htmlBlob,
      // //   cattleIntimationGenId: parseInt(cattleIntimationGenId, 10),
      // //   docName: docName
      // // };
      // const response = await miscReportService.saveCattleReport(reportRequest);
      // toast.success(`Report uploaded to server! Document ID: ${response.data.documentId}`, { duration: 5000 });
      // try {
      //   // const docUuid = response.data.docUuid;
      //   // const referenceNo = response.data.referenceNo;

      //   toast.info('Fetching PDF from server...', { duration: 2000 });
      //   const pdfResponse = await miscReportService.getFileByReferenceNoAndUid({
      //     uuid: docUuid,
      //     referenceNo: referenceNo,
      //     uploadType: 'report'
      //   });
      //   const base64Data = pdfResponse.data.base64Data;
      //   if (base64Data) {
      //     let pdfFilename = 'preliminary-stage-report.pdf';
      //     switch (activeTab) {
      //       case 'about-claim':
      //         pdfFilename = 'about-claim-report.pdf';
      //         break;
      //       case 'about-policy':
      //         pdfFilename = 'about-policy-report.pdf';
      //         break;
      //       case 'about-loss':
      //         pdfFilename = 'about-loss-report.pdf';
      //         break;
      //       case 'communication':
      //         pdfFilename = 'communication-report.pdf';
      //         break;
      //     }
      //     const base64WithPrefix = `data:application/pdf;base64,${base64Data}`;
      //     downloadPdfFromBase64(base64WithPrefix, pdfFilename, true);
      //     toast.success(`PDF downloaded: ${pdfFilename}`, { duration: 3000 });
      //     const fileSizeBytes = (base64Data.length * 3) / 4;
      //     const fileSizeKB = (fileSizeBytes / 1024).toFixed(2);
      //     let reduxTab = 'About Claim';
      //     switch (activeTab) {
      //       case 'about-claim':
      //         reduxTab = 'About Claim';
      //         break;
      //       case 'about-policy':
      //         reduxTab = 'About Policy';
      //         break;
      //       case 'about-loss':
      //         reduxTab = 'About Loss';
      //         break;
      //       case 'communication':
      //         reduxTab = 'Communication';
      //         break;
      //     }
      //     dispatch(updateFileBase64({
      //       page: 'Preliminary Stage',
      //       tab: reduxTab,
      //       fileBase64: base64WithPrefix,
      //       fileSizeKB: fileSizeKB
      //     }));
      //   } else {
      //     toast.warning('PDF fetched but no data available');
      //   }
      toast.info("Generating PDF...", { duration: 2000 });

      //const pdfBase64 = await valuationPageRef.current!.generatePdfBase64();
      if (!valuationPageRef.current) {
        toast.error("Unable to generate PDF");
        return;
      }

      const pdfBase64 = await valuationPageRef.current.generatePdfBase64();
      const pdfBlob = base64ToBlob(pdfBase64.split(",")[1]);

      const pdfFile = new File([pdfBlob], `${docName}.pdf`, {
        type: "application/pdf",
      });

      toast.info("Uploading PDF...", { duration: 2000 });

      console.log("PDF File:", pdfFile);
      console.log("PDF File Name:", pdfFile.name);
      console.log("PDF File Size:", pdfFile.size);
      console.log("Upload Type:", "report");

      const uploadResponse = await miscReportService.uploadFile({
        file: pdfFile,
        referenceNo,
        uploadType: "document",
      });

      const docUuid = uploadResponse.uuid;

      await miscReportService.finalDocumentSubmission({
        vehicleNumber: fieldData["vehicle-reg-no"] || "",
        companyGenId: companyGenId || "",
        referenceNo,
        insurenceGenId: cattleIntimationGenId || "",
        action: "submit",
        documents: [
          {
            docUuid,
            docName: `${docName}.pdf`,
            docType: "application/pdf",
            docUploadTime: new Date().toISOString(),
          },
        ],
      });

      dispatch(
        updateFileBase64({
          page: "Preliminary Stage",
          tab: "About Claim",
          fileBase64: pdfBase64,
          fileSizeKB: ((pdfBase64.split(",")[1].length * 3) / 4 / 1024).toFixed(
            2,
          ),
        }),
      );

      downloadPdfFromBase64(pdfBase64, `${docName}.pdf`, true);

      toast.success("PDF generated and uploaded successfully!");
      // } catch (pdfFetchError) {
      //   if (pdfFetchError instanceof Error) {
      //     toast.warning(`Report uploaded but PDF download failed: ${pdfFetchError.message}`);
      //   } else {
      //     toast.warning('Report uploaded but PDF download failed');
      //   }
      // }
    } catch (error) {
      if (error instanceof Error) {
        toast.error(`Failed to process report: ${error.message}`);
      } else {
        toast.error("Failed to process report. Please try again.");
      }
    } finally {
      setIsPrinting(false);
    }
  }, [
    activeTab,
    cattleIntimationGenId,
    referenceNo,
    companyGenId,
    fieldData,
    dispatch,
  ]);

  const handleSave = useCallback(() => {
    if (activeTab === "about-claim") {
      // NEW: vehicle inspection valuation flow (uses inspectionGenId + referenceNo)
      if (inspectionGenId && referenceNo) {
        if (!companyGenId) {
          toast.error(
            "Unable to save - Missing companyGenId. Please log in again.",
          );
          return;
        }

        setIsSaving(true);
        toast.info("Saving inspection valuation...", { duration: 2000 });

        const dataToSave =
          valuationPageRef.current?.getMergedFieldData() ?? fieldData;

        saveInspectionEvaluation(dataToSave, {
          companyGenId,
          inspectionGenId: parseInt(inspectionGenId, 10),
          referenceNo,
        })
          .then(() => {
            toast.success("Inspection valuation saved successfully!", {
              duration: 3000,
            });
            dispatch(incrementStatusRefreshTrigger());
          })
          .catch((error) => {
            toast.error(
              error instanceof Error
                ? `Failed to save: ${error.message}`
                : "Failed to save inspection valuation. Please try again.",
            );
          })
          .finally(() => {
            setIsSaving(false);
          });

        return;
      }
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
      miscSurveyWizardService
        .saveAboutClaim(apiPayload)
        .then((response) => {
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

      if (nonMotorType === "marine" && aboutPolicyMarinePageRef.current) {
        const marinePolicyApiPayload =
          aboutPolicyMarinePageRef.current.getFormData();

        const saveMarineRequest = {
          data: marinePolicyApiPayload.data,
          metadata: {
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
      } else if (aboutPolicyPageRef.current) {
        const aboutPolicyApiPayload = aboutPolicyPageRef.current.getFormData();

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
    const lossRef =
      nonMotorType?.toLowerCase() === "marine"
        ? marineAboutLossRef
        : aboutLossPageRef;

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
        const isMarineLoss = nonMotorType?.toLowerCase() === "marine";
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
        miscSurveyWizardService
          .saveAboutLoss(saveAboutLossPayload)
          .then((response) => {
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

    if (activeTab === "communication" && communicationPageRef.current) {
      const communicationData = communicationPageRef.current.getFormData();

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
    dispatch,
  ]);

  const handleGeneratePdfTest = useCallback(async () => {
    let pageRef: any = null;
    let tabName = "";
    switch (activeTab) {
      case "about-claim":
        pageRef = valuationPageRef;
        tabName = "About Claim";
        break;
      case "about-policy":
        pageRef = aboutPolicyPageRef;
        tabName = "About Policy";
        break;
      case "about-loss":
        pageRef =
          nonMotorType?.toLowerCase() === "marine"
            ? marineAboutLossRef
            : aboutLossPageRef;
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

      if (coordinatesResponse) {
        const latestLat = parseFloat(coordinatesResponse.latitude).toFixed(6);
        const latestLng = parseFloat(coordinatesResponse.longitude).toFixed(6);
        const address = coordinatesResponse.address || "";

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
          "property-address": address,
        }));
      }
    } catch (error) {
      console.error("Failed to fetch coordinates", error);
    }
  };

  useEffect(() => {
    if (!inspectionGenId || !referenceNo) return;

    const fetchInspectionDetails = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/inspection/getInspectionDetails?InspectionGenId=${inspectionGenId}&referenceNo=${referenceNo}`,
        );

        const result = await response.json();

        console.log("Inspection Details API", result);

        if (result?.httpStatus === "OK") {
          const data = result.data;

        setFieldData(prev => ({
          ...prev,
          "ref-no": referenceNo,
          "dated": new Date().toLocaleDateString("en-GB"),
          "assignmentSource": data.assignmentSource ?? "",
          "report-title": "VALUATION REPORT",
          "date-of-inspection": data.assignmentDate
            ? `${new Date(data.assignmentDate).toLocaleDateString("en-GB")} at ${data.assignmentTime || ""}`
            : "",
          "to-bank-name": data.assigningBankName ?? "",
          "assigningBankAddress": data.assigningBankAddress ?? "",
          "to-branch": data.branch ?? "",
          "vehicle-reg-no": data.registrationNumber ?? "",
          "dor": data.registrationDate
            ? new Date(data.registrationDate).toLocaleDateString("en-GB")
            : "",
          "owner-name": data.ownerName ?? "",
          "owner-address": data.ownerAddress ?? "",
          "make-variant":
            `${data.make ?? ""} ${data.model ?? ""} ${data.variant ?? ""} ${data.year ?? ""}`.trim(),
          "hpa-finance": data.hypothecatingBank ?? "",
          "status-value": "Active",
          "verification-comment": "No discrepancy found.",
          "general-details-owner": data.ownerName ?? "",
          "gd-reg-no": data.registrationNumber ?? "",
          "gd-model": data.year ?? "",
          "gd-dor": data.registrationDate
            ? new Date(data.registrationDate).toLocaleDateString("en-GB")
            : "",
          "gd-color": data.color ?? "",
          "gd-variant":
            `${data.make ?? ""} ${data.model ?? ""} ${data.variant ?? ""}`.trim(),
          "gd-use-of-veh": data.vehicleCategory ?? "",
          "gd-chassis-no": data.chassisNumber ?? "",
          "gd-motor-no": data.engineNumber ?? "",
          "gd-fuel": data.fuelType ?? "",
          "gd-odometer": data.odometer ?? "",
          "ins-company": data.assigningBankName ?? "",
          "regards-name": data.surveyor ?? "",
          "firm-name": localStorage.getItem("fullName") || "",
        }));
        if (result?.data?.surveyorSignUUID) {
  setSurveyorSignUUID(result.data.surveyorSignUUID);
}
      }
    } catch (err) {
      console.error("Inspection API Error", err);
    }
  };
const fetchSurveyorSignUUID = async () => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/inspection/getInspectionDetails?InspectionGenId=${inspectionGenId}&referenceNo=${referenceNo}`
    );
    const result = await response.json();
    if (result?.data?.surveyorSignUUID) {
      setSurveyorSignUUID(result.data.surveyorSignUUID);
    }
  } catch (err) {
    console.error("Surveyor sign UUID fetch error", err);
  }
};
  const loadExistingEvaluation = async () => {
    try {
      const evalResult = await getInspectionEvaluation(parseInt(inspectionGenId, 10));

        console.log("Inspection Evaluation API", evalResult);

        if (evalResult?.httpStatus === "OK" && evalResult?.data) {
          // Saved evaluation already exists -> load it as-is, don't touch vehicle-master fetch
          const transformed = transformInspectionEvaluationToFieldData(
            evalResult.data,
          );
          setFieldData((prev) => ({
            ...prev,
            ...transformed,
            "report-title": "VALUATION REPORT",
          }));
          return true; // signal: loaded from saved evaluation
        }
      } catch (err) {
        console.log(
          "No existing saved evaluation found, will prefill from vehicle master",
          err,
        );
      }
      return false;
    };

    (async () => {
      const loaded = await loadExistingEvaluation();
      if (!loaded) {
        // Fresh inspection, never saved before -> prefill from vehicle master details
        await fetchInspectionDetails();
      } else {
        await fetchSurveyorSignUUID(); // â† ye line add karo
      }
    })();
  }, [inspectionGenId, referenceNo]);
  useEffect(() => {
    if (activeTab === "about-policy") {
      if (!cattleIntimationGenId) {
        return;
      }
      setIsLoadingPolicyData(true);
      const request =
        nonMotorType === "marine"
          ? { cattleIntimationGenId: parseInt(cattleIntimationGenId, 10) }
          : { cattleIntimationGenId: parseInt(cattleIntimationGenId, 10) };
      console.log("nonMotorType =", nonMotorType);
      const apiCall =
        nonMotorType === "marine"
          ? miscPreliminaryService.getMarineAboutPolicy(request)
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
            console.log("Marine GET API", apiData);
            const transformedData =
              nonMotorType === "marine"
                ? transformMarineAboutPolicyApiResponseToFieldData(apiData)
                : transformAboutPolicyApiResponseToFieldData(apiData);
            console.log("Transformed Marine Data", transformedData);
            if (cattleCoordinatesData) {
              transformedData["latitude"] = cattleCoordinatesData.lat;
              transformedData["longitude"] = cattleCoordinatesData.lng;
              transformedData["property-address"] =
                cattleCoordinatesData.address;
            }
            setAboutPolicyData(transformedData);
            setFieldData((prev) => ({
              ...prev,
              ...transformedData,
            }));
          } else {
            setAboutPolicyData(null);
            if (cattleCoordinatesData) {
              setFieldData((prev) => ({
                ...prev,
                latitude: cattleCoordinatesData.lat,
                longitude: cattleCoordinatesData.lng,
                "property-address": cattleCoordinatesData.address,
              }));
            }
          }
          setIsLoadingPolicyData(false);
        })
        .catch((error) => {
          setAboutPolicyData(null);
          setIsLoadingPolicyData(false);
        });
    }
  }, [activeTab, cattleIntimationGenId, refreshAboutPolicy, nonMotorType]);

  useEffect(() => {
    if (activeTab === "about-loss") {
      if (!cattleIntimationGenId) {
        return;
      }
      setIsLoadingAboutLoss(true);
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
              const lossRef =
                nonMotorType?.toLowerCase() === "marine"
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
              const lossRef =
                nonMotorType?.toLowerCase() === "marine"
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
              const lossRef =
                nonMotorType?.toLowerCase() === "marine"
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
        });
    }
  }, [activeTab, cattleIntimationGenId]);

  useEffect(() => {
    const fetchSignature = async () => {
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
  }, [surveyorSignUUID]);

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
            communicationPageRef.current?.setFormData(transformedData);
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
          onMapImageUpdate={handleMapImageUpdate}
          onClose={() => {
            setRefreshAboutPolicy(1);
            setShowMap(false);
          }}
        />
      )}
      <div className="min-h-full bg-gray-200 py-4 print:p-0 print:m-0 print:bg-white">
        <NavigationTabs
          tabs={computedTabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onDownloadCSV={downloadCSV}
          onUploadCSV={() => fileInputRef.current?.click()}
          onOpenMap={() => {
            if (activeTab === "about-policy") setShowMap(true);
          }}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={uploadCSV}
          aria-label="Upload CSV file"
        />
        <RichTextToolbar
          currentFocusedElement={currentFocusedElement}
          activeFormats={activeFormats}
          onCommand={execCommand}
          onPrint={printDocument}
          onImageUpload={() => imageInputRef.current?.click()}
        />
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          aria-label="handleImageUpload"
          onChange={handleImageUpload}
        />

        {/*
          IMPORTANT: InspectionValuationPage now renders its OWN two full
          A4 (210mm x 297mm) pages internally. It must NOT be squeezed into
          a fixed-width/height frame here -- that was the cause of the
          horizontal scrollbar and the missing second page. We just center
          it and let it size itself.
        */}
        <div
  ref={printContentRef}
  className="w-full flex justify-center print:block"
  style={{
    overflow: "visible",
    background: "#ffffff",
  }}
>
          {activeTab === "about-claim" && (
            <InspectionValuationPage
              fieldData={fieldData}
              currentFocusedElement={currentFocusedElement}
              onFocus={setCurrentFocusedElement}
              onFieldChange={handleFieldChange}
              onFormatUpdate={updateFormatStates}
              surveyId={surveyId}
              signatureBase64={signatureBase64}
              ref={valuationPageRef}
            />
          )}
        </div>

        <div className="w-[210mm] mx-auto mt-4 flex justify-end items-center gap-2 print:hidden">
          <Button
            onClick={handleSave}
            className="h-10 min-w-[160px] rounded-md border-2 border-[#1565c0] bg-[#e3f2fd] px-6 font-semibold text-black shadow-sm hover:bg-[#bbdefb] disabled:bg-slate-200 disabled:text-black disabled:opacity-100"
          >
            <Save className="w-4 h-4" />
            Save Now
          </Button>
          {!isMarine && (
            <Button
              onClick={handlePrintValuation}
              className="bg-gray-600 hover:bg-gray-700 text-white px-5 py-2.5 font-semibold flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print
            </Button>
          )}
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

          [contenteditable]:focus {
            outline: 2px solid #3b82f6;
            outline-offset: 1px;
            background-color: #eff6ff;
          }

          button, [contenteditable] {
            transition: all 0.2s ease-in-out;
          }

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
          }
        `,
            }}
          />
        </div>
      </div>
    </div>
  );
}
