import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { AngularMaterialModule } from 'src/app/angular-material.module';
import { BasicDetailsComponent } from './basic-details/basic-details.component';
import { BasicDetailsViewComponent } from './basic-details-view/basic-details-view.component';
import { SurveyWizardComponent } from './survey-wizard/survey-wizard.component';
import { WizardLetterComponent } from './wizard-letter/wizard-letter.component';
import { RichTextEditorModule, ToolbarService, LinkService, ImageService, HtmlEditorService } from '@syncfusion/ej2-angular-richtexteditor';
import { ReportComponent } from './report/report.component';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { PhotoWizardComponent } from './photo-wizard/photo-wizard.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { RiReportComponent } from './ri-report/ri-report.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ComComponentComponent } from './com-component/com-component.component';
import { AgGridModule, } from 'ag-grid-angular';
import { AssignApprovalDialogComponentComponent } from './assign-approval-dialog-component/assign-approval-dialog-component.component';
import { StatuspannelComponent } from './statuspannel/statuspannel.component';
import { AssesmentConclusionComponent } from './assesment-conclusion/assesment-conclusion.component';
import { RichTextEditorComponent } from './rich-text-editor/rich-text-editor.component';
import { TrimDirective } from '../directives/trim.directive';
import { AssessmentSmComponent } from './assessment-sm/assessment-sm.component';
import { SurveyPreviewComponent } from './survey-preview/survey-preview.component';
import { PagesModule } from '../Pages/pages.module';
import { AiPhotoAnalysisComponent } from './ai-photo-analysis/ai-photo-analysis.component';
import { DocumentAiExtractComponent } from './shared/document-ai-extract/document-ai-extract.component';
import { TotalLossCalculatorComponent } from './total-loss-calculator/total-loss-calculator.component';
import { WorkApprovalComponent } from './ILA/work-approval.component';
import { WindshieldCrackDetectionComponent } from './windshield-crack-detection/windshield-crack-detection.component';//abhi
import { SmartCopyDialogComponent } from './com-component/smart-copy-dialog/smart-copy-dialog.component';
@NgModule({
    declarations: [
        BasicDetailsComponent,
        BasicDetailsViewComponent,
        SurveyWizardComponent,
        WizardLetterComponent,
        ReportComponent,
        PhotoWizardComponent,
        RiReportComponent,
        ComComponentComponent,
        AssignApprovalDialogComponentComponent,
        StatuspannelComponent,
        AssesmentConclusionComponent,
        RichTextEditorComponent,
        TrimDirective,
        AssessmentSmComponent,
        SurveyPreviewComponent,
        DocumentAiExtractComponent,
        WindshieldCrackDetectionComponent,
        SmartCopyDialogComponent,
        
        
       
        
    
    
    ],
    imports: [
        CommonModule,
        AngularMaterialModule,
        RichTextEditorModule,
        AgGridModule,
        MatMenuModule,
        DragDropModule,
        MatButtonModule,
        BrowserModule,
        FormsModule,
        ReactiveFormsModule,
        PagesModule,
        TotalLossCalculatorComponent,
        AiPhotoAnalysisComponent,
        WorkApprovalComponent//abhi
    ],
    exports: [
        BasicDetailsComponent,
        AssesmentConclusionComponent,
        RichTextEditorComponent,
        TrimDirective,
        SurveyPreviewComponent
    ],
    providers: [DatePipe] 
})
export class FormModule { }
