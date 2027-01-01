import { fireSurveyService } from '../services/fire-survey-service';

export interface FireFieldSurveyPrefill {
  claim: Record<string, string>;
  policy: Record<string, string>;
  loss: {
    initialInformation?: string;
    assetDescription?: string;
  };
}

const clean = (value: any): string => {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) {
    return value
      .map((item) => clean(item))
      .filter(Boolean)
      .join(', ');
  }
  if (typeof value === 'object') {
    if (typeof value.text === 'string') return value.text.trim();
    if (typeof value.value === 'string') return value.value.trim();
    return '';
  }
  return String(value).trim();
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const toHtml = (value: string) =>
  `<p>${escapeHtml(value).replace(/\r?\n/g, '<br/>')}</p>`;

const labeled = (pairs: Array<[string, string]>) =>
  pairs
    .filter(([, value]) => Boolean(value))
    .map(([label, value]) => `${label}: ${value}`)
    .join('\n');

const labeledHtml = (pairs: Array<[string, string]>) =>
  pairs
    .filter(([, value]) => Boolean(value))
    .map(([label, value]) => `<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</p>`)
    .join('');

const splitDateTime = (raw: string): { date: string; time: string } => {
  const value = raw.trim();
  if (!value) return { date: '', time: '' };
  const iso = value.match(
    /^(\d{4}-\d{2}-\d{2})(?:[T,\s]+(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[APap][Mm])?))?/,
  );
  if (iso) {
    return { date: iso[1], time: iso[2] || '' };
  }
  const dmy = value.match(
    /^(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4})(?:[,\s]+(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[APap][Mm])?))?/,
  );
  if (dmy) {
    return { date: dmy[1], time: dmy[2] || '' };
  }
  return { date: value, time: '' };
};

const friendlyPolicyForm = (value: string): string => {
  if (!value) return '';
  const lower = value.toLowerCase();
  if (lower.includes('sfsp')) return 'Standard Fire & Special Perils (SFSP)';
  if (lower.includes('laghu')) return 'Bharat Laghu Udyam Suraksha';
  if (lower.includes('sookshma')) return 'Bharat Sookshma Udyam Suraksha';
  return value;
};

const extractPlace = (raw: string): string => {
  if (!raw) return '';
  return raw
    .replace(
      /(?:lat(?:itude)?|lng|lon(?:gitude)?)\s*[:=]?\s*-?\d+(?:\.\d+)?/gi,
      '',
    )
    .replace(/-?\d{1,2}\.\d{3,}\s*,\s*-?\d{1,3}\.\d{3,}/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[,;\s-]+|[,;\s-]+$/g, '')
    .trim();
};

export function mapFireAnswersToPrefill(
  answers: Record<string, any> | undefined | null,
): FireFieldSurveyPrefill {
  const a = answers || {};
  const get = (id: string) => clean(a[id]);
  const perils = [get('PS01'), get('PS02')]
    .filter((value) => value && !/^none$/i.test(value));
  if (get('PS08').toLowerCase() === 'yes') perils.push('Terrorism');
  if (get('FA04').toLowerCase() === 'yes') perils.push('Reinstatement Value Clause (RVC)');
  if (get('FA42').toLowerCase() === 'yes') perils.push('Business Interruption / FLOP');
  const addOns = get('PS03');
  if (addOns) perils.push(`Add-ons: ${addOns}`);

  const claim: Record<string, string> = {};
  const dateTime = splitDateTime(get('F11'));
  if (dateTime.date) claim['loss-revealed-date'] = dateTime.date;
  if (dateTime.time) claim['actual-time-loss'] = dateTime.time;
  const place = extractPlace(get('F12')) || extractPlace(get('FA08'));
  if (place) claim['place-loss'] = place;
  const person = [get('F17'), get('F18')].filter(Boolean).join(' - ');
  if (person) claim['person-loss'] = person;
  if (get('F16')) claim['nature-loss'] = get('F16');
  if (get('PS06')) claim['endorsement'] = get('PS06');
  if (get('F10')) claim['finance'] = get('F10');
  const additional = labeled([
    ['Probable cause', get('F88')],
    ['Evidence supporting cause', get('F89')],
    ['Policy compliance observation', get('F90')],
    ['Prior loss history', get('F91')],
    ['Overall summary of damage', get('F92')],
  ]);
  if (additional) claim['additional-box-1'] = additional;
  const notes = labeled([
    ['Further documents / information required', get('F93')],
    ["Surveyor's remarks", get('F94')],
  ]);
  if (notes) claim['notes-box-1'] = notes;
  const policy: Record<string, string> = {};
  if (get('PS05').toLowerCase() === 'yes') policy['active-status'] = 'yes';
  if (get('PS05').toLowerCase() === 'no') policy['active-status'] = 'no';
  if (perils.length) policy['policy-coverage'] = perils.join(', ');
  const policyForm = friendlyPolicyForm(get('PS09'));
  if (policyForm) policy['type-of-policy'] = policyForm;
  const asset = labeled([
    ['Ownership', get('F01')],
    ['Actual occupancy', get('F07')],
    ['Declared vs actual occupancy', get('F08')],
    ['Construction type', get('F02')],
    ['Roof material', get('F03')],
    ['Number of floors', get('F04')],
    ['Built-up area (sq.ft.)', get('F05')],
    ['Age of building (years)', get('F06')],
    ['Operational status at loss', get('F09')],
  ]);
  if (asset) policy['asset-in-proposal'] = asset;
  const extraDescription = labeled([
    ['Hypothecation / loss payee', get('F10')],
    ['Stock valuation method', get('F68')],
    ['Valuation method confirmed', get('FA33')],
    ['Nature of products / business activity', get('FA43')],
    ['Overall summary of damage', get('F92')],
  ]);
  if (extraDescription) policy['additional-description'] = extraDescription;
  const underInsurance = labeled([
    ['Underinsurance / average clause applicable', get('FA03')],
  ]);
  if (underInsurance) policy['under-insurance'] = underInsurance;
  const excess = labeled([
    ['Mandatory deductible amount', get('FA07')],
  ]);
  if (excess) policy['excess-clause'] = excess;
  const siteAddress = extractPlace(get('FA08')) || extractPlace(get('F12'));
  if (siteAddress) policy['property-address'] = siteAddress;

  const lossInitial = labeledHtml([
    ['Narrative — event start & spread', get('F16')],
    ['Fire discovery condition', get('F13')],
    ['Duration of fire', get('F14')],
    ['Time fire brought under control', get('F15')],
    ['Fire brigade informed', get('F25')],
    ['Brigade emergency call time', get('F26')],
    ['Brigade arrival time', get('F27')],
    ['Brigade station / unit', get('F28')],
    ['Fire tenders deployed', get('F29')],
    ['Fire fighting duration', get('F30')],
    ['Brigade report available', get('F31')],
    ['Sprinkler system installed', get('F33')],
    ['Smoke detectors / fire alarm system', get('F39')],
    ['Fire safety officer designated', get('F40')],
    ['Statutory fire NOC valid at loss date', get('F95')],
    ['Probable cause of fire', get('F88')],
  ]);

  const bm = labeledHtml([
    ['Building damaged', get('F41')],
    ['Extent of building damage', get('F42')],
    ['Components affected', get('F43')],
    ['Roof damage (%)', get('F44')],
    ['Wall damage (%)', get('F45')],
    ['Structural stability assessment', get('F46')],
    ['Electrical wiring condition', get('F47')],
    ['Estimated building repair cost', get('F48')],
    ["Building reinstatement estimate", get('F49')],
    ['Building loss — surveyor estimate', get('F74')],
  ]);
  const plant = labeledHtml([
    ['Machinery / equipment affected', get('F50')],
    ['Machines affected', get('F51')],
    ['Machine 1 description', get('F52')],
    ['Machine 1 make / model / serial', get('F53')],
    ['Machine 1 year of manufacture', get('F54')],
    ['Machine 1 damage type', get('F55')],
    ['Machine 1 repairable', get('F56')],
    ['Machine 1 repair estimate', get('F57')],
    ['Machine 1 book / invoice value', get('F58')],
    ['Maintenance / AMC records available', get('F60')],
    ['Plant & machinery loss — surveyor estimate', get('F75')],
  ]);
  const stock = labeledHtml([
    ['Stock affected', get('F61')],
    ['Types of stock damaged', get('F62')],
    ['Stock register available at site', get('F63')],
    ['Estimated stock value at loss', get('F64')],
    ['Fully destroyed stock value', get('F65')],
    ['Salvageable / partly damaged stock value', get('F66')],
    ['Third-party / consignment stock present', get('F67')],
    ['Stock valuation method', get('F68')],
    ['Stock loss — surveyor estimate', get('F76')],
  ]);
  const contents = labeledHtml([
    ['Office contents / furniture damaged', get('F69')],
    ['Content items damaged', get('F70')],
    ['Estimated contents loss value', get('F71')],
    ['Electronic / EDP equipment damaged', get('F72')],
    ['Estimated EDP loss value', get('F73')],
    ['Contents & others loss — surveyor estimate', get('F77')],
  ]);
  const other = labeledHtml([
    ['Total estimated loss', get('F78')],
    ['Salvage segregated on site', get('F79')],
    ['Estimated salvage value', get('F80')],
    ['Salvage storage location', get('F81')],
    ['Debris clearance required', get('F82')],
    ['Hazardous / flammable material present', get('F83')],
    ['Details of hazardous material', get('F84')],
    ['DG set status at loss', get('F85')],
    ['Boiler / pressure vessel on premises', get('F86')],
    ['Electricity supply status at loss', get('F87')],
    ['Overall summary of damage', get('F92')],
  ]);
  const lossAsset = [bm, plant, stock, contents, other].filter(Boolean).join('');

  return {
    claim,
    policy,
    loss: {},
  };
}

export async function loadFireFieldSurveyPrefill(
  intimationGenId: number,
): Promise<FireFieldSurveyPrefill> {
  try {
    const response = await fireSurveyService.getCaseByIntimation(intimationGenId);
    if (response?.httpStatus === 'OK' && response.data?.answers) {
      return mapFireAnswersToPrefill(response.data.answers);
    }
  } catch (error) {
    console.warn('[fireFieldSurveyPrefill] Unable to load field survey values', error);
  }
  return { claim: {}, policy: {}, loss: {} };
}

export function overlayNonEmpty(
  base: Record<string, any>,
  overlay: Record<string, any>,
): Record<string, any> {
  const result = { ...(base || {}) };
  Object.entries(overlay || {}).forEach(([key, value]) => {
    if (typeof value === 'string' && value.trim()) {
      result[key] = value;
    }
  });
  return result;
}
