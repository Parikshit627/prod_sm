import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { ColDef, GridReadyEvent } from 'ag-grid-community';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { AddVechileComponent } from '../add-vechile/add-vechile/add-vechile.component';
@Component({
  selector: 'app-two-wheeler',
  templateUrl: './two-wheeler.component.html',
  styleUrls: ['./two-wheeler.component.scss']
})
export class TwoWheelerComponent {
constructor(private router: Router, private service: CommonService, private dialog: MatDialog) {}

  twoWheeler: any;
  rowData: any[] = []; // Initialize as empty array

  ngOnInit(): void { 
    this.twoWheeler = localStorage.getItem('selectedVehicleType');
    this.TwowheelerDashboard();
  }  
  
  // ✅ Column Definitions with icons in headers
  columnDefs: ColDef[] = [
    { 
      headerName: '🚗 ID', 
      field: 'id', 
      sortable: true, 
  filter: 'agTextColumnFilter', // Force text filter with icon
    floatingFilter: true, // Always show filter bar      resizable: true, 
      checkboxSelection: true, 
      headerCheckboxSelection: true,
      valueGetter: (params) => params.node?.rowIndex! + 1 // Generate ID based on row index
    },
    { headerName: '🏭 Company', field: 'company', sortable: true, filter: 'agTextColumnFilter', floatingFilter: true, resizable: true },
    { headerName: '📦 Model', field: 'model', sortable: true, filter: 'agTextColumnFilter', floatingFilter: true, resizable: true },
    { headerName: '🔧 Variant', field: 'variant', sortable: true, filter: 'agTextColumnFilter', floatingFilter: true, resizable: true },
    { headerName: '⛽ Fuel', field: 'fulel', sortable: true, filter: 'agTextColumnFilter', floatingFilter: true, resizable: true },
{ headerName: '📏 Cubic Capacity', field: 'cubicCapacity', sortable: true, filter: 'agTextColumnFilter', floatingFilter: true, resizable: true },
    { headerName: '📏 Seating Capacity', field: 'seatingCapacity', sortable: true, filter: 'agTextColumnFilter', floatingFilter: true, resizable: true },
    { headerName: '📏 Laden Weight', field: 'ladenWeight', sortable: true, filter: 'agTextColumnFilter', floatingFilter: true, resizable: true },
    { headerName: '📏 Unloaden Weight', field: 'unladenWeight', sortable: true, filter: 'agTextColumnFilter', floatingFilter: true, resizable: true },  ];

  // ✅ Default Column Settings
  defaultColDef: ColDef = {
    flex: 1,
    minWidth: 120,
    filter: true,
    sortable: true,
    resizable: true
  };

  // ✅ Grid Settings
  pagination = true;
  paginationPageSize = 10;
  rowSelection: 'multiple' = 'multiple';
  animateRows = true;

  private gridApi: any;
  apiConstant = API_PATH;

  // ✅ Grid Ready Event
  onGridReady(params: GridReadyEvent) {
    this.gridApi = params.api;
    params.api.sizeColumnsToFit();
  }

  TwowheelerDashboard() {
    const request = '&select=' + this.twoWheeler;
    this.service.getService(this.apiConstant.Private_Cars, request).subscribe(
      (res: any) => {
        console.log(res); // Log full API response
        this.rowData = res.data; // Assign API response data to rowData
        this.gridApi?.setRowData(this.rowData); // Update grid with new data
      },
      (error: any) => {
        console.error('Error fetching private car data:', error);
      }
    );
  }

  // ✅ Quick Search
  onQuickFilterChanged(event: any) {
    this.gridApi.setQuickFilter(event.target.value);
  }

  // ✅ Export to CSV
  onExport() {
    this.gridApi.exportDataAsCsv();
  }
   openAddVehicleDialog() {
        this.dialog.open(AddVechileComponent, {
         width: '820px',
      maxHeight: '90vh',
      disableClose: true   });
      }
}