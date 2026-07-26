import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private router: Router) { }

  isLoggedIn(): boolean {
    const user = localStorage.getItem('userName');
    return user !== null && user !== undefined && user !== 'undefined' && user !== 'null' && user !== '';
  }

  logout(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}
