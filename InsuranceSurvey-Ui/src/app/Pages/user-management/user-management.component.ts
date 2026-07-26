import { Component, OnInit } from '@angular/core';

import { MatTableDataSource } from '@angular/material/table';
import { CommonService } from 'src/app/service/common.service';
import { Router } from '@angular/router';
import { API_PATH } from 'src/environment/api-constant';
import { MatDialog } from '@angular/material/dialog';
import {ConfirmDialogComponent} from '../confirm-dialog/confirm-dialog.component';


@Component({
  selector: 'app-user-management',
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss']
})
export class UserManagementComponent implements OnInit{
   
  displayedColumns: string[] = ['serialNo', 'fullName', 'emailId', 'phoneNo', 'companyName', 'professionalType', 'locked'];
  dataSource = new MatTableDataSource<any>();
  apiConstant = API_PATH;
  companyGenId: string='';
  constructor(
    private route: Router,
    private service: CommonService,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.companyGenId= localStorage.getItem('companyGenId') || '';
    // this.fetchData(this.companyGenId,'licensed-survey');
  }

  fetchData(companyGenId:string,professionalType:string): void {
  const request = `${companyGenId}&professionalType=${professionalType}`;
    this.service.getService(this.apiConstant.Get_Added_User_List, request).subscribe(
      (response: any) => {
        if (response.httpStatus === "OK") {
          this.dataSource = new MatTableDataSource<any>(response.data);
          console.log("data found", response.data);
           
        } if(response.httpStatus === "NO_CONTENT"){
          this.dataSource = new MatTableDataSource<any>([]);
            console.log("no data found");
        }
      },
      (error) => {
        alert('Issue in api'); // Reset error on API failure
      }
    );
  }

  // Change -- Aman -- Start
  onSurveyor(): void {
    this.fetchData(this.companyGenId, 'Surveyor');
  }
  // Change -- Aman -- Start

  onSurveyorAssistant(): void {
    this.fetchData(this.companyGenId, 'back-office');
  }
  onInitiator():void {
    this.fetchData(this.companyGenId, 'Initiator');
  }
  toggleLock(element: any): void {  
    console.log('Toggling lock for:', element);
    const request = `${element.regId}&locked=${!element.locked}`;
    this.service.postService(this.apiConstant.Update_User_Active_Status+request, '').subscribe(
          (res: any) => {
            element.locked = !element.locked;
          },
          (error: any) => {
            console.error('Error updating user status:');
          }
        );

  }

  confirmToggleLock(element: any) {
  const action = element.locked ? 'Activate' : 'Deactivate';

  const dialogRef = this.dialog.open(ConfirmDialogComponent, {
    width: '300px',
    data: { action }
  });

  dialogRef.afterClosed().subscribe(result => {
    if (result) {
      this.toggleLock(element);
    }

  });
}

}
