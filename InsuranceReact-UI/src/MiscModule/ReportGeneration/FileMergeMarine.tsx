import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Eye, EyeOff, GripVertical, FileText, Calendar, HardDrive, FileStack, Loader2, CheckCircle, X, RefreshCw } from 'lucide-react';
import { useAppSelector } from '../../store/hooks';
import { selectAllFiles } from '../../store/selectors/fileInfoSelectors';
import {
  selectReferenceNo,
  selectCattleIntimationGenIdFromMisc,
  selectCompanyGenId,
  selectAssetDetail
} from '../../store/selectors/miscIntimationSelectors';
import type { FileEntry } from '../../store/slices/fileInfoSlice';
import { updateFileBase64 } from '../../store/slices/fileInfoSlice';
import PDFPreviewModal from '../components/PDFPreviewModal';
import { PDFDocument } from 'pdf-lib';
import { miscReportService } from '../services/misc-report-service';
import { miscSurveyWizardService } from '../services/misc-survey-wizard-service';
import { miscPreliminaryService } from '../services/misc-preliminary-service';
import { miscIntimationService } from '../services/misc-intimation-service';
import { useDispatch } from 'react-redux';
import { toast } from 'sonner@2.0.3';

// Import sub-components for off-screen rendering
import CoverPage from '../annexure/pages/CoverPage';
import AboutClaimPage from '../PreliminaryStageTabs/AboutClaimPage';
import AboutPolicyMarinePage from '../PreliminaryStageTabs/AboutPolicyMarinePage';
import MarineAboutLoss from '../PreliminaryStageTabs/MarineAboutLoss';
import MarineCommunication from '../PreliminaryStageTabs/MarineCommunication';
import MarineJir from '../Workflow/MarineJir';
import { MarineAssessment } from '../Workflow/MarineAssessment';

// Types & Initial Data
import { initialAnnexureData } from '../annexure/data/annexure-data';
import { initialSurveyData } from '../../MISC_DUMMY_DATA/SurveyFieldData';
import { aboutPolicyFieldData } from '../../MISC_DUMMY_DATA/AboutPolicyPageDummyData';
import {
  transformAboutClaimApiResponseToFieldData,
  transformMarineAboutPolicyApiResponseToFieldData
} from '../helperFunction/preliminaryStageHelpers';

// Refs Interfaces
import type { CoverPageRef } from '../annexure/pages/CoverPage';
import type { AboutClaimPageRef } from '../PreliminaryStageTabs/AboutClaimPage';
import type { AboutPolicyMarinePageRef } from '../PreliminaryStageTabs/AboutPolicyMarinePage';
import type { MarineAboutLossRef } from '../PreliminaryStageTabs/MarineAboutLoss';
import type { MarineCommunicationPageRef } from '../PreliminaryStageTabs/MarineCommunication';
import type { MarineJirRef } from '../Workflow/MarineJir';
import type { MarineAssessmentRef } from '../Workflow/MarineAssessment';

import {
  MarineConclusion,
  type MarineConclusionRef
} from "../Workflow/MarineConclusion";
import {
  MarineReportMetadataSidebar,
  type MarineReportMetadataSidebarRef
} from '../Workflow/MarineReportMetadataSidebar';

const initialFiles: FileEntry[] = [
  { page: 'Annexure', tab: 'Cover-Page', index: 0, fileBase64: '' },
  { page: 'Preliminary Stage', tab: 'About Claim', index: 1, fileBase64: '' },
  { page: 'Preliminary Stage', tab: 'About Policy', index: 2, fileBase64: '' },
  { page: 'Preliminary Stage', tab: 'About Loss', index: 3, fileBase64: '' },
  { page: 'Preliminary Stage', tab: 'Communication', index: 4, fileBase64: '' },
  { page: 'General Information', tab: 'General Information', index: 5, fileBase64: '' },
  { page: 'Conclusion', tab: 'Conclusion', index: 6, fileBase64: '' },
  { page: 'JIR', tab: 'JIR', index: 7, fileBase64: '' },
  { page: 'Assessment', tab: 'Assessment', index: 8, fileBase64: '' }

];

function fileKey(file: FileEntry): string {
  return `${file.page}::${file.tab}`;
}

export default function FileMergeMarine() {
  console.log('[FileMergeMarine] Component rendered');
  const dispatch = useDispatch();

  // Get data from Redux
  const referenceNo = useAppSelector(selectReferenceNo);
  const cattleIntimationGenId = useAppSelector(selectCattleIntimationGenIdFromMisc);
  const companyGenId = useAppSelector(selectCompanyGenId);
  const assetDetail = useAppSelector(selectAssetDetail);

  // Component refs for offscreen triggering
  const coverPageRef = useRef<CoverPageRef>(null);
  const aboutClaimPageRef = useRef<AboutClaimPageRef>(null);
  const aboutPolicyMarinePageRef = useRef<AboutPolicyMarinePageRef>(null);
  const marineAboutLossRef = useRef<MarineAboutLossRef>(null);
  const marineCommunicationPageRef = useRef<MarineCommunicationPageRef>(null);
  const marineJirRef = useRef<MarineJirRef>(null);
  const marineAssessmentRef = useRef<MarineAssessmentRef>(null);
  const marineConclusionRef = useRef<MarineConclusionRef>(null);
  const incidentReportRef = useRef<MarineReportMetadataSidebarRef>(null);

  // States
  const [orderedFiles, setOrderedFiles] = useState<FileEntry[]>(initialFiles);
  const [hiddenFiles, setHiddenFiles] = useState<Set<string>>(new Set());
  const [previewFile, setPreviewFile] = useState<FileEntry | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Loading states
  const [isMerging, setIsMerging] = useState(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Component local hydration data
  const [aboutClaimData, setAboutClaimData] = useState<any>(initialSurveyData);
  const [aboutPolicyData, setAboutPolicyData] = useState<any>(aboutPolicyFieldData);
  const [aboutLossData, setAboutLossData] = useState<any>(null);
  const [communicationData, setCommunicationData] = useState<any>(null);
  const [surveyorName, setSurveyorName] = useState('');
  const [signatureBase64, setSignatureBase64] = useState('');

  // Incident report local hydration data
  const [incidentFormData, setIncidentFormData] = useState<any>({
    consignor: "", consignorAddress: "", consignee: "", consigneeAddress: "", origin: "", destination: "",
    transportedBy: "", transporterAddressContact: "", typeOfGoods: "", dispatchDate: "", transportMode: "Road",
    multimodalRoute: "", awbNo: "", airDate: "", flightNo: "", airRoute: "", airOtherDetails: "",
    bookingReference: "", railwayReceiptNo: "", railDate: "", wagonNo: "", railRoute: "", railOtherDetails: "",
    courierName: "", trackingNumber: "", courierBookingDate: "", courierOtherDetails: "", bolNo: "",
    seaShipmentDate: "", vesselNo: "", seaRoute: "", seaOtherDetails: "", dateOfLoss: "", spotConducted: "",
    spotConductedBy: "", reachedInTown: "", arrivalAtDestination: "", deliveryExamination: "", placeOfLoss: "",
    totalItemsQuantity: "", entireCargoReached: "", missingCargo: "", perilOfLoss: "", natureOfLoss: "",
    placeOfFinalSurvey: "", firAny: "", witnesses: "", causeOfLossDetailed: "", claimantRepresentative: "",
    claimantContact: "", transhipmentMode: "No Tranship.", secondaryVehicleDetail: "", secondaryVehicleNumber: "",
    secondaryRegisteredOn: "", secondaryPermitDetails: "", secondaryFitnessDetails: "", secondaryGvwKg: "",
    secondaryUnladenWeightKg: "", secondaryPayloadCapacity: "", secondaryCarrierOtherDetails: "",
    vehicleDetail: "", vehicleNumber: "", registeredOn: "", permitDetails: "", fitnessDetails: "",
    gvwKg: "", unladenWeightKg: "", payloadCapacity: "", carrierOtherDetails: "", commentOnTransitClause: "",
    carrierRoadworthiness: "", cargoRoadworthiness: "", exclusionBreachOfWarranty: "", finalNote: ""
  });
  const [incidentInvoices, setIncidentInvoices] = useState<any[]>([]);
  const [incidentEwayBills, setIncidentEwayBills] = useState<any[]>([]);
  const [incidentGrLrItems, setIncidentGrLrItems] = useState<any[]>([]);

  // Hydration sync effects for ref-based children
  useEffect(() => {
    if (aboutLossData && marineAboutLossRef.current) {
      console.log('[FileMergeMarine] Syncing AboutLoss ref form data');
      marineAboutLossRef.current.setFormData(aboutLossData);
    }
  }, [aboutLossData, marineAboutLossRef]);

  useEffect(() => {
    if (communicationData && marineCommunicationPageRef.current) {
      console.log('[FileMergeMarine] Syncing Communication ref form data');
      marineCommunicationPageRef.current.setFormData(communicationData);
    }
  }, [communicationData, marineCommunicationPageRef]);

  const generateAllPdfs = async () => {
    if (!cattleIntimationGenId) {
      toast.error('Missing Cattle Intimation ID. Cannot load data.');
      return;
    }

    setIsLoadingFiles(true);
    setLoadingStep('Hydrating survey details...');

    try {
      const id = parseInt(cattleIntimationGenId, 10);
      console.log('[FileMergeMarine] Starting data hydration for ID:', id);

      // Fetch all required pages in parallel
      const [claimRes, policyRes, lossRes, commRes, incidentRes, intimationRes] = await Promise.all([
        miscSurveyWizardService.getAboutClaim({ cattleIntimationGenId: id }).catch(err => {
          console.error('[FileMergeMarine] Claim API error:', err);
          return null;
        }),
        miscPreliminaryService.getMarineAboutPolicy({ cattleIntimationGenId: id }).catch(err => {
          console.error('[FileMergeMarine] Policy API error:', err);
          return null;
        }),
        miscSurveyWizardService.getAboutLossDetails({ cattleIntimationGenId: id }).catch(err => {
          console.error('[FileMergeMarine] Loss API error:', err);
          return null;
        }),
        miscSurveyWizardService.getMarineCommunication(id).catch(err => {
          console.error('[FileMergeMarine] Communication API error:', err);
          return null;
        }),
        miscSurveyWizardService.getMarineIncidentDetails(id).catch(err => {
          console.error('[FileMergeMarine] Incident API error:', err);
          return null;
        }),
        miscIntimationService.getCattleIntimationDetails({ cattleIntimationGenId: id }).catch(err => {
          console.error('[FileMergeMarine] Intimation API error:', err);
          return null;
        })
      ]);

      // Populate local states to flow into off-screen components
      if (claimRes?.httpStatus === 'OK' && claimRes.data) {
        setAboutClaimData(transformAboutClaimApiResponseToFieldData(claimRes.data));
      }
      if (policyRes?.httpStatus === 'OK' && policyRes.data?.data) {
        setAboutPolicyData(transformMarineAboutPolicyApiResponseToFieldData(policyRes.data.data));
      }
      if (lossRes?.httpStatus === 'OK' && lossRes.data?.data) {
        const apiData = lossRes.data.data;
        setAboutLossData({
          initialInformation: apiData.initialInformationHTML || '',
          assetDescription: apiData.assetDescriptionHTML || '',
          lorRequirements: apiData.lorRequirements?.map((req: any) => ({
            left: req.requirementLeftHTML || '',
            right: req.requirementRightHTML || ''
          })) || []
        });
      }
      if (commRes?.httpStatus === 'OK' && commRes.data?.data) {
        const apiData = commRes.data.data;
        setCommunicationData({
          lorRequirements: apiData.lorRequirements?.map((item: any) => ({
            left: item.requirementLeftHTML || '',
            right: item.requirementRightHTML || ''
          })) || [],
          lorRemark: apiData.lorRemark || '',
          communicationInsurer: apiData.communicationInsurer || '',
          preservationContent: apiData.preservationContent || '',
          preservationRemark: apiData.preservationRemark || '',
          segregationContent: apiData.segregationContent || '',
          segregationSteps: apiData.segregationSteps || '',
          proximateCause: apiData.proximateCause || ''
        });
      }
      if (intimationRes?.data) {
        const surveyorNameVal = intimationRes.data.surveyor || '';
        setSurveyorName(surveyorNameVal);

        const surveyorSignUUID = intimationRes.data.surveyorSignUUID;
        const regAbbreviation = localStorage.getItem("regAbbreviation");
        if (surveyorSignUUID && regAbbreviation) {
          try {
            const signRes = await miscReportService.getFileByRegAbbreviationAndUid({
              uuid: surveyorSignUUID,
              regAbbreviation,
              uploadType: "sign",
            });
            if (signRes?.base64Data) {
              setSignatureBase64(`data:image/png;base64,${signRes.base64Data}`);
            }
          } catch (e) {
            console.error('[FileMergeMarine] Signature fetch failed:', e);
          }
        }
      }
      if (incidentRes?.httpStatus === 'OK' && incidentRes.data) {
        const backendData = incidentRes.data;
        setIncidentFormData(backendData);
        if (backendData.invoices && backendData.invoices.length > 0) {
          setIncidentInvoices(backendData.invoices);
        } else {
          setIncidentInvoices([{ id: "1", srNo: "7.1", invoiceNo: "", date: "", amount: "", ewayBillNo: "" }]);
        }
        if (backendData.ewayBills && backendData.ewayBills.length > 0) {
          setIncidentEwayBills(backendData.ewayBills);
        } else {
          setIncidentEwayBills([{ id: "1", ewayBillNo: "", validity: "", value: "", type: "Standard" }]);
        }
        if (backendData.grLrItems && backendData.grLrItems.length > 0) {
          setIncidentGrLrItems(backendData.grLrItems);
        } else {
          setIncidentGrLrItems([{ id: "1", grLrNo: "", date: "", endorsed: "Yes" }]);
        }
      } else {
        setIncidentInvoices([{ id: "1", srNo: "7.1", invoiceNo: "", date: "", amount: "", ewayBillNo: "" }]);
        setIncidentEwayBills([{ id: "1", ewayBillNo: "", validity: "", value: "", type: "Standard" }]);
        setIncidentGrLrItems([{ id: "1", grLrNo: "", date: "", endorsed: "Yes" }]);
      }

      setLoadingStep('Rendering components off-screen...');
      // Wait for components to mount, hydrate, and complete internal fetches
      await new Promise(resolve => setTimeout(resolve, 2000));

      const files: FileEntry[] = [...initialFiles];

      const generateSegment = async (index: number, name: string, ref: any, pageName: string, tabName: string) => {
        setLoadingStep(`Generating PDF for ${name}...`);
        try {
          if (ref.current) {
            console.log(`[FileMergeMarine] Requesting PDF generation for ${name}`);
            const base64 = await ref.current.generatePdfBase64();
            const base64WithPrefix = base64.startsWith('data:') ? base64 : `data:application/pdf;base64,${base64}`;
            const fileSizeBytes = (base64.replace(/^data:application\/pdf;base64,/, '').length * 3) / 4;
            const fileSizeKB = `${(fileSizeBytes / 1024).toFixed(2)} KB`;

            files[index] = {
              page: pageName,
              tab: tabName,
              index,
              fileBase64: base64WithPrefix,
              fileSizeKB,
              generatedAt: new Date().toISOString()
            };

            // Sync generated PDF to Redux slice
            dispatch(updateFileBase64({
              page: pageName,
              tab: tabName,
              fileBase64: base64WithPrefix,
              fileSizeKB
            }));
          } else {
            console.warn(`[FileMergeMarine] Ref for ${name} not found!`);
          }
        } catch (err) {
          console.error(`[FileMergeMarine] Failed to generate PDF for ${name}:`, err);
        }
      };

      await generateSegment(0, 'Cover Page', coverPageRef, 'Annexure', 'Cover-Page');
      await generateSegment(1, 'About Claim', aboutClaimPageRef, 'Preliminary Stage', 'About Claim');
      await generateSegment(2, 'About Policy', aboutPolicyMarinePageRef, 'Preliminary Stage', 'About Policy');
      await generateSegment(3, 'About Loss', marineAboutLossRef, 'Preliminary Stage', 'About Loss');
      await generateSegment(4, 'Communication', marineCommunicationPageRef, 'Preliminary Stage', 'Communication');
      await generateSegment(5, 'General Information', incidentReportRef, 'General Information', 'Field Survey');
      await generateSegment(6, 'Conclusion', marineConclusionRef, 'Conclusion', 'Conclusion');
      await generateSegment(7, 'JIR', marineJirRef, 'JIR', 'JIR');
      await generateSegment(8, 'Assessment', marineAssessmentRef, 'Assessment', 'Assessment');


      setOrderedFiles(files);
      toast.success('All PDF report segments generated successfully!');
    } catch (err) {
      console.error('[FileMergeMarine] Generation orchestration failed:', err);
      toast.error('Failed to compile all PDF fragments');
    } finally {
      setIsLoadingFiles(false);
      setLoadingStep('');
    }
  };

  // Trigger loading on mount
  useEffect(() => {
    generateAllPdfs();
  }, [cattleIntimationGenId]);

  // Drag & drop handlers
  const handleDragStart = (index: number) => setDraggedIndex(index);
  const handleDragEnd = () => setDraggedIndex(null);

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newFiles = [...orderedFiles];
    const draggedItem = newFiles[draggedIndex];
    newFiles.splice(draggedIndex, 1);
    newFiles.splice(index, 0, draggedItem);

    setOrderedFiles(newFiles);
    setDraggedIndex(index);
  };

  // Preview / visibility handlers
  const handlePreview = (file: FileEntry) => {
    if (file.fileBase64) setPreviewFile(file);
  };
  const closePreview = () => setPreviewFile(null);

  const handleToggleHide = (file: FileEntry) => {
    const key = fileKey(file);
    setHiddenFiles(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const base64ToBlob = (base64: string): Blob => {
    const byteCharacters = atob(base64.split(',')[1] || base64);
    const byteArrays: Uint8Array[] = [];
    for (let offset = 0; offset < byteCharacters.length; offset += 512) {
      const slice = byteCharacters.slice(offset, offset + 512);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      byteArrays.push(new Uint8Array(byteNumbers));
    }
    return new Blob(byteArrays, { type: 'application/pdf' });
  };

  const textToImage = (text: string) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const scale = 4;
    const baseFontSize = 10;
    const scaledFontSize = baseFontSize * scale;

    ctx.font = `${scaledFontSize}px Helvetica`;
    const textMetrics = ctx.measureText(text);
    const textWidth = textMetrics.width;
    const textHeight = scaledFontSize * 1.2;

    canvas.width = textWidth;
    canvas.height = textHeight;

    ctx.font = `${scaledFontSize}px Helvetica`;
    ctx.fillStyle = 'black';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, textHeight / 2);

    return {
      dataUrl: canvas.toDataURL('image/png'),
      width: textWidth / scale,
      height: textHeight / scale
    };
  };

  // Combine files and submit
  const handleMergeFiles = async () => {
    setIsMerging(true);
    try {
      const activeFiles = orderedFiles.filter(file => {
        const key = fileKey(file);
        return !hiddenFiles.has(key) && file.fileBase64;
      });

      if (activeFiles.length === 0) {
        toast.warning('No PDF files selected to merge');
        setIsMerging(false);
        return;
      }

      console.log(`[FileMergeMarine] Compiling ${activeFiles.length} PDF pages`);
      const mergedPdf = await PDFDocument.create();

      for (const file of activeFiles) {
        if (file.fileBase64) {
          const bytes = await fetch(file.fileBase64).then(res => res.arrayBuffer());
          const pdf = await PDFDocument.load(bytes);
          const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
          copiedPages.forEach(p => mergedPdf.addPage(p));
        }
      }

      // Pagination logic
      const pages = mergedPdf.getPages();
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        const { width } = page.getSize();
        const text = `Page-${i + 1}`;
        const imageData = textToImage(text);

        if (imageData) {
          const imageBytes = await fetch(imageData.dataUrl).then(res => res.arrayBuffer());
          const embeddedImage = await mergedPdf.embedPng(imageBytes);
          page.drawImage(embeddedImage, {
            x: width - imageData.width - 20,
            y: 10,
            width: imageData.width,
            height: imageData.height
          });
        }
      }

      const mergedBase64 = await mergedPdf.saveAsBase64();
      const mergedBytes = await mergedPdf.save();

      // Trigger Browser Download
      const blob = new Blob([mergedBytes], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `Marine_Report_${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Backend submission checks
      if (!referenceNo || !cattleIntimationGenId || !companyGenId || !assetDetail) {
        toast.error('Missing core intimation fields. Submission aborted.');
        setIsMerging(false);
        return;
      }

      const uploadBlob = base64ToBlob(mergedBase64);
      const fileToUpload = new File([uploadBlob], 'merged_report.pdf', { type: 'application/pdf' });

      console.log('[FileMergeMarine] Uploading compiled PDF...');
      const uploadResponse = await miscReportService.uploadFile({
        file: fileToUpload,
        referenceNo,
        uploadType: 'document'
      });

      if (!uploadResponse.uuid) {
        toast.error('File upload failed (no UUID returned)');
        setIsMerging(false);
        return;
      }

      console.log('[FileMergeMarine] Submitting final survey document...');
      const submissionPayload = {
        vehicleNumber: assetDetail,
        companyGenId,
        referenceNo,
        insurenceGenId: cattleIntimationGenId.toString(),
        action: 'submit',
        documents: [
          {
            docUuid: uploadResponse.uuid,
            docName: 'MergeFile.pdf',
            docType: 'application/pdf',
            docUploadTime: new Date().toISOString()
          }
        ]
      };

      await miscReportService.finalDocumentSubmission(submissionPayload);
      setShowSuccessModal(true);
    } catch (err) {
      console.error('[FileMergeMarine] Merge and submission error:', err);
      toast.error('Failed to merge or submit files');
    } finally {
      setIsMerging(false);
    }
  };

  const formatTimestamp = (timestamp?: string) => {
    if (!timestamp) return 'Generating...';
    return new Date(timestamp).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="h-full w-full p-8 relative z-10">
      {/* Loading Overlay - Off-Screen generation */}
      {isLoadingFiles && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl min-w-[300px]">
            <Loader2 className="h-12 w-12 text-blue-600 animate-spin" />
            <span className="text-lg font-semibold text-gray-700">Compiling Marine Report</span>
            <span className="text-sm text-gray-500">{loadingStep}</span>
          </div>
        </div>
      )}

      {/* Loading Overlay - Merging / Uploading */}
      {isMerging && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl max-w-md">
            <Loader2 className="h-16 w-16 text-purple-600 animate-spin" />
            <div className="text-center">
              <span className="text-xl font-bold text-gray-800 block mb-2">Merging PDFs</span>
              <span className="text-sm text-gray-600 block mb-4">Please do not close this window...</span>
            </div>
            <div className="w-full bg-gray-100 rounded-lg p-4 space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse"></div>
                <span>Combining PDF fragments</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse delay-75"></div>
                <span>Drawing footer pagination</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse delay-150"></div>
                <span>Uploading report document</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Off-screen Component Mounting Layer */}
      <div
        style={{ position: 'absolute', left: '-9999px', top: '-9999px', width: '210mm', pointerEvents: 'none' }}
        className="print-hidden"
      >
        <CoverPage
          ref={coverPageRef}
          fieldData={initialAnnexureData}
          currentFocusedElement={null}
          onFocus={() => { }}
          onFieldChange={() => { }}
          onFormatUpdate={() => { }}
        />
        <AboutClaimPage
          ref={aboutClaimPageRef}
          fieldData={aboutClaimData}
          currentFocusedElement={null}
          onFocus={() => { }}
          onFieldChange={() => { }}
          onFormatUpdate={() => { }}
          surveyId={referenceNo || ''}
        />
        <AboutPolicyMarinePage
          ref={aboutPolicyMarinePageRef}
          uuid={cattleIntimationGenId?.toString() || ''}
          fieldData={aboutPolicyData}
          currentFocusedElement={null}
          onFocus={() => { }}
          onFieldChange={() => { }}
          onFormatUpdate={() => { }}
          referenceNo={referenceNo || ''}
          refreshTrigger={0}
          cattleintimationgenid={Number(cattleIntimationGenId || 0)}
          tagNo={''}
        />
        <MarineAboutLoss
          ref={marineAboutLossRef}
          fieldData={initialSurveyData}
          currentFocusedElement={null}
          onFocus={() => { }}
          onFieldChange={() => { }}
          onFormatUpdate={() => { }}
          referenceNo={referenceNo || ''}
          cattleintimationgenid={Number(cattleIntimationGenId || 0)}
          tagNo={''}
        />
        <MarineCommunication
          ref={marineCommunicationPageRef}
          fieldData={initialSurveyData}
          currentFocusedElement={null}
          onFocus={() => { }}
          onFieldChange={() => { }}
          onFormatUpdate={() => { }}
          surveyorName={surveyorName}
          signatureBase64={signatureBase64}
        />
        {cattleIntimationGenId && (
          <>
            <MarineReportMetadataSidebar
              ref={incidentReportRef}
              isOpen={true}
              isOffscreen={true}
              onClose={() => { }}
              cattleIntimationGenId={Number(cattleIntimationGenId)}
              parentFormData={incidentFormData}
              parentInvoices={incidentInvoices}
              parentEwayBills={incidentEwayBills}
              parentGrLrItems={incidentGrLrItems}
              referenceNo={referenceNo || ''}
            />

            <MarineConclusion
              ref={marineConclusionRef}
            />
            <div style={{ width: '297mm' }}>
              <MarineJir
                ref={marineJirRef}
                cattleIntimationGenId={Number(cattleIntimationGenId)}
                referenceNo={referenceNo || ''}
              />
            </div>
            <div style={{ width: '297mm' }}>
              <MarineAssessment
                ref={marineAssessmentRef}
                isOffscreen={true}
              />
            </div>

          </>
        )}
      </div>

      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Marine File Merge</h1>
          <p className="text-gray-600">
            Reorder pages by dragging • Disable specific pages • Compile client-side
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={generateAllPdfs}
            disabled={isLoadingFiles || isMerging}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-semibold text-gray-700"
          >
            <RefreshCw className={`w-4 h-4 ${(isLoadingFiles) ? 'animate-spin' : ''}`} />
            <span>Regenerate Fragments</span>
          </button>

          <button
            onClick={handleMergeFiles}
            disabled={isLoadingFiles || isMerging}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all font-semibold shadow-lg hover:shadow-xl text-white
              ${(isLoadingFiles || isMerging)
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700'
              }`}
          >
            {isMerging ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <FileStack className="w-5 h-5" />
            )}
            <span>Merge & Submit Report</span>
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="text-sm text-blue-600 font-medium mb-1">Total Fragments</div>
          <div className="text-2xl font-bold text-blue-900">{orderedFiles.length}</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="text-sm text-green-600 font-medium mb-1">Compiled</div>
          <div className="text-2xl font-bold text-green-900">
            {orderedFiles.filter(f => f.fileBase64).length}
          </div>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="text-sm text-orange-600 font-medium mb-1">Generating</div>
          <div className="text-2xl font-bold text-orange-900">
            {orderedFiles.filter(f => !f.fileBase64).length}
          </div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="text-sm text-red-600 font-medium mb-1">Excluded</div>
          <div className="text-2xl font-bold text-red-900">
            {hiddenFiles.size}
          </div>
        </div>
      </div>

      {/* Pages list */}
      <div className="space-y-3">
        {orderedFiles.map((file, index) => {
          const hasFile = !!file.fileBase64;
          const isDragging = draggedIndex === index;
          const isHidden = hiddenFiles.has(fileKey(file));

          return (
            <div
              key={`${file.page}-${file.tab}-${file.index}`}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={`
                border-2 rounded-lg p-4 transition-all duration-200
                ${isDragging ? 'opacity-50 scale-95' : 'opacity-100 scale-100'}
                ${isHidden
                  ? 'bg-gray-50 border-red-200 hover:border-red-300'
                  : hasFile
                    ? 'bg-white border-green-300 hover:border-green-400 hover:shadow-md'
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }
                cursor-move
              `}
            >
              <div className={`flex items-center gap-4 ${isHidden ? 'opacity-50' : ''}`}>
                <div className="flex-shrink-0">
                  <GripVertical className="w-5 h-5 text-gray-400" />
                </div>

                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${isHidden
                  ? 'bg-red-100 text-red-400'
                  : 'bg-blue-100 text-blue-700'
                  }`}>
                  {index + 1}
                </div>

                <div className="flex-shrink-0">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isHidden
                    ? 'bg-red-50'
                    : hasFile ? 'bg-green-100' : 'bg-gray-100'
                    }`}>
                    <FileText className={`w-5 h-5 ${isHidden
                      ? 'text-red-300'
                      : hasFile ? 'text-green-600' : 'text-gray-400'
                      }`} />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 mb-1">
                    <h3 className={`font-semibold truncate ${isHidden ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                      {file.page}
                    </h3>
                    <span className="text-gray-400">•</span>
                    <span className={`text-sm truncate ${isHidden ? 'text-gray-400 line-through' : 'text-gray-600'}`}>
                      {file.tab}
                    </span>
                    {isHidden && (
                      <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                        EXCLUDED
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{formatTimestamp(file.generatedAt)}</span>
                    </div>

                    {file.fileSizeKB && (
                      <div className="flex items-center gap-1">
                        <HardDrive className="w-3 h-3" />
                        <span>{file.fileSizeKB}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex-shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleHide(file);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors font-medium text-sm ${isHidden
                      ? 'bg-red-100 hover:bg-red-200 text-red-600'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                      }`}
                  >
                    <EyeOff className="w-4 h-4" />
                    <span>{isHidden ? 'Show' : 'Hide'}</span>
                  </button>
                </div>

                <div className="flex-shrink-0">
                  {hasFile ? (
                    <button
                      onClick={() => handlePreview(file)}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium text-sm"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Preview</span>
                    </button>
                  ) : (
                    <div className="px-4 py-2 bg-gray-100 text-gray-400 rounded-lg text-sm font-medium animate-pulse">
                      Generating...
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Preview modal */}
      {previewFile && previewFile.fileBase64 && (
        <PDFPreviewModal
          file={previewFile}
          onClose={closePreview}
        />
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-[320px] overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-green-400 to-emerald-500" />
            <div className="px-6 pt-6 pb-5 flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <p className="text-base font-semibold text-gray-900 mb-1">
                Report Submitted Successfully
              </p>
              <p className="text-sm text-gray-500 text-center mb-5">
                The consolidated Marine survey report has been generated, pagination drawn, and submitted to the database.
              </p>
              <button
                onClick={() => setShowSuccessModal(false)}
                className="w-full py-2.5 rounded-lg text-sm font-semibold text-white bg-green-600 hover:bg-green-700 active:bg-green-800 transition-colors"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
