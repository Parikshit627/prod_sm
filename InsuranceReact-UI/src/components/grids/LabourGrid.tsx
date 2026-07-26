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

interface LabourGridProps {
  showToast: (message: string, duration?: number) => void;
  // New props for React Hook Form integration
  labourList?: any[];
  labourFields?: any[];
  labourFormHook?: any;
  appendLabour?: (row: any) => void;
  removeLabour?: (index: number) => void;
  createDefaultLabourRow?: () => any;
  callLabourCalculationApi?: (row: any, index: number) => void;
  callPaintCalculationApi?: (row: any, index: number) => void;
  formatToTwoDecimal?: (value: string | number) => string;
  labourTotals?: {
    totalEstimated: number;
    totalReplace: number;
    totalRepair: number;
    totalPaintEstimate: number;
    totalAllowed: number;
  };
}

interface LabourRowData {
  sr: number;
  hsn: number;
  partsName: string;
  remark: string;
  estimated: number;
  replace: number;
  repair: number;
  paintEstimate: number;
  less: string;
  allowed: number;
  comment: string;
  labGst: string;
  labEstimateGst: number;
  replaceGst: number;
  repairGst: number;
  allowedLab: number;
  labourGstT: number;
  paintEstimateGst: number;
  allowedPaintGst: number;
  paint75Labour: number;
  gstPaint75Labour: number;
  paint25Part: number;
  gstPaint25Part: number;
  [key: string]: any;
}

export function LabourGrid({ 
  showToast,
  labourList,
  labourFields,
  labourFormHook,
  appendLabour,
  removeLabour,
  createDefaultLabourRow,
  callLabourCalculationApi,
  callPaintCalculationApi,
  formatToTwoDecimal,
  labourTotals
}: LabourGridProps) {
  console.log('[LabourGrid] Component rendered with React Hook Form data:', {
    labourListCount: labourList?.length,
    labourList,
    labourTotals
  });

  const gridRef = useRef<HTMLDivElement>(null);
  const [gridApi, setGridApi] = useState<any>(null);
  const [gridColumnApi, setGridColumnApi] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [checkboxes, setCheckboxes] = useState({
    labTaxPaid: false,
    paintTaxPaid: false
  });
  const [rightColsShown, setRightColsShown] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(true);
  const [statusText, setStatusText] = useState('');

  // Utility functions
  const parseNumber = (v: any): number => {
    if (v === null || v === undefined || v === '') return 0;
    if (typeof v === 'number') return v;
    if (typeof v === 'object') return 0;
    const s = String(v).replace(/,/g, '').trim();
    const n = Number(s);
    return isNaN(n) ? 0 : n;
  };

  const fmt = (v: any): string => {
    if (v === null || v === undefined || v === '') return '0.00';
    if (typeof v === 'object') return 'Not defined';
    const n = parseNumber(v);
    return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  // Cell renderers
  const actionRenderer = (params: ICellRendererParams) => {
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

  // Column definitions for LABOUR table
  const columnDefs: ColDef[] = [
    { headerName: 'Sr.', field: 'sr', width: 50, pinned: 'left', cellClass: 'text-center', suppressMenu: true, sortable: false, filter: false },
    { headerName: 'HSN', field: 'hsn', width: 70, pinned: 'left', cellClass: 'text-center', editable: true, suppressMenu: true, sortable: false, filter: false },

    // Parts Name and Remark mirror Part Table
    { headerName: 'Parts Name', field: 'partsName', minWidth: 260, width: 260, editable: true, cellClass: 'input-col' },
    { headerName: 'Remark', field: 'remark', width: 120, editable: true, cellEditor: 'agSelectCellEditor', cellEditorParams: { values: ['Allowed', 'Not Allowed', 'Replace', 'Repair'] }, cellClass: 'input-col' },

    // Labor group (Estimated/Replace/Repair)
    { headerName: 'Estimated', field: 'estimated', width: 100, editable: true, valueFormatter: (p: any) => fmt(p.value), cellClass: ['text-right', 'input-col', 'group-labor'] },
    { headerName: 'Replace', field: 'replace', width: 90, editable: true, valueFormatter: (p: any) => fmt(p.value), cellClass: ['text-right', 'group-labor', 'replace-orange'] },
    { headerName: 'Repair', field: 'repair', width: 90, editable: true, valueFormatter: (p: any) => fmt(p.value), cellClass: ['text-right', 'group-labor', 'repair-magenta'] },

    // Paint group (Paint Estimate / Less / Allowed)
    { headerName: 'Paint Estimate', field: 'paintEstimate', width: 110, editable: true, valueFormatter: (p: any) => fmt(p.value), cellClass: ['text-right', 'input-col', 'group-paint'] },
    { headerName: 'Less', field: 'less', width: 70, editable: true, cellClass: ['text-center', 'input-col', 'group-paint'] },
    { headerName: 'Allowed', field: 'allowed', width: 100, editable: true, valueFormatter: (p: any) => fmt(p.value), cellClass: ['text-right', 'allowed-cell', 'group-paint'], cellClassRules: { 'allowed-blue': params => (params.data && params.data.remark && String(params.data.remark).toLowerCase().includes('allowed')), 'not-allowed': params => (params.data && params.data.remark && String(params.data.remark).toLowerCase().includes('not')) } },

    { headerName: 'Comment', field: 'comment', width: 90, editable: true },
    { headerName: 'Lab GST', field: 'labGst', width: 80, editable: true, cellClass: ['text-center', 'input-col'], cellEditor: 'agSelectCellEditor', cellEditorParams: { values: ['18%', '12%', '5%', '0%'] }, suppressMenu: true },

    // RIGHT SIDE columns hidden by default (to the right of Lab GST) --- including Action
    { headerName: 'Lab Estimate GST', field: 'labEstimateGst', width: 110, valueFormatter: (p: any) => fmt(p.value), cellClass: 'text-right', hide: true },
    { headerName: 'Replace GST', field: 'replaceGst', width: 100, valueFormatter: (p: any) => fmt(p.value), cellClass: 'text-right', hide: true },
    { headerName: 'Repair GST', field: 'repairGst', width: 100, valueFormatter: (p: any) => fmt(p.value), cellClass: 'text-right', hide: true },
    { headerName: 'Allowed LABOUR (T)', field: 'allowedLab', width: 120, valueFormatter: (p: any) => fmt(p.value), cellClass: 'text-right', hide: true },
    { headerName: 'Labour GST(T)', field: 'labourGstT', width: 110, valueFormatter: (p: any) => fmt(p.value), cellClass: 'text-right', hide: true },
    { headerName: 'Paint Estimate GST', field: 'paintEstimateGst', width: 130, valueFormatter: (p: any) => fmt(p.value), cellClass: 'text-right', hide: true },
    { headerName: 'Allowed Paint GST', field: 'allowedPaintGst', width: 130, valueFormatter: (p: any) => fmt(p.value), cellClass: 'text-right', hide: true },
    { headerName: 'Paint75Labour', field: 'paint75Labour', width: 120, valueFormatter: (p: any) => fmt(p.value), cellClass: 'text-right', hide: true },
    { headerName: 'GSTPaint75Labour', field: 'gstPaint75Labour', width: 130, valueFormatter: (p: any) => fmt(p.value), cellClass: 'text-right', hide: true },
    { headerName: 'Paint25Part', field: 'paint25Part', width: 110, valueFormatter: (p: any) => fmt(p.value), cellClass: 'text-right', hide: true },
    { headerName: 'GSTPaint25Part', field: 'gstPaint25Part', width: 130, valueFormatter: (p: any) => fmt(p.value), cellClass: 'text-right', hide: true },
    { headerName: 'Action', field: 'action', width: 70, cellRenderer: actionRenderer, suppressMenu: true, sortable: false, filter: false, hide: true }
  ];

  // Sample labour data based on the provided HTML
  const baseRows: LabourRowData[] = [
    { sr: 1, hsn: 998729, partsName: 'Windshield Glass', remark: 'Allowed', estimated: 800, replace: 500, repair: 0, paintEstimate: 5000, less: '20%', allowed: 4000, comment: '', labGst: '18%', labEstimateGst: 144, replaceGst: 90, repairGst: 0, allowedLab: 500, labourGstT: 90, paintEstimateGst: 900, allowedPaintGst: 720, paint75Labour: 3000, gstPaint75Labour: 540, paint25Part: 1000, gstPaint25Part: 180 },
    { sr: 2, hsn: 998729, partsName: 'Center W/Shield Piece', remark: 'Not Allowed', estimated: 400, replace: 300, repair: 0, paintEstimate: 0, less: '', allowed: 0, comment: '', labGst: '18%', labEstimateGst: 72, replaceGst: 54, repairGst: 0, allowedLab: 300, labourGstT: 54, paintEstimateGst: 0, allowedPaintGst: 0, paint75Labour: 0, gstPaint75Labour: 0, paint25Part: 0, gstPaint25Part: 0 },
    { sr: 3, hsn: 998729, partsName: 'Bodypanel Left/Right', remark: 'Not Allowed', estimated: 300, replace: 200, repair: 0, paintEstimate: 0, less: '', allowed: 0, comment: '', labGst: '18%', labEstimateGst: 54, replaceGst: 36, repairGst: 0, allowedLab: 200, labourGstT: 36, paintEstimateGst: 0, allowedPaintGst: 0, paint75Labour: 0, gstPaint75Labour: 0, paint25Part: 0, gstPaint25Part: 0 },
    { sr: 4, hsn: 998729, partsName: 'Front Mudguard', remark: 'Allowed', estimated: 0, replace: 0, repair: 0, paintEstimate: 0, less: '', allowed: 0, comment: '', labGst: '18%', labEstimateGst: 0, replaceGst: 0, repairGst: 0, allowedLab: 0, labourGstT: 0, paintEstimateGst: 0, allowedPaintGst: 0, paint75Labour: 0, gstPaint75Labour: 0, paint25Part: 0, gstPaint25Part: 0 },
    { sr: 5, hsn: 998729, partsName: 'Gc Outer Body', remark: 'Not Allowed', estimated: 200, replace: 0, repair: 0, paintEstimate: 0, less: '', allowed: 0, comment: '', labGst: '18%', labEstimateGst: 36, replaceGst: 0, repairGst: 0, allowedLab: 0, labourGstT: 0, paintEstimateGst: 0, allowedPaintGst: 0, paint75Labour: 0, gstPaint75Labour: 0, paint25Part: 0, gstPaint25Part: 0 }
  ];

  const [rowData, setRowData] = useState<LabourRowData[]>(() => {
    // If labourList prop data is provided, use it; otherwise use dummy data
    if (labourList && labourList.length > 0) {
      console.log('[LabourGrid] Initializing with real labourList data:', labourList);
      return labourList.map((labour: any, index: number) => ({
        sr: index + 1,
        hsn: labour.labourhsnCode || 998729,
        partsName: labour.labourPartsName || '',
        remark: labour.remark || 'Not Allowed',
        estimated: parseFloat(labour.loaborEstimated as string) || 0,
        replace: parseFloat(labour.replace as string) || 0,
        repair: parseFloat(labour.repair as string) || 0,
        paintEstimate: parseFloat(labour.paintEstimate as string) || 0,
        less: labour.less || '',
        allowed: parseFloat(labour.allowed as string) || 0,
        comment: labour.comment || '',
        labGst: labour.labGst ? `${labour.labGst}%` : '18%',
        labEstimateGst: 0,
        replaceGst: 0,
        repairGst: 0,
        allowedLab: 0,
        labourGstT: 0,
        paintEstimateGst: 0,
        allowedPaintGst: 0,
        paint75Labour: 0,
        gstPaint75Labour: 0,
        paint25Part: 0,
        gstPaint25Part: 0
      }));
    }

    // Otherwise use dummy data
    const rows = [...baseRows];
    const additionalRows = [
      { sr: 6, hsn: 998729, partsName: 'Gc Inher Body', remark: 'Replace', estimated: 200, replace: 0, repair: 0, paintEstimate: 0, less: '', allowed: 0, comment: '', labGst: '18%', labEstimateGst: 36, replaceGst: 0, repairGst: 0, allowedLab: 0, labourGstT: 0, paintEstimateGst: 0, allowedPaintGst: 0, paint75Labour: 0, gstPaint75Labour: 0, paint25Part: 0, gstPaint25Part: 0 },
      { sr: 7, hsn: 998729, partsName: 'Lower Windshield Cover', remark: 'Replace', estimated: 0, replace: 0, repair: 0, paintEstimate: 2000, less: '15%', allowed: 1700, comment: '', labGst: '18%', labEstimateGst: 0, replaceGst: 0, repairGst: 0, allowedLab: 360, labourGstT: 306, paintEstimateGst: 1275, allowedPaintGst: 229.5, paint75Labour: 425, gstPaint75Labour: 76.5, paint25Part: 425, gstPaint25Part: 76.5 },
      { sr: 8, hsn: 998729, partsName: 'Foot board', remark: 'Not Allowed', estimated: 0, replace: 0, repair: 0, paintEstimate: 0, less: '', allowed: 0, comment: '', labGst: '18%', labEstimateGst: 0, replaceGst: 0, repairGst: 0, allowedLab: 0, labourGstT: 0, paintEstimateGst: 0, allowedPaintGst: 0, paint75Labour: 0, gstPaint75Labour: 0, paint25Part: 0, gstPaint25Part: 0 },
      { sr: 9, hsn: 998729, partsName: 'Centre Windshield', remark: 'Not Allowed', estimated: 200, replace: 0, repair: 100, paintEstimate: 0, less: '', allowed: 0, comment: '', labGst: '18%', labEstimateGst: 36, replaceGst: 0, repairGst: 18, allowedLab: 100, labourGstT: 18, paintEstimateGst: 0, allowedPaintGst: 0, paint75Labour: 0, gstPaint75Labour: 0, paint25Part: 0, gstPaint25Part: 0 },
      { sr: 10, hsn: 998729, partsName: 'Splash Guard', remark: 'Not Allowed', estimated: 200, replace: 0, repair: 100, paintEstimate: 0, less: '', allowed: 0, comment: '', labGst: '18%', labEstimateGst: 36, replaceGst: 0, repairGst: 18, allowedLab: 100, labourGstT: 18, paintEstimateGst: 0, allowedPaintGst: 0, paint75Labour: 0, gstPaint75Labour: 0, paint25Part: 0, gstPaint25Part: 0 },
      { sr: 11, hsn: 998729, partsName: 'Headlight Assy', remark: 'Repair', estimated: 600, replace: 0, repair: 300, paintEstimate: 1000, less: '20%', allowed: 700, comment: '', labGst: '18%', labEstimateGst: 108, replaceGst: 0, repairGst: 54, allowedLab: 300, labourGstT: 54, paintEstimateGst: 180, allowedPaintGst: 126, paint75Labour: 525, gstPaint75Labour: 94.5, paint25Part: 175, gstPaint25Part: 31.5 },
      { sr: 12, hsn: 998729, partsName: 'Hook bag', remark: 'Not Allowed', estimated: 800, replace: 0, repair: 300, paintEstimate: 0, less: '', allowed: 0, comment: '', labGst: '18%', labEstimateGst: 144, replaceGst: 0, repairGst: 54, allowedLab: 300, labourGstT: 54, paintEstimateGst: 0, allowedPaintGst: 0, paint75Labour: 0, gstPaint75Labour: 0, paint25Part: 0, gstPaint25Part: 0 },
      { sr: 13, hsn: 998729, partsName: 'Converter', remark: 'Repair', estimated: 100, replace: 0, repair: 0, paintEstimate: 0, less: '', allowed: 0, comment: '', labGst: '18%', labEstimateGst: 18, replaceGst: 0, repairGst: 0, allowedLab: 0, labourGstT: 0, paintEstimateGst: 0, allowedPaintGst: 0, paint75Labour: 0, gstPaint75Labour: 0, paint25Part: 0, gstPaint25Part: 0 },
      { sr: 14, hsn: 998729, partsName: 'Speedometer', remark: 'Not Allowed', estimated: 50, replace: 0, repair: 0, paintEstimate: 0, less: '', allowed: 0, comment: '', labGst: '18%', labEstimateGst: 9, replaceGst: 0, repairGst: 0, allowedLab: 0, labourGstT: 0, paintEstimateGst: 0, allowedPaintGst: 0, paint75Labour: 0, gstPaint75Labour: 0, paint25Part: 0, gstPaint25Part: 0 }
    ];

    return [...rows, ...additionalRows];
  });

  // Update rowData when labourList prop changes
  React.useEffect(() => {
    if (labourList && labourList.length > 0) {
      console.log('[LabourGrid] labourList prop changed, updating rowData:', labourList);
      const newRowData = labourList.map((labour: any, index: number) => ({
        sr: index + 1,
        hsn: labour.labourhsnCode || 998729,
        partsName: labour.labourPartsName || '',
        remark: labour.remark || 'Not Allowed',
        estimated: parseFloat(labour.loaborEstimated as string) || 0,
        replace: parseFloat(labour.replace as string) || 0,
        repair: parseFloat(labour.repair as string) || 0,
        paintEstimate: parseFloat(labour.paintEstimate as string) || 0,
        less: labour.less || '',
        allowed: parseFloat(labour.allowed as string) || 0,
        comment: labour.comment || '',
        labGst: labour.labGst ? `${labour.labGst}%` : '18%',
        labEstimateGst: 0,
        replaceGst: 0,
        repairGst: 0,
        allowedLab: 0,
        labourGstT: 0,
        paintEstimateGst: 0,
        allowedPaintGst: 0,
        paint75Labour: 0,
        gstPaint75Labour: 0,
        paint25Part: 0,
        gstPaint25Part: 0
      }));
      setRowData(newRowData);
      
      // Update AG Grid if it's already initialized
      if (gridApi) {
        console.log('[LabourGrid] Updating AG Grid with new data');
        gridApi.setRowData(newRowData);
        computeTotals(gridApi);
      }
    }
  }, [labourList, gridApi]);

  // Calculate dynamic grid height based on number of rows
  const calculateGridHeight = () => {
    const headerHeight = 56;
    const rowHeight = 34;
    const footerHeight = 34; // For totals row
    const padding = 20;
    const minRows = 5;
    const maxRows = 15; // Maximum rows to show before scrolling
    
    const actualRows = rowData.length > 0 ? rowData.length : minRows;
    const displayRows = Math.min(Math.max(actualRows, minRows), maxRows);
    
    const calculatedHeight = headerHeight + (displayRows * rowHeight) + footerHeight + padding;
    console.log('[LabourGrid] Calculated grid height:', { actualRows, displayRows, calculatedHeight });
    
    return calculatedHeight;
  };

  const gridHeight = calculateGridHeight();

  let nextSr = rowData.length + 1;

  // AG Grid default column definition
  const defaultColDef: ColDef = {
    resizable: true,
    sortable: false,
    filter: false,
    suppressMenu: true
  };

  // Grid ready handler
  const onGridReady = useCallback((params: GridReadyEvent) => {
    console.log('[LabourGrid] onGridReady called');
    setGridApi(params.api);
    setGridColumnApi(params.columnApi);
    computeTotals(params.api);
  }, []);

  // Cell value changed handler
  const onCellValueChanged = useCallback((params: any) => {
    console.log('[LabourGrid] onCellValueChanged:', { field: params.colDef.field, newValue: params.newValue, rowIndex: params.node.rowIndex });
    
    params.api.refreshCells({ rowNodes: [params.node], force: true });
    computeTotals(params.api);
    
    const rowIndex = params.node.rowIndex;
    const rowData = params.data;
    
    // Convert AG Grid data to LabourRow format
    const labourRow = {
      orderSr: rowData.sr?.toString() || '',
      sr: rowData.sr?.toString() || '',
      labourhsnCode: rowData.hsn?.toString() || '',
      labourPartsName: rowData.partsName || '',
      remark: rowData.remark || '',
      loaborEstimated: rowData.estimated || 0,
      replace: rowData.replace || 0,
      repair: rowData.repair || 0,
      paintEstimate: rowData.paintEstimate || 0,
      allowed: rowData.allowed || 0,
      less: rowData.less || '',
      comment: rowData.comment || '',
      labGst: parseInt(rowData.labGst?.replace('%', '') || '18')
    };
    
    // Call labour calculation API when replace, repair, or labGst changes
    if (['replace', 'repair', 'labGst'].includes(params.colDef.field) && callLabourCalculationApi && labourList) {
      console.log('[LabourGrid] Calling callLabourCalculationApi for row:', { rowIndex, labourRow });
      callLabourCalculationApi(labourRow, rowIndex);
    }
    
    // Call paint calculation API when paintEstimate or less changes
    if (['paintEstimate', 'less'].includes(params.colDef.field) && callPaintCalculationApi && labourList) {
      console.log('[LabourGrid] Calling callPaintCalculationApi for row:', { rowIndex, labourRow });
      callPaintCalculationApi(labourRow, rowIndex);
    }
  }, [callLabourCalculationApi, callPaintCalculationApi, labourList]);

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
        defaultColDef,
        animateRows: true,
        headerHeight: 56,
        rowHeight: 34,
        suppressColumnVirtualisation: true,
        onGridReady,
        onCellValueChanged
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

  // Handle click events for action buttons
  useEffect(() => {
    const handleGridClick = (e: Event) => {
      const target = e.target as HTMLElement;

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
        showToast('New labour row added');
      }, 100);
    };

    window.addEventListener('addNewRow', handleAddNewRow);
    return () => window.removeEventListener('addNewRow', handleAddNewRow);
  }, [gridApi]);

  const computeTotals = (api: any) => {
    if (!api) return;

    const totals = {
      estimated: 0, replace: 0, repair: 0, paintEstimate: 0, allowed: 0,
      labEstimateGst: 0, replaceGst: 0, repairGst: 0, allowedLab: 0, labourGstT: 0,
      paintEstimateGst: 0, allowedPaintGst: 0, paint75Labour: 0, gstPaint75Labour: 0,
      paint25Part: 0, gstPaint25Part: 0
    };

    api.forEachNode((node: any) => {
      if (node.rowPinned) return;
      const d = node.data || {};

      totals.estimated += parseNumber(d.estimated);
      totals.replace += parseNumber(d.replace);
      totals.repair += parseNumber(d.repair);
      totals.paintEstimate += parseNumber(d.paintEstimate);
      totals.allowed += parseNumber(d.allowed);
      totals.labEstimateGst += parseNumber(d.labEstimateGst);
      totals.replaceGst += parseNumber(d.replaceGst);
      totals.repairGst += parseNumber(d.repairGst);
      totals.allowedLab += parseNumber(d.allowedLab);
      totals.labourGstT += parseNumber(d.labourGstT);
      totals.paintEstimateGst += parseNumber(d.paintEstimateGst);
      totals.allowedPaintGst += parseNumber(d.allowedPaintGst);
      totals.paint75Labour += parseNumber(d.paint75Labour);
      totals.gstPaint75Labour += parseNumber(d.gstPaint75Labour);
      totals.paint25Part += parseNumber(d.paint25Part);
      totals.gstPaint25Part += parseNumber(d.gstPaint25Part);
    });

    const pinned = [{
      sr: '', hsn: '', partsName: 'Sub Total', remark: '', estimated: totals.estimated,
      replace: totals.replace, repair: totals.repair, paintEstimate: totals.paintEstimate,
      less: '', allowed: totals.allowed, comment: '', labGst: '',
      labEstimateGst: totals.labEstimateGst, replaceGst: totals.replaceGst, repairGst: totals.repairGst,
      allowedLab: totals.allowedLab, labourGstT: totals.labourGstT, paintEstimateGst: totals.paintEstimateGst,
      allowedPaintGst: totals.allowedPaintGst, paint75Labour: totals.paint75Labour, gstPaint75Labour: totals.gstPaint75Labour,
      paint25Part: totals.paint25Part, gstPaint25Part: totals.gstPaint25Part, action: ''
    }];

    api.setPinnedBottomRowData(pinned);
    setStatusText(`Total Estimated: ${fmt(totals.estimated)} | Total Allowed: ${fmt(totals.allowed)} | Total Paint: ${fmt(totals.paintEstimate)}`);
  };

  const createBlankItem = (): LabourRowData => ({
    sr: nextSr++, hsn: 998729, partsName: 'New Part', remark: '', estimated: 0,
    replace: 0, repair: 0, paintEstimate: 0, less: '', allowed: 0, comment: '',
    labGst: '18%', labEstimateGst: 0, replaceGst: 0, repairGst: 0, allowedLab: 0,
    labourGstT: 0, paintEstimateGst: 0, allowedPaintGst: 0, paint75Labour: 0,
    gstPaint75Labour: 0, paint25Part: 0, gstPaint25Part: 0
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
        showToast('New labour row added below');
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
          showToast('Labour row deleted');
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

    if (field === 'labTaxPaid' && gridApi) {
      // Apply logic for labour tax paid
      showToast(checked ? 'Labour tax paid applied' : 'Labour tax paid removed');
    }

    if (field === 'paintTaxPaid' && gridApi) {
      // Apply logic for paint tax paid
      showToast(checked ? 'Paint tax paid applied' : 'Paint tax paid removed');
    }
  };

  const handleSave = () => {
    if (!gridApi) return;

    const data: any[] = [];
    gridApi.forEachNode((node: any) => {
      if (!node.rowPinned && node.data) data.push(node.data);
    });

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    localStorage.setItem(`surveymaster_labour_backup_${timestamp}`, JSON.stringify(data));
    localStorage.setItem('surveymaster_labour', JSON.stringify(data));

    showToast('Labour data saved successfully');
  };

  const handleExport = () => {
    if (gridApi) {
      gridApi.exportDataAsCsv({
        fileName: 'labour_export.csv',
        processCellCallback: (params: any) => {
          if (typeof params.value === 'number') {
            return fmt(params.value);
          }
          return params.value;
        }
      });
      showToast('Labour data exported successfully');
    }
  };

  const toggleRightColumns = () => {
    if (!gridColumnApi) {
      showToast('Grid not ready yet', 2000);
      return;
    }

    const rightColumns = [
      'labEstimateGst', 'replaceGst', 'repairGst', 'allowedLab', 'labourGstT',
      'paintEstimateGst', 'allowedPaintGst', 'paint75Labour', 'gstPaint75Labour',
      'paint25Part', 'gstPaint25Part', 'action'
    ];

    const newRightShown = !rightColsShown;
    setRightColsShown(newRightShown);

    rightColumns.forEach(colId => {
      try {
        gridColumnApi.setColumnVisible(colId, newRightShown);
      } catch (e) {
        console.warn(`Failed to toggle column ${colId}:`, e);
      }
    });

    showToast(newRightShown ? 'Right columns shown' : 'Right columns hidden');
  };

  return (
    <div>
      {/* Tools Row */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex gap-2 items-center">
          <Button
            onClick={handleSave}
            className="bg-gradient-to-b from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white"
            title="Save Labour Data"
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
            className="w-64"
          />
        </div>

        <div className="flex items-center gap-3">
          <Label className="flex items-center gap-2">
            <Checkbox
              checked={checkboxes.labTaxPaid}
              onCheckedChange={(checked) => handleCheckboxChange('labTaxPaid', !!checked)}
            />
            <span className="text-sm">Labour Tax paid</span>
          </Label>

          <Label className="flex items-center gap-2">
            <Checkbox
              checked={checkboxes.paintTaxPaid}
              onCheckedChange={(checked) => handleCheckboxChange('paintTaxPaid', !!checked)}
            />
            <span className="text-sm">Paint Tax paid</span>
          </Label>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Button
            onClick={toggleRightColumns}
            variant="outline"
            size="sm"
            title={rightColsShown ? "Hide Right Columns" : "Show Right Columns"}
          >
            <Columns className="w-4 h-4" />
          </Button>

          <Button onClick={handleExport} variant="outline" size="sm" title="Export">
            <FileDown className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="mt-4">
        {/* AG Grid */}
        <div
          ref={gridRef}
          style={{ height: `${gridHeight}px` }}
          className={`w-full ${isDarkTheme ? 'ag-theme-alpine-dark' : 'ag-theme-alpine'} rounded overflow-hidden shadow-sm`}
          role="region"
          aria-label="Labour assessment grid"
        />

        {/* Status Bar */}
        <div className="flex items-center justify-between mt-2 text-sm text-gray-600 dark:text-gray-400">
          <span>{statusText}</span>
          <span className="text-xs">Labour Assessment • Right-click for context menu</span>
        </div>
      </div>
    </div>
  );
}