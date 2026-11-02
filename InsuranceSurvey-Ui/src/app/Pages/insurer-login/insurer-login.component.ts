
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';

@Component({
  selector: 'app-insurer-login',
  templateUrl: './insurer-login.component.html',
  styleUrls: ['./insurer-login.component.scss']
})
export class InsurerLoginComponent {
  userId = '';
  password = '';
  rememberMe = false;
  loginError = '';
  apiConstant = API_PATH;

  constructor(
    private router: Router,
    private service: CommonService
  ) {}

  onInsurerLogin(): void {
    this.loginError = '';

    if (!this.userId.trim() || !this.password) {
      this.loginError = 'Please enter User ID and Password.';
      return;
    }

    const formData = {
      userName: this.userId.trim(),
      userPassword: this.password,
      rememberMe: this.rememberMe
    };

    this.service.postService(this.apiConstant.Login_User, formData)
      .subscribe({
        next: (res: any) => {
          if (res?.httpStatus !== 'OK') {
            this.loginError = 'Invalid username or password.';
            return;
          }

          const userData = Array.isArray(res.data)
            ? res.data[0]
            : res.data;

          if (!userData) {
            this.loginError = 'Invalid response from server.';
            return;
          }
          //
          localStorage.setItem('loginType', 'insurer');

          localStorage.setItem(
            'userName',
            userData.userName || userData.username || formData.userName
          );
          localStorage.setItem(
            'fullName',
            userData.fullName || userData.name || ''
          );
          localStorage.setItem(
            'logoUUID',
            userData.logouuid || userData.logoUUID || ''
          );
          localStorage.setItem(
            'companyGenId',
            userData.companyRegGenId || userData.companyGenId || ''
          );
          localStorage.setItem('service', userData.service || '');
          localStorage.setItem('regCode', userData.regCode || '');
          localStorage.setItem(
            'regAbbreviation',
            userData.regAbbreviation || ''
          );
          localStorage.setItem('roleId', userData.roleId || '');
          localStorage.setItem(
            'commonInterfaceDate',
            userData.commonInterfaceDate || ''
          );
localStorage.setItem(
  'professionalType',
  res.data.professionalType || ''
);
          if (userData.roleId === '001') {
            localStorage.setItem('role', 'Admin');
          } else if (userData.roleId === '002') {
            localStorage.setItem('role', 'Survey Management');
          } else {
            localStorage.setItem('role', userData.role || '');
          }

// Login successful hone ke baad insurer company mapping fetch karo
const insurerAbbreviation = userData.regAbbreviation || '';

if (!insurerAbbreviation) {
  this.loginError = 'Insurer abbreviation not found.';
  return;
}

const request =
  '?insurerAbbreviation=' + encodeURIComponent(insurerAbbreviation);

this.service
  .getService(this.apiConstant.Insurer_Company_Mapping, request)
  .subscribe({
    next: (mappingRes: any) => {
      console.log('Insurer Company Mapping:', mappingRes);

      if (mappingRes?.httpStatus === 'OK') {
        const assignedCompanies = Array.isArray(mappingRes.data)
          ? mappingRes.data
          : [];

        // Assigned companies dashboard ke liye store karo
        localStorage.setItem(
          'assignedCompanies',
          JSON.stringify(assignedCompanies)
        );

        localStorage.setItem(
          'assignedCompanyGenIds',
          JSON.stringify(
            assignedCompanies.map((company: any) => company.companyGenId)
          )
        );

        // Mapping API complete hone ke baad dashboard open hoga
        this.router.navigate(['/insurer-dashboard']);
      } else {
        this.loginError =
          mappingRes?.message || 'Failed to fetch assigned companies.';
      }
    },
    error: (error: any) => {
      console.error('Insurer Company Mapping API failed:', error);
      this.loginError = 'Unable to fetch assigned companies. Please try again.';
    }
  });        },
        error: (error: any) => {
          console.error('Insurer login API error:', error);
          this.loginError = error.status === 0
            ? 'Server not reachable.'
            : 'Login failed. Please try again.';
        }
      });
  }
}
