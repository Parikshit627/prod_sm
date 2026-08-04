import React, { useState, useEffect, useRef, useCallback, useMemo, useImperativeHandle, forwardRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useSearchParams, useParams } from 'react-router-dom';
import { toast } from 'sonner@2.0.3';
import { RootState } from '../../store/store';
import { updateFileBase64 } from '../../store/slices/fileInfoSlice';
import { generatePdfFromElement } from '../helperFunction/pdfGenerator';
import { miscSurveyWizardService } from '../services/misc-survey-wizard-service';
import { incrementStatusRefreshTrigger } from '../../store/slices/miscIntimationSlice';

interface PageState {
  id: number;
  name: string;
  workbookData?: any;
  instance?: any;
  spawnedNext?: boolean;
}

export interface MarineAssessmentRef {
  generatePdfBase64: () => Promise<string>;
}

// Sub-component to hold a Syncfusion spreadsheet instance stably in the DOM
interface SpreadsheetPageProps {
  id: number;
  name: string;
  workbookData?: any;
  capacity: any;
  styleKey?: string;
  onInit: (id: number, instance: any) => void;
  onDestroy: (id: number) => void;
  onActionComplete: () => void;
  readOnly?: boolean;
}

const normalizeWorkbookData = (wb: any): any => {
  if (!wb) return undefined;

  let target = wb;
  if (target.Workbook) {
    target = target.Workbook;
  } else if (target.workbook) {
    target = target.workbook;
  }

  if (target.sheets && Array.isArray(target.sheets)) {
    if (target.sheets.length > 0) {
      const first = target.sheets[0];
      if (first && first.sheets && Array.isArray(first.sheets)) {
        return { sheets: [first.sheets[0]] };
      }
      return { sheets: [first] };
    }
    return undefined;
  }
  if (target.rows || target.columns || target.name || target.ranges) {
    return { sheets: [target] };
  }
  return undefined;
};

const styleCeramicTilesPage = (instance: any) => {
  try {
    instance.merge('A1:I1');
    instance.cellFormat({ fontWeight: 'bold', textAlign: 'center', backgroundColor: '#102c47', color: '#ffffff', fontSize: '13pt' }, 'A1:I1');
    instance.cellFormat({ fontWeight: 'bold' }, 'A2');
    instance.cellFormat({ fontWeight: 'bold' }, 'D2');
    instance.cellFormat({ fontWeight: 'bold' }, 'G2');
    instance.cellFormat({ fontWeight: 'bold', textAlign: 'center', backgroundColor: '#eef1f2' }, 'A3:I3');
    instance.cellFormat({ fontWeight: 'bold', textAlign: 'right' }, 'D7');
    instance.cellFormat({ fontWeight: 'bold' }, 'E7');
    instance.cellFormat({ fontWeight: 'bold', textAlign: 'right' }, 'G7');
    instance.cellFormat({ fontWeight: 'bold' }, 'H7');
    instance.numberFormat('₹#,##0.00', 'G4:G6');
    instance.numberFormat('₹#,##0.00', 'H4:H7');
  } catch (err) { }
};

const stylePlaceholderPage = (instance: any, colCount: number) => {
  try {
    const colLetterFromIndex = (n: number): string => {
      let s = '';
      while (n > 0) {
        const m = (n - 1) % 26;
        s = String.fromCharCode(65 + m) + s;
        n = Math.floor((n - 1) / 26);
      }
      return s;
    };
    const range = 'A1:' + colLetterFromIndex(colCount) + '1';
    instance.merge(range);
    instance.cellFormat({ fontWeight: 'bold', textAlign: 'center', backgroundColor: '#102c47', color: '#ffffff', fontSize: '13pt' }, range);
  } catch (err) { }
};

const styleCargoPage = (instance: any) => {
  try {
    instance.merge('A1:L1');
    instance.cellFormat({ fontWeight: 'bold', textAlign: 'center', backgroundColor: '#102c47', color: '#ffffff', fontSize: '13pt' }, 'A1:L1');
    instance.cellFormat({ fontWeight: 'bold' }, 'A2:A3,D2:D3,H2:H3');
    instance.cellFormat({ fontWeight: 'bold', textAlign: 'center', backgroundColor: '#eef1f2' }, 'A4:L4');
  } catch (err) { }
};

const SpreadsheetPage = React.memo(({ id, name, workbookData, capacity, styleKey, onInit, onDestroy, onActionComplete, readOnly = false }: SpreadsheetPageProps) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<any>(null);

  useEffect(() => {
    if (!mountRef.current || !(window as any).ej) return;

    const sheetModel = workbookData && workbookData.sheets && workbookData.sheets[0]
      ? workbookData.sheets[0]
      : {
        name: name,
        rowCount: capacity.rows,
        colCount: capacity.cols,
        columns: Array.from({ length: capacity.cols }, () => ({ width: capacity.colW })),
        rows: Array.from({ length: capacity.rows }, () => ({ height: capacity.rowH }))
      };

    const spreadsheet = new (window as any).ej.spreadsheet.Spreadsheet({
      height: '100%',
      width: '100%',
      showRibbon: false,
      showFormulaBar: false,
      showSheetTabs: false,
      allowOpen: true,
      openUrl: "https://document.syncfusion.com/web-services/spreadsheet-editor/api/spreadsheet/open",
      allowSave: true,
      saveUrl: "https://document.syncfusion.com/web-services/spreadsheet-editor/api/spreadsheet/save",
      allowEditing: !readOnly,
      allowResizing: true,
      allowMerge: true,
      allowCellFormatting: true,
      allowConditionalFormat: true,
      allowDataValidation: true,
      allowFiltering: true,
      allowSorting: true,
      allowAutoFill: !readOnly,
      allowHyperlink: true,
      allowImage: true,
      allowChart: true,
      allowFindAndReplace: true,
      enableClipboard: !readOnly,
      enableKeyboardShortcut: true,
      enableKeyboardNavigation: true,
      enableUndoRedo: !readOnly,
      sheets: [sheetModel],
      created: () => {
        const boot = mountRef.current?.parentNode?.querySelector('.boot-label');
        if (boot) boot.remove();

        // Style depending on key
        // if (styleKey === 'ceramicTiles') {
        //   styleCeramicTilesPage(spreadsheet);
        // } else if (styleKey === 'cargo') {
        //   styleCargoPage(spreadsheet);
        // } else if (styleKey === 'placeholder') {
        //   stylePlaceholderPage(spreadsheet, sheetModel.colCount || capacity.cols);
        // }
      },
      actionComplete: () => {
        onActionComplete();
      }
    });

    spreadsheet.appendTo(mountRef.current);
    instanceRef.current = spreadsheet;
    onInit(id, spreadsheet);

    return () => {
      if (instanceRef.current) {
        try {
          instanceRef.current.destroy();
        } catch (e) { }
        instanceRef.current = null;
      }
      onDestroy(id);
    };
  }, [id, styleKey]);

  return (
    <div className="sheet-frame">
      <div className="sheet-host">
        <div className="boot-label">Loading grid…</div>
        <div ref={mountRef} id={`sf-mount-${id}`} />
      </div>
    </div>
  );
});

SpreadsheetPage.displayName = 'SpreadsheetPage';

export interface MarineAssessmentProps {
  cattleIntimationGenId?: number;
  isOffscreen?: boolean;
  readOnly?: boolean;
}

export const MarineAssessment = forwardRef<MarineAssessmentRef, MarineAssessmentProps>(({ cattleIntimationGenId: propsCattleIntimationGenId, isOffscreen = false, readOnly = false }, ref) => {
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const { refNo } = useParams<{ refNo: string }>();

  // Fetching data context
  const cattleIntimationDetails = useSelector((state: RootState) => state.miscIntimation.cattleIntimationDetails);

  // Resolve cattleIntimationGenId with prioritised lookups
  const reduxCattleIntimationGenId = cattleIntimationDetails?.metaData?.cattleIntimationGenId || cattleIntimationDetails?.cattleIntimationGenId;
  const urlCattleIntimationGenId = searchParams.get('cattleIntimationGenId');

  const cattleIntimationGenId = propsCattleIntimationGenId
    || (reduxCattleIntimationGenId ? Number(reduxCattleIntimationGenId) : null)
    || (urlCattleIntimationGenId ? Number(urlCattleIntimationGenId) : null);

  const referenceNo = cattleIntimationDetails?.metaData?.referenceNo || refNo || '';
  const insuranceClaimId = cattleIntimationGenId || 0;
  const claimNo = cattleIntimationDetails?.claimNo || '';

  // Local state matches the HTML variables
  const [ejLoaded, setEjLoaded] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [density, setDensity] = useState<'standard' | 'compact' | 'comfortable'>('standard');
  const [pages, setPages] = useState<PageState[]>([]);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [claimId, setClaimId] = useState(claimNo || 'MC-00123');
  const [printIncludeAssessment, setPrintIncludeAssessment] = useState(true);
  const [activeSampleName, setActiveSampleName] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [statusText, setStatusText] = useState('Loading…');
  const [statusKind, setStatusKind] = useState<string>('muted');

  // Popup overlay / UI state
  const [isCalculationsOpen, setIsCalculationsOpen] = useState(false);
  const [isSampleMenuOpen, setIsSampleMenuOpen] = useState(false);
  const [isOpenOverlayOpen, setIsOpenOverlayOpen] = useState(false);
  const [draftsList, setDraftsList] = useState<{ key: string; name: string }[]>([]);

  // Renaming state
  const [renamingIdx, setRenamingIdx] = useState<number | null>(null);
  const [renamingVal, setRenamingVal] = useState('');

  // Input bindings for bottom assessment calculation panel
  const [grossLoss, setGrossLoss] = useState(0.00);
  const [cost, setCost] = useState(0.00);
  const [cifBasis, setCifBasis] = useState<'C' | 'CI' | 'CIF'>('CIF');
  const [valuationPercent, setValuationPercent] = useState(0.00);
  const [valuationBasisDesc, setValuationBasisDesc] = useState('CIF + 0.00%');
  const [insurance, setInsurance] = useState(0.00);
  const [salvageMethod, setSalvageMethod] = useState('By Quotation');
  const [salvage, setSalvage] = useState(0.00);
  const [freight, setFreight] = useState(0.00);
  const [excessPercent, setExcessPercent] = useState(0.00);
  const [charges, setCharges] = useState(0.00);
  const [lossMinMethod, setLossMinMethod] = useState('Loss Minimisation');
  const [excessBasis, setExcessBasis] = useState('As per policy');
  const [minimumExcess, setMinimumExcess] = useState(0.00);
  const [otherDeductibleDesc, setOtherDeductibleDesc] = useState('Other deductible ?');
  const [otherDeductible, setOtherDeductible] = useState(0.00);
  const [currency, setCurrency] = useState('USD');
  const [usdValue, setUsdValue] = useState(1.00);
  const [exchangeRate, setExchangeRate] = useState(0.00);

  // Flash animations state triggers
  const [pulse, setPulse] = useState(false);
  const [flash, setFlash] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasStackRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const DRAFT_PREFIX = 'sf-assessment-draft:';
  const SAMPLE_PREFIX = 'sf-sample:';
  const SAMPLE_MAX = 10;
  const AUTO_PAGE_MARGIN = 3;

  // Number parses matching the HTML
  const parseNum = (v: any): number => {
    const s = String(v ?? '').replace(/,/g, '').trim();
    const x = parseFloat(s);
    return Number.isFinite(x) ? x : 0;
  };

  const formatIndian = (num: number): string => {
    const rounded = Math.round((num + Number.EPSILON) * 100) / 100;
    const parts = rounded.toFixed(2).split('.');
    const intPart = parts[0];
    const decPart = parts[1];
    const isNeg = intPart.startsWith('-');
    const absInt = isNeg ? intPart.slice(1) : intPart;
    let formatted;
    if (absInt.length <= 3) {
      formatted = absInt;
    } else {
      const last3 = absInt.slice(-3);
      const remaining = absInt.slice(0, -3);
      const groups = [];
      let i = remaining.length;
      while (i > 0) {
        const start = Math.max(0, i - 2);
        groups.unshift(remaining.slice(start, i));
        i = start;
      }
      formatted = groups.join(',') + ',' + last3;
    }
    return (isNeg ? '-' : '') + formatted + '.' + decPart;
  };

  // Status helper
  const setStatus = (text: string, kind?: string) => {
    setStatusText(text);
    setStatusKind(kind ? `statuspill ${kind}` : 'statuspill');
  };

  const toRoman = (num: number): string => {
    if (!num || num <= 0) return '';
    const vals = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
    const syms = ['M', 'CM', 'D', 'CD', 'C', 'XC', 'L', 'XL', 'X', 'IX', 'V', 'IV', 'I'];
    let res = '';
    let n = num;
    for (let i = 0; i < vals.length; i++) {
      while (n >= vals[i]) {
        res += syms[i];
        n -= vals[i];
      }
    }
    return res;
  };

  // Usable area & capacity calculation matches HTML
  const capacity = useMemo(() => {
    const presets = {
      compact: { rowH: 16, colW: 60 },
      standard: { rowH: 21, colW: 84 },
      comfortable: { rowH: 30, colW: 120 }
    };
    const currentPreset = presets[density];
    let usableW = 1075;
    let usableH = 726;
    const HEADER_GUTTER_W = 34;
    const HEADER_GUTTER_H = 28;

    if (typeof document !== 'undefined') {
      const probe = document.createElement('div');
      probe.style.width = '297mm';
      probe.style.height = '210mm';
      probe.style.padding = '5mm 2mm';
      probe.style.position = 'fixed';
      probe.style.visibility = 'hidden';
      probe.style.left = '-9999px';
      document.body.appendChild(probe);

      const rect = probe.getBoundingClientRect();
      usableW = Math.max(200, rect.width - 16 - HEADER_GUTTER_W);
      usableH = Math.max(150, rect.height - 38 - HEADER_GUTTER_H);

      document.body.removeChild(probe);
    }

    return {
      rows: Math.max(6, Math.floor(usableH / currentPreset.rowH)),
      cols: Math.max(4, Math.floor(usableW / currentPreset.colW)),
      rowH: currentPreset.rowH,
      colW: currentPreset.colW
    };
  }, [density]);

  const activePage = pages[activePageIndex];

  // Check script availability
  useEffect(() => {
    const checkEj = () => {
      if ((window as any).ej && (window as any).ej.spreadsheet) {
        (window as any).ej.base.registerLicense("IAk8BicRIAEqCzQhAR8kAxMHIgRJXmBXf01yQWhYfUFzdUpPaVVYVHdeSFhqQ3taZiUeUn1ecnJVQGJZUUVzWUNca056UH1GYA==");
        setEjLoaded(true);
      } else {
        setTimeout(checkEj, 100);
      }
    };
    checkEj();
  }, []);

  // Sync calculations matching HTML calculate() method
  const computedValues = useMemo(() => {
    const baseValue = cifBasis === 'C' ? cost : cifBasis === 'CI' ? cost + insurance : cost + insurance + freight;
    const valueT = baseValue * (1 + valuationPercent / 100);
    const excessAmount = valueT * (excessPercent / 100);
    const valuationLoss = grossLoss * (1 + valuationPercent / 100);
    const excessDeduction = Math.max(excessAmount, minimumExcess);
    const netAssessment = valuationLoss - salvage + charges - excessDeduction - otherDeductible;
    const valueInINR = valueT * exchangeRate;

    return {
      baseValue,
      valueT,
      excessAmount,
      valuationLoss,
      excessDeduction,
      netAssessment,
      valueInINR
    };
  }, [cost, insurance, freight, cifBasis, valuationPercent, excessPercent, grossLoss, salvage, charges, minimumExcess, otherDeductible, exchangeRate]);

  // Flash animations trigger
  useEffect(() => {
    setFlash(true);
    const t1 = setTimeout(() => setFlash(false), 420);
    setPulse(true);
    const t2 = setTimeout(() => setPulse(false), 550);
    setValuationBasisDesc(`${cifBasis} + ${parseNum(valuationPercent).toFixed(2)}%`);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [cost, insurance, freight, cifBasis, valuationPercent, excessPercent, grossLoss, salvage, charges, minimumExcess, otherDeductible, exchangeRate]);

  // Blank workbook helpers
  const buildColumns = (count: number, width: number) => {
    const cols = [];
    for (let i = 0; i < count; i++) cols.push({ width });
    return cols;
  };

  const buildBlankRows = (count: number, rowH: number) => {
    const rows = [];
    for (let i = 0; i < count; i++) rows.push({ height: rowH });
    return rows;
  };

  const createBlankSheetModel = (name: string) => {
    return {
      name,
      rowCount: capacity.rows,
      colCount: capacity.cols,
      columns: buildColumns(capacity.cols, capacity.colW),
      rows: buildBlankRows(capacity.rows, capacity.rowH)
    };
  };

  const createPageRef = (name: string, sheetModel?: any) => {
    return {
      id: Date.now() + Math.floor(Math.random() * 1000),
      name,
      workbookData: normalizeWorkbookData(sheetModel)
    };
  };

  // Seeding samples
  const seedDefaultSamplesIfNeeded = () => {
    let hasAny = false;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.indexOf(SAMPLE_PREFIX) === 0) {
          hasAny = true;
          break;
        }
      }
    } catch (err) { }
    if (hasAny) return;

    const SAMPLE_DEFAULT_NAMES = ['Ceramic Tiles', 'Pulses', 'Paper', 'New Machine', 'Old Machine', 'Electronics', 'sheet'];
    SAMPLE_DEFAULT_NAMES.forEach((name) => {
      const isCeramic = name === 'Ceramic Tiles';
      let rawSheet;
      if (isCeramic) {
        rawSheet = buildCeramicTilesModel();
      } else {
        rawSheet = buildPlaceholderModel(name);
      }
      const payload = {
        name,
        savedAt: new Date().toISOString(),
        pages: [{
          name: rawSheet.name,
          workbook: null,
          rawSheet,
          styleKey: isCeramic ? 'ceramicTiles' : 'placeholder'
        }]
      };
      try {
        localStorage.setItem(SAMPLE_PREFIX + name, JSON.stringify(payload));
      } catch (err) { }
    });
  };

  const buildCeramicTilesModel = () => {
    const cols = 9;
    const w = Math.floor(1075 / cols);
    const rows = [
      // { cells: [{ value: 'SAMPLE ASSESSMENT — CERAMIC TILES', colSpan: cols }], height: capacity.rowH },
      // { cells: [{ value: 'Claim No.:' }, { value: '', colSpan: 2 }, { value: 'Survey Date:' }, { value: '', colSpan: 2 }, { value: 'Place of Survey:' }, { value: '', colSpan: 2 }], height: capacity.rowH },
      // { cells: [{ value: 'Item No.' }, { value: 'Description' }, { value: '' }, { value: 'Pcs / Box' }, { value: 'Total Pcs' }, { value: 'Damaged Pcs' }, { value: 'Rate / Pc (₹)' }, { value: 'Amount (₹)' }, { value: 'Remarks' }], height: capacity.rowH },
      // { cells: [{ value: '' }, { value: '' }, { value: '' }, { value: 'Total Damaged Pcs:' }, { formula: '=SUM(F4:F6)' }, { value: '' }, { value: 'Total Amount:' }, { formula: '=SUM(H4:H6)' }, { value: '' }], height: capacity.rowH }
    ];
    while (rows.length < capacity.rows) {
      rows.push({ height: capacity.rowH } as any);
    }
    return { name: 'Ceramic Tiles', rowCount: capacity.rows, colCount: cols, columns: buildColumns(cols, w), rows };
  };

  const buildPlaceholderModel = (name: string) => {
    const rows = [{ cells: [] }];
    while (rows.length < capacity.rows) {
      rows.push({ height: capacity.rowH } as any);
    }
    return { name, rowCount: capacity.rows, colCount: capacity.cols, columns: buildColumns(capacity.cols, capacity.colW), rows };
  };

  // Init page observers
  useEffect(() => {
    if (!ejLoaded) return;
    // Set only a blank sheet (Sheet 1) by default while we wait for DB sync
    const blankPage = [createPageRef('Sheet 1')];
    setPages(blankPage);
    setStatus('Ready · Sheet 1', 'ok');
  }, [ejLoaded]);

  // Scroll active page sync
  useEffect(() => {
    if (observerRef.current) observerRef.current.disconnect();

    observerRef.current = new IntersectionObserver((entries) => {
      let best: IntersectionObserverEntry | null = null;
      entries.forEach((en) => {
        if (en.isIntersecting && (!best || en.intersectionRatio > best.intersectionRatio)) {
          best = en;
        }
      });
      if (best) {
        const idAttr = (best.target as HTMLElement).dataset.pageId;
        const idx = pages.findIndex(p => String(p.id) === idAttr);
        if (idx > -1 && idx !== activePageIndex) {
          setActivePageIndex(idx);
        }
      }
    }, {
      root: viewportRef.current,
      threshold: [0.25, 0.5, 0.75]
    });

    pages.forEach((p) => {
      const el = document.querySelector(`[data-page-id="${p.id}"]`);
      if (el) observerRef.current?.observe(el);
    });

    return () => {
      observerRef.current?.disconnect();
    };
  }, [pages, activePageIndex]);

  // Check auto pagination
  const rowHasContent = (row: any) => {
    if (!row || !row.cells) return false;
    for (let c = 0; c < row.cells.length; c++) {
      const cell = row.cells[c];
      if (cell && ((cell.value !== undefined && cell.value !== '') || cell.formula)) return true;
    }
    return false;
  };

  useEffect(() => {
    const checkAutoPaginate = () => {
      if (!pages.length) return;
      const lastIdx = pages.length - 1;
      const page = pages[lastIdx];
      if (page.spawnedNext || !page.instance) return;

      const sheet = page.instance.getActiveSheet();
      const rows = sheet.rows || [];
      const rowCount = sheet.rowCount || capacity.rows;
      const fromRow = Math.max(0, rowCount - AUTO_PAGE_MARGIN);

      for (let r = fromRow; r < rowCount; r++) {
        if (rowHasContent(rows[r])) {
          page.spawnedNext = true;
          const n = pages.length + 1;
          const newP = createPageRef(`Sheet ${n}`, createBlankSheetModel(`Sheet ${n}`));
          setPages([...pages, newP]);
          setStatus(`Page ${toRoman(lastIdx + 1)} is filling up — added Sheet ${n} automatically.`, 'warn');
          break;
        }
      }
    };

    const t = setInterval(checkAutoPaginate, 700);
    return () => clearInterval(t);
  }, [pages, capacity]);

  // DB Sync saving/loading
  useEffect(() => {
    if (!ejLoaded || !insuranceClaimId || !referenceNo) return;

    const loadData = async () => {
      try {
        const response = await miscSurveyWizardService.getMarineAssessmentSheet(insuranceClaimId);
        console.log('[MarineAssessment] getMarineAssessmentSheet response:', response);

        if (response.httpStatus === 'OK' && response.data) {
          const { tabData, assessmentPanel } = response.data;

          if (tabData) {
            const { pages: savedPages, zoom: savedZoom, density: savedDensity } = tabData;
            console.log('[MarineAssessment] Loaded tabData pages:', savedPages);
            if (savedZoom !== undefined) setZoom(savedZoom);
            if (savedDensity !== undefined) setDensity(savedDensity);

            if (savedPages && savedPages.length > 0) {
              const reconstructed = savedPages.map((sp: any, idx: number) => {
                const normalized = normalizeWorkbookData(sp.workbook);
                console.log(`[MarineAssessment] Reconstructed page "${sp.name}" normalized:`, normalized);
                return {
                  id: Date.now() + idx,
                  name: sp.name || `Sheet ${idx + 1}`,
                  workbookData: normalized
                };
              });
              setPages(reconstructed);
              setActivePageIndex(0);
            } else {
              setPages([createPageRef('Sheet 1')]);
              setActivePageIndex(0);
            }
          } else {
            setPages([createPageRef('Sheet 1')]);
            setActivePageIndex(0);
          }

          if (assessmentPanel) {
            console.log('[MarineAssessment] Loaded assessmentPanel:', assessmentPanel);
            setCost(assessmentPanel.cost ?? 0.00);
            setInsurance(assessmentPanel.insurance ?? 0.00);
            setFreight(assessmentPanel.freight ?? 0.00);
            setCifBasis((assessmentPanel.valuationBasis as any) ?? 'CIF');
            setValuationPercent(assessmentPanel.valuationPercent ?? 10.00);
            setExcessPercent(assessmentPanel.excessPercent ?? 0.50);
            setMinimumExcess(assessmentPanel.minimumExcess ?? 0.00);
            setOtherDeductibleDesc(assessmentPanel.otherDeductible ?? 'Other deductible ?');
            setOtherDeductible(assessmentPanel.otherDeductibleValue ?? 0.00);
            setCurrency(assessmentPanel.currency ?? 'USD');
            setUsdValue(assessmentPanel.currencyValue ?? 0.00);

            const savedExchangeRate = tabData?.assessmentPanel?.exchangeRate ?? tabData?.exchangeRate ?? (assessmentPanel.valueT ? assessmentPanel.valueInInr / assessmentPanel.valueT : 0.00);
            setExchangeRate(savedExchangeRate);

            setGrossLoss(assessmentPanel.grossLoss ?? 0.00);
            setSalvage(assessmentPanel.salvageValue ?? 0.00);
            setSalvageMethod(assessmentPanel.salvageMethod ?? 'By Quotation');
            setCharges(assessmentPanel.charges ?? 0.00);
            setLossMinMethod(assessmentPanel.chargesMethod ?? 'Loss Minimisation');
            setExcessBasis(assessmentPanel.excessBasis ?? 'As per policy');
          }
          setStatus('Loaded from database.', 'ok');
        } else {
          setPages([createPageRef('Sheet 1')]);
          setActivePageIndex(0);
          setStatus('Ready · Sheet 1 loaded.', 'ok');
        }
      } catch (err) {
        console.error('Failed to load Marine Assessment from database:', err);
        setPages([createPageRef('Sheet 1')]);
        setActivePageIndex(0);
        setStatus('Failed to load from database.', 'warn');
      }
    };

    loadData();
  }, [ejLoaded, insuranceClaimId, referenceNo]);

  // React page handlers
  const handleSave = async () => {
    setStatus('Saving…', 'muted');
    toast.loading("Saving assessment details...", { id: "save" });

    try {
      console.log('[MarineAssessment] pages state during save:', pages);
      const savedPages = await Promise.all(
        pages.map(async (p) => {
          console.log(`[MarineAssessment] Saving page "${p.name}", instance exists:`, !!p.instance);
          if (p.instance) {
            try {
              p.instance.endEdit();
            } catch (err) {
              console.warn('[MarineAssessment] Failed to endEdit:', err);
            }
            const json = await p.instance.saveAsJson();
            console.log(`[MarineAssessment] saveAsJson result for "${p.name}":`, json);
            return {
              name: p.name,
              workbook: json.jsonObject
            };
          }
          console.log(`[MarineAssessment] Using fallback workbookData for "${p.name}":`, p.workbookData);
          return { name: p.name, workbook: p.workbookData };
        })
      );

      const tabData = {
        pages: savedPages,
        zoom,
        density,
        assessmentPanel: {
          exchangeRate,
          usdValue
        }
      };

      const companyGenId = localStorage.getItem('companyGenId') || cattleIntimationDetails?.metaData?.companyGenId || 'admin@allied.co.in';

      const payload = {
        referenceNo,
        cattleIntimationGenId: insuranceClaimId,
        companyGenId,
        tabName: 'Assessment',
        tabData,
        assessmentPanel: {
          cost,
          insurance,
          freight,
          cif: computedValues.baseValue,
          valueT: computedValues.valueT,
          currency,
          currencyValue: usdValue,
          valueInInr: computedValues.valueInINR,
          valuationBasis: cifBasis,
          valuationPercent,
          excessPercent,
          excessAmount: computedValues.excessAmount,
          minimumExcess,
          grossLoss,
          lossValuationBasis: valuationBasisDesc,
          lossValuationValue: computedValues.valuationLoss,
          salvageMethod,
          salvageValue: salvage,
          chargesMethod: lossMinMethod,
          charges,
          excessBasis,
          excessDeduction: computedValues.excessDeduction,
          otherDeductible: otherDeductibleDesc,
          otherDeductibleValue: otherDeductible,
          netAssessment: computedValues.netAssessment,
          metaData: {
            cattleIntimationGenId: insuranceClaimId,
            referenceNo,
            source: cattleIntimationDetails?.metaData?.source || null,
            formVersion: "2.0",
            companyGenId,
            createdBy: null,
            updatedBy: null,
            regCode: null
          }
        }
      };

      console.log('[MarineAssessment] POST payload:', payload);
      await miscSurveyWizardService.saveMarineAssessmentSheet(payload);
      dispatch(incrementStatusRefreshTrigger());

      // Update Redux state with generated PDF base64 for main report compiling
      setTimeout(() => {
        triggerReduxPdfUpdate();
      }, 500);

      setDirty(false);
      setStatus(`Saved · ${claimId} · ${new Date().toLocaleTimeString()}`, 'ok');
      toast.success("Assessment saved successfully!", { id: "save" });
    } catch (err) {
      console.error(err);
      setStatus('Save failed.', 'warn');
      toast.error("Failed to save assessment", { id: "save" });
    }
  };

  const triggerReduxPdfUpdate = async () => {
    setChromeForPrint(true);
    await new Promise((resolve) => setTimeout(resolve, 300));

    try {
      const element = canvasStackRef.current;
      if (!element) return;
      const result = await generatePdfFromElement({
        element,
        scale: 2,
        quality: 0.95,
        margins: { top: 0, right: 0, bottom: 0, left: 0 },
        orientation: 'l',
        format: 'a4',
        enableLogging: false,
        pageBreakSelector: '.sheet-page',
        fitToWidth: true
      });

      dispatch(updateFileBase64({
        page: 'Assessment',
        tab: 'Assessment',
        fileBase64: result.base64,
        fileSizeKB: result.fileSizeKB
      }));
    } catch (err) {
      console.error('Failed to cache PDF base64 to Redux:', err);
    } finally {
      setChromeForPrint(false);
    }
  };

  // Expose generatePdfBase64 ref for parent merges
  useImperativeHandle(ref, () => ({
    generatePdfBase64: async () => {
      setChromeForPrint(true);
      await new Promise((resolve) => setTimeout(resolve, 300));

      try {
        const element = canvasStackRef.current;
        if (!element) throw new Error("Canvas stack element not found");
        const result = await generatePdfFromElement({
          element,
          scale: 2,
          quality: 0.95,
          margins: { top: 0, right: 0, bottom: 0, left: 0 },
          orientation: 'l',
          format: 'a4',
          pageBreakSelector: '.sheet-page',
          fitToWidth: true
        });
        return result.base64;
      } finally {
        setChromeForPrint(false);
      }
    }
  }));

  // Print gridlines/headers setup
  const setChromeForPrint = (hide: boolean) => {
    setIsPrinting(hide);
    pages.forEach((p) => {
      if (p.instance) {
        try {
          const sheet = p.instance.getActiveSheet();
          sheet.showHeaders = !hide;
          sheet.showGridLines = !hide;
          p.instance.refresh();
        } catch (e) { }
      }
    });
  };

  // Print button handler
  const handlePrint = () => {
    setChromeForPrint(true);
    setTimeout(() => {
      window.print();
      setChromeForPrint(false);
    }, 150);
  };

  // Merge/Unmerge handlers
  const handleMerge = () => {
    if (!activePage?.instance) return;
    const sheet = activePage.instance.getActiveSheet();
    if (!sheet.selectedRange) {
      setStatus('Select a range first.', 'warn');
      return;
    }
    activePage.instance.merge(sheet.selectedRange, 'All');
  };

  const handleUnmerge = () => {
    if (!activePage?.instance) return;
    const sheet = activePage.instance.getActiveSheet();
    if (!sheet.selectedRange) {
      setStatus('Select the merged cell first.', 'warn');
      return;
    }
    activePage.instance.unMerge(sheet.selectedRange);
  };

  // Density handlers
  const applyDensity = (newDensity: 'standard' | 'compact' | 'comfortable') => {
    setDensity(newDensity);

    const presets = {
      compact: { rowH: 16, colW: 60 },
      standard: { rowH: 21, colW: 84 },
      comfortable: { rowH: 30, colW: 120 }
    };
    const currentPreset = presets[newDensity];

    pages.forEach((p) => {
      if (p.instance) {
        try {
          const sheet = p.instance.getActiveSheet();

          // Set all rows heights
          for (let r = 0; r < sheet.rowCount; r++) {
            p.instance.setRowHeight(currentPreset.rowH, r);
          }
          // Set all columns widths
          for (let c = 0; c < sheet.colCount; c++) {
            p.instance.setColWidth(currentPreset.colW, c);
          }
        } catch (e) {
          console.error("Error applying density to spreadsheet instance:", e);
        }
      }
    });

    setStatus(`Density changed to ${newDensity}.`, 'warn');
  };

  // Blank Workbook
  const handleNewWorkbook = () => {
    if (pages.some(p => p.instance && p.instance.sheets?.[0]?.rows?.length > 5) && !window.confirm('Start a new blank workbook? Unsaved changes will be lost.')) return;
    const newPages = [createPageRef('Sheet 1')];
    setPages(newPages);
    setActiveSampleName(null);
    setDirty(false);
    setStatus('New blank workbook.', 'muted');
    setTimeout(() => scrollToPage(0, newPages), 80);
  };

  // Cargo template loader
  const handleLoadTemplate = () => {
    if (!activePage) return;
    if (pages.some(p => p.instance && p.instance.sheets?.[0]?.rows?.length > 5) && !window.confirm('Replace active sheet content with standard Cargo Template?')) return;

    const tplCols = 12;
    const tplColW = Math.floor(1075 / tplCols);
    const model = {
      name: activePage.name,
      rowCount: capacity.rows,
      colCount: tplCols,
      columns: buildColumns(tplCols, tplColW),
      rows: [
        { cells: [{ value: 'SURVEYMASTER — MARINE CARGO ASSESSMENT SHEET', colSpan: 12 }] },
        { cells: [{ value: 'Claim No.:' }, { value: '', colSpan: 2 }, { value: 'Vessel / Voyage:' }, { value: '', colSpan: 3 }, { value: 'Survey Date:' }, { value: '', colSpan: 4 }] },
        { cells: [{ value: 'Container No.:' }, { value: '', colSpan: 2 }, { value: 'B/L No.:' }, { value: '', colSpan: 3 }, { value: 'Place of Survey:' }, { value: '', colSpan: 4 }] },
        { cells: [{ value: 'Item No.' }, { value: 'Description of Cargo', colSpan: 3 }, { value: 'Marks & Nos.', colSpan: 2 }, { value: 'Pkgs.' }, { value: 'Condition Observed', colSpan: 2 }, { value: 'Qty Surv.' }, { value: 'Qty Dmg.' }, { value: 'Remarks' }] }
      ]
    };

    // fill 15 data rows
    for (let r = 0; r < 15; r++) {
      (model.rows as any).push({ cells: [{ value: String(r + 1) }] });
    }

    // summary row
    (model.rows as any).push({
      cells: [
        { value: 'Total Packages Surveyed:', colSpan: 3 },
        { formula: '=SUM(G5:G19)', colSpan: 2 },
        { value: 'Total Packages Damaged:', colSpan: 3 },
        { formula: '=SUM(K5:K19)', colSpan: 2 }
      ]
    });

    // surveyor remarks
    (model.rows as any).push({ cells: [{ value: "Surveyor's Remarks / Findings:", colSpan: 12 }] });
    for (let rr = 0; rr < 4; rr++) {
      (model.rows as any).push({ cells: [] });
    }

    // signatures
    (model.rows as any).push({
      cells: [
        { value: 'Surveyed By:', colSpan: 2 },
        { value: '', colSpan: 3 },
        { value: 'Signature:', colSpan: 2 },
        { value: '', colSpan: 2 },
        { value: 'Date:', colSpan: 2 }
      ]
    });

    while (model.rows.length < capacity.rows) {
      (model.rows as any).push({ cells: [] });
    }

    model.rows.forEach((row: any) => {
      row.height = capacity.rowH;
    });

    const updated = [...pages];
    updated[activePageIndex] = {
      id: Date.now() + Math.floor(Math.random() * 1000), // new ID triggers unmount/remount
      name: activePage.name,
      styleKey: 'cargo', // styles applied on mount
      workbookData: normalizeWorkbookData(model)
    };

    setPages(updated);
    setStatus('Template loaded.', 'warn');

    setTimeout(() => {
      scrollToPage(activePageIndex, updated);
    }, 150);
  };

  // Excel Excel JS helpers
  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !(window as any).ej) return;

    setStatus(`Opening ${file.name}…`, 'warn');

    const scratchHost = document.createElement('div');
    scratchHost.style.position = 'fixed';
    scratchHost.style.left = '-9999px';
    scratchHost.style.width = '1200px';
    scratchHost.style.height = '800px';
    document.body.appendChild(scratchHost);

    let scratch: any;

    const safetyTimeout = setTimeout(() => {
      if (document.body.contains(scratchHost)) {
        console.warn('[MarineAssessment] Excel import safety timeout triggered');
        setStatus('Excel import timed out.', 'warn');
        try { scratch.destroy(); } catch (err) { }
        scratchHost.remove();
      }
    }, 20000);

    const finishImport = () => {
      clearTimeout(safetyTimeout);
      console.log('[MarineAssessment] Excel import openComplete event fired');
      let sheetsData = [];
      try {
        sheetsData = JSON.parse(JSON.stringify(scratch.sheets || []));
      } catch (err) { }
      console.log('[MarineAssessment] Extracted sheetsData from imported Excel:', sheetsData);
      try { scratch.destroy(); } catch (err) { }
      if (scratchHost.parentNode) {
        scratchHost.remove();
      }

      if (!sheetsData.length) {
        setStatus('Could not read that file.', 'warn');
        return;
      }

      const cap = capacity;
      let wasClamped = false;
      const newModels: any[] = [];

      sheetsData.forEach((sm: any) => {
        const rows = sm.rows || [];
        if ((sm.colCount || 0) > cap.cols) wasClamped = true;
        const cols = (sm.columns || buildColumns(cap.cols, cap.colW)).slice(0, cap.cols);

        if (rows.length <= cap.rows) {
          newModels.push({ name: sm.name, rowCount: cap.rows, colCount: cap.cols, columns: cols, rows });
        } else {
          for (let start = 0; start < rows.length; start += cap.rows) {
            newModels.push({
              name: sm.name + (start > 0 ? ' (cont.)' : ''),
              rowCount: cap.rows,
              colCount: cap.cols,
              columns: cols,
              rows: rows.slice(start, start + cap.rows)
            });
          }
        }
      });

      const newPages = newModels.map((nm, idx) => ({
        id: Date.now() + idx,
        name: nm.name || `Sheet ${idx + 1}`,
        workbookData: normalizeWorkbookData(nm)
      }));

      console.log('[MarineAssessment] Recreated pages from imported Excel:', newPages);
      setPages(newPages);
      setActivePageIndex(0);
      setStatus(`Imported as ${newModels.length} A4 page${newModels.length > 1 ? 's' : ''}${wasClamped ? ' (extra columns past ' + cap.cols + ' were clamped to fit the fixed page width).' : '.'}`, 'warn');
    };

    scratch = new (window as any).ej.spreadsheet.Spreadsheet({
      allowOpen: true,
      openUrl: "https://document.syncfusion.com/web-services/spreadsheet-editor/api/spreadsheet/open",
      created: () => {
        console.log('[MarineAssessment] Scratch spreadsheet created, opening file:', file.name);
        try {
          scratch.open({ file: file });
        } catch (openErr) {
          console.error('[MarineAssessment] Error during scratch.open():', openErr);
          clearTimeout(safetyTimeout);
          setStatus('Failed to initiate Excel file import.', 'warn');
          try { scratch.destroy(); } catch (err) { }
          if (scratchHost.parentNode) {
            scratchHost.remove();
          }
        }
      },
      openComplete: finishImport,
      openFailure: (args: any) => {
        clearTimeout(safetyTimeout);
        console.error('[MarineAssessment] Excel import openFailure event fired:', args);
        setStatus('Failed to parse Excel file.', 'warn');
        try { scratch.destroy(); } catch (err) { }
        if (scratchHost.parentNode) {
          scratchHost.remove();
        }
      }
    });
    scratch.appendTo(scratchHost);
  };

  const handleExportExcel = async () => {
    if (!(window as any).ej) return;
    setStatus('Preparing Excel export...', 'muted');

    try {
      const combinedSheets = await Promise.all(
        pages.map(async (p) => {
          if (p.instance) {
            try {
              p.instance.endEdit();
            } catch (e) { }
            const json = await p.instance.saveAsJson();
            let target = json.jsonObject;
            if (target && target.Workbook) {
              target = target.Workbook;
            } else if (target && target.workbook) {
              target = target.workbook;
            }
            if (!target || !target.sheets || !target.sheets[0]) {
              throw new Error(`No sheets found in workbook JSON for page: ${p.name}`);
            }
            const sheet = JSON.parse(JSON.stringify(target.sheets[0]));
            sheet.name = (p.name || 'Sheet').replace(/[\\\/\?\*\[\]:]/g, ' ').slice(0, 31);
            return sheet;
          }

          let target = p.workbookData;
          if (target && target.Workbook) {
            target = target.Workbook;
          } else if (target && target.workbook) {
            target = target.workbook;
          }
          return target?.sheets?.[0] || { name: p.name };
        })
      );

      const scratchHost = document.createElement('div');
      scratchHost.style.position = 'fixed';
      scratchHost.style.left = '-9999px';
      scratchHost.style.width = '1200px';
      scratchHost.style.height = '800px';
      document.body.appendChild(scratchHost);

      const scratch = new (window as any).ej.spreadsheet.Spreadsheet({
        allowSave: true,
        saveUrl: "https://document.syncfusion.com/web-services/spreadsheet-editor/api/spreadsheet/save",
        sheets: combinedSheets,
        created: () => {
          const claim = claimId.trim() ? claimId.trim().replace(/[^a-z0-9_-]+/gi, '_') : 'assessment';
          scratch.save({ saveType: 'Xlsx', fileName: claim });
          setStatus('Excel file downloaded.', 'ok');
          setTimeout(() => {
            scratch.destroy();
            scratchHost.remove();
          }, 3000);
        }
      });
      scratch.appendTo(scratchHost);
    } catch (err) {
      console.error(err);
      setStatus('Excel export failed.', 'warn');
    }
  };

  // Add sheet page
  const handleAddNewSheet = () => {
    const n = pages.length + 1;
    const newP = createPageRef(`Sheet ${n}`, createBlankSheetModel(`Sheet ${n}`));
    const updated = [...pages, newP];
    setPages(updated);
    setStatus(`Added Sheet ${n} below the last page.`, 'warn');
    setTimeout(() => scrollToPage(updated.length - 1, updated), 80);
  };

  // Delete sheet page
  const handleDeleteCurrentSheet = () => {
    if (pages.length <= 1) {
      setStatus('Cannot delete the last page.', 'warn');
      return;
    }
    const page = pages[activePageIndex];
    const hasContent = page && page.instance && page.instance.getActiveSheet().rows?.length > 5;
    if (hasContent && !window.confirm(`Delete "${page.name}" and lose all its content?`)) return;

    const updated = pages.filter((_, idx) => idx !== activePageIndex);
    setPages(updated);
    setStatus('Page deleted.', 'warn');
    const nextIdx = Math.min(activePageIndex, updated.length - 1);
    setTimeout(() => scrollToPage(nextIdx, updated), 80);
  };

  // Duplicate sheet page
  const handleDuplicateCurrentSheet = async () => {
    const page = pages[activePageIndex];
    if (!page) return;
    try {
      let duplicatedSheetData = null;
      if (page.instance) {
        try {
          page.instance.endEdit();
        } catch (e) { }
        const json = await page.instance.saveAsJson();
        let target = json.jsonObject;
        if (target && target.Workbook) {
          target = target.Workbook;
        } else if (target && target.workbook) {
          target = target.workbook;
        }
        duplicatedSheetData = target && target.sheets ? target.sheets[0] : null;
      } else {
        let target = page.workbookData;
        if (target && target.Workbook) {
          target = target.Workbook;
        } else if (target && target.workbook) {
          target = target.workbook;
        }
        duplicatedSheetData = target?.sheets?.[0];
      }

      const name = `Sheet ${pages.length + 1}`;
      const newSheet = JSON.parse(JSON.stringify(duplicatedSheetData || createBlankSheetModel(name)));
      newSheet.name = name;

      const insertedPages = [...pages];
      insertedPages.splice(activePageIndex + 1, 0, {
        id: Date.now() + Math.floor(Math.random() * 100),
        name,
        styleKey: page.styleKey,
        workbookData: normalizeWorkbookData(newSheet)
      });
      setPages(insertedPages);
      setStatus(`Duplicated to ${name}.`, 'warn');
      setTimeout(() => scrollToPage(activePageIndex + 1, insertedPages), 80);
    } catch (e) {
      console.error(e);
      setStatus('Failed to duplicate sheet page.', 'warn');
    }
  };

  // Local storage Open Overlay draft lists
  const handleListDrafts = () => {
    const keys = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.indexOf(DRAFT_PREFIX) === 0) keys.push(k);
      }
    } catch (err) { }

    keys.sort((a, b) => {
      return parseInt(b.slice(DRAFT_PREFIX.length), 10) - parseInt(a.slice(DRAFT_PREFIX.length), 10);
    });

    const list = keys.map((k) => {
      const ts = parseInt(k.slice(DRAFT_PREFIX.length), 10);
      let draftClaimId = '';
      try {
        draftClaimId = JSON.parse(localStorage.getItem(k) || '{}').claimId || '';
      } catch (err) { }
      const dateLabel = isNaN(ts) ? 'Saved assessment' : new Date(ts).toLocaleString([], { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' });
      return {
        key: k,
        name: (draftClaimId ? `${draftClaimId} · ` : '') + dateLabel
      };
    });

    setDraftsList(list);
  };

  const handleOpenDraft = (key: string) => {
    let raw = null;
    try {
      raw = localStorage.getItem(key);
    } catch (err) { }
    if (!raw) {
      setStatus('Not found.', 'warn');
      return;
    }
    let data;
    try {
      data = JSON.parse(raw);
    } catch (err) {
      setStatus('Corrupted.', 'warn');
      return;
    }

    setClaimId(data.claimId || '');
    setDensity(data.density || 'standard');
    setZoom(data.zoom || 100);

    const pagesData = data.pages && data.pages.length ? data.pages : [{ name: 'Sheet 1', workbook: null }];
    const reconstructed = pagesData.map((pd: any, idx: number) => ({
      id: Date.now() + idx,
      name: pd.name || 'Sheet',
      styleKey: pd.styleKey,
      workbookData: normalizeWorkbookData(pd.workbook)
    }));

    setPages(reconstructed);
    setDirty(false);
    setStatus('Loaded.', 'ok');
    setIsOpenOverlayOpen(false);
    setTimeout(() => scrollToPage(0, reconstructed), 150);
  };

  const handleDeleteDraft = (e: React.MouseEvent, key: string) => {
    e.stopPropagation();
    if (window.confirm('Delete this draft assessment?')) {
      localStorage.removeItem(key);
      handleListDrafts();
    }
  };

  const handleSaveDraftLocal = () => {
    setStatus('Saving…', 'muted');
    const ts = Date.now();

    Promise.all(pages.map(p => {
      if (p.instance) {
        try {
          p.instance.endEdit();
        } catch (e) { }
        return p.instance.saveAsJson().then((j: any) => ({ name: p.name, styleKey: p.styleKey, workbook: j.jsonObject }));
      }
      return Promise.resolve({ name: p.name, styleKey: p.styleKey, workbook: p.workbookData?.sheets?.[0] });
    })).then((pagesJson) => {
      const payload = {
        savedAt: new Date(ts).toISOString(),
        claimId,
        density,
        zoom,
        pages: pagesJson
      };
      try {
        localStorage.setItem(DRAFT_PREFIX + ts, JSON.stringify(payload));
        setDirty(false);
        setStatus(`Saved · ${claimId} · ${new Date(ts).toLocaleTimeString()}`, 'ok');
      } catch (err) {
        setStatus('Save failed (storage full?).', 'warn');
      }
    }).catch(() => {
      setStatus('Save failed.', 'warn');
    });
  };

  // Samples pickers
  const handleListSamples = () => {
    const list = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.indexOf(SAMPLE_PREFIX) === 0) {
          try {
            const d = JSON.parse(localStorage.getItem(k) || '{}');
            list.push({ key: k, name: d.name || k.slice(SAMPLE_PREFIX.length) });
          } catch (err) { }
        }
      }
    } catch (err) { }
    list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  };

  const loadSample = (key: string, isInitial = false) => {
    let raw = null;
    try { raw = localStorage.getItem(key); } catch (err) { }
    if (!raw) {
      setStatus('Sample not found.', 'warn');
      return;
    }
    let data;
    try { data = JSON.parse(raw); } catch (err) {
      setStatus('Sample data corrupted.', 'warn');
      return;
    }

    if (!isInitial && pages.some(p => p.instance && p.instance.getActiveSheet().rows?.length > 5) && !window.confirm(`Load "${data.name}"? Unsaved changes on the current canvas will be lost.`)) return;

    const pagesData = data.pages && data.pages.length ? data.pages : [{ name: data.name || 'Sheet 1', workbook: null, rawSheet: null }];
    const reconstructed = pagesData.map((pd: any, idx: number) => {
      if (pd.rawSheet) {
        return {
          id: Date.now() + idx,
          name: pd.name || data.name,
          workbookData: normalizeWorkbookData(pd.rawSheet),
          styleKey: pd.styleKey
        };
      } else {
        return {
          id: Date.now() + idx,
          name: pd.name || 'Sheet',
          styleKey: pd.styleKey || (data.name === 'Ceramic Tiles' ? 'ceramicTiles' : undefined),
          workbookData: normalizeWorkbookData(pd.workbook)
        };
      }
    });

    setPages(reconstructed);
    setActiveSampleName(data.name || null);
    setDirty(false);

    if (!isInitial) setStatus(`Loaded sample "${data.name}".`, 'ok');
    setTimeout(() => {
      scrollToPage(0, reconstructed);
    }, 180);
  };

  const handleSaveCurrentAsSample = () => {
    const existing = handleListSamples();
    const name = prompt('Save current assessment as a sample named:', activeSampleName || '');
    if (name === null) return;
    const trimmed = name.trim();
    if (!trimmed) {
      setStatus('Sample name cannot be empty.', 'warn');
      return;
    }
    const key = SAMPLE_PREFIX + trimmed;
    const isNew = !existing.some(s => s.name === trimmed);
    if (isNew && existing.length >= SAMPLE_MAX) {
      setStatus(`Maximum of ${SAMPLE_MAX} sample assessments reached — delete one first.`, 'warn');
      return;
    }

    setStatus('Saving sample…', 'muted');
    Promise.all(pages.map(p => {
      if (p.instance) {
        try {
          p.instance.endEdit();
        } catch (e) { }
        return p.instance.saveAsJson().then((j: any) => ({ name: p.name, styleKey: p.styleKey, workbook: j.jsonObject }));
      }
      return Promise.resolve({ name: p.name, styleKey: p.styleKey, workbook: p.workbookData?.sheets?.[0] });
    })).then((pagesJson) => {
      try {
        localStorage.setItem(key, JSON.stringify({ name: trimmed, savedAt: new Date().toISOString(), pages: pagesJson }));
        setActiveSampleName(trimmed);
        setStatus((isNew ? 'Saved new sample "' : 'Updated sample "') + trimmed + '".', 'ok');
      } catch (err) {
        setStatus('Save failed (storage full?).', 'warn');
      }
    }).catch(() => {
      setStatus('Save failed.', 'warn');
    });
  };

  const handleDeleteSample = (e: React.MouseEvent, s: any) => {
    e.stopPropagation();
    if (window.confirm(`Delete sample "${s.name}"?`)) {
      localStorage.removeItem(s.key);
      if (activeSampleName === s.name) {
        setActiveSampleName(null);
      }
    }
  };

  const scrollToPage = (idx: number, pagesList = pages) => {
    if (idx < 0 || idx >= pagesList.length) return;
    setActivePageIndex(idx);
    const el = document.querySelector(`[data-page-id="${pagesList[idx].id}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Finish rename input
  const finishRename = (idx: number) => {
    if (!renamingVal.trim()) {
      setRenamingIdx(null);
      return;
    }
    const updated = [...pages];
    updated[idx] = {
      ...updated[idx],
      name: renamingVal.trim()
    };
    setPages(updated);
    setRenamingIdx(null);
  };

  const renderAssessmentTable = (isPrint: boolean) => {
    return (
      <table className="sheet" aria-label="Marine Cargo Assessment Sheet">
        <colgroup>
          <col /><col /><col /><col /><col /><col />
          <col className="sep-col" />
          <col /><col /><col /><col /><col />
        </colgroup>
        <tbody>
          <tr>
            <td className="topBlue left-section">Consignment</td>
            <td className="left-section"></td>
            <td className="topCream left-section">Amount</td>
            <td className="left-section"></td>
            <td colSpan={2} className="basisHead left-section">Basis of Valuation</td>

            <td className="sep-col"></td>
            <td className="right-section"></td>
            <td colSpan={2} className="topPeach right-section">Gross Loss after all discounts</td>
            <td className="colon right-section">:</td>
            <td className={`resultBlue right-section ${flash ? 'flash' : ''}`} data-tooltip="Enter gross loss amount">
              {isPrint ? (
                <span>{formatIndian(grossLoss)}</span>
              ) : (
                <input
                  id="grossLoss"
                  className="inputLike inputRight"
                  value={grossLoss}
                  onChange={(e) => setGrossLoss(parseNum(e.target.value))}
                  aria-label="Gross Loss after all discounts"
                  autoComplete="off"
                  inputMode="decimal"
                />
              )}
            </td>
          </tr>
          <tr>
            <td className="label left-section">[C] Cost</td>
            <td className="colon left-section">:</td>
            <td className="valBox left-section">
              {isPrint ? (
                <span>{formatIndian(cost)}</span>
              ) : (
                <input
                  id="cost"
                  className="inputLike inputRight"
                  value={cost}
                  onChange={(e) => setCost(parseNum(e.target.value))}
                  aria-label="Cost amount"
                  autoComplete="off"
                  inputMode="decimal"
                />
              )}
            </td>
            <td className="left-section"></td>
            <td className="basisBlue rightText left-section" style={{ paddingRight: '4px' }}>
              {isPrint ? (
                <span>{cifBasis} +</span>
              ) : (
                <>
                  <select
                    id="cifBasis"
                    className="cif-basis-select"
                    value={cifBasis}
                    onChange={(e) => setCifBasis(e.target.value as any)}
                    aria-label="CIF basis selection"
                  >
                    <option value="C">C</option>
                    <option value="CI">CI</option>
                    <option value="CIF">CIF</option>
                  </select>
                  <span style={{ fontWeight: 700 }}>+</span>
                </>
              )}
            </td>
            <td className="basisBlue left-section">
              {isPrint ? (
                <span>{valuationPercent}%</span>
              ) : (
                <div className="pctWrap">
                  <input
                    id="valuationPercent"
                    className="inputLike inputLeft"
                    value={valuationPercent}
                    onChange={(e) => setValuationPercent(parseNum(e.target.value))}
                    aria-label="Valuation uplift percentage"
                    autoComplete="off"
                    inputMode="decimal"
                  />
                  <span className="pctSign">%</span>
                </div>
              )}
            </td>
            <td className="sep-col"></td>
            <td className="right-section"></td>
            <td className="label right-section">Valuation</td>
            <td className="smallItalic centerText right-section">
              {isPrint ? (
                <span>{valuationBasisDesc}</span>
              ) : (
                <input
                  id="valuationBasisDesc"
                  className="editableBasis"
                  value={valuationBasisDesc}
                  onChange={(e) => setValuationBasisDesc(e.target.value)}
                  aria-label="Valuation basis description"
                  autoComplete="off"
                />
              )}
            </td>
            <td className="colon right-section">:</td>
            <td id="valuationLoss" className={`resultBlue right-section ${flash ? 'flash' : ''}`} data-tooltip="Gross Loss × (1 + Valuation %)">
              {formatIndian(computedValues.valuationLoss)}
            </td>
          </tr>
          <tr>
            <td className="label left-section">[I] Insurance</td>
            <td className="colon left-section">:</td>
            <td className="valBox left-section">
              {isPrint ? (
                <span>{formatIndian(insurance)}</span>
              ) : (
                <input
                  id="insurance"
                  className="inputLike inputRight"
                  value={insurance}
                  onChange={(e) => setInsurance(parseNum(e.target.value))}
                  aria-label="Insurance amount"
                  autoComplete="off"
                  inputMode="decimal"
                />
              )}
            </td>
            <td className="left-section"></td>
            <td colSpan={2} className="basisBlack centerText left-section"># Excess clause</td>
            <td className="sep-col"></td>
            <td className="iconCell redIcon right-section">[−]</td>
            <td className="goldText right-section">Salvage Value</td>
            <td className="smallItalic centerText right-section">
              {isPrint ? (
                <span>{salvageMethod}</span>
              ) : (
                <select
                  id="salvageMethod"
                  value={salvageMethod}
                  onChange={(e) => setSalvageMethod(e.target.value)}
                  aria-label="Salvage method"
                >
                  <option value="By Quotation">By Quotation</option>
                  <option value="By Auction">By Auction</option>
                  <option value="By Claimant">By Claimant</option>
                  <option value="By Others">By Others</option>
                </select>
              )}
            </td>
            <td className="colon right-section">:</td>
            <td className="resultGold right-section">
              {isPrint ? (
                <span>{formatIndian(salvage)}</span>
              ) : (
                <input
                  id="salvage"
                  className="inputLike inputRight"
                  value={salvage}
                  onChange={(e) => setSalvage(parseNum(e.target.value))}
                  aria-label="Salvage value"
                  autoComplete="off"
                  inputMode="decimal"
                />
              )}
            </td>
          </tr>
          <tr>
            <td className="label left-section">[F] Freight</td>
            <td className="colon left-section">:</td>
            <td className="valBox left-section">
              {isPrint ? (
                <span>{formatIndian(freight)}</span>
              ) : (
                <input
                  id="freight"
                  className="inputLike inputRight"
                  value={freight}
                  onChange={(e) => setFreight(parseNum(e.target.value))}
                  aria-label="Freight amount"
                  autoComplete="off"
                  inputMode="decimal"
                />
              )}
            </td>
            <td className="left-section"></td>
            <td className="basisBlue rightText left-section">@</td>
            <td className="basisRed left-section">
              {isPrint ? (
                <span>{excessPercent}%</span>
              ) : (
                <div className="pctWrap">
                  <input
                    id="excessPercent"
                    className="inputLike inputLeft redText"
                    value={excessPercent}
                    onChange={(e) => setExcessPercent(parseNum(e.target.value))}
                    aria-label="Excess percentage"
                    autoComplete="off"
                    inputMode="decimal"
                  />
                  <span className="pctSign redText">%</span>
                </div>
              )}
            </td>
            <td className="sep-col"></td>
            <td className="iconCell greenIcon right-section">[+]</td>
            <td className="greenText right-section">Charges</td>
            <td className="smallItalic centerText right-section">
              {isPrint ? (
                <span>{lossMinMethod}</span>
              ) : (
                <select
                  id="lossMinMethod"
                  value={lossMinMethod}
                  onChange={(e) => setLossMinMethod(e.target.value)}
                  aria-label="Loss minimisation method"
                >
                  <option value="Loss Minimisation">Loss Minimisation</option>
                  <option value="Sue &amp; Labour">Sue &amp; Labour</option>
                  <option value="Fwd. Charges (ICC/12)">Fwd. Charges (ICC/12)</option>
                  <option value="Minimizing Loss ITC/9">Minimizing Loss ITC/9</option>
                </select>
              )}
            </td>
            <td className="colon right-section">:</td>
            <td className="resultGreen right-section">
              {isPrint ? (
                <span>{formatIndian(charges)}</span>
              ) : (
                <input
                  id="charges"
                  className="inputLike inputRight"
                  value={charges}
                  onChange={(e) => setCharges(parseNum(e.target.value))}
                  aria-label="Loss minimisation charges"
                  autoComplete="off"
                  inputMode="decimal"
                />
              )}
            </td>
          </tr>
          <tr>
            <td className="label left-section">CIF</td>
            <td className="colon left-section">:</td>
            <td id="cif" className={`resultBlue left-section ${flash ? 'flash' : ''}`} data-tooltip="Cost + Insurance + Freight (depending on basis)">
              {formatIndian(computedValues.baseValue)}
            </td>
            <td className="left-section"></td>
            <td colSpan={2} id="excessAmountDisplay" className={`basisRed centerText redText left-section ${flash ? 'flash' : ''}`} data-tooltip="Value(T) × Excess %">
              {formatIndian(computedValues.excessAmount)}
            </td>
            <td className="sep-col"></td>
            <td className="iconCell redIcon right-section">[−]</td>
            <td className="redText right-section">Excess</td>
            <td className="smallItalic centerText right-section">
              {isPrint ? (
                <span>{excessBasis}</span>
              ) : (
                <select
                  id="excessBasis"
                  value={excessBasis}
                  onChange={(e) => setExcessBasis(e.target.value)}
                  aria-label="Excess basis"
                >
                  <option value="As per policy">As per policy</option>
                  <option value="Express clause">Express clause</option>
                  <option value="By SLA">By SLA</option>
                  <option value="Others">Others</option>
                </select>
              )}
            </td>
            <td className="colon right-section">:</td>
            <td id="excessDeduction" className={`resultRed right-section ${flash ? 'flash' : ''}`} data-tooltip="Max(Excess Amount, Minimum Excess)">
              {formatIndian(computedValues.excessDeduction)}
            </td>
          </tr>
          <tr>
            <td className="label left-section">Value (T)</td>
            <td className="colon left-section">:</td>
            <td id="valueT" className={`resultBlue left-section ${flash ? 'flash' : ''}`} data-tooltip="CIF × (1 + Valuation %)">
              {formatIndian(computedValues.valueT)}
            </td>
            <td className="left-section"></td>
            <td colSpan={2} className="basisRed centerText redText left-section">
              {isPrint ? (
                <span>Min {formatIndian(minimumExcess)}</span>
              ) : (
                <div className="minWrap">
                  <span>Min</span>
                  <input
                    id="minimumExcess"
                    className="inputLike inputLeft redText"
                    value={minimumExcess}
                    onChange={(e) => setMinimumExcess(parseNum(e.target.value))}
                    aria-label="Minimum excess amount"
                    autoComplete="off"
                    inputMode="decimal"
                  />
                </div>
              )}
            </td>
            <td className="sep-col"></td>
            <td className="iconCell right-section">[+/−]</td>
            <td colSpan={2} className="smallItalic centerText right-section">
              {isPrint ? (
                <span>{otherDeductibleDesc}</span>
              ) : (
                <input
                  id="otherDeductibleDesc"
                  className="editableBasis"
                  value={otherDeductibleDesc}
                  onChange={(e) => setOtherDeductibleDesc(e.target.value)}
                  aria-label="Other deductible description"
                  autoComplete="off"
                  style={{ textAlign: 'center' }}
                />
              )}
            </td>
            <td className="colon right-section">:</td>
            <td className="resultBlue right-section">
              {isPrint ? (
                <span>{formatIndian(otherDeductible)}</span>
              ) : (
                <input
                  id="otherDeductible"
                  className="inputLike inputRight"
                  value={otherDeductible}
                  onChange={(e) => setOtherDeductible(parseNum(e.target.value))}
                  aria-label="Other deductible amount"
                  autoComplete="off"
                  inputMode="decimal"
                />
              )}
            </td>
          </tr>
          <tr>
            <td className="label left-section">Value in INR</td>
            <td className="colon left-section">:</td>
            <td className="centerText left-section" style={{ padding: '0 4px' }}>
              {isPrint ? (
                <span>{currency} {formatIndian(usdValue)}</span>
              ) : (
                <div className="fxWrap">
                  <select
                    id="currencySelect"
                    className="currency-select"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    aria-label="Select currency"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="AED">AED</option>
                    <option value="RUB">RUB</option>
                    <option value="CNY">CNY</option>
                    <option value="JPY">JPY</option>
                  </select>
                  <input
                    id="usdValue"
                    className="inputLike inputRight"
                    value={usdValue}
                    onChange={(e) => setUsdValue(parseNum(e.target.value))}
                    style={{ width: '60px' }}
                    aria-label="Currency amount"
                    autoComplete="off"
                    inputMode="decimal"
                  />
                </div>
              )}
            </td>
            <td className="centerText left-section" style={{ padding: '0 4px' }}>
              {isPrint ? (
                <span>Ex. Rate: {exchangeRate}</span>
              ) : (
                <input
                  id="exchangeRate"
                  className="fxInputSolo"
                  value={exchangeRate}
                  onChange={(e) => setExchangeRate(parseNum(e.target.value))}
                  aria-label="Exchange rate"
                  autoComplete="off"
                  inputMode="decimal"
                />
              )}
            </td>
            <td colSpan={2} id="valueInINR" className={`resultInr left-section ${flash ? 'flash' : ''}`} data-tooltip="Value(T) × Exchange Rate">
              {formatIndian(computedValues.valueInINR)}
            </td>
            <td className="sep-col"></td>
            <td className="right-section"></td>
            <td colSpan={2} className="label right-section" style={{ textAlign: 'right', paddingRight: '12px' }}>
              Net Assessment
            </td>
            <td className="right-section"></td>
            <td id="netAssessment" className={`netCell right-section ${pulse ? 'pulse' : ''}`} data-tooltip="Valuation Loss − Salvage + Charges − Excess − Other Deductible">
              {formatIndian(computedValues.netAssessment)}
            </td>
          </tr>
        </tbody>
      </table>
    );
  };

  return (
    <div className="relative flex flex-col h-full w-full bg-[#dde2e6] text-[#152230] overflow-hidden select-none font-sans">

      {/* HTML template stylesheet rules fully ported */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

          :root{
            --navy-900:#0a1f33; --navy-800:#102c47; --navy-700:#1b3f5e;
            --brass:#c08a3e; --brass-light:#e6c685; --brass-dark:#8f6526;
            --paper:#fbfaf5; --desk:#dde2e6; --line:#d6dde1; --line-strong:#aab8bf;
            --ink:#152230; --muted:#5c6b75; --ok:#2f7d5b; --warn:#a8552c; --head-bg:#eef1f2;
            --toolbar-height: 80px; --tabsbar-top: 80px;
          }

          .toolbar-wrapper{position:sticky;top:0;z-index:40;}
          .toolbar{background:var(--navy-900);border-bottom:2px solid var(--brass-dark);}
          .toolbar-row{display:flex;align-items:center;gap:14px;padding:8px 16px;flex-wrap:wrap;}
          .brand{display:flex;align-items:center;gap:9px;margin-right:6px;}
          .brand-text{display:flex;flex-direction:column;line-height:1.05;}
          .brand-text .name{font-weight:700;font-size:14px;letter-spacing:.04em;color:#fff;}
          .claim-id-input{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.22);color:#fff;border-radius:4px;padding:6px 9px;font-size:12.5px;width:140px;}
          .claim-id-input::placeholder{color:#7e8e98;}
          .claim-id-input:focus{outline:none;border-color:var(--brass);background:rgba(255,255,255,.13);}
          .field{display:flex;align-items:center;gap:6px;}
          .field label{font-size:10.5px;color:#aebdc7;text-transform:uppercase;letter-spacing:.07em;}
          .field input{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.22);color:#fff;border-radius:4px;padding:5px 8px;font-size:12.5px;width:130px;}
          .field input::placeholder{color:#7e8e98;}
          .field input:focus{outline:none;border-color:var(--brass);background:rgba(255,255,255,.13);}
          .sep{width:1px;height:22px;background:rgba(255,255,255,.16);margin:0 2px;}
          .btn{display:inline-flex;align-items:center;gap:6px;background:transparent;border:1px solid rgba(255,255,255,.25);color:#eef1f2;border-radius:5px;padding:6px 10px;font-size:12px;font-weight:500;transition:background .12s,border-color .12s;white-space:nowrap;cursor:pointer;}
          .btn:hover{background:rgba(255,255,255,.10);border-color:rgba(255,255,255,.4);}
          .btn:active{background:rgba(255,255,255,.18);}
          .btn.primary{background:var(--brass);border-color:var(--brass);color:#26190a;font-weight:600;}
          .btn.primary:hover{background:var(--brass-light);}
          .btn.ghost{border-color:transparent;color:#c9d3da;}
          .btn.ghost:hover{background:rgba(255,255,255,.08);}
          .btn.icon-only{padding:6px 8px;gap:0;}
          .btn.icon-only svg{width:16px;height:16px;fill:currentColor;stroke:currentColor;}
          .seg{display:flex;border:1px solid rgba(255,255,255,.25);border-radius:5px;overflow:hidden;}
          .seg button{background:transparent;border:none;color:#cfd8dd;padding:6px 11px;font-size:12px;font-weight:500;cursor:pointer;}
          .seg button.active{background:var(--brass);color:#26190a;font-weight:600;}
          .seg button+button{border-left:1px solid rgba(255,255,255,.2);}
          .page-size-pill{background:rgba(192,138,62,.18);border:1px solid rgba(192,138,62,.5);color:var(--brass-light);font-size:11.5px;font-weight:600;padding:4px 9px;border-radius:5px;white-space:nowrap;}
          .toolbar-row.secondary{padding-top:0;padding-bottom:9px;background:var(--navy-800);}
          .toolbar-right{display:flex;align-items:center;gap:10px;margin-left:auto;}
          .statuspill{font-size:11.5px;color:#aebdc7;padding:5px 10px;border-radius:12px;background:rgba(255,255,255,.06);display:flex;align-items:center;gap:6px;}
          .statuspill .dot{width:6px;height:6px;border-radius:50%;background:#7c8a93;}
          .statuspill.ok .dot{background:var(--ok);}
          .statuspill.warn .dot{background:#e0a05a;}
          .statuspill.muted .dot{background:#7c8a93;}
          .zoom-control{display:flex;align-items:center;gap:6px;margin-left:8px;}
          .zoom-btn{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.22);color:#cfd8dd;border-radius:4px;padding:4px 8px;font-size:13px;line-height:1;cursor:pointer;}
          .zoom-btn:hover{background:rgba(255,255,255,.15);}
          .zoom-value{color:#cfd8dd;font-size:12px;min-width:40px;text-align:center;}
          .print-options{display:flex;align-items:center;gap:8px;margin-left:8px;}
          .print-options label{font-size:11px;color:#cfd8dd;display:flex;align-items:center;gap:4px;cursor:pointer;}
          .print-options input[type="checkbox"]{accent-color:var(--brass);}

          /* ── Sticky sheet-tabs bar ── */
          .sheet-tabs-bar{position:sticky;top:var(--tabsbar-top);z-index:32;background:var(--desk);border-bottom:1px solid var(--line-strong);display:flex;align-items:center;justify-content:space-between;padding:7px 16px;gap:12px;}
          .sheet-tabs-list{display:flex;align-items:center;gap:2px;overflow-x:auto;flex:1;}
          .sheet-tab{padding:4px 11px;font-size:12px;font-weight:500;background:#fff;border:1px solid var(--line);color:var(--muted);border-radius:5px;white-space:nowrap;cursor:pointer;position:relative;transition:background .12s,border-color .12s,color .12s;}
          .sheet-tab.active{background:rgba(192,138,62,0.16);color:var(--ink);font-weight:600;border-color:var(--brass);}
          .sheet-tab:hover:not(.active){background:var(--head-bg);}
          .sheet-tab .edit-input{position:absolute;inset:0;border:1px solid var(--brass);font-size:12px;font-family:inherit;text-align:center;outline:none;background:#fff;border-radius:5px;display:none;}
          .sheet-tab.editing .edit-input{display:block;}
          .sheet-tab.editing span{display:none;}
          .sheet-tab-actions{display:flex;align-items:center;gap:4px;flex:none;}
          .sheet-tab-actions button{background:#fff;border:1px solid var(--line);font-size:14px;color:var(--muted);cursor:pointer;padding:4px 8px;line-height:1;border-radius:5px;transition:background .12s,color .12s,border-color .12s;}
          .sheet-tab-actions button:hover{background:var(--head-bg);color:var(--ink);border-color:var(--line-strong);}

          /* ── Viewport & multi-page canvas ── */
          .viewport{flex:1;display:flex;align-items:flex-start;justify-content:center;padding:28px 16px 60px;overflow:auto;min-height:0;height:calc(100vh - 120px);}
          .canvas-stack{display:flex;flex-direction:column;align-items:center;gap:30px;}
          .sheet-page{display:flex;flex-direction:column;gap:6px;scroll-margin-top:calc(var(--tabsbar-top) + 14px);}
          .page-chip{font-size:10.5px;color:var(--muted);font-weight:600;letter-spacing:.06em;text-transform:uppercase;text-align:left;width:100%;font-family:'IBM Plex Mono',monospace;}
          .page-chip b{color:var(--brass-dark);}
          .sheet-frame{background:var(--paper);position:relative;box-shadow:0 1px 2px rgba(11,34,54,.08),0 22px 44px -10px rgba(11,34,54,.28);padding:5mm 2mm;display:flex;flex-direction:column;width:297mm;height:210mm;}
          .sheet-host{position:relative;flex:1 1 auto;min-height:0;height:100%;}
          .sheet-host>div{position:absolute;inset:0;}
          .sheet-host .boot-label{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:11.5px;font-family:'IBM Plex Mono',monospace;pointer-events:none;}

          /* ── Backdrop overlay ── */
          .overlay-backdrop{position:fixed;inset:0;background:rgba(18,30,50,0.28);z-index:48;opacity:0;pointer-events:none;transition:opacity 0.4s cubic-bezier(0.4,0,0.2,1);}

          /* ── Assessment slider panel ── */
          .assessment-panel{position:fixed;bottom:47px;left:50%;transform:translate(-50%,100%);width:calc(100% - 24px);max-width:11.69in;background:#ffffff;border-radius:18px 18px 0 0;box-shadow:0 -10px 40px rgba(15,40,70,.14),0 -2px 8px rgba(15,40,70,.06);z-index:49;transition:transform 0.42s cubic-bezier(0.4,0,0.15,1);display:flex;flex-direction:column;border:1px solid #dce1e8;border-bottom:none;}
          .assessment-panel.open{transform:translate(-50%,0);}
          .panel-handle{width:44px;height:5px;background:#ccd3dd;border-radius:3px;margin:10px auto 6px;flex-shrink:0;cursor:ns-resize;opacity:0.7;transition:opacity .2s,background .2s;}
          .panel-handle:hover{opacity:1;background:#b0b9c5;}
          .assessment-panel .scroll-container{overflow-x:auto;overflow-y:hidden;flex:1;width:100%;-webkit-overflow-scrolling:touch;background:#fff;padding:0;min-height:0;}
          .assessment-panel .scroll-container::-webkit-scrollbar{height:6px;}
          .assessment-panel .scroll-container::-webkit-scrollbar-track{background:#eef1f5;border-radius:3px;margin:0 8px;}
          .assessment-panel .scroll-container::-webkit-scrollbar-thumb{background:#c4cdd8;border-radius:3px;}
          .assessment-panel .wrap{width:auto;margin:0 auto;padding:2px 8px 8px;display:flex;align-items:center;min-height:0;}
          table.sheet{width:auto;border-collapse:collapse;table-layout:auto;background:#ffffff;}
          .sheet td{border:1px solid #d8dde5;height:23px;padding:0 4px;vertical-align:middle;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13.5px;line-height:1.2;transition:background-color 0.18s ease;}
          .sheet tr:hover td:not(.topBlue):not(.topCream):not(.topPeach){background-color:rgba(15,40,70,0.016);}
          .sheet td.left-section,.sheet td.right-section{background-color:#f7f9fc;}
          .sheet td.sep-col{background-color:#ffffff;border-left:2px solid #e2e6ed;border-right:2px solid #e2e6ed;width:98px;min-width:98px;}
          .sheet tr:hover td.left-section:not(.topBlue):not(.topCream):not(.topPeach),
          .sheet tr:hover td.right-section:not(.topBlue):not(.topCream):not(.topPeach){background-color:rgba(15,40,70,0.026);}
          .topBlue{background:linear-gradient(135deg,#3ec0f0,#2ba3d1);font-weight:700;font-size:16px;color:#000;text-align:left;padding-left:10px;border-color:#228db3;height:26px;}
          .topCream{background:linear-gradient(135deg,#fbedd2,#f3dfb6);font-weight:700;font-size:16px;color:#000;text-align:center;border-color:#dccbaa;height:26px;}
          .topPeach{background:linear-gradient(135deg,#fdebe0,#f9d9c8);font-weight:700;font-size:16px;color:#000;text-align:right;padding-right:12px;border-color:#e8d0c0;height:26px;}
          .label{font-weight:700;font-size:14px;color:#2d3a4a;background:#fff;padding-left:10px;}
          .colon{text-align:center;font-weight:700;font-size:16px;color:#1f2a38;padding:0 2px !important;}
          .valBox{background:#fff9c4;font-weight:700;color:#0b2f8a;font-size:16px;text-align:right;padding-right:6px !important;}
          .resultBlue,.resultRed,.resultGreen,.resultGold,.resultInr,.netCell{color:#9ba4b5;font-weight:700;font-size:16px;text-align:right;padding-right:6px !important;transition:color 0.2s,background-color 0.3s;}
          .resultInr{text-align:center;padding:0 4px !important;}
          .basisHead{font-style:italic;font-size:14px;text-align:center;border:2px solid #111 !important;background:#fff;font-weight:700;}
          .basisBlue,.basisBlack{border:2px solid #1f3d78 !important;font-weight:700;font-size:14px;background:#fff;}
          .basisRed{border:2px solid #c00 !important;font-weight:700;font-size:14px;background:#fff;}
          .rightText{text-align:right;padding-right:8px;}
          .centerText{text-align:center;}
          .greenText{color:#2d7a2a;font-weight:700;}
          .redText{color:#c00;font-weight:700;}
          .goldText{color:#8a6d00;font-weight:700;}
          .smallItalic{font-style:italic;color:#3d4a5a;font-size:11.5px;}
          .inputLike{width:100%;height:100%;border:0;outline:none;background:transparent;font:inherit;font-weight:700;padding:0;margin:0;border-radius:2px;transition:background-color .15s,box-shadow .15s,color .15s;color:#9ba4b5;}
          .inputLike:focus{background-color:rgba(52,180,230,.10);box-shadow:inset 0 0 0 2px #34b4e6;border-radius:3px;color:#0b2f8a;}
          .inputLike:hover:not(:focus){background-color:rgba(0,0,0,.022);}
          .inputRight{text-align:right;} .inputLeft{text-align:left;}
          .pctWrap{display:flex;align-items:center;justify-content:flex-start;gap:2px;width:100%;}
          .pctWrap input{width:52px;text-align:left;}
          .pctSign{font-weight:700;user-select:none;}
          .iconCell{border:2px solid #1f3d78 !important;text-align:center;font-weight:700;font-size:17px;background:#fff;user-select:none;color:#1f3d78;}
          .iconCell.greenIcon{border-color:#2d7a2a !important;color:#2d7a2a;}
          .iconCell.redIcon{border-color:#c00 !important;color:#c00;}
          .minWrap{display:flex;align-items:center;justify-content:center;gap:4px;width:100%;}
          .minWrap input{width:76px;text-align:left;}
          .netCell{background:#fff8e1;font-weight:700;font-size:18px;text-align:right;padding-right:8px !important;transition:background-color .35s,transform .2s;border:2px solid #d4a017 !important;}
          .sheet select.currency-select,.sheet select.cif-basis-select{width:auto;height:100%;border:none;background:transparent;font:inherit;font-weight:700;font-size:14px;color:#1f2a38;padding:0 18px 0 4px;-webkit-appearance:none;-moz-appearance:none;appearance:none;cursor:pointer;outline:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'%3E%3Cpath d='M5 7L1 3h8z' fill='%235a6a7a'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 4px center;background-size:8px;}
          .sheet select{width:100%;height:100%;border:none;background:transparent;font:inherit;font-weight:700;font-size:12.5px;color:#2d3a4a;padding:0 4px;-webkit-appearance:none;-moz-appearance:none;appearance:none;cursor:pointer;outline:none;text-align:center;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'%3E%3Cpath d='M5 7L1 3h8z' fill='%235a6a7a'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 4px center;padding-right:18px;}
          .editableBasis{width:100%;height:100%;border:0;outline:none;background:transparent;font:inherit;font-size:12.5px;font-weight:700;color:#2d3a4a;text-align:center;padding:0 4px;border-radius:3px;}
          .editableBasis:focus{background-color:rgba(52,180,230,.07);box-shadow:inset 0 0 0 2px #34b4e6;}
          .fxWrap{display:flex;align-items:center;justify-content:center;gap:4px;width:100%;}
          .fxWrap select{width:auto;min-width:52px;height:100%;border:none;background:transparent;font-weight:700;font-size:13.5px;color:#1f2a38;padding-right:18px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'%3E%3Cpath d='M5 7L1 3h8z' fill='%235a6a7a'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 4px center;-webkit-appearance:none;-moz-appearance:none;appearance:none;}
          .fxWrap input{width:60px;text-align:right;font-weight:700;font-size:14.5px;color:#9ba4b5;background:transparent;border:0;outline:none;padding:0 2px;font-family:inherit;}
          .fxWrap input:focus,.fxInputSolo:focus{background:rgba(52,180,230,.07);border-radius:3px;box-shadow:inset 0 0 0 2px #34b4e6;color:#0b2f8a;}
          .fxInputSolo{width:60px;text-align:right;font-weight:700;font-size:14.5px;color:#9ba4b5;background:transparent;border:0;outline:none;padding:0 2px;font-family:inherit;border-radius:3px;}
          [data-tooltip]{position:relative;cursor:default;}
          [data-tooltip]:hover::after{content:attr(data-tooltip);position:absolute;bottom:calc(100% + 6px);left:50%;transform:translateX(-50%);background:#1e2a36;color:#fff;padding:4px 10px;border-radius:5px;font-size:11.5px;font-weight:400;white-space:nowrap;z-index:1000;pointer-events:none;box-shadow:0 3px 10px rgba(0,0,0,.22);}
          @keyframes netPulse{0%{background-color:#fff8e1;transform:scale(1)}35%{background-color:#ffe680;transform:scale(1.06)}100%{background-color:#fff8e1;transform:scale(1)}}
          .netCell.pulse{animation:netPulse .55s ease-out;}
          @keyframes subtleFlash{0%{filter:brightness(1)}50%{filter:brightness(1.15)}100%{filter:brightness(1)}}
          .resultBlue.flash,.resultRed.flash,.resultGreen.flash,.resultGold.flash,.resultInr.flash{animation:subtleFlash .4s ease-out;}

          /* ── Footer status bar ── */
          .statusbar{position:fixed;bottom:0;left:0;right:0;background:#f9f3d9;border-top:1px solid var(--line-strong);display:flex;align-items:center;height:47px;padding:0 16px;font-size:12px;color:var(--ink);z-index:50;}
          .statusbar .footer-left{flex:0 0 auto;display:flex;align-items:center;gap:8px;min-width:160px;}
          .statusbar .footer-center{flex:1;display:flex;justify-content:center;}
          .statusbar .footer-right{flex:0 0 auto;display:flex;align-items:center;gap:10px;}
          .footer-btn-blue{background:var(--navy-800);color:#fff;border:1px solid var(--navy-700);border-radius:6px;padding:6px 16px;font-size:12.5px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:8px;white-space:nowrap;transition:background .12s,border-color .12s;}
          .footer-btn-blue:hover{background:var(--navy-700);border-color:var(--brass);}
          .footer-btn-blue.active{background:var(--brass);color:#26190a;border-color:var(--brass-dark);}
          .chevron{display:inline-block;transition:transform .35s ease;font-size:11px;line-height:1;}
          .footer-btn-save{background:var(--brass);color:#26190a;border:none;border-radius:6px;padding:6px 16px;font-size:12.5px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px;white-space:nowrap;transition:background .12s;}
          .footer-btn-save:hover{background:var(--brass-light);}
          .dims-text b{font-weight:700;}
          .sample-dropdown{position:relative;}
          .footer-btn-sample{background:var(--navy-800);color:#fff;border:1px solid var(--navy-700);border-radius:6px;padding:6px 14px;font-size:12.5px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:8px;white-space:nowrap;transition:background .12s,border-color .12s;}
          .footer-btn-sample:hover{background:var(--navy-700);border-color:var(--brass);}
          .sample-dropdown.open .footer-btn-sample{background:var(--brass);color:#26190a;border-color:var(--brass-dark);}
          .chevron-up{display:inline-block;font-size:11px;line-height:1;transition:transform .2s ease;}
          .sample-dropdown.open .chevron-up{transform:rotate(180deg);}
          .sample-menu{display:none;position:absolute;bottom:calc(100% + 8px);left:0;width:260px;max-height:320px;overflow-y:auto;background:#fff;border:1px solid var(--line-strong);border-radius:8px;box-shadow:0 -10px 30px rgba(11,34,54,.22);z-index:60;padding:6px;}
          .sample-dropdown.open .sample-menu{display:block;}
          .sample-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:5px;cursor:pointer;font-size:12.5px;color:var(--ink);}
          .sample-row:hover{background:var(--head-bg);}
          .sample-row.active{background:rgba(192,138,62,.16);font-weight:600;}
          .sample-row-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
          .sample-del-btn{background:none;border:none;color:var(--muted);font-size:13px;cursor:pointer;padding:2px 4px;opacity:.6;flex:none;}
          .sample-del-btn:hover{opacity:1;color:var(--warn);}
          .sample-sep{height:1px;background:var(--line);margin:6px 2px;}
          .sample-save-row{display:block;width:100%;text-align:left;background:none;border:none;padding:8px 10px;border-radius:5px;cursor:pointer;font-size:12.5px;font-weight:600;color:var(--navy-800);}
          .sample-save-row:hover{background:var(--head-bg);}
          .sample-count-note{padding:4px 10px 2px;font-size:10.5px;color:var(--muted);text-align:right;}
          .sample-empty{padding:14px 10px;text-align:center;color:var(--muted);font-size:12px;}
          .page-indicator{display:flex;align-items:center;gap:2px;background:#fff;border:1px solid var(--line-strong);border-radius:7px;padding:3px;font-size:12px;color:var(--ink);}
          .page-indicator button{background:none;border:none;color:var(--muted);font-size:14px;padding:4px 7px;border-radius:5px;cursor:pointer;line-height:1;transition:background .12s,color .12s;}
          .page-indicator button:hover:not(:disabled){background:var(--head-bg);color:var(--ink);}
          .page-indicator button:disabled{opacity:.3;cursor:not-allowed;}
          .page-indicator .page-label{font-family:'IBM Plex Mono',monospace;font-weight:700;padding:0 4px;white-space:nowrap;color:var(--navy-800);}
          .page-indicator .page-total{color:var(--muted);font-weight:500;padding-right:4px;white-space:nowrap;font-family:'IBM Plex Mono',monospace;}

          /* ── Open Saved overlay ── */
          .overlay{position:fixed;inset:0;background:rgba(10,20,30,.45);display:flex;align-items:center;justify-content:center;z-index:100;}
          .overlay.hidden{display:none;}
          .panel{background:#fff;border-radius:8px;width:360px;max-height:70vh;overflow:auto;box-shadow:0 24px 60px rgba(0,0,0,.3);}
          .panel-head{padding:14px 16px;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;}
          .panel-head h3{margin:0;font-size:14px;}
          .panel-head button{background:none;border:none;font-size:16px;color:var(--muted);cursor:pointer;}
          .panel-list{list-style:none;margin:0;padding:6px;}
          .panel-list li{padding:9px 10px;border-radius:5px;cursor:pointer;font-size:12.5px;display:flex;justify-content:space-between;align-items:center;gap:8px;}
          .panel-list li:hover{background:var(--head-bg);}
          .panel-list li .del-btn{background:none;border:none;color:var(--muted);font-size:14px;cursor:pointer;padding:0 4px;opacity:0.6;}
          .panel-list li .del-btn:hover{opacity:1;color:var(--warn);}
          .panel-empty{padding:20px;text-align:center;color:var(--muted);font-size:12.5px;}

          /* Hide Syncfusion standard sheet headers during print capture */
          @media print {
            @page {
              size: A4 landscape;
              margin: 0;
            }
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              color-adjust: exact !important;
            }
            .no-print {
              display: none !important;
            }
            html, body {
              height: auto !important;
            }
            body {
              background: #fff;
              display: block !important;
            }
            .viewport {
              flex: none !important;
              height: auto !important;
              min-height: 0 !important;
              padding: 0 !important;
              display: block;
              overflow: visible;
            }
            .canvas-stack {
              zoom: 1 !important;
              display: block;
              margin: 0;
              gap: 0 !important;
            }
            .sheet-page {
              page-break-after: always;
              break-after: page;
              margin: 0 !important;
              display: block !important;
            }
            .sheet-page:last-of-type {
              page-break-after: auto;
              break-after: auto;
            }
            .page-chip {
              display: none !important;
            }
            .sheet-frame {
              box-shadow: none !important;
              margin: 0 auto !important;
              page-break-after: avoid;
            }
            .e-header-cell, .e-row-header, .e-header-row, .e-sheet .e-column-header {
              display: none !important;
            }
            .e-main-panel {
              overflow: visible !important;
            }
            .e-scroller, .e-hscroll, .e-vscroll, .e-scrollbar {
              display: none !important;
            }
            .assessment-panel {
              position: static !important;
              transform: none !important;
              width: 297mm !important;
              max-width: 297mm !important;
              margin: 0 auto !important;
              box-shadow: none !important;
              border: none !important;
              border-radius: 0 !important;
              page-break-before: auto;
              break-before: auto;
              display: block !important;
            }
            .panel-handle {
              display: none !important;
            }
            .assessment-panel .scroll-container {
              overflow: visible !important;
            }
            .assessment-panel .wrap {
              justify-content: center !important;
              padding: 6mm 0 !important;
            }
            .assessment-panel table.sheet {
              margin: 0 auto !important;
              zoom: 0.95;
            }
            [data-tooltip]:hover::after {
              display: none !important;
            }
            .assessment-panel.force-print-hide {
              display: none !important;
            }
          }

          .sheet-tabs-list::-webkit-scrollbar {
            height: 3px;
          }
          .sheet-tabs-list::-webkit-scrollbar-thumb {
            background: rgba(0, 0, 0, 0.15);
            border-radius: 2px;
          }
        `
      }} />

      {/* ── Top Header Toolbar Row 1 ── */}
      {!isOffscreen && (
        <div className="toolbar-wrapper no-print" id="toolbarWrapper">
          <div className="toolbar">
          <div className="toolbar-row">
            <div className="brand">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 3v4M12 7a3 3 0 1 0 0 0M5 11h14M12 7v13M7 14c0 3 2.2 5 5 6 2.8-1 5-3 5-6" stroke="#e6c685" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="brand-text">
                <span className="name">SURVEYMASTER</span>
              </div>
            </div>

            <input
              id="claimId"
              type="text"
              className="claim-id-input"
              placeholder="e.g. MC-00123"
              value={claimId}
              onChange={(e) => setClaimId(e.target.value)}
              title="Claim ID — used to associate this assessment with a claim reference when saving"
            />

            <div className="sep" />

            <button className="btn" onClick={handleNewWorkbook} disabled={readOnly} title="Blank workbook">New</button>
            <button className="btn" onClick={handleLoadTemplate} disabled={readOnly} title="Load the marine cargo template into the current page">Load Template</button>
            <button className="btn" onClick={() => { handleListDrafts(); setIsOpenOverlayOpen(true); }} disabled={readOnly} title="Open a saved assessment">Open&#8230;</button>

            <div className="sep" />

            <button className="btn" onClick={() => fileInputRef.current?.click()} disabled={readOnly} title="Import an Excel workbook — every worksheet becomes its own page">Import Excel</button>
            <input type="file" disabled={readOnly} ref={fileInputRef} onChange={handleImportExcel} accept=".xlsx,.xls,.csv" className="hidden" />
            <button className="btn" onClick={handleExportExcel} disabled={readOnly} title="Download the whole workbook as a .xlsx file">Export Excel</button>
            <button className="btn" onClick={handlePrint} disabled={readOnly} title="Print — exactly mirrors what's on screen, page by page">Print / Export PDF</button>

            <div className="toolbar-right">
              <div className={statusKind} role="status" aria-live="polite">
                <span className="dot" />
                <span>{statusText}</span>
              </div>
              <button className="btn primary" onClick={handleSave} disabled={readOnly} title="Save this assessment to database">Save</button>
            </div>
          </div>

          {/* ── Toolbar Row 2 ── */}
          <div className="toolbar-row secondary">
            <button className="btn ghost icon-only" onClick={() => activePage?.instance?.undo()} title="Undo (Ctrl+Z)" aria-label="Undo">
              <svg viewBox="0 0 24 24"><path d="M4 7h13a4 4 0 0 1 0 8H7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><polyline points="4 2 4 7 9 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button className="btn ghost icon-only" onClick={() => activePage?.instance?.redo()} title="Redo (Ctrl+Y)" aria-label="Redo">
              <svg viewBox="0 0 24 24"><path d="M20 7H7a4 4 0 0 0 0 8h10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><polyline points="20 2 20 7 15 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>

            <div className="sep" />

            <button className="btn ghost icon-only" disabled={readOnly} onClick={handleMerge} title="Merge selected cells (current page)" aria-label="Merge cells">
              <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" /><line x1="12" y1="3" x2="12" y2="21" stroke="currentColor" stroke-width="1.5" /><line x1="3" y1="12" x2="21" y2="12" stroke="currentColor" stroke-width="1.5" /><rect x="5" y="5" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" strokeDasharray="2 2" /></svg>
            </button>
            <button className="btn ghost icon-only" disabled={readOnly} onClick={handleUnmerge} title="Unmerge selected cell (current page)" aria-label="Unmerge cells">
              <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" /><line x1="12" y1="3" x2="12" y2="21" stroke="currentColor" stroke-width="1.5" /><line x1="3" y1="12" x2="21" y2="12" stroke="currentColor" stroke-width="1.5" /><path d="M8 8L16 16M8 16L16 8" stroke="currentColor" stroke-width="1.5" strokeLinecap="round" /></svg>
            </button>

            <div className="sep" />

            <span className="field">
              <label>Page Size</label>
              <span className="page-size-pill">A4 Landscape · Fixed</span>
            </span>
            <span className="field"><label>Cell Size</label></span>

            <div className="seg">
              <button className={density === 'compact' ? 'active' : ''} disabled={readOnly} onClick={() => applyDensity('compact')} title="Compact cell size — fits more rows per page">Compact</button>
              <button className={density === 'standard' ? 'active' : ''} disabled={readOnly} onClick={() => applyDensity('standard')} title="Standard cell size">Standard</button>
              <button className={density === 'comfortable' ? 'active' : ''} disabled={readOnly} onClick={() => applyDensity('comfortable')} title="Comfortable cell size — fits fewer rows per page">Comfortable</button>
            </div>

            <span className="smallItalic" style={{ color: '#aebdc7', fontSize: '11px' }} data-tooltip="Smaller cells fit more rows/columns on one A4 page; bigger cells fit fewer — whatever overflows automatically continues on the next A4 page.">fit ↕ overflow</span>

            <div className="zoom-control">
              <button className="zoom-btn" disabled={readOnly} onClick={() => setZoom(Math.max(50, zoom - 10))} title="Zoom out">&#8722;</button>
              <span className="zoom-value">{zoom}%</span>
              <button className="zoom-btn" disabled={readOnly} onClick={() => setZoom(Math.min(200, zoom + 10))} title="Zoom in">+</button>
            </div>

            <div className="print-options">
              <label>
                <input
                  type="checkbox"
                  checked={printIncludeAssessment}
                  disabled={readOnly}
                  onChange={(e) => setPrintIncludeAssessment(e.target.checked)}
                />
                {' '}Assessment page
              </label>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* ── Sticky tabsbar ── */}
      {!isOffscreen && (
        <div className="sheet-tabs-bar no-print" id="sheetTabsBar">
        <div className="sheet-tabs-list flex items-center gap-1 overflow-x-auto py-0.5" id="sheetTabsList">
          {pages.map((page, idx) => (
            <button
              key={page.id}
              className={`sheet-tab ${idx === activePageIndex ? 'active' : ''} ${renamingIdx === idx ? 'editing' : ''}`}
              onClick={() => renamingIdx !== idx && scrollToPage(idx)}
              onDoubleClick={(e) => {
                e.stopPropagation();
                setRenamingIdx(idx);
                setRenamingVal(page.name);
              }}
            >
              {renamingIdx === idx ? (
                <input
                  className="edit-input"
                  value={renamingVal}
                  onChange={(e) => setRenamingVal(e.target.value)}
                  onBlur={() => finishRename(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') finishRename(idx);
                    if (e.key === 'Escape') setRenamingIdx(null);
                  }}
                  autoFocus
                />
              ) : (
                <span>{page.name}</span>
              )}
            </button>
          ))}
        </div>

        <div className="sheet-tab-actions">
          <button onClick={handleAddNewSheet} title="Add new page below the last page" aria-label="Add sheet">&#10133;</button>
          <button onClick={handleDeleteCurrentSheet} title="Delete current page" aria-label="Delete sheet">&#128465;</button>
          <button onClick={handleDuplicateCurrentSheet} title="Duplicate current page" aria-label="Duplicate sheet">&#128196;</button>
        </div>
      </div>
      )}

      {/* ── Viewport ── */}
      <div ref={viewportRef} className="viewport" id="viewport">
        <div ref={canvasStackRef} className="canvas-stack" id="canvasStack" style={{ zoom: zoom / 100 }}>
          {pages.map((page, idx) => (
            <div
              key={page.id}
              data-page-id={page.id}
              className={`sheet-page ${isPrinting || idx === activePageIndex ? 'block' : 'hidden print:block'}`}
            >
              <div className="page-chip no-print">
                <b>SHEET-{toRoman(idx + 1)}</b> &mdash; {page.name}
              </div>

              <SpreadsheetPage
                id={page.id}
                name={page.name}
                workbookData={page.workbookData}
                capacity={capacity}
                styleKey={page.styleKey}
                onInit={(id, instance) => {
                  const updated = pages.map(p => p.id === id ? { ...p, instance } : p);
                  setPages(updated);
                }}
                onDestroy={(id) => {
                  const updated = pages.map(p => p.id === id ? { ...p, instance: undefined } : p);
                  setPages(updated);
                }}
                onActionComplete={() => {
                  setDirty(true);
                  setStatus('Unsaved changes', 'warn');
                }}
                readOnly={readOnly}
              />
            </div>
          ))}

          {printIncludeAssessment && (
            <div className={`sheet-page ${isPrinting || activePageIndex === pages.length - 1 ? 'block' : 'hidden print:block'}`}>
              <div className="page-chip no-print">
                <b>ASSESSMENT SUMMARY</b>
              </div>
              <div className="sheet-frame flex flex-col justify-center items-center">
                <div className="w-full flex justify-center">
                  {renderAssessmentTable(true)}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Overlay Backdrop ── */}
      {!isOffscreen && (isCalculationsOpen || isSampleMenuOpen) && (
        <div
          className="overlay-backdrop"
          style={{ opacity: 1, pointerEvents: 'auto' }}
          onClick={() => {
            setIsCalculationsOpen(false);
            setIsSampleMenuOpen(false);
          }}
        />
      )}

      {/* ── Assessment Slider Panel ── */}
      {!isOffscreen && (
        <div
          className={`assessment-panel no-print ${isCalculationsOpen ? 'open' : ''} ${!printIncludeAssessment ? 'force-print-hide' : ''}`}
          id="assessmentPanel"
          aria-label="Marine Cargo Assessment Panel"
        >
          <div className="panel-handle" onClick={() => setIsCalculationsOpen(!isCalculationsOpen)} />
          <div className="scroll-container">
            <fieldset disabled={readOnly} style={{border: "none",margin: 0,padding: 0}}>
            <div className="wrap">
              {renderAssessmentTable(false)}
            </div>
            </fieldset>
          </div>
        </div>
      )}

      {/* ── Bottom Status Bar ── */}
      {!isOffscreen && (
        <div className="statusbar no-print" id="statusBar">
          <div className="footer-left">
          {/* <div className={`sample-dropdown ${isSampleMenuOpen ? 'open' : ''}`} id="sampleDropdown">
            <button
              className="footer-btn-sample"
              onClick={(e) => {
                e.stopPropagation();
                setIsSampleMenuOpen(!isSampleMenuOpen);
              }}
              title="Load a prebuilt assessment format, or save the current one as a new sample"
            >
              <span>&#128209; {activeSampleName || 'Sample Assessment'}</span>
              <span className="chevron-up" aria-hidden="true">&#9652;</span>
            </button>

            {isSampleMenuOpen && (
              <div className="sample-menu block">
                {handleListSamples().map((s) => (
                  <div
                    key={s.key}
                    className={`sample-row ${s.name === activeSampleName ? 'active' : ''}`}
                    onClick={() => {
                      setIsSampleMenuOpen(false);
                      loadSample(s.key, false);
                    }}
                  >
                    <span className="sample-row-name">{s.name}</span>
                    <button
                      className="sample-del-btn"
                      onClick={(e) => handleDeleteSample(e, s)}
                      title="Delete this sample"
                    >
                      &#128465;
                    </button>
                  </div>
                ))}

                <div className="sample-sep" />

                <button className="sample-save-row" onClick={handleSaveCurrentAsSample}>
                  + Save current as sample&hellip;
                </button>
                <div className="sample-count-note">
                  {handleListSamples().length} / {SAMPLE_MAX} saved
                </div>
              </div>
            )}
          </div> */}
        </div>

        <div className="footer-center">
          <button
            className={`footer-btn-blue ${isCalculationsOpen ? 'active' : ''}`}
            onClick={() => {
              console.log("=== ASSESSMENT BUTTON CLICKED ===", !isCalculationsOpen);
              setIsCalculationsOpen(!isCalculationsOpen);
            }}
            title="Open Assessment panel"
          >
            <span>{isCalculationsOpen ? '✕ Close' : '📋 Assessment'}</span>
            <span className="chevron" aria-hidden="true">&#9652;</span>
          </button>
        </div>

        <div className="footer-right">
          <div className="page-indicator" id="pageIndicator" aria-label="Page navigation">
            <button disabled={activePageIndex <= 0} onClick={() => scrollToPage(activePageIndex - 1)} title="Previous page">&#8249;</button>
            <span className="page-label">Sheet-{toRoman(activePageIndex + 1)}</span>
            <span className="page-total">of {toRoman(pages.length)}</span>
            <button disabled={activePageIndex >= pages.length - 1} onClick={() => scrollToPage(activePageIndex + 1)} title="Next page">&#8250;</button>
          </div>
          <button className="footer-btn-save" onClick={handleSave} disabled={readOnly} title="Save assessment">&#128190; Save</button>
        </div>
      </div>
      )}

      {/* ── Open Saved Overlay dialog ── */}
      {!isOffscreen && isOpenOverlayOpen && (
        <div className="overlay no-print" onClick={() => setIsOpenOverlayOpen(false)}>
          <div className="panel" onClick={(e) => e.stopPropagation()}>
            <div className="panel-head">
              <h3>Open saved assessment</h3>
              <button onClick={() => setIsOpenOverlayOpen(false)}>&#10005;</button>
            </div>

            <ul className="panel-list">
              {draftsList.length === 0 ? (
                <li className="panel-empty">No saved assessments yet.</li>
              ) : (
                draftsList.map((d) => (
                  <li key={d.key} onClick={() => handleOpenDraft(d.key)}>
                    <span>{d.name}</span>
                    <button
                      className="del-btn"
                      onClick={(e) => handleDeleteDraft(e, d.key)}
                      title="Delete"
                    >
                      &#128465;
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      )}

    </div>
  );
});

MarineAssessment.displayName = 'MarineAssessment';
