import { Component, ViewChild, AfterViewInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-account-dashboard',
  templateUrl: './account-dashboard.component.html',
  styleUrls: ['./account-dashboard.component.scss']
})
export class AccountDashboardComponent implements AfterViewInit {
  displayedColumns: string[] = [
    'sNo', 'invoiceNo', 'invoiceDate', 'type', 'reportRef','companyName', 'companyCode',
    'officeName', 'gstnNo', 'code', 'state', 'taxableAmount', 'cgst', 'sgst', 'igst',
    'finalAmount', 'tds', 'toReceive', 'received', 'dated', 'loss', 'expenses', 'surveyor'
  ];

  dataSource = new MatTableDataSource<any>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  userName: any;
  role: any;
  apiConstant = API_PATH;
  companyGenId: any;
  accountDashboarddata: any;
  totalElements: number = 0;
  pageSize: number = 20;
  currentPage: number = 0;

  constructor(private router: Router, private service: CommonService, private dialog: MatDialog) {}

  ngOnInit(): void {
    this.userName = localStorage.getItem('userName');
    this.role = localStorage.getItem('role');
    this.companyGenId = localStorage.getItem('companyGenId');
    this.AccountDashboardData();
  }

  ngAfterViewInit(): void {
    //this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  //kishore start
  AccountDashboardData(page: number = 0, size: number = 20): void {
  this.currentPage = page;
  this.pageSize = size;

  
  const request = `&companyGenId=${this.companyGenId}&page=${page}&size=${size}`;

  this.service.getService(this.apiConstant.Account_Dashboard_Details, request).subscribe({
    next: (res: any) => {
      console.log('Account Dashboard API Response:', res);
      
      
      if (res.httpStatus === 'OK' && res.data && res.data.invoices) {
        this.totalElements = res.data.totalElements; // Important for paginator
        this.accountDashboarddata = res.data.invoices;

        this.dataSource.data = res.data.invoices.map((item: any, index: number) => {
          const finalAmount = item.totalValue || item.roundoff || 0;
          const tds = finalAmount * 0.1;
          const toReceive = finalAmount - tds;

          return {
            // Correct SNo calculation for paginated data
            sNo: (page * size) + index + 1, 
            invoiceNo: item.invoiceNo || 'N/A',
            invoiceDate: item.date || '',
            type: item.letterType || 'B2B',
            reportRef: item.referenceNumber || '',
            subjectMatter: item.subjectMatter || '',
            companyName: item.receiver?.insurerName || 'N/A',
            companyCode: item.receiver?.officeCode || 'N/A',
            officeName: item.receiver?.officeName || 'N/A',
            gstnNo: item.receiver?.gstn || 'N/A',
            code: item.receiver?.stateCode || 'N/A',
            state: item.receiver?.state || 'N/A',
            taxableAmount: item.subtotal || 0,
            cgst: item.cgst || 0,
            sgst: item.sgst || 0,
            igst: item.igst || 0,
            finalAmount: finalAmount,
            tds: tds,
            toReceive: toReceive,
            received: 'N/A',
            dated: '',
            loss: 'N/A',
            expenses: 0,
            surveyor: item.consigner?.contact || 'N/A',
          };
        });
      } else {
        this.dataSource.data = [];
        this.totalElements = 0;
      }
    },
    error: (error) => {
      console.error('Error fetching account dashboard details:', error);
      this.dataSource.data = [];
    }
  });
}

// Add this handler for the paginator click
onPageChange(event: any): void {
  this.AccountDashboardData(event.pageIndex, event.pageSize);
}
//kishore end

  onRefresh(): void {
    console.log('Page is being refreshed.');
    this.AccountDashboardData();
  }

  goToLetterHead(reportRef: string,subjectMatter:string): void {
    this.router.navigate(['/Letter_Head'], {
      queryParams: { reportRef: reportRef,subjectMatter: subjectMatter }
    });
  }

  /* exportToExcel(): void {
    const exportData = this.dataSource.data.map(item => ({
      'Sr.': item.sNo,
      'Invoice No': item.invoiceNo,
      'Invoice Date': item.invoiceDate,
      'Type': item.type,
      'Report Ref': item.reportRef,
      'Company/Customer Name': item.companyName,
      'Company Code': item.companyCode,
      'Office Name': item.officeName,
      'GSTN No': item.gstnNo,
      'Code': item.code,
      'State': item.state,
      'Taxable Amount (INR)': item.taxableAmount,
      'CGST (INR)': item.cgst,
      'SGST (INR)': item.sgst,
      'IGST (INR)': item.igst,
      'Final Amount (INR)': item.finalAmount,
      'TDS': item.tds,
      'To Receive': item.toReceive,
      'Received': item.received,
      'Dated': item.dated,
      'Loss': item.loss,
      'Expenses': item.expenses,
      'Surveyor': item.surveyor
    }));

    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Account Dashboard');
    XLSX.writeFile(wb, 'Account_Dashboard.xlsx');
  } */

  //kishore start
  exportToExcel(): void {
  const request = `&companyGenId=${this.companyGenId}&page=0&size=${this.totalElements}`;

  this.service.getService(this.apiConstant.Account_Dashboard_Details, request).subscribe({
    next: (res: any) => {
      if (res.httpStatus === 'OK' && res.data && res.data.invoices) {
        
       
        const allData = res.data.invoices.map((item: any, index: number) => ({
          'Sr.': index + 1,
          'Invoice No': item.invoiceNo,
          'Invoice Date': item.date,
          'Type': item.letterType || 'B2B',
          'Report Ref': item.referenceNumber || '',
          'Company/Customer Name': item.receiver?.insurerName || 'N/A',
          'Company Code': item.receiver?.officeCode || 'N/A',
          'Office Name': item.receiver?.officeName || 'N/A',
          'GSTN No': item.receiver?.gstn || 'N/A',
          'Code': item.receiver?.stateCode || 'N/A',
          'State': item.receiver?.state || 'N/A',
          'Taxable Amount (INR)': item.subtotal || 0,
          'CGST (INR)': item.cgst || 0,
          'SGST (INR)': item.sgst || 0,
          'IGST (INR)': item.igst || 0,
          'Final Amount (INR)': item.totalValue || item.roundoff || 0,
          'TDS': (item.totalValue || item.roundoff || 0) * 0.1,
          'To Receive': (item.totalValue || item.roundoff || 0) * 0.9,
          'Received': 'N/A',
          'Dated': '',
          'Loss': 'N/A',
          'Expenses': 0,
          'Surveyor': item.consigner?.contact || 'N/A'
        }));

       
        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(allData);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Full Account Report');
        XLSX.writeFile(wb, `Account_Dashboard_Full_${new Date().getTime()}.xlsx`);
      }
    },
    error: (err) => console.error('Export failed', err)
  });
}

//kishore end
}