import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'sonner';
import { fireAssessmentService } from '../../services/fire-assessment-service';
import { incrementStatusRefreshTrigger } from '../../../store/slices/miscIntimationSlice';
import { formatIndianCurrency } from '../../helperFunction/fireNumberToWords';

interface FireConclusionProps {
  intimationGenId?: number;
  referenceNo?: string;
  readOnly?: boolean;
  companyName?: string;
  signatureSla?: string;
}

const LIABILITY_OPTIONS = ['Covered', 'Partially covered', 'Not covered'];

export function FireConclusion({
  intimationGenId,
  referenceNo,
  readOnly,
  companyName,
  signatureSla,
}: FireConclusionProps) {
  const dispatch = useDispatch();
  const [causeClassification, setCauseClassification] = useState('Accidental');
  const [causeOfLoss, setCauseOfLoss] = useState('');
  const [liabilityOpinion, setLiabilityOpinion] = useState('Covered');
  const [liabilityReasons, setLiabilityReasons] = useState('');
  const [salvageRecommendation, setSalvageRecommendation] = useState('');
  const [subrogation, setSubrogation] = useState('');
  const [policyCompliance, setPolicyCompliance] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [overallRemarks, setOverallRemarks] = useState('');
  const [surveyorComment, setSurveyorComment] = useState('');
  const [declaration, setDeclaration] = useState(
    'I certify that I have personally inspected the loss, verified the policy and claim documents, and assessed the loss as recorded in this report. The facts stated herein are true to the best of my knowledge, information and belief.',
  );
  const [place, setPlace] = useState('');
  const [reportDate, setReportDate] = useState(new Date().toISOString().slice(0, 10));
  const [netAssessment, setNetAssessment] = useState(0);
  const [amountInWords, setAmountInWords] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!intimationGenId) return;
    setLoading(true);
    Promise.all([
      fireAssessmentService.getAssessment(intimationGenId).catch(() => null),
      fireAssessmentService.getConclusion(intimationGenId).catch(() => null),
    ])
      .then(([assessmentResponse, conclusionResponse]) => {
        if (assessmentResponse?.httpStatus === 'OK' && assessmentResponse.data) {
          setNetAssessment(assessmentResponse.data.netAssessment || 0);
          setAmountInWords(assessmentResponse.data.amountInWords || '');
        }
        if (conclusionResponse?.httpStatus === 'OK' && conclusionResponse.data) {
          const data = conclusionResponse.data;
          setCauseClassification(data.causeClassification || 'Accidental');
          setCauseOfLoss(data.causeOfLoss || '');
          setLiabilityOpinion(data.liabilityOpinion || 'Covered');
          setLiabilityReasons(data.liabilityReasons || '');
          setSalvageRecommendation(data.salvageRecommendation || '');
          setSubrogation(data.subrogation || '');
          setPolicyCompliance(data.policyCompliance || '');
          setRecommendations(data.recommendations || '');
          setOverallRemarks(data.overallRemarks || '');
          setSurveyorComment(data.surveyorComment || '');
          if (data.declaration) setDeclaration(data.declaration);
          setPlace(data.place || '');
          if (data.reportDate) setReportDate(data.reportDate);
          if (data.netAssessment != null) setNetAssessment(data.netAssessment);
          if (data.amountInWords) setAmountInWords(data.amountInWords);
        }
      })
      .finally(() => setLoading(false));
  }, [intimationGenId]);

  const save = async () => {
    if (!intimationGenId) {
      toast.error('Missing intimation id. Cannot save the conclusion.');
      return;
    }
    if (!causeOfLoss.trim() || !liabilityOpinion.trim() || !place.trim()) {
      toast.error('Cause of loss, liability opinion and place are required.');
      return;
    }
    setSaving(true);
    try {
      const response = await fireAssessmentService.saveConclusion({
        intimationGenId,
        referenceNo,
        companyGenId: localStorage.getItem('companyGenId') || undefined,
        formVersion: 'fire-v1',
        causeClassification,
        causeOfLoss,
        liabilityOpinion,
        liabilityReasons,
        salvageRecommendation,
        subrogation,
        policyCompliance,
        recommendations,
        overallRemarks,
        surveyorComment,
        declaration,
        netAssessment,
        amountInWords,
        place,
        reportDate,
        createdBy: localStorage.getItem('userName') || undefined,
        updatedBy: localStorage.getItem('userName') || undefined,
      });
      if (response.httpStatus === 'OK') {
        toast.success('Fire conclusion saved successfully.');
        dispatch(incrementStatusRefreshTrigger());
      } else {
        toast.error(response.message || 'Unable to save the conclusion.');
      }
    } catch (error: any) {
      toast.error(error?.message || 'Unable to save the conclusion.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-sm text-slate-500">Loading conclusion…</div>;
  }

  return (
    <div className="p-4 sm:p-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <label className="block text-xs font-semibold text-slate-600">
            Cause classification
            <select value={causeClassification} disabled={readOnly}
              onChange={(e) => setCauseClassification(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 p-2 text-sm">
              {['Accidental', 'Negligence', 'Electrical', 'Mechanical', 'Natural', 'Malicious', 'Unknown'].map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-semibold text-slate-600">
            Cause of loss (narrative)
            <textarea rows={5} value={causeOfLoss} disabled={readOnly}
              onChange={(e) => setCauseOfLoss(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
          </label>
          <label className="block text-xs font-semibold text-slate-600">
            Liability / coverage opinion
            <select value={liabilityOpinion} disabled={readOnly}
              onChange={(e) => setLiabilityOpinion(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 p-2 text-sm">
              {LIABILITY_OPTIONS.map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
          <label className="block text-xs font-semibold text-slate-600">
            Reasons for the opinion
            <textarea rows={4} value={liabilityReasons} disabled={readOnly}
              onChange={(e) => setLiabilityReasons(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
          </label>
          <label className="block text-xs font-semibold text-slate-600">
            Policy compliance observations
            <textarea rows={3} value={policyCompliance} disabled={readOnly}
              onChange={(e) => setPolicyCompliance(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
          </label>
        </div>

        <div className="space-y-3">
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-4">
            <div className="text-xs font-bold uppercase tracking-wide text-amber-800">Quantum (from assessment)</div>
            <div className="mt-1 text-2xl font-bold text-amber-900">{formatIndianCurrency(netAssessment)}</div>
            <div className="text-sm text-amber-800">{amountInWords}</div>
          </div>
          <label className="block text-xs font-semibold text-slate-600">
            Salvage disposal recommendation
            <textarea rows={3} value={salvageRecommendation} disabled={readOnly}
              onChange={(e) => setSalvageRecommendation(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
          </label>
          <label className="block text-xs font-semibold text-slate-600">
            Subrogation / recovery potential
            <textarea rows={3} value={subrogation} disabled={readOnly}
              onChange={(e) => setSubrogation(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
          </label>
          <label className="block text-xs font-semibold text-slate-600">
            Recommendations to insurer
            <textarea rows={3} value={recommendations} disabled={readOnly}
              onChange={(e) => setRecommendations(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
          </label>
          <label className="block text-xs font-semibold text-slate-600">
            Overall remarks / surveyor comment
            <textarea rows={3} value={overallRemarks} disabled={readOnly}
              onChange={(e) => setOverallRemarks(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
          </label>
          <label className="block text-xs font-semibold text-slate-600">
            Surveyor's declaration / certificate
            <textarea rows={4} value={declaration} disabled={readOnly}
              onChange={(e) => setDeclaration(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-slate-600">
              Place
              <input value={place} disabled={readOnly}
                onChange={(e) => setPlace(e.target.value)}
                className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Date
              <input type="date" value={reportDate} disabled={readOnly}
                onChange={(e) => setReportDate(e.target.value)}
                className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
            </label>
          </div>
          <div className="rounded border border-slate-200 bg-white p-3 text-xs text-slate-600">
            <div className="font-semibold text-slate-800">{companyName || localStorage.getItem('companyName') || 'Surveyor firm'}</div>
            <div>{signatureSla || localStorage.getItem('licenseNumber') || ''}</div>
            <div>{place || 'Place'} | {reportDate}</div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button type="button" onClick={save} disabled={saving || readOnly}
          className="rounded-md border-2 border-[#1565c0] bg-[#e3f2fd] px-6 py-2 text-sm font-semibold text-black hover:bg-[#bbdefb] disabled:opacity-60">
          {saving ? 'Saving…' : 'Save conclusion'}
        </button>
      </div>
    </div>
  );
}

export default FireConclusion;


