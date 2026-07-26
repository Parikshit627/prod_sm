import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../service/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    
    const isLoggedIn = this.authService.isLoggedIn();
    const isLoginPath = state.url === '/login';

    if (isLoggedIn) {
      if (isLoginPath) {
        // If logged in and trying to access login page, redirect to dashboard
        return this.router.createUrlTree(['/dashboard']);
      }
      return true;
    } else {
      if (isLoginPath) {
        return true;
      }
      // If NOT logged in and trying to access protected route, redirect to login
      return this.router.createUrlTree(['/login']);
    }
  }
}
