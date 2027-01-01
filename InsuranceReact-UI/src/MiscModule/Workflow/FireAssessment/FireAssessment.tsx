import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import { fireAssessmentService } from '../../services/fire-assessment-service';
import { fireSurveyService } from '../../services/fire-survey-service';
import type { FireAssessmentModel } from '../../types/fireTypes';
import { amountInIndianWords, formatIndianCurrency } from '../../helperFunction/fireNumberToWords';
import { incrementStatusRefreshTrigger } from '../../../store/slices/miscIntimationSlice';

interface FireAssessmentProps {
  intimationGenId?: number;
  referenceNo?: string;
  readOnly?: boolean;
}

interface LossRow {
  id: string;
  description: string;
  gross: number;
  depreciation: number;
  salvage: number;
  remarks: string;
}

type HeadKey = 'building' | 'plant' | 'stock' | 'contents';

const HEADS: Array<{ key: HeadKey; label: string }> = [
  { key: 'building', label: 'Building' },
  { key: 'plant', label: 'Plant & Machinery' },
  { key: 'stock', label: 'Stock' },
  { key: 'contents', label: 'Contents & Others' },
];

const emptyRow = (): LossRow => ({
  id: Math.random().toString(36).slice(2),
  description: '',
  gross: 0,
  depreciation: 0,
  salvage: 0,
  remarks: '',
});

const initialRows = (): Record<HeadKey, LossRow[]> => ({
  building: [{ ...emptyRow(), description: 'Building' }],
  plant: [{ ...emptyRow(), description: 'Plant & Machinery' }],
  stock: [{ ...emptyRow(), description: 'Stock' }],
  contents: [{ ...emptyRow(), description: 'Contents & Others' }],
});

const numberValue = (value: string) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export function FireAssessment({ intimationGenId, referenceNo, readOnly }: FireAssessmentProps) {
  const dispatch = useDispatch();
  const [tab, setTab] = useState<'loss' | 'additions' | 'deductions' | 'basis'>('loss');
  const [rows, setRows] = useState<Record<HeadKey, LossRow[]>>(initialRows);
  const [professionalFees, setProfessionalFees] = useState(0);
  const [debrisRemoval, setDebrisRemoval] = useState(0);
  const [temporaryRepairs, setTemporaryRepairs] = useState(0);
  const [otherAdditions, setOtherAdditions] = useState(0);
  const [policyExcess, setPolicyExcess] = useState(0);
  const [averageClauseDeduction, setAverageClauseDeduction] = useState(0);
  const [otherDeductions, setOtherDeductions] = useState(0);
  const [sumInsured, setSumInsured] = useState(0);
  const [assessedValue, setAssessedValue] = useState(0);
  const [claimedAmount, setClaimedAmount] = useState(0);
  const [averageOverride, setAverageOverride] = useState(false);
  const [overrideReason, setOverrideReason] = useState('');
  const [basisOfAssessment, setBasisOfAssessment] = useState('');
  const [assessmentNotes, setAssessmentNotes] = useState('');
  const [policyForm, setPolicyForm] = useState('SFSP');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!intimationGenId) return;
    setLoading(true);
    fireAssessmentService
      .getAssessment(intimationGenId)
      .then((response) => {
        if (response.httpStatus !== 'OK' || !response.data) return;
        const data = response.data;
        setProfessionalFees(data.professionalFees || 0);
        setDebrisRemoval(data.debrisRemoval || 0);
        setTemporaryRepairs(data.temporaryRepairs || 0);
        setOtherAdditions(data.otherAdditions || 0);
        setPolicyExcess(data.policyExcess || 0);
        setAverageClauseDeduction(data.averageClauseDeduction || 0);
        setOtherDeductions(data.otherDeductions || 0);
        setSumInsured((current) => data.sumInsured || current);
        setAssessedValue(data.assessedValue || 0);
        setClaimedAmount((current) => data.claimedAmount || current);
        setAverageOverride(!!data.averageClauseOverride);
        setOverrideReason(data.overrideReason || '');
        setBasisOfAssessment(data.basisOfAssessment || '');
        setAssessmentNotes(data.assessmentNotes || '');
        const lossSheet = (data.sheets || []).find((sheet) => sheet.tabName === 'loss-summary');
        if (lossSheet?.tabData?.rows) {
          setRows(lossSheet.tabData.rows);
        } else {
          setRows({
            building: [{
              ...emptyRow(),
              description: 'Building',
              gross: data.grossLossBuilding || 0,
              depreciation: data.depreciationBuilding || 0,
              salvage: data.salvageBuilding || 0,
            }],
            plant: [{
              ...emptyRow(),
              description: 'Plant & Machinery',
              gross: data.grossLossPlant || 0,
              depreciation: data.depreciationPlant || 0,
              salvage: data.salvagePlant || 0,
            }],
            stock: [{
              ...emptyRow(),
              description: 'Stock',
              gross: data.grossLossStock || 0,
              salvage: data.salvageStock || 0,
            }],
            contents: [{
              ...emptyRow(),
              description: 'Contents & Others',
              gross: data.grossLossContents || 0,
              depreciation: data.depreciationContents || 0,
              salvage: data.salvageContents || 0,
            }],
          });
        }
      })
      .catch(() => toast.error('Unable to load the saved assessment.'))
      .finally(() => setLoading(false));
  }, [intimationGenId]);

  useEffect(() => {
    const handler = (event: Event) => {
      const custom = event as CustomEvent<{ policyForm?: string }>;
      if (custom.detail?.policyForm) {
        setPolicyForm(custom.detail.policyForm);
      }
    };
    window.addEventListener('fire-policy-form', handler as EventListener);
    return () => window.removeEventListener('fire-policy-form', handler as EventListener);
  }, []);

  useEffect(() => {
    if (!intimationGenId) return;
    fireSurveyService
      .getCaseByIntimation(intimationGenId)
      .then((response) => {
        if (response.httpStatus !== 'OK' || !response.data) return;
        const fireCase = response.data;
        setPolicyForm(fireCase.policyForm || 'SFSP');
        const si = Number(fireCase.sumInsured || 0);
        setSumInsured((current) => (current > 0 ? current : si));
        setClaimedAmount((current) => (current > 0 ? current : si));
      })
      .catch(() => undefined);
  }, [intimationGenId]);

  const totals = useMemo(() => {
    const headTotals: Record<HeadKey, { gross: number; depreciation: number; salvage: number; net: number }> = {
      building: { gross: 0, depreciation: 0, salvage: 0, net: 0 },
      plant: { gross: 0, depreciation: 0, salvage: 0, net: 0 },
      stock: { gross: 0, depreciation: 0, salvage: 0, net: 0 },
      contents: { gross: 0, depreciation: 0, salvage: 0, net: 0 },
    };
    HEADS.forEach(({ key }) => {
      const acc = rows[key].reduce(
        (sum, row) => ({
          gross: sum.gross + row.gross,
          depreciation: sum.depreciation + row.depreciation,
          salvage: sum.salvage + row.salvage,
          net: sum.net + row.gross - row.depreciation - row.salvage,
        }),
        { gross: 0, depreciation: 0, salvage: 0, net: 0 },
      );
      headTotals[key] = acc;
    });
    const gross = Object.values(headTotals).reduce((sum, head) => sum + head.gross, 0);
    const depreciation = Object.values(headTotals).reduce((sum, head) => sum + head.depreciation, 0);
    const salvage = Object.values(headTotals).reduce((sum, head) => sum + head.salvage, 0);
    const netLoss = gross - depreciation - salvage;
    const additions = professionalFees + debrisRemoval + temporaryRepairs + otherAdditions;
    const subtotal = netLoss + additions;
    const computedAverage = averageClauseDeduction > 0
      ? averageClauseDeduction
      : (sumInsured > 0 && assessedValue > 0
        ? subtotal * Math.max(0, 1 - sumInsured / assessedValue)
        : 0);
    const average = averageOverride ? averageClauseDeduction : computedAverage;
    const netAssessment = Math.max(0, subtotal - average - policyExcess - otherDeductions);
    return { headTotals, gross, depreciation, salvage, netLoss, additions, subtotal, average, netAssessment };
  }, [
    rows,
    professionalFees,
    debrisRemoval,
    temporaryRepairs,
    otherAdditions,
    policyExcess,
    otherDeductions,
    sumInsured,
    assessedValue,
    averageClauseDeduction,
    averageOverride,
  ]);

  const updateRow = (head: HeadKey, id: string, patch: Partial<LossRow>) => {
    setRows((current) => ({
      ...current,
      [head]: current[head].map((row) => (row.id === id ? { ...row, ...patch } : row)),
    }));
  };

  const addRow = (head: HeadKey) => {
    setRows((current) => ({ ...current, [head]: [...current[head], emptyRow()] }));
  };

  const removeRow = (head: HeadKey, id: string) => {
    setRows((current) => ({
      ...current,
      [head]: current[head].length > 1 ? current[head].filter((row) => row.id !== id) : current[head],
    }));
  };

  const save = async () => {
    if (!intimationGenId) {
      toast.error('Missing intimation id. Cannot save the assessment.');
      return;
    }
    if (totals.netAssessment < 0) {
      toast.error('Net assessment cannot be negative.');
      return;
    }
    if (averageOverride && !overrideReason.trim()) {
      toast.error('A reason is required when the average-clause amount is overridden.');
      return;
    }
    setSaving(true);
    const payload: FireAssessmentModel = {
      intimationGenId,
      referenceNo,
      companyGenId: localStorage.getItem('companyGenId') || undefined,
      formVersion: 'fire-v1',
      grossLossBuilding: totals.headTotals.building.gross,
      grossLossPlant: totals.headTotals.plant.gross,
      grossLossStock: totals.headTotals.stock.gross,
      grossLossContents: totals.headTotals.contents.gross,
      depreciationBuilding: totals.headTotals.building.depreciation,
      depreciationPlant: totals.headTotals.plant.depreciation,
      depreciationContents: totals.headTotals.contents.depreciation,
      salvageBuilding: totals.headTotals.building.salvage,
      salvagePlant: totals.headTotals.plant.salvage,
      salvageStock: totals.headTotals.stock.salvage,
      salvageContents: totals.headTotals.contents.salvage,
      totalGrossLoss: totals.gross,
      totalDepreciation: totals.depreciation,
      totalSalvage: totals.salvage,
      netLossBeforeDeductions: totals.netLoss,
      professionalFees,
      debrisRemoval,
      temporaryRepairs,
      otherAdditions,
      policyExcess,
      averageClauseDeduction: totals.average,
      otherDeductions,
      netAssessment: totals.netAssessment,
      amountInWords: amountInIndianWords(totals.netAssessment),
      claimedAmount,
      assessedValue,
      sumInsured,
      averageClauseOverride: averageOverride,
      overrideReason,
      assessmentNotes,
      basisOfAssessment,
      createdBy: localStorage.getItem('userName') || undefined,
      updatedBy: localStorage.getItem('userName') || undefined,
      sheets: [
        {
          tabName: 'loss-summary',
          tabData: { rows },
        },
      ],
    };
    try {
      const response = await fireAssessmentService.saveAssessment(payload);
      if (response.httpStatus === 'OK') {
        toast.success('Fire assessment saved successfully.');
        dispatch(incrementStatusRefreshTrigger());
      } else {
        toast.error(response.message || 'Unable to save the assessment.');
      }
    } catch (error: any) {
      toast.error(error?.message || 'Unable to save the assessment.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-sm text-slate-500">Loading assessment…</div>;
  }

  return (
    <div className="p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap gap-2">
        {[
          ['loss', 'Loss Summary'],
          ['additions', 'Additions'],
          ['deductions', 'Deductions'],
          ['basis', 'Basis & Remarks'],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key as any)}
            className={`rounded-md border px-3 py-1.5 text-sm font-semibold ${tab === key
              ? 'border-blue-600 bg-blue-50 text-blue-800'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'loss' && (
        <div className="space-y-4">
          {HEADS.map(({ key, label }) => (
            <div key={key} className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800">{label}</h3>
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => addRow(key)}
                    className="inline-flex items-center gap-1 rounded border border-blue-300 px-2 py-1 text-xs font-semibold text-blue-700"
                  >
                    <Plus className="h-3 w-3" /> Add row
                  </button>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-left">
                      <th className="border border-slate-300 p-1.5">Description</th>
                      <th className="border border-slate-300 p-1.5 text-right">Gross</th>
                      <th className="border border-slate-300 p-1.5 text-right">Depreciation</th>
                      <th className="border border-slate-300 p-1.5 text-right">Salvage</th>
                      <th className="border border-slate-300 p-1.5 text-right">Net</th>
                      <th className="border border-slate-300 p-1.5">Remarks</th>
                      <th className="border border-slate-300 p-1.5" />
                    </tr>
                  </thead>
                  <tbody>
                    {rows[key].map((row) => (
                      <tr key={row.id}>
                        <td className="border border-slate-300 p-1">
                          <input value={row.description} disabled={readOnly}
                            onChange={(e) => updateRow(key, row.id, { description: e.target.value })}
                            className="w-full border-0 bg-transparent p-1 text-xs" />
                        </td>
                        {(['gross', 'depreciation', 'salvage'] as const).map((field) => (
                          <td key={field} className="border border-slate-300 p-1">
                            <input type="number" min={0} value={row[field]} disabled={readOnly}
                              onChange={(e) => updateRow(key, row.id, { [field]: numberValue(e.target.value) } as any)}
                              className="w-24 border-0 bg-transparent p-1 text-right text-xs" />
                          </td>
                        ))}
                        <td className="border border-slate-300 p-1 text-right font-semibold">
                          {formatIndianCurrency(row.gross - row.depreciation - row.salvage)}
                        </td>
                        <td className="border border-slate-300 p-1">
                          <input value={row.remarks} disabled={readOnly}
                            onChange={(e) => updateRow(key, row.id, { remarks: e.target.value })}
                            className="w-full border-0 bg-transparent p-1 text-xs" />
                        </td>
                        <td className="border border-slate-300 p-1 text-center">
                          {!readOnly && rows[key].length > 1 && (
                            <button type="button" onClick={() => removeRow(key, row.id)}
                              className="text-red-600" title="Remove row">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-semibold">
                      <td className="border border-slate-300 p-1.5">Total {label}</td>
                      <td className="border border-slate-300 p-1.5 text-right">{formatIndianCurrency(totals.headTotals[key].gross)}</td>
                      <td className="border border-slate-300 p-1.5 text-right">{formatIndianCurrency(totals.headTotals[key].depreciation)}</td>
                      <td className="border border-slate-300 p-1.5 text-right">{formatIndianCurrency(totals.headTotals[key].salvage)}</td>
                      <td className="border border-slate-300 p-1.5 text-right">{formatIndianCurrency(totals.headTotals[key].net)}</td>
                      <td className="border border-slate-300 p-1.5" colSpan={2} />
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-slate-600">
              Sum insured
              <input type="number" value={sumInsured} disabled={readOnly}
                onChange={(e) => setSumInsured(numberValue(e.target.value))}
                className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Assessed value at risk
              <input type="number" value={assessedValue} disabled={readOnly}
                onChange={(e) => setAssessedValue(numberValue(e.target.value))}
                className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Claimed amount
              <input type="number" value={claimedAmount} disabled={readOnly}
                onChange={(e) => setClaimedAmount(numberValue(e.target.value))}
                className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
            </label>
          </div>
        </div>
      )}

      {tab === 'additions' && (
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ['Professional fees', professionalFees, setProfessionalFees],
            ['Debris removal', debrisRemoval, setDebrisRemoval],
            ['Temporary repairs', temporaryRepairs, setTemporaryRepairs],
            ['Other admissible additions', otherAdditions, setOtherAdditions],
          ].map(([label, value, setter]) => (
            <label key={String(label)} className="text-xs font-semibold text-slate-600">
              {label as string}
              <input type="number" value={value as number} disabled={readOnly}
                onChange={(e) => (setter as (v: number) => void)(numberValue(e.target.value))}
                className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
            </label>
          ))}
          <div className="rounded bg-amber-50 p-3 text-sm font-semibold text-amber-900">
            Total additions: {formatIndianCurrency(totals.additions)}
          </div>
        </div>
      )}

      {tab === 'deductions' && (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-slate-600">
              Policy excess / deductible
              <input type="number" value={policyExcess} disabled={readOnly}
                onChange={(e) => setPolicyExcess(numberValue(e.target.value))}
                className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Other deductions
              <input type="number" value={otherDeductions} disabled={readOnly}
                onChange={(e) => setOtherDeductions(numberValue(e.target.value))}
                className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
            </label>
          </div>
          <div className="rounded border border-slate-200 bg-white p-3 text-sm">
            <div className="flex items-center gap-2">
              <input id="avg-override" type="checkbox" checked={averageOverride} disabled={readOnly}
                onChange={(e) => setAverageOverride(e.target.checked)} />
              <label htmlFor="avg-override" className="font-semibold text-slate-700">
                Manually override the average-clause deduction
              </label>
            </div>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-slate-600">
                Average clause deduction
                <input type="number" value={averageOverride ? averageClauseDeduction : Math.round(totals.average * 100) / 100}
                  disabled={readOnly || !averageOverride}
                  onChange={(e) => setAverageClauseDeduction(numberValue(e.target.value))}
                  className="mt-1 w-full rounded border border-slate-300 p-2 text-sm disabled:bg-slate-100" />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Override reason
                <input type="text" value={overrideReason} disabled={readOnly || !averageOverride}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  className="mt-1 w-full rounded border border-slate-300 p-2 text-sm disabled:bg-slate-100" />
              </label>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Auto formula: loss × max(0, 1 − SI / assessed value).
            </p>
          </div>
          <div className="rounded bg-rose-50 p-3 text-sm font-semibold text-rose-900">
            Total deductions: {formatIndianCurrency(totals.average + policyExcess + otherDeductions)}
          </div>
        </div>
      )}

      {tab === 'basis' && (
        <div className="space-y-3">
          <label className="block text-xs font-semibold text-slate-600">
            Basis of assessment
            <textarea rows={4} value={basisOfAssessment} disabled={readOnly}
              onChange={(e) => setBasisOfAssessment(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
          </label>
          <label className="block text-xs font-semibold text-slate-600">
            Assessment notes / assumptions
            <textarea rows={4} value={assessmentNotes} disabled={readOnly}
              onChange={(e) => setAssessmentNotes(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 p-2 text-sm" />
          </label>
        </div>
      )}

      <div className="mt-5 rounded-lg border border-amber-300 bg-amber-50 p-4">
        <div className="text-xs font-bold uppercase tracking-wide text-amber-800">Net assessed loss</div>
        <div className="mt-1 text-2xl font-bold text-amber-900">{formatIndianCurrency(totals.netAssessment)}</div>
        <div className="text-sm text-amber-800">{amountInIndianWords(totals.netAssessment)}</div>
        <div className="mt-2 text-xs text-amber-800">
          Gross {formatIndianCurrency(totals.gross)} − depreciation {formatIndianCurrency(totals.depreciation)} −
          salvage {formatIndianCurrency(totals.salvage)} + additions {formatIndianCurrency(totals.additions)} −
          deductions {formatIndianCurrency(totals.average + policyExcess + otherDeductions)}
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button type="button" onClick={save} disabled={saving || readOnly}
          className="rounded-md border-2 border-[#1565c0] bg-[#e3f2fd] px-6 py-2 text-sm font-semibold text-black hover:bg-[#bbdefb] disabled:opacity-60">
          {saving ? 'Saving…' : 'Save assessment'}
        </button>
      </div>
    </div>
  );
}

export default FireAssessment;


