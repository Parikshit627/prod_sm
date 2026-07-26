import { Component, OnInit } from '@angular/core';
import { trigger, state, style, animate, transition } from '@angular/animations';
import { Router } from '@angular/router';
import { FormBuilder } from '@angular/forms';

@Component({
  selector: 'app-launchingpage',
  templateUrl: './launchingpage.component.html',
  styleUrls: ['./launchingpage.component.scss'],
  animations: [
    trigger('fadeIn', [
      state('void', style({ opacity: 0 })),
      transition(':enter', [
        animate('1s ease-in', style({ opacity: 1 }))
      ])
    ])
  ]
})
export class LaunchingpageComponent {
isCurtainOpen = false;
  showWelcome = false;
  constructor(private fb: FormBuilder, private route: Router) {
  }

  launchApp(): void {
    this.isCurtainOpen = true;
    setTimeout(() => {
      this.showWelcome = true;
    }, 4500); // Matches curtain animation duration
  }
  goToLanding(): void {
    this.route.navigate(['/home/landing']); // Update with your actual route
  }
}