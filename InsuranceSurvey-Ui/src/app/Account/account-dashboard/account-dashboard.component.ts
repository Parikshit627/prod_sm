import { Component, ViewChild, AfterViewInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import * as XLSX from 'xlsx';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-account-dashboard',
  templateUrl: './account-dashboard.component.html',
  styleUrls: ['./account-dashboard.component.scss']
})
export class AccountDashboardComponent implements AfterViewInit {
  displayedColumns: string[] = [
    'sNo', 'invoiceNo', 'invoiceDate', 'tat', 'type', 'reportRef', 'subjectMatter', 'companyName', 'companyCode','branchName',
    'officeName','insuredName', 'gstnNo', 'claimNumber',
    'policyNumber', 'code', 'state', 'taxableAmount', 'cgst', 'sgst', 'igst',
    'finalAmount', 'tds', 'toReceive', 'received', 'dated', 'loss', 'expenses','paymentReference', 'surveyor', 'action'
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


  searchText: string = '';
  editingRowId: string | null = null;

  editBuffer: { received: number | null; dated: string; expenses: number | null; tds: number | null ;paymentReference: string} =
    { received: null, dated: '', expenses: null ,tds: null,paymentReference:''};

  constructor(private router: Router, private service: CommonService, private dialog: MatDialog, private snackBar: MatSnackBar) { }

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
              tat: item.received > 0
  ? -1
  : this.calculateTATDays(item.date || ''),
              type: item.letterType || 'B2B',
              reportRef: item.referenceNumber || '',
              subjectMatter: item.subjectMatter || '',
              companyName: item.receiver?.insurerName || 'N/A',
              companyCode: item.receiver?.officeCode || 'N/A',
              branchName: item.branch || '-',
              officeName: item.receiver?.officeName || 'N/A',
              insuredName: item.insuranceInfo?.insuredName || 'N/A',
              gstnNo: item.receiver?.gstn || 'N/A',
              claimNumber: item.insuranceInfo?.claimNumber || 'N/A',
              policyNumber: item.insuranceInfo?.policyNumber || 'N/A',
              code: item.receiver?.stateCode || 'N/A',
              state: item.receiver?.state || 'N/A',
              taxableAmount: item.subtotal || 0,
              cgst: item.cgst || 0,
              sgst: item.sgst || 0,
              igst: item.igst || 0,
              finalAmount: finalAmount,
              tds: tds,
              toReceive: toReceive,
              received: item.received || 0,
              dated: item.dated || '',
              loss: Math.max(item.loss ?? toReceive, 0),
              expenses: item.expenses || 0,
              surveyor: item.consigner?.contact || 'N/A',
              paymentReference: item.paymentReference || '',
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

  goToLetterHead(reportRef: string, subjectMatter: string): void {
    this.router.navigate(['/Letter_Head'], {
      queryParams: { reportRef: reportRef, subjectMatter: subjectMatter }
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


          const allData = res.data.invoices.map((item: any, index: number) => {

            const finalAmount = item.totalValue || item.roundoff || 0;

            return {
              'Sr.': index + 1,
              'Invoice No': item.invoiceNo,
              'Invoice Date': item.date,

              'TAT': this.calculateTAT(item.date),   // ✅ New Column

              'Type': item.letterType || 'B2B',
              'Report Ref': item.referenceNumber || '',
              'Company/Customer Name': item.receiver?.insurerName || 'N/A',
              'Company Code': item.receiver?.officeCode || 'N/A',
              'Office Name': item.receiver?.officeName || 'N/A',
              'Insured Name': item.insuranceInfo?.insuredName || 'N/A',
              'GSTN No': item.receiver?.gstn || 'N/A',
              'Code': item.receiver?.stateCode || 'N/A',
              'State': item.receiver?.state || 'N/A',
              'Taxable Amount (INR)': item.subtotal || 0,
              'CGST (INR)': item.cgst || 0,
              'SGST (INR)': item.sgst || 0,
              'IGST (INR)': item.igst || 0,
              'Final Amount (INR)': finalAmount,
              'TDS': finalAmount * 0.1,
              'To Receive': finalAmount * 0.9,

              'Received': item.received || 0,
              'Dated': item.dated || '',
              'Loss': Math.max(item.loss ?? (finalAmount * 0.9), 0),
              'Expenses': item.expenses || 0,

              'Surveyor': item.consigner?.contact || 'N/A'
            };
          });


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
  searchInvoices(): void {

    const search = this.searchText.trim();

    if (!search) {
      this.AccountDashboardData(
        this.currentPage,
        this.pageSize
      );
      return;
    }

    const request =
      `&companyGenId=${this.companyGenId}` +
      `&searchText=${search}`;

    this.service.getService(
      this.apiConstant.Search_Invoice,
      request
    ).subscribe({
      next: (res: any) => {

        if (res.httpStatus === 'OK' && res.data) {

          this.dataSource.data = res.data.map(
            (item: any, index: number) => ({

              sNo: index + 1,
              invoiceNo: item.invoiceNo || 'N/A',
              invoiceDate: item.date || '',
              tat: item.received > 0
  ? -1
  : this.calculateTATDays(item.date || ''),
              type: item.invoiceType || 'B2B',
              reportRef: item.referenceNumber || '',
              subjectMatter: item.subjectMatter || '',
              companyName: item.receiver?.insurerName || 'N/A',
              companyCode: item.receiver?.officeCode || 'N/A',
              branchName: item.branch || '-',
              officeName: item.receiver?.officeName || 'N/A',
              gstnNo: item.receiver?.gstn || 'N/A',
              claimNumber: item.insuranceInfo?.claimNumber || 'N/A',
              policyNumber: item.insuranceInfo?.policyNumber || 'N/A',
              code: item.receiver?.stateCode || 'N/A',
              state: item.receiver?.state || 'N/A',
              taxableAmount: item.subtotal || 0,
              cgst: item.cgst || 0,
              sgst: item.sgst || 0,
              igst: item.igst || 0,
              finalAmount: item.totalValue || item.roundoff || 0,
              tds: (item.totalValue || item.roundoff || 0) * 0.1,
              toReceive: (item.totalValue || item.roundoff || 0) * 0.9,
              received: item.received || 0,
              dated: item.dated || '',
              loss: item.loss != null
                ? item.loss : ((item.totalValue || item.roundoff || 0) * 0.9),
              expenses: item.expenses || 0,
              surveyor: item.consigner?.contact || 'N/A',
              paymentReference: item.paymentReference || '',
            })
          );

        } else {
          this.dataSource.data = [];
        }
      },
      error: () => {
        this.dataSource.data = [];
      }
    });
  }
  startEdit(element: any): void {
    this.editingRowId = element.invoiceNo;
    this.editBuffer = {
      received: element.received || 0,
      dated: element.dated || '',
      expenses: element.expenses || 0,
      tds: element.tds || 0,
      paymentReference: element.paymentReference || ''
    };
  }



  saveEdit(element: any): void {
    const received = Number(this.editBuffer.received) || 0;
    const expenses = Number(this.editBuffer.expenses) || 0;
    const tds = Number(this.editBuffer.tds) || 0;
    

    const url =
      `${this.apiConstant.Update_Invoice_Payment}` +
      `?invoiceNo=${encodeURIComponent(element.invoiceNo)}` +
      `&companyGenId=${encodeURIComponent(this.companyGenId)}` +
      `&received=${received}` +
      `&dated=${this.editBuffer.dated}` +
      `&expenses=${expenses}`+`&tds=${tds}`+ `&paymentReference=${this.editBuffer.paymentReference}`;

    console.log("URL => ", url);

    this.service.postService(url, {}).subscribe({
      next: (res: any) => {

        if (res.httpStatus === 'OK') {

          element.received = res.data.received;
          element.dated = res.data.dated;
          element.expenses = res.data.expenses;
          element.loss = Math.max(res.data.loss, 0);;
          element.toReceive = res.data.toReceive;
          element.tds = res.data.tds;
          element.paymentReference = res.data.paymentReference;
          if (res.data.received > 0) {
  element.tat = -1;
} else {
  element.tat = this.calculateTATDays(element.invoiceDate);
}

          // table refresh
          this.dataSource.data = [...this.dataSource.data];

          // edit mode close
          this.editingRowId = null;
          this.editBuffer = {
            received: null,
            dated: '',
            expenses: null,
            tds: null,
              paymentReference: ''
          };
          this.snackBar.open(
            'Payment details updated successfully',
            'Close',
            {
              duration: 3000,
              horizontalPosition: 'right',
              verticalPosition: 'bottom',
              panelClass: ['success-snackbar']
            }
          );
        }
      },
      error: (err: any) => {
        console.error(err);
      }
    });
  }

  cancelEdit(): void {
    this.editingRowId = null;
    this.editBuffer = { received: null, dated: '', expenses: null, tds: null , paymentReference: ''};
  }

  calculateTAT(invoiceDate: string): string {
  if (!invoiceDate) return '-';

  const [day, month, year] = invoiceDate.split('/').map(Number);

  const start = new Date(year, month - 1, day);
  const end = new Date();

  if (start > end) return '0 Days';

  let years = end.getFullYear() - start.getFullYear();
  let months = end.getMonth() - start.getMonth();
  let days = end.getDate() - start.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0);
    days += prevMonth.getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  const parts: string[] = [];

  if (years > 0) {
    parts.push(`${years} Year${years > 1 ? 's' : ''}`);
  }

  if (months > 0) {
    parts.push(`${months} Month${months > 1 ? 's' : ''}`);
  }

  if (days > 0 || parts.length === 0) {
    parts.push(`${days} Day${days > 1 ? 's' : ''}`);
  }

  return parts.join(' ');
}

  calculateTATDays(invoiceDate: string): number {
  if (!invoiceDate) return -1;

  const [day, month, year] = invoiceDate.split('/').map(Number);
  const invoice = new Date(year, month - 1, day);
  const today = new Date();

  invoice.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const diffDays = Math.floor(
    (today.getTime() - invoice.getTime()) / (1000 * 60 * 60 * 24)
  );

  return diffDays < 0 ? 0 : diffDays;
}

formatTATDisplay(diffDays: number): string {
  return diffDays >= 0 ? this.calculateTATFromDays(diffDays) : '-';
}

calculateTATFromDays(diffDays: number): string {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - diffDays);

  let years = today.getFullYear() - start.getFullYear();
  let months = today.getMonth() - start.getMonth();
  let days = today.getDate() - start.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += prevMonth.getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  const parts: string[] = [];

  if (years > 0) parts.push(`${years} Year${years > 1 ? 's' : ''}`);
  if (months > 0) parts.push(`${months} Month${months > 1 ? 's' : ''}`);
  if (days > 0 || parts.length === 0)
    parts.push(`${days} Day${days > 1 ? 's' : ''}`);

  return parts.join(' ');
}

}