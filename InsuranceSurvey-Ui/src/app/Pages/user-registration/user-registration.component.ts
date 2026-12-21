import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { trigger, transition, animate, style } from '@angular/animations';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { MatDialog } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { HomePopupComponent } from 'src/app/stats_component/home-popup/home-popup.component';

// Custom validator function to check if passwords match
export function passwordMatchValidator(): ValidatorFn {
  return (formGroup: AbstractControl): ValidationErrors | null => {
    const form = formGroup as FormGroup; // Cast to FormGroup
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;

    return password === confirmPassword ? null : { passwordMismatch: true };
  };
}

@Component({
  selector: 'app-user-registration',
  templateUrl: './user-registration.component.html',
  styleUrls: ['./user-registration.component.scss'],
  animations: [
    trigger('fadeIn', [
      transition('0 => 1', [
        style({ opacity: 0 }),
        animate('2s', style({ opacity: 1 }))
      ])
    ])
  ]
})
export class UserRegistrationComponent implements OnInit {
  registrationForm!: FormGroup;
  loginForm!: FormGroup;
  container: any;
  pwShowHide: any;
  signUp: any;
  login: any;
  pwFields: any;
  apiConstant = API_PATH;
  datasave: boolean = false;
  hideSubmit: boolean = false;
  emailTakenError: boolean = false; // Flag to show error message
  mobileNumberTakenError: boolean = false;
  isMenuOpen = true;
  loginError: string = '';
  showUnderstandingPopup: boolean = false;
understandingAccepted: boolean = false;
pendingLoginData: any = null;

  constructor(private fb: FormBuilder, private service: CommonService,private dialog: MatDialog, private toastr: ToastrService, private snackBar: MatSnackBar,private router: Router) {}

  ngOnInit(): void {
    // Initialize the login form
    this.loginForm = new FormGroup({
      userName: new FormControl('', [Validators.required]),
      userPassword: new FormControl('', [Validators.required, Validators.minLength(6)]),
      rememberMe: new FormControl(false)
    });

    // Initialize the registration form
    this.registrationForm = new FormGroup({
      fullName: new FormControl('', [Validators.required, Validators.minLength(3)]),
      userName: new FormControl('', [Validators.required, Validators.minLength(3)]),
      emailId: new FormControl('', [Validators.required, Validators.email]),
      phoneNo: new FormControl('', [Validators.required, Validators.pattern('^[0-9]{10}$')]),
      gender: new FormControl('', [Validators.required]),
      password: new FormControl('', [Validators.required, Validators.minLength(6)]),
      confirmPassword: new FormControl('', [Validators.required]),
      termsAccepted: new FormControl(false, Validators.requiredTrue),
      professionalType: new FormControl('survey-management'), // Default to 'user' or update based on your logic
      registrationBy: new FormControl('') // You can fill this dynamically based on your requirements
    });

    // Add custom validator for password mismatch
    this.registrationForm.setValidators(passwordMatchValidator());

    // Initialize DOM elements
    this.container = document.querySelector('.container') as HTMLElement;
    this.pwShowHide = document.querySelectorAll('.showHidePw');
    this.pwFields = document.querySelectorAll('.password') as NodeListOf<HTMLInputElement>;
    this.signUp = document.querySelector('.signup-link') as HTMLElement;
    this.login = document.querySelector('.login-link') as HTMLElement;

    // Event listener for showing/hiding password
    this.pwShowHide.forEach((eyeIcon: { addEventListener: (arg0: string, arg1: () => void) => void; }) => {
      eyeIcon.addEventListener('click', () => {
        this.pwFields.forEach((pwField: { type: string; }) => {
          if (pwField.type === 'password') {
            pwField.type = 'text';
            this.pwShowHide.forEach((icon: { classList: string; }) => {
              icon.classList.replace('uil-eye-slash', 'uil-eye');
            });
          } else {
            pwField.type = 'password';
            this.pwShowHide.forEach((icon: { classList: string; }) => {
              icon.classList.replace('uil-eye', 'uil-eye-slash');
            });
          }
        });
      });
    });

    // Event listener for switching between sign up and login form
    this.signUp.addEventListener('click', (e: { preventDefault: () => void; }) => {
      e.preventDefault();
      this.container.classList.add('active');
    });

    this.login.addEventListener('click', (e: { preventDefault: () => void; }) => {
      e.preventDefault();
      this.container.classList.remove('active');
    });
  }
  goToCompanyRegestration() {
    this.router.navigate(['home/company_Registration']);
  }
  goToForgetPassword() {
    this.router.navigate(['home/forget_Passwod']);
  }

  goToCompanyIndivisualSurveyour() {
    this.router.navigate(['home/individual_registration']);
  }
  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }
  // Method to handle role selection change
  onRoleChange(role: string): void {
    // Update the 'professionalType' form control value
    this.registrationForm.get('professionalType')?.setValue(role);
  }

  // Submit Registration
  onSubmit(): void {
    if (this.registrationForm.valid) {
      console.log(this.registrationForm.value);
      this.registrationForm.reset(); // Optionally reset the form
    }
  }

openUnderstandingPopup(): void {
  if (this.loginForm.invalid) {
    this.loginForm.markAllAsTouched();
    this.snackBar.open('Please enter username and password.', 'Close', {
      duration: 3000
    });
    return;
  }

  // First call: Auth API
  this.onLogin();
}

closeUnderstandingPopup(): void {
  this.showUnderstandingPopup = false;
  this.understandingAccepted = false;
}

onLogin(): void {
  if (this.loginForm.invalid) {
    return;
  }

  // Undertaking flag frontend se mat bhejna
  const formData = {
    userName: this.loginForm.get('userName')?.value,
    userPassword: this.loginForm.get('userPassword')?.value
  };

  console.log('Login API Request:', formData);

  this.service.postService(this.apiConstant.Login_User, formData)
    .subscribe(
      (res: any) => {
        console.log('Login API Response:', res);

        const userData = Array.isArray(res.data)
          ? res.data[0]
          : res.data;

        if (
          res.httpStatus === 'OK' &&
          userData &&
          userData.accessLogin === true
        ) {

          // Undertaking already accepted: direct login
          if (userData.undertakingAccepted === true) {
            this.completeLogin(userData);
            return;
          }

          // Undertaking not accepted: show popup
          this.pendingLoginData = userData;
          this.understandingAccepted = false;
          this.showUnderstandingPopup = true;
          return;
        }

        this.loginError = 'Invalid username or password';

        this.snackBar.open('Login failed. Please try again.', 'Close', {
          duration: 3000,
          panelClass: ['snackbar-error']
        });
      },
      (error: any) => {
        console.error('Login API error:', error);

        this.loginError = 'Something went wrong. Please try again.';

        this.snackBar.open(this.loginError, 'Close', {
          duration: 3000,
          panelClass: ['snackbar-error']
        });
      }
    );
}

// Agree & Submit button
submitUnderstanding(): void {
  if (!this.understandingAccepted) {
    return;
  }

  if (!this.pendingLoginData) {
    return;
  }

  const userData = this.pendingLoginData;
const emailId =
  userData.emailId ||
  userData.userName ||
  this.loginForm.get('userName')?.value;

if (!emailId || !emailId.includes('@')) {
  console.error('Email ID missing in login response:', userData);

  this.snackBar.open(
    'Valid email ID not found. Please check login API response.',
    'Close',
    { duration: 4000 }
  );
  return;
}
  // Second API: Survey Service email API
  const emailPayload = {
  to: emailId,
  cc: 'admin@technoviax.in',
  userName: userData.userName,
  createdBy: userData.userName,
  companyGenId: userData.companyRegGenId || userData.companyGenId,
  templateId: 'FIRST_LOGIN_EMAIL',
  param: {
    full_name: userData.fullName
  }
};
  console.log('First Login Email Payload:', emailPayload);

  this.service.postService(
    this.apiConstant.Send_First_Login_Email,
    emailPayload
  ).subscribe(
    (res: any) => {
      console.log('First Login Email Response:', res);

      if (res.httpStatus === 'OK') {
        this.showUnderstandingPopup = false;
        this.understandingAccepted = false;

        // Login using the already authenticated response.
        // Do NOT call Auth API again.
        this.completeLogin(userData);
      } else {
        this.snackBar.open(
          'Email could not be sent. Please try again.',
          'Close',
          { duration: 3000 }
        );
      }
    },
    (error: any) => {
      console.error('First login email error:', error);

      this.snackBar.open(
        'Unable to complete undertaking. Please try again.',
        'Close',
        { duration: 3000 }
      );
    }
  );
}

// Common login completion method
completeLogin(userData: any): void {
  this.showUnderstandingPopup = false;
  this.datasave = true;
  this.hideSubmit = true;

  localStorage.setItem(
    'userName',
    userData.userName || userData.username || ''
  );

  localStorage.setItem('fullName', userData.fullName || userData.name || '');
  localStorage.setItem('logoUUID', userData.logouuid || userData.logoUUID || '');
  localStorage.setItem(
    'companyGenId',
    userData.companyRegGenId || userData.companyGenId || ''
  );
  localStorage.setItem('service', userData.service || '');
  localStorage.setItem('regCode', userData.regCode || '');
  localStorage.setItem('regAbbreviation', userData.regAbbreviation || '');
  localStorage.setItem('roleId', userData.roleId || '');
  localStorage.setItem('commonInterfaceDate', userData.commonInterfaceDate || '');

  if (userData.roleId === '001') {
    localStorage.setItem('role', 'Admin');
  } else if (userData.roleId === '002') {
    localStorage.setItem('role', 'Survey Management');
  }

  this.snackBar.open('Login Successful', 'Close', {
    duration: 3000,
    horizontalPosition: 'right',
    verticalPosition: 'bottom',
    panelClass: ['snackbar-success']
  });

  setTimeout(() => {
    this.router.navigate(['/dashboard']).then(success => {
      if (!success) {
        this.router.navigateByUrl('/dashboard');
      }
    });
  }, 100);
}

  
onEmailInputChange(): void {
  const emailControl = this.registrationForm.get('emailId')
  if (emailControl?.value.includes('@') && emailControl?.value.includes('.')) {
    // Call the email check API when '@' is typed
    // this.checkEmailDuplicacy(emailControl.value);
    this.service.getService(this.apiConstant.Email_duplicacy_Check, emailControl?.value).subscribe(
      (response: any) => {
        if (response.message === "Data found") {
          this.emailTakenError = true;  // Email already registered
        } else {
          this.emailTakenError = false; // Email not registered
        }
      },
      (error) => {
        console.error('Error checking email:', error);
        this.emailTakenError = false; // Reset error on API failure
      }
    );
  }
}
checkMobileDuplicacy(phoneNo: string): void {
  const phoneControl = this.registrationForm.get('phoneNo');
  if (phoneControl?.valid && phoneNo) {
    // Call the mobile number check API when a valid phone number is entered
    this.service.getService(this.apiConstant.Phone_duplicacy_Check, phoneNo).subscribe(
      (response: any) => {
        if (response.message === "Data found") {
          this.mobileNumberTakenError = true;  // Mobile number already registered
        } else {
          this.mobileNumberTakenError = false; // Mobile number not registered
        }
      },
      (error) => {
        console.error('Error checking mobile number:', error);
        this.mobileNumberTakenError = false; // Reset error on API failure
      }
    );
  }
}




// ...Other existing methods in the component
}
  
  
