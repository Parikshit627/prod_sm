import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { AngularMaterialModule } from 'src/app/angular-material.module';
import { DashboardComponent } from './dashboard/dashboard.component';
import { MotorDashboardComponent } from './motor-dashboard/motor-dashboard.component';
import { ShareWizardComponent } from './share-wizard/share-wizard.component';
import { FormsModule } from '@angular/forms';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { EmailDialogComponent } from './email-dialog/email-dialog.component';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { LiveMeetingComponent } from '../live-meeting/live-meeting.component';//abhi


@NgModule({
    declarations: [
        DashboardComponent,
        MotorDashboardComponent,
        ShareWizardComponent,
        EmailDialogComponent,
        LiveMeetingComponent
    ],
    imports: [
        CommonModule,
        AngularMaterialModule,    
        FormsModule,            
        MatSlideToggleModule,
        MatDialogModule,
        MatFormFieldModule, 
        MatInputModule,
        BrowserAnimationsModule
    ],
    exports: [
       DashboardComponent,
        ShareWizardComponent,//abhi
         LiveMeetingComponent
    ],
    providers: [DatePipe] 
})
export class DashboardModule { }

