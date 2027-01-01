import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'sonner';
import { CheckCircle2, Circle, Download, FileText, RefreshCw } from 'lucide-react';
import { fireReportService } from '../../services/fire-report-service';
import type {
  FireReadinessModel,
  FireReportLatest,
} from '../../types/fireTypes';
import { incrementStatusRefreshTrigger } from '../../../store/slices/miscIntimationSlice';

interface FireReportGenerationProps {
  intimationGenId?: number;
  referenceNo?: string;
  readOnly?: boolean;
}

type Stage = 'idle' | 'loading' | 'rendering' | 'merging' | 'uploading' | 'done';

export function FireReportGeneration({ intimationGenId, referenceNo, readOnly }: FireReportGenerationProps) {
  const dispatch = useDispatch();
  const intimation = useSelector((state: any) => state.miscIntimation?.cattleIntimationDetails);
  const companyRegistration = useSelector((state: any) => state.companyRegistration);
  const [readiness, setReadiness] = useState<FireReadinessModel | null>(null);
  const [latest, setLatest] = useState<FireReportLatest | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState<'draft' | 'final' | null>(null);
  const [stage, setStage] = useState<Stage>('idle');
  const [surveyorName, setSurveyorName] = useState('');
  const [surveyorLicense, setSurveyorLicense] = useState('');
  const [reportDate, setReportDate] = useState(new Date().toISOString().slice(0, 10));

  const refresh = async () => {
    if (!intimationGenId) return;
    setLoading(true);
    try {
      const [readinessResponse, latestResponse] = await Promise.all([
        fireReportService.getReadiness(intimationGenId),
        fireReportService.getLatest(intimationGenId).catch(() => null),
      ]);
      if (readinessResponse.httpStatus === 'OK') {
        setReadiness(readinessResponse.data || null);
      }
      if (latestResponse?.httpStatus === 'OK') {
        setLatest(latestResponse.data || null);
      }
    } catch (error: any) {
      toast.error(error?.message || 'Unable to load report readiness.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intimationGenId]);

  useEffect(() => {
    setSurveyorName(
      intimation?.surveyor
      || localStorage.getItem('userName')
      || '',
    );
    setSurveyorLicense(
      companyRegistration?.licenseNumber
      || localStorage.getItem('licenseNumber')
      || '',
    );
  }, [intimation, companyRegistration]);

  const readyCount = useMemo(
    () => (readiness?.sections || []).filter((section) => section.saved).length,
    [readiness],
  );

  const generate = async (mode: 'draft' | 'final') => {
    if (!intimationGenId) {
      toast.error('Missing intimation id. Cannot generate the report.');
      return;
    }
    setGenerating(mode);
    setStage('loading');
    try {
      setStage('rendering');
      const response = await fireReportService.generate({
        intimationGenId,
        companyGenId: localStorage.getItem('companyGenId') || undefined,
        mode,
        includePhotos: true,
        includeDocuments: true,
        reportDate: reportDate.split('-').reverse().join('/'),
        surveyorName,
        surveyorLicense,
      });
      setStage('merging');
      if (response.httpStatus === 'OK') {
        setStage('uploading');
        toast.success(
          mode === 'draft'
            ? 'Draft report generated with a DRAFT watermark.'
            : 'Final Fire report generated successfully.',
        );
        setStage('done');
        dispatch(incrementStatusRefreshTrigger());
        await refresh();
      } else {
        toast.error(response.message || 'Unable to generate the report.');
        setStage('idle');
      }
    } catch (error: any) {
      const status = error?.response?.status;
      toast.error(
        status === 412
          ? 'The case is not ready for a final report yet. Complete the missing sections.'
          : error?.message || 'Unable to generate the report.',
      );
      setStage('idle');
    } finally {
      setGenerating(null);
    }
  };

  const openLatest = async () => {
    if (!intimationGenId) return;
    try {
      await fireReportService.openReport(intimationGenId);
    } catch (error: any) {
      toast.error(error?.message || 'Unable to open the saved report.');
    }
  };

  const stageLabel: Record<Stage, string> = {
    idle: 'Idle',
    loading: 'Loading saved data…',
    rendering: 'Rendering sections…',
    merging: 'Merging and stamping pages…',
    uploading: 'Uploading to DMS…',
    done: 'Done',
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Fire Report Generation</h2>
          <p className="text-xs text-slate-500">
            Reference {referenceNo || readiness?.caseStatus || '—'} · {readyCount} of{' '}
            {(readiness?.sections || []).length} sections ready
          </p>
        </div>
        <button type="button" onClick={refresh} disabled={loading}
          className="inline-flex items-center gap-2 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh readiness
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h3 className="mb-3 text-sm font-bold text-slate-800">Readiness checklist</h3>
          <ul className="space-y-2">
            {(readiness?.sections || []).map((section) => (
              <li key={section.key} className="flex items-start gap-2 text-sm">
                {section.saved
                  ? <CheckCircle2 className="mt-0.5 h-4 w-4 text-green-600" />
                  : <Circle className="mt-0.5 h-4 w-4 text-slate-400" />}
                <div>
                  <div className={section.saved ? 'font-semibold text-slate-800' : 'font-semibold text-slate-500'}>
                    {section.label}
                  </div>
                  {!section.saved && section.missing.length > 0 && (
                    <div className="text-xs text-red-600">Missing: {section.missing.join(', ')}</div>
                  )}
                </div>
              </li>
            ))}
            {!readiness && !loading && (
              <li className="text-xs text-slate-500">No readiness data available.</li>
            )}
          </ul>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-slate-600">
              Surveyor name
              <input value={surveyorName} onChange={(e) => setSurveyorName(e.target.value)}
                className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              License / SLA no.
              <input value={surveyorLicense} onChange={(e) => setSurveyorLicense(e.target.value)}
                className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Report date
              <input type="date" value={reportDate} onChange={(e) => setReportDate(e.target.value)}
                className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
            </label>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h3 className="mb-3 text-sm font-bold text-slate-800">Generate</h3>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => generate('draft')}
              disabled={!!generating || readOnly || !readiness?.canGenerateDraft}
              className="rounded-md border border-amber-400 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-900 disabled:opacity-50">
              {generating === 'draft' ? 'Generating draft…' : 'Preview draft'}
            </button>
            <button type="button" onClick={() => generate('final')}
              disabled={!!generating || readOnly || !readiness?.canGenerateFinal}
              className="rounded-md border border-green-500 bg-green-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
              {generating === 'final'
                ? 'Re-generating report…'
                : readiness?.caseStatus === 'final' || latest?.docName
                  ? 'Re-generate final report'
                  : 'Generate final report'}
            </button>
            <button type="button" onClick={openLatest} disabled={!latest?.docName}
              className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50">
              <Download className="h-4 w-4" /> Open last report
            </button>
          </div>

          {generating && (
            <div className="mt-4 space-y-1 text-xs text-slate-600">
              {(['loading', 'rendering', 'merging', 'uploading', 'done'] as Stage[]).map((item) => (
                <div key={item} className="flex items-center gap-2">
                  {stage === 'done' || stage === item
                    ? <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                    : <Circle className="h-3.5 w-3.5 text-slate-300" />}
                  {stageLabel[item]}
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 rounded border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            <div className="mb-1 flex items-center gap-2 font-semibold text-slate-800">
              <FileText className="h-4 w-4" /> Latest generated report
            </div>
            {latest?.docName ? (
              <>
                <div>{latest.docName}</div>
                <div className="text-slate-500">Generated: {latest.generatedAt || '—'}</div>
              </>
            ) : (
              <div>No Fire report has been generated for this case yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default FireReportGeneration;



