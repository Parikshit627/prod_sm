import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, } from '@angular/forms'; // Ensure this is imported
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { ReactiveFormsModule } from '@angular/forms';
// Importing necessary Angular Material modules
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';  // Import HttpClientModule
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { ToastrModule } from 'ngx-toastr';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core'; // This is required for the date picker to work correctly.
import { MatStepperModule } from '@angular/material/stepper';
import { MatCardModule } from '@angular/material/card';
import { AngularMaterialModule } from './angular-material.module';
import { FormModule } from './Forms/form.module';
import { DashboardModule } from './Dashboard/dashboard.module';
import { StaticComponentModule } from './stats_component/staticComponent.module';
import { PagesModule } from './Pages/pages.module';
import { AccountModule } from './Account/Account.module';
import { RoundPipe } from './round.pipe';
import { AnalyticsDashboardModule } from './Analytics/analyticsDashboard.module';
import { MultiSelectModule } from 'primeng/multiselect';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { MatMomentDateModule, MomentDateAdapter } from '@angular/material-moment-adapter';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { LoaderInterceptor } from './loader.interceptor';
import { ModuleRegistry, ClientSideRowModelModule } from 'ag-grid-community';
import { NgChartsModule } from 'ng2-charts';
import { ErrorInterceptor } from './error.interceptor';
import { ErrorDialogComponent } from './shared/error-dialog/error-dialog.component';


export const MY_DATE_FORMATS = {
  parse: {
    dateInput: 'DD/MM/YYYY',
  },
  display: {
    dateInput: 'DD/MM/YYYY',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'DD/MM/YYYY',
    monthYearA11yLabel: 'MMMM YYYY',
  },
};
// Register only the modules you need
ModuleRegistry.registerModules([ClientSideRowModelModule]);

@NgModule({
  declarations: [
    RoundPipe,
    AppComponent,
    ErrorDialogComponent,
    
    
  ],
  imports: [
    AngularMaterialModule,
    NgChartsModule,
    BrowserModule.withServerTransition({ appId: 'serverApp' }),
    MatMomentDateModule,
    MatCardModule,
    MatDatepickerModule,
    MatMomentDateModule,
    DragDropModule,
    MatStepperModule,
    MatDatepickerModule,
    AppRoutingModule,
    MatNativeDateModule,
    BrowserAnimationsModule,
    MatButtonModule,
    MatToolbarModule,
    MatIconModule,
    MatMenuModule,
    MatSidenavModule,
    MatListModule,
    ReactiveFormsModule,
    FormsModule,
    MatFormFieldModule,  // Import MatFormFieldModule
    MatInputModule,      // Import MatInputModule
    MatRadioModule,      // Import MatRadioModule
    HttpClientModule,
    MatSelectModule,
    MatOptionModule,
    MatDialogModule,
    ToastrModule.forRoot({
      closeButton: true,
      timeOut: 15000, // 15 seconds
      progressBar: true,
    }),
    MatSnackBarModule,
    MatCheckboxModule,
    MatTabsModule,
    DashboardModule,
    FormModule,
    StaticComponentModule,
    PagesModule,
    AccountModule,
AnalyticsDashboardModule,
MultiSelectModule
  ],
  providers: [
    { provide: DateAdapter, useClass: MomentDateAdapter, deps: [MAT_DATE_LOCALE] },
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
    { provide: HTTP_INTERCEPTORS, useClass: LoaderInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true },
  ],
    
  bootstrap: [AppComponent]
})
export class AppModule {
  constructor(private dateAdapter: DateAdapter<any>) {
    this.dateAdapter.setLocale('en-GB'); // Ensures dd/MM/yyyy parsing & display
  }
 }
