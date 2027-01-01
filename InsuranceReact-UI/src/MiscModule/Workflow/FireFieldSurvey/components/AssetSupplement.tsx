import React, { useEffect, useMemo, useState } from 'react';
import { useSurveyState } from '../context/SurveyContext';
import { useToast } from '../context/ToastContext';
import { fireSurveyService } from '../../../services/fire-survey-service';

interface AssetSupplementProps {
  intimationGenId?: number;
  referenceNo?: string;
  readOnly?: boolean;
}

interface FieldConfig {
  key: string;
  label: string;
  multiline?: boolean;
}

interface GroupConfig {
  title: string;
  fields: FieldConfig[];
}

const GROUPS: GroupConfig[] = [
  {
    title: 'Asset identification and invoices',
    fields: [
      { key: 'sumInsuredPolicy', label: 'Sum insured (policy)' },
      { key: 'affectedItemSumInsured', label: 'Affected item sum insured' },
      { key: 'assetNumberSchedule', label: 'Asset number / schedule reference' },
      { key: 'namePlateDetail', label: 'Name plate / machine details' },
      { key: 'purchaseInvoiceAvailable', label: 'Purchase invoice available (Yes/No)' },
      { key: 'billedBy', label: 'Billed by' },
      { key: 'billedTo', label: 'Billed to' },
      { key: 'billNumberDateValueTaxTotal', label: 'Bill no / date / value / tax / total', multiline: true },
    ],
  },
  {
    title: 'Installation, maintenance, warranty and operator',
    fields: [
      { key: 'installationDetail', label: 'Installation details', multiline: true },
      { key: 'maintenanceAgreementAmc', label: 'Maintenance agreement / AMC' },
      { key: 'mfgGuaranteeWarranty', label: 'Manufacturer guarantee / warranty' },
      { key: 'operatorCompetenceConfirmed', label: 'Operator competence confirmed' },
      { key: 'commissioningDateDrawings', label: 'Commissioning date / drawings', multiline: true },
      { key: 'descriptionOfMachineEquipment', label: 'Description of machine / equipment' },
      { key: 'manufacturerDetails', label: 'Manufacturer details' },
      { key: 'yearOfManufacturing', label: 'Year of manufacturing' },
      { key: 'machineSerialNo', label: 'Machine serial no.' },
      { key: 'dateOfLastMaintenance', label: 'Date of last maintenance' },
    ],
  },
  {
    title: 'Incident and authority',
    fields: [
      { key: 'dateOfLoss', label: 'Date of loss' },
      { key: 'exactPlaceOfLoss', label: 'Exact place of loss' },
      { key: 'perilOfIncidentNarrated', label: 'Peril of incident' },
      { key: 'nameOfPersonOperating', label: 'Name of person operating' },
      { key: 'contactDetailsOperator', label: 'Contact details of operator' },
      { key: 'briefParticularsAccidentLoss', label: 'Brief particulars of accident / loss', multiline: true },
      { key: 'nameOfWitness', label: 'Name of witness' },
      { key: 'contactDetailsWitness', label: 'Contact details of witness' },
      { key: 'informedToAnyAuthority', label: 'Informed to any authority (Yes/No)' },
      { key: 'typeOfAuthority', label: 'Type of authority' },
      { key: 'nameOfAuthority', label: 'Name of authority' },
      { key: 'reportNumberIssued', label: 'Report number issued' },
      { key: 'dateOfReport', label: 'Date of report' },
    ],
  },
  {
    title: 'Repair / replacement and salvage',
    fields: [
      { key: 'repairInvoiceNoDateAmountTaxTotal', label: 'Repair invoice no / date / amount / tax', multiline: true },
      { key: 'estimatedLossAmountRs', label: 'Estimated loss amount (Rs.)' },
      { key: 'serviceEngineerReportAvailable', label: 'Service engineer report available' },
      { key: 'costOfReplacementSameSpec', label: 'Cost of replacement (same specification)' },
      { key: 'identityNameRepairerWorkshop', label: 'Repairer / workshop' },
      { key: 'repairCarriedOutInHouse', label: 'Repair carried out in-house' },
      { key: 'repairCostBreakdown', label: 'Repair cost breakdown', multiline: true },
      { key: 'replacementCostNewSameSpec', label: 'Replacement cost new (same specification)' },
      { key: 'depreciationApplied', label: 'Depreciation applied' },
      { key: 'salvageItemsIdentified', label: 'Salvage items identified', multiline: true },
      { key: 'salvageValueDeduction', label: 'Salvage value deduction' },
      { key: 'debrisClearanceDetails', label: 'Debris clearance details', multiline: true },
    ],
  },
  {
    title: 'Prior repairs, losses and other interest',
    fields: [
      { key: 'priorRepairHistory', label: 'Prior repair history', multiline: true },
      { key: 'priorRepairDate', label: 'Prior repair date' },
      { key: 'priorRepairNature', label: 'Prior repair nature', multiline: true },
      { key: 'previousLossDate', label: 'Previous loss date' },
      { key: 'previousLossDescription', label: 'Previous loss description', multiline: true },
      { key: 'previousLossInsurerName', label: 'Previous loss insurer' },
      { key: 'insuredSoleOwner', label: 'Insured is sole owner (Yes/No)' },
      { key: 'nameOfEntityOtherInterest', label: 'Entity with other interest' },
      { key: 'natureOfInterestHeld', label: 'Nature of interest held' },
    ],
  },
  {
    title: 'Technical / OEM / laboratory evidence',
    fields: [
      { key: 'oemTechnicalReportOnCause', label: 'OEM technical report on cause', multiline: true },
      { key: 'sparePartsAvailability', label: 'Spare parts availability' },
      { key: 'calibrationTestCertificates', label: 'Calibration / test certificates' },
      { key: 'vibrationAlignmentReadings', label: 'Vibration / alignment readings', multiline: true },
      { key: 'pressureTemperatureReadings', label: 'Pressure / temperature readings', multiline: true },
      { key: 'electricalMeasurements', label: 'Electrical measurements', multiline: true },
      { key: 'fluidOilAnalysisResults', label: 'Fluid / oil analysis', multiline: true },
      { key: 'nonDestructiveTestResults', label: 'Non-destructive test results', multiline: true },
    ],
  },
  {
    title: 'Fraud, subrogation and documents',
    fields: [
      { key: 'thirdPartyDetailsContact', label: 'Third-party details / contact' },
      { key: 'thirdPartyWitnessStatement', label: 'Third-party witness statement', multiline: true },
      { key: 'policeRegulatoryRef', label: 'Police / regulatory reference' },
      { key: 'subrogationIntentRecoveryAmount', label: 'Subrogation intent / recovery amount' },
      { key: 'indexedChecklistOfDocuments', label: 'Indexed checklist of documents', multiline: true },
      { key: 'inconsistenciesStatementsVsEvidence', label: 'Inconsistencies (statements vs evidence)', multiline: true },
      { key: 'lateNotificationDelay', label: 'Late notification / delay' },
      { key: 'overValuationOfQuotes', label: 'Over-valuation of quotes' },
      { key: 'concealedPriorDamageRepair', label: 'Concealed prior damage / repair' },
      { key: 'relatedPartyInvolvement', label: 'Related-party involvement' },
      { key: 'missingMaintenanceRecords', label: 'Missing maintenance records' },
    ],
  },
];

export default function AssetSupplement({ intimationGenId, referenceNo, readOnly }: AssetSupplementProps) {
  const state = useSurveyState();
  const { toast } = useToast();
  const answers = state.answers;
  const [open, setOpen] = useState(false);
  const [applicable, setApplicable] = useState(false);
  const [payload, setPayload] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const machineryAffected = useMemo(() => {
    const flag = answers.F50;
    const lossText = String(answers.F55 || '') + ' ' + String(answers.F59 || '');
    return String(flag || '').toLowerCase() === 'yes' || state.dynRows.F59?.length > 0
      || /machine|machinery|plant|equipment/i.test(lossText);
  }, [answers.F50, answers.F55, answers.F59, state.dynRows.F59]);

  useEffect(() => {
    if (!intimationGenId) return;
    fireSurveyService.getFieldSurvey(intimationGenId)
      .then((response) => {
        if (response.httpStatus === 'OK' && response.data) {
          setPayload(response.data.payload || {});
          setApplicable(!!response.data.applicable);
        }
      })
      .catch(() => undefined)
      .finally(() => setLoaded(true));
  }, [intimationGenId]);

  useEffect(() => {
    if (!loaded) return;
    const prefill: Record<string, any> = {};
    if (!payload.sumInsuredPolicy && answers.F01) prefill.sumInsuredPolicy = answers.F01;
    if (!payload.descriptionOfMachineEquipment && answers.F59) prefill.descriptionOfMachineEquipment = answers.F59;
    if (!payload.estimatedLossAmountRs && answers.F60) prefill.estimatedLossAmountRs = answers.F60;
    if (Object.keys(prefill).length) {
      setPayload((current) => ({ ...prefill, ...current }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  if (!machineryAffected && !applicable) {
    return null;
  }

  const update = (key: string, value: string) => {
    setPayload((current) => ({ ...current, [key]: value }));
  };

  const save = async () => {
    if (!intimationGenId) {
      toast('Missing intimation id — cannot save the supplement.', 'error');
      return;
    }
    setSaving(true);
    try {
      const response = await fireSurveyService.saveFieldSurvey({
        intimationGenId,
        referenceNo,
        companyGenId: localStorage.getItem('companyGenId') || undefined,
        applicable: true,
        payload,
        createdBy: localStorage.getItem('userName') || undefined,
        updatedBy: localStorage.getItem('userName') || undefined,
      });
      if (response.httpStatus === 'OK') {
        setApplicable(true);
        toast('Detailed asset / P&M supplement saved.', 'success');
      } else {
        toast(response.message || 'Unable to save the supplement.', 'error');
      }
    } catch (error: any) {
      toast(error?.message || 'Unable to save the supplement.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="accordion-item" style={{ margin: '12px 16px' }}>
      <button
        type="button"
        className="accordion-header"
        onClick={() => setOpen((value) => !value)}
        style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
      >
        <span>Detailed Asset / Plant &amp; Machinery Supplement</span>
        <span className="small muted">{open ? 'Collapse' : 'Expand'}</span>
      </button>
      {open && (
        <div className="accordion-body" style={{ maxHeight: 'none' }}>
          <p className="small muted" style={{ marginBottom: 10 }}>
            Complete this supplement when plant &amp; machinery, equipment or other assets are affected.
            It is stored separately and included as a conditional section in the final report.
          </p>
          {GROUPS.map((group) => (
            <div key={group.title} style={{ marginBottom: 14 }}>
              <h4 style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>{group.title}</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
                {group.fields.map((field) => (
                  <label key={field.key} style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: 11 }}>
                    <span className="muted">{field.label}</span>
                    {field.multiline ? (
                      <textarea
                        rows={2}
                        value={payload[field.key] ?? ''}
                        disabled={readOnly || saving}
                        onChange={(event) => update(field.key, event.target.value)}
                      />
                    ) : (
                      <input
                        type="text"
                        value={payload[field.key] ?? ''}
                        disabled={readOnly || saving}
                        onChange={(event) => update(field.key, event.target.value)}
                      />
                    )}
                  </label>
                ))}
              </div>
            </div>
          ))}
          {!readOnly && (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn-primary btn-submit" onClick={save} disabled={saving}>
                {saving ? 'Saving…' : 'Save supplement'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

