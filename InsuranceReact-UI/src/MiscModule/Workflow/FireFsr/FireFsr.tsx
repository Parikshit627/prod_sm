import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'sonner@2.0.3';
import { fireSurveyService } from '../../services/fire-survey-service';
import { firePreliminaryService } from '../../services/fire-preliminary-service';

interface FireFsrProps {
  intimationGenId?: number;
  referenceNo?: string;
  readOnly?: boolean;
}

export interface FireFsrRef {
  generatePdfBase64: () => Promise<string>;
  saveNow: () => Promise<void>;
}

const FSR_IFRAME_URL = `${import.meta.env.BASE_URL}fire-fsr/survey.html`;

const text = (value: any): string => {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.map(text).filter(Boolean).join(', ');
  if (typeof value === 'object') return text(value.text ?? value.value ?? '');
  return String(value).trim();
};

const formatDate = (value: any): string => {
  if (!value) return '';
  const raw = String(value);
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[3]}-${iso[2]}-${iso[1]}`;
  const dmy = raw.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);
  if (dmy) return `${dmy[1].padStart(2, '0')}-${dmy[2].padStart(2, '0')}-${dmy[3]}`;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return date.toLocaleDateString('en-GB').replace(/\//g, '-');
};

const formatRupees = (value: any): string => {
  const raw = text(value).replace(/[₹,\s]/g, '').replace(/rs\.?/i, '');
  const num = Number(raw);
  if (!Number.isFinite(num) || num === 0) return text(value);
  return `Rs. ${Math.round(num).toLocaleString('en-IN')}`;
};

const inferAssetClass = (asset: string): string => {
  const lower = asset.toLowerCase();
  if (!lower) return '';
  if (/(stock|inventory|goods|textile|godown|warehouse|raw material|finished)/.test(lower)) {
    return 'Stock';
  }
  if (/(plant|machin|equipment|boiler|generator|dg set|transformer)/.test(lower)) {
    return 'Plant & Machinery';
  }
  if (/(furniture|fixture|office|content)/.test(lower)) {
    return 'Furniture & Fixtures';
  }
  if (/(building|factory|shed|shop|showroom|premises|structure)/.test(lower)) {
    return 'Building';
  }
  if (/(utility|electrical|panel|installation)/.test(lower)) {
    return 'Utilities';
  }
  return 'Other Contents';
};

const shortPolicyForm = (value: string): string => {
  const upper = value.toUpperCase();
  if (upper.includes('SFSP') || upper.includes('STANDARD FIRE')) return 'SFSP';
  if (upper.includes('SOOKSHMA')) return 'BSUS';
  if (upper.includes('LAGHU')) return 'BLUS';
  return value;
};

const buildInitialFields = async (
  intimationGenId: number,
  referenceNo: string,
  intimation: any,
): Promise<Record<string, any>> => {
  const [caseResult, claimResult, policyResult] = await Promise.allSettled([
    fireSurveyService.getCaseByIntimation(intimationGenId),
    firePreliminaryService.getAboutClaim(intimationGenId),
    firePreliminaryService.getAboutPolicy(intimationGenId),
  ]);

  const fireCase =
    caseResult.status === 'fulfilled' && caseResult.value?.httpStatus === 'OK'
      ? caseResult.value.data
      : undefined;
  const answers: Record<string, any> = fireCase?.answers || {};
  const claimData =
    claimResult.status === 'fulfilled'
      ? (claimResult.value as any)?.data || {}
      : {};
  const policyData =
    policyResult.status === 'fulfilled'
      ? (policyResult.value as any)?.data?.data || {}
      : {};
  const policyInfo = claimData.policyInformation || {};
  const policyParticulars = policyData.insurancePolicyParticulars || {};
  const subjectMatter = policyData.subjectMatterDetails || {};
  const lossDetails = claimData.lossAndSurveyDetails || {};

  const asset =
    text(subjectMatter.assetInProposal) ||
    text(intimation?.assetDetail) ||
    text(fireCase?.occupancy);
  const place =
    text(lossDetails.placeLoss) ||
    text(intimation?.placeLoss) ||
    text(intimation?.insuredAddress) ||
    text(policyData.locationOfProperty?.propertyAddress);
  const policyNo =
    text(policyInfo.policyNo) ||
    text(policyParticulars.policyNumber) ||
    text(intimation?.policyNo) ||
    text(fireCase?.policyNo);
  const sumInsured =
    text(subjectMatter.totalSumInsured) ||
    text(policyInfo.sumInsured) ||
    text(intimation?.estimatedAmount) ||
    text(fireCase?.sumInsured);
  const relevantSi =
    text(subjectMatter.relevantSiAsset) || text(policyInfo.relevantSumInsured);
  const insuranceCompany = text(intimation?.insurerName) || text(intimation?.insurer);
  const insuredName = text(intimation?.insuredName) || text(fireCase?.insuredName);
  const dateLoss = formatDate(
    text(lossDetails.lossRevealedDate) ||
      text(intimation?.dateLoss) ||
      text(fireCase?.dateOfLoss),
  );
  const dateIntimation = formatDate(
    text(lossDetails.intimationReceived) ||
      text(intimation?.dateIntimation) ||
      text(fireCase?.dateOfIntimation),
  );
  const expiry = text(intimation?.policyEndDate) || text(intimation?.policyExpiryDate);
  const start = text(intimation?.policyStartDate) || text(intimation?.policyFromDate);
  const period =
    text(policyInfo.period) ||
    (start || expiry
      ? `${formatDate(start)}  to  ${formatDate(expiry)}`
      : '');

  const cause = text(answers.F88);
  const summary = text(answers.F92);
  const narrative = text(answers.F16);
  const damageComment = [narrative, cause && `Probable cause: ${cause}`]
    .filter(Boolean)
    .join(' ');
  const natureOfDamage =
    text(answers.F42) ||
    text(answers.F46) ||
    text(answers.F92) ||
    cause;
  const recovery =
    text(answers.F61).toLowerCase() === 'yes' || text(answers.FA61).toLowerCase() === 'yes'
      ? 'Subrogation / Recovery'
      : text(answers.F62);
  const surveyorComment = text(answers.F94) || text(answers.F93);

  return {
    jirNumber: referenceNo || text(fireCase?.referenceNo),
    consignor: insuranceCompany,
    consignee: insuredName,
    logistics: place,
    voyageFrom: asset,
    bolCnGr: formatRupees(sumInsured),
    dated: formatRupees(relevantSi),
    ewayBill: policyNo,
    validity: period,
    carrierNo: shortPolicyForm(text(fireCase?.policyForm) || text(answers.PS09)),
    transShip: inferAssetClass(asset),
    jerkJolts: text(answers.PS01) || text(fireCase?.primaryPeril),
    mainLeg: natureOfDamage,
    endorsedGR: recovery,
    dispatchedOn: formatDate(start),
    dateOfLoss: dateLoss,
    intimatedOn: dateIntimation,
    placeOfJIR: place,
    dateOfJIR: formatDate(new Date()),
    surveyInspectionBy: text(intimation?.surveyor),
    representative: text(lossDetails.representativeSurvey),
    phone1: text(intimation?.insuredMobile),
    phone2: text(intimation?.surveyorMobile),
    packingComment: damageComment,
    surveyorComment,
    pctOfLoss: summary,
    invoiceNo: text(policyInfo.claimNo) || text(intimation?.claimNo),
    invoiceDate: formatDate(text(intimation?.dateIntimation)),
    invoiceValue: formatRupees(sumInsured),
  };
};

export const FireFsr = React.forwardRef<FireFsrRef, FireFsrProps>(
  function FireFsr({ intimationGenId, referenceNo, readOnly = false }, ref) {
  const intimation = useSelector(
    (state: any) => state?.miscIntimation?.cattleIntimationDetails,
  );
  const intimationRef = useRef<any>(intimation);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const pendingInitRef = useRef<any>(null);
  const saveTimerRef = useRef<number | null>(null);
  const initializedRef = useRef(false);
  const readyWaitersRef = useRef<Array<() => void>>([]);
  const pdfRequestSeqRef = useRef(1);
  const pdfRequestsRef = useRef<
    Map<string, { resolve: (value: string) => void; reject: (error: Error) => void }>
  >(new Map());
  const [loading, setLoading] = useState(true);
  const [ifrLoaded, setIfrLoaded] = useState(false);
  const [manualSaving, setManualSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error' | 'loading'>('loading');

  const resolvedReferenceNo = useMemo(
    () =>
      referenceNo ||
      text(intimation?.referenceNo) ||
      text(intimation?.metaData?.referenceNo),
    [referenceNo, intimation],
  );

  const sendInit = useCallback(() => {
    const frame = iframeRef.current;
    if (!frame?.contentWindow || !pendingInitRef.current) return;
    frame.contentWindow.postMessage(
      {
        type: 'FIRE_FSR_INIT',
        payload: pendingInitRef.current.payload,
        readOnly,
      },
      '*',
    );
  }, [readOnly]);

  useEffect(() => {
    if (!intimationGenId) {
      setLoading(false);
      setSaveStatus('error');
      return;
    }
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setSaveStatus('loading');
      try {
        const saved = await fireSurveyService.getFsr(intimationGenId);
        if (cancelled) return;
        if (saved?.httpStatus === 'OK' && saved.data) {
          pendingInitRef.current = {
            payload: { ...(saved.data || {}), replaceAll: true },
          };
        } else {
          const fields = await buildInitialFields(
            intimationGenId,
            resolvedReferenceNo,
            intimationRef.current,
          );
          if (cancelled) return;
          pendingInitRef.current = {
            payload: {
              replaceAll: true,
              fields,
              modeState: {
                road: false,
                sea: false,
                air: false,
                rail: false,
                multimodal: false,
              },
              conditionState: {},
            },
          };
        }
        setSaveStatus('saved');
        initializedRef.current = false;
        sendInit();
      } catch (error) {
        if (!cancelled) {
          setSaveStatus('error');
          toast.error('Unable to load the Fire Survey Report.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [intimationGenId, resolvedReferenceNo, sendInit]);

  const persistPayload = useCallback(
    async (payload: any, manual = false) => {
      if (!intimationGenId || readOnly || !payload) return false;
      setSaveStatus('saving');
      if (manual) setManualSaving(true);
      try {
        const response = await fireSurveyService.saveFsr(
          intimationGenId,
          payload,
          localStorage.getItem('userName') || undefined,
        );
        if (response?.httpStatus === 'OK') {
          setSaveStatus('saved');
          if (manual) toast.success('FSR saved successfully.');
          return true;
        }
        setSaveStatus('error');
        if (manual) toast.error('Unable to save FSR.');
        return false;
      } catch (error) {
        setSaveStatus('error');
        if (manual) toast.error('Unable to save FSR.');
        return false;
      } finally {
        if (manual) setManualSaving(false);
      }
    },
    [intimationGenId, readOnly],
  );

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'FIRE_FSR_LOADED') {
        sendInit();
        return;
      }
      if (data.type === 'FIRE_FSR_READY') {
        initializedRef.current = true;
        const waiters = readyWaitersRef.current.splice(0);
        waiters.forEach((resolve) => resolve());
        return;
      }
      if (data.type === 'FIRE_FSR_PDF_READY') {
        const requestId = String(data.requestId || '');
        const pending = pdfRequestsRef.current.get(requestId);
        if (!pending) return;
        pdfRequestsRef.current.delete(requestId);
        if (data.ok && data.base64) pending.resolve(String(data.base64));
        else pending.reject(new Error('FSR PDF generation failed'));
        return;
      }
      if (data.type === 'FIRE_FSR_CHANGE' && intimationGenId && !readOnly) {
        const payload = data.payload;
        if (!payload) return;
        if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
        if (data.manual) {
          persistPayload(payload, true);
          return;
        }
        setSaveStatus('saving');
        saveTimerRef.current = window.setTimeout(() => {
          persistPayload(payload, false);
        }, 350);
      }
    };
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [intimationGenId, readOnly, sendInit, persistPayload]);

  React.useImperativeHandle(
    ref,
    () => ({
      saveNow: async () => {
        const frame = iframeRef.current;
        if (!frame?.contentWindow) return;
        frame.contentWindow.postMessage({ type: 'FIRE_FSR_REQUEST_SAVE' }, '*');
      },
      generatePdfBase64: async () => {
        if (!initializedRef.current) {
          await new Promise<void>((resolve, reject) => {
            const timer = window.setTimeout(
              () => reject(new Error('FSR did not become ready in time')),
              30000,
            );
            readyWaitersRef.current.push(() => {
              window.clearTimeout(timer);
              resolve();
            });
          });
        }
        await new Promise((resolve) => window.setTimeout(resolve, 180));
        return new Promise<string>((resolve, reject) => {
          const requestId = `fsr-pdf-${Date.now()}-${pdfRequestSeqRef.current++}`;
          const timer = window.setTimeout(() => {
            pdfRequestsRef.current.delete(requestId);
            reject(new Error('FSR PDF generation timed out'));
          }, 45000);
          pdfRequestsRef.current.set(requestId, {
            resolve: (value) => {
              window.clearTimeout(timer);
              resolve(value);
            },
            reject: (error) => {
              window.clearTimeout(timer);
              reject(error);
            },
          });
          iframeRef.current?.contentWindow?.postMessage(
            { type: 'FIRE_FSR_REQUEST_PDF', requestId },
            '*',
          );
        });
      },
    }),
    [],
  );

  const handleManualSave = () => {
    if (readOnly) return;
    const frame = iframeRef.current;
    if (!frame?.contentWindow || !initializedRef.current) {
      toast.error('FSR is still loading. Please try again.');
      return;
    }
    frame.contentWindow.postMessage({ type: 'FIRE_FSR_REQUEST_SAVE' }, '*');
  };

  useEffect(() => {
    if (!ifrLoaded) return;
    const timer = window.setTimeout(() => {
      if (!initializedRef.current) sendInit();
    }, 350);
    return () => window.clearTimeout(timer);
  }, [ifrLoaded, sendInit]);

  return (
    <div className="w-full h-full bg-slate-200 flex flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-slate-300 bg-white px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-800">
            Fire Survey Report (On Site)
          </span>
          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
            {resolvedReferenceNo || '—'}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
          {readOnly && (
            <span className="rounded bg-amber-100 px-2 py-1 text-amber-800">
              Read only
            </span>
          )}
          <span
            className={`rounded px-2 py-1 ${
              saveStatus === 'saved'
                ? 'bg-emerald-50 text-emerald-700'
                : saveStatus === 'saving' || saveStatus === 'loading'
                  ? 'bg-sky-50 text-sky-700'
                  : 'bg-red-50 text-red-700'
            }`}
          >
            {saveStatus === 'saved'
              ? 'Saved'
              : saveStatus === 'saving'
                ? 'Saving...'
                : saveStatus === 'loading'
                  ? 'Loading...'
                  : 'Save failed'}
          </span>
          {!readOnly && (
            <button
              type="button"
              onClick={handleManualSave}
              disabled={manualSaving || loading || saveStatus === 'loading'}
              className="rounded-md border border-emerald-700 bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {manualSaving ? 'Saving...' : 'Save FSR'}
            </button>
          )}
        </div>
      </div>
      <div className="relative flex-1 min-h-[900px]">
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-100/80 text-sm font-semibold text-slate-600">
            Loading Fire Survey Report...
          </div>
        )}
        <iframe
          ref={iframeRef}
          title="Fire Survey Report"
          src={FSR_IFRAME_URL}
          className="h-full min-h-[900px] w-full border-0 bg-white"
          onLoad={() => {
            setIfrLoaded(true);
            sendInit();
          }}
        />
      </div>
    </div>
  );
});

export default FireFsr;
