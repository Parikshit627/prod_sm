import { Component, ViewChild, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { SideNavService } from 'src/app/service/SideNavService';

@Component({
  selector: 'app-side-bar',
  templateUrl: './side-bar.component.html',
  styleUrls: ['./side-bar.component.scss']
})
export class SideBarComponent implements OnInit {
  isSidenavOpen: boolean = false;
  dropdownOpen = false;

  constructor(private sideNavService: SideNavService,private router :Router) {}

  ngOnInit(): void {
    this.sideNavService.sideNavState.subscribe(state => {
      this.isSidenavOpen = state;
    });
  }

  toggleSideNav() {
    this.isSidenavOpen = !this.isSidenavOpen;
    this.sideNavService.setSideNavState(this.isSidenavOpen);
  }
  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  createCase() {
    this.router.navigate(['/Basic']);
  }
}