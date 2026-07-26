import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MatSelectChange } from '@angular/material/select';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent {

  apiConstant = API_PATH;
  userName: any;
  fullName: any;
  companyGenId: any;
  role: any;
  registeredData: any;
  isDataLoaded: boolean = false;
  companyData: any;
  logoUUID: any;
  logoImage: string = 'assets/Act_logo/userIcon.jpg'; // Default image path
  // Change -- Aman -- Start
  roleId: any;
  // Change -- Aman -- End

  constructor(private fb: FormBuilder, private service: CommonService, private route: Router) { }

  ngOnInit() {
    this.userName = localStorage.getItem('userName');
    this.fullName = localStorage.getItem('fullName');
    this.companyGenId = localStorage.getItem('companyGenId');
    // Change -- Aman -- Start
    this.roleId = (localStorage.getItem('roleId') || '').split(',').map(id => id.trim());
    // Change -- Aman -- End
    this.role = localStorage.getItem('role');
    const request = this.userName + '&companyRegGenId=' + this.companyGenId;
    this.service.getService(this.apiConstant.Get_Registration_Details, request).subscribe((res: any) => {
      if (res.httpStatus == "OK") {
        this.registeredData = res.data.registered;
        console.log(this.registeredData, 'wehgui')
        this.companyData = res.data.companyRegistered;
        if (res.data.companyRegistered != null) {
          this.isDataLoaded = true;
          // this.viewBuildForm();
        }
        // else {
        //   this.isDataLoaded = false;
        //   this.buildForm();
        // }
      }
    });
    this.logoUUID = localStorage.getItem('logoUUID')

    /* if (this.logoUUID) {
const request = {uuid: this.logoUUID };
this.service.postService(this.apiConstant.alfresco_dms_get, request).subscribe(
    (response: any) => {
        if (response?.base64Data) {
            const base64String = response.base64Data;
            // const mimeType = getMimeType('image/jpeg'); // Adjust mimeType based on logo format
            const blob = base64ToBlob(base64String, 'image/jpeg');

            const reader = new FileReader();
            reader.onload = () => {
                this.logoImage = reader.result as string; // Update to base64 image if available
                console.log('Logo image loaded:', this.logoImage);
            };
            reader.readAsDataURL(blob);
        }
    },
    (error) => {
        console.error(`Error fetching base64 for logoUUID ${this.logoUUID}:`, error);
        // Keep default image in case of error
    }
);
} else {
console.warn('No logoUUID found in localStorage. Using default image.');
// logoImage already set to default path
} */
    function getMimeType(extension: string): string {
      switch (extension.toLowerCase()) {
        case 'jpg':
        case 'jpeg': return 'image/jpeg';
        case 'png': return 'image/png';

        default: return 'application/octet-stream';
      }

    }




    function base64ToBlob(base64Data: string, contentType: string = 'application/octet-stream'): Blob {
      try {
        // Remove data URL prefix if present (e.g., "data:image/png;base64,")
        const base64Clean = base64Data.replace(/^data:[^;]+;base64,/, '');

        // Decode base64 string
        const byteCharacters = atob(base64Clean);
        const byteArray = new Uint8Array(byteCharacters.length);

        // Convert characters to byte values
        for (let i = 0; i < byteCharacters.length; i++) {
          byteArray[i] = byteCharacters.charCodeAt(i);
        }

        // Create and return Blob
        return new Blob([byteArray], { type: contentType });
      } catch (error) {
        console.error('Error converting base64 to Blob:', error);
        throw new Error('Invalid base64 string');
      }
    }












  }

  // buildForm() {
  //   this.userForm = this.fb.group({
  //     pic: new FormControl(''),
  //     fullName: [this.registeredData.fullName, [Validators.required]],
  //     phoneNo: [this.registeredData.phoneNo, [Validators.required]],
  //     emailId: [this.registeredData.emailId, [Validators.required]],
  //     panNumber: new FormControl('', Validators.required),
  //     aadharNumber: new FormControl('', [Validators.required, Validators.pattern(/^\d{12}$/)]),
  //     licenseNumber: new FormControl(''),
  //     licenseValidity: new FormControl(''),
  //     bankName: new FormControl(''),
  //     ifscCode: new FormControl(''),
  //     accountNumber: new FormControl('', Validators.pattern(/^\d{16}$/)),
  //     gstNumber: new FormControl(''),
  //     state: new FormControl('', Validators.required),
  //     district: new FormControl('', Validators.required),
  //     pinCode: new FormControl('', [Validators.required, Validators.pattern(/^\d{6}$/)]),
  //     landMark: new FormControl(''),
  //     location: new FormControl('', Validators.required),
  //   });
  // }

  // viewBuildForm() {
  //   this.userForm = this.fb.group({
  //     pic: new FormControl(''),
  //     fullName: [this.registeredData.fullName],
  //     phoneNo: [this.registeredData.phoneNo],
  //     emailId: [this.registeredData.emailId],
  //     panNumber: [this.registeredData.panNumber],
  //     aadharNumber: [this.registeredData.aadharNumber],
  //     licenseNumber: [this.registeredData.licenseNumber],
  //     licenseValidity: [this.registeredData.licenseValidity],
  //     bankName: [this.registeredData.bankName],
  //     ifscCode: [this.registeredData.ifscCode],
  //     accountNumber: [this.registeredData.accountNumber],
  //     gstNumber: [this.registeredData.gstNumber],
  //     state: [this.registeredData.state],
  //     district: [this.registeredData.district],
  //     pinCode: [this.registeredData.pinCode],
  //     landMark: [this.registeredData.landMark],
  //     location: [this.registeredData.location],
  //   });
  //   this.loadImageFromAPI();
  // }

  // loadImageFromAPI(): void {
  //   const json = {
  //     docUUID: this.registeredData.pic
  //   }
  //   this.service.postService(this.apiConstant.alfresco_dms_get, json).subscribe(
  //     (res: any) => {
  //       this.convertByteStreamToImage(res.docByteStream);
  //     }
  //   );
  // }

  // convertByteStreamToImage(byteStream: ArrayBuffer): void {
  //   const byteArray = new Uint8Array(byteStream);
  //   const blob = new Blob([byteArray], { type: 'image/jpeg' });
  //   const url = window.URL.createObjectURL(blob);
  //   this.imageUrl = url;
  //   console.log(this.imageUrl, "imageUrl");
  // }



  // resetForm() {
  //   this.userForm.reset();
  // }

  // onSubmit() {
  //   if (this.userForm.valid) {
  //     console.log(this.userForm.value);
  //     this.service.postService(this.apiConstant.Upadate_Registration_Details, this.userForm.value).subscribe(
  //       (res: any) => {
  //         console.log(res);
  //       }
  //     );
  //   } else {
  //     console.log('Form is invalid');
  //     console.log(this.userForm.value);
  //   }
  // }


  // imageUrl: string | ArrayBuffer | null = null;
  // onFileSelected(event: any): void {
  //   const file = event.target.files[0];

  //   if (file) {
  //     if (this.isFileValid(file)) {
  //       //view
  //       const reader = new FileReader();
  //       reader.onload = (e: any) => {
  //         this.imageUrl = e.target.result;
  //       };
  //       reader.readAsDataURL(file);

  //       //Dms-Insert
  //       const formDataForReq = new FormData();
  //       formDataForReq.append('file', file);

  //       this.service.postService(this.apiConstant.alfresco_dms_insert, formDataForReq).subscribe(
  //         (res: any) => {
  //           this.userForm.patchValue({
  //             pic: res.docUUID
  //           });
  //         }
  //       );
  //     } else {
  //       alert('Invalid file type or size. Please upload a .pdf or .jpeg file less than 10 MB.');
  //     }
  //   }
  // }

  // isFileValid(file: File): boolean {
  //   const allowedTypes = ['image/jpeg', 'image/jpg'];
  //   const maxSize = 10 * 1024 * 1024; // 10 MB
  //   return allowedTypes.includes(file.type) && file.size <= maxSize;
  // }


  updateProfile(link: string): void {
    this.route.navigate(['/update_profile'], { queryParams: { selected: link } })
  }

  // Change -- Aman -- Start
  onLinkClick(link: string): void {
    this.route.navigate(['/Master_Data'], { queryParams: { selected: link } });
  }
  // Change -- Aman -- End

}