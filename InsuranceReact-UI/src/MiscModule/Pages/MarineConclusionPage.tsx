import React, { useImperativeHandle, forwardRef, useEffect, useState } from 'react';
import type { SurveyFieldData } from '../../MISC_DUMMY_DATA/SurveyFieldData';
import { generatePdfFromElement } from '../helperFunction/pdfGenerator';
import { useSearchParams } from "react-router-dom";

import { API_BASE_URL } from '../../api-constants/baseUrls';
import AutoPaginatedA4, { PageBlock } from '../helperFunction/AutoPaginatedA4';
import { useFlowingField } from '../helperFunction/useFlowingField';
// ─── Types ────────────────────────────────────────────────────────────────────

interface MarineConclusionPageProps {
  fieldData: SurveyFieldData;
  currentFocusedElement: HTMLElement | null;
  onFocus: (element: HTMLElement | null) => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFormatUpdate: (element: HTMLElement) => void;
  signatureBase64?: string;
  cattleIntimationGenId?: number; // pass this from parent to drive the API call
  readOnly?: boolean;
}

export interface MarineConclusionPageRef {
  getFormData: () => {
    reportId: string;
    reportType: string;
    pageSection: string;
    data: {
      observationsAndNotes: string;
      proximateCauseOfLoss: string;
      concludingRemarks: string;
      disclaimers: {
        boldDisclaimer: string;
        disclosureText: string;
        thankYouText: string;
      };
      signatureSection: {
        signatureName: string;
        signatureSla: string;
        signatureCompany: string;
        enclosures: string;
      };
      accountDetails: {
        legalName: string;
        bankName: string;
        aadhaar: string;
        accountNumber: string;
        pan: string;
        ifsc: string;
      };
    };
    metadata: {
      savedAt: string;
      version: string;
    };
  };
  generatePdfBase64: () => Promise<string>;
}

// ─── New: fetch conclusion content from API ──────────────────────────────────

interface ConclusionApiContent {
  'observations-content': string;
  'proximate-cause-content': string;
  'concluding-remarks-content': string;
  'bold-disclaimer': string;
  'disclosure-text': string;
  'thank-you-text': string;
  'signature-name': string;
  'signature-sla': string;
  'signature-company': string;
  enclosures: string;
  'legal-name': string;
  'bank-name': string;
  aadhaar: string;
  'account-number': string;
  pan: string;
  ifsc: string;
}
// Shape returned by the assessment API
interface AssessmentData {
  cost: number;
  insurance: number;
  freight: number;
  cif: number;
  valueT: number;
  currency: string;
  currencyValue: number;
  valueInInr: number;
  valuationBasis: string;
  valuationPercent: number;
  excessPercent: number;
  excessAmount: number;
  minimumExcess: number;
  grossLoss: number;
  lossValuationBasis: string;
  lossValuationValue: number;
  salvageMethod: string;
  salvageValue: number;
  chargesMethod: string;
  charges: number;
  excessBasis: string;
  excessDeduction: number;
  otherDeductible: string;
  otherDeductibleValue: number;
  netAssessment: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n: number | undefined | null, decimals = 2): string => {
  if (n == null) return '—';
  return n.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

// ─── Sub-component: Assessment Table ─────────────────────────────────────────

interface AssessmentTableProps {
  cattleIntimationGenId: number;
  /** Called once the table has finished loading (success or error) so the
   *  page pagination can be recalculated now that this block's real height
   *  is known — the table's height is unknowable until data arrives. */
  onLoaded?: () => void;
}


const AssessmentTable: React.FC<AssessmentTableProps> = ({ cattleIntimationGenId, onLoaded }) => {
  const [data, setData] = useState<AssessmentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const url = `${API_BASE_URL}/marine/getMarineAssessmentDetails?cattleIntimationGenId=${cattleIntimationGenId}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        const json = await res.json();
        if (json?.data) {
          setData(json.data as AssessmentData);
        } else {
          throw new Error('Unexpected response shape');
        }
      } catch (err: any) {
        console.error('[AssessmentTable] fetch error:', err);
        setError(err.message ?? 'Unknown error');
      } finally {
        setLoading(false);
        // Let the parent know this async block's height has now settled.
        onLoaded?.();
      }
    };

    fetchData();
  }, [cattleIntimationGenId]);

  const th = (extra?: React.CSSProperties): React.CSSProperties => ({
    border: '1px solid #aaa',
    padding: '3px 6px',
    textAlign: 'left',
    backgroundColor: '#f0f0f0',
    fontWeight: 'bold',
    whiteSpace: 'nowrap',     // labels are short, fine to keep nowrap
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    ...extra,
  });

  const td = (extra?: React.CSSProperties): React.CSSProperties => ({
    border: '1px solid #aaa',
    padding: '2px 4px',
    textAlign: 'right',
    whiteSpace: 'nowrap',        // numbers must stay on one line
    fontSize: '9pt',
    fontVariantNumeric: 'tabular-nums', // keeps digit widths consistent, saves space
    ...extra,
  });

  const headerCell = (extra?: React.CSSProperties): React.CSSProperties => ({
    border: '1px solid #aaa',
    padding: '3px 6px',
    fontWeight: 'bold',
    whiteSpace: 'nowrap',
    fontSize: '9.5pt',
    ...extra,
  });

  // ── Render states ───────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ padding: '12px', color: '#555', fontStyle: 'italic', fontSize: '10pt' }}>
        Loading assessment data…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div style={{ padding: '12px', color: '#c0392b', fontSize: '10pt' }}>
        ⚠ Could not load assessment data{error ? `: ${error}` : ''}.
      </div>
    );
  }

  // ── Main table ──────────────────────────────────────────────────────────────
  return (
    <table
      style={{
        width: '100%',
        tableLayout: 'fixed',
        borderCollapse: 'collapse',
        fontSize: '9pt',
        fontFamily: 'Roboto, sans-serif',
      }}
    >
    <colgroup>
  <col style={{ width: '18%' }} />   {/* Label */}
  <col style={{ width: '2%' }} />    {/* : */}
  <col style={{ width: '18%' }} />   {/* Amount */}

  <col style={{ width: '1%' }} />    {/* Spacer */}

  {/* Remaining columns */}
  <col style={{ width: '7%' }} />
  <col style={{ width: '5%' }} />
  <col style={{ width: '3%' }} />
  <col style={{ width: '4%' }} />
  <col style={{ width: '14%' }} />
  <col style={{ width: '13%' }} />
  <col style={{ width: '2%' }} />
  <col style={{ width: '13%' }} />
</colgroup>

      <tbody>
        {/* ── Row 0: Section headers ── */}
        <tr>
          <td colSpan={2} style={headerCell({ backgroundColor: '#2e86c1', color: '#fff', textAlign: 'center' })}>
            Consignment
          </td>
          <td
    style={{
      background: '#f4dfb3',
      fontWeight: 'bold',
      border: '1px solid #aaa',
      textAlign: 'center'
    }}
  >
    Amount 
  </td>
          <td style={{ border: 'none' }} />
          <td colSpan={4} style={headerCell({ backgroundColor: '#f9f3e3', color: '#000', fontStyle: 'italic', textAlign: 'center', border: '1px solid #aaa' })}>
            Basis of Valuation
          </td>
          <td colSpan={3} style={headerCell({ backgroundColor: '#f5a623', color: '#fff', textAlign: 'right' })}>
            Gross Loss After All discounts:
          </td>
          <td colSpan={2} style={td({ textAlign: 'right', fontWeight: 'bold' })}>
            {fmt(data.grossLoss, 0)}
          </td>
        </tr>

        {/* ── Row 1: Amount header + CIF row + Valuation ── */}
        <tr>
          <td style={th({ backgroundColor: '#d6eaf8' })}>[C] Cost</td>
          <td style={td({ textAlign: 'center', border: '1px solid #aaa' })}>:</td>
          <td style={td()}>{fmt(data.cost, 0)}</td>
          <td style={{ border: 'none' }} />
          <td style={td({ textAlign: 'center', fontWeight: 'bold', border: '1px solid #aaa' })}>
            {data.valuationBasis}
          </td>
          <td style={td({ textAlign: 'center', border: '1px solid #aaa' })}>
            +{data.valuationPercent}
          </td>
          <td style={td({ textAlign: 'center', border: '1px solid #aaa' })}>%</td>
          <td style={{ border: 'none' }} />
          <td style={th()}>Valuation</td>
          <td style={td({ fontStyle: 'italic', textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis' })}>
            {data.lossValuationBasis}
          </td>
          <td style={td({ textAlign: 'center' })}>:</td>
          <td style={td()}>{fmt(data.lossValuationValue)}</td>
        </tr>

        {/* ── Row 2: [C] Cost + # Excess clause + Salvage ── */}
        <tr>
          <td style={th({ backgroundColor: '#d6eaf8' })}>[I] Insurance</td>
          <td style={td({ textAlign: 'center', border: '1px solid #aaa' })}>:</td>
          <td style={td()}>{fmt(data.insurance, 0)}</td>
          <td style={{ border: 'none' }} />
          <td colSpan={3} style={td({ textAlign: 'center', border: '1px solid #aaa', fontStyle: 'italic', overflow: 'hidden', textOverflow: 'ellipsis' })}>
            # Excess clause
          </td>
          <td style={{ textAlign: 'center', color: '#c0392b', fontWeight: 'bold', border: 'none' }}>[–]</td>
          <td style={th({ color: '#27ae60' })}>Salvage Value</td>
          <td style={td({ fontStyle: 'italic', textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis' })}>
            {data.salvageMethod}
          </td>
          <td style={td({ textAlign: 'center' })}>:</td>
          <td style={td()}>{fmt(data.salvageValue, 0)}</td>
        </tr>

        {/* ── Row 3: [I] Insurance + @ excess% + Charges ── */}
        <tr>
          <td style={th({ backgroundColor: '#d6eaf8' })}>[F] Freight</td>
          <td style={td({ textAlign: 'center', border: '1px solid #aaa' })}>:</td>
          <td style={td()}>{fmt(data.freight, 0)}</td>
          <td style={{ border: 'none' }} />
          <td style={td({ textAlign: 'center', border: '1px solid #aaa' })}>@</td>
          <td style={td({ textAlign: 'center', color: '#888', border: '1px solid #aaa' })}>{data.excessPercent}</td>
          <td style={td({ textAlign: 'center', border: '1px solid #aaa' })}>%</td>
          <td style={{ textAlign: 'center', color: '#27ae60', fontWeight: 'bold', border: 'none' }}>[+]</td>
          <td style={th({ color: '#27ae60' })}>Charges</td>
          <td style={td({ fontStyle: 'italic', textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis' })}>
            {data.chargesMethod}
          </td>
          <td style={td({ textAlign: 'center' })}>:</td>
          <td style={td()}>{fmt(data.charges, 0)}</td>
        </tr>

        {/* ── Row 4: [F] Freight + excess calc + Excess deduction ── */}
        <tr>
          <td style={th({ backgroundColor: '#d6eaf8' })}>CIF</td>
          <td style={td({ textAlign: 'center', border: '1px solid #aaa' })}>:</td>
          <td style={td()}>{fmt(data.cif)}</td>
          <td style={{ border: 'none' }} />
          <td colSpan={3} style={td({ textAlign: 'center', border: '2px solid #c0392b', color: '#c0392b', fontWeight: 'bold' })}>
            {fmt(data.excessAmount)}
          </td>
          <td style={{ textAlign: 'center', color: '#c0392b', fontWeight: 'bold', border: 'none' }}>[–]</td>
          <td style={th({ color: '#c0392b' })}>Excess</td>
          <td style={td({ fontStyle: 'italic', textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis' })}>
            {data.excessBasis}
          </td>
          <td style={td({ textAlign: 'center' })}>:</td>
          <td style={td()}>{fmt(data.excessDeduction, 0)}</td>
        </tr>

        {/* ── Row 5: CIF + Min excess + Other deductible ── */}
        <tr>
          <td style={th({ backgroundColor: '#d6eaf8' })}>Value (T)</td>
          <td style={td({ textAlign: 'center', border: '1px solid #aaa' })}>:</td>
          <td style={td()}>{fmt(data.valueT)}</td>
          <td style={{ border: 'none' }} />
          <td colSpan={3} style={td({ textAlign: 'center', border: '2px solid #c0392b', color: '#c0392b', fontWeight: 'bold' })}>
            Min {fmt(data.minimumExcess, 0)}
          </td>
          <td style={{ textAlign: 'center', fontWeight: 'bold', border: 'none' }}>[+/–]</td>
          <td colSpan={2} style={th({ fontStyle: 'italic', fontWeight: 'normal', overflow: 'hidden', textOverflow: 'ellipsis' })}>
            {data.otherDeductible}
          </td>
          <td style={td({ textAlign: 'center' })}>:</td>
          <td style={td()}>{fmt(data.otherDeductibleValue, 0)}</td>
        </tr>

        {/* Net Assessment + Value in INR */}
<tr>
  <td style={th({ backgroundColor: '#d6eaf8' })}>Value in INR</td>
  <td style={td({ textAlign: 'center' })}>:</td>

  <td colSpan={6} style={td({ textAlign: 'left' })}>
    <span style={{ fontWeight: 'bold' }}>{data.currency}</span>
    <span style={{ marginLeft: 6 }}>{fmt(data.currencyValue, 2)}</span>
    <span style={{ marginLeft: 20, color: '#555' }}>=</span>
    <span style={{ marginLeft: 20, fontWeight: 'bold' }}>
      {fmt(data.valueInInr, 2)}
    </span>
  </td>

  <td
    colSpan={2}
    style={th({
      textAlign: 'right',
      fontWeight: 'bold',
      background: '#fff'
    })}
  >
    Net Assessment
  </td>

  <td style={td({ textAlign: 'center' })}>:</td>

  <td
    style={td({
      border: '2px solid #f5a623',
      fontWeight: 'bold',
      textAlign: 'right'
    })}
  >
    {fmt(data.netAssessment)}
  </td>
</tr>
      </tbody>
    </table>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const MarineConclusionPage = forwardRef<MarineConclusionPageRef, MarineConclusionPageProps>((
  {
    fieldData,
    currentFocusedElement,
    onFocus,
    onFieldChange,
    onFormatUpdate,
    signatureBase64,
    readOnly = false,
  },
  ref
) => {
  const [searchParams] = useSearchParams();

  const cattleIntimationGenId = Number(
    searchParams.get("cattleIntimationGenId")
  );

  // Debug logs moved into useEffect (were running directly in the render
  // body before). Clicking into any field on the page updates focus state,
  // which re-renders this component — with plain console.log calls in the
  // body that re-ran on every one of those renders, printing the same
  // (large, <br>-filled) field content again each time you clicked. Gating
  // on the actual value means it only logs when that value changes.
  useEffect(() => {
    console.log("cattleIntimationGenId =", cattleIntimationGenId);
  }, [cattleIntimationGenId]);

  useEffect(() => {
    console.log('[ConclusionPage] Rendering with observations-content:', fieldData['observations-content']);
  }, [fieldData['observations-content']]);

  useEffect(() => {
    console.log('[ConclusionPage] Rendering with concluding-remarks-content:', fieldData['concluding-remarks-content']);
  }, [fieldData['concluding-remarks-content']]);

  // nonMotorType drives which content set comes back — 'marine' for this page,
  // pull from query params if you want it dynamic, else hardcode since this is the Marine component
  const nonMotorType = (searchParams.get('nonMotorType') || 'marine').toLowerCase();

  const hasFetchedConclusion = React.useRef(false);

  useEffect(() => {
    // Guard 1: only fetch once per mount
    // Guard 2: don't clobber content that's already been filled in (saved draft / user edits)
    if (hasFetchedConclusion.current) return;
    //if (fieldData['observations-content']) return;

    hasFetchedConclusion.current = true;

    const fetchConclusionContent = async () => {
      try {
        const url = `${API_BASE_URL}/cattle/getConclusionByType?nonMotorType=${nonMotorType}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);

        const json = await res.json();

        // htmlBody comes back as a STRING containing JSON — parse it
        const rawHtmlBody: string = json?.data?.htmlBody;
        if (!rawHtmlBody) throw new Error('htmlBody missing in response');

        const content: ConclusionApiContent = JSON.parse(rawHtmlBody);
        content['observations-content'] = content['observations-content'].replace(/\n/g, '<br/>');
        content['proximate-cause-content'] = content['proximate-cause-content'].replace(/\n/g, '<br/>');
        content['concluding-remarks-content'] = content['concluding-remarks-content'].replace(/\n/g, '<br/>');
        console.log('[ConclusionPage] Fetched conclusion content:', content);

        // Push every field up into parent state via onFieldChange
        (Object.keys(content) as Array<keyof ConclusionApiContent>).forEach((key) => {
          onFieldChange(key, content[key] ?? '');
        });
      } catch (err: any) {
        console.error('[ConclusionPage] Failed to fetch conclusion content:', err);
      }
    };

    fetchConclusionContent();
  }, [nonMotorType, fieldData, onFieldChange]);
  useImperativeHandle(ref, () => ({
    getFormData: () => {
      console.log('[ConclusionPage] getFormData() called');

      const formData = {
        observationsAndNotes: fieldData['observations-content'] || '',
        proximateCauseOfLoss: fieldData['proximate-cause-content'] || '',
        concludingRemarks: fieldData['concluding-remarks-content'] || '',
        disclaimers: {
          boldDisclaimer: fieldData['bold-disclaimer'] || '',
          disclosureText: fieldData['disclosure-text'] || '',
          thankYouText: fieldData['thank-you-text'] || '',
        },
        signatureSection: {
          signatureName: fieldData['signature-name'] || '',
          signatureSla: fieldData['signature-sla'] || '',
          signatureCompany: fieldData['signature-company'] || '',
          enclosures: fieldData['enclosures'] || '',
        },
        accountDetails: {
          legalName: fieldData['legal-name'] || '',
          bankName: fieldData['bank-name'] || '',
          aadhaar: fieldData['aadhaar'] || '',
          accountNumber: fieldData['account-number'] || '',
          pan: fieldData['pan'] || '',
          ifsc: fieldData['ifsc'] || '',
        },
      };

      const apiPayload = {
        reportId: 'preliminary-stage-001',
        reportType: 'preliminary-stage',
        pageSection: 'conclusion',
        data: formData,
        metadata: {
          savedAt: new Date().toISOString(),
          version: '1.0',
        }
      };

      console.log('');
      console.log('╔═══════════════════════════════════════════════════════════════════════╗');
      console.log('║            CONCLUSION PAGE - BACKEND POST API PAYLOAD                ║');
      console.log('╚═══════════════════════════════════════════════════════════════════════╝');
      console.log(JSON.stringify(apiPayload, null, 2));

      return apiPayload;
    },

    generatePdfBase64: async () => {
      console.log('[ConclusionPage] === PDF GENERATION START ===');

      // Pagination only recalculates on blur (see useFlowingField /
      // AutoPaginatedA4 header comment) — that's what keeps typing smooth.
      // But it means if the user hits "Generate PDF" while still focused
      // inside a paragraph, that paragraph's latest content may not have
      // been packed onto the right page yet. Force the blur here and give
      // React a couple of frames to finish the resulting re-render before
      // the screenshot-based exporter reads the DOM, so the export always
      // reflects the final, correctly-paginated layout.
      (document.activeElement as HTMLElement | null)?.blur();
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );

      const result = await generatePdfFromElement({
        element: '[data-tab="conclusion"]',
        scale: 2,
        quality: 0.95,
        margins: { top: 0, right: 0, bottom: 0, left: 0 },
        orientation: 'p',
        format: 'a4',
        enableLogging: true,
        logPrefix: '[ConclusionPage]',
        fitToWidth: true,
        pageBreakSelector: '.a4-page',
      });
      console.log('[ConclusionPage] PDF done:', result.fileSizeKB, 'KB', result.pageCount, 'pages');
      return result.base64;
    }
  }));

  // ─── Auto-pagination: bump this whenever "settled" content changes so the
  //     pages can be recalculated (see AutoPaginatedA4 for why this is not
  //     done on every keystroke). ───────────────────────────────────────────
  const [assessmentLoadTick, setAssessmentLoadTick] = useState(0);
  const recalcSignal = `${assessmentLoadTick}:${fieldData['observations-content']?.length ?? 0}:${fieldData['proximate-cause-content']?.length ?? 0}:${fieldData['concluding-remarks-content']?.length ?? 0}:${fieldData['bold-disclaimer']?.length ?? 0}:${fieldData['disclosure-text']?.length ?? 0}:${fieldData['thank-you-text']?.length ?? 0}:${signatureBase64 ? 1 : 0}`;


// ADD right before "const blocks: PageBlock[] = ["

const sharedFlowStyle: React.CSSProperties = {
  backgroundColor: '#fff',
  textAlign: 'justify',
  lineHeight: '1.3',
  padding: '2px 12px',
  fontSize: '11pt',
  fontFamily: 'Roboto, sans-serif',
  outline: 'none',
  whiteSpace: 'pre-wrap',
};

const observationsParagraphBlocks = useFlowingField({
  fieldKey: 'observations-content',
  html: fieldData['observations-content'] || '',
  onFocus,
  onFieldChange,
  onFormatUpdate,
  currentFocusedElement,
  paragraphStyle: sharedFlowStyle,
  className: 'focus:bg-[#f9fbff]',
  readOnly,
});

const concludingRemarksParagraphBlocks = useFlowingField({
  fieldKey: 'concluding-remarks-content',
  html: fieldData['concluding-remarks-content'] || '',
  onFocus,
  onFieldChange,
  onFormatUpdate,
  currentFocusedElement,
  paragraphStyle: sharedFlowStyle,
  className: 'focus:bg-[#f9fbff]',
  readOnly,
});


  // ─── Content blocks, in reading order. Each one keeps its original JSX/
  //     handlers untouched — only the fixed "PAGE 1 / PAGE 2" wrapper divs
  //     have been removed. AutoPaginatedA4 decides how many real A4 pages
  //     are needed and which blocks land on which page. ────────────────────

  const blocks: PageBlock[] = [
    {
      key: 'assessment-overview',
      node: () => (
        <>
          {/* ── Section: Assessment Overview ──────────────────────────── */}
          <div style={{ margin: '12px 0 5px 0' }}>
            <div style={{ fontSize: '11pt', fontWeight: 'bold', color: '#800000' }}>
              10. ASSESSMENT OVERVIEW:
            </div>
          </div>
          <AssessmentTable
            cattleIntimationGenId={cattleIntimationGenId}
            onLoaded={() => setAssessmentLoadTick((t) => t + 1)}
          />
        </>
      ),
    },
     {
      key: 'observations-header',
      node: () => (
        <div style={{ margin: '16px 0 5px 0' }}>
          <div style={{ fontSize: '11pt', fontWeight: 'bold', color: '#800000' }}>
            11. OBSERVATIONS & NOTES:
          </div>
        </div>
      ),
    },
    ...observationsParagraphBlocks,
    {
      key: 'proximate-cause',
      node: () => (
        <>
          {/* ── Section 12: Proximate Cause of Loss ──────────────────── */}
          <div style={{ margin: '12px 0 5px 0' }}>
            <div style={{ fontSize: '11pt', fontWeight: 'bold', color: '#800000' }}>
              12. PROXIMATE CAUSE OF LOSS: <span style={{ fontStyle: 'italic' }}>(Checked by undersigned)</span>
            </div>
          </div>
          <div
            style={{
              border: '1px solid #ddd',
              padding: 0,
              margin: '8px 0',
              backgroundColor: '#fff',
              textAlign: 'justify',
              lineHeight: '1.3',
              borderRadius: '2px',
            }}
          >
            <div
              contentEditable={!readOnly}
              suppressContentEditableWarning
              onFocus={(e) => {if (!readOnly) {onFocus(e.currentTarget);}}}
              onBlur={(e) => {
                if (!readOnly) {
                  onFocus(null);
                  onFieldChange('proximate-cause-content', e.currentTarget.textContent || '');
                }
              }}
              onInput={() => {if (!readOnly && currentFocusedElement) {onFormatUpdate(currentFocusedElement);}}}
              dangerouslySetInnerHTML={{ __html: fieldData['proximate-cause-content'] || '' }}
              style={{ fontSize: '12pt', lineHeight: '1.2', padding: '3px 10px', outline: 'none' }}
            />
          </div>
        </>
      ),
    },
   {
      key: 'concluding-remarks-header',
      node: () => (
        <div style={{ margin: '12px 0 5px 0' }}>
          <div style={{ fontSize: '11pt', fontWeight: 'bold', color: '#800000' }}>
            13. CONCLUDING REMARKS:
          </div>
        </div>
      ),
    },
    ...concludingRemarksParagraphBlocks,
    {
      key: 'conclusion-closing-group',
      node: () => (
        <>
          {/* ── Bold Disclaimer ───────────────────────────────────────── */}
          <div
            contentEditable={!readOnly}
            suppressContentEditableWarning
            onFocus={(e) => {if (!readOnly) {onFocus(e.currentTarget);}}}
            onBlur={(e) => { if (!readOnly) { onFocus(null); onFieldChange('bold-disclaimer', e.currentTarget.textContent || ''); } }}
            onInput={() => {if (!readOnly && currentFocusedElement) {onFormatUpdate(currentFocusedElement);}}}
            style={{ fontSize: '10pt', lineHeight: '1.2', marginTop: '5px', fontFamily: 'Roboto Condensed, sans-serif', fontWeight: 'bold', outline: 'none' }}
          >
            {fieldData['bold-disclaimer'] || ''}
          </div>

          {/* ── Disclosure Text ───────────────────────────────────────── */}
          <div
            contentEditable={!readOnly}
            suppressContentEditableWarning
            onFocus={(e) => {if (!readOnly) {onFocus(e.currentTarget);}}}
            onBlur={(e) => { if (!readOnly) { onFocus(null); onFieldChange('disclosure-text', e.currentTarget.textContent || ''); } }}
            onInput={() => {if (!readOnly && currentFocusedElement) {onFormatUpdate(currentFocusedElement);}}}
            style={{ fontSize: '10pt', lineHeight: '1.2', marginTop: '5px', fontFamily: 'Roboto Condensed, sans-serif', outline: 'none' }}
          >
            {fieldData['disclosure-text'] || ''}
          </div>

          {/* ── Thank You Text ────────────────────────────────────────── */}
          <div
            contentEditable={!readOnly}
            suppressContentEditableWarning
            onFocus={(e) => {if (!readOnly) {onFocus(e.currentTarget);}}}
            onBlur={(e) => { if (!readOnly) { onFocus(null); onFieldChange('thank-you-text', e.currentTarget.textContent || ''); } }}
            onInput={() => {if (!readOnly && currentFocusedElement) {onFormatUpdate(currentFocusedElement);}}}
            style={{ fontSize: '10pt', lineHeight: '1.2', marginTop: '5px', fontFamily: 'Roboto Condensed, sans-serif', color: '#000080', fontWeight: 'bold', outline: 'none' }}
          >
            {fieldData['thank-you-text'] || ''}
          </div>

          {/* ── Signature Section ── */}
          <div style={{ marginTop: '25px', display: 'flex', justifyContent: 'space-between' }}>
            {/* Left: Signature Details */}
            <div style={{ width: '60%' }}>
              <div>With regards</div>
              <div
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => {if (!readOnly) {onFocus(e.currentTarget);}}}
                onBlur={(e) => { if (!readOnly) { onFocus(null); onFieldChange('signature-name', e.currentTarget.textContent || ''); } }}
                style={{ marginTop: '30px', fontWeight: 'bold', outline: 'none' }}
              >
                {fieldData['signature-name'] || ''}
              </div>
              <div
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => {if (!readOnly) {onFocus(e.currentTarget);}}}
                onBlur={(e) => { if (!readOnly) { onFocus(null); onFieldChange('signature-sla', e.currentTarget.textContent || ''); } }}
                style={{ outline: 'none' }}
              >
                {fieldData['signature-sla'] || ''}
              </div>
              <div
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => {if (!readOnly) {onFocus(e.currentTarget);}}}
                onBlur={(e) => { if (!readOnly) { onFocus(null); onFieldChange('signature-company', e.currentTarget.textContent || ''); } }}
                style={{ fontWeight: 'bold', outline: 'none' }}
              >
                {fieldData['signature-company'] || ''}
              </div>
              <div
                contentEditable={!readOnly}
                suppressContentEditableWarning
                onFocus={(e) => {if (!readOnly) {onFocus(e.currentTarget);}}}
                onBlur={(e) => { if (!readOnly) { onFocus(null); onFieldChange('enclosures', e.currentTarget.textContent || ''); } }}
                style={{ fontSize: '11pt', marginTop: 0, marginBottom: 0, outline: 'none' }}
              >
                {fieldData['enclosures'] || ''}
              </div>
            </div>

            {/* Right: Signature Box */}
            <div style={{ width: '35%', textAlign: 'center' }}>
              <div
                style={{
                  border: '1px solid #cccccc',
                  height: '100px',
                  marginBottom: '5px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#888',
                  fontSize: '10pt',
                  fontStyle: 'italic',
                }}
              >
                {signatureBase64 ? (
                  <img src={signatureBase64} alt="Digital Signature" style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} />
                ) : (
                  '[Digital Signature]'
                )}
              </div>
              <div style={{ fontSize: '10pt' }}>(Signature)</div>
            </div>
          </div>

          {/* ── Insured Details Section ── */}
          <div style={{ marginTop: '20px', width: '100%' }}>
            <h3 style={{ fontSize: '14pt', fontWeight: 'bold', marginBottom: '10px', color: '#000000' }}>
              Insured Details
            </h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11pt', marginTop: 0 }}>
              <tbody>
                <tr>
                  <th style={{ border: '1px solid #888888', padding: '0 5px', textAlign: 'left', backgroundColor: '#f0f0f0', fontWeight: 'bold', width: '18%', whiteSpace: 'nowrap' }}>Legal Name:</th>
                  <td contentEditable={!readOnly} suppressContentEditableWarning
                    onFocus={(e) => {if (!readOnly) {onFocus(e.currentTarget);}}}
                    onBlur={(e) => { if (!readOnly) { onFocus(null); onFieldChange('legal-name', e.currentTarget.textContent || ''); } }}
                    style={{ border: '1px solid #888888', padding: '0 5px', textAlign: 'left', width: '32%', outline: 'none' }}
                  >{fieldData['legal-name'] || ''}</td>
                  <th style={{ border: '1px solid #888888', padding: '0 5px', textAlign: 'left', backgroundColor: '#f0f0f0', fontWeight: 'bold', width: '18%', whiteSpace: 'nowrap' }}>Bank:</th>
                  <td contentEditable={!readOnly} suppressContentEditableWarning
                    onFocus={(e) => {if (!readOnly) {onFocus(e.currentTarget);}}}
                    onBlur={(e) => { if (!readOnly) { onFocus(null); onFieldChange('bank-name', e.currentTarget.textContent || ''); } }}
                    style={{ border: '1px solid #888888', padding: '0 5px', textAlign: 'left', width: '32%', outline: 'none' }}
                  >{fieldData['bank-name'] || ''}</td>
                </tr>
                <tr>
                  <th style={{ border: '1px solid #888888', padding: '0 5px', textAlign: 'left', backgroundColor: '#f0f0f0', fontWeight: 'bold', whiteSpace: 'nowrap' }}>AADHAAR:</th>
                  <td contentEditable={!readOnly} suppressContentEditableWarning
                    onFocus={(e) => {if (!readOnly) {onFocus(e.currentTarget);}}}
                    onBlur={(e) => { if (!readOnly) { onFocus(null); onFieldChange('aadhaar', e.currentTarget.textContent || ''); } }}
                    style={{ border: '1px solid #888888', padding: '0 5px', textAlign: 'left', outline: 'none', fontFamily: 'Courier New, monospace', letterSpacing: '1.5px', fontWeight: 'bold' }}
                  >{fieldData['aadhaar'] || ''}</td>
                  <th style={{ border: '1px solid #888888', padding: '0 5px', textAlign: 'left', backgroundColor: '#f0f0f0', fontWeight: 'bold', whiteSpace: 'nowrap' }}>Account:</th>
                  <td contentEditable={!readOnly} suppressContentEditableWarning
                    onFocus={(e) => {if (!readOnly) {onFocus(e.currentTarget);}}}
                    onBlur={(e) => { if (!readOnly) { onFocus(null); onFieldChange('account-number', e.currentTarget.textContent || ''); } }}
                    style={{ border: '1px solid #888888', padding: '0 5px', textAlign: 'left', outline: 'none', fontFamily: 'Courier New, monospace', letterSpacing: '1.5px', fontWeight: 'bold' }}
                  >{fieldData['account-number'] || ''}</td>
                </tr>
                <tr>
                  <th style={{ border: '1px solid #888888', padding: '0 5px', textAlign: 'left', backgroundColor: '#f0f0f0', fontWeight: 'bold', whiteSpace: 'nowrap' }}>PAN:</th>
                  <td contentEditable={!readOnly} suppressContentEditableWarning
                    onFocus={(e) => {if (!readOnly) {onFocus(e.currentTarget);}}}
                    onBlur={(e) => { if (!readOnly) { onFocus(null); onFieldChange('pan', e.currentTarget.textContent || ''); } }}
                    style={{ border: '1px solid #888888', padding: '0 5px', textAlign: 'left', outline: 'none', fontFamily: 'Courier New, monospace', letterSpacing: '1.5px', fontWeight: 'bold' }}
                  >{fieldData['pan'] || ''}</td>
                  <th style={{ border: '1px solid #888888', padding: '0 5px', textAlign: 'left', backgroundColor: '#f0f0f0', fontWeight: 'bold', whiteSpace: 'nowrap' }}>IFSC:</th>
                  <td contentEditable={!readOnly} suppressContentEditableWarning
                    onFocus={(e) => {if (!readOnly) {onFocus(e.currentTarget);}}}
                    onBlur={(e) => { if (!readOnly) { onFocus(null); onFieldChange('ifsc', e.currentTarget.textContent || ''); } }}
                    style={{ border: '1px solid #888888', padding: '0 5px', textAlign: 'left', outline: 'none', fontFamily: 'Courier New, monospace', letterSpacing: '1.5px', fontWeight: 'bold' }}
                  >{fieldData['ifsc'] || ''}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      ),
    },
  ];

  return (
    <div className="w-full">
      <AutoPaginatedA4 blocks={blocks} recalcSignal={recalcSignal} />
    </div>
  );
});

MarineConclusionPage.displayName = 'ConclusionPage';

export default MarineConclusionPage;