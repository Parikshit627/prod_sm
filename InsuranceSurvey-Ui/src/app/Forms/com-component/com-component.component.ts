import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import {

  ColDef, GridReadyEvent, CellClickedEvent, CellValueChangedEvent, SideBarDef, RowClassRules, GetRowIdParams, CellStyle,
  IRowNode, ValueGetterParams, RowDragCallbackParams, EditableCallbackParams, ValueParserParams, ValueFormatterParams,
  CellKeyDownEvent, FullWidthCellKeyDownEvent, Column, GridApi, ColumnApi
} from 'ag-grid-community';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import Papa from 'papaparse';
import { trigger, state, style, animate, transition } from '@angular/animations';
import { ConfirmDialogComponent } from 'src/app/Pages/confirm-dialog/confirm-dialog.component';
//import * as XLSX from 'xlsx';
import * as XLSX from 'xlsx-js-style';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { ViewChild, TemplateRef } from '@angular/core';
import { StatuspannelComponent } from '../statuspannel/statuspannel.component';
import { parseClipboard } from './smart-copy/parse.js';
import { SmartCopyDialogComponent } from './smart-copy-dialog/smart-copy-dialog.component';
@Component({
  selector: 'app-com-component',
  templateUrl: './com-component.component.html',
  styleUrls: ['./com-component.component.scss'],
  animations: [
    trigger('slideInOut', [
      state('in', style({ transform: 'translateX(0)' })),
      state('out', style({ transform: 'translateX(100%)' })),
      transition('out => in', animate('0.4s ease-in-out')),
      transition('in => out', animate('0.4s ease-in-out'))
    ])
  ]
})
export class ComComponentComponent implements OnInit {

  @ViewChild('statusPanelParts') statusPanelParts!: StatuspannelComponent;
  @ViewChild('statusPanelLabour') statusPanelLabour!: StatuspannelComponent;
  @ViewChild('importValidationDialog') importValidationDialog!: TemplateRef<any>;

  validationSummary = {
    total: 0,
    valid: 0,
    invalid: 0,
    duplicate: 0,
    records: [] as any[]
  };
  importParentRow: any = null;
  importTargetRowObject: any = null;
  dialogRefImport: any = null;

  isBreakdownVisible: boolean = false;
  isSyncPartToLabour: boolean = true;
  isPaintBifurcationEnabled: boolean = false;
  @Output() paintBifurcationChange = new EventEmitter<boolean>();
  @Output() partsLabourSaved = new EventEmitter<boolean>();//abhi
  public liveTotals: any = {};
  showPartsPanel: boolean = true;
  showLabourPanel: boolean = false;

  isIMT23: boolean = false;
  gstEnabled: boolean = true;
  gstType: string = 'CGST & SGST';

  labourGSTEnabled: boolean = true;
  labourGSTType: string = 'CGST & SGST';

  [x: string]: any;
  invoiceForm: FormGroup;
  rowData: any[] = [];
  partsData: any[] = [];
  labourData: any[] = [];
  currentData: any[] = [];
  currentColumnDefs: ColDef[] = [];
  quickFilterText: string = '';
  materialType: any;
  companyGenId: any;
  insurenceGenId: any;
  currentHeading: string = '';
  isZeroDepPolicy: boolean = true;
  currentTable: 'parts' | 'labour' | null = null;
  statusRowData: any = {};
  isImtColumnsVisible: boolean = false; // Track toggle state, default to false (hidden)
  gstOnEstimate: boolean = true; // Default on (Yes - Tax Paid, GST Portion = 0)
  accidentalLabour: boolean = true; // Changed from true to false
  paintLabour: boolean = true; // Changed from true to false
  // defaultColDef: ColDef = {
  //   flex: 1,
  //   minWidth: 80,
  //   filter: true,
  //   sortable: true,
  //   resizable: true,
  //   editable: true,
  //   singleClickEdit: false,
  //   floatingFilter: false,
  //   suppressMenu: true,
  //   filterParams: { suppressFilterButton: false },

  //   suppressKeyboardEvent: (params: any) => {

  //     const key = params.event.key;

  //     // allow copy/paste
  //     if (
  //       params.event.ctrlKey ||
  //       params.event.metaKey
  //     ) {
  //       return false;
  //     }

  //     // navigation while editing
  //     if (
  //       params.editing &&
  //       (
  //         key === 'ArrowUp' ||
  //         key === 'ArrowDown' ||
  //         key === 'ArrowLeft' ||
  //         key === 'ArrowRight' ||
  //         key === 'Tab' ||
  //         key === 'Enter'
  //       )
  //     ) {

  //       params.api.stopEditing();

  //       return false;
  //     }

  //     return false;
  //   }
  // };

  defaultColDef: ColDef = {
    flex: 1,
    minWidth: 80,
    filter: true,
    sortable: true,
    resizable: true,
    editable: true,
    singleClickEdit: false,
    floatingFilter: false,
    suppressMenu: true,

    suppressKeyboardEvent: (params: any) => {

      const key = params.event.key;

      // allow ctrl shortcuts
      if (
        params.event.ctrlKey ||
        params.event.metaKey
      ) {
        return false;
      }

      // FIX: keyboard navigation after mouse click
      if (
        key === 'ArrowUp' ||
        key === 'ArrowDown' ||
        key === 'ArrowLeft' ||
        key === 'ArrowRight'
      ) {
        params.api.stopEditing();

        setTimeout(() => {

          const focusedCell = params.api.getFocusedCell();

          if (!focusedCell) return;

          params.api.startEditingCell({
            rowIndex: focusedCell.rowIndex,
            colKey: focusedCell.column.getColId()
          });

          setTimeout(() => {

            const input = document.querySelector(
              '.ag-cell-focus input'
            ) as HTMLInputElement;

            if (input) {

              input.focus();

              input.select();

            }

          });

        });

        return false;
      }

      // enter/tab navigation
      // if (
      //   key === 'Enter' ||
      //   key === 'Tab'
      // ) {

      //   setTimeout(() => {

      //     const input = document.querySelector(
      //       '.ag-cell-focus input'
      //     ) as HTMLInputElement;

      //     if (input) {
      //       input.focus();
      //       input.select();
      //     }

      //   });

      //   return false;
      // }

      return false;
    }
  };

  // cellStyle: (params: any): CellStyle => {
  //   const isPinnedBottom = params.node.rowPinned === 'bottom';
  //   const isSubRow = (params.data as any)?.isSubRow;
  //   const isEditable = params.colDef.editable !== false;
  //   const isNumberColumn = params.colDef.filter === 'agNumberColumnFilter' || [
  //     'estimated', 'allowed', 'gst', 'exDep', 'exAllowed', 'exTax', 'assessed', 'taxPaid', 'tax',
  //     'metalParts', 'metalGst', 'metalDep', 'plasticParts', 'plasticGst', 'plasticDep',
  //     'glassParts', 'glassGst', 'secondHand', 'secondHandGst', 'secondHandDep',
  //     'otherParts', 'otherGst', 'otherDep', 'totalParts', 'gst18Percent', 'tax18Percent',
  //     'dep18Percent', 'gst28Percent', 'tax28Percent', 'dep28Percent', 'gst0Percent',
  //     'tax0Percent', 'dep0Percent', 'gst5Percent', 'tax5Percent', 'dep5Percent',
  //     'replace', 'repair', 'paintEstimate', 'less', 'labGst', 'estimateGst', 'replaceGst',
  //     'repairGst', 'paintEstimateGst', 'allowedPaintGst'
  //   ].includes(params.column.getColId());

  //   if (isSubRow) {
  //     return {
  //       'border-right': '1px solid #000000',
  //       'box-sizing': 'border-box',
  //       'background-color': '#98FB98',
  //       'color': '#2c3e50',
  //       'font-weight': 'normal',
  //       'text-align': isNumberColumn ? 'right' : 'left',
  //       'padding': '0 2px',
  //       'font-size': '12px',
  //       'font-style': 'italic',
  //       'border-left': '4px solid #3498db',
  //       'border-bottom': '1px solid #bdc3c7'
  //     };
  //   }

  //   return {
  //     'border-right': '1px solid #000000',
  //     'box-sizing': 'border-box',
  //     'background-color': isPinnedBottom ? '#4a90e2' : (isEditable ? (params.node.rowIndex != null && (params.node.rowIndex + 1) % 2 === 1 ? '#E6F5F5' : '#FFFFFF') : '#e6f1cfff'),
  //     'color': isPinnedBottom ? '#ffffff' : '#000000',
  //     'font-weight': isPinnedBottom ? 'bold' : 'normal',
  //     'text-align': isNumberColumn ? 'right' : (isPinnedBottom ? 'right' : 'left'),
  //     'padding': isEditable ? '0 2px' : '0 4px',
  //     'font-size': isEditable ? '12px' : '14px',
  //     'font-style': 'normal',
  //     'border-left': 'none',
  //     'border-bottom': 'none'
  //   };
  // }

  gridOptions = {

    enterNavigatesVertically: true,
    enterNavigatesVerticallyAfterEdit: true,

    singleClickEdit: true,

    stopEditingWhenCellsLoseFocus: true,

    enableRangeSelection: true,
    enableFillHandle: true,

    suppressClipboardPaste: false,


    copyHeadersToClipboard: false,

    ensureDomOrder: true,




    suppressKeyboardEvent: (params: any) => {

      const key = params.event.key;

      // allow copy/paste
      if (
        params.event.ctrlKey ||
        params.event.metaKey
      ) {
        return false;
      }

      // navigation while editing
      if (
        params.editing &&
        (
          key === 'ArrowUp' ||
          key === 'ArrowDown' ||
          key === 'ArrowLeft' ||
          key === 'ArrowRight' ||
          key === 'Tab'
        )
      ) {

        params.api.stopEditing();

        return false;
      }

      return false;
    }
  };

  rowClassRules: RowClassRules = {
    'has-remark-row': (params: any) => {
      if (!params.data) return false;
      const parsed = this.parsePartName(params.data.partsName);
      return !!(parsed.remark && parsed.remark.trim() !== '' && !params.data.showRemarkInput);
    },
    'editing-remark-row': (params: any) => {
      return !!(params.data && params.data.showRemarkInput);
    }
  };

  parsePartName(partsName: string) {
    if (!partsName) return { actualPartName: '', remark: '' };
    const delimiter = '\nRemark : ';
    const index = partsName.indexOf(delimiter);
    if (index !== -1) {
      return {
        actualPartName: partsName.substring(0, index),
        remark: partsName.substring(index + delimiter.length)
      };
    }
    return { actualPartName: partsName, remark: '' };
  }

/*   togglePaintBifurcation(): void {
  console.log(
    '75% / 25% Bifurcation:',
    this.isPaintBifurcationEnabled ? 'ON' : 'OFF'
  );

  if (this.currentTable === 'labour' && this.gridApi) {
    this.gridApi.forEachNode((rowNode: IRowNode<any>) => {
      if (rowNode && rowNode.data) {
        this.recalculateRow(rowNode);
      }
    });

    this.gridApi.refreshCells({
      columns: [
        'paint75Labour',
        'gstPaint75Labour',
        'paint25Part',
        'gstPaint25Part'
      ],
      force: true
    });

    this.updatePinnedBottomRow();
  }
} */

  togglePaintBifurcation(): void {
  console.log(
    '75% / 25% Bifurcation:',
    this.isPaintBifurcationEnabled ? 'ON' : 'OFF'
  );

  this.paintBifurcationChange.emit(this.isPaintBifurcationEnabled);

  if (this.currentTable === 'labour' && this.gridApi) {
    this.gridApi.forEachNode((rowNode: IRowNode<any>) => {
      if (rowNode && rowNode.data) {
        this.recalculateRow(rowNode);
      }
    });

    this.gridApi.refreshCells({
      columns: [
        'paint75Labour',
        'gstPaint75Labour',
        'paint25Part',
        'gstPaint25Part'
      ],
      force: true
    });

    this.updatePinnedBottomRow();
  }
}

  buildPartName(actualPartName: string, remark: string) {
    if (!remark || remark.trim() === '') return actualPartName;
    return `${actualPartName}\nRemark : ${remark.trim()}`;
  }

  findCorrespondingPartRow(labourRow: any): any {
    if (!labourRow) return null;
    
    // 1. If synced, sNo is identical
    if (this.isSyncPartToLabour) {
      const matched = this.partsData.find(part => part.sNo === labourRow.sNo);
      if (matched) return matched;
    }

    // 2. Otherwise, match by actualPartName and hierarchy
    const labPartName = this.parsePartName(labourRow.partsName || '').actualPartName.toLowerCase().trim();
    if (!labPartName) return null;

    if (labourRow.isSubRow) {
      // Match child by actual part name and parent's actual part name
      const parentLabourRow = this.labourData.find(r => !r.isSubRow && r.sNo === labourRow.parentSNo);
      const parentLabName = parentLabourRow ? this.parsePartName(parentLabourRow.partsName || '').actualPartName.toLowerCase().trim() : '';

      return this.partsData.find(part => {
        if (!part.isSubRow) return false;
        const partNameParsed = this.parsePartName(part.partsName || '').actualPartName.toLowerCase().trim();
        if (partNameParsed !== labPartName) return false;

        const parentPartRow = this.partsData.find(r => !r.isSubRow && r.sNo === part.parentSNo);
        const parentPartName = parentPartRow ? this.parsePartName(parentPartRow.partsName || '').actualPartName.toLowerCase().trim() : '';
        return parentLabName === parentPartName;
      });
    } else {
      // Match main row by actual part name
      return this.partsData.find(part => {
        if (part.isSubRow) return false;
        const partNameParsed = this.parsePartName(part.partsName || '').actualPartName.toLowerCase().trim();
        return partNameParsed === labPartName;
      });
    }
  }

  getRowHeight = (params: any) => {
    if (params.data) {
      if (params.data.showRemarkInput) {
        return 110;
      }
      const parsed = this.parsePartName(params.data.partsName);
      if (parsed.remark && parsed.remark.trim() !== '') {
        return 70;
      }
    }
    return 38;
  };

  private gridApi: any;
  private gridColumnApi: any;
  apiConstant = API_PATH;
  columnDefsParts: ColDef[] = [];
  columnDefsLabour: ColDef[] = [];
  showStatusPanel: boolean = false;
  activeValidationFilter: 'all' | 'valid' | 'invalid' | 'duplicate' = 'all';

  MetalDepreciation: any[] = [];
  depMap = new Map<string, number>();
  statusBar = {
    statusPanels: [
      { statusPanel: 'agTotalAndFilteredRowCountComponent', align: 'left' },
      { statusPanel: 'agTotalRowCountComponent', align: 'center' },
      { statusPanel: 'agFilteredRowCountComponent' },
      { statusPanel: 'agSelectedRowCountComponent' },
      { statusPanel: 'agAggregationComponent' }
    ]
  };
  sideBar: SideBarDef = {
    toolPanels: [
      { id: 'columns', labelDefault: 'Columns', labelKey: 'columns', iconKey: 'columns', toolPanel: 'agColumnsToolPanel' },
      { id: 'filters', labelDefault: 'Filters', labelKey: 'filters', iconKey: 'filter', toolPanel: 'agFiltersToolPanel' }
    ],
    defaultToolPanel: 'filters'
  };

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private service: CommonService,
    private dialog: MatDialog
  ) {
    this.invoiceForm = this.fb.group({
      invoiceNumber: [''],
      amount: [''],
      issuedOn: [''],
      receivedOn: ['']
    });
  }
  ngOnInit(): void {
    this.companyGenId = localStorage.getItem('companyGenId');
    this.insurenceGenId = localStorage.getItem('insurenceGenId');
    this.initializeTables();
    this.showParts();

    this.fetchMetalDep();
    this.togglePolicyType(); // Ensure initial calculations respect Zero Dep Policy
    this.onTogglePartGST();
    this.onToggleLabourGST();
    this.invoiceForm.get('amount')?.valueChanges.subscribe(value => {
      if (value !== '' && value !== null) {
        const formattedValue = parseFloat(value) ? Number(parseFloat(value).toFixed(2)) : 0;
        this.invoiceForm.get('amount')?.setValue(formattedValue, { emitEvent: false });
      }
    });


  }



  togglePolicyType() {
    this.isZeroDepPolicy = !this.isZeroDepPolicy;
    console.log('Policy toggled to:', this.isZeroDepPolicy ? 'Zero Dep' : 'Normal');

    if (this.currentTable === 'parts') {
      this.gridApi.forEachNode((rowNode: IRowNode<any>) => {
        if (rowNode && rowNode.data) {
          this.recalculateRow(rowNode);
        }
      });
      this.gridApi.refreshCells({ columns: ['exDep', 'exAllowed', 'exTax', 'assessed', 'taxPaid', 'tax'], force: true });
      this.updatePinnedBottomRow();
    }
  }
  getRowId(params: any): string {
    const data = params && params.data ? params.data : params;
    if (!data) return '';
    return data.id ? data.id.toString() : `${data.sNo}-${data.partsName || 'empty'}-${data.createdDtm || 'no-date'}`;
  }
  // In your component class, add this array of header colors
  // headerColors = [
  //   '#FFE4E1', '#E6E6FA', '#F0FFF0', '#F0F8FF', '#F5F5DC', 
  //   '#FFEFD5', '#FDF5E6', '#FAF0E6', '#FAFAD2', '#E0FFFF',
  //   '#E6E6FA', '#FFF0F5', '#F5F5F5', '#FFE4E1', '#F0FFF0',
  //   '#F0F8FF', '#F5F5DC', '#FFEFD5', '#FDF5E6', '#FAF0E6'
  // ];

  // Helper function to create column definitions with header styling
  // createHeaderStyledColumnDefs(columnDefs: ColDef[]): ColDef[] {
  //   return columnDefs.map((colDef, index) => {
  //     const colorIndex = index % this.headerColors.length;
  //     return {
  //       ...colDef,
  //       headerClass: `custom-header-${colorIndex}`,
  //     };
  //   });
  // }
  initializeTables() {
    const typeOptions = ['M', 'P', 'G', 'S', 'O'];
    const gstRateOptions = ['18%', '0%', '5%'];
    const numberParserAndFormatter = {
      valueParser: (params: ValueParserParams) => {
        const value = parseFloat(params.newValue);
        return isNaN(value) ? 0 : Number(value.toFixed(2));
      },
      valueFormatter: (params: ValueFormatterParams) => {
        return params.value != null ? params.value.toFixed(2) : '0.00';
      }
    };

    // --- PARTS TABLE DEFINITIONS (Kept as is, briefly included for context) ---
    this.columnDefsParts = [
      {
        headerName: 'Sr.', field: 'sNo',
        valueGetter: (params: ValueGetterParams) => {
          if (!params.node || params.node.rowIndex == null) return '';
          if (params.data.isSubRow) return `${params.data.parentSNo}.${params.data.subRowIndex}`;
          return params.data.sNo || (params.node.rowIndex + 1);
        },
        width: 50, minWidth: 50, suppressSizeToFit: true,
        cellStyle: { 'text-align': 'center' }, headerClass: 'center-aligned-header',
        rowDrag: (params: RowDragCallbackParams) => !params.data.isSubRow,
        filter: false, editable: false
      },
      { headerName: 'HSN', field: 'hsn', width: 70, minWidth: 70, maxWidth: 400, filter: false, editable: true },
      {
        headerName: 'Parts Name',
        field: 'partsName',
        cellStyle: { 'text-align': 'left' },
        width: 240, minWidth: 200, maxWidth: 500, filter: false,
        editable: true,
        valueGetter: (params: any) => {
          if (!params.data) return '';
          return this.parsePartName(params.data.partsName).actualPartName;
        },
        valueSetter: (params: any) => {
          if (!params.data) return false;
          const parsed = this.parsePartName(params.data.partsName);
          params.data.partsName = this.buildPartName(params.newValue, parsed.remark);
          return true;
        },
        cellRenderer: (params: any) => {
          if (params.node.rowPinned) {
            return params.value || '';
          }
          const parsed = this.parsePartName(params.data?.partsName || '');
          const actualPartName = parsed.actualPartName;
          const remark = parsed.remark;

          setTimeout(() => {
            const cellEl = params.eGridCell || params.eParentOfValue;
            if (!cellEl) return;
            const rowEl = cellEl.closest('.ag-row');
            if (!rowEl) return;

            const existing = rowEl.querySelector('.custom-remark-row-container');
            if (existing) {
              existing.remove();
            }

            const isEditing = params.data?.showRemarkInput;
            const hasRemark = remark && remark.trim() !== '';

            if (isEditing) {
              const container = document.createElement('div');
              container.className = 'custom-remark-row-container editing-remark';
              container.innerHTML = `
                <div class="remark-editor-wrapper" style="display: flex; align-items: center; gap: 8px; width: 100%; box-sizing: border-box; padding: 6px 12px;">
                  <span style="font-size: 12px; font-weight: bold; color: #555; white-space: nowrap;">Remark :</span>
                  <textarea class="remark-input-area" placeholder="Enter remark for this part..." style="flex: 1; height: 48px; padding: 4px 8px; font-size: 12px; border: 1px solid #ccc; border-radius: 4px; resize: none; box-sizing: border-box;">${remark}</textarea>
                  <div class="remark-editor-btns" style="display: flex; flex-direction: column; gap: 4px;">
                    <button class="remark-btn save" style="background-color: #28a745; color: white; border: none; padding: 3px 10px; font-size: 11px; border-radius: 3px; cursor: pointer;">Save</button>
                    <button class="remark-btn cancel" style="background-color: #dc3545; color: white; border: none; padding: 3px 10px; font-size: 11px; border-radius: 3px; cursor: pointer;">Cancel</button>
                  </div>
                </div>
              `;
              
              rowEl.appendChild(container);

              const textarea = container.querySelector('.remark-input-area') as HTMLTextAreaElement;
              const saveBtn = container.querySelector('.remark-btn.save') as HTMLButtonElement;
              const cancelBtn = container.querySelector('.remark-btn.cancel') as HTMLButtonElement;

              saveBtn.onclick = (e) => {
                e.stopPropagation();
                const newRemark = textarea.value.trim();
                if (!newRemark) {
                  alert('Remark cannot be empty');
                  return;
                }
                params.data.partsName = this.buildPartName(actualPartName, newRemark);
                params.data.showRemarkInput = false;
                params.api.resetRowHeights();
                params.api.refreshCells({ rowNodes: [params.node], force: true });
              };

              cancelBtn.onclick = (e) => {
                e.stopPropagation();
                params.data.showRemarkInput = false;
                params.api.resetRowHeights();
                params.api.refreshCells({ rowNodes: [params.node], force: true });
              };
            } else if (hasRemark) {
              const container = document.createElement('div');
              container.className = 'custom-remark-row-container display-remark';
              container.innerHTML = `
                <div class="remark-display-wrapper" style="display: flex; align-items: center; justify-content: space-between; width: 100%; box-sizing: border-box; padding: 4px 12px;">
                  <span style="font-size: 12px; color: #555;"><strong style="color: #333;">Remark :</strong> ${remark}</span>
                  <div class="remark-display-actions" style="display: flex; gap: 8px;">
                    <a href="javascript:void(0)" class="remark-link edit" style="font-size: 11px; color: #007bff; text-decoration: none;">Edit</a>
                    <a href="javascript:void(0)" class="remark-link delete" style="font-size: 11px; color: #dc3545; text-decoration: none;">Delete</a>
                  </div>
                </div>
              `;

              rowEl.appendChild(container);

              const editLink = container.querySelector('.remark-link.edit') as HTMLAnchorElement;
              const deleteLink = container.querySelector('.remark-link.delete') as HTMLAnchorElement;

              editLink.onclick = (e) => {
                e.stopPropagation();
                params.data.showRemarkInput = true;
                params.api.resetRowHeights();
                params.api.refreshCells({ rowNodes: [params.node], force: true });
              };

              deleteLink.onclick = (e) => {
                e.stopPropagation();
                params.data.partsName = actualPartName;
                params.data.showRemarkInput = false;
                params.api.resetRowHeights();
                params.api.refreshCells({ rowNodes: [params.node], force: true });
              };
            }
          }, 0);

          return `<span>${actualPartName}</span>`;
        }
      },
      { headerName: 'Type', field: 'type', width: 70, minWidth: 70, maxWidth: 400, filter: false, cellEditor: 'agSelectCellEditor', cellEditorParams: { values: typeOptions }, editable: true, cellStyle: { 'text-align': 'center' }, headerClass: 'center-aligned-header' },
      { headerName: 'Dep', field: 'dep', cellStyle: { 'text-align': 'right' }, headerClass: 'right-aligned-header', width: 60, minWidth: 60, maxWidth: 400, filter: false, editable: true },
      { headerName: 'Estimated', cellStyle: { 'text-align': 'right', 'font-weight': 'bold' }, headerClass: 'right-aligned-header', field: 'estimated', width: 100, minWidth: 100, maxWidth: 400, filter: false, aggFunc: 'sum', ...numberParserAndFormatter, editable: true },
      { headerName: 'QE-QA', field: 'qeQa', cellStyle: { 'text-align': 'right' }, headerClass: 'right-aligned-header', width: 70, minWidth: 70, maxWidth: 400, filter: false, editable: (params: EditableCallbackParams) => !params.data.isSubRow },
      { headerName: 'Remarks', field: 'remarks', cellStyle: { 'color': '#3F51B5' }, width: 100, minWidth: 100, maxWidth: 400, filter: false, editable: (params: EditableCallbackParams) => !params.data.isSubRow },
      { headerName: 'Allowed', cellStyle: { 'text-align': 'right' }, headerClass: 'right-aligned-header', field: 'allowed', width: 100, minWidth: 100, maxWidth: 150, filter: false, aggFunc: 'sum', ...numberParserAndFormatter, editable: true },
      //{ headerName: 'GST Rate', cellStyle: { 'text-align': 'right' }, headerClass: 'right-aligned-header', field: 'gstRate', width: 80, minWidth: 80, maxWidth: 400, filter: false, cellEditor: 'agSelectCellEditor', cellEditorParams: { values: gstRateOptions }, editable: (params: EditableCallbackParams) => !params.data.isSubRow },
      { headerName: 'GST Rate', cellStyle: { 'text-align': 'right' }, headerClass: 'right-aligned-header', field: 'gstRate', width: 80, minWidth: 80, maxWidth: 400, filter: false, editable: (params: EditableCallbackParams) => !params.data.isSubRow && ['18%', '0%', '5%'].includes(params.data.gstRate), cellEditor: 'agSelectCellEditor', cellEditorParams: { values: gstRateOptions } },
      { headerName: 'All GST', cellStyle: { 'text-align': 'right' }, headerClass: 'right-aligned-header', field: 'gst', width: 80, minWidth: 80, maxWidth: 400, filter: false, aggFunc: 'sum', editable: false, ...numberParserAndFormatter },
      { headerName: 'Bill Sr', cellStyle: { 'text-align': 'right' }, headerClass: 'right-aligned-header', field: 'billSr', width: 70, minWidth: 70, maxWidth: 400, filter: false, editable: (params: EditableCallbackParams) => !params.data.isSubRow },
      { headerName: 'Ex Dep', cellStyle: { 'text-align': 'right', 'color': '#800000' }, headerClass: 'right-aligned-header', field: 'exDep', width: 80, minWidth: 80, maxWidth: 400, filter: false, aggFunc: 'sum', editable: false, ...numberParserAndFormatter },
      { headerName: 'Ex Allowed', cellStyle: { 'text-align': 'right', 'color': '#FF00FF' }, headerClass: 'right-aligned-header', field: 'exAllowed', width: 100, minWidth: 100, maxWidth: 400, filter: false, aggFunc: 'sum', editable: false, ...numberParserAndFormatter },
      { headerName: 'Ex Tax', cellStyle: { 'text-align': 'right' }, headerClass: 'right-aligned-header', field: 'exTax', width: 80, minWidth: 80, maxWidth: 400, filter: false, aggFunc: 'sum', editable: false, ...numberParserAndFormatter },
      { headerName: 'Assessed', cellStyle: { 'text-align': 'right', 'color': '#006400', 'font-weight': 'bold' }, headerClass: 'right-aligned-header', field: 'assessed', width: 100, minWidth: 100, maxWidth: 400, filter: false, aggFunc: 'sum', editable: false, ...numberParserAndFormatter },
      {
        headerName: 'IMT', field: 'imt', cellEditor: 'agSelectCellEditor', cellEditorParams: { values: ['Yes', 'No'] }, width: 60, minWidth: 60, maxWidth: 200, filter: false, cellStyle: { 'text-align': 'center' }, headerClass: 'center-aligned-header', editable: (params: EditableCallbackParams) => !params.data.isSubRow,
        cellRenderer: (params: any) => { if (params.node.rowPinned || params.data.isSubRow) { return params.value || 'No'; } return params.value || 'No'; }
      },
      // Breakdown Parts columns (Hidden)
      {
        headerName: 'M. Assemble',
        field: 'majorAssemble',
        width: 80,
        hide: true,
        editable: false,
        filter: false,

        cellRenderer: (params: any) => {
          if (params.data.isSubRow) {
            return '';
          }

          const icon = params.value ? '▼' : '▶';

          return `
      <span
        class="toggle-icon"
        style="
          cursor:pointer;
          font-size:16px;
          font-weight:bold;
          user-select:none;
        "
      >
        ${icon}
      </span>
    `;
        },

        onCellClicked: (params: CellClickedEvent) => {
          if (params.data.isSubRow) {
            return;
          }

          params.event?.stopPropagation();

          this.toggleSubRows(params);
        }
      },
      { headerName: 'IMT23Cal', field: 'taxPaid', hide: true, width: 80, ...numberParserAndFormatter },
      { headerName: 'Est.Tax', field: 'tax', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: 'Metal Parts', field: 'metalParts', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: 'M-GST', field: 'metalGst', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: 'M-Dep', field: 'metalDep', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: 'Plastic Parts', field: 'plasticParts', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: 'P-GST', field: 'plasticGst', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: 'P-Dep', field: 'plasticDep', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: 'Glass Parts', field: 'glassParts', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: 'G-GST', field: 'glassGst', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: 'Second Hand', field: 'secondHand', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: 'S-GST', field: 'secondHandGst', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: 'S-DEP', field: 'secondHandDep', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: 'Other Parts', field: 'otherParts', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: 'O-GST', field: 'otherGst', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: 'O-DEP', field: 'otherDep', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: 'Total GST [Allowed]', field: 'totalParts', hide: true, width: 120, ...numberParserAndFormatter },
      { headerName: '18% GST Parts', field: 'gst18Percent', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: '18% Tax', field: 'tax18Percent', hide: true, width: 80, ...numberParserAndFormatter },
      { headerName: '18% DEP', field: 'dep18Percent', hide: true, width: 80, ...numberParserAndFormatter },
      { headerName: '28% GST Parts', field: 'gst28Percent', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: '28% Tax', field: 'tax28Percent', hide: true, width: 80, ...numberParserAndFormatter },
      { headerName: '28% DEP', field: 'dep28Percent', hide: true, width: 80, ...numberParserAndFormatter },
      { headerName: '0% GST Parts', field: 'gst0Percent', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: '0% Tax', field: 'tax0Percent', hide: true, width: 80, ...numberParserAndFormatter },
      { headerName: '0% DEP', field: 'dep0Percent', hide: true, width: 80, ...numberParserAndFormatter },
      { headerName: '5% GST Parts', field: 'gst5Percent', hide: true, width: 100, ...numberParserAndFormatter },
      { headerName: '5% Tax', field: 'tax5Percent', hide: true, width: 80, ...numberParserAndFormatter },
      { headerName: '5% DEP', field: 'dep5Percent', hide: true, width: 80, ...numberParserAndFormatter },

      // {
      //   headerName: 'Actions', field: 'actions',
      //   cellRenderer: (params: any) => {
      //     if (params.node.rowPinned) return '';
      //     if (params.data.isSubRow) {
      //       return params.data.showDeleteIcon ? `<div class="action-icons"><i class="material-icons delete-icon" data-action="delete">delete</i></div>` : '';
      //     }
      //     return `<div class="action-icons"><i class="material-icons delete-icon" data-action="delete">delete</i><i class="material-icons add-icon" data-action="add">add</i></div>`;
      //   },
      //   width: 80, minWidth: 80, maxWidth: 400, editable: false, pinned: 'right', suppressMenu: true, filter: false
      // }

      {
        headerName: 'Actions',
        field: 'actions',
        width: 165,
        minWidth: 165,
        maxWidth: 220,
        editable: false,
        pinned: 'right',
        suppressMenu: true,
        filter: false,

        // Select All checkbox in header
        headerCheckboxSelection: true,
        headerCheckboxSelectionFilteredOnly: true,

        // Row checkbox
        checkboxSelection: (params: any) => !params.node.rowPinned,

        cellRenderer: (params: any) => {

          if (params.node.rowPinned) return '';

          // Sub Row
          if (params.data.isSubRow) {
            return `
              <div class="action-icons" style="display:flex;align-items:center;gap:6px;">
                <i class="material-icons delete-icon" data-action="delete" title="Delete Sub-Part" style="cursor:pointer;">delete</i>
                <i class="material-icons add-sub-icon" data-action="addSubPart" title="Add Sub-Part" style="color: #6f42c1; cursor: pointer;">playlist_add</i>
                <i class="material-icons import-sub-icon" data-action="importSubParts" title="Import Sub-Parts" style="color: #2196F3; cursor: pointer;">file_upload</i>
                <i class="material-icons remark-icon" data-action="toggleRemark" title="Add/Edit Remark" style="color: #1a73e8; cursor:pointer;">comment</i>
              </div>
            `;
          }

          // Main Row
          return `
            <div class="action-icons" style="display:flex;align-items:center;gap:6px;">
              <i class="material-icons delete-icon" data-action="delete" title="Delete Row" style="cursor:pointer;">delete</i>
              <i class="material-icons add-icon" data-action="add" title="Add Main Row" style="cursor:pointer;">add</i>
              <i class="material-icons add-sub-icon" data-action="addSubPart" title="Add Sub-Part" style="color: #6f42c1; cursor: pointer;">playlist_add</i>
              <i class="material-icons remark-icon" data-action="toggleRemark" title="Add/Edit Remark" style="color: #1a73e8; cursor:pointer;">comment</i>
            </div>
          `;
        }
      }
    ];

    // --- LABOUR TABLE DEFINITIONS (UPDATED) ---
    // --- LABOUR TABLE DEFINITIONS (UPDATED) ---
    this.columnDefsLabour = [
      {
        headerName: 'Sr.',
        field: 'sNo',
        valueGetter: (params: ValueGetterParams) => {
          if (!params.node || params.node.rowIndex == null) return '';
          return params.data.isSubRow ? `${params.data.parentSNo}.${params.data.subRowIndex}` : params.data.sNo;
        },
        width: 50, minWidth: 50, maxWidth: 80,
        suppressSizeToFit: true, pinned: 'left',
        cellStyle: { 'text-align': 'center' }, headerClass: 'center-aligned-header',
        rowDrag: true, filter: false, editable: false
      },
      { headerName: 'HSN', field: 'hsn', width: 80, minWidth: 70, maxWidth: 150, filter: false },
      {
        headerName: 'Parts Name',
        field: 'partsName',
        width: 220,
        minWidth: 150,
        filter: false,
        editable: true,
        valueGetter: (params: any) => {
          if (!params.data) return '';
          return this.parsePartName(params.data.partsName).actualPartName;
        },
        valueSetter: (params: any) => {
          if (!params.data) return false;
          const parsed = this.parsePartName(params.data.partsName);
          params.data.partsName = this.buildPartName(params.newValue, parsed.remark);
          return true;
        },
        cellRenderer: (params: any) => {
          if (params.node.rowPinned) {
            return params.value || '';
          }
          const parsed = this.parsePartName(params.data?.partsName || '');
          const actualPartName = parsed.actualPartName;
          const remark = parsed.remark;

          setTimeout(() => {
            const cellEl = params.eGridCell || params.eParentOfValue;
            if (!cellEl) return;
            const rowEl = cellEl.closest('.ag-row');
            if (!rowEl) return;

            const existing = rowEl.querySelector('.custom-remark-row-container');
            if (existing) {
              existing.remove();
            }

            const isEditing = params.data?.showRemarkInput;
            const hasRemark = remark && remark.trim() !== '';

            if (isEditing) {
              const container = document.createElement('div');
              container.className = 'custom-remark-row-container editing-remark';
              container.innerHTML = `
                <div class="remark-editor-wrapper" style="display: flex; align-items: center; gap: 8px; width: 100%; box-sizing: border-box; padding: 6px 12px;">
                  <span style="font-size: 12px; font-weight: bold; color: #555; white-space: nowrap;">Remark :</span>
                  <textarea class="remark-input-area" placeholder="Enter remark for this part..." style="flex: 1; height: 48px; padding: 4px 8px; font-size: 12px; border: 1px solid #ccc; border-radius: 4px; resize: none; box-sizing: border-box;">${remark}</textarea>
                  <div class="remark-editor-btns" style="display: flex; flex-direction: column; gap: 4px;">
                    <button class="remark-btn save" style="background-color: #28a745; color: white; border: none; padding: 3px 10px; font-size: 11px; border-radius: 3px; cursor: pointer;">Save</button>
                    <button class="remark-btn cancel" style="background-color: #dc3545; color: white; border: none; padding: 3px 10px; font-size: 11px; border-radius: 3px; cursor: pointer;">Cancel</button>
                  </div>
                </div>
              `;
              
              rowEl.appendChild(container);

              const textarea = container.querySelector('.remark-input-area') as HTMLTextAreaElement;
              const saveBtn = container.querySelector('.remark-btn.save') as HTMLButtonElement;
              const cancelBtn = container.querySelector('.remark-btn.cancel') as HTMLButtonElement;

              saveBtn.onclick = (e) => {
                e.stopPropagation();
                const newRemark = textarea.value.trim();
                if (!newRemark) {
                  alert('Remark cannot be empty');
                  return;
                }
                params.data.partsName = this.buildPartName(actualPartName, newRemark);
                params.data.showRemarkInput = false;
                params.api.resetRowHeights();
                params.api.refreshCells({ rowNodes: [params.node], force: true });
              };

              cancelBtn.onclick = (e) => {
                e.stopPropagation();
                params.data.showRemarkInput = false;
                params.api.resetRowHeights();
                params.api.refreshCells({ rowNodes: [params.node], force: true });
              };
            } else if (hasRemark) {
              const container = document.createElement('div');
              container.className = 'custom-remark-row-container display-remark';
              container.innerHTML = `
                <div class="remark-display-wrapper" style="display: flex; align-items: center; justify-content: space-between; width: 100%; box-sizing: border-box; padding: 4px 12px;">
                  <span style="font-size: 12px; color: #555;"><strong style="color: #333;">Remark :</strong> ${remark}</span>
                  <div class="remark-display-actions" style="display: flex; gap: 8px;">
                    <a href="javascript:void(0)" class="remark-link edit" style="font-size: 11px; color: #007bff; text-decoration: none;">Edit</a>
                    <a href="javascript:void(0)" class="remark-link delete" style="font-size: 11px; color: #dc3545; text-decoration: none;">Delete</a>
                  </div>
                </div>
              `;

              rowEl.appendChild(container);

              const editLink = container.querySelector('.remark-link.edit') as HTMLAnchorElement;
              const deleteLink = container.querySelector('.remark-link.delete') as HTMLAnchorElement;

              editLink.onclick = (e) => {
                e.stopPropagation();
                params.data.showRemarkInput = true;
                params.api.resetRowHeights();
                params.api.refreshCells({ rowNodes: [params.node], force: true });
              };

              deleteLink.onclick = (e) => {
                e.stopPropagation();
                params.data.partsName = actualPartName;
                params.data.showRemarkInput = false;
                params.api.resetRowHeights();
                params.api.refreshCells({ rowNodes: [params.node], force: true });
              };
            }
          }, 0);

          return `<span>${actualPartName}</span>`;
        }
      },
      {
        headerName: 'Remark',
        field: 'remarks',
        width: 100,
        minWidth: 80,
        maxWidth: 200,
        filter: false,
        editable: (params: EditableCallbackParams) => !params.data.isSubRow
      },
      {
        headerName: 'Estimated', field: 'estimated', width: 90, minWidth: 80, maxWidth: 200, filter: false,
        aggFunc: 'sum', ...numberParserAndFormatter, cellStyle: { 'text-align': 'right' }, headerClass: 'right-aligned-header'
      },
      {
        headerName: 'Replace', field: 'replace', width: 90, minWidth: 80, maxWidth: 200, filter: false,
        aggFunc: 'sum', ...numberParserAndFormatter,
        cellStyle: { 'text-align': 'right', 'color': '#e67e22', 'font-weight': 'bold' },
        headerClass: 'right-aligned-header'
      },
      {
        headerName: 'Repair', field: 'repair', width: 90, minWidth: 80, maxWidth: 200, filter: false,
        aggFunc: 'sum', ...numberParserAndFormatter,
        cellStyle: { 'text-align': 'right', 'color': '#e91e63', 'font-weight': 'bold' },
        headerClass: 'right-aligned-header'
      },
      {
        headerName: 'Paint Estimate', field: 'paintEstimate', width: 110, minWidth: 110, maxWidth: 200, filter: false,
        aggFunc: 'sum', ...numberParserAndFormatter, cellStyle: { 'text-align': 'right' }, headerClass: 'right-aligned-header'
      },
      {
        headerName: 'Less % ', field: 'less', width: 60, minWidth: 60, maxWidth: 100, filter: false,
        aggFunc: 'sum', ...numberParserAndFormatter, cellStyle: { 'text-align': 'right' }, headerClass: 'right-aligned-header'
      },
      {
        headerName: 'Allowed', field: 'allowed', width: 90, minWidth: 80, maxWidth: 200, filter: false,
        aggFunc: 'sum', ...numberParserAndFormatter,
        cellStyle: { 'text-align': 'right', 'color': '#2196f3', 'font-weight': 'bold' },
        headerClass: 'right-aligned-header'
      },
      { headerName: 'Comment', field: 'comment', width: 100, minWidth: 100, maxWidth: 300, filter: false, editable: true },

      // --- HIDDEN BREAKDOWN COLUMNS (Labour) ---
      // Added minWidth: 110 to ensure headers don't collapse
      { headerName: 'Lab Est GST', field: 'estimateGst', hide: true, width: 110, minWidth: 110, aggFunc: 'sum', editable: false, ...numberParserAndFormatter, cellStyle: { 'text-align': 'right' } },
      { headerName: 'Replace GST', field: 'replaceGst', hide: true, width: 110, minWidth: 110, aggFunc: 'sum', editable: false, ...numberParserAndFormatter, cellStyle: { 'text-align': 'right' } },
      { headerName: 'Repair GST', field: 'repairGst', hide: true, width: 110, minWidth: 110, aggFunc: 'sum', editable: false, ...numberParserAndFormatter, cellStyle: { 'text-align': 'right' } },
      { headerName: 'Allowed LAB(T)', field: 'allowedLabourT', hide: true, width: 120, minWidth: 120, aggFunc: 'sum', editable: false, ...numberParserAndFormatter, cellStyle: { 'text-align': 'right' } },
      { headerName: 'Labour GST(T)', field: 'labourGstT', hide: true, width: 120, minWidth: 120, aggFunc: 'sum', editable: false, ...numberParserAndFormatter, cellStyle: { 'text-align': 'right' } },
      { headerName: 'Paint Est GST', field: 'labourGstT', hide: true, width: 120, minWidth: 120, aggFunc: 'sum', editable: false, ...numberParserAndFormatter, cellStyle: { 'text-align': 'right' } },
      { headerName: 'All. Paint GST', field: 'allowedPaintGst', hide: true, width: 120, minWidth: 120, aggFunc: 'sum', editable: false, ...numberParserAndFormatter, cellStyle: { 'text-align': 'right' } },
      { headerName: 'Paint75Lab', field: 'paint75Labour', hide: true, width: 110, minWidth: 110, aggFunc: 'sum', editable: false, ...numberParserAndFormatter, cellStyle: { 'text-align': 'right' } },
      { headerName: 'GST P75Lab', field: 'gstPaint75Labour', hide: true, width: 110, minWidth: 110, aggFunc: 'sum', editable: false, ...numberParserAndFormatter, cellStyle: { 'text-align': 'right' } },
      { headerName: 'Paint25Part', field: 'paint25Part', hide: true, width: 110, minWidth: 110, aggFunc: 'sum', editable: false, ...numberParserAndFormatter, cellStyle: { 'text-align': 'right' } },
      { headerName: 'GST P25Part', field: 'gstPaint25Part', hide: true, width: 110, minWidth: 110, aggFunc: 'sum', editable: false, ...numberParserAndFormatter, cellStyle: { 'text-align': 'right' } },

      // --- ALWAYS VISIBLE LAST COLUMN ---
      {
        headerName: 'Lab GST', field: 'labGst', width: 80, minWidth: 80, maxWidth: 150, filter: false, editable: true, cellEditor: 'agSelectCellEditor', cellEditorParams: { values: [18, 0] },
        aggFunc: 'sum', ...numberParserAndFormatter, cellStyle: { 'text-align': 'right' }, headerClass: 'right-aligned-header'
      },
      {
        headerName: 'Actions',
        field: 'actions',
        width: 165,
        minWidth: 165,
        maxWidth: 220,
        editable: false,
        pinned: 'right',
        suppressMenu: true,
        filter: false,

        // Select All checkbox in header
        headerCheckboxSelection: true,
        headerCheckboxSelectionFilteredOnly: true,

        // Row checkbox
        checkboxSelection: (params: any) => !params.node.rowPinned,

        cellRenderer: (params: any) => {
          if (params.node.rowPinned) return '';

          // Sub Row
          if (params.data.isSubRow) {
            return `
              <div class="action-icons" style="display:flex;align-items:center;gap:6px;">
                <i class="material-icons delete-icon" data-action="delete" title="Delete Sub-Part" style="cursor:pointer;">delete</i>
                <i class="material-icons add-sub-icon" data-action="addSubPart" title="Add Sub-Part" style="color: #6f42c1; cursor: pointer;">playlist_add</i>
                <i class="material-icons import-sub-icon" data-action="importSubParts" title="Import Sub-Parts" style="color: #2196F3; cursor: pointer;">file_upload</i>
                <i class="material-icons remark-icon" data-action="toggleRemark" title="Add/Edit Remark" style="color: #1a73e8; cursor:pointer;">comment</i>
              </div>
            `;
          }

          // Main Row
          return `
            <div class="action-icons" style="display:flex;align-items:center;gap:6px;">
              <i class="material-icons delete-icon" data-action="delete" title="Delete Row" style="cursor:pointer;">delete</i>
              <i class="material-icons add-icon" data-action="add" title="Add Main Row" style="cursor:pointer;">add</i>
              <i class="material-icons add-sub-icon" data-action="addSubPart" title="Add Sub-Part" style="color: #6f42c1; cursor: pointer;">playlist_add</i>
              <i class="material-icons remark-icon" data-action="toggleRemark" title="Add/Edit Remark" style="color: #1a73e8; cursor:pointer;">comment</i>
            </div>
          `;
        }
      }
    ];
    this.currentColumnDefs = this.columnDefsParts;
  }
  onGridReady(params: GridReadyEvent) {
    this.gridApi = params.api;
    this.gridColumnApi = params.columnApi;
    this.gridApi.sizeColumnsToFit();
    this.updatePinnedBottomRow();
    // Ensure columns to the right of IMT are hidden by default
    if (this.currentTable === 'parts') {
      // Removed the toggle call to keep hidden by default
    }

    if (this.currentTable === 'parts') {
      this.gridColumnApi.setColumnVisible('imt', false);
    }

    this.focusFirstEditableCell();
  }


  toggleImtColumns() {
    this.isImtColumnsVisible = !this.isImtColumnsVisible;
    console.log('Toggling IMT columns, new state:', this.isImtColumnsVisible); // Debug log
    const columnsToToggle = [
      'taxPaid', 'tax', 'metalParts', 'metalGst', 'metalDep',
      'plasticParts', 'plasticGst', 'plasticDep', 'glassParts', 'glassGst',
      'secondHand', 'secondHandGst', 'secondHandDep', 'otherParts', 'otherGst', 'otherDep',
      'totalParts', 'gst18Percent', 'tax18Percent', 'dep18Percent',
      'gst28Percent', 'tax28Percent', 'dep28Percent', 'gst0Percent', 'tax0Percent', 'dep0Percent',
      'gst5Percent', 'tax5Percent', 'dep5Percent'
    ];

    if (this.gridColumnApi) {
      columnsToToggle.forEach(colId => {
        this.gridColumnApi.setColumnVisible(colId, this.isImtColumnsVisible);
      });
      this.gridApi.sizeColumnsToFit();
      this.gridApi.refreshCells({ columns: ['actions'], force: true });
      // Removed the popup
    } else {
      console.error('gridColumnApi is not available');
      // Removed the popup
    }
  }

  toggleBreakdownColumns() {
    this.isBreakdownVisible = !this.isBreakdownVisible;
    console.log('Toggling Breakdown columns:', this.isBreakdownVisible ? 'SHOW' : 'HIDE');

    const breakdownColumns = [
      // Parts Breakdown
      'majorAssemble',
      'metalParts', 'metalGst', 'metalDep',
      'plasticParts', 'plasticGst', 'plasticDep',
      'glassParts', 'glassGst',
      'secondHand', 'secondHandGst', 'secondHandDep',
      'otherParts', 'otherGst', 'otherDep',
      'totalParts', 'gst18Percent', 'tax18Percent', 'dep18Percent',
      'gst28Percent', 'tax28Percent', 'dep28Percent', 'gst0Percent',
      'tax0Percent', 'dep0Percent', 'gst5Percent', 'tax5Percent', 'dep5Percent',

      // Labour Breakdown
      'estimateGst',
      'replaceGst',
      'repairGst',
      'allowedLabourT',
      'labourGstT',
      'paintEstimateGst',
      'allowedPaintGst',
      'paint75Labour',
      'gstPaint75Labour',
      'paint25Part',
      'gstPaint25Part',

    ];

    if (this.gridColumnApi) {
      this.gridColumnApi.setColumnsVisible(breakdownColumns, this.isBreakdownVisible);

      setTimeout(() => {
        if (this.isBreakdownVisible) {
          // When Showing: Auto-size the breakdown columns so headers are fully visible
          // 'false' means don't skip headers
          this.gridColumnApi.autoSizeColumns(breakdownColumns, false);
        } else {
          // When Hiding: Fit remaining columns to screen width
          this.gridApi.sizeColumnsToFit();
        }
      }, 50);
    }
  }

  toggleSyncPartToLabour(): void {
    this.isSyncPartToLabour = !this.isSyncPartToLabour;
    this.showLabour(true);

  }
  // Refined toggleSubRows to explicitly handle expand/collapse of exactly 5 sub-rows
  toggleSubRows(params: CellClickedEvent) {
    if (params.column.getColId() === 'majorAssemble' && !params.node.rowPinned && this.currentTable === 'parts' && !params.data.isSubRow) {
      const rowIndex = params.node.rowIndex;
      if (rowIndex == null) {
        this.openConfirmationPopup('error', 'Cannot toggle sub-rows: invalid row index.');
        return;
      }

      const rowData = params.node.data;
      const newMajorAssembleState = !rowData.majorAssemble;
      rowData.majorAssemble = newMajorAssembleState;

      // Check if sub-rows already exist for this parent
      const existingSubRows = this.partsData.filter(row => row.isSubRow && row.parentSNo === rowData.sNo);

      if (newMajorAssembleState && existingSubRows.length === 0) {
        // Expand - add exactly 5 sub-rows if none exist
        const subRows = this.createSubRows(rowData.sNo, rowIndex + 1, rowData);
        this.partsData.splice(rowIndex + 1, 0, ...subRows);
        // Update grid data
        this.currentData = this.partsData;
        this.gridApi.setRowData(this.currentData);
        // Recalculate each sub-row after adding to grid
        subRows.forEach(subRow => {
          const rowNode = this.gridApi.getRowNode(this.getRowId({ data: subRow, level: 0, api: this.gridApi, columnApi: this.gridColumnApi, context: this.gridApi.context }));
          if (rowNode) {
            this.recalculateRow(rowNode);
          } else {
            console.error('Row node not found for sub-row:', subRow);
          }
        });
      } else if (!newMajorAssembleState && existingSubRows.length > 0) {
        // Collapse - remove sub-rows
        this.partsData = this.partsData.filter(row => !row.isSubRow || row.parentSNo !== rowData.sNo);
        this.currentData = this.partsData;
        this.gridApi.setRowData(this.currentData);
      }

      this.updateMainRowNumbers();
      params.node.setData(rowData);
      this.gridApi.refreshCells({ rowNodes: [params.node], columns: ['majorAssemble'], force: true });
      this.updatePinnedBottomRow();

      this.syncLabourRow(-1);
    }
  }

  createSubRows(parentSNo: number, insertIndex: number, parentData: any) {
    const subRow = {
      ...this.createEmptyRow(),
      isSubRow: true,
      parentSNo: parentSNo,
      subRowIndex: 1,
      sNo: Number((parentSNo + 1 / 1000).toFixed(3)),
      partsName: 'Sub Part 1',
      hsn: 'SUB001',
      type: parentData.type,
      dep: parentData.dep,
      estimated: 0,
      allowed: 0,
      companyGenId: this.companyGenId,
      insurenceGenId: this.insurenceGenId,
      majorAssemble: false,
      gstRate: parentData.gstRate || '28%',
      remarks: 'Not Allowed',
      billSr: `B001`,
      imt: 'No'
    };
    return [subRow];
  }

  private fetchDep(selectedType: string) {
    const url = `${this.apiConstant.Part_List_Calculation}${selectedType}&companyGenId=${this.companyGenId}&insurenceGenId=${this.insurenceGenId}`;
    this.service.getService(url, '').subscribe(
      (res: any) => {
        if (res.httpStatus === 'OK' && res.data && res.data.materialType) {


          if (res.httpStatus === 'OK' && res.data?.materialType) {


            this.partsData.forEach(row => {
              if (row.type === selectedType) {
                row.dep = res.data.materialType;
              }
            });

            this.gridApi?.refreshCells({ force: true });
            this.updatePinnedBottomRow();
          }
          // Cache the result for future use
          // row.dep = res.data.materialType;
          // this.recalculateRow(this.gridApi.getRowNode(this.getRowId({ data: row, level: 0, api: this.gridApi, columnApi: this.gridColumnApi, context: this.gridApi.context })));
          // this.gridApi.refreshCells({ force: true });
          // this.updatePinnedBottomRow();

        }
        // else {
        // row.dep = '0';
        // this.recalculateRow(this.gridApi.getRowNode(this.getRowId({ data: row, level: 0, api: this.gridApi, columnApi: this.gridColumnApi, context: this.gridApi.context })));
        // this.gridApi.refreshCells({ force: true });
        // this.openConfirmationPopup('warning', `No depreciation data for type ${selectedType}`);
        // }


      },
      (error: any) => {
        console.error('Error fetching material type for sub-row:', error);
        // row.dep = '0';
        // this.recalculateRow(this.gridApi.getRowNode(this.getRowId({ data: row, level: 0, api: this.gridApi, columnApi: this.gridColumnApi, context: this.gridApi.context })));
        // this.gridApi.refreshCells({ force: true });
        this.openConfirmationPopup('error', `Failed to fetch depreciation for type ${selectedType}`);
      }
    );
  }

  createEmptyRow() {
    const zero = 0;
    return {
      id: null,
      sNo: 0,
      hsn: '',
      partsName: '',
      type: '',
      dep: '',
      estimated: zero,
      qeQa: '01-01',
      remarks: 'Not Allowed',
      allowed: zero,
      majorAssemble: false,
      gstRate: '18%',
      gst: zero,
      billSr: '',
      exDep: zero,
      exAllowed: zero,
      exTax: zero,
      assessed: zero,
      imt: 'No',
      tax: zero,
      taxPaid: zero,
      metalParts: zero,
      metalGst: zero,
      metalDep: zero,
      plasticParts: zero,
      plasticGst: zero,
      plasticDep: zero,
      glassParts: zero,
      glassGst: zero,
      secondHand: zero,
      secondHandGst: zero,
      secondHandDep: zero,
      otherParts: zero,
      otherGst: zero,
      otherDep: zero,
      totalParts: zero,
      gst18Percent: zero,
      tax18Percent: zero,
      dep18Percent: zero,
      gst28Percent: zero,
      tax28Percent: zero,
      dep28Percent: zero,
      gst0Percent: zero,
      tax0Percent: null,
      dep0Percent: zero,
      gst5Percent: zero,
      tax5Percent: zero,
      dep5Percent: zero,
      replace: zero,
      repair: zero,
      paintEstimate: zero,
      less: zero,
      comment: '',
      labGst: 0,
      estimateGst: zero,
      replaceGst: zero,
      repairGst: zero,
      allowedLabourT: zero,
      labourGstT: zero,
      paintEstimateGst: zero,
      allowedPaintGst: zero,
      paint75Labour: zero,
      gstPaint75Labour: zero,
      paint25Part: zero,
      gstPaint25Part: zero,
      companyGenId: '',
      insurenceGenId: '',
      isSubRow: false,
      parentSNo: null,
      subRowIndex: null,
      _customLabGst: false,
      _allowedManuallyEdited: false
    };
  }

  updateMainRowNumbers() {
    let mainCount = 0;

    // 1. Sanitize list
    this.partsData = this.partsData.filter(row => row != null && typeof row === 'object');

    // 2. Loop through and re-index
    for (let i = 0; i < this.partsData.length; i++) {
      const row = this.partsData[i];

      if (!row.isSubRow) {
        mainCount++;
        row.sNo = mainCount;
        row.parentSNo = null; // Ensure main rows don't have parentSNo
        row.subRowIndex = null;
      } else {
        // If it's a subrow, it belongs to the most recent 'mainCount'
        row.parentSNo = mainCount;
        let subIndex = 1;
        // Check previous rows to find siblings
        for (let j = i - 1; j >= 0; j--) {
          if (this.partsData[j].sNo === mainCount) break; // Found parent
          if (this.partsData[j].parentSNo === mainCount) subIndex++;
        }
        row.subRowIndex = subIndex;
        row.sNo = `${mainCount}.${subIndex}`;
      }
    }
  }

  updateLabourRowNumbers() {
    let mainCount = 0;

    // 1. Sanitize list
    this.labourData = this.labourData.filter(row => row != null && typeof row === 'object');

    // 2. Loop through and re-index
    for (let i = 0; i < this.labourData.length; i++) {
      const row = this.labourData[i];

      if (!row.isSubRow) {
        mainCount++;
        row.sNo = mainCount;
        row.parentSNo = null;
        row.subRowIndex = null;
      } else {
        row.parentSNo = mainCount;
        let subIndex = 1;
        for (let j = i - 1; j >= 0; j--) {
          if (this.labourData[j].sNo === mainCount) break;
          if (this.labourData[j].parentSNo === mainCount) subIndex++;
        }
        row.subRowIndex = subIndex;
        row.sNo = `${mainCount}.${subIndex}`;
      }
    }
  }

  //kishore extract auto start
extractClipboardData(): void {

  if (!this.currentTable) {
    this.openConfirmationPopup(
      'warning',
      'Please select Parts or Labour Assessment.'
    );
    return;
  }

  const dialogRef = this.dialog.open(SmartCopyDialogComponent, {
    width: '1100px',
    maxWidth: '95vw',
    maxHeight: '90vh',
    disableClose: true,
    panelClass: 'smart-copy-dialog-container',
    data: {
      assessmentType: this.currentTable
    }
  });

  dialogRef.afterClosed().subscribe((result: any) => {

    if (!result?.confirmed || !Array.isArray(result.rows)) {
      return;
    }

    if (result.assessmentType !== this.currentTable) {
      return;
    }

    this.applySmartCopyRows(result.rows, result.assessmentType);
  });
}
private applySmartCopyRows(
  extractedRows: any[],
  assessmentType: 'parts' | 'labour'
): void {

  if (!extractedRows.length) {
    return;
  }

  const isParts = assessmentType === 'parts';

  const existingData = isParts
    ? this.partsData
    : this.labourData;

  const newRows = extractedRows.map((row, index) => {

    const baseRow = this.createEmptyRow();

    const finalRow: any = {
      ...baseRow,
      ...row,

      sNo: existingData.length + index + 1,
      companyGenId: this.companyGenId,
      insurenceGenId: this.insurenceGenId,
      isSubRow: false,
      parentSNo: null,
      subRowIndex: null
    };

    // Normalize numeric values without converting blank values to NaN.
    const numericFields = isParts
      ? ['estimated', 'allowed']
      : ['estimated', 'repair', 'replace', 'paintEstimate', 'allowed'];

    numericFields.forEach(field => {
      const value = finalRow[field];

      if (value !== undefined && value !== null && value !== '') {
        finalRow[field] = Number(
          String(value).replace(/,/g, '').replace(/[₹%]/g, '').trim()
        ) || 0;
      }
    });

    if (isParts) {
      finalRow.hsn = String(finalRow.hsn || '').trim();
      finalRow.partsName = String(finalRow.partsName || '').trim();
      finalRow.type = String(finalRow.type || 'M').trim().toUpperCase();

      finalRow.dep =
        this.depMap?.get(finalRow.type) ?? '0%';

      const gst = finalRow.gstRate;
      finalRow.gstRate = gst
        ? (String(gst).includes('%') ? String(gst) : `${gst}%`)
        : '18%';

      finalRow.qeQa = finalRow.qeQa || '01-01';

      this.recalculateParts(finalRow);

    } else {
      finalRow.hsn = String(finalRow.hsn || '').trim();
      finalRow.partsName = String(finalRow.partsName || '').trim();

      this.recalculateLabour(finalRow);
    }

    return finalRow;
  });

  if (isParts) {

    this.partsData = [...this.partsData, ...newRows];

    this.updateMainRowNumbers();

    // Preserve your existing Parts -> Labour synchronization.
    this.syncLabourRow(-1);

    this.currentData = this.partsData;

  } else {

    this.labourData = [...this.labourData, ...newRows];

    this.updateLabourRowNumbers();

    this.currentData = this.labourData;
  }

  this.gridApi?.setRowData(this.currentData);
  this.gridApi?.refreshCells({ force: true });

  setTimeout(() => {
    this.gridApi?.sizeColumnsToFit();
    this.updatePinnedBottomRow();
  }, 100);

  this.openConfirmationPopup(
    'success',
    `${newRows.length} ${assessmentType} records added successfully.`
  );
}
//kishore extract auto end
  showParts() {
    this.currentHeading = 'Parts table';
    this.currentTable = 'parts';
    this.currentData = this.partsData;
    this.currentColumnDefs = this.columnDefsParts;

    const url = `${this.apiConstant.Asesment_Pro_Parts_View}?companyGenId=${this.companyGenId}&insurenceGenId=${this.insurenceGenId}`;

    this.service.getService(url, '').subscribe(
      (res: any) => {
        console.log('Parts API Response:', res); // Add logging // Set the policy type based on API response
        if (res.httpStatus === 'OK' && res.data) {
          // Set invoice data if available
          if (res.data.invoice) {
            this.populateInvoiceForm(res.data.invoice);
          }

          // Set the toggle based on policyType from API
          this.isZeroDepPolicy = res.data.policyType !== 'Normal';


          // Set GST on estimate if available in response
          if (res.data.gstOnEstimate !== undefined) {
            this.gstOnEstimate = res.data.gstOnEstimate;
          }

          if (res.data.isIMT23 !== undefined) {
            this.isIMT23 = res.data.isIMT23;
            console.log('isIMT23 set to:', this.isIMT23);
          }
          if (res.data?.totals?.gstEnabled !== undefined) {
            this.gstEnabled = res.data.totals.gstEnabled;
          }

          if (res.data?.totals?.gstType) {
            this.gstType = res.data.totals.gstType;
          }
          setTimeout(() => {
            if (this.gridColumnApi && this.currentTable === 'parts') {
              this.gridColumnApi.setColumnVisible('imt', this.isIMT23);
            }
          }, 0);

          if (res.data.parts && Array.isArray(res.data.parts)) {
              if (res.data.parts.length > 0) {
    this.partsLabourSaved.emit(true);
  }

            const cleanParts = this.deduplicateApiData(res.data.parts);

            // Separate main and sub parts
            const mainParts: any[] = [];
            const subParts: any[] = [];

            cleanParts.forEach((row: any) => {
              const isSubRow = row.isSubRow === true || row.isSubRow === 'true' || (parseFloat(row.sNo) % 1 !== 0);
              const parentSNo = isSubRow ? (row.parentSNo || Math.floor(parseFloat(row.sNo))) : null;
              const subRowIndex = isSubRow ? (row.subRowIndex || Math.round((parseFloat(row.sNo) % 1) * 10)) : null;

              const processedRow = {
                ...row,
                sNo: Number(row.sNo),
                qeQa: row.qeQa || '01-01',
                majorAssemble: row.majorAssemble || false,
                isSubRow: isSubRow,
                parentSNo: parentSNo,
                subRowIndex: subRowIndex,
                companyGenId: this.companyGenId,
                insurenceGenId: this.insurenceGenId
              };

              if (isSubRow) {
                subParts.push(processedRow);
              } else {
                mainParts.push(processedRow);
              }
            });

            // Sort main parts by sNo
            mainParts.sort((a, b) => (parseFloat(a.sNo) || 0) - (parseFloat(b.sNo) || 0));

            // Group sub parts by parentSNo
            const subPartsByParent = new Map<number, any[]>();
            subParts.forEach(sub => {
              const pSNo = sub.parentSNo;
              if (pSNo != null) {
                if (!subPartsByParent.has(pSNo)) {
                  subPartsByParent.set(pSNo, []);
                }
                subPartsByParent.get(pSNo)!.push(sub);
              }
            });

            // Sort each group of sub parts by subRowIndex or sNo
            subPartsByParent.forEach((list) => {
              list.sort((a, b) => {
                const aIdx = a.subRowIndex != null ? parseFloat(a.subRowIndex) : parseFloat(a.sNo);
                const bIdx = b.subRowIndex != null ? parseFloat(b.subRowIndex) : parseFloat(b.sNo);
                return aIdx - bIdx;
              });
            });

            // Reconstruct partsData with hierarchy
            const orderedParts: any[] = [];
            mainParts.forEach(main => {
              orderedParts.push(main);
              const children = subPartsByParent.get(main.sNo);
              if (children && children.length > 0) {
                orderedParts.push(...children);
              }
            });

            // Add any orphaned sub-parts just in case
            const matchedParentSNos = new Set(mainParts.map(m => m.sNo));
            subParts.forEach(sub => {
              if (sub.parentSNo != null && !matchedParentSNos.has(sub.parentSNo)) {
                orderedParts.push(sub);
              }
            });

            this.partsData = orderedParts;

            console.log('Processed partsData:', this.partsData);

            const parentMap = new Map<number, boolean>();
            this.partsData.forEach(row => {
              if (row.isSubRow && row.parentSNo) {
                parentMap.set(row.parentSNo, true);
              }
            });
            this.partsData.forEach(row => {
              if (!row.isSubRow && parentMap.has(row.sNo)) {
                row.majorAssemble = true;
              }
            });

            this.updateMainRowNumbers();

            // while (this.partsData.length < 15) {
            //   this.addEmptyRow('parts');
            // }
          } else {
            this.partsData = [];
            // for (let i = 0; i < 15; i++) {
            // }
            this.addEmptyRow('parts');
          }
        }
        // while (this.partsData.length < 15) {
        //       this.addEmptyRow('parts');
        // }

        this.fetchDep("M");

        this.currentData = this.partsData;
        this.gridApi?.setColumnDefs(this.currentColumnDefs);
        this.gridApi?.setRowData(this.currentData);
        this.gridApi?.redrawRows();
        this.updatePinnedBottomRow();
        console.log('Final partsData:', this.partsData);
      },
      (error: any) => {
        console.error('Error fetching parts data:', error);
        this.partsData = [];
        // for (let i = 0; i < 15; i++) {
        // }
        this.addEmptyRow('parts');
        this.currentData = this.partsData;
        this.gridApi?.setColumnDefs(this.currentColumnDefs);
        this.gridApi?.setRowData(this.currentData);
        this.gridApi?.redrawRows();
        this.updatePinnedBottomRow();
        this.openConfirmationPopup('error', 'Failed to load parts data. Initialized empty table.');
      }
    );
  }
  // Add this new method to populate the invoice form
  private populateInvoiceForm(invoiceData: any): void {
    if (invoiceData) {
      this.invoiceForm.patchValue({
        invoiceNumber: invoiceData.invoiceNumber || '',
        amount: invoiceData.amount || '',
        issuedOn: this.formatDateForInput(invoiceData.issuedOn),
        receivedOn: this.formatDateForInput(invoiceData.receivedOn)
      });
    }
  }
  // Helper method to format dates for input fields
  private formatDateForInput(dateString: string): string {
    if (!dateString) return '';

    try {
      const date = new Date(dateString);
      return date.toISOString().split('T')[0]; // Returns YYYY-MM-DD format
    } catch (error) {
      console.error('Error formatting date:', error);
      return '';
    }
  }

  showLabour(syncFlag: boolean = false) {
    this.currentHeading = 'Labour table';
    this.currentTable = 'labour';
    this.currentData = this.labourData;
    this.currentColumnDefs = this.columnDefsLabour;

    const url = `${this.apiConstant.Asesment_Pro_Labour_View}?companyGenId=${this.companyGenId}&insurenceGenId=${this.insurenceGenId}`;

    this.service.getService(url, '').subscribe(
      (res: any) => {
        console.log('Labour API Response:', res);
        console.log(
  '🔥 SHOW LABOUR API paintBifurcationEnabled =',
  res.data?.totals?.paintBifurcationEnabled
);

console.log(
  '🔥 BEFORE RESTORE =',
  this.isPaintBifurcationEnabled
);
console.log(
  '🔥 AFTER RESTORE =',
  this.isPaintBifurcationEnabled
);

        // Set the toggle values from the API response
        if (res.data && typeof res.data.accidentLabour === 'boolean') {
          this.accidentalLabour = res.data.accidentLabour;
        }
        if (res.data && typeof res.data.paintLabour === 'boolean') {
          this.paintLabour = res.data.paintLabour;
        }

        if (res.data?.totals?.labourGSTEnabled !== undefined) {
          this.labourGSTEnabled = res.data.totals.labourGSTEnabled;
        }

        if (res.data?.totals?.labourGSTType) {
          this.labourGSTType = res.data.totals.labourGSTType;
        }
        if (
  res.data?.totals &&
  typeof res.data.totals.paintBifurcationEnabled === 'boolean'
) {
  this.isPaintBifurcationEnabled =
    res.data.totals.paintBifurcationEnabled;

  console.log(
    '🔥 RESTORED VALUE =',
    this.isPaintBifurcationEnabled
  );

  this.paintBifurcationChange.emit(
    this.isPaintBifurcationEnabled
  );

  console.log(
    '🔥 AFTER RESTORE =',
    this.isPaintBifurcationEnabled
  );
}
        console.log("syncFlag", syncFlag, res.data?.totals?.isSyncPartToLabour);
        if (!syncFlag && res.data?.totals) {
          this.isSyncPartToLabour = res.data.totals.isSyncPartToLabour;
          console.log("isSyncPartToLabour", this.isSyncPartToLabour);
        }

        // Sync with parts to get the correct structure if synchronization is enabled
        if (this.isSyncPartToLabour) {
          this.syncLabourRow(-1);
        } else {
          this.labourData = [];
        }
        // Check if we have labour data in the response
        if (res.httpStatus === 'OK' && res.data && Array.isArray(res.data.labour)) {
          if (res.data.labour.length > 0) {
  this.partsLabourSaved.emit(true);
}
          if (!this.isSyncPartToLabour && (this.labourData.length === 0 || this.labourData.every(r => !r.partsName))) {
            const cleanLabour = res.data.labour;

            // Separate main and sub labour
            const mainLabour: any[] = [];
            const subLabour: any[] = [];

            cleanLabour.forEach((apiRow: any) => {
              const isSubRow = apiRow.isSubRow === true || apiRow.isSubRow === 'true' || (parseFloat(apiRow.sNo) % 1 !== 0);
              const parentSNo = isSubRow ? (apiRow.parentSNo || Math.floor(parseFloat(apiRow.sNo))) : null;
              const subRowIndex = isSubRow ? (apiRow.subRowIndex || Math.round((parseFloat(apiRow.sNo) % 1) * 10)) : null;

              const parsedParts = this.parsePartName(apiRow.partsName || '');
              let partsName = apiRow.partsName || '';
              if (apiRow.comment && !parsedParts.remark) {
                partsName = this.buildPartName(parsedParts.actualPartName, apiRow.comment);
              }

              const row = {
                ...this.createEmptyRow(),
                ...apiRow,
                partsName: partsName,
                sNo: Number(apiRow.sNo),
                id: apiRow.id || null,
                estimated: parseFloat(apiRow.estimated) || 0,
                replace: parseFloat(apiRow.replace) || 0,
                repair: parseFloat(apiRow.repair) || 0,
                paintEstimate: parseFloat(apiRow.paintEstimate) || 0,
                less: parseFloat(apiRow.less) || 0,
                comment: apiRow.comment || '',
                labGst: parseFloat(apiRow.labGst) || 0,
                _customLabGst: true,
                allowed: parseFloat(apiRow.allowed) || 0,
                companyGenId: this.companyGenId,
                insurenceGenId: this.insurenceGenId,
                isSubRow: isSubRow,
                parentSNo: parentSNo,
                subRowIndex: subRowIndex
              };

              this.recalculateLabour(row);

              if (isSubRow) {
                subLabour.push(row);
              } else {
                mainLabour.push(row);
              }
            });

            // Sort main labour by sNo
            mainLabour.sort((a, b) => (parseFloat(a.sNo) || 0) - (parseFloat(b.sNo) || 0));

            // Group sub parts by parentSNo
            const subLabourByParent = new Map<number, any[]>();
            subLabour.forEach(sub => {
              const pSNo = sub.parentSNo;
              if (pSNo != null) {
                if (!subLabourByParent.has(pSNo)) {
                  subLabourByParent.set(pSNo, []);
                }
                subLabourByParent.get(pSNo)!.push(sub);
              }
            });

            // Sort each group of sub parts by subRowIndex or sNo
            subLabourByParent.forEach((list) => {
              list.sort((a, b) => {
                const aIdx = a.subRowIndex != null ? parseFloat(a.subRowIndex) : parseFloat(a.sNo);
                const bIdx = b.subRowIndex != null ? parseFloat(b.subRowIndex) : parseFloat(b.sNo);
                return aIdx - bIdx;
              });
            });

            // Reconstruct labourData with hierarchy
            const orderedLabour: any[] = [];
            mainLabour.forEach(main => {
              orderedLabour.push(main);
              const children = subLabourByParent.get(main.sNo);
              if (children && children.length > 0) {
                orderedLabour.push(...children);
              }
            });

            // Add any orphaned subparts just in case
            const matchedParentSNos = new Set(mainLabour.map(m => m.sNo));
            subLabour.forEach(sub => {
              if (sub.parentSNo != null && !matchedParentSNos.has(sub.parentSNo)) {
                orderedLabour.push(sub);
              }
            });

            this.labourData = orderedLabour;

            const parentMap = new Map<number, boolean>();
            this.labourData.forEach(row => {
              if (row.isSubRow && row.parentSNo) {
                parentMap.set(row.parentSNo, true);
              }
            });
            this.labourData.forEach(row => {
              if (!row.isSubRow && parentMap.has(row.sNo)) {
                row.majorAssemble = true;
              }
            });

            this.updateLabourRowNumbers();
          } else {
            // Update labourData with API data where available
            this.labourData.forEach(labourRow => {
              console.log("labourRow", labourRow);
              const apiRow = res.data.labour.find((apiR: any) => {
                console.log("apiR", apiR);
                if (labourRow.id && apiR.id && labourRow.id === apiR.id) return true;
                if (labourRow.isSubRow) {
                  return apiR.sNo == labourRow.sNo;
                }
                return !apiR.isSubRow && apiR.sNo == labourRow.sNo;
              });

              console.log("apiRow", apiRow);
              console.log("labourRow", labourRow);
              if (apiRow) {
                // Update with API data, including estimatedF
                const apiParsed = this.parsePartName(apiRow.partsName || '');
                let apiRemark = apiParsed.remark;
                if (apiRow.comment && !apiRemark) {
                  apiRemark = apiRow.comment;
                }
                Object.assign(labourRow, {
                  id: apiRow.id || null,
                  partsName: this.buildPartName(
                    this.parsePartName(labourRow.partsName || '').actualPartName,
                    apiRemark
                  ),
                  estimated: parseFloat(apiRow.estimated) || 0, // Explicitly update estimated
                  replace: parseFloat(apiRow.replace) || 0,
                  repair: parseFloat(apiRow.repair) || 0,
                  paintEstimate: parseFloat(apiRow.paintEstimate) || 0,
                  less: parseFloat(apiRow.less) || 0,
                  comment: apiRow.comment || '',
                  labGst: parseFloat(apiRow.labGst) || 0,
                  _customLabGst: true,// Mark as custom since it came from API
                  allowed: parseFloat(apiRow.allowed) || 0,
                });

                // Recalculate after updating values
                this.recalculateLabour(labourRow);
              }
            });
          }

          // Log labourData to verify estimated values
          console.log('Updated labourData:', this.labourData);
        }

        this.currentData = this.labourData;
        this.gridApi?.setColumnDefs(this.currentColumnDefs);
        this.gridApi?.setRowData(this.currentData);
        this.gridApi?.refreshCells({ force: true });
        this.updatePinnedBottomRow();
      },
      (error: any) => {
        console.error('Error fetching labour data:', error);
        // On error, use synced data from parts
        this.currentData = this.labourData;
        this.gridApi?.setColumnDefs(this.currentColumnDefs);
        this.gridApi?.setRowData(this.currentData);
        this.gridApi?.refreshCells({ force: true });
        this.updatePinnedBottomRow();
        this.openConfirmationPopup('error', 'Failed to load labour data. Showing synced data from Parts table.');
      }
    );
  }
  addEmptyRow(table: 'parts') {
    const emptyRow = this.createEmptyRow();
    this.partsData.push(emptyRow);
    this.updateMainRowNumbers();
    this.currentData = this.partsData;
  }

  //Change -- Aman -- Start -- 11-09-2025
  // Updated updateDeleteIconVisibility method - Ensures delete icon appears on the last remaining sub-row
  private updateDeleteIconVisibility(parentSNo: number) {
    // Find all sub-rows for the given parent
    const subRows = this.partsData.filter(row => row.isSubRow && row.parentSNo === parentSNo);
    // Sort by subRowIndex in descending order to get the last sub-row
    subRows.sort((a, b) => (b.subRowIndex || 0) - (a.subRowIndex || 0));
    // Reset showDeleteIcon for all sub-rows
    subRows.forEach(row => row.showDeleteIcon = false);
    // Set showDeleteIcon to true for the last sub-row (if any remain)
    if (subRows.length > 0) {
      subRows[0].showDeleteIcon = true; // Last sub-row gets the delete icon
    }
    // Refresh the actions column to update icon visibility
    this.gridApi.refreshCells({ columns: ['actions'], force: true });
  }



  //Change -- Aman -- Start -- 11-09-2025
  onCellClicked(params: CellClickedEvent) {
    if (params.column.getColId() === 'actions' && !params.node.rowPinned && (this.currentTable === 'parts' || this.currentTable === 'labour')) {
      if (params.event && params.event.target instanceof HTMLElement) {
        params.event.stopPropagation(); // Prevent event bubbling
        const action = params.event.target.getAttribute('data-action');
        console.log('Action clicked:', action); // Debug log

        const index = params.node.rowIndex;
        const rowData = params.node.data;

        if (index == null) {
          console.error('Row index is null, cannot proceed.');
          this.openConfirmationPopup('error', 'Cannot perform action: invalid index.');
          return;
        }

        if (action === 'delete') {
          if (this.currentTable === 'labour' && !this.isSyncPartToLabour) {
            if (rowData.isSubRow) {
              const labIndex = this.labourData.findIndex(row => row.sNo === rowData.sNo);
              if (labIndex !== -1) {
                this.labourData.splice(labIndex, 1);
              }
              this.updateLabourRowNumbers();
              this.updateParentLabourRowFromSubRows(rowData.parentSNo);

              this.currentData = this.labourData;
              this.gridApi.setRowData(this.currentData);
              this.gridApi.redrawRows();
              this.updatePinnedBottomRow();
              return;
            }

            const dialogRef = this.dialog.open(ConfirmDialogComponent, {
              data: {
                action: 'delete',
                message: 'Are you sure you want to delete this row?'
              },
              panelClass: 'custom-dialog-container'
            });

            dialogRef.afterClosed().subscribe(result => {
              if (result) {
                const labIndex = this.labourData.findIndex(p => p.sNo === rowData.sNo);
                const deleteLabourLocal = () => {
                  if (labIndex !== -1) {
                    this.labourData.splice(labIndex, 1);
                    this.labourData = this.labourData.filter(row => !row.isSubRow || row.parentSNo !== rowData.sNo);
                  }
                  this.updateLabourRowNumbers();

                  this.currentData = this.labourData;
                  this.gridApi.setRowData(this.currentData);
                  this.gridApi.redrawRows();
                  this.updatePinnedBottomRow();
                };

                if (rowData.id) {
                  const deleteUrl = `${this.apiConstant.Assesment_Pro_Labour_Delete}?idList=${rowData.id}&insurenceGenId=${this.insurenceGenId}`;

                  this.service.deleteService(deleteUrl).subscribe(
                    (res: any) => {
                      if (res.httpStatus === 'OK') {
                        deleteLabourLocal();
                        this.openConfirmationPopup('success', 'Labour row deleted successfully.');
                      } else {
                        this.openConfirmationPopup('error', 'Failed to delete row. Please try again.');
                      }
                    },
                    (error: any) => {
                      console.error('Error deleting labour row:', error);
                      this.openConfirmationPopup('error', 'Something went wrong with the delete API call.');
                    }
                  );
                } else {
                  deleteLabourLocal();
                  this.openConfirmationPopup('warning', 'Row deleted locally (no id found).');
                }
              }
            });
            return;
          }

          if (rowData.isSubRow) {
            // Silent deletion for sub-row
            const partIndex = this.partsData.findIndex(row => row.sNo === rowData.sNo);
            if (partIndex !== -1) {
              this.partsData.splice(partIndex, 1);
            }
            this.updateMainRowNumbers();
            this.updateParentRowFromSubRows(rowData.parentSNo);

            this.currentData = this.currentTable === 'parts' ? this.partsData : this.labourData;
            this.gridApi.setRowData(this.currentData);
            this.gridApi.redrawRows();
            this.updatePinnedBottomRow();
            return;
          }

          // Main row deletion requires confirmation
          const dialogRef = this.dialog.open(ConfirmDialogComponent, {
            data: {
              action: 'delete',
              message: 'Are you sure you want to delete this row?'
            },
            panelClass: 'custom-dialog-container'
          });

          dialogRef.afterClosed().subscribe(result => {
            if (result) {
              const partRow = this.partsData.find(p => p.sNo === rowData.sNo);
              const partIndex = this.partsData.findIndex(p => p.sNo === rowData.sNo);

              // DB IDs to delete from both tables
              const idList: number[] = [];
              if (rowData.id) idList.push(rowData.id);
              if (partRow && partRow.id && partRow.id !== rowData.id) idList.push(partRow.id);

              if (idList.length > 0) {
                const deleteUrl = `${this.apiConstant.Assesment_Pro_Parts_Delete}?idList=${idList}&insurenceGenId=${this.insurenceGenId}`;

                this.service.deleteService(deleteUrl).subscribe(
                  (res: any) => {
                    if (res.httpStatus === 'OK') {
                      if (partIndex !== -1) {
                        this.partsData.splice(partIndex, 1);
                        this.partsData = this.partsData.filter(row => !row.isSubRow || row.parentSNo !== rowData.sNo);
                      }
                      this.updateMainRowNumbers();
                      this.syncLabourRow(-1);

                      this.currentData = this.currentTable === 'parts' ? this.partsData : this.labourData;
                      this.gridApi.setRowData(this.currentData);
                      this.gridApi.redrawRows();
                      this.updatePinnedBottomRow();
                      this.openConfirmationPopup('success', 'Row deleted successfully.');
                    } else {
                      this.openConfirmationPopup('error', 'Failed to delete row. Please try again.');
                    }
                  },
                  (error: any) => {
                    console.error('Error deleting row:', error);
                    this.openConfirmationPopup('error', 'Something went wrong with the delete API call.');
                  }
                );
              } else {
                if (partIndex !== -1) {
                  this.partsData.splice(partIndex, 1);
                  this.partsData = this.partsData.filter(row => !row.isSubRow || row.parentSNo !== rowData.sNo);
                }
                this.updateMainRowNumbers();
                this.syncLabourRow(-1);

                this.currentData = this.currentTable === 'parts' ? this.partsData : this.labourData;
                this.gridApi.setRowData(this.currentData);
                this.gridApi.redrawRows();
                this.updatePinnedBottomRow();
                this.openConfirmationPopup('warning', 'Row deleted locally (no id found).');
              }
            }
          });
        } else if (action === 'add') {
          const dialogRef = this.dialog.open(ConfirmDialogComponent, {
            data: {
              action: 'add',
              message: 'Are you sure you want to add a new row here?'
            },
            panelClass: 'custom-dialog-container'
          });

          dialogRef.afterClosed().subscribe(result => {
            if (result) {
              const newRow = this.createEmptyRow();
              newRow.companyGenId = this.companyGenId;
              newRow.insurenceGenId = this.insurenceGenId;

              if (this.currentTable === 'labour' && !this.isSyncPartToLabour) {
                const labIndex = this.labourData.findIndex(r => r.sNo === rowData.sNo);
                const insertIndex = labIndex !== -1 ? labIndex : index;
                this.labourData.splice(insertIndex + 1, 0, newRow);

                this.updateLabourRowNumbers();
                this.recalculateLabour(newRow);

                this.currentData = this.labourData;
                this.gridApi.setRowData(this.currentData);
                this.updatePinnedBottomRow();

                this.openConfirmationPopup('success', 'New row added successfully.');
              } else {
                // Insert at index + 1
                const partIndex = this.partsData.findIndex(r => r.sNo === rowData.sNo);
                const insertIndex = partIndex !== -1 ? partIndex : index;
                this.partsData.splice(insertIndex + 1, 0, newRow);

                // Update numbering
                this.updateMainRowNumbers();

                // Sync labour
                this.syncLabourRow(-1);

                // Update grid
                this.currentData = this.currentTable === 'parts' ? this.partsData : this.labourData;
                this.gridApi.setRowData(this.currentData);

                // Update pinned row
                this.updatePinnedBottomRow();

                this.openConfirmationPopup('success', 'New row added successfully.');
              }
            }
          });
        } else if (action === 'addSubPart') {
          if (this.currentTable === 'labour' && !this.isSyncPartToLabour) {
            const parentSNo = rowData.isSubRow ? rowData.parentSNo : rowData.sNo;
            const parentRow = this.labourData.find(r => !r.isSubRow && r.sNo === parentSNo);
            if (!parentRow) return;

            parentRow.majorAssemble = true;

            const labIndex = this.labourData.findIndex(r => r.sNo === rowData.sNo);
            const insertIndex = labIndex !== -1 ? labIndex : index;

            const newSubRow = {
              ...this.createEmptyRow(),
              isSubRow: true,
              parentSNo: parentSNo,
              type: parentRow.type || '',
              dep: parentRow.dep || '',
              companyGenId: this.companyGenId,
              insurenceGenId: this.insurenceGenId,
              majorAssemble: false,
              gstRate: parentRow.gstRate || '28%',
              remarks: 'Not Allowed',
              imt: 'No',
              partsName: '',
              hsn: ''
            };

            this.labourData.splice(insertIndex + 1, 0, newSubRow);
            this.updateLabourRowNumbers();
            this.updateParentLabourRowFromSubRows(parentSNo);

            this.currentData = this.labourData;
            this.gridApi.setRowData(this.currentData);
            this.gridApi.redrawRows();
            this.updatePinnedBottomRow();
          } else {
            const parentSNo = rowData.isSubRow ? rowData.parentSNo : rowData.sNo;
            const parentRow = this.partsData.find(r => !r.isSubRow && r.sNo === parentSNo);
            if (!parentRow) return;

            parentRow.majorAssemble = true;

            // Insert immediately below the selected row (parent or sub-part)
            const partIndex = this.partsData.findIndex(r => r.sNo === rowData.sNo);
            const insertIndex = partIndex !== -1 ? partIndex : index;

            const newSubRow = {
              ...this.createEmptyRow(),
              isSubRow: true,
              parentSNo: parentSNo,
              type: parentRow.type,
              dep: parentRow.dep,
              companyGenId: this.companyGenId,
              insurenceGenId: this.insurenceGenId,
              majorAssemble: false,
              gstRate: parentRow.gstRate || '28%',
              remarks: 'Not Allowed',
              imt: 'No',
              partsName: '',
              hsn: ''
            };

            this.partsData.splice(insertIndex + 1, 0, newSubRow);
            this.updateMainRowNumbers();
            this.updateParentRowFromSubRows(parentSNo);

            this.currentData = this.currentTable === 'parts' ? this.partsData : this.labourData;
            this.gridApi.setRowData(this.currentData);
            this.gridApi.redrawRows();
            this.updatePinnedBottomRow();
          }
        } else if (action === 'importSubParts') {
          const parentSNo = rowData.isSubRow ? rowData.parentSNo : rowData.sNo;
          const parentRow = this.currentTable === 'labour'
            ? this.labourData.find(r => !r.isSubRow && r.sNo === parentSNo)
            : this.partsData.find(r => !r.isSubRow && r.sNo === parentSNo);
          if (!parentRow) {
            this.openConfirmationPopup('error', 'Please select or click on a valid part row.');
            return;
          }
          this.importParentRow = parentRow;
          this.importTargetRowObject = rowData; // Set the target row object for insertion position
          this.triggerSubPartsImport();
        } else if (action === 'toggleRemark') {
          rowData.showRemarkInput = !rowData.showRemarkInput;
          params.api.resetRowHeights();
          params.api.refreshCells({ rowNodes: [params.node], force: true });
        } else {
          console.warn('Unknown action:', action);
        }
      }
    }
  }
  //Change -- Aman -- End -- 11-09-2025


  onCellValueChanged(params: CellValueChangedEvent) {
    if (params.node.rowIndex == null) {
      console.error('Row index is null, cannot process cell value change.');
      return;
    }

    if (params.column.getColId() === 'allowed') {
      params.data._allowedManuallyEdited = true;
    }

    if (params.column.getColId() === 'less') {
      params.data._allowedManuallyEdited = false;
    }

    if (this.currentTable === 'parts' && params.column.getColId() === 'type') {
      this.onPartTypeChange(params.newValue, params.node);
      return;
    }

    // Mark labGst as manually edited if changed
    if (this.currentTable === 'labour' && params.column.getColId() === 'labGst') {
      params.data._customLabGst = true;
    }

    // Recalculate when these fields change
    if (['allowed', 'gstRate', 'dep', 'estimated', 'replace', 'repair', 'paintEstimate', 'less', 'imt', 'labGst'].includes(params.column.getColId())) {
      this.recalculateRow(params.node);
      if (params.data.isSubRow) {
        if (this.currentTable === 'labour') {
          this.updateParentLabourRowFromSubRows(params.data.parentSNo);
        } else {
          this.updateParentRowFromSubRows(params.node);
        }
      }
    }

    if (this.currentTable === 'parts') {
      this.partsData[params.node.rowIndex] = {
        ...params.data,
        companyGenId: this.companyGenId,
        insurenceGenId: this.insurenceGenId
      };
      this.syncLabourRow(-1);
      this.updateMainRowNumbers();
    } else {
      this.labourData[params.node.rowIndex] = {
        ...params.data,
        companyGenId: this.companyGenId,
        insurenceGenId: this.insurenceGenId
      };
      this.recalculateLabour(this.labourData[params.node.rowIndex]);

      if (this.isSyncPartToLabour) {
        // Sync name/hsn changes back to partsData
        const partRow = this.partsData.find(row => row.sNo === params.data.sNo);
        if (partRow) {
          partRow.partsName = params.data.partsName;
          partRow.hsn = params.data.hsn;
        }
      }
    }

    this.gridApi.redrawRows();
    this.updatePinnedBottomRow();
  }

  updateParentRowFromSubRows(input: any) {
    let parentSNo: number;
    if (typeof input === 'number') {
      parentSNo = input;
    } else if (input && input.data) {
      parentSNo = input.data.parentSNo;
    } else {
      return;
    }

    const parentRowIndex = this.partsData.findIndex(row => !row.isSubRow && row.sNo === parentSNo);
    if (parentRowIndex === -1) return;

    const subRows = this.partsData.filter(row => row.isSubRow && row.parentSNo === parentSNo);
    const parentRow = this.partsData[parentRowIndex];

    if (subRows.length === 0) {
      parentRow.majorAssemble = false;
    } else {
      parentRow.majorAssemble = true;
      const totalEstimated = subRows.reduce((sum, row) => sum + (parseFloat(row.estimated) || 0), 0);
      const totalAllowed = subRows.reduce((sum, row) => sum + (parseFloat(row.allowed) || 0), 0);

      parentRow.estimated = Number(totalEstimated.toFixed(2));
      parentRow.allowed = Number(totalAllowed.toFixed(2));
    }

    const parentNode = this.gridApi?.getRowNode(this.getRowId(parentRow));
    if (parentNode) {
      this.recalculateRow(parentNode);
      this.gridApi?.refreshCells({ rowNodes: [parentNode], force: true });
    }
    this.syncLabourRow(-1);
    this.updateParentLabourRowFromSubRows(parentSNo);
    this.updatePinnedBottomRow();
  }

  updateParentLabourRowFromSubRows(parentSNo: number) {
    const parentRowIndex = this.labourData.findIndex(row => !row.isSubRow && row.sNo === parentSNo);
    if (parentRowIndex === -1) return;

    const subRows = this.labourData.filter(row => row.isSubRow && row.parentSNo === parentSNo);
    const parentRow = this.labourData[parentRowIndex];

    if (subRows.length === 0) {
      parentRow.majorAssemble = false;
    } else {
      parentRow.majorAssemble = true;
      const totalEstimated = subRows.reduce((sum, row) => sum + (parseFloat(row.estimated) || 0), 0);
      const totalReplace = subRows.reduce((sum, row) => sum + (parseFloat(row.replace) || 0), 0);
      const totalRepair = subRows.reduce((sum, row) => sum + (parseFloat(row.repair) || 0), 0);
      const totalPaintEstimate = subRows.reduce((sum, row) => sum + (parseFloat(row.paintEstimate) || 0), 0);
      const totalAllowed = subRows.reduce((sum, row) => sum + (parseFloat(row.allowed) || 0), 0);

      parentRow.estimated = Number(totalEstimated.toFixed(2));
      parentRow.replace = Number(totalReplace.toFixed(2));
      parentRow.repair = Number(totalRepair.toFixed(2));
      parentRow.paintEstimate = Number(totalPaintEstimate.toFixed(2));
      parentRow.allowed = Number(totalAllowed.toFixed(2));

      this.recalculateLabour(parentRow);
    }
  }

  openSubPartImportDialog() {
    const selectedRows = this.gridApi?.getSelectedRows();
    if (selectedRows && selectedRows.length > 0) {
      const rowData = selectedRows[0];
      const parentSNo = rowData.isSubRow ? rowData.parentSNo : rowData.sNo;
      const parentRow = this.currentTable === 'labour'
        ? this.labourData.find(r => !r.isSubRow && r.sNo === parentSNo)
        : this.partsData.find(r => !r.isSubRow && r.sNo === parentSNo);
      if (parentRow) {
        this.importParentRow = parentRow;
        this.importTargetRowObject = rowData; // Set the selected row object for insertion position
        this.triggerSubPartsImport();
        return;
      }
    }
    this.openConfirmationPopup('warning', 'Please select a parent part or sub-part from the table first.');
  }

  triggerSubPartsImport() {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.csv, .xlsx, .xls';
    fileInput.style.display = 'none';

    fileInput.onchange = (event: any) => {
      const file = event.target.files[0];
      if (!file) return;

      const fileExtension = file.name.split('.').pop().toLowerCase();
      if (fileExtension === 'csv') {
        Papa.parse(file, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            this.validateAndProcessSubParts(results.data);
          },
          error: (error) => {
            console.error('Error parsing CSV:', error);
            this.openConfirmationPopup('error', 'Failed to parse CSV file.');
          }
        });
      } else if (['xlsx', 'xls'].includes(fileExtension)) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
            this.validateAndProcessSubParts(jsonData);
          } catch (error) {
            console.error('Error parsing Excel:', error);
            this.openConfirmationPopup('error', 'Failed to parse Excel file.');
          }
        };
        reader.readAsArrayBuffer(file);
      }
    };

    document.body.appendChild(fileInput);
    fileInput.click();
    document.body.removeChild(fileInput);
  }

  validateAndProcessSubParts(rawData: any[]) {
    if (!rawData || rawData.length === 0) {
      this.openConfirmationPopup('warning', 'The uploaded file is empty.');
      return;
    }

    const records: any[] = [];
    let validCount = 0;
    let invalidCount = 0;
    let duplicateCount = 0;

    const seenNames = new Set<string>();
    const parentSNo = this.importParentRow.sNo;
    const existingSubParts = this.currentTable === 'labour'
      ? this.labourData.filter(row => row.isSubRow && row.parentSNo === parentSNo)
      : this.partsData.filter(row => row.isSubRow && row.parentSNo === parentSNo);
    const existingNames = new Set<string>(existingSubParts.map(row => this.parsePartName(row.partsName || '').actualPartName.toLowerCase().trim()));

    rawData.forEach((row: any, idx: number) => {
      const rowNum = idx + 1; // Start row numbering from 1 as requested

      const rawPartsName = row['Part Name'] || row['partsName'] || row['Parts Name'] || row['partname'] || row['name'] || '';
      const partsName = typeof rawPartsName === 'string' ? rawPartsName.trim() : String(rawPartsName).trim();

      const rawHsn = row['HSN Code'] || row['hsn'] || row['HSN'] || '';
      const hsn = typeof rawHsn === 'string' ? rawHsn.trim() : String(rawHsn).trim();

      const remarks = row['Remark'] || row['remarks'] || row['Remarks'] || 'Not Allowed';

      let status = 'valid';
      let message = 'Ready to import';

      if (this.currentTable === 'labour') {
        const rawLabourEstimate = row['Labour Estimate'] || row['labourEstimate'] || row['estimated'] || 0;
        const labourEstimate = parseFloat(rawLabourEstimate) || 0;

        const rawRepair = row['Repair'] || row['repair'] || 0;
        const repairVal = parseFloat(rawRepair) || 0;

        const rawReplace = row['Replace'] || row['replace'] || 0;
        const replaceVal = parseFloat(rawReplace) || 0;

        const rawPaintEstimate = row['Paint Estimate'] || row['paintEstimate'] || 0;
        const paintEstimate = parseFloat(rawPaintEstimate) || 0;

        if (!partsName) {
          status = 'invalid';
          message = 'Part Name is required';
        } else if (isNaN(parseFloat(rawLabourEstimate)) && rawLabourEstimate !== '') {
          status = 'invalid';
          message = 'Labour Estimate must be a numeric value';
        } else if (parseFloat(rawLabourEstimate) < 0) {
          status = 'invalid';
          message = 'Labour Estimate must be a positive number';
        } else if (isNaN(parseFloat(rawRepair)) && rawRepair !== '') {
          status = 'invalid';
          message = 'Repair must be a numeric value';
        } else if (parseFloat(rawRepair) < 0) {
          status = 'invalid';
          message = 'Repair must be a positive number';
        } else if (isNaN(parseFloat(rawReplace)) && rawReplace !== '') {
          status = 'invalid';
          message = 'Replace must be a numeric value';
        } else if (parseFloat(rawReplace) < 0) {
          status = 'invalid';
          message = 'Replace must be a positive number';
        } else if (repairVal > 0 && replaceVal > 0) {
          status = 'invalid';
          message = 'Only one of Repair or Replace estimate can have a value';
        } else if (isNaN(parseFloat(rawPaintEstimate)) && rawPaintEstimate !== '') {
          status = 'invalid';
          message = 'Paint Estimate must be a numeric value';
        } else if (parseFloat(rawPaintEstimate) < 0) {
          status = 'invalid';
          message = 'Paint Estimate must be a positive number';
        }

        if (status === 'valid') {
          const nameLower = partsName.toLowerCase();
          if (seenNames.has(nameLower)) {
            status = 'duplicate';
            message = 'Duplicate part name in import file';
          } else if (existingNames.has(nameLower)) {
            status = 'duplicate';
            message = 'Part name already exists under this parent';
          } else {
            seenNames.add(nameLower);
          }
        }

        if (status === 'valid') {
          validCount++;
        } else if (status === 'invalid') {
          invalidCount++;
        } else if (status === 'duplicate') {
          duplicateCount++;
          validCount++;
        }

        records.push({
          rowNum,
          partsName,
          hsn,
          estimated: labourEstimate,
          repair: repairVal,
          replace: replaceVal,
          paintEstimate,
          remarks,
          status,
          message
        });

      } else {
        const rawType = (row['type'] || row['Type'] || '').trim().toUpperCase();
        const type = ['M', 'P', 'G', 'S', 'O'].includes(rawType) ? rawType : (this.importParentRow.type || 'M');

        const rawEstimated = row['estimated'] || row['Estimated'] || row['Estimated Amount'] || 0;
        const estimated = parseFloat(rawEstimated) || 0;

        const rawAllowed = row['allowed'] || row['Allowed'] || 0;
        const allowed = parseFloat(rawAllowed) || 0;

        const rawGstRate = (row['gstRate'] || row['GST Rate'] || row['gst'] || row['GST'] || '').toString().trim();
        let gstRate = this.importParentRow.gstRate || '28%';
        if (['18%', '0%', '5%', '28%'].includes(rawGstRate)) {
          gstRate = rawGstRate;
        } else if (['18', '0', '5', '28'].includes(rawGstRate)) {
          gstRate = rawGstRate + '%';
        }

        const billSr = row['billSr'] || row['Bill Sr'] || '';
        const imt = row['imt'] || row['IMT'] || 'No';

        if (!partsName) {
          status = 'invalid';
          message = 'Parts Name is required';
        } else if (isNaN(parseFloat(rawEstimated)) && rawEstimated !== '') {
          status = 'invalid';
          message = 'Estimated must be a numeric value';
        } else if (parseFloat(rawEstimated) < 0) {
          status = 'invalid';
          message = 'Estimated must be a positive number';
        } else if (isNaN(parseFloat(rawAllowed)) && rawAllowed !== '') {
          status = 'invalid';
          message = 'Allowed must be a numeric value';
        } else if (parseFloat(rawAllowed) < 0) {
          status = 'invalid';
          message = 'Allowed must be a positive number';
        }

        if (status === 'valid') {
          const nameLower = partsName.toLowerCase();
          if (seenNames.has(nameLower)) {
            status = 'duplicate';
            message = 'Duplicate part name in import file';
          } else if (existingNames.has(nameLower)) {
            status = 'duplicate';
            message = 'Part name already exists under this parent';
          } else {
            seenNames.add(nameLower);
          }
        }

        if (status === 'valid') {
          validCount++;
        } else if (status === 'invalid') {
          invalidCount++;
        } else if (status === 'duplicate') {
          duplicateCount++;
          validCount++;
        }

        records.push({
          rowNum,
          partsName,
          hsn,
          type,
          estimated,
          allowed,
          gstRate,
          remarks,
          billSr,
          imt,
          status,
          message
        });
      }
    });

    this.activeValidationFilter = 'all';
    this.validationSummary = {
      total: rawData.length,
      valid: validCount,
      invalid: invalidCount,
      duplicate: duplicateCount,
      records
    };

    this.dialogRefImport = this.dialog.open(this.importValidationDialog, {
      width: '750px',
      panelClass: 'custom-dialog-container',
      disableClose: true
    });
  }

  getFilteredValidationRecords() {
    if (!this.validationSummary || !this.validationSummary.records) {
      return [];
    }
    if (this.activeValidationFilter === 'all') {
      return this.validationSummary.records;
    }
    if (this.activeValidationFilter === 'valid') {
      return this.validationSummary.records.filter((r: any) => r.status === 'valid' || r.status === 'duplicate');
    }
    return this.validationSummary.records.filter((r: any) => r.status === this.activeValidationFilter);
  }

  setValidationFilter(filter: 'all' | 'valid' | 'invalid' | 'duplicate') {
    this.activeValidationFilter = filter;
  }

  confirmImport() {
    if (this.currentTable === 'labour') {
      if (this.importParentRow) {
        this.confirmImportLabourSubParts();
      } else {
        this.confirmImportLabour();
      }
    } else if (this.importParentRow) {
      this.confirmImportSubParts();
    } else {
      this.confirmImportParentRows();
    }
  }

  private getUniqueLabourPartName(originalName: string, parentPartName: string | null, usedKeys: Set<string>): string {
    const prefix = parentPartName ? `${parentPartName.toLowerCase().trim()}::` : '';
    const trimmed = originalName.trim();
    const key = `${prefix}${trimmed.toLowerCase()}`;
    if (!usedKeys.has(key)) {
      usedKeys.add(key);
      return trimmed;
    }
    let counter = 1;
    while (true) {
      const candidate = `${trimmed} (${counter})`;
      const candidateKey = `${prefix}${candidate.toLowerCase()}`;
      if (!usedKeys.has(candidateKey)) {
        usedKeys.add(candidateKey);
        return candidate;
      }
      counter++;
    }
  }

  confirmImportLabour() {
    if (!this.validationSummary || this.validationSummary.valid === 0) {
      return;
    }

    const validRecords = this.validationSummary.records.filter((r: any) => r.status === 'valid' || r.status === 'duplicate');
    if (validRecords.length === 0) return;

    // Track used names to enforce uniqueness
    const usedKeys = new Set<string>();
    this.labourData.forEach(row => {
      const partsNameParsed = this.parsePartName(row.partsName || '').actualPartName;
      if (row.isSubRow) {
        const parentRow = this.labourData.find(r => !r.isSubRow && r.sNo === row.parentSNo);
        const parentName = parentRow ? this.parsePartName(parentRow.partsName || '').actualPartName : '';
        usedKeys.add(`${parentName.toLowerCase().trim()}::${partsNameParsed.toLowerCase().trim()}`);
      } else {
        usedKeys.add(partsNameParsed.toLowerCase().trim());
      }
    });

    const originalToUniqueNameMap = new Map<string, string>();

    // Map existing main rows to themselves (as they are already unique and not renamed)
    this.labourData.forEach(row => {
      if (!row.isSubRow && row.partsName) {
        const partsNameParsed = this.parsePartName(row.partsName).actualPartName;
        originalToUniqueNameMap.set(partsNameParsed.toLowerCase().trim(), row.partsName);
      }
    });

    // We separate imported rows into:
    // - Imported main rows: array of records
    // - Imported sub-rows: mapped by parent part name (lowercase, trimmed)
    const importedMains: any[] = [];
    const importedSubsByParent = new Map<string, any[]>();

    validRecords.forEach((record: any) => {
      if (record.parentPart) {
        const parentKey = record.parentPart.toLowerCase().trim();
        let list = importedSubsByParent.get(parentKey);
        if (!list) {
          list = [];
          importedSubsByParent.set(parentKey, list);
        }
        list.push(record);
      } else {
        importedMains.push(record);
      }
    });

    // Assign final unique names for imported main rows first
    importedMains.forEach((mainRecord: any) => {
      const origName = mainRecord.partsName;
      const uniqueName = this.getUniqueLabourPartName(origName, null, usedKeys);
      originalToUniqueNameMap.set(origName.toLowerCase().trim(), uniqueName);
      mainRecord.uniquePartsName = uniqueName; // Attach unique name
    });

    const newLabourData: any[] = [];

    // 1. Process existing labourData. For each row:
    // If it's a main row, we push it, then check if there are imported sub-rows for it, and push them.
    // If it's a sub-row, we push it.
    for (let i = 0; i < this.labourData.length; i++) {
      const row = this.labourData[i];
      newLabourData.push(row);

      if (!row.isSubRow) {
        // It's a main row. Check if there are imported sub-rows for this parent.
        const parentNameKey = this.parsePartName(row.partsName || '').actualPartName.toLowerCase().trim();
        const subsToImport = importedSubsByParent.get(parentNameKey);
        if (subsToImport) {
          subsToImport.forEach((subRecord: any) => {
            const uniqueSubName = this.getUniqueLabourPartName(subRecord.partsName, row.partsName, usedKeys);
            const subRow = {
              ...this.createEmptyRow(),
              partsName: uniqueSubName,
              hsn: subRecord.hsn,
              remarks: subRecord.remarks || 'Not Allowed',
              estimated: subRecord.estimated,
              replace: subRecord.replace,
              repair: subRecord.repair,
              paintEstimate: subRecord.paintEstimate,
              isSubRow: true,
              companyGenId: this.companyGenId,
              insurenceGenId: this.insurenceGenId,
              labGst: 18,
              imt: 'No',
              majorAssemble: false
            };
            newLabourData.push(subRow);
          });
          // Remove from map so we know it's processed
          importedSubsByParent.delete(parentNameKey);
        }
      }
    }

    // 2. Now process imported main rows.
    // For each imported main row, we push it, then find and push all its imported sub-rows.
    importedMains.forEach((mainRecord: any) => {
      const uniqueMainName = mainRecord.uniquePartsName;
      const mainRow = {
        ...this.createEmptyRow(),
        partsName: uniqueMainName,
        hsn: mainRecord.hsn,
        remarks: mainRecord.remarks,
        estimated: mainRecord.estimated,
        replace: mainRecord.replace,
        repair: mainRecord.repair,
        paintEstimate: mainRecord.paintEstimate,
        isSubRow: false,
        companyGenId: this.companyGenId,
        insurenceGenId: this.insurenceGenId,
        labGst: 18,
        imt: 'No',
        majorAssemble: false
      };
      newLabourData.push(mainRow);

      // Check if this imported main row has imported sub-rows (using its original name for lookup)
      const origMainNameKey = this.parsePartName(mainRecord.partsName).actualPartName.toLowerCase().trim();
      const subsToImport = importedSubsByParent.get(origMainNameKey);
      if (subsToImport) {
        subsToImport.forEach((subRecord: any) => {
          const uniqueSubName = this.getUniqueLabourPartName(subRecord.partsName, uniqueMainName, usedKeys);
          const subRow = {
            ...this.createEmptyRow(),
            partsName: uniqueSubName,
            hsn: subRecord.hsn,
            remarks: subRecord.remarks || 'Not Allowed',
            estimated: subRecord.estimated,
            replace: subRecord.replace,
            repair: subRecord.repair,
            paintEstimate: subRecord.paintEstimate,
            isSubRow: true,
            companyGenId: this.companyGenId,
            insurenceGenId: this.insurenceGenId,
            labGst: 18,
            imt: 'No',
            majorAssemble: false
          };
          newLabourData.push(subRow);
        });
        // Remove from map so we know it's processed
        importedSubsByParent.delete(origMainNameKey);
      }
    });

    // 3. Handle any leftover sub-rows just in case
    importedSubsByParent.forEach((subsToImport: any[], parentNameKey: string) => {
      // Find the resolved main row name if it was renamed
      const resolvedParentName = originalToUniqueNameMap.get(parentNameKey);
      if (resolvedParentName) {
        subsToImport.forEach((subRecord: any) => {
          const uniqueSubName = this.getUniqueLabourPartName(subRecord.partsName, resolvedParentName, usedKeys);
          const subRow = {
            ...this.createEmptyRow(),
            partsName: uniqueSubName,
            hsn: subRecord.hsn,
            remarks: subRecord.remarks || 'Not Allowed',
            estimated: subRecord.estimated,
            replace: subRecord.replace,
            repair: subRecord.repair,
            paintEstimate: subRecord.paintEstimate,
            isSubRow: true,
            companyGenId: this.companyGenId,
            insurenceGenId: this.insurenceGenId,
            labGst: 18,
            imt: 'No',
            majorAssemble: false
          };
          newLabourData.push(subRow);
        });
      }
    });

    this.labourData = newLabourData;

    // 4. Update row numbers and parent/child relationships
    this.updateLabourRowNumbers();

    // 5. Recalculate each row
    this.labourData.forEach(row => {
      this.recalculateLabour(row);
    });

    // Update parent sums from child subparts
    const parentSNosToUpdate = new Set<number>();
    this.labourData.forEach(row => {
      if (row.isSubRow && row.parentSNo) {
        parentSNosToUpdate.add(row.parentSNo);
      }
    });
    parentSNosToUpdate.forEach(parentSNo => {
      this.updateParentLabourRowFromSubRows(parentSNo);
    });

    // Update grid UI
    this.currentData = [...this.labourData];
    if (this.gridApi) {
      this.gridApi.setRowData(this.currentData);
      setTimeout(() => {
        this.gridApi.sizeColumnsToFit();
        this.updatePinnedBottomRow();
      }, 100);
    }

    this.closeImportDialog();
    this.openConfirmationPopup('success', `Successfully imported ${validRecords.length} labour records.`);
  }

  validateAndProcessParentData(rawData: any[]) {
    if (!rawData || rawData.length === 0) {
      this.openConfirmationPopup('warning', 'The uploaded file is empty.');
      return;
    }

    const records: any[] = [];
    let validCount = 0;
    let invalidCount = 0;
    let duplicateCount = 0;

    const seenNames = new Set<string>();
    const existingValidData = this.currentData.filter(row =>
      row && !row.isSubRow && row.partsName && row.partsName.trim() !== ''
    );
    const existingNames = new Set<string>(existingValidData.map(row => this.parsePartName(row.partsName || '').actualPartName.toLowerCase().trim()));

    rawData.forEach((row: any, idx: number) => {
      const rowNum = idx + 1; // Start row numbering from 1

      const rawPartsName = row['partsName'] || row['Parts Name'] || row['partname'] || row['name'] || '';
      const partsName = typeof rawPartsName === 'string' ? rawPartsName.trim() : String(rawPartsName).trim();

      const rawHsn = row['hsn'] || row['HSN'] || '';
      const hsn = typeof rawHsn === 'string' ? rawHsn.trim() : String(rawHsn).trim();

      const rawType = (row['type'] || row['Type'] || '').trim().toUpperCase();
      const type = ['M', 'P', 'G', 'S', 'O'].includes(rawType) ? rawType : 'M';

      const rawEstimated = row['estimated'] || row['Estimated'] || row['Estimated Amount'] || 0;
      const estimated = parseFloat(rawEstimated) || 0;

      const rawAllowed = row['allowed'] || row['Allowed'] || 0;
      const allowed = parseFloat(rawAllowed) || 0;

      const rawGstRate = (row['gstRate'] || row['GST Rate'] || row['gst'] || row['GST'] || '').toString().trim();
      let gstRate = '18%';
      if (['18%', '0%', '5%', '28%'].includes(rawGstRate)) {
        gstRate = rawGstRate;
      } else if (['18', '0', '5', '28'].includes(rawGstRate)) {
        gstRate = rawGstRate + '%';
      }

      const remarks = row['remarks'] || row['Remarks'] || 'Not Allowed';
      const billSr = row['billSr'] || row['Bill Sr'] || '';
      const imt = row['imt'] || row['IMT'] || 'No';

      let status = 'valid';
      let message = 'Ready to import';

      if (!partsName) {
        status = 'invalid';
        message = 'Parts Name is required';
      } else if (isNaN(parseFloat(rawEstimated)) && rawEstimated !== '') {
        status = 'invalid';
        message = 'Estimated must be a numeric value';
      } else if (parseFloat(rawEstimated) < 0) {
        status = 'invalid';
        message = 'Estimated must be a positive number';
      } else if (isNaN(parseFloat(rawAllowed)) && rawAllowed !== '') {
        status = 'invalid';
        message = 'Allowed must be a numeric value';
      } else if (parseFloat(rawAllowed) < 0) {
        status = 'invalid';
        message = 'Allowed must be a positive number';
      }

      if (status === 'valid') {
        const nameLower = partsName.toLowerCase();
        if (seenNames.has(nameLower)) {
          status = 'duplicate';
          message = 'Duplicate part name in import file';
        } else if (existingNames.has(nameLower)) {
          status = 'duplicate';
          message = 'Part name already exists';
        } else {
          seenNames.add(nameLower);
        }
      }

      if (status === 'valid') {
        validCount++;
      } else if (status === 'invalid') {
        invalidCount++;
      } else if (status === 'duplicate') {
        duplicateCount++;
        validCount++;
      }

      records.push({
        ...row,
        rowNum,
        partsName,
        hsn,
        type,
        estimated,
        allowed,
        gstRate,
        remarks,
        billSr,
        imt,
        status,
        message
      });
    });

    this.importParentRow = null; // Mark as parent-level import
    this.activeValidationFilter = 'all';
    this.validationSummary = {
      total: rawData.length,
      valid: validCount,
      invalid: invalidCount,
      duplicate: duplicateCount,
      records
    };

    this.dialogRefImport = this.dialog.open(this.importValidationDialog, {
      width: '750px',
      panelClass: 'custom-dialog-container',
      disableClose: true
    });
  }

  private getUniquePartName(originalName: string, usedNames: Set<string>): string {
    const trimmed = originalName.trim();
    const nameLower = trimmed.toLowerCase();
    if (!usedNames.has(nameLower)) {
      usedNames.add(nameLower);
      return trimmed;
    }
    let counter = 1;
    while (true) {
      const candidate = `${trimmed} (${counter})`;
      const candidateLower = candidate.toLowerCase();
      if (!usedNames.has(candidateLower)) {
        usedNames.add(candidateLower);
        return candidate;
      }
      counter++;
    }
  }

  confirmImportParentRows() {
    if (this.validationSummary.valid === 0) {
      return;
    }

    const existingValidData = this.currentData.filter(row =>
      row && row.partsName && row.partsName.trim() !== ''
    );

    const newImportedRows: any[] = [];
    const startCount = existingValidData.length;
    const validRecords = this.validationSummary.records.filter(r => r.status === 'valid' || r.status === 'duplicate');

    const usedNames = new Set<string>();
    existingValidData.forEach(row => {
      if (row.partsName) {
        usedNames.add(this.parsePartName(row.partsName).actualPartName.toLowerCase().trim());
      }
    });

    validRecords.forEach((record, index) => {
      const baseRow = this.createEmptyRow();
      const uniqueName = this.getUniquePartName(record.partsName, usedNames);
      const recordWithUniqueName = { ...record, partsName: uniqueName };

      const numericFields = [
        'estimated', 'allowed', 'gst', 'exDep', 'exAllowed', 'exTax', 'assessed',
        'taxPaid', 'tax', 'metalParts', 'metalGst', 'metalDep',
        'plasticParts', 'plasticGst', 'plasticDep', 'glassParts', 'glassGst',
        'secondHand', 'secondHandGst', 'secondHandDep', 'otherParts', 'otherGst', 'otherDep',
        'totalParts', 'gst18Percent', 'tax18Percent', 'dep18Percent',
        'gst28Percent', 'tax28Percent', 'dep28Percent', 'gst0Percent', 'tax0Percent', 'dep0Percent',
        'gst5Percent', 'tax5Percent', 'dep5Percent', 'replace', 'repair', 'paintEstimate', 'less',
        'labGst', 'estimateGst', 'replaceGst', 'repairGst', 'paintEstimateGst', 'allowedPaintGst'
      ];

      numericFields.forEach(field => {
        if (recordWithUniqueName[field] !== undefined && recordWithUniqueName[field] !== null) {
          recordWithUniqueName[field] = parseFloat(recordWithUniqueName[field]) || 0;
        }
      });

      recordWithUniqueName['dep'] = this.depMap?.get(String(recordWithUniqueName.type).toUpperCase().trim()) ?? '0%';

      const importedGst = recordWithUniqueName['gstRate'];
      recordWithUniqueName['gstRate'] =
        importedGst === null ||
          importedGst === undefined ||
          importedGst === ''
          ? '18%'
          : importedGst.toString().includes('%')
            ? importedGst.toString()
            : importedGst.toString() + '%';

      const finalRow = {
        ...baseRow,
        ...recordWithUniqueName,
        sNo: startCount + index + 1,
        companyGenId: this.companyGenId,
        insurenceGenId: this.insurenceGenId,
        isSubRow: false
      };

      // Clean up validation fields before saving
      delete finalRow.rowNum;
      delete finalRow.status;
      delete finalRow.message;

      if (this.currentTable === 'parts') {
        this.recalculateParts(finalRow);
      } else {
        this.recalculateLabour(finalRow);
      }

      newImportedRows.push(finalRow);
    });

    this.currentData = [...existingValidData, ...newImportedRows];

    if (this.currentTable === 'parts') {
      this.partsData = [...this.currentData];
      this.updateMainRowNumbers();
      this.syncLabourRow(-1);
    } else {
      this.labourData = [...this.currentData];
    }

    if (this.gridApi) {
      this.gridApi.setRowData(this.currentData);
      setTimeout(() => {
        this.gridApi.sizeColumnsToFit();
        this.updatePinnedBottomRow();
      }, 100);
    }

    this.closeImportDialog();

    this.openConfirmationPopup('success', `Successfully imported ${newImportedRows.length} new rows.`);
  }

  confirmImportSubParts() {
    if (this.validationSummary.valid === 0 || !this.importParentRow) {
      return;
    }

    const parentSNo = this.importParentRow.sNo;
    const parentRow = this.partsData.find(r => !r.isSubRow && r.sNo === parentSNo);
    if (!parentRow) return;

    parentRow.majorAssemble = true;

    // Filter out any blank or default placeholder sub-rows for this parent
    this.partsData = this.partsData.filter(row => {
      if (row.isSubRow && row.parentSNo === parentSNo) {
        const name = (row.partsName || '').trim();
        return name !== '' && name !== 'Sub Part 1';
      }
      return true;
    });

    const existingSubParts = this.partsData.filter(row => row.isSubRow && row.parentSNo === parentSNo);
    const usedNames = new Set<string>();
    existingSubParts.forEach(row => {
      if (row.partsName) {
        usedNames.add(this.parsePartName(row.partsName).actualPartName.toLowerCase().trim());
      }
    });

    // Find target insertion position immediately below the selected row object, falling back to parent index if not found
    let insertIndex = this.partsData.findIndex(r => !r.isSubRow && r.sNo === parentSNo);
    if (this.importTargetRowObject) {
      const targetIndex = this.partsData.findIndex(r => r === this.importTargetRowObject);
      if (targetIndex !== -1) {
        insertIndex = targetIndex;
      }
    }

    const validRecords = this.validationSummary.records.filter(r => r.status === 'valid' || r.status === 'duplicate');

    const newSubRows = validRecords.map(record => {
      const uniqueName = this.getUniquePartName(record.partsName, usedNames);
      return {
        ...this.createEmptyRow(),
        isSubRow: true,
        parentSNo: parentSNo,
        partsName: uniqueName,
        hsn: record.hsn,
        type: record.type,
        dep: parentRow.dep,
        estimated: record.estimated,
        allowed: record.allowed,
        gstRate: record.gstRate,
        remarks: record.remarks,
        billSr: record.billSr,
        imt: record.imt,
        companyGenId: this.companyGenId,
        insurenceGenId: this.insurenceGenId
      };
    });

    this.partsData.splice(insertIndex + 1, 0, ...newSubRows);
    this.updateMainRowNumbers();
    this.updateParentRowFromSubRows(parentSNo);

    this.currentData = this.partsData;
    this.gridApi.setRowData(this.currentData);
    this.gridApi.redrawRows();
    this.updatePinnedBottomRow();

    this.closeImportDialog();

    this.openConfirmationPopup('success', `Successfully imported ${newSubRows.length} sub-parts.`);
  }

  confirmImportLabourSubParts() {
    if (this.validationSummary.valid === 0 || !this.importParentRow) {
      return;
    }

    const parentSNo = this.importParentRow.sNo;
    const parentRow = this.labourData.find(r => !r.isSubRow && r.sNo === parentSNo);
    if (!parentRow) return;

    parentRow.majorAssemble = true;

    // Filter out any blank or default placeholder sub-rows for this parent
    this.labourData = this.labourData.filter(row => {
      if (row.isSubRow && row.parentSNo === parentSNo) {
        const name = (row.partsName || '').trim();
        return name !== '';
      }
      return true;
    });

    const usedKeys = new Set<string>();
    this.labourData.forEach(row => {
      if (row.partsName) {
        const parentRecord = this.labourData.find(r => !r.isSubRow && r.sNo === row.parentSNo);
        const parentNameParsed = parentRecord ? this.parsePartName(parentRecord.partsName || '').actualPartName : '';
        const partsNameParsed = this.parsePartName(row.partsName).actualPartName;
        const prefix = row.isSubRow ? `${parentNameParsed.toLowerCase().trim()}::` : '';
        usedKeys.add(`${prefix}${partsNameParsed.toLowerCase().trim()}`);
      }
    });

    // Find target insertion position immediately below the selected row object, falling back to parent index if not found
    let insertIndex = this.labourData.findIndex(r => !r.isSubRow && r.sNo === parentSNo);
    if (this.importTargetRowObject) {
      const targetIndex = this.labourData.findIndex(r => r === this.importTargetRowObject);
      if (targetIndex !== -1) {
        insertIndex = targetIndex;
      }
    }

    const validRecords = this.validationSummary.records.filter(r => r.status === 'valid' || r.status === 'duplicate');

    const newSubRows = validRecords.map(record => {
      const uniqueName = this.getUniqueLabourPartName(record.partsName, this.parsePartName(parentRow.partsName || '').actualPartName, usedKeys);
      return {
        ...this.createEmptyRow(),
        isSubRow: true,
        parentSNo: parentSNo,
        partsName: uniqueName,
        hsn: record.hsn,
        estimated: record.estimated,
        repair: record.repair,
        replace: record.replace,
        paintEstimate: record.paintEstimate,
        remarks: record.remarks,
        companyGenId: this.companyGenId,
        insurenceGenId: this.insurenceGenId,
        labGst: 18,
        imt: 'No',
        majorAssemble: false
      };
    });

    this.labourData.splice(insertIndex + 1, 0, ...newSubRows);
    this.updateLabourRowNumbers();
    this.updateParentLabourRowFromSubRows(parentSNo);

    this.currentData = this.labourData;
    this.gridApi.setRowData(this.currentData);
    this.gridApi.redrawRows();
    this.updatePinnedBottomRow();

    this.closeImportDialog();

    this.openConfirmationPopup('success', `Successfully imported ${newSubRows.length} labour sub-parts.`);
  }

  closeImportDialog() {
    if (this.dialogRefImport) {
      this.dialogRefImport.close();
      this.dialogRefImport = null;
    }
  }

  private deduplicateApiData(apiData: any[]): any[] {
    const seen = new Map<any, any>();
    apiData
      .sort((a, b) => new Date(b.updatedDtm).getTime() - new Date(a.updatedDtm).getTime())
      .forEach(row => {
        const key = row.id ? row.id : `temp-${row.sNo || row.sno}-${this.parsePartName(row.partsName || '').actualPartName}`;
        if (!seen.has(key)) {
          seen.set(key, row);
        }
      });
    return Array.from(seen.values());
  }

  cleanAndDeduplicatePartsData(rawData: any[]): any[] {
    if (!rawData) return [];

    // 1. Filter out empty rows
    const filtered = rawData.filter(row => row != null && typeof row === 'object' && row.partsName && row.partsName.trim() !== '');

    // 2. Separate parent parts and sub-parts
    const parentParts = filtered.filter(row => !row.isSubRow);
    const subParts = filtered.filter(row => row.isSubRow);

    // 3. Deduplicate parents by partsName
    const uniqueParents: any[] = [];
    const parentMap = new Map<string, any>();

    parentParts.forEach(parent => {
      const nameKey = this.parsePartName(parent.partsName).actualPartName.toLowerCase().trim();
      if (!parentMap.has(nameKey)) {
        parentMap.set(nameKey, parent);
        uniqueParents.push(parent);
      } else {
        const existing = parentMap.get(nameKey);
        if (!existing.id && parent.id) {
          const idx = uniqueParents.indexOf(existing);
          if (idx !== -1) {
            uniqueParents[idx] = parent;
          }
          parentMap.set(nameKey, parent);
        }
      }
    });

    // 4. For each parent, find and deduplicate its sub-parts
    const cleanList: any[] = [];
    let newSNo = 1;

    uniqueParents.forEach(parent => {
      const oldParentSNo = parent.sNo;
      parent.sNo = newSNo;
      parent.parentSNo = null;
      parent.subRowIndex = null;
      parent.isSubRow = false;
      cleanList.push(parent);

      const children = subParts.filter(child => child.parentSNo == oldParentSNo);

      const uniqueChildren: any[] = [];
      const childNamesSeen = new Set<string>();

      children.forEach(child => {
        const nameKey = this.parsePartName(child.partsName).actualPartName.toLowerCase().trim();
        if (!childNamesSeen.has(nameKey)) {
          childNamesSeen.add(nameKey);
          uniqueChildren.push(child);
        } else {
          const existingIdx = uniqueChildren.findIndex(c => this.parsePartName(c.partsName).actualPartName.toLowerCase().trim() === nameKey);
          if (existingIdx !== -1 && !uniqueChildren[existingIdx].id && child.id) {
            uniqueChildren[existingIdx] = child;
          }
        }
      });

      uniqueChildren.forEach((child, idx) => {
        const subIndex = idx + 1;
        const cleanChild = {
          ...child,
          isSubRow: true,
          parentSNo: newSNo,
          subRowIndex: subIndex,
          sNo: `${newSNo}.${subIndex}`
        };
        cleanList.push(cleanChild);
      });

      newSNo++;
    });

    return cleanList;
  }

  private getParentNameForLabour(row: any, list: any[]): string | null {
    if (!row.isSubRow || row.parentSNo == null) return null;
    const parent = list.find(r => !r.isSubRow && r.sNo == row.parentSNo);
    return parent ? this.parsePartName(parent.partsName || '').actualPartName.toLowerCase().trim() : null;
  }

  syncLabourRow(rowIndex: number) {
    // Include all parts (do not filter out empty name rows for manual management support)
    if (!this.isSyncPartToLabour) {
      return;
    }
    const partsWithName = this.partsData;

    const oldLabourData = [...this.labourData];
    const newLabourData: any[] = [];

    // Process all parts
    partsWithName.forEach(part => {
      const partParentName = part.isSubRow && part.parentSNo != null
        ? this.parsePartName(this.partsData.find(r => !r.isSubRow && r.sNo == part.parentSNo)?.partsName || '').actualPartName.toLowerCase().trim()
        : null;

      let labourRow = oldLabourData.find(row => {
        // Match by sNo first
        if (row.sNo === part.sNo) return true;

        // Fallback to name/hierarchy if sNo doesn't match but names are non-empty
        if (part.partsName && row.partsName) {
          const nameMatch = this.parsePartName(row.partsName || '').actualPartName.toLowerCase().trim() === this.parsePartName(part.partsName || '').actualPartName.toLowerCase().trim();
          if (!nameMatch) return false;

          if (part.isSubRow) {
            if (!row.isSubRow) return false;
            const rowParentName = this.getParentNameForLabour(row, oldLabourData);
            return partParentName === rowParentName;
          } else {
            return !row.isSubRow;
          }
        }
        return false;
      }) || this.createEmptyRow();

      // Store the original part remark for reference
      const originalPartRemark = part.remarks || 'Not Allowed';

      labourRow = {
        ...labourRow, // Preserve existing fields (e.g., id, replace, repair, etc.)
        id: labourRow.id || null, // Preserve the id
        sNo: part.sNo,
        hsn: part.hsn || '',
        partsName: this.buildPartName(
          this.parsePartName(part.partsName || '').actualPartName,
          this.parsePartName(labourRow.partsName || '').remark
        ),
        remarks: labourRow.remarks || originalPartRemark, // Use existing labour remark or part remark
        comment: labourRow.comment || '', // Keep existing comment
        companyGenId: this.companyGenId,
        insurenceGenId: this.insurenceGenId,
        isSubRow: part.isSubRow || false,
        parentSNo: part.parentSNo || null,
        subRowIndex: part.subRowIndex || null,
        _lastReplace: labourRow._lastReplace || 0,
        _lastRepair: labourRow._lastRepair || 0,
        _originalPartRemark: originalPartRemark // Store original part remark for reference
      };

      // Recalculate labour-specific fields, which will update remarks if replace/repair exist
      this.recalculateLabour(labourRow);
      newLabourData.push(labourRow);
    });

    // Sort by sNo to maintain order (custom hierarchical sort)
    newLabourData.sort((a, b) => {
      const aParent = a.isSubRow ? Number(a.parentSNo) : Number(a.sNo);
      const bParent = b.isSubRow ? Number(b.parentSNo) : Number(b.sNo);

      if (aParent !== bParent) {
        return aParent - bParent;
      }

      // If same parent group, parent row comes first
      if (a.isSubRow !== b.isSubRow) {
        return a.isSubRow ? 1 : -1;
      }

      // If both are sub-rows under the same parent, sort by subRowIndex
      if (a.isSubRow && b.isSubRow) {
        return (a.subRowIndex || 0) - (b.subRowIndex || 0);
      }

      return 0;
    });
    this.labourData = newLabourData;
    console.log('Synced labourData with only named parts:', this.labourData);

    // Update grid if Labour table is currently displayed
    if (this.currentTable === 'labour') {
      this.currentData = this.labourData;
      this.gridApi?.setRowData(this.currentData);
      this.gridApi?.refreshCells({ force: true });
      this.updatePinnedBottomRow();
    }
  }

  private recalculateRow(rowNode: IRowNode<any>): void {
    if (!rowNode) return;
    const data = rowNode.data;
    if (this.currentTable === 'parts') {
      this.recalculateParts(data);
    } else {
      this.recalculateLabour(data);
    }
    rowNode.setData(data);
    this.gridApi.refreshCells({ rowNodes: [rowNode], columns: ['exDep', 'exAllowed', 'exTax', 'assessed'], force: true });
    this.updatePinnedBottomRow();
  }

  private recalculateParts(data: any): void {
    const allowed = parseFloat(data.allowed) || 0;
    data.remarks = allowed > 0 ? 'Allowed' : 'Not Allowed';
    let gstRateStr = (data.gstRate != null) ? data.gstRate.toString() : '18%';

    if (gstRateStr.includes('%')) {
      gstRateStr = gstRateStr.replace('%', '');
    }

    const gstRateCaseValue = gstRateStr.includes('%')
      ? gstRateStr
      : gstRateStr + '%';
    const gstRateNum = (parseFloat(gstRateStr) || 0) / 100;



    const gst = (parseFloat(data.estimated) || 0) * gstRateNum;
    console.log(" GST Calculation:", { allowed, gstRateStr, gstRateNum, estimated: data.estimated, calculatedGst: gst });

    data.gst = isNaN(gst) ? 0 : Number(gst.toFixed(2));

    // if (this.isZeroDepPolicy) {
    //   data.exDep = 0;
    //   data.exAllowed = allowed;
    //   data.exTax = data.gst;
    // } else {
    //   const depNum = parseFloat(data.dep) || 0;
    //   data.exDep = Number((allowed * (depNum / 100)).toFixed(2));
    //   data.exAllowed = Number((allowed - data.exDep).toFixed(2));
    //   data.exTax = Number((data.exAllowed * gstRateNum).toFixed(2));
    // }
    const depNum = parseFloat(data.dep) || 0;
    if (this.isZeroDepPolicy) {
      data.exDep = 0;
      // data.exAllowed = allowed;
      // data.exTax = data.gst;
    } else {
      data.exDep = Number((allowed * (depNum / 100)).toFixed(2));
    }

    data.exAllowed = Number((allowed - data.exDep).toFixed(2));
    data.exTax = Number((data.exAllowed * gstRateNum).toFixed(2));



    const assessed = data.exAllowed + data.exTax;
    data.assessed = isNaN(assessed) ? 0 : Number(assessed.toFixed(2));

    const estimated = parseFloat(data.estimated) || 0;
    const tax = estimated * gstRateNum;
    data.tax = isNaN(tax) ? 0 : Number(tax.toFixed(2));

    // Handle IMT dropdown logic (only affects taxPaid field)
    if (data.imt === 'Yes') {
      data.taxPaid = data.assessed; // Show assessed value in IMT23Cal column
    } else {
      data.taxPaid = 0; // Show 0 in IMT23Cal column
    }

    // Handle tax paid toggle logic
    if (this.gstOnEstimate === false) {
      // Tax Paid is off - GST Portion = 0
      data.tax = 0; // Set Est.Tax to 0
    } else {
      // Tax Paid is ON - Calculate GST normally
      data.tax = isNaN(tax) ? 0 : Number(tax.toFixed(2));
    }

    const zero = 0;
    data.metalParts = zero;
    data.metalGst = zero;
    data.metalDep = zero;
    data.plasticParts = zero;
    data.plasticGst = zero;
    data.plasticDep = zero;
    data.glassParts = zero;
    data.glassGst = zero;
    data.secondHand = zero;
    data.secondHandGst = zero;
    data.secondHandDep = zero;
    data.otherParts = zero;
    data.otherGst = zero;
    data.otherDep = zero;

    // REMOVED: Reset of GST rate columns - this was preventing values from showing
    // The GST rate columns will now always show values based on the selected GST rate

    // ALWAYS assign exAllowed to the appropriate GST rate column based on GST rate
    // This happens regardless of IMT selection
    switch (gstRateCaseValue) {
      case '18%':
        data.gst18Percent = data.exAllowed;
        data.tax18Percent = data.exTax;
        data.dep18Percent = data.exDep;
        break;
      case '28%':
        data.gst28Percent = data.exAllowed;
        data.tax28Percent = data.exTax;
        data.dep28Percent = data.exDep;
        break;
      case '0%':
        data.gst0Percent = data.exAllowed;
        data.tax0Percent = data.exTax;
        data.dep0Percent = data.exDep;
        break;
      case '5%':
        data.gst5Percent = data.exAllowed;
        data.tax5Percent = data.exTax;
        data.dep5Percent = data.exDep;
        break;
    }

    // Handle material type-specific calculations
    switch (data.type) {
      case 'M':
        data.metalParts = data.exAllowed;
        data.metalGst = data.exTax;
        data.metalDep = data.exDep;
        break;
      case 'P':
        data.plasticParts = data.exAllowed;
        data.plasticGst = data.exTax;
        data.plasticDep = data.exDep;
        break;
      case 'G':
        data.glassParts = data.exAllowed;
        data.glassGst = data.exTax;
        break;
      case 'S':
        data.secondHand = data.exAllowed;
        data.secondHandGst = data.exTax;
        data.secondHandDep = data.exDep;
        break;
      case 'O':
      case 'Sub_part':
        data.otherParts = data.exAllowed;
        data.otherGst = data.exTax;
        data.otherDep = data.exDep;
        break;
    }

    data.totalParts = data.exTax;
    data.companyGenId = this.companyGenId;
    data.insurenceGenId = this.insurenceGenId;
  }

  private recalculateLabour(data: any): void {
    const estimated = parseFloat(data.estimated) || 0;
    let replace = parseFloat(data.replace) || 0;
    let repair = parseFloat(data.repair) || 0;
    const paintEstimate = parseFloat(data.paintEstimate) || 0;
    const less = data.less || 0;
    console.log(" Lab Data in Recalculate Labour:", data);
    const defaultGstRate = data.labGst !== null && data.labGst !== undefined ? parseFloat(data.labGst) / 100 : 0.18;
    console.log(" defaultGstRate", defaultGstRate);


    // Set labGst to default value of 18 unless it has been manually edited
    if (!data._customLabGst) {
      data.labGst = 18; // Default value of 18, no automatic calculation
    }

    if (!this.labourGSTEnabled) {
      data.labGst = 0;
    }

    // Ensure only one of replace or repair has a value
    if (replace > 0 && repair > 0) {
      if (data.replace !== data._lastReplace) {
        repair = 0;
        data.repair = 0;
      } else if (data.repair !== data._lastRepair) {
        replace = 0;
        data.replace = 0;
      }
    }

    // Store the original part remark before updating
    const originalPartRemark = data._originalPartRemark || data.remarks;
    data._originalPartRemark = originalPartRemark; // Preserve for reference

    // Determine labour-specific remark based on labour operations
    // This overwrites the part remark, which is the correct behavior
    if (replace > 0) {
      data.remarks = 'Replace';
    } else if (repair > 0) {
      data.remarks = 'Repair';
    } else if (paintEstimate - (paintEstimate * (less / 100)) > 0) {
      data.remarks = 'Paint';
    } else {
      // If no labour operations, revert to the part remark
      data.remarks = originalPartRemark;
    }

    // Store the current values for comparison
    data._lastReplace = replace;
    data._lastRepair = repair;

    // Allowed calculation treating 'less' as percentage

    const deduction = paintEstimate * (less / 100);
    let allowed = data.allowed || 0;
    console.log(" 1 data._allowedManuallyEdited", data._allowedManuallyEdited);
    if (deduction != 0 && data._allowedManuallyEdited !== true) {
      allowed = Number(
        (
          paintEstimate * (1 - less / 100)
        ).toFixed(2)
      );

      if (Math.abs(allowed - Math.round(allowed)) < 0.25) {
        allowed = Math.round(allowed);
      }
      // data.allowed = Number(allowed.toFixed(2));
      data.allowed = allowed;


    }
    else if (data._allowedManuallyEdited === true) {
      // data.allowed = Number(allowed.toFixed(2));
      // data.allowed= parseFloat(data.allowed) || 0;
      allowed = data.allowed || 0;
      let recalculatedLess = 0;
      if (paintEstimate > 0) {
        recalculatedLess = ((paintEstimate - data.allowed) / paintEstimate) * 100;
      }

      console.info(" recalculatedLess : ", recalculatedLess);
      if (recalculatedLess < 0) {
        console.info(" recalculatedLess is negative, setting less to 0 : ", recalculatedLess);
        data.less = 0;
      } else {
        // data.less = Number(recalculatedLess.toFixed(2));
        data.less = recalculatedLess;
      }

    }


    // Calculate estimateGst as 18% of estimated, but set to 0 if accidentalLabour is off
    if (!this.accidentalLabour) {
      data.estimateGst = 0;
    } else {
      data.estimateGst = Number((estimated * defaultGstRate).toFixed(2));
    }

    // Use labGst as the effective GST rate for other calculations if manually set
    const effectiveRate = data._customLabGst && data.labGst !== 18 ? (parseFloat(data.labGst) || 0) / allowed || defaultGstRate : defaultGstRate;

    // Calculate other GST fields using effective rate
    data.replaceGst = Number((replace * effectiveRate).toFixed(2));
    data.repairGst = Number((repair * effectiveRate).toFixed(2));
    data.allowedLabourT = Number((replace + repair).toFixed(2));
    data.labourGstT = Number((data.allowedLabourT * effectiveRate).toFixed(2));

    // Calculate paintEstimateGst, but set to 0 if paintLabour is ON
    if (this.paintLabour === false) {
      data.paintEstimateGst = 0;
    } else {
      data.paintEstimateGst = Number((paintEstimate * effectiveRate).toFixed(2));
    }

    data.allowedPaintGst = Number((allowed * effectiveRate).toFixed(2));
    console.log(" allowed and effectiveRate for paint labour:", { allowed, effectiveRate, allowedPaintGst: data.allowedPaintGst });
    //kishore start
    if (this.isPaintBifurcationEnabled) {
      
      data.paint75Labour = 0;
      data.gstPaint75Labour = 0;
      data.paint25Part = 0;
      data.gstPaint25Part = 0;
    } else {
      data.paint75Labour = Number((allowed * 0.75).toFixed(2));
      data.gstPaint75Labour = Number((data.paint75Labour * effectiveRate).toFixed(2));
      data.paint25Part = Number((allowed * 0.25).toFixed(2));
      data.gstPaint25Part = Number((data.paint25Part * effectiveRate).toFixed(2));
    }
    //kishore end
    data.companyGenId = this.companyGenId;
    data.insurenceGenId = this.insurenceGenId;
  }


  private updatePinnedBottomRow(): void {
    const totalRow: any = { partsName: 'Total' };
    let fieldsToSum: string[] = [];

    // Use the appropriate data source based on current table
    // Filter out sub-rows to only include parent rows in the total calculation
    const dataSource = (this.currentTable === 'parts' ? this.partsData : this.labourData)
      .filter(row => !row.isSubRow);

    if (this.currentTable === 'parts') {
      fieldsToSum = [
        'estimated', 'allowed', 'gst', 'exDep', 'exAllowed', 'exTax', 'assessed',
        'taxPaid', 'tax', 'metalParts', 'metalGst', 'metalDep',
        'plasticParts', 'plasticGst', 'plasticDep', 'glassParts', 'glassGst',
        'secondHand', 'secondHandGst', 'secondHandDep', 'otherParts', 'otherGst', 'otherDep',
        'totalParts', 'gst18Percent', 'tax18Percent', 'dep18Percent',
        'gst28Percent', 'tax28Percent', 'dep28Percent', 'gst0Percent', 'tax0Percent', 'dep0Percent',
        'gst5Percent', 'tax5Percent', 'dep5Percent'
      ];
      fieldsToSum.forEach(field => {
        // Calculate sum from parent rows only (excluding sub-rows)
        const sum = dataSource.reduce((acc, row) => acc + (parseFloat(row[field]) || 0), 0);
        totalRow[field] = isNaN(sum) ? 0 : Number(sum.toFixed(2));
      });
    } else {
      fieldsToSum = [
        'estimated', 'replace', 'repair', 'paintEstimate', 'less', 'allowed',
        'labGst', 'estimateGst', 'replaceGst', 'repairGst',
        'allowedLabourT', 'labourGstT', 'paintEstimateGst', 'allowedPaintGst',
        'paint75Labour', 'gstPaint75Labour', 'paint25Part', 'gstPaint25Part'
      ];
      fieldsToSum.forEach(field => {
        // Calculate sum from parent rows only (excluding sub-rows)
        const sum = dataSource.reduce((acc, row) => acc + (parseFloat(row[field]) || 0), 0);
        totalRow[field] = isNaN(sum) ? 0 : Number(sum.toFixed(2));
      });
    }

    this.gridApi.setPinnedBottomRowData([totalRow]);
    this.liveTotals = this.generateTotalsJson();
  }

  toggleStatusPanel() {
    this.showStatusPanel = !this.showStatusPanel;
  }
  private getTotalsJsonForParts(): any {
    const totals: any = {};
    const fieldsToSum = [
      'estimated', 'allowed', 'gst', 'exDep', 'exAllowed', 'exTax', 'assessed',
      'taxPaid', 'tax', 'metalParts', 'metalGst', 'metalDep',
      'plasticParts', 'plasticGst', 'plasticDep', 'glassParts', 'glassGst',
      'secondHand', 'secondHandGst', 'secondHandDep', 'otherParts', 'otherGst', 'otherDep',
      'totalParts', 'gst18Percent', 'tax18Percent', 'dep18Percent',
      'gst28Percent', 'tax28Percent', 'dep28Percent', 'gst0Percent', 'tax0Percent', 'dep0Percent',
      'gst5Percent', 'tax5Percent', 'dep5Percent'
    ];
    fieldsToSum.forEach(field => {
      const sum = this.partsData.filter(row => !row.isSubRow).reduce((acc, row) => acc + (parseFloat(row[field]) || 0), 0);
      totals[field] = isNaN(sum) ? 0 : Number(sum.toFixed(2));
    });
    return totals;
  }

  // Update the getTotalsJsonForLabour method to include the new fieldsaa
  private getTotalsJsonForLabour(): any {
    const totals: any = {};
    const fieldsToSum = [
      'estimated', 'replace', 'repair', 'paintEstimate', 'less', 'allowed',
      'labGst', 'estimateGst', 'replaceGst', 'repairGst',
      'allowedLabourT', 'labourGstT', 'paintEstimateGst', 'allowedPaintGst',
      'paint75Labour', 'gstPaint75Labour', 'paint25Part', 'gstPaint25Part'
    ];

    fieldsToSum.forEach(field => {
      const sum = this.labourData.filter(row => !row.isSubRow).reduce((acc, row) => acc + (parseFloat(row[field]) || 0), 0);
      totals[field] = isNaN(sum) ? 0 : Number(sum.toFixed(2));
    });

    return totals;
  }


  getTotalsJson(): any {
    const totals: any = {};
    let fieldsToSum: string[] = [];
    if (this.currentTable === 'parts') {
      fieldsToSum = [
        'estimated', 'allowed', 'gst', 'exDep', 'exAllowed', 'exTax', 'assessed',
        'taxPaid', 'tax', 'metalParts', 'metalGst', 'metalDep',
        'plasticParts', 'plasticGst', 'plasticDep', 'glassParts', 'glassGst',
        'secondHand', 'secondHandGst', 'secondHandDep', 'otherParts', 'otherGst', 'otherDep',
        'totalParts', 'gst18Percent', 'tax18Percent', 'dep18Percent',
        'gst28Percent', 'tax28Percent', 'dep28Percent', 'gst0Percent', 'tax0Percent', 'dep0Percent',
        'gst5Percent', 'tax5Percent', 'dep5Percent'
      ];
      fieldsToSum.forEach(field => {
        const sum = this.currentData.filter(row => !row.isSubRow).reduce((acc, row) => acc + (parseFloat(row[field]) || 0), 0);
        totals[field] = isNaN(sum) ? 0 : Number(sum.toFixed(2));
      });
    } else {
      fieldsToSum = [
        'estimated', 'replace', 'repair', 'paintEstimate', 'less', 'allowed',
        'labGst', 'estimateGst', 'replaceGst', 'repairGst', 'paintEstimateGst', 'allowedPaintGst'
      ];
      fieldsToSum.forEach(field => {
        const sum = this.currentData.filter(row => !row.isSubRow).reduce((acc, row) => acc + (parseFloat(row[field]) || 0), 0);
        totals[field] = isNaN(sum) ? 0 : Number(sum.toFixed(2));
      });
    }

    return { table: this.currentTable, totals };
  }
  // Update the generateTotalsJson method to handle both parts and labour
  private generateTotalsJson(): any {
    if (this.currentTable === 'parts') {
      // Filter out only the main rows (not sub-rows)
      const mainRows = this.partsData.filter(row => !row.isSubRow);

      // Calculate totals from main rows only to avoid double-counting
      const totalEstimated = mainRows.reduce((sum, row) => sum + (parseFloat(row.estimated) || 0), 0);
      const totalAllowed = mainRows.reduce((sum, row) => sum + (parseFloat(row.allowed) || 0), 0);
      const totalGst = mainRows.reduce((sum, row) => sum + (parseFloat(row.gst) || 0), 0);
      const totalWithTax = mainRows.reduce((sum, row) => sum + (parseFloat(row.taxPaid) || 0), 0);
      const totalDepAmount = mainRows.reduce((sum, row) => sum + (parseFloat(row.exDep) || 0), 0);
      const totalAssessed = mainRows.reduce((sum, row) => sum + (parseFloat(row.assessed) || 0), 0);
      const totalTax = mainRows.reduce((sum, row) => sum + (parseFloat(row.tax) || 0), 0);

      // Calculate type-specific totals
      const totalMetalParts = mainRows.reduce((sum, row) => sum + (parseFloat(row.metalParts) || 0), 0);
      const totalMetalGst = mainRows.reduce((sum, row) => sum + (parseFloat(row.metalGst) || 0), 0);
      const totalMetalDep = mainRows.reduce((sum, row) => sum + (parseFloat(row.metalDep) || 0), 0);

      const totalPlasticParts = mainRows.reduce((sum, row) => sum + (parseFloat(row.plasticParts) || 0), 0);
      const totalPlasticGst = mainRows.reduce((sum, row) => sum + (parseFloat(row.plasticGst) || 0), 0);
      const totalPlasticDep = mainRows.reduce((sum, row) => sum + (parseFloat(row.plasticDep) || 0), 0);

      const totalGlassParts = mainRows.reduce((sum, row) => sum + (parseFloat(row.glassParts) || 0), 0);
      const totalGlassGst = mainRows.reduce((sum, row) => sum + (parseFloat(row.glassGst) || 0), 0);

      const totalSecondHand = mainRows.reduce((sum, row) => sum + (parseFloat(row.secondHand) || 0), 0);
      const totalSecondHandGst = mainRows.reduce((sum, row) => sum + (parseFloat(row.secondHandGst) || 0), 0);
      const totalSecondHandDep = mainRows.reduce((sum, row) => sum + (parseFloat(row.secondHandDep) || 0), 0);

      const totalOtherParts = mainRows.reduce((sum, row) => sum + (parseFloat(row.otherParts) || 0), 0);
      const totalOtherGst = mainRows.reduce((sum, row) => sum + (parseFloat(row.otherGst) || 0), 0);
      const totalOtherDep = mainRows.reduce((sum, row) => sum + (parseFloat(row.otherDep) || 0), 0);

      const totalParts = mainRows.reduce((sum, row) => sum + (parseFloat(row.totalParts) || 0), 0);

      // Calculate GST rate specific totals
      const totalGst18Percent = mainRows.reduce((sum, row) => sum + (parseFloat(row.gst18Percent) || 0), 0);
      const totalTax18Percent = mainRows.reduce((sum, row) => sum + (parseFloat(row.tax18Percent) || 0), 0);
      const totalDep18Percent = mainRows.reduce((sum, row) => sum + (parseFloat(row.dep18Percent) || 0), 0);

      const totalGst28Percent = mainRows.reduce((sum, row) => sum + (parseFloat(row.gst28Percent) || 0), 0);
      const totalTax28Percent = mainRows.reduce((sum, row) => sum + (parseFloat(row.tax28Percent) || 0), 0);
      const totalDep28Percent = mainRows.reduce((sum, row) => sum + (parseFloat(row.dep28Percent) || 0), 0);

      const totalGst0Percent = mainRows.reduce((sum, row) => sum + (parseFloat(row.gst0Percent) || 0), 0);
      const totalTax0Percent = mainRows.reduce((sum, row) => sum + (parseFloat(row.tax0Percent) || 0), 0);
      const totalDep0Percent = mainRows.reduce((sum, row) => sum + (parseFloat(row.dep0Percent) || 0), 0);

      const totalGst5Percent = mainRows.reduce((sum, row) => sum + (parseFloat(row.gst5Percent) || 0), 0);
      const totalTax5Percent = mainRows.reduce((sum, row) => sum + (parseFloat(row.tax5Percent) || 0), 0);
      const totalDep5Percent = mainRows.reduce((sum, row) => sum + (parseFloat(row.dep5Percent) || 0), 0);

      const totalExDep = mainRows.reduce((sum, row) => sum + (parseFloat(row.exDep) || 0), 0);
      const totalExAllowed = mainRows.reduce((sum, row) => sum + (parseFloat(row.exAllowed) || 0), 0);
      const totalExTax = mainRows.reduce((sum, row) => sum + (parseFloat(row.exTax) || 0), 0);

      return {
        totalEstimated: Number(totalEstimated.toFixed(2)),
        totalAllowed: Number(totalAllowed.toFixed(2)),
        totalGst: Number(totalGst.toFixed(2)),
        totalWithTax: Number(totalWithTax.toFixed(2)),
        totalDepAmount: Number(totalDepAmount.toFixed(2)),
        totalAssessed: Number(totalAssessed.toFixed(2)),
        totalTax: Number(totalTax.toFixed(2)),
        totalTaxPaid: Number(totalWithTax.toFixed(2)),

        totalMetalParts: Number(totalMetalParts.toFixed(2)),
        totalMetalGst: Number(totalMetalGst.toFixed(2)),
        totalMetalDep: Number(totalMetalDep.toFixed(2)),

        totalPlasticParts: Number(totalPlasticParts.toFixed(2)),
        totalPlasticGst: Number(totalPlasticGst.toFixed(2)),
        totalPlasticDep: Number(totalPlasticDep.toFixed(2)),

        totalGlassParts: Number(totalGlassParts.toFixed(2)),
        totalGlassGst: Number(totalGlassGst.toFixed(2)),

        totalSecondHand: Number(totalSecondHand.toFixed(2)),
        totalSecondHandGst: Number(totalSecondHandGst.toFixed(2)),
        totalSecondHandDep: Number(totalSecondHandDep.toFixed(2)),

        totalOtherParts: Number(totalOtherParts.toFixed(2)),
        totalOtherGst: Number(totalOtherGst.toFixed(2)),
        totalOtherDep: Number(totalOtherDep.toFixed(2)),

        totalParts: Number(totalParts.toFixed(2)),

        totalGst18Percent: Number(totalGst18Percent.toFixed(2)),
        totalTax18Percent: Number(totalTax18Percent.toFixed(2)),
        totalDep18Percent: Number(totalDep18Percent.toFixed(2)),

        totalGst28Percent: Number(totalGst28Percent.toFixed(2)),
        totalTax28Percent: Number(totalTax28Percent.toFixed(2)),
        totalDep28Percent: Number(totalDep28Percent.toFixed(2)),

        totalGst0Percent: Number(totalGst0Percent.toFixed(2)),
        totalTax0Percent: Number(totalTax0Percent.toFixed(2)),
        totalDep0Percent: Number(totalDep0Percent.toFixed(2)),

        totalGst5Percent: Number(totalGst5Percent.toFixed(2)),
        totalTax5Percent: Number(totalTax5Percent.toFixed(2)),
        totalDep5Percent: Number(totalDep5Percent.toFixed(2)),

        totalExDep: Number(totalExDep.toFixed(2)),
        totalExAllowed: Number(totalExAllowed.toFixed(2)),
        totalExTax: Number(totalExTax.toFixed(2)),

        companyGenId: this.companyGenId,
        insurenceGenId: this.insurenceGenId,
        policyType: this.isZeroDepPolicy ? 'Zero Dep' : 'Normal',
        gstOnEstimate: this.gstOnEstimate,
        isIMT23: this.isIMT23,
        gstEnabled: this.gstEnabled,
        gstType: this.gstEnabled ? this.gstType : null
      };
    } else {
      // Labour totals calculation
      const mainRows = this.labourData.filter(row => !row.isSubRow);
      const totalEstimated = mainRows.reduce((sum, row) => sum + (parseFloat(row.estimated) || 0), 0);
      const totalReplace = mainRows.reduce((sum, row) => sum + (parseFloat(row.replace) || 0), 0);
      const totalRepair = mainRows.reduce((sum, row) => sum + (parseFloat(row.repair) || 0), 0);
      const totalPaintEstimate = mainRows.reduce((sum, row) => sum + (parseFloat(row.paintEstimate) || 0), 0);
      const totalLess = mainRows.reduce((sum, row) => sum + (parseFloat(row.less) || 0), 0);
      const totalAllowed = mainRows.reduce((sum, row) => sum + (parseFloat(row.allowed) || 0), 0);
      const totalLabGst = mainRows.reduce((sum, row) => sum + (parseFloat(row.labGst) || 0), 0);
      const totalEstimateGst = mainRows.reduce((sum, row) => sum + (parseFloat(row.estimateGst) || 0), 0);
      const totalReplaceGst = mainRows.reduce((sum, row) => sum + (parseFloat(row.replaceGst) || 0), 0);
      const totalRepairGst = mainRows.reduce((sum, row) => sum + (parseFloat(row.repairGst) || 0), 0);
      const totalPaintEstimateGst = mainRows.reduce((sum, row) => sum + (parseFloat(row.paintEstimateGst) || 0), 0);
      const totalAllowedPaintGst = mainRows.reduce((sum, row) => sum + (parseFloat(row.allowedPaintGst) || 0), 0);

      // New fields totals
      const totalAllowedLabourT = mainRows.reduce((sum, row) => sum + (parseFloat(row.allowedLabourT) || 0), 0);
      const totalLabourGstT = mainRows.reduce((sum, row) => sum + (parseFloat(row.labourGstT) || 0), 0);
      const totalPaint75Labour = mainRows.reduce((sum, row) => sum + (parseFloat(row.paint75Labour) || 0), 0);
      const totalGstPaint75Labour = mainRows.reduce((sum, row) => sum + (parseFloat(row.gstPaint75Labour) || 0), 0);
      const totalPaint25Part = mainRows.reduce((sum, row) => sum + (parseFloat(row.paint25Part) || 0), 0);
      const totalGstPaint25Part = mainRows.reduce((sum, row) => sum + (parseFloat(row.gstPaint25Part) || 0), 0);

      return {
        totalEstimated: Number(totalEstimated.toFixed(2)),
        totalReplace: Number(totalReplace.toFixed(2)),
        totalRepair: Number(totalRepair.toFixed(2)),
        totalPaintEstimate: Number(totalPaintEstimate.toFixed(2)),
        totalLess: Number(totalLess.toFixed(2)),
        totalAllowed: Number(totalAllowed.toFixed(2)),
        totalLabGst: Number(totalLabGst.toFixed(2)),
        totalEstimateGst: Number(totalEstimateGst.toFixed(2)),
        totalReplaceGst: Number(totalReplaceGst.toFixed(2)),
        totalRepairGst: Number(totalRepairGst.toFixed(2)),
        totalPaintEstimateGst: Number(totalPaintEstimateGst.toFixed(2)),
        totalAllowedPaintGst: Number(totalAllowedPaintGst.toFixed(2)),

        // New fields
        totalAllowedLabourT: Number(totalAllowedLabourT.toFixed(2)),
        totalLabourGstT: Number(totalLabourGstT.toFixed(2)),
        totalPaint75Labour: Number(totalPaint75Labour.toFixed(2)),
        totalGstPaint75Labour: Number(totalGstPaint75Labour.toFixed(2)),
        totalPaint25Part: Number(totalPaint25Part.toFixed(2)),
        totalGstPaint25Part: Number(totalGstPaint25Part.toFixed(2)),

        companyGenId: this.companyGenId,
        insurenceGenId: this.insurenceGenId,
        policyType: this.isZeroDepPolicy ? 'Zero Dep' : 'Normal',
        accidentalLabour: this.accidentalLabour,
        paintLabour: this.paintLabour,
        labourGSTEnabled: this.labourGSTEnabled,
        labourGSTType: this.labourGSTEnabled ? this.labourGSTType : null,
        isSyncPartToLabour: this.isSyncPartToLabour,
        paintBifurcationEnabled: this.isPaintBifurcationEnabled
      };
    }
  }

  getPinnedBottomRowJson(): any {
    const pinnedRows = this.gridApi.getPinnedBottomRowData();
    return pinnedRows && pinnedRows.length > 0 ? { table: this.currentTable, pinnedBottomRow: pinnedRows[0] } : { table: this.currentTable, pinnedBottomRow: {} };
  }

  onQuickFilterChanged() {
    this.gridApi.setQuickFilter(this.quickFilterText);
    this.gridApi.redrawRows();
    this.updatePinnedBottomRow();
  }

  onSubmit() {
    setTimeout(() => {
      const formData = this.invoiceForm.value;
      const totalsJson = this.getTotalsJson();
      const pinnedBottomJson = this.getPinnedBottomRowJson();
      const filteredPartsData = this.partsData.filter(row => row.partsName && row.partsName.trim() !== '');
      const filteredLabourData = this.labourData.filter(row => row.partsName && row.partsName.trim() !== '');
      const allData = {
        invoice: formData,
        parts: filteredPartsData,
        labour: filteredLabourData,
        totals: totalsJson,
        pinnedBottom: pinnedBottomJson,
        policyType: this.isZeroDepPolicy ? 'Zero Dep' : 'Normal'
      };
      console.log(JSON.stringify(allData, null, 2));
    }, 100);
  }

  openConfirmationPopup(action: string, message: string): void {
    this.dialog.open(ConfirmDialogComponent, {
      data: {
        action: action,
        message: message,
      },
      panelClass: 'custom-dialog-container'
    });
  }

  //Change -- Aman -- Start -- 11-09-2025
  //Change -- Aman -- Start -- Fixed Duplication Logic
  saveParts(): void {
    if (this.partsData && this.partsData.length > 0) {
      // Clean and deduplicate the partsData first
      this.partsData = this.cleanAndDeduplicatePartsData(this.partsData);

      // Update numbering
      this.updateMainRowNumbers();

      // Sync the Labour table rows with the cleaned parts
      this.syncLabourRow(-1);
      //kishore start
      this.partsData.forEach(row => {
        if (!row.type) {
          return;
        }
      const type = String(row.type).toUpperCase().trim();
      // Only fill missing depreciation here.
      // Do NOT overwrite an explicitly updated dep value.
      if (row.dep === null || row.dep === undefined || String(row.dep).trim() === '') {
        const dep = this.depMap?.get(type);

        if (dep !== undefined && dep !== null) {
          row.dep = dep;
        }
      }
      });
      //kishore end

      // 1. Prepare Payload
      const filteredPartsData = this.partsData
        .filter(row => row.partsName && row.partsName.trim() !== '')
        .map(row => ({
          // Ensure ID is null if it doesn't exist (undefined/0), otherwise send the ID
          id: row.id ? row.id : null,
          sNo: row.sNo,
          hsn: row.hsn || '',
          partsName: row.partsName || '',
          type: row.type || '',
          dep: row.dep || '',
          estimated: parseFloat(row.estimated) || 0,
          qeQa: row.qeQa || '01-01',
          remarks: row.remarks || 'Not Allowed',
          allowed: parseFloat(row.allowed) || 0,
          majorAssemble: row.majorAssemble || false,
          gstRate: row.gstRate || '28%',

          gst: parseFloat(row.gst) || 0,
          billSr: row.billSr || '',
          exDep: parseFloat(row.exDep) || 0,
          exAllowed: parseFloat(row.exAllowed) || 0,
          exTax: parseFloat(row.exTax) || 0,
          assessed: parseFloat(row.assessed) || 0,
          imt: row.imt || 'No',
          tax: parseFloat(row.tax) || 0,
          taxPaid: parseFloat(row.taxPaid) || 0,
          withTax: parseFloat(row.taxPaid) || 0,
          depAmount: parseFloat(row.exDep) || 0,
          metalParts: parseFloat(row.metalParts) || 0,
          metalGst: parseFloat(row.metalGst) || 0,
          metalDep: parseFloat(row.metalDep) || 0,
          plasticParts: parseFloat(row.plasticParts) || 0,
          plasticGst: parseFloat(row.plasticGst) || 0,
          plasticDep: parseFloat(row.plasticDep) || 0,
          glassParts: parseFloat(row.glassParts) || 0,
          glassGst: parseFloat(row.glassGst) || 0,
          secondHand: parseFloat(row.secondHand) || 0,
          secondHandGst: parseFloat(row.secondHandGst) || 0,
          secondHandDep: parseFloat(row.secondHandDep) || 0,
          otherParts: parseFloat(row.otherParts) || 0,
          otherGst: parseFloat(row.otherGst) || 0,
          otherDep: parseFloat(row.otherDep) || 0,
          totalParts: parseFloat(row.totalParts) || 0,
          gst18Percent: parseFloat(row.gst18Percent) || 0,
          tax18Percent: parseFloat(row.tax18Percent) || 0,
          dep18Percent: parseFloat(row.dep18Percent) || 0,
          gst28Percent: parseFloat(row.gst28Percent) || 0,
          tax28Percent: parseFloat(row.tax28Percent) || 0,
          dep28Percent: parseFloat(row.dep28Percent) || 0,
          gst0Percent: parseFloat(row.gst0Percent) || 0,
          tax0Percent: parseFloat(row.tax0Percent) || 0,
          dep0Percent: parseFloat(row.dep0Percent) || 0,
          gst5Percent: parseFloat(row.gst5Percent) || 0,
          tax5Percent: parseFloat(row.tax5Percent) || 0,
          dep5Percent: parseFloat(row.dep5Percent) || 0,
          companyGenId: this.companyGenId,
          insurenceGenId: this.insurenceGenId,
          isSubRow: row.isSubRow || false,
          parentSNo: row.parentSNo || null,
          subRowIndex: row.subRowIndex || null
        }));

      const totalsData = this.generateTotalsJson();

      const payload = {
        invoice: {
          invoiceNumber: this.invoiceForm.get('invoiceNumber')?.value || '',
          amount: parseFloat(this.invoiceForm.get('amount')?.value) || 0,
          issuedOn: this.invoiceForm.get('issuedOn')?.value || '',
          receivedOn: this.invoiceForm.get('receivedOn')?.value || ''
        },
        parts: filteredPartsData,
        totals: totalsData
      };

      // 2. Send to Backend
      this.service.postService(this.apiConstant.Asesment_Pro_Parts_Save, payload).subscribe(
        (res: any) => {
          if (res.httpStatus == 'OK') {
            this.showParts();
            if (res.data && Array.isArray(res.data)) {

              // Map over the current frontend data
              this.partsData = this.partsData.map(localRow => {
                // Find the corresponding row returned from the backend
                const savedRow = res.data.find((apiRow: any) => {
                  // Match by ID if it existed previously
                  if (localRow.id && apiRow.id == localRow.id) return true;

                  // Fallback: Match by sNo and Name for new rows
                  // Using loose equality (==) for sNo in case string/number mismatch
                  return apiRow.sNo == localRow.sNo && apiRow.partsName === localRow.partsName;
                });

                // If found, update the local ID. If not found, keep localRow as is.
                if (savedRow && savedRow.id) {
                  localRow.id = savedRow.id;
                }
                return localRow;
              });

              // Force the grid to see the new IDs
              this.currentData = this.partsData;
              this.gridApi.setRowData(this.currentData);

            }

            this.openConfirmationPopup('success', 'Parts saved successfully.');
            this.partsLabourSaved.emit(true);//abhi
            this.callSaveParts();

            // Optional: Reload from DB to be 100% sure, but the code above handles the immediate sync
            // this.showParts(); 
          } else {
            this.openConfirmationPopup('error', 'Failed to save parts. Please try again.');
          }
        },
        (error: any) => {
          console.error('Error during API call:', error);
          this.openConfirmationPopup('error', 'Something went wrong with the API call.');
        }
      );
    } else {
      this.openConfirmationPopup('warning', 'No parts data available to save.');
    }
  }
  //Change -- Aman -- End
  //Change -- Aman -- End -- 11-09-2025


  saveLabour(): void {
    if (this.labourData && this.labourData.length > 0) {
      const filteredLabourData = this.labourData.filter(row => row.partsName && row.partsName.trim() !== '');

      console.log('save Labour -- labour data ', this.labourData);

      filteredLabourData.forEach((row, index) => {
        // Do not overwrite sNo
        row.companyGenId = this.companyGenId;
        row.insurenceGenId = this.insurenceGenId;
      });
      console.log(
  '🔥 SAVE - paintBifurcationEnabled =',
  this.isPaintBifurcationEnabled
);

      const payload = {
        labour: filteredLabourData.map(row => ({
          id: row.id || null, // Already included
          sNo: row.sNo,
          hsn: row.hsn || '',
          partsName: row.partsName || '',
          remarks: row.remarks || 'Not Allowed',
          estimated: parseFloat(row.estimated) || 0,
          replace: parseFloat(row.replace) || 0,
          repair: parseFloat(row.repair) || 0,
          paintEstimate: parseFloat(row.paintEstimate) || 0,
          less: parseFloat(row.less) || 0,
          allowed: parseFloat(row.allowed) || 0,
          comment: row.comment || '',
          labGst: parseFloat(row.labGst) || 0,
          estimateGst: parseFloat(row.estimateGst) || 0,
          replaceGst: parseFloat(row.replaceGst) || 0,
          repairGst: parseFloat(row.repairGst) || 0,
          allowedLabourT: parseFloat(row.allowedLabourT) || 0,
          labourGstT: parseFloat(row.labourGstT) || 0,
          paintEstimateGst: parseFloat(row.paintEstimateGst) || 0,
          allowedPaintGst: parseFloat(row.allowedPaintGst) || 0,
          paint75Labour: parseFloat(row.paint75Labour) || 0,
          gstPaint75Labour: parseFloat(row.gstPaint75Labour) || 0,
          paint25Part: parseFloat(row.paint25Part) || 0,
          gstPaint25Part: parseFloat(row.gstPaint25Part) || 0,
          companyGenId: row.companyGenId,
          insurenceGenId: row.insurenceGenId,
          isSubRow: row.isSubRow || false,
          parentSNo: row.parentSNo || null,
          subRowIndex: row.subRowIndex || null
        })),
        totals: this.generateTotalsJson()
      };

      console.log('Sending labour payload:', JSON.stringify(payload, null, 2));

      this.service.postService(this.apiConstant.Assesment_Pro_Labour_Save, payload).subscribe(
        (res: any) => {
          if (res.httpStatus === 'OK') {
            console.log(
  '🔥 AFTER SAVE BEFORE SHOW LABOUR:',
  this.isPaintBifurcationEnabled
);
            this.showLabour();
            if (res.data && Array.isArray(res.data)) {
              this.labourData = this.labourData.map(row => {
                const matchingRow = res.data.find((apiRow: any) =>
                // FIX: Use loose equality for sNo comparison and check ID fallback
                ((apiRow.sNo == row.sNo && apiRow.partsName === row.partsName) ||
                  (apiRow.id && apiRow.id === row.id))
                );
                return matchingRow ? { ...row, id: matchingRow.id || row.id } : row;
              });
              this.showLabour();
            }
            this.openConfirmationPopup('success', 'Labour saved successfully.');
            this.partsLabourSaved.emit(true);//abhi
            this.callSaveLabour();
          } else {
            this.openConfirmationPopup('error', 'Failed to save labour. Please try again.');
          }
        },
        (error: any) => {
          console.error('Error during API call:', error);
          this.openConfirmationPopup('error', 'Something went wrong with the API call.');
        }
      );
    } else {
      this.openConfirmationPopup('warning', 'No labour data available to save.');
    }
  }
  addRow() {
    console.warn('enter btn ')
    const newRow = this.createEmptyRow();

    newRow.companyGenId = this.companyGenId;
    newRow.insurenceGenId = this.insurenceGenId;

    if (this.currentTable === 'labour' && !this.isSyncPartToLabour) {
      this.labourData.push(newRow);
      this.updateLabourRowNumbers();
      this.recalculateLabour(newRow);

      this.currentData = this.labourData;
      this.gridApi.setRowData(this.currentData);
      this.updatePinnedBottomRow();
    } else {
      this.partsData.push(newRow);
      console.log(newRow, 'newRow')

      this.updateMainRowNumbers();
      this.syncLabourRow(-1);

      this.currentData = this.currentTable === 'parts' ? this.partsData : this.labourData;
      this.gridApi.setRowData(this.currentData);
      this.updatePinnedBottomRow();
    }
  }





  get totalAmount() {
    return this.currentTable === 'parts'
      ? Number(this.currentData.reduce((sum, row) => sum + (parseFloat(row.assessed) || 0), 0).toFixed(2))
      : Number(this.currentData.reduce((sum, row) => sum + (parseFloat(row.allowed) || 0), 0).toFixed(2));
  }

  get totalGST() {
    return this.currentTable === 'parts'
      ? Number(this.currentData.reduce((sum, row) => sum + (parseFloat(row.exTax) || 0), 0).toFixed(2))
      : Number(this.currentData.reduce((sum, row) => sum + (parseFloat(row.labGst) || 0), 0).toFixed(2));
  }

  get totalEstimated() {
    return Number(this.currentData.reduce((sum, row) => sum + (parseFloat(row.estimated) || 0), 0).toFixed(2));
  }

  get totalAllowed() {
    return Number(this.currentData.reduce((sum, row) => sum + (parseFloat(row.allowed) || 0), 0).toFixed(2));
  }

  get averageAmount() {
    const total = this.totalAmount;
    return this.currentData.length > 0 ? Number((total / this.currentData.length).toFixed(2)) : 0;
  }


  openImportDialog() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv, .xlsx, .xls';

    input.onchange = (event: any) => {
      const file = event.target.files[0];
      if (!file) return;

      const fileName = file.name.toLowerCase();

      // 1. Handle CSV Files
      if (fileName.endsWith('.csv')) {
        Papa.parse(file, {
          header: true,
          skipEmptyLines: true,
          complete: (result: { data: any[] }) => {
            this.validateAndProcessParentData(result.data);
          }
        });
      }
      // 2. Handle Excel Files (.xlsx, .xls)
      else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
        // this.fetchMetalDep();
        const reader = new FileReader();
        reader.onload = (e: any) => {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          // Converts excel sheet to JSON array
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
          this.validateAndProcessParentData(jsonData);
        };
        reader.readAsArrayBuffer(file);
      }
    };
    input.click();
  }

  openLabourImportDialog() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv, .xlsx, .xls';

    input.onchange = (event: any) => {
      const file = event.target.files[0];
      if (!file) return;

      const fileName = file.name.toLowerCase();

      // 1. Handle CSV Files
      if (fileName.endsWith('.csv')) {
        Papa.parse(file, {
          header: true,
          skipEmptyLines: true,
          complete: (result: { data: any[] }) => {
            this.validateAndProcessLabourData(result.data);
          }
        });
      }
      // 2. Handle Excel Files (.xlsx, .xls)
      else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
        const reader = new FileReader();
        reader.onload = (e: any) => {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          // Converts excel sheet to JSON array
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
          this.validateAndProcessLabourData(jsonData);
        };
        reader.readAsArrayBuffer(file);
      }
    };
    input.click();
  }

  validateAndProcessLabourData(rawData: any[]) {
    if (!rawData || rawData.length === 0) {
      this.openConfirmationPopup('warning', 'The uploaded file is empty.');
      return;
    }

    const records: any[] = [];
    let validCount = 0;
    let invalidCount = 0;
    let duplicateCount = 0;

    const seenMainNames = new Set<string>();
    const existingMainRows = this.labourData.filter(row => !row.isSubRow);
    const existingMainNames = new Set<string>(existingMainRows.map(row => (row.partsName || '').toLowerCase().trim()));

    const seenSubNames = new Map<string, Set<string>>();
    const existingSubRows = this.labourData.filter(row => row.isSubRow);
    const existingSubNames = new Map<string, Set<string>>();
    existingSubRows.forEach(row => {
      const parentRow = this.labourData.find(r => !r.isSubRow && r.sNo === row.parentSNo);
      if (parentRow && parentRow.partsName) {
        const parentNameKey = parentRow.partsName.toLowerCase().trim();
        let subNamesSet = existingSubNames.get(parentNameKey);
        if (!subNamesSet) {
          subNamesSet = new Set<string>();
          existingSubNames.set(parentNameKey, subNamesSet);
        }
        subNamesSet.add((row.partsName || '').toLowerCase().trim());
      }
    });

    rawData.forEach((row: any, idx: number) => {
      const rowNum = idx + 1;

      // Map keys case-insensitively/flexibly
      const rawPartsName = row['Part Name'] || row['partName'] || row['partsName'] || row['name'] || '';
      const partsName = typeof rawPartsName === 'string' ? rawPartsName.trim() : String(rawPartsName).trim();

      const rawParentPart = row['Parent Part'] || row['parentPart'] || row['parent'] || '';
      const parentPart = typeof rawParentPart === 'string' ? rawParentPart.trim() : String(rawParentPart).trim();

      const rawHsn = row['HSN Code'] || row['hsnCode'] || row['hsn'] || '';
      const hsn = typeof rawHsn === 'string' ? rawHsn.trim() : String(rawHsn).trim();

      const rawRemark = row['Remark'] || row['remark'] || row['remarks'] || '';
      const remarks = typeof rawRemark === 'string' ? rawRemark.trim() : String(rawRemark).trim();

      const rawLabourEstimate = row['Labour Estimate'] || row['labourEstimate'] || row['estimated'] || 0;
      const labourEstimate = parseFloat(rawLabourEstimate) || 0;

      const rawRepair = row['Repair'] || row['repair'] || 0;
      const repairVal = parseFloat(rawRepair) || 0;

      const rawReplace = row['Replace'] || row['replace'] || 0;
      const replaceVal = parseFloat(rawReplace) || 0;

      const rawPaintEstimate = row['Paint Estimate'] || row['paintEstimate'] || 0;
      const paintEstimate = parseFloat(rawPaintEstimate) || 0;

      let status = 'valid';
      let message = 'Ready to import';

      if (!partsName) {
        status = 'invalid';
        message = 'Part Name is required';
      } else if (isNaN(parseFloat(rawLabourEstimate)) && rawLabourEstimate !== '') {
        status = 'invalid';
        message = 'Labour Estimate must be a numeric value';
      } else if (parseFloat(rawLabourEstimate) < 0) {
        status = 'invalid';
        message = 'Labour Estimate must be a positive number';
      } else if (isNaN(parseFloat(rawRepair)) && rawRepair !== '') {
        status = 'invalid';
        message = 'Repair must be a numeric value';
      } else if (parseFloat(rawRepair) < 0) {
        status = 'invalid';
        message = 'Repair must be a positive number';
      } else if (isNaN(parseFloat(rawReplace)) && rawReplace !== '') {
        status = 'invalid';
        message = 'Replace must be a numeric value';
      } else if (parseFloat(rawReplace) < 0) {
        status = 'invalid';
        message = 'Replace must be a positive number';
      } else if (repairVal > 0 && replaceVal > 0) {
        status = 'invalid';
        message = 'Only one of Repair or Replace estimate can have a value';
      } else if (isNaN(parseFloat(rawPaintEstimate)) && rawPaintEstimate !== '') {
        status = 'invalid';
        message = 'Paint Estimate must be a numeric value';
      } else if (parseFloat(rawPaintEstimate) < 0) {
        status = 'invalid';
        message = 'Paint Estimate must be a positive number';
      }

      if (status === 'valid' && parentPart) {
        const parentLower = parentPart.toLowerCase();
        const hasImportedParent = rawData.some((r: any) => {
          const rName = (r['Part Name'] || r['partName'] || r['partsName'] || r['name'] || '').toString().trim().toLowerCase();
          const rParent = (r['Parent Part'] || r['parentPart'] || r['parent'] || '').toString().trim();
          return rName === parentLower && !rParent;
        });
        const hasExistingParent = existingMainNames.has(parentLower);

        if (!hasImportedParent && !hasExistingParent) {
          status = 'invalid';
          message = `Parent Part "${parentPart}" not found in template or existing data`;
        }
      }

      if (status === 'valid') {
        const nameLower = partsName.toLowerCase();
        if (parentPart) {
          const parentLower = parentPart.toLowerCase();
          let seenSubs = seenSubNames.get(parentLower);
          if (!seenSubs) {
            seenSubs = new Set<string>();
            seenSubNames.set(parentLower, seenSubs);
          }
          const existingSubs = existingSubNames.get(parentLower);

          if (seenSubs.has(nameLower)) {
            status = 'duplicate';
            message = `Duplicate subpart name under parent "${parentPart}" in import file`;
          } else if (existingSubs && existingSubs.has(nameLower)) {
            status = 'duplicate';
            message = `Subpart name already exists under parent "${parentPart}"`;
          } else {
            seenSubs.add(nameLower);
          }
        } else {
          if (seenMainNames.has(nameLower)) {
            status = 'duplicate';
            message = 'Duplicate part name in import file';
          } else if (existingMainNames.has(nameLower)) {
            status = 'duplicate';
            message = 'Part name already exists';
          } else {
            seenMainNames.add(nameLower);
          }
        }
      }

      if (status === 'valid') {
        validCount++;
      } else if (status === 'invalid') {
        invalidCount++;
      } else if (status === 'duplicate') {
        duplicateCount++;
        validCount++;
      }

      records.push({
        rowNum,
        partsName,
        parentPart,
        hsn,
        remarks,
        estimated: labourEstimate,
        repair: repairVal,
        replace: replaceVal,
        paintEstimate,
        status,
        message
      });
    });

    this.importParentRow = null;
    this.activeValidationFilter = 'all';
    this.validationSummary = {
      total: rawData.length,
      valid: validCount,
      invalid: invalidCount,
      duplicate: duplicateCount,
      records
    };

    this.dialogRefImport = this.dialog.open(this.importValidationDialog, {
      width: '750px',
      panelClass: 'custom-dialog-container',
      disableClose: true
    });
  }


  /**
   Kishore Start
   */
  private processImportedData(importedRows: any[]) {
    if (!importedRows || importedRows.length === 0) return;


    const existingValidData = this.currentData.filter(row =>
      row && row.partsName && row.partsName.trim() !== ''
    );

    const newImportedRows: any[] = [];
    const startCount = existingValidData.length;

    importedRows.forEach((row, index) => {
      const baseRow = this.createEmptyRow();

      const numericFields = [
        'estimated', 'allowed', 'gst', 'exDep', 'exAllowed', 'exTax', 'assessed',
        'taxPaid', 'tax', 'metalParts', 'metalGst', 'metalDep',
        'plasticParts', 'plasticGst', 'plasticDep', 'glassParts', 'glassGst',
        'secondHand', 'secondHandGst', 'secondHandDep', 'otherParts', 'otherGst', 'otherDep',
        'totalParts', 'gst18Percent', 'tax18Percent', 'dep18Percent',
        'gst28Percent', 'tax28Percent', 'dep28Percent', 'gst0Percent', 'tax0Percent', 'dep0Percent',
        'gst5Percent', 'tax5Percent', 'dep5Percent', 'replace', 'repair', 'paintEstimate', 'less',
        'labGst', 'estimateGst', 'replaceGst', 'repairGst', 'paintEstimateGst', 'allowedPaintGst'
      ];


      // Convert imported string values to actual numbers
      numericFields.forEach(field => {
        if (row[field] !== undefined && row[field] !== null) {
          row[field] = parseFloat(row[field]) || 0;
        }
      });

      // if (Array.isArray(this.MetalDepreciation) && this.MetalDepreciation.length > 0) {
      //       const match = this.MetalDepreciation.find((item: any) => 
      //         String(item.type).toUpperCase().trim() === String(row.type).toUpperCase().trim()
      //       );
      //       console.log('Matched MetalDepreciation for type:', row.type, 'with dep:', match.dep);
      //       if(match?.dep !== undefined){
      //         // console.log('Matched MetalDepreciation for type:', row.type, 'with dep:', match.dep);
      //         row['dep'] = match.dep;
      //       }
      //     }

      console.log(" dep : ", this.depMap, " for type: ", row.type);

      row['dep'] = this.depMap?.get(String(row.type).toUpperCase().trim()) ?? '0%';


      const importedGst = row['gstRate'];

      row['gstRate'] =
        importedGst === null ||
          importedGst === undefined ||
          importedGst === ''
          ? '18%'
          : importedGst.toString().includes('%')
            ? importedGst.toString()
            : importedGst.toString() + '%';

      const finalRow = {
        ...baseRow,
        ...row,
        sNo: startCount + index + 1,
        companyGenId: this.companyGenId,
        insurenceGenId: this.insurenceGenId,
        isSubRow: false // Ensure imported rows are treated as main rows
      };

      if (this.currentTable === 'parts') {
        this.recalculateParts(finalRow);
      } else {
        this.recalculateLabour(finalRow);
      }

      newImportedRows.push(finalRow);
    });

    // 3. APPEND: Combine existing data with new imported data
    this.currentData = [...existingValidData, ...newImportedRows];

    // 4. UPDATE MAIN ARRAYS
    if (this.currentTable === 'parts') {
      this.partsData = [...this.currentData];
      // This updates the serial numbers (1, 2, 3...) for the whole list
      this.updateMainRowNumbers();

      // Sync the entire Labour table based on these new named parts
      this.syncLabourRow(-1);
    } else {
      this.labourData = [...this.currentData];
    }

    // 5. REFRESH GRID UI
    if (this.gridApi) {
      this.gridApi.setRowData(this.currentData);

      // Size columns to fit the new data
      setTimeout(() => {
        this.gridApi.sizeColumnsToFit();
        this.updatePinnedBottomRow();
      }, 100);

      this.openConfirmationPopup('success', `Successfully added ${newImportedRows.length} new rows to your existing data.`);
    }
  }

  exportToExcel() {
    if (!this.currentData || this.currentData.length === 0) {
      this.openConfirmationPopup('warning', 'No data available to export.');
      return;
    }

    const dataToExport = this.currentData.map(row => {
      const {
        id, companyGenId, insurenceGenId, isSubRow,
        parentSNo, subRowIndex, _customLabGst, _allowedManuallyEdited,
        ...exportedRow
      } = row;
      return exportedRow;
    });

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook: XLSX.WorkBook = XLSX.utils.book_new();

    const sheetName = this.currentTable === 'parts' ? 'Parts Assessment' : 'Labour Assessment';
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);


    const date = new Date().toISOString().split('T')[0];
    const fileName = `${this.currentTable}_Assessment_Export_${date}.xlsx`;


    XLSX.writeFile(workbook, fileName);

    this.openConfirmationPopup('success', 'Data exported to Excel successfully.');
  }

  async downloadTemplate() {
    const workbook = new ExcelJS.Workbook();
    const sheetName = this.currentTable === 'parts' ? 'Parts Assessment' : 'Labour Assessment';
    const worksheet = workbook.addWorksheet(sheetName, {
      views: [{ state: 'frozen', xSplit: 0, ySplit: 1 }] // Freezes the top row
    });

    const headers = [
      'hsn', 'partsName', 'type', 'estimated', 'qeQa',
      'remarks', 'allowed', 'gstRate', 'billSr', 'imt'
    ];

    // 1. Add Header Row
    const headerRow = worksheet.addRow(headers);

    // 2. Style the Header Row
    headerRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE6A06C' } // Your orange color
      };
      cell.font = {
        bold: true,
        color: { argb: 'FFFFFFFF' },
        size: 12
      };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
      // LOCK THE HEADER
      cell.protection = { locked: true };
    });

    // 3. Set Column Widths
    worksheet.columns = [
      { width: 15 }, { width: 25 }, { width: 10 }, { width: 15 }, { width: 12 },
      { width: 20 }, { width: 15 }, { width: 12 }, { width: 10 }, { width: 10 }
    ];

    // 4. IMPORTANT: Unlock the data rows (e.g., first 1000 rows)
    // Even if they are empty, they must be set to 'locked: false'
    for (let i = 2; i <= 1000; i++) {
      const row = worksheet.getRow(i);
      for (let j = 1; j <= headers.length; j++) {
        row.getCell(j).protection = { locked: false };
      }
    }

    // 5. PROTECT THE SHEET
    // This activates the 'locked: true' on headers and 'locked: false' on data cells
    await worksheet.protect('password-optional', {
      selectLockedCells: true,
      selectUnlockedCells: true,
      formatCells: true,
      insertRows: true,
      deleteRows: true
    });

    // 6. Generate and Download
    const fileName = this.currentTable === 'parts'
      ? 'Parts_Assessment_Template.xlsx'
      : 'Labour_Assessment_Template.xlsx';

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, fileName);
  }

  async downloadLabourTemplate() {
    const workbook = new ExcelJS.Workbook();
    const sheetName = 'Labour Assessment';
    const worksheet = workbook.addWorksheet(sheetName, {
      views: [{ state: 'frozen', xSplit: 0, ySplit: 1 }] // Freezes the top row
    });

    const headers = [
      'HSN Code', 'Part Name', 'Remark',
      'Labour Estimate', 'Repair', 'Replace', 'Paint Estimate'
    ];

    // 1. Add Header Row
    const headerRow = worksheet.addRow(headers);

    // 2. Style the Header Row
    headerRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE6A06C' } // Your orange color
      };
      cell.font = {
        bold: true,
        color: { argb: 'FFFFFFFF' },
        size: 12
      };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
      // LOCK THE HEADER
      cell.protection = { locked: true };
    });

    // 3. Set Column Widths
    worksheet.columns = [
      { width: 15 }, { width: 25 }, { width: 25 }, { width: 20 },
      { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }
    ];

    // 4. IMPORTANT: Unlock the data rows (e.g., first 1000 rows)
    // Even if they are empty, they must be set to 'locked: false'
    for (let i = 2; i <= 1000; i++) {
      const row = worksheet.getRow(i);
      for (let j = 1; j <= headers.length; j++) {
        row.getCell(j).protection = { locked: false };
      }
    }

    // 5. PROTECT THE SHEET
    // This activates the 'locked: true' on headers and 'locked: false' on data cells
    await worksheet.protect('password-optional', {
      selectLockedCells: true,
      selectUnlockedCells: true,
      formatCells: true,
      insertRows: true,
      deleteRows: true
    });

    // 6. Generate and Download
    const fileName = 'Labour_Assessment_Template.xlsx';

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, fileName);
  }

  /* onPartTypeChange(selectedType: string, rowNode: IRowNode<any>): void {
    const rowIndex = rowNode.rowIndex;
    if (rowIndex == null) {
      console.error('Row index is null, cannot update row.');
      return;
    }

    const url = `${this.apiConstant.Part_List_Calculation}${selectedType}&companyGenId=${this.companyGenId}&insurenceGenId=${this.insurenceGenId}`;

    this.service.getService(url, '').subscribe(
      (res: any) => {
        if (res.httpStatus === 'OK' && res.data && res.data.materialType) {
          this.materialType = res.data.materialType;
          const updatedRow = {
            ...rowNode.data,
            type: selectedType,
            dep: res.data.materialType,
            companyGenId: this.companyGenId,
            insurenceGenId: this.insurenceGenId
          };
          this.currentData[rowIndex] = updatedRow;
          rowNode.setData(updatedRow);
          this.recalculateRow(rowNode);
          this.gridApi.refreshCells({ rowNodes: [rowNode], columns: ['type', 'dep'], force: true });
          if (updatedRow.partsName && updatedRow.partsName.trim() !== '') {
            this.syncLabourRow(rowIndex);
          }
        } else {
          this.materialType = '';
          rowNode.setDataValue('dep', '');
        }
      },
      (error: any) => {
        console.error('Error fetching material type:', error);
        rowNode.setDataValue('dep', '');
        this.openConfirmationPopup('error', 'Failed to fetch material type.');
      }
    );
  } */
 //kishore change start
  onPartTypeChange(selectedType: string, rowNode: IRowNode<any>): void {
    if (!rowNode || !rowNode.data) {
    console.error('Invalid row node for type change.');
    return;}

    const normalizedType = String(selectedType || '').toUpperCase().trim();
    // Keep stable identity before async API call
    const rowId = rowNode.data.id;
    const rowSNo = rowNode.data.sNo;

    // Find the actual row in partsData
    const partsIndex = this.partsData.findIndex(row => {

    // Prefer DB id when available
    if (rowId != null && row.id != null) {
      return row.id === rowId;
    }

      // Fallback to sNo
      return row.sNo === rowSNo;
    });

    if (partsIndex === -1) {
      console.error('Unable to find row in partsData for type change:',selectedType,rowSNo);
      return;
    }

    const applyTypeAndDep = (depValue: any) => {

    const currentRow = this.partsData[partsIndex];

    const updatedRow = {
      ...currentRow,

      type: normalizedType,
      dep: depValue,

      companyGenId: this.companyGenId,
      insurenceGenId: this.insurenceGenId
    };

    // IMPORTANT:
    // Update the real source of truth FIRST
    this.partsData[partsIndex] = updatedRow;

    // currentData should point to the same updated data
    this.currentData = this.partsData;

    // Recalculate using the NEW depreciation
    this.recalculateParts(updatedRow);

    // Update grid
    rowNode.setData(updatedRow);

    this.gridApi?.refreshCells({
      rowNodes: [rowNode],
      columns: [
        'type',
        'dep',
        'exDep',
        'exAllowed',
        'exTax',
        'assessed'
      ],
      force: true
    });

    // Sync labour after the part row is completely updated
    if (updatedRow.partsName && updatedRow.partsName.trim() !== '') {
      this.syncLabourRow(-1);
    }

    this.updatePinnedBottomRow();

    console.log('TYPE/DEP UPDATED:', {
      sNo: updatedRow.sNo,
      type: updatedRow.type,
      dep: updatedRow.dep,
      exDep: updatedRow.exDep,
      exAllowed: updatedRow.exAllowed,
      exTax: updatedRow.exTax,
      assessed: updatedRow.assessed
    });
  };


  // --------------------------------------------------
  // 1. Use already loaded depreciation map if available
  // --------------------------------------------------

  const mappedDep = this.depMap?.get(normalizedType);

  if (mappedDep !== undefined && mappedDep !== null) {

    console.log(
      'Using cached depreciation:',
      normalizedType,
      mappedDep
    );

    applyTypeAndDep(mappedDep);

    return;
  }


  // --------------------------------------------------
  // 2. Fallback to API
  // --------------------------------------------------

  const url =
    `${this.apiConstant.Part_List_Calculation}` +
    `${normalizedType}` +
    `&companyGenId=${this.companyGenId}` +
    `&insurenceGenId=${this.insurenceGenId}`;

  this.service.getService(url, '').subscribe(
    (res: any) => {

      if (
        res.httpStatus === 'OK' &&
        res.data &&
        res.data.materialType != null
      ) {

        this.materialType = res.data.materialType;

        applyTypeAndDep(res.data.materialType);

      } else {

        console.error(
          'No depreciation returned for type:',
          normalizedType
        );

        this.openConfirmationPopup(
          'warning',
          `No depreciation found for type ${normalizedType}.`
        );
      }
    },

    (error: any) => {

      console.error(
        'Error fetching material type:',
        error
      );

      this.openConfirmationPopup(
        'error',
        'Failed to fetch material type.'
      );
    }
  );}
  //kishore end
  onToggleGST(): void {
    console.log('GST toggle (Parts):', this.gstOnEstimate ? 'ON (Tax Paid)' : 'OFF (Calculate GST)');

    if (this.currentTable === 'parts') {
      this.gridApi.forEachNode((rowNode: IRowNode<any>) => {
        if (rowNode && rowNode.data) {
          this.recalculateRow(rowNode);
        }
      });
      this.gridApi.refreshCells({ columns: ['tax'], force: true });
      this.updatePinnedBottomRow();
    }
  }

  onToggleIMT23(): void {
    console.log('IMT23 toggle (Parts):', this.isIMT23 ? 'ON' : 'OFF');

    if (this.currentTable === 'parts') {
      this.gridApi.setColumnVisible('imt', this.isIMT23);

      this.gridApi.forEachNode((rowNode: IRowNode<any>) => {

        if (!rowNode.data || rowNode.data.isSubRow) {
          return;
        }

        // rowNode.setDataValue('imt', this.isIMT23 ? 'No' : 'Yes');
        rowNode.setDataValue('imt', 'No');
        this.recalculateRow(rowNode);
      });
      this.gridApi.refreshCells({
        columns: ['imt'],
        force: true
      });
      this.updatePinnedBottomRow();
    }
  }




  // The toggle methods are already implemented correctly:
  onAccidentalToggle(): void {
    // this.accidentalLabour = !this.accidentalLabour;
    console.log('Accidental Labour toggle:', this.accidentalLabour ? 'ON' : 'OFF');
    if (this.currentTable === 'labour') {
      this.gridApi.forEachNode((rowNode: IRowNode<any>) => {
        if (rowNode && rowNode.data) {
          this.recalculateRow(rowNode);
        }
      });
      this.gridApi.refreshCells({ columns: ['estimateGst'], force: true });
      this.updatePinnedBottomRow();
    }
  }

  onPaintLabourToggle(): void {
    // this.paintLabour = !this.paintLabour;
    console.log('Paint Labour toggle:', this.paintLabour ? 'ON' : 'OFF');
    if (this.currentTable === 'labour') {
      this.gridApi.forEachNode((rowNode: IRowNode<any>) => {
        if (rowNode && rowNode.data) {
          this.recalculateRow(rowNode);
        }
      });
      this.gridApi.refreshCells({ columns: ['paintEstimateGst'], force: true });
      this.updatePinnedBottomRow();
    }
  }
  // Handle arrow key navigation via keydown event
  onGridKeyDown(event: KeyboardEvent): void {
    if (!this.gridApi || !this.gridColumnApi) {
      return;
    }

    // Only handle arrow keys
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
      return;
    }

    event.preventDefault(); // Prevent default browser scrolling

    // Get the currently focused cell
    const focusedCell = this.gridApi.getFocusedCell();
    if (!focusedCell) {
      // If no cell is focused, focus the first editable cell
      this.focusFirstEditableCell();
      return;
    }

    const colIds = this.gridColumnApi.getAllDisplayedColumns().map((col: Column) => col.getColId());
    let currentRowIndex = focusedCell.rowIndex;
    let currentColId = focusedCell.column.getColId();
    let currentColIndex = colIds.indexOf(currentColId);

    let nextRowIndex = currentRowIndex;
    let nextColIndex = currentColIndex;
    let nextColId = currentColId;

    switch (event.key) {
      case 'ArrowUp':
      case 'ArrowDown':
        nextRowIndex += event.key === 'ArrowUp' ? -1 : 1;
        if (nextRowIndex < 0 || nextRowIndex >= this.gridApi.getDisplayedRowCount()) {
          return; // Stay within grid bounds
        }
        // Find the next editable cell in the same column
        while (nextRowIndex >= 0 && nextRowIndex < this.gridApi.getDisplayedRowCount()) {
          const rowNode = this.gridApi.getDisplayedRowAtIndex(nextRowIndex);
          if (rowNode && this.isCellEditable(rowNode, currentColId)) {
            this.gridApi.clearRangeSelection(); // Clear any range selection
            this.gridApi.setFocusedCell(nextRowIndex, currentColId); // Set focus
            return;
          }
          nextRowIndex += event.key === 'ArrowUp' ? -1 : 1;
        }
        break;

      case 'ArrowLeft':
      case 'ArrowRight':
        do {
          nextColIndex += event.key === 'ArrowLeft' ? -1 : 1;
          if (nextColIndex < 0 || nextColIndex >= colIds.length) {
            // Wrap to the next/previous row
            nextRowIndex += event.key === 'ArrowLeft' ? -1 : 1;
            nextColIndex = event.key === 'ArrowLeft' ? colIds.length - 1 : 0;
            if (nextRowIndex < 0 || nextRowIndex >= this.gridApi.getDisplayedRowCount()) {
              return; // Stay within grid bounds
            }
          }
          nextColId = colIds[nextColIndex];
        } while (!this.isCellEditable(this.gridApi.getDisplayedRowAtIndex(nextRowIndex), nextColId));
        this.gridApi.clearRangeSelection(); // Clear any range selection
        this.gridApi.setFocusedCell(nextRowIndex, nextColId); // Set focus
        break;
    }
  }

  // // Handle cell key down events (Enter key for editing)
  // onCellKeyDown(params: CellKeyDownEvent | FullWidthCellKeyDownEvent): void {
  //   if ('event' in params && params.event instanceof KeyboardEvent && params.event.key === 'Enter') {
  //     // Only handle CellKeyDownEvent, as FullWidthCellKeyDownEvent doesn't support editing
  //     if ('column' in params && 'node' in params) {
  //       const rowNode = params.node;
  //       const colId = params.column.getColId();
  //       if (this.isCellEditable(rowNode, colId)) {
  //         this.gridApi.startEditingCell({
  //           rowIndex: rowNode.rowIndex!,
  //           colKey: colId
  //         });
  //       }
  //     }
  //   }
  // }


  // onCellKeyDown(event: CellKeyDownEvent | FullWidthCellKeyDownEvent) {

  //   // ENTER
  //   if (event.event instanceof KeyboardEvent) {

  //     const keyboardEvent = event.event;

  //     // Enter -> next row same column
  //     if (keyboardEvent.key === 'Enter') {

  //       keyboardEvent.preventDefault();

  //       const nextRow = event.node.rowIndex! + 1;

  //       this.gridApi.stopEditing();

  //       setTimeout(() => {

  //         this.gridApi.startEditingCell({
  //           rowIndex: nextRow,
  //           colKey: (event as CellKeyDownEvent).column.getColId()
  //         });

  //       });

  //     }

  //     // Ctrl + C
  //     if (keyboardEvent.ctrlKey && keyboardEvent.key.toLowerCase() === 'c') {

  //       this.gridApi.copySelectedRangeToClipboard();
  //     }

  //     // Ctrl + V
  //     if (keyboardEvent.ctrlKey && keyboardEvent.key.toLowerCase() === 'v') {

  //       // AG Grid handles automatically
  //     }
  //   }
  // }

  // Helper method to check if a cell is editable
  private isCellEditable(rowNode: IRowNode<any>, colId: string): boolean {
    if (!rowNode || !rowNode.data || rowNode.rowPinned) {
      return false; // Skip pinned rows (e.g., totals row)
    }
    const colDef = this.gridColumnApi.getColumn(colId)?.getColDef();
    if (!colDef) {
      return false;
    }
    if (typeof colDef.editable === 'function') {
      return colDef.editable({
        node: rowNode,
        data: rowNode.data,
        column: this.gridColumnApi.getColumn(colId),
        colDef,
        api: this.gridApi,
        columnApi: this.gridColumnApi,
        context: this.gridApi.context
      });
    }
    return colDef.editable !== false;
  }

  // Focus the first editable cell when the grid is initialized
  private focusFirstEditableCell() {
    if (!this.gridApi || !this.gridColumnApi) {
      return;
    }
    const colIds = this.gridColumnApi.getAllDisplayedColumns().map((col: Column) => col.getColId());
    for (let rowIndex = 0; rowIndex < this.gridApi.getDisplayedRowCount(); rowIndex++) {
      const rowNode = this.gridApi.getDisplayedRowAtIndex(rowIndex);
      for (const colId of colIds) {
        if (this.isCellEditable(rowNode, colId)) {
          this.gridApi.clearRangeSelection(); // Clear any range selection
          this.gridApi.setFocusedCell(rowIndex, colId); // Set initial focus
          return;
        }
      }
    }
  }


  togglePartsPanel(): void {
    this.showPartsPanel = !this.showPartsPanel;
    console.log('Parts panel toggled:', this.showPartsPanel);
  }

  toggleLabourPanel(): void {
    this.showLabourPanel = !this.showLabourPanel;
    console.log('Labour panel toggled:', this.showLabourPanel);
  }

  // RENAMED from 'toggleStatusPanel' to 'toggleTablePanel' to avoid conflict
  toggleTablePanel(type: string): void {
    // 1. Switch the view if needed
    if (type === 'parts') {
      if (this.currentTable !== 'parts') {
        this.showParts();
        this.showPartsPanel = true;
      } else {
        this.showPartsPanel = !this.showPartsPanel;
      }
      this.showLabourPanel = false;
    }
    else if (type === 'labour') {
      if (this.currentTable !== 'labour') {
        this.showLabour();
        this.showLabourPanel = true;
      } else {
        this.showLabourPanel = !this.showLabourPanel;
      }
      this.showPartsPanel = false;
    }

    // 2. FORCE UPDATE the liveTotals variable immediately
    // This ensures the Child component gets the data right now.
    this.liveTotals = this.generateTotalsJson();

    // Debug: Check console to see if data exists
    console.log('Status Panel Data Sent:', this.liveTotals);
  }

  scrollToPanel() {
    // Wait 100ms for Angular *ngIf to render the panel
    setTimeout(() => {
      const element = document.getElementById('statusPanelAnchor');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        // Fallback if ID not found, just scroll to bottom
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
      }
    }, 100);
  }

  openOcrComponent() {
    this.router.navigate(['/ocr-upload']);
  }

  fetchMetalDep() {
    const url = `${this.apiConstant.Fetch_Metal_Dep}${this.companyGenId}&insurenceGenId=${this.insurenceGenId}`;

    this.service.getService(url, '').subscribe({
      next: (res: any) => {
        this.MetalDepreciation = (res?.data || []);

        this.depMap = new Map(
          this.MetalDepreciation.map((item: any) => [item.type, item.dep])
        );
      },
      error: (err) => {
        console.error('Error fetching metal depreciation:', err);
      }
    });
  }

  callSaveParts() {
    if (this.statusPanelParts) {
      this.statusPanelParts.savePartPanel();
    } else {
      console.log('Parts status panel not loaded');
    }
  }

  callSaveLabour() {
    if (this.statusPanelLabour) {
      this.statusPanelLabour.saveLabourPanel();
    } else {
      console.log('Labour status panel not loaded');
    }
  }

  deleteSelectedRows() {

    const selectedRows = this.gridApi.getSelectedRows();

    if (!selectedRows || selectedRows.length === 0) {
      this.openConfirmationPopup('warning', 'Please select rows to delete');
      return;
    }

    if (this.currentTable === 'labour' && !this.isSyncPartToLabour) {
      const idList: number[] = [];
      selectedRows.forEach((row: any) => {
        if (row.id) idList.push(row.id);
      });

      const performLabourDelete = () => {
        selectedRows.forEach((row: any) => {
          this.labourData = this.labourData.filter((r: any) => {
            if (r.sNo === row.sNo) return false;
            if (row.sNo && r.parentSNo === row.sNo) return false;
            return true;
          });
        });

        this.updateLabourRowNumbers();
        this.currentData = this.labourData;
        this.gridApi.setRowData(this.currentData);
        this.updatePinnedBottomRow();
        this.openConfirmationPopup('success', 'Selected labour rows deleted successfully');
      };

      if (idList.length > 0) {
        const deleteUrl = `${this.apiConstant.Assesment_Pro_Labour_Delete}?idList=${idList}&insurenceGenId=${this.insurenceGenId}`;
        this.service.deleteService(deleteUrl).subscribe({
          next: (response) => {
            console.log(`Labour deleted successfully:`, response);
            performLabourDelete();
          },
          error: (error) => {
            console.error(`Error deleting labour:`, error);
            this.openConfirmationPopup('error', 'Failed to delete row. Please try again.' + error.message);
          }
        });
      } else {
        performLabourDelete();
      }
      return;
    }

    // Collect database IDs to delete from both tables
    const idList: number[] = [];
    selectedRows.forEach((row: any) => {
      if (row.id) idList.push(row.id);
      const correspondingPart = this.partsData.find((p: any) => p.sNo === row.sNo);
      if (correspondingPart && correspondingPart.id && correspondingPart.id !== row.id) {
        idList.push(correspondingPart.id);
      }
    });

    const performDelete = () => {
      selectedRows.forEach((row: any) => {
        // Remove sub rows also if parent selected
        this.partsData = this.partsData.filter((r: any) => {
          // Delete selected row (match by sNo)
          if (r.sNo === row.sNo) {
            return false;
          }
          // Delete child sub rows
          if (row.sNo && r.parentSNo === row.sNo) {
            return false;
          }
          return true;
        });
      });

      this.updateMainRowNumbers();
      this.syncLabourRow(-1);

      this.currentData = this.currentTable === 'parts' ? this.partsData : this.labourData;
      this.gridApi.setRowData(this.currentData);
      this.updatePinnedBottomRow();
      this.openConfirmationPopup('success', 'Selected rows deleted successfully');
    };

    if (idList.length > 0) {
      let url = this.apiConstant.Assesment_Pro_Parts_Delete;
      if (this.currentTable === 'labour') {
        url = this.apiConstant.Assesment_Pro_Labour_Delete;
      }
      const deleteUrl = `${url}?idList=${idList}&insurenceGenId=${this.insurenceGenId}`;
      this.service.deleteService(deleteUrl).subscribe({
        next: (response) => {
          console.log(`Part/Labour deleted successfully:`, response);
          performDelete();
        },
        error: (error) => {
          console.error(`Error deleting part/labour:`, error);
          this.openConfirmationPopup('error', 'Failed to delete row. Please try again.' + error.message);
        }
      });
    } else {
      performDelete();
    }
  }


  // onCellKeyDown(
  //   event: CellKeyDownEvent | FullWidthCellKeyDownEvent
  // ) {

  //   const keyboardEvent = event.event as KeyboardEvent;

  //   const rowIndex = event.node.rowIndex!;

  //   const colKey =
  //     'column' in event
  //       ? event.column.getColId()
  //       : '';

  //   // paste
  //   if (
  //     (keyboardEvent.ctrlKey || keyboardEvent.metaKey) &&
  //     keyboardEvent.key.toLowerCase() === 'v'
  //   ) {

  //     navigator.clipboard.readText().then(text => {
  //       console.log('Pasted:', text);
  //     });
  //   }

  //   // auto select
  //   setTimeout(() => {

  //     const input = document.querySelector(
  //       '.ag-cell-focus input'
  //     ) as HTMLInputElement;

  //     if (input) {
  //       input.select();
  //     }

  //   });
  // }

  lastNavigationKey: string = '';

  onCellKeyDown(
    event: CellKeyDownEvent | FullWidthCellKeyDownEvent
  ) {

    const keyboardEvent = event.event as KeyboardEvent;

    const key = keyboardEvent.key;

    // store last key
    this.lastNavigationKey = key;

    // paste
    if (
      (keyboardEvent.ctrlKey || keyboardEvent.metaKey) &&
      key.toLowerCase() === 'v'
    ) {

      navigator.clipboard.readText().then(text => {
        console.log('Pasted:', text);
      });
    }

  }


  private isProgrammaticFocus = false;

  onCellFocused(event: any) {

    if (
      event.rowIndex == null ||
      !event.column ||
      this.isProgrammaticFocus
    ) {
      return;
    }

    const rowIndex = event.rowIndex;

    const colKey = event.column.getColId();

    this.isProgrammaticFocus = true;

    setTimeout(() => {

      this.gridApi.startEditingCell({
        rowIndex,
        colKey
      });

      setTimeout(() => {

        const input = document.querySelector(
          '.ag-cell-focus input'
        ) as HTMLInputElement;

        if (input) {

          input.focus();

          // select only for navigation
          if (
            this.lastNavigationKey === 'ArrowUp' ||
            this.lastNavigationKey === 'ArrowDown' ||
            this.lastNavigationKey === 'ArrowLeft' ||
            this.lastNavigationKey === 'ArrowRight' ||
            this.lastNavigationKey === 'Tab'
          ) {

            input.select();

          }

        }

        this.isProgrammaticFocus = false;

      });

    });

  }

  onTogglePartGST(): void {

    console.log('GST toggle (Parts):', this.gstEnabled ? 'ON (Calculate GST)' : 'OFF (GST 0%)');

    if (this.currentTable === 'parts' && this.gstEnabled === false) {

      this.gridApi.forEachNode((rowNode: IRowNode<any>) => {

        if (!rowNode.data) {
          return;
        }

        rowNode.setDataValue('gstRate', '0%');
        this.recalculateRow(rowNode);
      });
      this.gridApi.refreshCells({
        columns: ['gstRate'],
        force: true
      });
      this.updatePinnedBottomRow();
      this.gstType = '';
    } else {
      this.gridApi.forEachNode((rowNode: IRowNode<any>) => {

        if (!rowNode.data) {
          return;
        }
        rowNode.setDataValue('gstRate', '18%');
        this.recalculateRow(rowNode);
      });
      this.gridApi.refreshCells({
        columns: ['gstRate'],
        force: true
      });
      this.updatePinnedBottomRow();
      this.gstType = 'CGST & SGST';
    }
  }

  onToggleLabourGST(): void {

    console.log('GST toggle (Labour):', this.labourGSTEnabled ? 'ON (Calculate GST)' : 'OFF (GST 0%)');
    if (this.currentTable !== 'labour') {
      return;
    }

    const gstValue = this.labourGSTEnabled ? 18 : 0;

    this.gridApi.forEachNode((rowNode: IRowNode<any>) => {

      if (!rowNode.data) {
        return;
      }

      rowNode.setDataValue('labGst', gstValue);

      this.recalculateRow(rowNode);
    });

    this.gridApi.refreshCells({
      columns: ['labGst'],
      force: true
    });

    this.updatePinnedBottomRow();

    this.gstType = this.labourGSTEnabled
      ? 'CGST & SGST'
      : '';
  }
syncSelectedIlaParts(ilaParts: any[]): {
  partsUpdated: number;
  labourUpdated: number;
  skipped: number;
} {

  let partsUpdated = 0;
  let labourUpdated = 0;
  let skipped = 0;

  const normalizeName = (name: string): string =>
    this.parsePartName(name || '')
      .actualPartName
      .trim()
      .toLowerCase();

  ilaParts.forEach(ilaPart => {

    // 1. Match the Parts Assessment row by database ID.
    // Fall back to exact normalized part name.

    const ilaId = Number(ilaPart.assessmentPartId);

    const targetPart = this.partsData.find(row =>
      !row.isSubRow && (
        (
          ilaId > 0 &&
          Number(row.id) === ilaId
        ) ||
        (
          normalizeName(row.partsName) ===
          normalizeName(ilaPart.name)
        )
      )
    );

    if (!targetPart) {
      skipped++;
      console.warn('ILA part not found in Parts Assessment:', ilaPart);
      return;
    }

// Preserve existing Remarks
const existingRemarks = targetPart.remarks;

// Only update Allowed from ILA
targetPart.allowed = Number(
  ilaPart.workshopAllowed ?? ilaPart.allowed
) || 0;
// Recalculate dependent amounts
this.recalculateParts(targetPart);

// Restore original Remarks
targetPart.remarks = existingRemarks;


    partsUpdated++;

    // 3. Find corresponding Labour Assessment row.

    let labourRow = this.labourData.find(row =>
      !row.isSubRow &&
      normalizeName(row.partsName) ===
      normalizeName(targetPart.partsName)
    );

    // Create a new row only if it does not already exist.

    if (!labourRow) {

      labourRow = this.createEmptyRow();

      labourRow.sNo = targetPart.sNo;
      labourRow.hsn = targetPart.hsn || '';
      labourRow.partsName = targetPart.partsName;

      labourRow.companyGenId = this.companyGenId;
      labourRow.insurenceGenId = this.insurenceGenId;

      labourRow.isSubRow = false;

      this.labourData.push(labourRow);
    }

    // Update row identity/details but preserve existing labour amounts.

    labourRow.sNo = targetPart.sNo;
    labourRow.hsn = targetPart.hsn || '';
    labourRow.partsName = targetPart.partsName;

    this.recalculateLabour(labourRow);

    labourUpdated++;

  });

  // 4. Refresh Parts grid.

  this.partsData = [...this.partsData];

  if (this.currentTable === 'parts') {

    this.currentData = this.partsData;

    this.gridApi?.setRowData(this.currentData);
    this.gridApi?.refreshCells({ force: true });

    this.updatePinnedBottomRow();
  }

  // 5. Refresh Labour grid.

  this.labourData = [...this.labourData];

  if (this.currentTable === 'labour') {

    this.currentData = this.labourData;

    this.gridApi?.setRowData(this.currentData);
    this.gridApi?.refreshCells({ force: true });

    this.updatePinnedBottomRow();
  }

  // Mark Parts & Labour as unsaved.

  this.partsLabourSaved.emit(false);

  return {
    partsUpdated,
    labourUpdated,
    skipped
  };
}

}
///