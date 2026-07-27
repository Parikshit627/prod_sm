import { API_BASE_URL } from '../../api-constants/baseUrls';
import type { ValuationFieldData } from '../Pages/InspectionValuationPage';

export interface InspectionEvaluationMeta {
  companyGenId: string;
  inspectionGenId: number;
  referenceNo: string;
}

const v = (f: Partial<ValuationFieldData>, key: string) => (f as any)[key] || '';

// The "+ Add Note" button in the UI stores extra note lines as a JSON array
// under the 'notes-extra' field. This parses that back into a plain string[]
// so they can be merged with the fixed note-a..e fields before saving.
const parseExtraNotes = (f: Partial<ValuationFieldData>): string[] => {
  try {
    const parsed = JSON.parse((f as any)['notes-extra'] || '[]');
    return Array.isArray(parsed) ? parsed.filter((n: string) => Boolean(n)) : [];
  } catch {
    return [];
  }
};

export function buildInspectionEvaluationPayload(
  f: Partial<ValuationFieldData>,
  meta: InspectionEvaluationMeta
) {
  return {
    metaData: {
      companyGenId: meta.companyGenId,
      inspectionGenId: meta.inspectionGenId,
      referenceNo: meta.referenceNo,
    },
    reportHeader: {
      referenceNo: v(f, 'ref-no'),
      reportDate: v(f, 'dated'),
      reportTitle: v(f, 'report-title'),
    },
    bankDetails: {
      toName: v(f, 'to-bank-name'),
      toAddress: v(f, 'to-branch'),
      subject: v(f, 'subject-line'),
      inspectedAt: v(f, 'inspected-at'),
      dateOfInspection: v(f, 'date-of-inspection'),
      asPerComment: v(f, 'intro-paragraph'),
    },
    vehicleDetails: {
      registrationNumber: v(f, 'vehicle-reg-no'),
      dateOfRegistration: v(f, 'dor'),
      ownerName: v(f, 'owner-name'),
      ownerAddress: v(f, 'owner-address'),
      makeVariant: v(f, 'make-variant'),
      hpa: v(f, 'hpa-finance'),
      verificationRemark: v(f, 'verification-note'),
      status: v(f, 'status-value'),
      fitnessValidUpto: v(f, 'fitness-valid-upto'),
      endorsement: v(f, 'endorsement'),
      verificationComment: v(f, 'verification-comment'),
    },
    generalDetails: {
      model: v(f, 'gd-model'),
      gdColor: v(f, 'gd-color'),
      gdVariant: v(f, 'gd-variant'),
      gdVehicleUse: v(f, 'gd-use-of-veh'),
      gdChassisNumber: v(f, 'gd-chassis-no'),
      gdSeatingCapacity: v(f, 'gd-seating'),
      gdMotorNumber: v(f, 'gd-motor-no'),
      gdUnladenWeight: v(f, 'gd-unladen-wt'),
      gdEngineCapacity: v(f, 'gd-power-cc'),
      gdLadenWeight: v(f, 'gd-laden-wt'),
      gdFuelType: v(f, 'gd-fuel'),
      gdOdometer: v(f, 'gd-odometer'),
      gdRemarks: v(f, 'gd-note'),
    },
    insuranceDetails: {
      insuranceCompany: v(f, 'ins-company'),
      idv: v(f, 'ins-idv'),
      policyNumber: v(f, 'ins-policy-no'),
      ncb: v(f, 'ins-ncb'),
      policyType: v(f, 'ins-type-of-policy'),
      claimMade: v(f, 'ins-claim-made'),
      policyStartDate: v(f, 'ins-start-date'),
      premium: v(f, 'ins-premium'),
      policyEndDate: v(f, 'ins-end-date'),
      addOnCover: v(f, 'ins-addon-covers'),
      insuranceRemarks: v(f, 'ins-note'),
    },
    accidentInspection: {
      bodyShell: v(f, 'acc-bodyshell'),
      cabinBody: v(f, 'acc-cabin-body'),
      mechanicalCondition: v(f, 'acc-mechanical'),
      electricalCondition: v(f, 'acc-elec-installation'),
      miscellaneous: v(f, 'acc-miscellaneous'),
      accidentRemarks: v(f, 'acc-note'),
    },
    notes: {
      note: [
        v(f, 'note-a'),
        v(f, 'note-b'),
        v(f, 'note-c'),
        v(f, 'note-d'),
        v(f, 'note-e'),
        ...parseExtraNotes(f),
      ]
        .filter(Boolean)
        .join('; '),
    },
    valuationDetails: {
      accidentComment: v(f, 'comment-accident'),
      idvComment: v(f, 'idv-value'),
      recommendation: v(f, 'recommendation'),
      valuationAmountFigure: v(f, 'valuation-amount-figure'),
      valuationAmountWords: v(f, 'valuation-amount-words'),
    },
    closingDetails: {
      surveyorName: v(f, 'regards-name'),
      firmName: v(f, 'firm-name'),
      firmType: v(f, 'firm-type'),
      enclosures: v(f, 'enclosures'),
    },
  };
}

export async function saveInspectionEvaluation(
  f: Partial<ValuationFieldData>,
  meta: InspectionEvaluationMeta
) {
  const payload = buildInspectionEvaluationPayload(f, meta);

  const response = await fetch(
    `${API_BASE_URL}/inspection/saveInspectionEvaluation`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }
  );

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(result?.message || `Save failed (${response.status})`);
  }

  return result;
}

// ---------------------------------------------------------------------------
// LOAD: fetch a previously saved evaluation, and transform it back into the
// flat ValuationFieldData shape the form/component expects (reverse of
// buildInspectionEvaluationPayload above).
// ---------------------------------------------------------------------------

export async function getInspectionEvaluation(inspectionGenId: number) {
  const response = await fetch(
    `${API_BASE_URL}/inspection/getInspectionEvaluation?inspectionGenId=${inspectionGenId}`
  );

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(result?.message || `Fetch failed (${response.status})`);
  }

  return result;
}

export function transformInspectionEvaluationToFieldData(
  data: any
): Partial<ValuationFieldData> {
  if (!data) return {};

  // notes were saved as a single "; "-joined string — split back into a-e + extras
  const noteParts = (data.notes?.note || '')
    .split(';')
    .map((s: string) => s.trim())
    .filter(Boolean);
  const [a = '', b = '', c = '', d = '', e = '', ...extra] = noteParts;

  return {
    'ref-no': data.reportHeader?.referenceNo || '',
    'dated': data.reportHeader?.reportDate || '',
    'report-title': data.reportHeader?.reportTitle || '',

    'to-bank-name': data.bankDetails?.toName || '',
    'to-branch': data.bankDetails?.toAddress || '',
    'subject-line': data.bankDetails?.subject || '',
    'inspected-at': data.bankDetails?.inspectedAt || '',
    'date-of-inspection': data.bankDetails?.dateOfInspection || '',
    'intro-paragraph': data.bankDetails?.asPerComment || '',

    'vehicle-reg-no': data.vehicleDetails?.registrationNumber || '',
    'dor': data.vehicleDetails?.dateOfRegistration || '',
    'owner-name': data.vehicleDetails?.ownerName || '',
    'owner-address': data.vehicleDetails?.ownerAddress || '',
    'make-variant': data.vehicleDetails?.makeVariant || '',
    'hpa-finance': data.vehicleDetails?.hpa || '',
    'verification-note': data.vehicleDetails?.verificationRemark || '',
    'status-value': data.vehicleDetails?.status || '',
    'fitness-valid-upto': data.vehicleDetails?.fitnessValidUpto || '',
    'endorsement': data.vehicleDetails?.endorsement || '',
    'verification-comment': data.vehicleDetails?.verificationComment || '',

    'general-details-owner': data.vehicleDetails?.ownerName || '',
    'gd-reg-no': data.vehicleDetails?.registrationNumber || '',
    'gd-model': data.generalDetails?.model || '',
    'gd-dor': data.vehicleDetails?.dateOfRegistration || '',
    'gd-color': data.generalDetails?.gdColor || '',
    'gd-variant': data.generalDetails?.gdVariant || '',
    'gd-use-of-veh': data.generalDetails?.gdVehicleUse || '',
    'gd-chassis-no': data.generalDetails?.gdChassisNumber || '',
    'gd-seating': data.generalDetails?.gdSeatingCapacity || '',
    'gd-motor-no': data.generalDetails?.gdMotorNumber || '',
    'gd-unladen-wt': data.generalDetails?.gdUnladenWeight || '',
    'gd-power-cc': data.generalDetails?.gdEngineCapacity || '',
    'gd-laden-wt': data.generalDetails?.gdLadenWeight || '',
    'gd-fuel': data.generalDetails?.gdFuelType || '',
    'gd-odometer': data.generalDetails?.gdOdometer || '',
    'gd-note': data.generalDetails?.gdRemarks || '',

    'ins-company': data.insuranceDetails?.insuranceCompany || '',
    'ins-idv': data.insuranceDetails?.idv || '',
    'ins-policy-no': data.insuranceDetails?.policyNumber || '',
    'ins-ncb': data.insuranceDetails?.ncb || '',
    'ins-type-of-policy': data.insuranceDetails?.policyType || '',
    'ins-claim-made': data.insuranceDetails?.claimMade || '',
    'ins-start-date': data.insuranceDetails?.policyStartDate || '',
    'ins-premium': data.insuranceDetails?.premium || '',
    'ins-end-date': data.insuranceDetails?.policyEndDate || '',
    'ins-addon-covers': data.insuranceDetails?.addOnCover || '',
    'ins-note': data.insuranceDetails?.insuranceRemarks || '',

    'acc-bodyshell': data.accidentInspection?.bodyShell || '',
    'acc-cabin-body': data.accidentInspection?.cabinBody || '',
    'acc-mechanical': data.accidentInspection?.mechanicalCondition || '',
    'acc-elec-installation': data.accidentInspection?.electricalCondition || '',
    'acc-miscellaneous': data.accidentInspection?.miscellaneous || '',
    'acc-note': data.accidentInspection?.accidentRemarks || '',

    'note-a': a, 'note-b': b, 'note-c': c, 'note-d': d, 'note-e': e,
    'notes-extra': JSON.stringify(extra),

    'comment-accident': data.valuationDetails?.accidentComment || '',
    'idv-value': data.valuationDetails?.idvComment || '',
    'recommendation': data.valuationDetails?.recommendation || '',
    'valuation-amount-figure': data.valuationDetails?.valuationAmountFigure || '',
    'valuation-amount-words': data.valuationDetails?.valuationAmountWords || '',

    'regards-name': data.closingDetails?.surveyorName || '',
    'firm-name': data.closingDetails?.firmName || '',
    'firm-type': data.closingDetails?.firmType || '',
    'enclosures': data.closingDetails?.enclosures || '',
  };
}