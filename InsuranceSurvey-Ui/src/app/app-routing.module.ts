import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './Dashboard/dashboard/dashboard.component';
import { BasicDetailsComponent } from './Forms/basic-details/basic-details.component';
import { UserRegistrationComponent } from './Pages/user-registration/user-registration.component';
import { BasicDetailsViewComponent } from './Forms/basic-details-view/basic-details-view.component';
import { ProfileComponent } from './Pages/profile/profile.component';
import { BillFormatComponent } from './Account/bill-format/bill-format.component';
import { AccountDashboardComponent } from './Account/account-dashboard/account-dashboard.component';
import { SettingComponent } from './Pages/setting/setting.component';
import { MasterDataComponent } from './Pages/master-data/master-data.component';
import { CompanyRegistrationComponent } from './Pages/company-registration/company-registration.component';
import { UpdateProfileComponent } from './Pages/update-profile/update-profile.component';
import { NgModule } from '@angular/core';
import { RegistrationComponent } from './Pages/registration/registration.component';
import { IndividualSurveyorRegistrationComponent } from './Pages/individual-surveyor-registration/individual-surveyor-registration.component';
import { MotorDashboardComponent } from './Dashboard/motor-dashboard/motor-dashboard.component';
import { AnalyticsDashboardComponent } from './Analytics/analytics-dashboard/analytics-dashboard.component';
import { SurveyWizardComponent } from './Forms/survey-wizard/survey-wizard.component';
import { WizardLetterComponent } from './Forms/wizard-letter/wizard-letter.component';
import { LetterLayoutComponent } from './Pages/letter-layout/letter-layout.component';
import { LandingPageComponent } from './Pages/landing-page/landing-page.component';
import { VechileStatusComponent } from './Pages/vechile-status/vechile-status.component';
import { ContactLandingComponent } from './Pages/contact-landing/contact-landing.component';
import { FaqLandingComponent } from './Pages/faq-landing/faq-landing.component';
import { PhotoWizardComponent } from './Forms/photo-wizard/photo-wizard.component';
import { UserManagementComponent } from './Pages/user-management/user-management.component';
import { HelpDeskComponent } from './Pages/help-desk/help-desk.component';
import { LaunchingpageComponent } from './Pages/launchingpage/launchingpage.component';
import { FogetPasswordComponent } from './Pages/foget-password/foget-password.component';
import { PrivacyPolicyComponent } from './Pages/privacy-policy/privacy-policy.component';
import { ShareWizardComponent } from './Dashboard/share-wizard/share-wizard.component';
import { PrivateVechileComponent } from './Pages/private-vechile/private-vechile.component';
import { CommercialVechileComponent } from './Pages/commercial-vechile/commercial-vechile.component';
import { TwoWheelerComponent } from './Pages/two-wheeler/two-wheeler.component';
import { AddVechileComponent } from './Pages/add-vechile/add-vechile/add-vechile.component';
import { ApkRoutingComponent } from './apk-routing/apk-routing.component';
import { DownloadCenterComponent } from './Pages/download-center/download-center.component';
import { InsurerListComponent } from './Pages/insurer-list/insurer-list.component';
import { ClaimSyncComponent } from './Pages/claim-sync/claim-sync.component';
import { AnalyticsHtmlViewComponent } from './Analytics/analytics-html-view/analytics-html-view.component';
import { OcrUploadComponent } from './Pages/ocr-upload/ocr-upload.component';
import { SmStatementComponent } from './Pages/sm-statement/sm-statement.component';
import { SmStatementRecordComponent } from './Pages/sm-statement-record/sm-statement-record.component';
import { AuthGuard } from './guards/auth.guard';
import { CreditHistoryComponent } from './Pages/credit-history/credit-history.component';
import { SeoLandingPageComponent } from './Pages/seo-landing-page/seo-landing-page.component';
import { BookshellComponent } from './Pages/bookshell/bookshell.component';
import { PhotoViewerComponent } from './Pages/photo-viewer/photo-viewer.component';
import { WorkApprovalComponent } from './Forms/ILA/work-approval.component';//abhi
import { InsurerLoginComponent } from './Pages/insurer-login/insurer-login.component';//abhi
import { InsurerDashboardComponent } from './Pages/insurer-dashboard/insurer-dashboard.component';//abhi
import { LiveMeetingComponent } from './live-meeting/live-meeting.component';//abhi


const routes: Routes = [
  {
    path: 'home/bookshell',
    component: BookshellComponent,
    title: 'Professional Reference Library',
  },
  //abhi start
  {
  path: 'work-approval',
  component: WorkApprovalComponent,
  title: 'Workshop Work Approval'
},
{
  path: 'work-approval/:token',
  component: WorkApprovalComponent,
  title: 'Work Approval'
},
//abhi end 
  {
    path: 'login',
    component: UserRegistrationComponent,
    title: 'user-registration',
    // canActivate: [AuthGuard]
  },

  //insuer login route start
  {
  path: 'insurer-login',
  component: InsurerLoginComponent,
  title: 'Insurer Login'
},
{
  path: 'insurer-dashboard',
  component: InsurerDashboardComponent,
  title: 'Insurer Dashboard'
},
//insurer login route end
//insurer analytic
{
  path: 'insurer-analytics',
  component: AnalyticsDashboardComponent,
  title: 'Insurer Analytics Dashboard'
},
//
//live stream
{
  path: 'live-meeting/:roomId',
  component: LiveMeetingComponent,
  title: 'Live Meeting'
},
//live stream
  {
    path: 'home/forget_Passwod',
    component: FogetPasswordComponent,
    title: 'forget_Passwod',
  },
  {
    path: 'dashboard',
    component: DashboardComponent,
    title: 'dashboard',
    canActivate: [AuthGuard]
  },
  {
    path: 'Basic',
    component: BasicDetailsComponent,
    title: 'Basic-details',
    canActivate: [AuthGuard]
  },
  {
    path: 'Basic_view/:id',
    component: BasicDetailsViewComponent,
    title: 'Basic-details-view',
    canActivate: [AuthGuard]
  },
  {
    path: 'profile',
    component: ProfileComponent,
    title: 'Profile',
    canActivate: [AuthGuard]
  },
  {
    path: 'Account_Dashboard',
    component: AccountDashboardComponent,
    title: 'Account_Dashboard',
    canActivate: [AuthGuard]
  },
  {
    path: 'Letter_Head',
    component: BillFormatComponent,
    title: 'Letter_Head',
    canActivate: [AuthGuard]
  },
  {
    path: 'Setting',
    component: SettingComponent,
    title: 'Setting',
    canActivate: [AuthGuard]
  },
  {
    path: 'Master_Data',
    component: MasterDataComponent,
    title: 'Master_Data',
    canActivate: [AuthGuard]
  },
  {
    path: 'moter_dashboard',
    component: MotorDashboardComponent,
    title: 'moter_dashboard',
    canActivate: [AuthGuard]
  },
  {
    path: 'update_profile',
    component: UpdateProfileComponent,
    title: 'update_profile',
    canActivate: [AuthGuard]
  },
  {
    path: 'home/company_Registration',
    component: CompanyRegistrationComponent,
    title: 'company_Registration',
  },
  {
    path: 'another_registration',
    component: RegistrationComponent,
    title: 'another_registration',
    canActivate: [AuthGuard]
  },
  {
    path: 'home/individual_registration',
    component: IndividualSurveyorRegistrationComponent,
    title: 'individual_registration',
  },
  {
    path: 'Analytics_Dashboard',
    component: AnalyticsDashboardComponent,
    title: 'Analytics_Dashboard',
    canActivate: [AuthGuard]
  }, {
    path: 'Survey_Wizard',
    component: SurveyWizardComponent,
    title: 'Survey_Wizard',
    canActivate: [AuthGuard]
  },
  {
    path: 'Wizard_Letter',
    component: WizardLetterComponent,
    title: 'Wizard_Letter',
    canActivate: [AuthGuard]
  },
  {
    path: 'Letter_Layout',
    component: LetterLayoutComponent,
    title: 'Letter_Layout',
    canActivate: [AuthGuard]
  },
  {
    path: '',
    component: LandingPageComponent,
    title: 'landing',
  },
  {
    path: 'home/Vechile_Status',
    component: VechileStatusComponent,
    title: 'Vechile_Status',
  },
  {
    path: 'home/contact_us',
    component: ContactLandingComponent,
    title: 'Contact_us',
  },
  {
    path: 'home/faq',
    component: FaqLandingComponent,
    title: 'faq',
  },
  {
    path: 'home/privacy_policy',
    component: PrivacyPolicyComponent,
    title: 'Privacy_Policy',
  },
  {
    path: 'Photo_Wizard',
    component: PhotoWizardComponent,
    title: 'Photo_Wizard',
    canActivate: [AuthGuard]
  },
  {
    path: 'User_Management',
    component: UserManagementComponent,
    title: 'User_Management',
    canActivate: [AuthGuard]
  },

  {
    path: 'home/hepl_desk',
    component: HelpDeskComponent,
    title: 'Help Desk',
  },
  {
    path: 'private_car',
    component: PrivateVechileComponent,
    title: 'private_car',
    canActivate: [AuthGuard]
  },

  {
    path: 'commercial_vechile',
    component: CommercialVechileComponent,
    title: 'commercial_vechile',
    canActivate: [AuthGuard]
  },
  {
    path: 'share-wizard',
    component: ShareWizardComponent,
    title: 'Share-Wizard',
    canActivate: [AuthGuard]
  },
  {
    path: 'two_wheeler',
    component: TwoWheelerComponent,
    title: 'two_wheeler',
    canActivate: [AuthGuard]
  },
  {
    path: 'add_vechile',
    component: AddVechileComponent,
    title: 'add_vechile',
    canActivate: [AuthGuard]
  },
  {
    path: 'apk',
    component: ApkRoutingComponent,
    title: 'apk',
  },


  {
    path: 'download-center',
    component: DownloadCenterComponent,
    title: 'Download Center',
  },
  {
    path: 'insurer-list',
    component: InsurerListComponent,
    title: 'IRDAI Registered Insurers',
  },
  {
    path: 'claim-sync',
    component: ClaimSyncComponent,
    title: 'Claim Sync',
    canActivate: [AuthGuard]
  },
  {
    path: 'ocr-upload',
    component: OcrUploadComponent,
    title: 'OCR Upload',
    canActivate: [AuthGuard]
  },
  {
    path: 'analyticsHtml',
    component: AnalyticsHtmlViewComponent,
    title: 'analyticsHtml',
    canActivate: [AuthGuard]
  }
  ,
  {
    path: 'sm-statement',
    component: SmStatementComponent,
    title: 'sm-statement',
    canActivate: [AuthGuard]
  }
  ,
  {
    path: 'home/sm-statement-record',
    component: SmStatementRecordComponent,
    title: 'sm-statement-record',
    // canActivate: [AuthGuard]
  }
  ,
  {
    path: 'photo-viewer',
    component: PhotoViewerComponent,
    title: 'Photo Viewer'
  },

  {
    path: 'credit-history',
    component: CreditHistoryComponent,
    title: 'Credit History',
    canActivate: [AuthGuard]
  },
  {
    path: 'motor-claim-software',
    component: SeoLandingPageComponent,
    title: 'Motor Claim Software',
    data: {
      landing: {
        heading: 'Motor Claim Software',
        subheading: 'Accelerate Motor Insurance Claim Assessment',
        intro: 'SurveyMaster helps insurance teams automate motor claim intake, assessment, and report workflows with high accuracy.',
        bullets: [
          'AI-assisted damage visibility and claim triage',
          'Surveyor assignment, status tracking, and SLA control',
          'Digital documentation and centralized case history',
          'Faster approval cycles and reduced manual follow-ups'
        ]
      }
    }
  },
  {
    path: 'insurance-survey-software',
    component: SeoLandingPageComponent,
    title: 'Insurance Survey Software',
    data: {
      landing: {
        heading: 'Insurance Survey Software',
        subheading: 'Unified Survey Platform for Insurers',
        intro: 'Run field surveys, compliance reports, and claim workflows from one scalable insurance survey platform.',
        bullets: [
          'End-to-end survey lifecycle management',
          'Role-based workflows for surveyors and managers',
          'Accurate field data collection with audit readiness',
          'Insights dashboard for operational visibility'
        ]
      }
    }
  },
  {
    path: 'ai-damage-detection',
    component: SeoLandingPageComponent,
    title: 'AI Damage Detection',
    data: {
      landing: {
        heading: 'AI Damage Detection',
        subheading: 'Smart Visual Damage Assessment',
        intro: 'Detect and classify visible vehicle damage quickly to speed up inspection quality and estimate readiness.',
        bullets: [
          'Part-level detection assistance',
          'Consistent image-first assessment flow',
          'Reduced dependence on manual judgment alone',
          'Improved turnaround for claims teams'
        ]
      }
    }
  },
  {
    path: 'vehicle-inspection-app',
    component: SeoLandingPageComponent,
    title: 'Vehicle Inspection App',
    data: {
      landing: {
        heading: 'Vehicle Inspection App',
        subheading: 'Mobile-First Field Inspection Workflow',
        intro: 'Capture inspection evidence, notes, and statuses from the field and sync with centralized claim operations.',
        bullets: [
          'Structured capture for photos and claim evidence',
          'Real-time team collaboration and visibility',
          'Faster report preparation and handoff',
          'Built for scalable insurer operations'
        ]
      }
    }
  },
  {
    path: 'motor-survey-report-software',
    component: SeoLandingPageComponent,
    title: 'Motor Survey Report Software',
    data: {
      landing: {
        heading: 'Motor Survey Report Software',
        subheading: 'Motor Survey Report Software Mobile-First Field Inspection Workflow',
        intro: 'Capture inspection evidence, notes, and statuses from the field and sync with centralized claim operations.',
        bullets: [
          'Structured capture for photos and claim evidence',
          'Real-time team collaboration and visibility',
          'Faster report preparation and handoff',
          'Built for scalable insurer operations'
        ]
      }
    }
  },
  {
    path: 'ai-insurance-claims',
    component: SeoLandingPageComponent,
    title: 'AI Insurance Claims',
    data: {
      landing: {
        heading: 'AI Insurance Claims',
        subheading: 'AI-Powered  Inspection Field Inspection Workflow',
        intro: 'Leverage artificial intelligence Inpection to streamline insurance inspection processes and improve accuracy.',
        bullets: [
          'Structured capture for photos and claim evidence',
          'Real-time team collaboration and visibility',
          'Faster report preparation and handoff',
          'Built for scalable insurer operations'
        ]
      }
    }
  },
  {
    path: 'motor-insurance-inspection',
    component: SeoLandingPageComponent,
    title: 'Motor Insurance Inspection',
    data: {
      landing: {
        heading: 'Motor Insurance Inspection',
        subheading: 'AI-Powered  Inspection Field Inspection Workflow',
        intro: 'Leverage artificial intelligence Inpection to streamline insurance inspection processes and improve accuracy.',
        bullets: [
          'Structured capture for photos and claim evidence',
          'Real-time team collaboration and visibility',
          'Faster report preparation and handoff',
          'Built for scalable insurer operations'
        ]
      }
    }
  },
  {
    path: 'vehicle-damage-assessment-ai',
    component: SeoLandingPageComponent,
    title: 'Vehicle Damage Assessment AI',
    data: {
      landing: {
        heading: 'Vehicle Damage Assessment AI',
        subheading: 'Vehicle Damage AssessmentAI-Powered  Inspection Field Inspection Workflow',
        intro: 'Vehicle Damage Assessment: Leverage artificial intelligence Inpection to streamline insurance inspection processes and improve accuracy.',
        bullets: [
          'Structured capture for photos and claim evidence',
          'Real-time team collaboration and visibility',
          'Faster report preparation and handoff',
          'Built for scalable insurer operations'
        ]
      }
    }
  },
  {
    path: 'insurance-survey-process',
    component: SeoLandingPageComponent,
    title: 'Insurance Survey Process',
    data: {
      landing: {
        heading: 'Insurance Survey Process',
        subheading: 'insurance-survey-process Vehicle Damage AssessmentAI-Powered  Inspection Field Inspection Workflow',
        intro: 'Vehicle Damage Assessment: Leverage artificial intelligence Inpection to streamline insurance inspection processes and improve accuracy.',
        bullets: [
          'Structured capture for photos and claim evidence',
          'Real-time team collaboration and visibility',
          'Faster report preparation and handoff',
          'Built for scalable insurer operations',
          'insurance-survey-process'
        ]
      }
    }
  },
    {
    path: 'ai-insurance-inspection',
    component: SeoLandingPageComponent,
    title: 'AI Insurance Inspection',
    data: {
      landing: {
        heading: 'AI Insurance Inspection',
        subheading: 'AI-Powered Field Inspection Workflow',
        intro: 'Leverage artificial intelligence to streamline insurance inspection processes and improve accuracy.',
        bullets: [
          'Structured capture for photos and claim evidence',
          'Real-time team collaboration and visibility',
          'Faster report preparation and handoff',
          'Built for scalable insurer operations'
        ]
      }
    }
  },
  {
    path: 'claim-management-system',
    component: SeoLandingPageComponent,
    title: 'Claim Management System',
    data: {
      landing: {
        heading: 'Claim Management System',
        subheading: 'Complete Claim Lifecycle Control',
        intro: 'Manage claim creation, tracking, validation, and closure with a process-driven insurance claim management system.',
        bullets: [
          'Central claim dashboard with workflow states',
          'Case-level communication and accountability',
          'Reduced leakages with process standardization',
          'Operational KPIs for decision-makers'
        ]
      }
    }
  },
];


@NgModule({
  imports: [RouterModule.forRoot(routes, {
    initialNavigation: 'enabledBlocking'
})],
  exports: [RouterModule]
})
export class AppRoutingModule { }
