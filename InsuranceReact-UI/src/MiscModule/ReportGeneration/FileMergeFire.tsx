import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle,
  Download,
  Eye,
  EyeOff,
  FileStack,
  FileText,
  GripVertical,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'sonner@2.0.3';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { generateHtmlWithInlineStyles } from '../helperFunction/htmlDownloader';

import PDFPreviewModal from '../components/PDFPreviewModal';
import { miscReportService } from '../services/misc-report-service';
import { miscSurveyWizardService } from '../services/misc-survey-wizard-service';
import { miscIntimationService } from '../services/misc-intimation-service';
import { firePreliminaryService } from '../services/fire-preliminary-service';
import { fireSurveyService } from '../services/fire-survey-service';
import { fireReportService } from '../services/fire-report-service';
import { useAppSelector } from '../../store/hooks';
import {
  selectReferenceNo,
  selectCattleIntimationGenIdFromMisc,
  selectCompanyGenId,
  selectAssetDetail,
} from '../../store/selectors/miscIntimationSelectors';
import {
  setCattleIntimationDetails,
  setSelectedDeputingOffice,
} from '../../store/slices/miscIntimationSlice';

import CoverPage, { type CoverPageRef } from '../annexure/pages/CoverPage';
import CheckListPage, { type CheckListPageRef } from '../annexure/pages/CheckListPage';
import FireAboutClaimPage, {
  type FireAboutClaimPageRef,
} from '../PreliminaryStageTabs/FireAboutClaimPage';
import AboutPolicyPageNew, {
  type AboutPolicyPageRef,
} from '../PreliminaryStageTabs/AboutPolicyPageNew';
import AboutLossPageNew, {
  type AboutLossPageRef,
} from '../PreliminaryStageTabs/AboutLossPageNew';
import EngineeringCommunication, {
  type EngineeringCommunicationFormData,
  type EngineeringCommunicationPageRef,
} from '../PreliminaryStageTabs/EngineeringCommunication';
import FireFsr, { type FireFsrRef } from '../Workflow/FireFsr/FireFsr';
import FireFieldSurveyPage, {
  type FireFieldSurveyPageRef,
} from '../Workflow/FireFieldSurvey/FireFieldSurveyPage';
import Assessment from '../Workflow/EngineeringAssessment/Assessment';
import EngineeringConclusion from '../Workflow/Engineeringconclusion/EngineeringConclusion';
import SchedulePage, {
  type SchedulePageRef,
} from '../ScheduleTabs/SchedulePage';
import Parameters, {
  type ParametersPageRef,
} from '../ScheduleTabs/Parameters';

import { initialSurveyData } from '../../MISC_DUMMY_DATA/SurveyFieldData';
import { aboutPolicyFieldData } from '../../MISC_DUMMY_DATA/AboutPolicyPageDummyData';
import { initialAnnexureData } from '../annexure/data/annexure-data';
import { initialSurveyData as scheduleInitialSurveyData } from '../../MISC_DUMMY_DATA/ScheduleDummyData';
import {
  transformAboutClaimApiResponseToFieldData,
  transformAboutPolicyApiResponseToFieldData,
} from '../helperFunction/preliminaryStageHelpers';
import {
  loadFireFieldSurveyPrefill,
  mapFireAnswersToPrefill,
  overlayNonEmpty,
} from '../helperFunction/fireFieldSurveyPrefill';
import { shortcutSwapper } from '../helperFunction/shortcutSwapper';

interface FireReportFile {
  index: number;
  page: string;
  tab: string;
  docName: string;
  fileBase64?: string;
  fileSizeKB?: string;
  generatedAt?: string;
  error?: string;
}

const FIRE_REPORT_DEFS: Omit<FireReportFile, 'index'>[] = [
  { page: 'Annexure', tab: 'Cover-Page', docName: 'Cover_page_report' },
  {
    page: 'Preliminary Stage',
    tab: 'About Claim',
    docName: 'About_claim_report',
  },
  {
    page: 'Preliminary Stage',
    tab: 'About Policy',
    docName: 'About_policy_report',
  },
  {
    page: 'Preliminary Stage',
    tab: 'About Loss',
    docName: 'About_loss_report',
  },
  {
    page: 'Preliminary Stage',
    tab: 'Communication',
    docName: 'Communication_report',
  },
  {
    page: 'Field Survey',
    tab: 'Field Survey',
    docName: 'Field_survey_report',
  },
  { page: 'FSR', tab: 'FSR', docName: 'FSR_report' },
  { page: 'Assessment', tab: 'Assessment', docName: 'Assessment_report' },
  { page: 'Conclusion', tab: 'Conclusion', docName: 'Conclusion_report' },
  { page: 'Annexure', tab: 'Check-List', docName: 'Check_list_report' },
];

const FIRE_LOSS_DEFAULTS = {
  initialInformation:
    '<p>The insured holds the captioned Fire policy covering the subject matter at the reported place of loss. The policy was in force on the date of loss. The operative peril and coverage are recorded in the Policy Verification section.</p><p>On the reported date of loss, a fire incident occurred at the insured premises. The insured intimated the loss and the undersigned surveyed the premises, verified the damaged property and reviewed the available records.</p>',
  assetDescription:
    '<p>The affected property comprises building, plant &amp; machinery, stock and contents as per the policy schedule. Damage was verified against purchase invoices, fixed asset register, stock statements and site photographs.</p>',
  lorRequirements: [
    { left: 'Policy copy with schedule and endorsements', right: 'Claim form' },
    {
      left: 'FIR / police complaint (if applicable)',
      right: 'Fire brigade report / attendance certificate',
    },
    {
      left: 'Panchnama / spot survey report',
      right: 'Photographs and video evidence',
    },
    {
      left: 'Purchase invoices / fixed asset register',
      right: 'Stock statements / stock register / GST returns',
    },
    {
      left: 'Repair estimates / OEM report',
      right: 'Salvage segregation statement',
    },
    { left: 'Previous loss history', right: 'Any other relevant document' },
  ],
};

const COMMUNICATION_REPORT_KEY = 'Preliminary Stage::Communication';

function fileKey(file: Pick<FireReportFile, 'page' | 'tab'>): string {
  return `${file.page}::${file.tab}`;
}

function initialReportFiles(includeCommunication = false): FireReportFile[] {
  return FIRE_REPORT_DEFS.filter(
    (item) =>
      includeCommunication || fileKey(item) !== COMMUNICATION_REPORT_KEY,
  ).map((item, index) => ({ ...item, index: index + 1 }));
}

function isChecklistReport(file: FireReportFile): boolean {
  return file.page === 'Annexure' && file.tab === 'Check-List';
}

function enforceReportOrder(files: FireReportFile[]): FireReportFile[] {
  const expected = initialReportFiles(true).map(fileKey);
  const byKey = new Map(files.map((file) => [fileKey(file), file]));
  const ordered = expected
    .map((key) => byKey.get(key))
    .filter((file): file is FireReportFile => Boolean(file));
  const checklist = ordered.filter(isChecklistReport);
  const others = ordered.filter((file) => !isChecklistReport(file));
  return [...others, ...checklist];
}

function matchesCurrentReportDefinitions(
  files: FireReportFile[] | undefined,
): boolean {
  if (!files || files.length === 0) return false;
  const fullKeys = new Set(initialReportFiles(true).map(fileKey));
  if (files.some((file) => !fullKeys.has(fileKey(file)))) return false;
  const presentKeys = new Set(files.map(fileKey));
  const mandatoryKeys = initialReportFiles(false).map(fileKey);
  return (
    files.length <= fullKeys.size &&
    mandatoryKeys.every((key) => presentKeys.has(key))
  );
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const nextPaint = () =>
  new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  );

function base64SizeLabel(dataUri: string): string {
  const raw = dataUri.includes(',') ? dataUri.split(',')[1] : dataUri;
  return `${(((raw.length * 3) / 4) / 1024).toFixed(2)} KB`;
}

function ensurePdfDataUri(base64: string): string {
  if (!base64) return '';
  return base64.startsWith('data:')
    ? base64
    : `data:application/pdf;base64,${base64}`;
}

function base64ToBlob(base64: string): Blob {
  const clean = base64.includes(',') ? base64.split(',')[1] : base64;
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: 'application/pdf' });
}

function base64ToUint8Array(base64: string): Uint8Array {
  const clean = base64.includes(',') ? base64.split(',')[1] : base64;
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

async function mergePdfDataUris(dataUris: string[]): Promise<string> {
  if (dataUris.length === 1) return ensurePdfDataUri(dataUris[0]);
  const merged = await PDFDocument.create();
  for (const dataUri of dataUris) {
    const source = await PDFDocument.load(base64ToUint8Array(dataUri));
    const copied = await merged.copyPages(source, source.getPageIndices());
    copied.forEach((page) => merged.addPage(page));
  }
  const bytes = await merged.save();
  return `data:application/pdf;base64,${uint8ArrayToBase64(bytes)}`;
}

function triggerDownload(dataUri: string, filename: string) {
  if (!dataUri) return;
  const blob = base64ToBlob(dataUri);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}

async function pollUntil(
  check: () => boolean,
  timeoutMs: number,
  intervalMs = 150,
): Promise<boolean> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (check()) return true;
    await wait(intervalMs);
  }
  return check();
}

function safeFileName(value: string): string {
  return value.replace(/[\\/:*?"<>|]+/g, '_').replace(/\s+/g, '_');
}

interface FireReportCacheEntry {
  orderedFiles: FireReportFile[];
  hiddenKeys: string[];
  selectedKeys: string[];
  mergedPdfBase64: string;
}

// Keeps generated PDFs across Fire tab switches so returning to Report
// Generation doesn't regenerate reports that are already ready.
const fireReportCache = new Map<string, FireReportCacheEntry>();
const HTML_SNAPSHOT_PREFIX = '__SM_HTML__';

interface FireBatchPage {
  html: string;
  filename: string;
  landscape: boolean;
}

interface FireCollectedSnapshot {
  pages?: FireBatchPage[];
  pdfDataUri?: string;
}

export default function FileMergeFire() {
  const dispatch = useDispatch();
  const referenceNo = useAppSelector(selectReferenceNo);
  const cattleIntimationGenId = useAppSelector(
    selectCattleIntimationGenIdFromMisc,
  );
  const companyGenId = useAppSelector(selectCompanyGenId);
  const assetDetail = useAppSelector(selectAssetDetail);
  const companyRegistration = useSelector(
    (state: any) => state.companyRegistration,
  );

  // --- DB hydrated state for hidden page renderers ---
  const [hydrated, setHydrated] = useState(false);
  const [aboutClaimData, setAboutClaimData] = useState<any>(initialSurveyData);
  const [aboutPolicyData, setAboutPolicyData] = useState<any>(aboutPolicyFieldData);
  const [aboutLossData, setAboutLossData] = useState<any>(null);
  const [communicationData, setCommunicationData] =
    useState<EngineeringCommunicationFormData | null>(null);
  const [surveyorName, setSurveyorName] = useState('');
  const [annexureData, setAnnexureData] = useState<any>(initialAnnexureData);
  const [annexureChecklist, setAnnexureChecklist] = useState<any>(null);
  const [scheduleFieldData, setScheduleFieldData] = useState<any>(
    scheduleInitialSurveyData,
  );

  // --- Report generation refs ---
  const coverPageRef = useRef<CoverPageRef>(null);
  const checkListRef = useRef<CheckListPageRef>(null);
  const aboutClaimRef = useRef<FireAboutClaimPageRef>(null);
  const aboutPolicyRef = useRef<AboutPolicyPageRef>(null);
  const aboutLossRef = useRef<AboutLossPageRef>(null);
  const communicationRef = useRef<EngineeringCommunicationPageRef>(null);
  const fsrRef = useRef<FireFsrRef>(null);
  const fieldSurveyRef = useRef<FireFieldSurveyPageRef>(null);
  const schedulePageRef = useRef<SchedulePageRef>(null);
  const parametersRef = useRef<ParametersPageRef>(null);
  const assessmentContainerRef = useRef<HTMLDivElement>(null);
  const conclusionContainerRef = useRef<HTMLDivElement>(null);
  const autoGeneratedForRef = useRef<string>('');

  // --- UI state (restored from cache when returning to this tab) ---
  const initialCacheKey = cattleIntimationGenId
    ? String(cattleIntimationGenId)
    : '';
  const initialCachedReports = initialCacheKey
    ? fireReportCache.get(initialCacheKey)
    : undefined;
  const initialHasCommunication = Boolean(
    initialCachedReports?.orderedFiles?.some(
      (file) => fileKey(file) === COMMUNICATION_REPORT_KEY,
    ),
  );
  const [includeCommunication, setIncludeCommunication] = useState(
    initialHasCommunication,
  );
  const [orderedFiles, setOrderedFiles] = useState<FireReportFile[]>(() =>
    matchesCurrentReportDefinitions(initialCachedReports?.orderedFiles)
      ? enforceReportOrder(initialCachedReports!.orderedFiles.map((f) => ({ ...f })))
      : initialReportFiles(false),
  );
  const orderedFilesRef = useRef<FireReportFile[]>(orderedFiles);
  orderedFilesRef.current = orderedFiles;
  const [hiddenFiles, setHiddenFiles] = useState<Set<string>>(
    () => new Set(initialCachedReports?.hiddenKeys || []),
  );
  const [selectedReportKeys, setSelectedReportKeys] = useState<Set<string>>(
    () => new Set(initialCachedReports?.selectedKeys || []),
  );
  const [selectedReportKey, setSelectedReportKey] = useState('');
  const [previewFile, setPreviewFile] = useState<FireReportFile | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState({
    done: 0,
    total: 0,
  });
  const [isMerging, setIsMerging] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [mergedPdfBase64, setMergedPdfBase64] = useState(
    () => initialCachedReports?.mergedPdfBase64 || '',
  );
  const [hiddenSlots, setHiddenSlots] = useState<Array<string | null>>([
    null,
    null,
    null,
  ]);
  const generationBusyRef = useRef(false);

  // ===== FETCH EVERYTHING FROM DB ONCE =====
  useEffect(() => {
    const id = Number(cattleIntimationGenId);
    if (!id) {
      setHydrated(false);
      return;
    }
    let cancelled = false;
    setHydrated(false);
    autoGeneratedForRef.current = '';

    const cached = fireReportCache.get(String(id));
    if (matchesCurrentReportDefinitions(cached?.orderedFiles)) {
      setOrderedFiles(
        enforceReportOrder(cached!.orderedFiles.map((f) => ({ ...f }))),
      );
      setIncludeCommunication(
        Boolean(
          cached!.orderedFiles.some(
            (file) => fileKey(file) === COMMUNICATION_REPORT_KEY,
          ),
        ),
      );
      setHiddenFiles(new Set(cached.hiddenKeys || []));
      setSelectedReportKeys(new Set(cached.selectedKeys || []));
      setMergedPdfBase64(cached.mergedPdfBase64 || '');
    } else {
      setOrderedFiles(initialReportFiles(false));
      setIncludeCommunication(false);
      setHiddenFiles(new Set());
      setSelectedReportKeys(new Set());
      setSelectedReportKey('');
      setMergedPdfBase64('');
      setShowSuccessModal(false);
    }

    const hydrate = async () => {
      const [
        intimationResult,
        claimResult,
        policyResult,
        lossResult,
        annexureResult,
        scheduleResult,
        parametersResult,
        caseResult,
        communicationResult,
      ] = await Promise.allSettled([
        miscIntimationService.getCattleIntimationDetails({
          cattleIntimationGenId: id,
        }),
        firePreliminaryService.getAboutClaim(id),
        firePreliminaryService.getAboutPolicy(id),
        firePreliminaryService.getAboutLoss(id),
        fireSurveyService.getAnnexure(id),
        miscSurveyWizardService.getSchedule({ cattleIntimationGenId: id }),
        miscSurveyWizardService.getCattleParameters({
          cattleIntimationGenId: id,
        }),
        fireSurveyService.getCaseByIntimation(id),
        miscSurveyWizardService.getMarineCommunication(id),
      ]);
      if (cancelled) return;

      const intimation =
        intimationResult.status === 'fulfilled'
          ? intimationResult.value?.data
          : null;
      if (intimation) {
        dispatch(setCattleIntimationDetails(intimation as any));
        setSurveyorName(
          (intimation as any)?.surveyor ||
            localStorage.getItem('userName') ||
            '',
        );
        const officeSource: any = intimation;
        if (
          officeSource.insurerName ||
          officeSource.deputingOfficeCode ||
          officeSource.deputingOfficeName ||
          officeSource.deputingOffice
        ) {
          dispatch(
            setSelectedDeputingOffice({
              office_code:
                officeSource.deputingOfficeCode ||
                officeSource.deputingOffice ||
                '',
              office_name: officeSource.deputingOfficeName || '',
              insurer_name: officeSource.insurerName || '',
              insurer_abbreviation:
                officeSource.insurerAbbreviation || officeSource.insurer || '',
              address: officeSource.deputingAddress || '',
              city: officeSource.deputingCity || '',
              state: officeSource.deputingState || '',
              state_code: officeSource.deputingStateCode || '',
              pincode: officeSource.deputingPincode || '',
              district: officeSource.deputingDistrict || '',
              gstn: officeSource.deputingGstn || '',
              sr: 0,
            } as any),
          );
        }
      }

      const fireCase =
        caseResult.status === 'fulfilled'
          ? caseResult.value?.data
          : null;
      const surveyPrefill = mapFireAnswersToPrefill(fireCase?.answers || {});

      // About Claim
      const claimResponse =
        claimResult.status === 'fulfilled' ? claimResult.value : null;
      const claimApi = claimResponse?.data || null;
      const transformedClaim = claimApi
        ? transformAboutClaimApiResponseToFieldData(claimApi)
        : ({} as any);
      setAboutClaimData({
        ...initialSurveyData,
        ...transformedClaim,
        ...overlayNonEmpty(transformedClaim, surveyPrefill.claim),
      });

      // About Policy (Engineering-identical page)
      const policyResponse =
        policyResult.status === 'fulfilled' ? policyResult.value : null;
      const policyApi =
        policyResponse?.httpStatus === 'OK'
          ? policyResponse?.data?.data
          : null;
      const transformedPolicy = policyApi
        ? transformAboutPolicyApiResponseToFieldData(policyApi)
        : ({} as any);
      setAboutPolicyData({
        ...aboutPolicyFieldData,
        ...transformedPolicy,
        ...overlayNonEmpty(transformedPolicy, surveyPrefill.policy),
      });

      // About Loss (Engineering-identical page)
      const lossResponse =
        lossResult.status === 'fulfilled' ? lossResult.value : null;
      const lossApi =
        lossResponse?.httpStatus === 'OK' ? lossResponse?.data?.data : null;
      let lossData: any = lossApi
        ? {
            initialInformation: lossApi.initialInformationHTML || '',
            assetDescription: lossApi.assetDescriptionHTML || '',
            lorRequirements:
              lossApi.lorRequirements?.map((req: any) => ({
                left: req.requirementLeftHTML || '',
                right: req.requirementRightHTML || '',
              })) || [],
          }
        : { ...FIRE_LOSS_DEFAULTS };
      if (surveyPrefill.loss.initialInformation) {
        lossData = {
          ...lossData,
          initialInformation: surveyPrefill.loss.initialInformation,
        };
      }
      if (surveyPrefill.loss.assetDescription) {
        lossData = {
          ...lossData,
          assetDescription: surveyPrefill.loss.assetDescription,
        };
      }
      setAboutLossData(lossData);

      // Annexure (Cover + Check-List)
      const annexureResponse =
        annexureResult.status === 'fulfilled' ? annexureResult.value : null;
      const savedAnnexure =
        annexureResponse?.httpStatus === 'OK' ? annexureResponse.data : null;
      if (savedAnnexure) {
        setAnnexureChecklist(savedAnnexure);
        setAnnexureData({
          ...initialAnnexureData,
          insuredName: savedAnnexure.insuredName || '',
          address: savedAnnexure.address || '',
          contactNo: savedAnnexure.contactNo || '',
          dateTimeOfLoss: savedAnnexure.dateTimeOfLoss || '',
          investigator: savedAnnexure.investigator || '',
          officeUse: savedAnnexure.officeUse || savedAnnexure.officeContent || '',
        });
      } else {
        setAnnexureChecklist(null);
        setAnnexureData(initialAnnexureData);
      }

      // Schedule and Parameters
      const schedulePayload =
        scheduleResult.status === 'fulfilled'
          ? scheduleResult.value?.data?.data
          : null;
      const parametersPayload =
        parametersResult.status === 'fulfilled'
          ? parametersResult.value?.data?.data
          : null;
      let scheduleData: any = { ...scheduleInitialSurveyData };
      if (schedulePayload) {
        scheduleData = {
          ...scheduleData,
          'schedule-recipient-authority':
            schedulePayload.scheduleRecipientAuthority ||
            scheduleData['schedule-recipient-authority'],
          'schedule-company-name':
            schedulePayload.scheduleCompanyName ||
            scheduleData['schedule-company-name'],
          'schedule-company-address':
            schedulePayload.scheduleCompanyAddress ||
            scheduleData['schedule-company-address'],
          'schedule-content':
            schedulePayload.scheduleContent || scheduleData['schedule-content'],
        };
      } else {
        scheduleData = {
          ...scheduleData,
          'schedule-company-name': shortcutSwapper(
            scheduleData['schedule-company-name'],
          ),
          'schedule-company-address': shortcutSwapper(
            scheduleData['schedule-company-address'],
          ),
          'schedule-content': shortcutSwapper(scheduleData['schedule-content']),
        };
      }
      if (parametersPayload) {
        scheduleData = {
          ...scheduleData,
          'parameters-content':
            parametersPayload.parametersContent ||
            scheduleData['parameters-content'],
          'pre-valuation-content':
            parametersPayload.preValuationContent ||
            scheduleData['pre-valuation-content'],
          'initial-info':
            parametersPayload.parametersContent ||
            scheduleData['initial-info'],
          'asset-description':
            parametersPayload.preValuationContent ||
            scheduleData['asset-description'],
        };
      }
      setScheduleFieldData(scheduleData);

      // Preliminary Stage Communication (optional — include report only if data exists)
      const communicationResponse =
        communicationResult.status === 'fulfilled'
          ? communicationResult.value
          : null;
      const communicationApi =
        communicationResponse?.httpStatus === 'OK'
          ? communicationResponse?.data?.data
          : null;
      const hasCommunication = Boolean(communicationApi);
      setIncludeCommunication(hasCommunication);
      if (hasCommunication) {
        setCommunicationData({
          lorRequirements:
            communicationApi.lorRequirements?.map((item: any) => ({
              left: item.requirementLeftHTML || '',
              right: item.requirementRightHTML || '',
            })) || [],
          lorRemark: communicationApi.lorRemark || '',
          communicationInsurer: communicationApi.communicationInsurer || '',
          preservationContent: communicationApi.preservationContent || '',
          preservationRemark: communicationApi.preservationRemark || '',
          segregationContent: communicationApi.segregationContent || '',
          segregationSteps: communicationApi.segregationSteps || '',
          proximateCause: communicationApi.proximateCause || '',
        });
      } else {
        setCommunicationData(null);
      }

      // Reconcile cached generated PDFs with the current optional report list.
      const cachedForReconcile = fireReportCache.get(String(id));
      const cachedByKey = new Map(
        (cachedForReconcile?.orderedFiles || []).map((file) => [
          fileKey(file),
          file,
        ]),
      );
      const reconciledFiles = initialReportFiles(hasCommunication).map(
        (baseFile) => {
          const oldFile = cachedByKey.get(fileKey(baseFile));
          return oldFile
            ? {
                ...baseFile,
                fileBase64: oldFile.fileBase64,
                fileSizeKB: oldFile.fileSizeKB,
                generatedAt: oldFile.generatedAt,
                error: oldFile.error,
              }
            : baseFile;
        },
      );
      setOrderedFiles(enforceReportOrder(reconciledFiles));
      setHydrated(true);
    };

    hydrate().catch((error) => {
      console.error('[FileMergeFire] Hydration failed:', error);
      if (!cancelled) {
        toast.error('Unable to load Fire case details from database.');
        setHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [cattleIntimationGenId, dispatch]);

  // ===== EXACT TAB DOM -> HTML SNAPSHOTS (single fast Chromium PDF batch) =====
  const buildAssessmentHtmlPages = useCallback(async (): Promise<FireBatchPage[]> => {
    const root = assessmentContainerRef.current;
    if (!root) throw new Error('Assessment container not found');
    const ready = await pollUntil(
      () =>
        root.querySelectorAll<HTMLElement>('[data-sm-print-sheet="true"]')
          .length > 0,
      12000,
      80,
    );
    if (!ready) throw new Error('Assessment sheets did not render in time');
    await wait(80);
    const sheets = Array.from(
      root.querySelectorAll<HTMLElement>('[data-sm-print-sheet="true"]'),
    );
    return await Promise.all(
      sheets.map(async (sheet, index) => ({
        html: await generateHtmlWithInlineStyles(
          sheet,
          `Assessment-${index + 1}`,
          {
            pageWidth: '297mm',
            pageHeight: '210mm',
            overflow: 'hidden',
            landscape: true,
          },
        ),
        filename: `assessment-${index + 1}.html`,
        landscape: true,
      })),
    );
  }, []);

const buildConclusionHtmlPages = useCallback(async (): Promise<FireBatchPage[]> => {
    const root = conclusionContainerRef.current;
    if (!root) throw new Error('Conclusion container not found');

    const ready = await pollUntil(() => {
      const pages = root.querySelectorAll<HTMLElement>('.a4');
      const txt = root.textContent || '';
      return (
        pages.length > 0 &&
        Array.from(pages).some((page) => page.scrollHeight > 100) &&
        !txt.includes('{{')
      );
    }, 15000, 100);
    if (!ready) throw new Error('Conclusion pages did not render in time');
    await wait(400);

    const pagesEl =
      root.querySelector<HTMLElement>('#docPages') ||
      root.querySelector<HTMLElement>('.doc-stack');
    if (!pagesEl) throw new Error('Conclusion pages element not found');

    const styleEl = document.getElementById(
      'engineering-conclusion-styles',
    ) as HTMLStyleElement | null;
    const cssText = styleEl ? styleEl.textContent || '' : '';

    const html =
      '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">' +
      '<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Roboto:wght@400;700&family=Roboto+Condensed:wght@400;700&family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet">' +
      '<style>' +
      cssText +
      '@page{size:A4;margin:0;}' +
      'html,body{margin:0!important;padding:0!important;background:#fff!important;}' +
      '#docPages,.doc-stack{display:block!important;gap:0!important;margin:0!important;padding:0!important;}' +
      '[contenteditable]{outline:none!important;background:transparent!important;}' +
      '.mast,.tbar,.bubble,.abar,.toasts,.notice,.wc-badge,.sig-ph{display:none!important;}' +
      '.a4{width:210mm!important;height:297mm!important;min-height:297mm!important;max-height:297mm!important;' +
      'margin:0 auto!important;border:none!important;box-shadow:none!important;' +
      'position:relative!important;overflow:hidden!important;page-break-after:always!important;break-after:page!important;}' +
      '.a4:last-child{page-break-after:auto!important;break-after:auto!important;}' +
      '.a4-foot{position:absolute!important;left:13mm!important;right:13mm!important;bottom:6mm!important;}' +
      '</style></head><body>' +
      '<div class="doc-stack">' +
      pagesEl.innerHTML +
      '</div></body></html>';

    return [
      {
        html,
        filename: 'conclusion.html',
        landscape: false,
      },
    ];
  }, []);

  const setSlotKey = useCallback((slot: number, key: string | null) => {
    setHiddenSlots((previous) => {
      if (previous[slot] === key) return previous;
      const next = [...previous];
      next[slot] = key;
      return next;
    });
  }, []);

  const collectFileSnapshot = useCallback(
    async (file: FireReportFile, slot: number = 0): Promise<FireCollectedSnapshot> => {
      const key = fileKey(file);
      setSlotKey(slot, key);
      await nextPaint();
      const waitForRef = async (getter: () => any, label: string) => {
        const ok = await pollUntil(() => Boolean(getter()), 5000, 30);
        if (!ok) throw new Error(`${label} not mounted`);
      };
      try {
        if (key === 'FSR::FSR') {
          await waitForRef(() => fsrRef.current, 'FSR');
          (window as any).__SM_REPORT_HTML_ONLY_MODE__ = false;
          const pdf = await fsrRef.current!.generatePdfBase64();
          return { pdfDataUri: ensurePdfDataUri(pdf) };
        }
        if (key === 'Assessment::Assessment') {
          await waitForRef(() => assessmentContainerRef.current, 'Assessment');
          return { pages: await buildAssessmentHtmlPages() };
        }
        if (key === 'Conclusion::Conclusion') {
          await waitForRef(() => conclusionContainerRef.current, 'Conclusion');
          return { pages: await buildConclusionHtmlPages() };
        }

        let result = '';
        switch (key) {
          case 'Preliminary Stage::Communication': {
            await waitForRef(
              () => communicationRef.current,
              'Preliminary Communication',
            );
            if (communicationData) {
              communicationRef.current!.setFormData(communicationData);
            }
            await wait(40);
            result = await communicationRef.current!.generatePdfBase64();
            break;
          }
          case 'Field Survey::Field Survey': {
            await waitForRef(() => fieldSurveyRef.current, 'Field Survey');
            await fieldSurveyRef.current!.waitUntilReady();
            result = await fieldSurveyRef.current!.generatePdfBase64();
            break;
          }
          case 'Preliminary Stage::About Claim': {
            await waitForRef(() => aboutClaimRef.current, 'About Claim');
            await wait(20);
            result = await aboutClaimRef.current!.generatePdfBase64();
            break;
          }
          case 'Preliminary Stage::About Policy': {
            await waitForRef(() => aboutPolicyRef.current, 'About Policy');
            // Wait until the map image loads AND finishes decoding
            await pollUntil(
              () => {
                const img = document
                  .querySelector('[data-tab="about-policy"]')
                  ?.querySelector('img[alt="Map Location"]') as HTMLImageElement | null;
                return Boolean(img && img.complete && img.naturalWidth > 0);
              },
              6000,
              100,
            );
            await wait(200);
            result = await aboutPolicyRef.current!.generatePdfBase64();
            break;
          }
          case 'Preliminary Stage::About Loss': {
            await waitForRef(() => aboutLossRef.current, 'About Loss');
            if (aboutLossData) aboutLossRef.current!.setFormData(aboutLossData);
            await aboutLossRef.current!.waitForImageReady();
            await wait(200);
            result = await aboutLossRef.current!.generatePdfBase64();
            break;
          }
          case 'Schedule::Schedule': {
            await waitForRef(() => schedulePageRef.current, 'Schedule');
            result = await schedulePageRef.current!.generatePdfBase64();
            break;
          }
          case 'Schedule::Parameters': {
            await waitForRef(() => parametersRef.current, 'Parameters');
            result = await parametersRef.current!.generatePdfBase64();
            break;
          }
          case 'Annexure::Cover-Page': {
            await waitForRef(() => coverPageRef.current, 'Cover page');
            await coverPageRef.current!.waitForCoverImage();
            await wait(150);
            result = await coverPageRef.current!.generatePdfBase64();
            break;
          }
          case 'Annexure::Check-List': {
            await waitForRef(() => checkListRef.current, 'Checklist');
            if (annexureChecklist) {
              checkListRef.current!.loadCheckListData(annexureChecklist);
            }
            // Wait until the async QR code + letterhead HTML finishes injecting
            await pollUntil(
              () =>
                Boolean(
                  document
                    .querySelector('[data-tab="check-list"]')
                    ?.querySelector('img[alt="QR Code"]'),
                ),
              2000,
              50,
            );
            await wait(100);
            result = await checkListRef.current!.generatePdfBase64();
            break;
          }
          default:
            throw new Error(`Unsupported report: ${file.page} - ${file.tab}`);
        }

        if (!result) throw new Error('No report output produced');
        if (result.startsWith(HTML_SNAPSHOT_PREFIX)) {
          return {
            pages: [
              {
                html: result.slice(HTML_SNAPSHOT_PREFIX.length),
                filename: `${file.docName}.html`,
                landscape: false,
              },
            ],
          };
        }
        return { pdfDataUri: ensurePdfDataUri(result) };
      } finally {
        setSlotKey(slot, null);
      }
    },
    [
      aboutLossData,
      annexureChecklist,
      buildAssessmentHtmlPages,
      buildConclusionHtmlPages,
      communicationData,
      setSlotKey,
    ],
  );

  const runGeneration = useCallback(
    async (filesToGenerate: FireReportFile[]) => {
      if (isGenerating || generationBusyRef.current) return;
      if (!filesToGenerate.length) {
        toast.error('Select at least one report to generate.');
        return;
      }
      const win = window as any;
      generationBusyRef.current = true;
      setIsGenerating(true);
      setGenerationProgress({ done: 0, total: filesToGenerate.length });
      win.__SM_REPORT_HTML_ONLY_MODE__ = true;
      win.__SM_REPORT_FAST_MODE__ = false;
      win.__fireReportTimings = [];
      const runStartedAt = performance.now();
      let done = 0;
      let failed = 0;
      const batchPages: FireBatchPage[] = [];
      const reportPages = new Map<string, { start: number; count: number }>();
      const directPdfs = new Map<string, string>();
      const failures = new Map<string, string>();
      const elapsedMap = new Map<string, number>();

      const pushTiming = (file: FireReportFile, ms: number) => {
        try {
          console.log(`[FileMergeFire] ${file.page} - ${file.tab} prepared in ${ms}ms`);
          win.__fireReportTimings.push({
            report: `${file.page} - ${file.tab}`,
            ms,
          });
        } catch (timingError) {}
      };

      try {
        await nextPaint();
        const fsrFiles: FireReportFile[] = [];

        // 1) Collect exact HTML snapshots for all tabs (sequential isolated mount).
        for (const file of filesToGenerate) {
          const key = fileKey(file);
          if (key === 'FSR::FSR') {
            fsrFiles.push(file);
            continue;
          }
          const startedAt = performance.now();
          try {
            const collected = await collectFileSnapshot(file, 0);
            if (collected.pdfDataUri) {
              directPdfs.set(key, collected.pdfDataUri);
            } else if (collected.pages?.length) {
              const start = batchPages.length;
              batchPages.push(...collected.pages);
              reportPages.set(key, { start, count: collected.pages.length });
            } else {
              throw new Error('No report pages produced');
            }
            elapsedMap.set(key, Math.round(performance.now() - startedAt));
            pushTiming(file, elapsedMap.get(key) || 0);
          } catch (error: any) {
            failed += 1;
            const message = error?.message || 'Failed to prepare report';
            failures.set(key, message);
            console.error(
              `[FileMergeFire] Failed preparing ${file.page} - ${file.tab}:`,
              error,
            );
            pushTiming(file, Math.round(performance.now() - startedAt));
          } finally {
            done += 1;
            setGenerationProgress({ done, total: filesToGenerate.length });
          }
        }

        // 2) Convert all HTML snapshots in one backend Chromium batch.
        win.__SM_REPORT_HTML_ONLY_MODE__ = false;
        const batchPromise: Promise<string[]> = batchPages.length
          ? fireReportService.htmlToPdfBatch(batchPages)
          : Promise.resolve([] as string[]);

        // 3) Generate FSR PDF locally while the batch server works.
        for (const file of fsrFiles) {
          const key = fileKey(file);
          const startedAt = performance.now();
          try {
            const collected = await collectFileSnapshot(file, 0);
            if (!collected.pdfDataUri) throw new Error('FSR PDF not generated');
            directPdfs.set(key, collected.pdfDataUri);
            elapsedMap.set(key, Math.round(performance.now() - startedAt));
            pushTiming(file, elapsedMap.get(key) || 0);
          } catch (error: any) {
            failed += 1;
            failures.set(key, error?.message || 'Failed to generate FSR PDF');
            console.error('[FileMergeFire] Failed generating FSR:', error);
            pushTiming(file, Math.round(performance.now() - startedAt));
          } finally {
            done += 1;
            setGenerationProgress({ done, total: filesToGenerate.length });
          }
        }

        let batchResults: string[] = [];
        try {
          batchResults = await batchPromise;
          if (batchPages.length && batchResults.length !== batchPages.length) {
            throw new Error('PDF conversion service returned incomplete output');
          }
        } catch (batchError: any) {
          const message =
            batchError?.message || 'PDF conversion service failed';
          console.error('[FileMergeFire] Batch PDF conversion failed:', batchError);
          for (const key of reportPages.keys()) {
            if (!failures.has(key)) failed += 1;
            failures.set(key, message);
          }
          reportPages.clear();
        }

        // 4) Assemble tab-wise PDFs (merge multi-page Conclusion/Assessment).
        for (const file of filesToGenerate) {
          const key = fileKey(file);
          if (failures.has(key)) {
            const message = failures.get(key) || 'Failed to generate report PDF';
            setOrderedFiles((previous) =>
              previous.map((item) =>
                fileKey(item) === key
                  ? {
                      ...item,
                      fileBase64: undefined,
                      fileSizeKB: undefined,
                      generatedAt: undefined,
                      error: message,
                    }
                  : item,
              ),
            );
            continue;
          }
          try {
            let dataUri = directPdfs.get(key);
            if (!dataUri && reportPages.has(key)) {
              const info = reportPages.get(key)!;
              const pagePdfs = batchResults
                .slice(info.start, info.start + info.count)
                .map((raw) => ensurePdfDataUri(raw));
              if (!pagePdfs.length) throw new Error('No converted PDF pages');
              dataUri =
                pagePdfs.length === 1
                  ? pagePdfs[0]
                  : await mergePdfDataUris(pagePdfs);
            }
            if (!dataUri) throw new Error('No PDF generated for report');
            const now = new Date().toISOString();
            setOrderedFiles((previous) =>
              enforceReportOrder(
                previous.map((item) =>
                  fileKey(item) === key
                    ? {
                        ...item,
                        fileBase64: dataUri,
                        fileSizeKB: base64SizeLabel(dataUri),
                        generatedAt: now,
                        error: undefined,
                      }
                    : item,
                ),
              ),
            );
          } catch (assemblyError: any) {
            failed += 1;
            const message =
              assemblyError?.message || 'Failed to assemble report PDF';
            setOrderedFiles((previous) =>
              previous.map((item) =>
                fileKey(item) === key
                  ? {
                      ...item,
                      fileBase64: undefined,
                      fileSizeKB: undefined,
                      generatedAt: undefined,
                      error: message,
                    }
                  : item,
              ),
            );
          }
        }

        try {
          win.__fireReportTimings.push({
            report: 'TOTAL',
            ms: Math.round(performance.now() - runStartedAt),
          });
        } catch (timingError) {}
        if (failed === 0) {
          toast.success(
            `${filesToGenerate.length} report${filesToGenerate.length === 1 ? '' : 's'} generated successfully.`,
          );
        } else {
          toast.warning(
            `${Math.max(0, filesToGenerate.length - failed)} generated, ${failed} failed. Check the report cards for details.`,
          );
        }
      } finally {
        win.__SM_REPORT_HTML_ONLY_MODE__ = false;
        win.__SM_REPORT_FAST_MODE__ = false;
        generationBusyRef.current = false;
        setIsGenerating(false);
      }
    },
    [collectFileSnapshot, isGenerating],
  );
  // Persist generated state so switching tabs does not lose or regenerate PDFs.
  useEffect(() => {
    if (!cattleIntimationGenId) return;
    const hasGenerated =
      mergedPdfBase64 || orderedFiles.some((file) => Boolean(file.fileBase64));
    if (!hasGenerated) return;
    fireReportCache.set(String(cattleIntimationGenId), {
      orderedFiles: orderedFiles.map((file) => ({ ...file })),
      hiddenKeys: Array.from(hiddenFiles),
      selectedKeys: Array.from(selectedReportKeys),
      mergedPdfBase64,
    });
  }, [
    orderedFiles,
    hiddenFiles,
    selectedReportKeys,
    mergedPdfBase64,
    cattleIntimationGenId,
  ]);

  // Generate only missing fragments once hydrated. On returning to the tab,
  // already generated PDFs are restored from cache and skipped.
  useEffect(() => {
    if (!hydrated || !cattleIntimationGenId) return;
    if (autoGeneratedForRef.current === cattleIntimationGenId) return;
    autoGeneratedForRef.current = cattleIntimationGenId;
    const timer = window.setTimeout(() => {
      const currentFiles = orderedFilesRef.current.length
        ? orderedFilesRef.current
        : initialReportFiles();
      const pending = currentFiles.filter(
        (file) => !file.fileBase64 && !file.error,
      );
      if (pending.length === 0) return;
      runGeneration(pending);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [hydrated, cattleIntimationGenId]);

  // ===== ACTIONS =====
  const handleGenerateSelected = () => {
    const files = orderedFiles.filter((file) =>
      selectedReportKeys.has(fileKey(file)),
    );
    if (!files.length) {
      toast.error('Select at least one report to generate.');
      return;
    }
    runGeneration(files);
  };

  const handleRegenerateAll = () => {
    const files = enforceReportOrder(
      orderedFiles.map((file) => ({
        ...file,
        fileBase64: undefined,
        fileSizeKB: undefined,
        generatedAt: undefined,
        error: undefined,
      })),
    );
    setOrderedFiles(files);
    runGeneration(files);
  };

  const handleRegenerateSingle = async (file: FireReportFile) => {
    if (isGenerating || isMerging || !hydrated) return;
    await runGeneration([{ ...file, error: undefined }]);
  };

  const handleDownloadFile = (file: FireReportFile) => {
    if (!file.fileBase64) return;
    triggerDownload(
      file.fileBase64,
      `${safeFileName(`${file.page}_${file.tab}_${referenceNo || ''}`)}.pdf`,
    );
  };

  const handleToggleHide = (file: FireReportFile) => {
    const key = fileKey(file);
    setHiddenFiles((previous) => {
      const next = new Set(previous);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleDragStart = (index: number) => {
    if (isChecklistReport(orderedFiles[index])) return;
    setDraggedIndex(index);
  };
  const handleDragOver = (event: React.DragEvent, index: number) => {
    event.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    if (
      isChecklistReport(orderedFiles[draggedIndex]) ||
      isChecklistReport(orderedFiles[index])
    ) {
      return;
    }
    const next = [...orderedFiles];
    const [dragged] = next.splice(draggedIndex, 1);
    next.splice(index, 0, dragged);
    const reordered = enforceReportOrder(next);
    setOrderedFiles(reordered);
    setDraggedIndex(
      reordered.findIndex((item) => fileKey(item) === fileKey(dragged)),
    );
  };

  const handleMergeFiles = async () => {
    if (isMerging || isGenerating) return;
    setIsMerging(true);
    try {
      const visibleFiles = orderedFiles.filter(
        (file) => !hiddenFiles.has(fileKey(file)),
      );
      const pendingVisible = visibleFiles.filter(
        (file) => !file.fileBase64 || file.fileBase64.length === 0,
      );
      const filesToMerge = visibleFiles.filter(
        (file) => file.fileBase64 && file.fileBase64.length > 0,
      );
      if (pendingVisible.length > 0) {
        toast.error(
          'Some reports are still generating. Please wait for all cards to show DONE, or hide failed reports before merging.',
        );
        return;
      }
      if (!filesToMerge.length) {
        toast.error(
          'No generated PDF reports available to merge. Show at least one report first.',
        );
        return;
      }
      const mergedPdf = await PDFDocument.create();
      for (const file of filesToMerge) {
        const bytes = await fetch(file.fileBase64 as string).then((res) =>
          res.arrayBuffer(),
        );
        const sourcePdf = await PDFDocument.load(bytes);
        const copiedPages = await mergedPdf.copyPages(
          sourcePdf,
          sourcePdf.getPageIndices(),
        );
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }
      const font = await mergedPdf.embedFont(StandardFonts.Helvetica);
      mergedPdf.getPages().forEach((page, index) => {
        const { width } = page.getSize();
        page.drawText(`Page-${index + 1}`, {
          x: Math.max(10, width - 64),
          y: 10,
          size: 9,
          font,
          color: rgb(0, 0, 0),
        });
      });
      const mergedBytes = await mergedPdf.save();
      const mergedBlob = new Blob([mergedBytes], { type: 'application/pdf' });
      const mergedDataUri = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Unable to prepare merged PDF'));
        reader.readAsDataURL(mergedBlob);
      });
      setMergedPdfBase64(mergedDataUri);

      const downloadName = `Fire_Report_${safeFileName(referenceNo || cattleIntimationGenId || 'report')}_${new Date()
        .toISOString()
        .slice(0, 10)}.pdf`;
      const mergedBase64 = ensurePdfDataUri(mergedDataUri).split(',')[1] || '';
      const uploadBlob = base64ToBlob(mergedBase64);
      const uploadFile = new File([uploadBlob], 'merged_report.pdf', {
        type: 'application/pdf',
      });

      if (!referenceNo || !cattleIntimationGenId || !companyGenId) {
        triggerDownload(mergedDataUri, downloadName);
        toast.error('Missing required intimation fields. Submission aborted.');
        return;
      }
      const uploadResponse = await miscReportService.uploadFile({
        file: uploadFile,
        referenceNo,
        uploadType: 'document',
      });
      if (!uploadResponse.uuid) {
        triggerDownload(mergedDataUri, downloadName);
        toast.error('Merged PDF download ready, but upload failed (no UUID).');
        return;
      }
      const submissionPayload = {
        vehicleNumber: assetDetail || referenceNo || 'Fire',
        companyGenId,
        referenceNo,
        insurenceGenId: cattleIntimationGenId.toString(),
        action: 'submit',
        documents: [
          {
            docUuid: uploadResponse.uuid,
            docName: 'MergeFile.pdf',
            docType: 'application/pdf',
            docUploadTime: new Date().toISOString(),
          },
        ],
      };
      const submissionResponse =
        await miscReportService.finalDocumentSubmission(submissionPayload);
      const succeeded =
        submissionResponse?.httpStatus === 'SUCCESS' ||
        submissionResponse?.message === 'Success' ||
        submissionResponse?.httpStatus === 'OK' ||
        submissionResponse?.message === 'Data Saved';
      if (succeeded) {
        try {
          await fireReportService.finalizeCase(
            Number(cattleIntimationGenId),
            localStorage.getItem('userName') || undefined,
          );
        } catch (finalizeError) {
          console.warn('[FileMergeFire] Unable to finalize Fire case', finalizeError);
        }
        triggerDownload(mergedDataUri, downloadName);
        setShowSuccessModal(true);
        toast.success('Final merged Fire report uploaded and downloaded.');
      } else {
        triggerDownload(mergedDataUri, downloadName);
        toast.error(
          submissionResponse?.message || 'Unable to submit merged report.',
        );
      }
    } catch (error: any) {
      console.error('[FileMergeFire] Merge error:', error);
      toast.error('Failed to merge Fire reports', {
        description: error?.message || 'Unknown error',
      });
    } finally {
      setIsMerging(false);
    }
  };

  const formatTimestamp = (timestamp?: string) => {
    if (!timestamp) return 'Not generated';
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return 'Not generated';
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const allSelected =
    orderedFiles.length > 0 &&
    orderedFiles.every((file) => selectedReportKeys.has(fileKey(file)));
  const toggleSelectAll = () => {
    if (allSelected) setSelectedReportKeys(new Set());
    else setSelectedReportKeys(new Set(orderedFiles.map(fileKey)));
  };

  const mergedReportCount = useMemo(
    () =>
      orderedFiles.filter(
        (file) => !hiddenFiles.has(fileKey(file)) && file.fileBase64,
      ).length,
    [orderedFiles, hiddenFiles],
  );
  const pendingVisibleCount = useMemo(
    () =>
      orderedFiles.filter(
        (file) => !hiddenFiles.has(fileKey(file)) && !file.fileBase64,
      ).length,
    [orderedFiles, hiddenFiles],
  );
  const mergeDisabled =
    isMerging ||
    isGenerating ||
    mergedReportCount === 0 ||
    pendingVisibleCount > 0;

  const renderHiddenComponent = (renderKey: string | null) => {
    if (!renderKey || !hydrated || !cattleIntimationGenId) return null;
    const intimationId = Number(cattleIntimationGenId);
    switch (renderKey) {
      case 'Annexure::Cover-Page':
        return (
          <div style={{ width: '210mm' }}>
            <CoverPage
              ref={coverPageRef}
              fieldData={annexureData as any}
              currentFocusedElement={null}
              onFocus={() => {}}
              onFieldChange={() => {}}
              onFormatUpdate={() => {}}
            />
          </div>
        );
      case 'Annexure::Check-List':
        return (
          <div style={{ width: '210mm' }}>
            <CheckListPage
              ref={checkListRef}
              fieldData={annexureData as any}
              currentFocusedElement={null}
              onFocus={() => {}}
              onFieldChange={() => {}}
              onFormatUpdate={() => {}}
              readOnly={true}
              moduleType="fire"
            />
          </div>
        );
      case 'Preliminary Stage::About Claim':
        return (
          <div style={{ width: '210mm' }}>
            <FireAboutClaimPage
              ref={aboutClaimRef}
              fieldData={aboutClaimData}
              currentFocusedElement={null}
              onFocus={() => {}}
              onFieldChange={() => {}}
              onFormatUpdate={() => {}}
              surveyId={referenceNo || ''}
              readOnly={true}
            />
          </div>
        );
      case 'Preliminary Stage::About Policy':
        return (
          <div style={{ width: '210mm', display: 'flex', justifyContent: 'center' }}>
            <AboutPolicyPageNew
              ref={aboutPolicyRef}
              cattleintimationgenid={intimationId}
              uuid={cattleIntimationGenId?.toString() || ''}
              tagNo={assetDetail || aboutPolicyData?.['asset-in-proposal'] || ''}
              fieldData={aboutPolicyData}
              currentFocusedElement={null}
              onFocus={() => {}}
              onFieldChange={() => {}}
              onFormatUpdate={() => {}}
              referenceNo={referenceNo || ''}
              refreshTrigger={0}
              readOnly={true}
            />
          </div>
        );
      case 'Preliminary Stage::About Loss':
        return (
          <div style={{ width: '210mm' }}>
            <AboutLossPageNew
              ref={aboutLossRef}
              fieldData={initialSurveyData}
              currentFocusedElement={null}
              onFocus={() => {}}
              onFieldChange={() => {}}
              onFormatUpdate={() => {}}
              referenceNo={referenceNo || ''}
              cattleintimationgenid={intimationId}
              tagNo={assetDetail || ''}
              readOnly={true}
              disableTemplateFetch={true}
            />
          </div>
        );
      case 'Preliminary Stage::Communication':
        return (
          <div style={{ width: '210mm' }}>
            <EngineeringCommunication
              ref={communicationRef}
              fieldData={initialSurveyData as any}
              currentFocusedElement={null}
              onFocus={() => {}}
              onFieldChange={() => {}}
              onFormatUpdate={() => {}}
              surveyorName={surveyorName}
              readOnly={true}
            />
          </div>
        );
      case 'FSR::FSR':
        return (
          <div style={{ width: '1400px', height: '950px' }}>
            <FireFsr
              ref={fsrRef}
              intimationGenId={intimationId}
              referenceNo={referenceNo || ''}
              readOnly={false}
            />
          </div>
        );
      case 'Field Survey::Field Survey':
        return (
          <div style={{ width: '210mm' }}>
            <FireFieldSurveyPage
              ref={fieldSurveyRef}
              intimationGenId={intimationId}
              referenceNo={referenceNo || ''}
              readOnly={true}
              reportOnly={true}
            />
          </div>
        );
      case 'Assessment::Assessment':
        return (
          <div
            ref={assessmentContainerRef}
            style={{ width: '297mm', background: '#ffffff' }}
          >
            <Assessment
              module="fire"
              cattleIntimationGenId={intimationId}
              referenceNo={referenceNo || ''}
              readOnly={true}
              printMode={true}
            />
          </div>
        );
      case 'Conclusion::Conclusion':
        return (
          <div
            ref={conclusionContainerRef}
            style={{ width: '210mm', background: '#ffffff' }}
          >
            <EngineeringConclusion
              module="fire"
              referenceNo={referenceNo || ''}
              cattleIntimationGenId={intimationId}
              readOnly={true}
              companyName={companyRegistration?.fullName || ''}
              signatureSla={companyRegistration?.licenseNumber || ''}
            />
          </div>
        );
      case 'Schedule::Schedule':
        return (
          <div style={{ width: '176mm' }}>
            <SchedulePage
              ref={schedulePageRef}
              fieldData={scheduleFieldData}
              currentFocusedElement={null}
              onFocus={() => {}}
              onFieldChange={() => {}}
              onFormatUpdate={() => {}}
            />
          </div>
        );
      case 'Schedule::Parameters':
        return (
          <div style={{ width: '176mm' }}>
            <Parameters
              ref={parametersRef}
              fieldData={scheduleFieldData}
              currentFocusedElement={null}
              onFocus={() => {}}
              onFieldChange={() => {}}
              onFormatUpdate={() => {}}
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="h-full w-full p-8 relative z-10">
      {/* Off-screen isolated host â€” one tab mounted at a time for speed + fidelity */}
      <div
        className="print-hidden"
        style={{
          position: 'fixed',
          left: '-20000px',
          top: 0,
          width: '1400px',
          pointerEvents: 'none',
          background: '#ffffff',
          zIndex: -5,
        }}
      >
        {hiddenSlots.map((renderKey, slot) => (
          <React.Fragment key={slot}>
            {renderHiddenComponent(renderKey)}
          </React.Fragment>
        ))}
      </div>

      {/* Loading overlays */}
      {isGenerating &&
        document.body &&
        createPortal(
          <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 2147483647,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 24,
              background: 'rgba(15, 23, 42, 0.82)',
              backdropFilter: 'blur(3px)',
            }}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl flex flex-col items-center"
              style={{ width: 'min(92vw, 330px)', padding: '30px 28px 26px' }}
            >
              <Loader2 className="h-12 w-12 text-blue-600 animate-spin" />
              <div className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                Generating Reports
              </div>
              <div className="mt-1 text-4xl font-black text-slate-900">
                {generationProgress.done}
                <span className="text-slate-400 font-semibold"> / </span>
                {generationProgress.total}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {generationProgress.done >= generationProgress.total &&
                generationProgress.total > 0
                  ? 'Finishing up...'
                  : 'Please wait...'}
              </div>
              <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{
                    width: `${
                      generationProgress.total > 0
                        ? (generationProgress.done /
                            generationProgress.total) *
                          100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>,
          document.body,
        )}

      {isMerging && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center"
          style={{ zIndex: 2147483646 }}
        >
          <div className="bg-white rounded-lg p-8 flex flex-col items-center gap-4 shadow-xl max-w-md">
            <Loader2 className="h-14 w-14 text-purple-600 animate-spin" />
            <div className="text-center">
              <span className="text-xl font-bold text-gray-800 block mb-2">
                Merging &amp; Submitting Fire Report
              </span>
              <span className="text-sm text-gray-600 block">
                Combining {mergedReportCount} generated PDF
                {mergedReportCount === 1 ? '' : 's'}, adding page numbers and
                uploading...
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            File Merge
          </h1>
          <p className="text-gray-600">
            Drag cards to reorder • Click preview to view PDFs
          </p>
        </div>
        <button
          type="button"
          onClick={handleMergeFiles}
          disabled={mergeDisabled}
          title={
            pendingVisibleCount > 0
              ? 'Waiting for all reports to finish generating'
              : 'Merge generated report PDFs'
          }
          className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all font-semibold shadow-lg hover:shadow-xl text-white ${
            mergeDisabled
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700'
          }`}
        >
          {isMerging ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <FileStack className="w-5 h-5" />
          )}
          <span>{isMerging ? 'Merging...' : 'Merge Files'}</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="text-sm text-blue-600 font-medium mb-1">Total Files</div>
          <div className="text-2xl font-bold text-blue-900">{orderedFiles.length}</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="text-sm text-green-600 font-medium mb-1">Generated</div>
          <div className="text-2xl font-bold text-green-900">
            {orderedFiles.filter((file) => file.fileBase64).length}
          </div>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="text-sm text-orange-600 font-medium mb-1">Pending</div>
          <div className="text-2xl font-bold text-orange-900">
            {orderedFiles.filter((file) => !file.fileBase64).length}
          </div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="text-sm text-red-600 font-medium mb-1">Hidden</div>
          <div className="text-2xl font-bold text-red-900">{hiddenFiles.size}</div>
        </div>
      </div>
      {/* Selection / generation bar */}
      <div className="mb-5 flex flex-col gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex-1 min-w-[180px]">
            <select
              aria-label="Select Fire report"
              value={selectedReportKey}
              onChange={(event) => {
                const key = event.target.value;
                setSelectedReportKey(key);
                if (key) {
                  setSelectedReportKeys((previous) => {
                    const next = new Set(previous);
                    next.add(key);
                    return next;
                  });
                }
              }}
              className="h-10 w-full rounded-md border border-blue-300 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Choose a report...</option>
              {orderedFiles.map((file) => (
                <option key={fileKey(file)} value={fileKey(file)}>
                  {file.page} — {file.tab} {file.fileBase64 ? '(generated)' : '(pending)'}
                </option>
              ))}
            </select>
          </div>
          <label className="flex h-10 items-center gap-2 whitespace-nowrap text-sm font-semibold text-blue-900">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={toggleSelectAll}
              disabled={isGenerating || orderedFiles.length === 0}
              className="h-4 w-4 accent-blue-700"
            />
            Select All ({selectedReportKeys.size}/{orderedFiles.length})
          </label>
          <button
            type="button"
            onClick={handleGenerateSelected}
            disabled={selectedReportKeys.size === 0 || isGenerating || isMerging}
            className="h-10 whitespace-nowrap rounded-md border-2 border-[#2e7d32] bg-[#e8f5e9] px-4 text-sm font-semibold text-[#1b5e20] hover:bg-[#c8e6c9] disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-200 disabled:text-[#1b5e20]"
          >
            {isGenerating
              ? `Generating ${generationProgress.done}/${generationProgress.total}...`
              : `Generate Selected (${selectedReportKeys.size})`}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRegenerateAll}
            disabled={isGenerating || isMerging || !hydrated}
            className="flex h-9 items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            Regenerate All
          </button>
          {mergedPdfBase64 && (
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  mergedPdfBase64,
                  `Fire_Report_${safeFileName(referenceNo || cattleIntimationGenId || 'report')}_${new Date()
                    .toISOString()
                    .slice(0, 10)}.pdf`,
                )
              }
              className="flex h-9 items-center gap-1.5 rounded-md border border-emerald-600 bg-emerald-50 px-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              <Download className="w-4 h-4" />
              Download Merged
            </button>
          )}
        </div>
      </div>
      {/* Report cards */}
      <div className="space-y-3">
        {orderedFiles.map((file, index) => {
          const hasFile = !!file.fileBase64;
          const isDragging = draggedIndex === index;
          const isHidden = hiddenFiles.has(fileKey(file));
          const isChecklist = isChecklistReport(file);
          return (
            <div
              key={`${file.page}-${file.tab}`}
              draggable={!isChecklist && !isGenerating}
              onDragStart={() => handleDragStart(index)}
              onDragOver={(event) => handleDragOver(event, index)}
              onDragEnd={() => setDraggedIndex(null)}
              className={`border-2 rounded-lg p-4 transition-all duration-200 ${
                isDragging ? 'opacity-50 scale-95' : 'opacity-100 scale-100'
              } ${
                isHidden
                  ? 'bg-gray-50 border-red-200'
                  : file.error
                    ? 'bg-red-50 border-red-300'
                    : hasFile
                      ? 'bg-white border-green-300 hover:border-green-400 hover:shadow-md'
                      : 'bg-white border-gray-200 hover:border-gray-300'
              } ${isChecklist ? 'cursor-default' : 'cursor-move'}`}
            >
              <div className={`flex items-center gap-3 ${isHidden ? 'opacity-50' : ''}`}>
                <input
                  type="checkbox"
                  checked={selectedReportKeys.has(fileKey(file))}
                  onChange={(event) => {
                    event.stopPropagation();
                    const key = fileKey(file);
                    setSelectedReportKeys((previous) => {
                      const next = new Set(previous);
                      if (next.has(key)) next.delete(key);
                      else next.add(key);
                      return next;
                    });
                  }}
                  onClick={(event) => event.stopPropagation()}
                  onMouseDown={(event) => event.stopPropagation()}
                  disabled={isGenerating}
                  className="h-4 w-4 flex-shrink-0 accent-blue-700"
                />
                <div className="flex-shrink-0">
                  <GripVertical className="w-5 h-5 text-gray-400" />
                </div>
                <div
                  className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
                    isHidden ? 'bg-red-100 text-red-400' : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  {index + 1}
                </div>
                <div className="flex-shrink-0">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                      isHidden ? 'bg-red-50' : hasFile ? 'bg-green-100' : 'bg-gray-100'
                    }`}
                  >
                    <FileText
                      className={`w-5 h-5 ${
                        isHidden ? 'text-red-300' : hasFile ? 'text-green-600' : 'text-gray-400'
                      }`}
                    />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="mb-1 flex items-baseline gap-1.5 overflow-hidden whitespace-nowrap">
                    <h3
                      className={`text-sm font-semibold truncate ${
                        isHidden ? 'text-gray-400 line-through' : 'text-gray-800'
                      }`}
                    >
                      {file.page}
                    </h3>
                    <span className="text-gray-400">•</span>
                    <span
                      className={`text-xs truncate ${
                        isHidden ? 'text-gray-400 line-through' : 'text-gray-600'
                      }`}
                    >
                      {file.tab}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        hasFile
                          ? 'bg-green-100 text-green-700'
                          : file.error
                            ? 'bg-red-100 text-red-700'
                            : 'bg-orange-100 text-orange-700'
                      }`}
                    >
                      {hasFile ? 'DONE' : file.error ? 'FAILED' : 'PENDING'}
                    </span>
                    {isHidden && (
                      <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                        HIDDEN
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
                    <span>{formatTimestamp(file.generatedAt)}</span>
                    {file.fileSizeKB && <span>{file.fileSizeKB}</span>}
                    {file.error && (
                      <span className="text-red-600 font-medium">{file.error}</span>
                    )}
                  </div>
                </div>
                <div className="ml-auto flex flex-shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      handleToggleHide(file);
                    }}
                    className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg transition-colors font-medium text-xs ${
                      isHidden
                        ? 'bg-red-100 hover:bg-red-200 text-red-600'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                    }`}
                  >
                    {isHidden ? (
                      <>
                        <EyeOff className="w-4 h-4" />
                        <span>Show</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4" />
                        <span>Hide</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRegenerateSingle(file)}
                    disabled={isGenerating || isMerging || !hydrated}
                    className="flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-2 text-xs font-medium text-sky-800 hover:bg-sky-100 disabled:opacity-50"
                    title="Regenerate this report"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span className="sr-only">Regenerate</span>
                  </button>
                  {hasFile ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setPreviewFile(file)}
                        className="flex items-center gap-1.5 px-2.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium"
                      >
                        <Eye className="w-4 h-4" />
                        <span>Preview</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadFile(file)}
                        className="flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-2 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
                        title="Download this report PDF"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download</span>
                      </button>
                    </>
                  ) : (
                    <div className="px-2.5 py-2 bg-gray-100 text-gray-400 rounded-lg text-xs font-medium">
                      No PDF
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {previewFile && previewFile.fileBase64 && (
        <PDFPreviewModal file={previewFile as any} onClose={() => setPreviewFile(null)} />
      )}

      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-[340px] overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-green-400 to-emerald-500" />
            <div className="px-6 pt-6 pb-5 flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <p className="text-base font-semibold text-gray-900 mb-1">
                File Created Successfully
              </p>
              <p className="text-sm text-gray-500 text-center mb-4">
                Your merged Fire report has been uploaded, submitted and downloaded.
              </p>
              <div className="flex w-full gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (mergedPdfBase64) {
                      triggerDownload(
                        mergedPdfBase64,
                        `Fire_Report_${safeFileName(referenceNo || cattleIntimationGenId || 'report')}_${new Date()
                          .toISOString()
                          .slice(0, 10)}.pdf`,
                      );
                    }
                  }}
                  className="flex flex-1 items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold text-emerald-800 bg-emerald-100 hover:bg-emerald-200"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => setShowSuccessModal(false)}
                  className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white bg-green-600 hover:bg-green-700"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


