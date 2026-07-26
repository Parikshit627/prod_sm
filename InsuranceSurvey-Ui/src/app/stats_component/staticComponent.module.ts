import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { AngularMaterialModule } from 'src/app/angular-material.module';
import { HeaderBarComponent } from './header-bar/header-bar.component';
import { HomePopupComponent } from './home-popup/home-popup.component';
import { SideBarComponent } from './side-bar/side-bar.component';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { PagesModule } from '../Pages/pages.module';
import { FooterComponent } from './footer/footer.component';

@NgModule({
  declarations: [
    HeaderBarComponent,
    HomePopupComponent,
    SideBarComponent,
    FooterComponent
  ],
  imports: [
    CommonModule,
    AngularMaterialModule,
    MatSidenavModule,
    MatListModule,
    MatButtonModule,
    MatIconModule,
    FormsModule,
    PagesModule,
  ],
  exports: [
    HeaderBarComponent,
    HomePopupComponent,
    SideBarComponent,
    FooterComponent 

  ],
  providers: [DatePipe],
})
export class StaticComponentModule {}
