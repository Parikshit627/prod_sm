import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AngularMaterialModule } from 'src/app/angular-material.module';
import { UserRegistrationComponent } from './user-registration/user-registration.component';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms'; import { HomePopupComponent } from '../stats_component/home-popup/home-popup.component';
import { ProfileComponent } from './profile/profile.component';
import { SettingComponent } from './setting/setting.component';
import { MasterDataComponent } from './master-data/master-data.component';
import { UpdateProfileComponent } from './update-profile/update-profile.component';
import { CompanyRegistrationComponent } from './company-registration/company-registration.component';
import { RegistrationComponent } from './registration/registration.component';
import { IndividualSurveyorRegistrationComponent } from './individual-surveyor-registration/individual-surveyor-registration.component';
import { LetterLayoutComponent } from './letter-layout/letter-layout.component';
import { LandingPageComponent } from './landing-page/landing-page.component';
import { VechileStatusComponent } from './vechile-status/vechile-status.component';
import { MatMenuModule } from '@angular/material/menu';
import { ContactLandingComponent } from './contact-landing/contact-landing.component';
import { FaqLandingComponent } from './faq-landing/faq-landing.component';
import { UserManagementComponent } from './user-management/user-management.component';
import { MatDialogModule } from '@angular/material/dialog';
import { ConfirmDialogComponent } from './confirm-dialog/confirm-dialog.component';
import { HelpDeskComponent } from './help-desk/help-desk.component';
import { LaunchingpageComponent } from './launchingpage/launchingpage.component';
import { FogetPasswordComponent } from './foget-password/foget-password.component';
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy.component';
import { PrivateVechileComponent } from './private-vechile/private-vechile.component';
import { AgGridModule } from 'ag-grid-angular';
import { CommercialVechileComponent } from './commercial-vechile/commercial-vechile.component';
import { TwoWheelerComponent } from './two-wheeler/two-wheeler.component';
import { AddVechileComponent } from './add-vechile/add-vechile/add-vechile.component';
import { DownloadCenterComponent } from './download-center/download-center.component';
import { ContactPopupComponent } from './contact-popup/contact-popup.component';
import { InsurerListComponent } from './insurer-list/insurer-list.component';
import { ClaimSyncComponent } from './claim-sync/claim-sync.component';
import { OcrUploadComponent } from './ocr-upload/ocr-upload.component';
import { SmStatementComponent } from './sm-statement/sm-statement.component';
import { SmStatementRecordComponent } from './sm-statement-record/sm-statement-record.component';
import { CreditHistoryComponent } from './credit-history/credit-history.component';
import { TransportVerificationDialogComponent } from './transport-verification-dialog/transport-verification-dialog.component';
import { SeoLandingPageComponent } from './seo-landing-page/seo-landing-page.component';
import { BookshellComponent } from './bookshell/bookshell.component';
import { PricingSectionComponent } from './pricing-section/pricing-section.component';
import { ContactDialogComponent } from './contact-dialog/contact-dialog.component';
import { PhotoViewerComponent } from './photo-viewer/photo-viewer.component';
import { InsurerLoginComponent } from './insurer-login/insurer-login.component';//abhi
import { InsurerDashboardComponent } from './insurer-dashboard/insurer-dashboard.component';//abhi
import { ReactiveFormsModule } from '@angular/forms';
import { ShareWizardComponent } from '../Dashboard/share-wizard/share-wizard.component';//abhi
import { DashboardModule } from '../Dashboard/dashboard.module';//abhi


@NgModule({
  declarations: [
    UserRegistrationComponent,
    CompanyRegistrationComponent,
    RegistrationComponent,
    ProfileComponent,
    SettingComponent,
    MasterDataComponent,
    UpdateProfileComponent,
    IndividualSurveyorRegistrationComponent,
    LetterLayoutComponent,
    LandingPageComponent,
    VechileStatusComponent,
    ContactLandingComponent,
    FaqLandingComponent,
    UserManagementComponent,
    ConfirmDialogComponent,
    HelpDeskComponent,
    LaunchingpageComponent,
    FogetPasswordComponent,
    PrivacyPolicyComponent,
    PrivateVechileComponent,
    CommercialVechileComponent,
    TwoWheelerComponent,
    AddVechileComponent,
    DownloadCenterComponent,
    ContactPopupComponent,
    InsurerListComponent,
    ClaimSyncComponent,
    OcrUploadComponent,
    SmStatementComponent,
    SmStatementRecordComponent,
    CreditHistoryComponent,
    TransportVerificationDialogComponent,
    SeoLandingPageComponent,
    BookshellComponent,
    PricingSectionComponent,
    ContactDialogComponent,
    PhotoViewerComponent,
    InsurerLoginComponent,
    InsurerDashboardComponent
  ],
  imports: [
    CommonModule,
    AgGridModule,
    AngularMaterialModule,
    MatSidenavModule,
    MatListModule,
    MatButtonModule,
    MatIconModule,
    FormsModule,
    MatMenuModule,
    MatDialogModule,
    RouterModule,
    ReactiveFormsModule,
    DashboardModule,
  ],
  exports: [
    UserRegistrationComponent,
    ProfileComponent,
    MasterDataComponent,
    PhotoViewerComponent
  ],
  providers: [DatePipe],
})
export class PagesModule { }
