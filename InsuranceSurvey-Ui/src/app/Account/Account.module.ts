import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { AngularMaterialModule } from 'src/app/angular-material.module';
import { BillFormatComponent } from './bill-format/bill-format.component';
import { FormsModule } from '@angular/forms';
import { AccountDashboardComponent } from './account-dashboard/account-dashboard.component';


@NgModule({
    declarations: [
        BillFormatComponent,
        AccountDashboardComponent
    ],
    imports: [
        CommonModule,
        AngularMaterialModule,
        FormsModule,
    ],
    exports: [
        BillFormatComponent
    ],
    providers: [DatePipe] 
})
export class AccountModule { }
