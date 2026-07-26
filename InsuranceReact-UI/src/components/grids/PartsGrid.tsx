import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Checkbox } from '../ui/checkbox';
import { Label } from '../ui/label';
import {
  Settings,
  Wrench,
  Save,
  Download,
  FileUp,
  Car,
  Columns,
  FileDown,
  PlusCircle
} from 'lucide-react';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, GridReadyEvent, ICellRendererParams, ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';

// Register AG Grid modules
ModuleRegistry.registerModules([AllCommunityModule]);

interface PartsGridProps {
  showToast: (message: string, duration?: number) => void;
  // New props for React Hook Form integration
  assemblies?: any[];
  assemblyFields?: any[];
  assemblyFormHook?: any;
  appendAssembly?: (row: any) => void;
  removeAssembly?: (index: number) => void;
  createDefaultAssemblyRow?: () => any;
  calculateDepreciation?: (row: any, index: number) => void;
  formatToTwoDecimal?: (value: string | number) => string;
  assemblySubTotal?: number;
  assemblyAllowedTotal?: number;
  assemblyWithTaxTotal?: number;
  assemblyDepreciatedTotal?: number;
  assemblyAssessedTotal?: number;
}

interface RowData {
  sr: number;
  hsn: string;
  partsName: string;
  type: string;
  dep: string;
  estimated: number;
  qeqap: string;
  allowed: number;
  gst: string;
  billSr: string;
  imt23: boolean;
  mAssemble: boolean;
  depAmount: number;
  exAllowed: number;
  gstAmount: number;
  assessed: number;
  imt23cal: number;
  [key: string]: any;
}

export function PartsGrid({ 
  showToast,
  assemblies,
  assemblyFields,
  assemblyFormHook,
  appendAssembly,
  removeAssembly,
  createDefaultAssemblyRow,
  calculateDepreciation,
  formatToTwoDecimal,
  assemblySubTotal,
  assemblyAllowedTotal,
  assemblyWithTaxTotal,
  assemblyDepreciatedTotal,
  assemblyAssessedTotal
}: PartsGridProps) {
  console.log('[PartsGrid] Component rendered with React Hook Form data:', {
    assembliesCount: assemblies?.length,
    assemblies,
    assemblySubTotal,
    assemblyAllowedTotal,
    assemblyWithTaxTotal
  });

  const gridRef = useRef<HTMLDivElement>(null);
  const [gridApi, setGridApi] = useState<any>(null);
  const [gridColumnApi, setGridColumnApi] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [checkboxes, setCheckboxes] = useState({
    zeroDep: false,
    imt23Global: false,
    taxPaidEstimate: true
  });
  const [breakdownShown, setBreakdownShown] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(true);
  const [statusText, setStatusText] = useState('');

  // Utility functions
  const parsePercent = (v: any): number => {
    if (v == null) return 0;
    if (typeof v === 'number') return v / 100;
    const s = String(v).trim();
    if (!s) return 0;
    if (s.endsWith('%')) return Number(s.replace('%', '').replace(/,/g, '')) / 100 || 0;
    return Number(s) / 100 || 0;
  };

  const parseNumber = (v: any): number => {
    if (v == null) return 0;
    if (typeof v === 'number') return v;
    const s = String(v).replace(/,/g, '').trim();
    if (!s) return 0;
    const n = Number(s);
    return isNaN(n) ? 0 : n;
  };

  const fmtNumber = (v: any): string => {
    const n = parseNumber(v);
    return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  // Computed getters
  const depAmountGetter = (params: any) => {
    const allowed = parseNumber(params.data.allowed);
    const depPct = parsePercent(params.data.dep || '0%');
    return +(allowed * depPct);
  };

  const exAllowedGetter = (params: any) => {
    const allowed = parseNumber(params.data.allowed);
    const dep = depAmountGetter(params);
    return +(allowed - dep);
  };

  const gstAmountGetter = (params: any) => {
    const ex = exAllowedGetter(params);
    const gstPct = parsePercent(params.data.gst || '0%');
    if (checkboxes.taxPaidEstimate) return 0;
    return +(ex * gstPct);
  };

  const assessedGetter = (params: any) => {
    const ex = exAllowedGetter(params);
    const gst = gstAmountGetter(params);
    return +(ex + gst);
  };

  // Cell renderers
  const typeRenderer = (params: any) => {
    const v = params.value || '';
    return `<span class="type-badge type-${v || 'O'}">${v}</span>`;
  };

  const imt23Renderer = (params: any) => {
    // Hide checkbox in totals row
    if (params.node.rowPinned) {
      return '';
    }
    const checked = !!params.value;
    return `<input type="checkbox" ${checked ? 'checked' : ''} class="w-4 h-4" data-row-id="${params.node.id}" data-field="imt23">`;
  };

  const mAssyRenderer = (params: any) => {
    // Hide checkbox in totals row
    if (params.node.rowPinned) {
      return '';
    }
    const checked = !!params.value;
    return `<input type="checkbox" ${checked ? 'checked' : ''} class="w-4 h-4" data-row-id="${params.node.id}" data-field="mAssemble">`;
  };

  const actionRenderer = (params: any) => {
    // Hide action buttons in totals row
    if (params.node.rowPinned) {
      return '';
    }
    return `
      <div class="flex gap-1.5 items-center justify-center">
        <button class="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-600 rounded transition-colors" title="Add row below" data-action="add" data-row-id="${params.node.id}">
          <svg class="w-4 h-4 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/>
          </svg>
        </button>
        <button class="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-600 rounded transition-colors" title="Delete row" data-action="delete" data-row-id="${params.node.id}">
          <svg class="w-4 h-4 text-red-600 dark:text-red-400" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9zM4 5a2 2 0 012-2h8a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h.01a1 1 0 100-2H10zm3 0a1 1 0 000 2h.01a1 1 0 100-2H13z" clip-rule="evenodd"/>
          </svg>
        </button>
      </div>
    `;
  };

  // Column definitions with appropriate minimum widths
  const columnDefs: ColDef[] = [
    { headerName: 'Sr.', field: 'sr', width: 60, minWidth: 60, maxWidth: 80, pinned: 'left', cellClass: 'text-center', editable: false, suppressMenu: true },
    { headerName: 'HSN', field: 'hsn', width: 100, minWidth: 90, maxWidth: 120, editable: true, suppressMenu: true },
    { headerName: 'Parts Name', field: 'partsName', width: 240, minWidth: 200, flex: 1, editable: true, cellClass: 'input-col' },
    { headerName: 'Type', field: 'type', width: 70, minWidth: 60, maxWidth: 80, editable: true, cellRenderer: typeRenderer, cellEditor: 'agSelectCellEditor', cellEditorParams: { values: ['M', 'P', 'G', 'S', 'O'] }, cellClass: 'text-center' },
    { headerName: 'Dep', field: 'dep', width: 80, minWidth: 70, maxWidth: 90, editable: true, cellClass: 'text-center', cellEditor: 'agSelectCellEditor', cellEditorParams: { values: ['0%', '15%', '25%', '50%'] } },
    { headerName: 'Estimated', field: 'estimated', width: 120, minWidth: 100, maxWidth: 140, editable: true, valueFormatter: (p: any) => fmtNumber(p.value), cellClass: 'text-right', cellClassRules: { 'zero-faded': params => parseNumber(params.value) === 0 } },
    { headerName: 'QE-QA', field: 'qeqap', width: 90, minWidth: 80, maxWidth: 110, editable: true, cellClass: 'text-center' },
    {
      headerName: 'Remarks',
      valueGetter: (params: any) => {
        const a = parseNumber(params.data && params.data.allowed);
        return a > 0 ? 'Allowed' : 'Not Allowed';
      },
      width: 120,
      minWidth: 100,
      maxWidth: 140,
      editable: false,
      cellClass: (params: any) => {
        const v = params.value || '';
        return String(v).toLowerCase().includes('not') ? 'text-red-600 italic' : '';
      }
    },
    { headerName: 'Allowed', field: 'allowed', width: 110, minWidth: 90, maxWidth: 130, editable: true, valueFormatter: (p: any) => fmtNumber(p.value), cellClass: 'text-right', cellClassRules: { 'zero-faded': params => parseNumber(params.value) === 0, 'allowed-blue': params => parseNumber(params.value) > 0 } },
    { headerName: 'GST', field: 'gst', width: 80, minWidth: 70, maxWidth: 90, editable: true, cellEditor: 'agSelectCellEditor', cellEditorParams: { values: ['28%', '18%', '0%', '5%', '12%'] }, cellClass: 'text-center' },
    { headerName: 'Bill Sr', field: 'billSr', width: 80, minWidth: 70, maxWidth: 90, editable: true, cellClass: 'text-center' },

    // visible computed columns (not pinned)
    { headerName: 'Dep Amount', field: 'depAmount', width: 120, minWidth: 100, maxWidth: 140, editable: false, valueGetter: depAmountGetter, valueFormatter: (p: any) => fmtNumber(p.value), cellClass: 'text-right', cellClassRules: { 'zero-faded': params => parseNumber(params.value) === 0 } },
    { headerName: 'Ex-Allowed', field: 'exAllowed', width: 120, minWidth: 100, maxWidth: 140, editable: false, valueGetter: exAllowedGetter, valueFormatter: (p: any) => fmtNumber(p.value), cellClass: 'text-right', cellClassRules: { 'zero-faded': params => parseNumber(params.value) === 0, 'ex-magenta': params => parseNumber(params.value) > 0 } },
    { headerName: 'GST Amount', field: 'gstAmount', width: 130, minWidth: 110, maxWidth: 150, editable: false, valueGetter: gstAmountGetter, valueFormatter: (p: any) => fmtNumber(p.value), cellClass: 'text-right', cellClassRules: { 'zero-faded': params => parseNumber(params.value) === 0 } },
    { headerName: 'Assessed', field: 'assessed', width: 130, minWidth: 110, maxWidth: 150, editable: false, valueGetter: assessedGetter, valueFormatter: (p: any) => fmtNumber(p.value), cellClass: 'text-right', cellClassRules: { 'zero-faded': params => parseNumber(params.value) === 0, 'assessed-positive': params => parseNumber(params.value) > 0 } },

    // IMT23 last visible by default
    { headerName: 'IMT23', field: 'imt23', width: 80, minWidth: 70, maxWidth: 90, editable: true, cellRenderer: imt23Renderer, cellClass: 'text-center' },

    // breakdown hidden columns (hidden by default)
    { headerName: 'IMT23 CAL', field: 'imt23cal', width: 120, minWidth: 100, hide: true, valueFormatter: (p: any) => fmtNumber(p.value || 0), cellClass: 'text-right' },
    { headerName: 'Estimate Tax', field: 'estimateTax', width: 130, minWidth: 110, hide: true, valueFormatter: (p: any) => fmtNumber(p.value || 0), cellClass: 'text-right' },
    { headerName: 'Metal Parts', field: 'metalParts', width: 120, minWidth: 100, hide: true, valueFormatter: (p: any) => fmtNumber(p.value || 0), cellClass: 'text-right' },
    { headerName: 'M-GST', field: 'm_gst', width: 90, minWidth: 80, hide: true, valueFormatter: (p: any) => fmtNumber(p.value || 0), cellClass: 'text-right' },
    { headerName: 'M-DEP', field: 'm_dep', width: 90, minWidth: 80, hide: true, valueFormatter: (p: any) => fmtNumber(p.value || 0), cellClass: 'text-right' },
    { headerName: 'Plastic Parts', field: 'plasticParts', width: 130, minWidth: 110, hide: true, valueFormatter: (p: any) => fmtNumber(p.value || 0), cellClass: 'text-right' },
    { headerName: 'P-GST', field: 'p_gst', width: 90, minWidth: 80, hide: true, valueFormatter: (p: any) => fmtNumber(p.value || 0), cellClass: 'text-right' },
    { headerName: 'P-DEP', field: 'p_dep', width: 90, minWidth: 80, hide: true, valueFormatter: (p: any) => fmtNumber(p.value || 0), cellClass: 'text-right' },
    { headerName: 'Glass Parts', field: 'glassParts', width: 120, minWidth: 100, hide: true, valueFormatter: (p: any) => fmtNumber(p.value || 0), cellClass: 'text-right' },
    { headerName: 'G-GST', field: 'g_gst', width: 90, minWidth: 80, hide: true, valueFormatter: (p: any) => fmtNumber(p.value || 0), cellClass: 'text-right' },
    { headerName: 'Second Hand', field: 'secondHand', width: 130, minWidth: 110, hide: true, valueFormatter: (p: any) => fmtNumber(p.value || 0), cellClass: 'text-right' },
    { headerName: 'S-GST', field: 's_gst', width: 90, minWidth: 80, hide: true, valueFormatter: (p: any) => fmtNumber(p.value || 0), cellClass: 'text-right' },
    { headerName: 'S-DEP', field: 's_dep', width: 90, minWidth: 80, hide: true, valueFormatter: (p: any) => fmtNumber(p.value || 0), cellClass: 'text-right' },
    { headerName: 'Other parts', field: 'otherParts', width: 120, minWidth: 100, hide: true, valueFormatter: (p: any) => fmtNumber(p.value || 0), cellClass: 'text-right' },
    { headerName: 'O-GST', field: 'o_gst', width: 90, minWidth: 80, hide: true, valueFormatter: (p: any) => fmtNumber(p.value || 0), cellClass: 'text-right' },
    { headerName: 'O-DEP', field: 'o_dep', width: 90, minWidth: 80, hide: true, valueFormatter: (p: any) => fmtNumber(p.value || 0), cellClass: 'text-right' },

    // pinned right
    { headerName: 'M.Assy', field: 'mAssemble', width: 75, minWidth: 65, maxWidth: 85, editable: true, cellRenderer: mAssyRenderer, cellClass: 'text-center', pinned: 'right' },
    { headerName: 'Actions', field: 'action', width: 90, minWidth: 80, maxWidth: 100, cellRenderer: actionRenderer, suppressMenu: true, pinned: 'right', editable: false }
  ];

  // Sample data
  const baseRows: RowData[] = [
    { sr: 1, hsn: 'As estimate', partsName: 'Windshield Glass', type: 'G', dep: '0%', estimated: 4000, qeqap: '01-01', allowed: 3000, gst: '18%', billSr: '-', imt23: false, mAssemble: false, depAmount: 0, exAllowed: 0, gstAmount: 0, assessed: 0, imt23cal: 0, estimateTax: 0, metalParts: 0, m_gst: 0, m_dep: 0, plasticParts: 0, p_gst: 0, p_dep: 0, glassParts: 0, g_gst: 0, secondHand: 0, s_gst: 0, s_dep: 0, otherParts: 0, o_gst: 0, o_dep: 0 },
    { sr: 2, hsn: 'As estimate', partsName: 'Center W/Shield Piece', type: 'P', dep: '50%', estimated: 1600, qeqap: '01-01', allowed: 0, gst: '28%', billSr: '-', imt23: false, mAssemble: false, depAmount: 0, exAllowed: 0, gstAmount: 0, assessed: 0, imt23cal: 0, estimateTax: 0, metalParts: 0, m_gst: 0, m_dep: 0, plasticParts: 0, p_gst: 0, p_dep: 0, glassParts: 0, g_gst: 0, secondHand: 0, s_gst: 0, s_dep: 0, otherParts: 0, o_gst: 0, o_dep: 0 },
    { sr: 3, hsn: 'As estimate', partsName: 'Bodypanel Left/Right', type: 'G', dep: '0%', estimated: 200, qeqap: '01-01', allowed: 200, gst: '28%', billSr: '-', imt23: false, mAssemble: false, depAmount: 0, exAllowed: 0, gstAmount: 0, assessed: 0, imt23cal: 0, estimateTax: 0, metalParts: 0, m_gst: 0, m_dep: 0, plasticParts: 0, p_gst: 0, p_dep: 0, glassParts: 0, g_gst: 0, secondHand: 0, s_gst: 0, s_dep: 0, otherParts: 0, o_gst: 0, o_dep: 0 },
    { sr: 4, hsn: 'As estimate', partsName: 'Front Mudguard', type: 'M', dep: '25%', estimated: 1500, qeqap: '01-01', allowed: 1200, gst: '28%', billSr: '-', imt23: false, mAssemble: false, depAmount: 0, exAllowed: 0, gstAmount: 0, assessed: 0, imt23cal: 0, estimateTax: 0, metalParts: 0, m_gst: 0, m_dep: 0, plasticParts: 0, p_gst: 0, p_dep: 0, glassParts: 0, g_gst: 0, secondHand: 0, s_gst: 0, s_dep: 0, otherParts: 0, o_gst: 0, o_dep: 0 },
    { sr: 5, hsn: 'As estimate', partsName: 'Gc Outer Body', type: 'M', dep: '15%', estimated: 1500, qeqap: '01-01', allowed: 0, gst: '28%', billSr: '-', imt23: false, mAssemble: false, depAmount: 0, exAllowed: 0, gstAmount: 0, assessed: 0, imt23cal: 0, estimateTax: 0, metalParts: 0, m_gst: 0, m_dep: 0, plasticParts: 0, p_gst: 0, p_dep: 0, glassParts: 0, g_gst: 0, secondHand: 0, s_gst: 0, s_dep: 0, otherParts: 0, o_gst: 0, o_dep: 0 }
  ];

  const [rowData, setRowData] = useState<RowData[]>(() => {
    // If assemblies prop data is provided, use it; otherwise use dummy data
    if (assemblies && assemblies.length > 0) {
      console.log('[PartsGrid] Initializing with real assemblies data:', assemblies);
      return assemblies.map((assembly: any, index: number) => ({
        sr: index + 1,
        hsn: assembly.hsnCode || 'As estimate',
        partsName: assembly.assemblyName || '',
        type: assembly.partType || '',
        dep: assembly.depreciation || '0%',
        estimated: parseFloat(assembly.estimated as string) || 0,
        qeqap: '01-01',
        allowed: parseFloat(assembly.allowed as string) || 0,
        gst: assembly.gst || '18%',
        billSr: assembly.billSr || '-',
        imt23: false,
        mAssemble: false,
        depAmount: assembly.depreciated || 0,
        exAllowed: 0,
        gstAmount: 0,
        assessed: assembly.assessed || 0,
        imt23cal: 0,
        estimateTax: 0,
        metalParts: 0,
        m_gst: 0,
        m_dep: 0,
        plasticParts: 0,
        p_gst: 0,
        p_dep: 0,
        glassParts: 0,
        g_gst: 0,
        secondHand: 0,
        s_gst: 0,
        s_dep: 0,
        otherParts: 0,
        o_gst: 0,
        o_dep: 0
      }));
    }
    
    // Otherwise use dummy data
    const rows = [...baseRows];
    for (let i = baseRows.length + 1; i <= 20; i++) {
      rows.push({
        sr: i, hsn: 'As estimate', partsName: `New Part ${i}`, type: 'O', dep: '0%', estimated: 0, qeqap: '01-01', allowed: 0, gst: '18%', billSr: '-', imt23: false, mAssemble: false, depAmount: 0, exAllowed: 0, gstAmount: 0, assessed: 0, imt23cal: 0,
        estimateTax: 0, metalParts: 0, m_gst: 0, m_dep: 0, plasticParts: 0, p_gst: 0, p_dep: 0, glassParts: 0, g_gst: 0, secondHand: 0, s_gst: 0, s_dep: 0, otherParts: 0, o_gst: 0, o_dep: 0
      });
    }
    return rows;
  });

  // Update rowData when assemblies prop changes
  React.useEffect(() => {
    if (assemblies && assemblies.length > 0) {
      console.log('[PartsGrid] assemblies prop changed, updating rowData:', assemblies);
      const newRowData = assemblies.map((assembly: any, index: number) => ({
        sr: index + 1,
        hsn: assembly.hsnCode || 'As estimate',
        partsName: assembly.assemblyName || '',
        type: assembly.partType || '',
        dep: assembly.depreciation || '0%',
        estimated: parseFloat(assembly.estimated as string) || 0,
        qeqap: '01-01',
        allowed: parseFloat(assembly.allowed as string) || 0,
        gst: assembly.gst || '18%',
        billSr: assembly.billSr || '-',
        imt23: false,
        mAssemble: false,
        depAmount: assembly.depreciated || 0,
        exAllowed: 0,
        gstAmount: 0,
        assessed: assembly.assessed || 0,
        imt23cal: 0,
        estimateTax: 0,
        metalParts: 0,
        m_gst: 0,
        m_dep: 0,
        plasticParts: 0,
        p_gst: 0,
        p_dep: 0,
        glassParts: 0,
        g_gst: 0,
        secondHand: 0,
        s_gst: 0,
        s_dep: 0,
        otherParts: 0,
        o_gst: 0,
        o_dep: 0
      }));
      setRowData(newRowData);
      
      // Update AG Grid if it's already initialized
      if (gridApi) {
        console.log('[PartsGrid] Updating AG Grid with new data');
        gridApi.setRowData(newRowData);
        computeTotals(gridApi);
      }
    }
  }, [assemblies, gridApi]);

  // Calculate dynamic grid height based on number of rows
  const calculateGridHeight = () => {
    const headerHeight = 44;
    const rowHeight = 38;
    const footerHeight = 38; // For totals row
    const padding = 20;
    const minRows = 5;
    const maxRows = 15; // Maximum rows to show before scrolling
    
    const actualRows = rowData.length > 0 ? rowData.length : minRows;
    const displayRows = Math.min(Math.max(actualRows, minRows), maxRows);
    
    const calculatedHeight = headerHeight + (displayRows * rowHeight) + footerHeight + padding;
    console.log('[PartsGrid] Calculated grid height:', { actualRows, displayRows, calculatedHeight });
    
    return calculatedHeight;
  };

  const gridHeight = calculateGridHeight();

  // Initialize AG Grid
  useEffect(() => {
    const loadAGGrid = async () => {
      if (!window.agGrid) {
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/ag-grid-community@28.2.1/dist/ag-grid-community.min.js';
        script.onload = () => initGrid();
        document.head.appendChild(script);

        const link1 = document.createElement('link');
        link1.rel = 'stylesheet';
        link1.href = 'https://unpkg.com/ag-grid-community@28.2.1/dist/styles/ag-grid.css';
        document.head.appendChild(link1);

        const link2 = document.createElement('link');
        link2.rel = 'stylesheet';
        link2.href = 'https://unpkg.com/ag-grid-community@28.2.1/dist/styles/ag-theme-alpine.css';
        document.head.appendChild(link2);

        const link3 = document.createElement('link');
        link3.rel = 'stylesheet';
        link3.href = 'https://unpkg.com/ag-grid-community@28.2.1/dist/styles/ag-theme-alpine-dark.css';
        document.head.appendChild(link3);
      } else {
        initGrid();
      }
    };

    const initGrid = () => {
      if (!gridRef.current || !window.agGrid) return;

      const gridOptions = {
        columnDefs,
        rowData,
        defaultColDef: {
          sortable: false,
          resizable: true,
          filter: false,
          suppressMenu: true
        },
        animateRows: true,
        headerHeight: 44,
        rowHeight: 38,
        suppressColumnVirtualisation: true,
        onGridReady: (params: any) => {
          setGridApi(params.api);
          setGridColumnApi(params.columnApi);
          computeTotals(params.api);
          renumberRows();
          setTimeout(() => {
            if (params.api && params.api.getDisplayedRowCount() >= 0) {
              const gridElement = document.querySelector('.ag-theme-alpine, .ag-theme-alpine-dark');
              if (gridElement && gridElement.clientWidth > 0) {
                params.api.sizeColumnsToFit();
              }
            }
          }, 100);
        },
        onCellValueChanged: (params: any) => {
          console.log('[PartsGrid] onCellValueChanged:', { field: params.colDef.field, newValue: params.newValue, rowIndex: params.node.rowIndex });
          
          const tracked = ['partsName', 'type', 'estimated', 'allowed', 'gst', 'dep', 'imt23', 'mAssemble', 'qeqap', 'billSr', 'hsn'];
          if (tracked.includes(params.colDef.field)) {
            params.api.refreshCells({ rowNodes: [params.node], force: true });
            computeTotals(params.api);
            
            // Call depreciation API when allowed, gst, or dep changes
            if (['allowed', 'gst', 'dep'].includes(params.colDef.field) && calculateDepreciation && assemblies) {
              const rowIndex = params.node.rowIndex;
              const rowData = params.data;
              
              // Convert AG Grid data to AssemblyRow format
              const assemblyRow = {
                orderSr: rowData.sr?.toString() || '',
                sr: rowData.sr?.toString() || '',
                hsnCode: rowData.hsn || '',
                assemblyName: rowData.partsName || '',
                partType: rowData.type || '',
                depreciation: rowData.dep || '0%',
                estimated: rowData.estimated || 0,
                remarks: 'Allowed',
                allowed: rowData.allowed || 0,
                gst: rowData.gst || '18%',
                billSr: rowData.billSr || '',
                withTaxwithTax: rowData.withTax || 0,
                depreciated: rowData.depAmount || 0,
                assessed: rowData.assessed || 0
              };
              
              console.log('[PartsGrid] Calling calculateDepreciation for row:', { rowIndex, assemblyRow });
              calculateDepreciation(assemblyRow, rowIndex);
            }
          }
        }
      };

      try {
        if (window.agGrid.createGrid) {
          window.agGrid.createGrid(gridRef.current, gridOptions);
        } else {
          new window.agGrid.Grid(gridRef.current, gridOptions);
        }
      } catch (err) {
        console.error('Failed to initialize AG Grid:', err);
      }
    };

    loadAGGrid();
  }, []);

  // Handle click events for checkboxes and action buttons
  useEffect(() => {
    const handleGridClick = (e: Event) => {
      const target = e.target as HTMLElement;

      // Handle checkbox clicks
      if (target.tagName === 'INPUT' && target.getAttribute('type') === 'checkbox' && target.dataset.field) {
        const rowId = target.dataset.rowId;
        const field = target.dataset.field;
        const checked = (target as HTMLInputElement).checked;

        if (gridApi && rowId) {
          gridApi.forEachNode((node: any) => {
            if (node.id === rowId) {
              node.setDataValue(field, checked);
            }
          });
          gridApi.refreshCells();
          computeTotals(gridApi);
        }
        return;
      }

      // Handle button clicks - check target and its parents for data-action
      let actionElement = target;
      let attempts = 0;
      while (actionElement && attempts < 5) {
        if (actionElement.dataset?.action && actionElement.dataset?.rowId) {
          const action = actionElement.dataset.action;
          const rowId = actionElement.dataset.rowId;

          if (action === 'add') {
            addRowBelow(rowId);
          } else if (action === 'delete') {
            deleteRow(rowId);
          }
          break;
        }
        actionElement = actionElement.parentElement as HTMLElement;
        attempts++;
      }
    };

    if (gridRef.current) {
      gridRef.current.addEventListener('click', handleGridClick);
      return () => {
        if (gridRef.current) {
          gridRef.current.removeEventListener('click', handleGridClick);
        }
      };
    }
  }, [gridApi]);

  // Theme toggle listener
  useEffect(() => {
    const handleThemeToggle = (e: CustomEvent) => {
      setIsDarkTheme(e.detail.isDark);
      if (gridRef.current) {
        if (e.detail.isDark) {
          gridRef.current.className = gridRef.current.className.replace('ag-theme-alpine', 'ag-theme-alpine-dark');
        } else {
          gridRef.current.className = gridRef.current.className.replace('ag-theme-alpine-dark', 'ag-theme-alpine');
        }
        if (gridApi) {
          setTimeout(() => gridApi.refreshCells(), 120);
        }
      }
    };

    window.addEventListener('themeToggle', handleThemeToggle as EventListener);
    return () => window.removeEventListener('themeToggle', handleThemeToggle as EventListener);
  }, [gridApi]);

  // FAB add row listener
  useEffect(() => {
    const handleAddNewRow = () => {
      if (!gridApi) return;
      const newItem = createBlankItem();
      gridApi.applyTransaction({ add: [newItem] });
      setTimeout(() => {
        renumberRows();
        gridApi.ensureIndexVisible(gridApi.getDisplayedRowCount() - 1, 'bottom');
        showToast('New row added');
      }, 100);
    };

    window.addEventListener('addNewRow', handleAddNewRow);
    return () => window.removeEventListener('addNewRow', handleAddNewRow);
  }, [gridApi]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+S or Cmd+S to save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }

      // Ctrl+F or Cmd+F to focus search
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        const searchInput = document.querySelector('input[placeholder="Search all columns..."]') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const computeTotals = (api: any) => {
    if (!api) return;

    let totals = { estimated: 0, allowed: 0, depAmount: 0, exAllowed: 0, gstAmount: 0, assessed: 0 };

    api.forEachNode((node: any) => {
      if (node.rowPinned) return;
      const d = node.data || {};
      const est = parseNumber(d.estimated);
      const allowed = parseNumber(d.allowed);
      const dep = depAmountGetter({ data: d });
      const exAllowed = exAllowedGetter({ data: d });
      const gst = gstAmountGetter({ data: d });
      const assessed = assessedGetter({ data: d });

      totals.estimated += est;
      totals.allowed += allowed;
      totals.depAmount += dep;
      totals.exAllowed += exAllowed;
      totals.gstAmount += gst;
      totals.assessed += assessed;
    });

    const pinned = [{
      sr: '', hsn: '', partsName: 'Total', type: '', dep: '', estimated: totals.estimated, qeqap: '', allowed: totals.allowed,
      gst: '', billSr: '', depAmount: totals.depAmount, exAllowed: totals.exAllowed, gstAmount: totals.gstAmount, assessed: totals.assessed,
      imt23: '', mAssemble: '', action: ''
    }];

    api.setPinnedBottomRowData(pinned);
    setStatusText(`Total Estimated: ${fmtNumber(totals.estimated)} | Total Allowed: ${fmtNumber(totals.allowed)} | Total Assessed: ${fmtNumber(totals.assessed)}`);
  };

  const createBlankItem = (): RowData => ({
    sr: 0, hsn: 'As estimate', partsName: '', type: '', dep: '0%', estimated: 0,
    qeqap: '01-01', allowed: 0, gst: '18%', billSr: '-', imt23: false, mAssemble: false,
    depAmount: 0, exAllowed: 0, gstAmount: 0, assessed: 0, imt23cal: 0,
    estimateTax: 0, metalParts: 0, m_gst: 0, m_dep: 0, plasticParts: 0, p_gst: 0, p_dep: 0,
    glassParts: 0, g_gst: 0, secondHand: 0, s_gst: 0, s_dep: 0, otherParts: 0, o_gst: 0, o_dep: 0
  });

  const addRowBelow = (nodeId: string) => {
    if (!gridApi) {
      showToast('Grid not ready');
      return;
    }

    let targetIndex = 0;
    let found = false;

    gridApi.forEachNode((node: any, index: number) => {
      if (node.id === nodeId && !node.rowPinned) {
        targetIndex = index + 1;
        found = true;
      }
    });

    if (!found) {
      showToast('Could not find target row');
      return;
    }

    const newItem = createBlankItem();
    try {
      gridApi.applyTransaction({ add: [newItem], addIndex: targetIndex });
      setTimeout(() => {
        renumberRows();
        if (gridApi) {
          gridApi.ensureIndexVisible(targetIndex, 'middle');
        }
        showToast('New row added below');
      }, 150);
    } catch (error) {
      console.error('Error adding row:', error);
      showToast('Error adding row');
    }
  };

  const deleteRow = (nodeId: string) => {
    if (!gridApi) {
      showToast('Grid not ready');
      return;
    }

    if (!confirm('Delete this row?')) return;

    let nodeToDelete: any = null;
    gridApi.forEachNode((node: any) => {
      if (node.id === nodeId && !node.rowPinned) {
        nodeToDelete = node;
      }
    });

    if (nodeToDelete) {
      try {
        gridApi.applyTransaction({ remove: [nodeToDelete.data] });
        setTimeout(() => {
          renumberRows();
          showToast('Row deleted');
        }, 150);
      } catch (error) {
        console.error('Error deleting row:', error);
        showToast('Error deleting row');
      }
    } else {
      showToast('Could not find row to delete');
    }
  };

  const renumberRows = () => {
    if (!gridApi) return;
    const nodes: any[] = [];
    gridApi.forEachNodeAfterFilterAndSort((node: any) => {
      if (!node.rowPinned) nodes.push(node);
    });

    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const desired = i + 1;
      if (node.data.sr !== desired) {
        node.setDataValue('sr', desired);
      }
    }
    setTimeout(() => {
      computeTotals(gridApi);
      if (gridApi) gridApi.refreshCells();
    }, 50);
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    if (gridApi) {
      gridApi.setQuickFilter(value);
      setStatusText(value ? `Filtering by: "${value}"` : '');
    }
  };

  const handleCheckboxChange = (field: keyof typeof checkboxes, checked: boolean) => {
    setCheckboxes(prev => ({ ...prev, [field]: checked }));

    if (field === 'imt23Global' && gridApi) {
      gridApi.forEachNode((node: any) => node.setDataValue('imt23', checked));
      gridApi.refreshCells();
      showToast(checked ? 'IMT23 applied to all rows' : 'IMT23 removed from all rows');
    }

    if (field === 'zeroDep' && checked && gridApi) {
      gridApi.forEachNode((node: any) => {
        if (node.data && node.data.dep !== '0%') {
          node.setDataValue('dep', '0%');
        }
      });
      gridApi.refreshCells();
      showToast('Zero depreciation applied to all rows');
    }
  };

  const handleSave = () => {
    if (!gridApi) return;

    const data: any[] = [];
    gridApi.forEachNode((node: any) => {
      if (!node.rowPinned && node.data) data.push(node.data);
    });

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    localStorage.setItem(`surveymaster_parts_backup_${timestamp}`, JSON.stringify(data));
    localStorage.setItem('surveymaster_parts', JSON.stringify(data));

    showToast('Data saved successfully');
  };

  const handleExport = () => {
    if (gridApi) {
      gridApi.exportDataAsCsv({
        fileName: 'parts_export.csv',
        processCellCallback: (params: any) => {
          if (typeof params.value === 'number') {
            return fmtNumber(params.value);
          }
          return params.value;
        }
      });
      showToast('Data exported successfully');
    }
  };

  const addFiveRows = () => {
    if (!gridApi) return;
    const start = gridApi.getDisplayedRowCount();
    const add = [];
    for (let i = 0; i < 5; i++) add.push(createBlankItem());
    gridApi.applyTransaction({ add: add, addIndex: start });
    setTimeout(() => {
      renumberRows();
      gridApi.ensureIndexVisible(start, 'middle');
      showToast('5 blank rows added');
    }, 80);
  };

  const toggleBreakdownColumns = () => {
    if (!gridColumnApi) {
      showToast('Grid not ready yet', 2000);
      return;
    }

    const breakdownColumns = [
      'imt23cal', 'estimateTax', 'metalParts', 'm_gst', 'm_dep',
      'plasticParts', 'p_gst', 'p_dep', 'glassParts', 'g_gst',
      'secondHand', 's_gst', 's_dep', 'otherParts', 'o_gst', 'o_dep'
    ];

    const newBreakdownShown = !breakdownShown;
    setBreakdownShown(newBreakdownShown);

    breakdownColumns.forEach(colId => {
      try {
        gridColumnApi.setColumnVisible(colId, newBreakdownShown);
      } catch (e) {
        console.warn(`Failed to toggle column ${colId}:`, e);
      }
    });

    showToast(newBreakdownShown ? 'Breakdown columns shown' : 'Breakdown columns hidden');
  };

  return (
    <div>
      {/* Tools Row */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex gap-2 items-center">
          <Button
            onClick={handleSave}
            className="bg-gradient-to-b from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white"
            title="Save Parts Data"
          >
            <Save className="w-4 h-4" />
          </Button>
        </div>

        <div className="ml-3">
          <Input
            type="text"
            placeholder="Search all columns..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-80 lg:w-80 md:w-40 px-3 py-2 rounded border border-gray-300"
          />
        </div>

        <div className="ml-auto flex gap-2 items-center">
          <Button variant="outline" className="px-3 py-2">
            <Download className="w-4 h-4" />
          </Button>
          <Button variant="outline" className="px-3 py-2">
            <FileUp className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Table Wrap */}
      <div className="rounded border border-gray-200 mt-3 bg-white p-2">
        {/* Table Toolbar */}
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3 text-xs">
              <Car className="text-blue-500 w-4 h-4" />
              <div><strong>AOV:</strong> <span className="font-bold">3 Yr., 4 Mnth., 12 Days</span></div>
              <div className="flex gap-3 items-center">
                <Label className="flex items-center gap-1.5 text-xs">
                  <Checkbox
                    checked={checkboxes.zeroDep}
                    onCheckedChange={(checked) => handleCheckboxChange('zeroDep', !!checked)}
                  />
                  Zero Dep
                </Label>
                <Label className="flex items-center gap-1.5 text-xs">
                  <Checkbox
                    checked={checkboxes.imt23Global}
                    onCheckedChange={(checked) => handleCheckboxChange('imt23Global', !!checked)}
                  />
                  IMT23
                </Label>
                <Label className="flex items-center gap-1.5 text-xs">
                  <Checkbox
                    checked={checkboxes.taxPaidEstimate}
                    onCheckedChange={(checked) => handleCheckboxChange('taxPaidEstimate', !!checked)}
                  />
                  Tax Paid
                </Label>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={toggleBreakdownColumns}
              title="Show/Hide breakdown columns"
              className={breakdownShown ? 'bg-blue-100 border-blue-300' : ''}
            >
              <Columns className="w-4 h-4" />
            </Button>
            <Button variant="outline" onClick={handleExport}>
              <FileDown className="w-4 h-4 mr-1" />
              Export
            </Button>
            <Button variant="outline" onClick={handleSave} title="Save">
              <Save className="w-4 h-4 mr-1" />
              Save
            </Button>
          </div>
        </div>

        {/* AG Grid */}
        <div
          ref={gridRef}
          style={{ height: `${gridHeight}px` }}
          className={`w-full ${isDarkTheme ? 'ag-theme-alpine-dark' : 'ag-theme-alpine'} rounded overflow-hidden shadow-sm`}
          role="region"
          aria-label="Parts assessment grid"
        />

        {/* Footer Actions */}
        <div className="flex justify-start gap-2 mt-2">
          <Button variant="outline" onClick={addFiveRows}>
            <PlusCircle className="w-4 h-4 mr-1" />
            +5 Rows
          </Button>
          <Button variant="outline" onClick={handleSave} title="Save after adding">
            <Save className="w-4 h-4 mr-1" />
            Save
          </Button>
        </div>
      </div>

    </div>
  );
}