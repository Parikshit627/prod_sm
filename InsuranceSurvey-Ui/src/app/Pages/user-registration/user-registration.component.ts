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
///submit login
  onLogin(): void {
    if (this.loginForm.valid) {
      const formData = this.loginForm.value; // Correctly get the form data
  
      console.log('Login successful', formData);
  
      // Assuming your service method is making a POST request
      this.service.postService(this.apiConstant.Login_User, formData).subscribe(
        (res: any) => {
          console.log(res);
          if (res.httpStatus === "OK") {
            this.datasave = true;
            this.hideSubmit = true;
            
            // Check if res.data is an array or object
            const userData = Array.isArray(res.data) ? res.data[0] : res.data;
            
            if (userData) {
              // Store the user data (e.g., token, user info) in localStorage
              localStorage.setItem('userName', userData.userName || userData.username || formData.userName); 
              localStorage.setItem('fullName', userData.fullName || userData.name || '');
              localStorage.setItem('logoUUID', userData.logouuid || userData.logoUUID || '');
              localStorage.setItem('companyGenId', userData.companyRegGenId || userData.companyGenId || '');
              localStorage.setItem('service', userData.service || '');
              localStorage.setItem('regCode', userData.regCode || '');
              localStorage.setItem('regAbbreviation', userData.regAbbreviation || '');
              localStorage.setItem('roleId', userData.roleId || ''); 
              localStorage.setItem('commonInterfaceDate', userData.commonInterfaceDate || '');

              if (userData.roleId === "001") {
                localStorage.setItem('role', "Admin");
              } else if (userData.roleId === "002") {
                localStorage.setItem('role', "Survey Management");
              }

              // Show success snackbar
              this.snackBar.open('Login Successful', 'Close', {
                duration: 3000,
                horizontalPosition: 'right',
                verticalPosition: 'bottom',
                panelClass: ['snackbar-success']
              });
    
              // Small delay to ensure localStorage is ready and guard can read it
              setTimeout(() => {
                this.router.navigate(['/dashboard']).then(success => {
                  if (!success) {
                    console.error('Navigation to dashboard failed');
                    // Fallback navigation if needed
                    this.router.navigateByUrl('/dashboard');
                  }
                });
              }, 100);
            } else {
              this.loginError = 'Invalid response from server';
              this.snackBar.open('Login failed: Invalid server response.', 'Close', {
                duration: 3000,
                panelClass: ['snackbar-error']
              });
            }
          } else {
            this.loginError = 'Invalid username or password';
            // Show error snackbar if login failed with custom class
            this.snackBar.open('Login failed. Please try again.', 'Close', {
              duration: 3000,
              horizontalPosition: 'right', // Optional: Customize position
              verticalPosition: 'bottom',
              panelClass: ['snackbar-error'] // Custom class for error
            });
          }
        },
        (error) => {
          console.error('Login API error:', error);
          if (error.status === 0) {
    // Network error (no internet / server down)
    this.loginError = 'Server not reachable. Please check your internet.';
  } else if (error.status >= 500) {
    // Server error
    this.loginError = 'Server error. Please try again later.';
  } else {
    // Other errors
    this.loginError = 'Something went wrong. Please try again.';
  }
          this.snackBar.open(this.loginError, 'Close', {
            duration: 3000,
            horizontalPosition: 'right', // Optional: Customize position
              verticalPosition: 'bottom',
            panelClass: ['snackbar-error'] // Custom class for error
          });
        }
      );
    } else {
      console.log(this.loginForm.value)
      // Show warning snackbar with custom class if form is invalid
      this.loginError = 'Invalid username or password';
      this.snackBar.open('Please fill out the form correctly before submitting.', 'Close', {
        duration: 3000,
        horizontalPosition: 'right', // Optional: Customize position
              verticalPosition: 'bottom',
        panelClass: ['snackbar-warning'] // Custom class for warning
      });
    }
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
  
  
