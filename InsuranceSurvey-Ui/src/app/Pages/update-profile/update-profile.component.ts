import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup,  FormArray, Validators } from '@angular/forms';
import { MatSelectChange } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-update-profile',
  templateUrl: './update-profile.component.html',
  styleUrls: ['./update-profile.component.scss']
})
export class UpdateProfileComponent {
  @ViewChild('myModal') modal!: ElementRef;
  AP = ["Anantapur", "Chittoor", "East Godavari", "Guntur", "Kadapa", "Krishna", "Kurnool", "Prakasam", "Nellore", "Srikakulam", "Visakhapatnam", "Vizianagaram", "West Godavari"];
  AR = ["Anjaw", "Changlang", "Dibang Valley", "East Kameng", "East Siang", "Kra Daadi", "Kurung Kumey", "Lohit", "Longding", "Lower Dibang Valley", "Lower Subansiri", "Namsai", "Papum Pare", "Siang", "Tawang", "Tirap", "Upper Siang", "Upper Subansiri", "West Kameng", "West Siang", "Itanagar"];
  AS = ["Baksa", "Barpeta", "Biswanath", "Bongaigaon", "Cachar", "Charaideo", "Chirang", "Darrang", "Dhemaji", "Dhubri", "Dibrugarh", "Goalpara", "Golaghat", "Hailakandi", "Hojai", "Jorhat", "Kamrup Metropolitan", "Kamrup (Rural)", "Karbi Anglong", "Karimganj", "Kokrajhar", "Lakhimpur", "Majuli", "Morigaon", "Nagaon", "Nalbari", "Dima Hasao", "Sivasagar", "Sonitpur", "South Salmara Mankachar", "Tinsukia", "Udalguri", "West Karbi Anglong"];
  BR = ["Araria", "Arwal", "Aurangabad", "Banka", "Begusarai", "Bhagalpur", "Bhojpur", "Buxar", "Darbhanga", "East Champaran", "Gaya", "Gopalganj", "Jamui", "Jehanabad", "Kaimur", "Katihar", "Khagaria", "Kishanganj", "Lakhisarai", "Madhepura", "Madhubani", "Munger", "Muzaffarpur", "Nalanda", "Nawada", "Patna", "Purnia", "Rohtas", "Saharsa", "Samastipur", "Saran", "Sheikhpura", "Sheohar", "Sitamarhi", "Siwan", "Supaul", "Vaishali", "West Champaran"];
  CT = ["Balod", "Baloda Bazar", "Balrampur", "Bastar", "Bemetara", "Bijapur", "Bilaspur", "Dantewada", "Dhamtari", "Durg", "Gariaband", "Janjgir Champa", "Jashpur", "Kabirdham", "Kanker", "Kondagaon", "Korba", "Koriya", "Mahasamund", "Mungeli", "Narayanpur", "Raigarh", "Raipur", "Rajnandgaon", "Sukma", "Surajpur", "Surguja"];
  GA = ["North Goa", "South Goa"];
  GJ = ["Ahmedabad", "Amreli", "Anand", "Aravalli", "Banaskantha", "Bharuch", "Bhavnagar", "Botad", "Chhota Udaipur", "Dahod", "Dang", "Devbhoomi Dwarka", "Gandhinagar", "Gir Somnath", "Jamnagar", "Junagadh", "Kheda", "Kutch", "Mahisagar", "Mehsana", "Morbi", "Narmada", "Navsari", "Panchmahal", "Patan", "Porbandar", "Rajkot", "Sabarkantha", "Surat", "Surendranagar", "Tapi", "Vadodara", "Valsad"];
  HR = ["Ambala", "Bhiwani", "Charkhi Dadri", "Faridabad", "Fatehabad", "Gurugram", "Hisar", "Jhajjar", "Jind", "Kaithal", "Karnal", "Kurukshetra", "Mahendragarh", "Mewat", "Palwal", "Panchkula", "Panipat", "Rewari", "Rohtak", "Sirsa", "Sonipat", "Yamunanagar"];
  HP = ["Bilaspur", "Chamba", "Hamirpur", "Kangra", "Kinnaur", "Kullu", "Lahaul Spiti", "Mandi", "Shimla", "Sirmaur", "Solan", "Una"];
  JK = ["Anantnag", "Bandipora", "Baramulla", "Budgam", "Doda", "Ganderbal", "Jammu", "Kargil", "Kathua", "Kishtwar", "Kulgam", "Kupwara", "Leh", "Poonch", "Pulwama", "Rajouri", "Ramban", "Reasi", "Samba", "Shopian", "Srinagar", "Udhampur"];
  JH = ["Bokaro", "Chatra", "Deoghar", "Dhanbad", "Dumka", "East Singhbhum", "Garhwa", "Giridih", "Godda", "Gumla", "Hazaribagh", "Jamtara", "Khunti", "Koderma", "Latehar", "Lohardaga", "Pakur", "Palamu", "Ramgarh", "Ranchi", "Sahebganj", "Seraikela Kharsawan", "Simdega", "West Singhbhum"];
  KA = ["Bagalkot", "Bangalore Rural", "Bangalore Urban", "Belgaum", "Bellary", "Bidar", "Vijayapura", "Chamarajanagar", "Chikkaballapur", "Chikkamagaluru", "Chitradurga", "Dakshina Kannada", "Davanagere", "Dharwad", "Gadag", "Gulbarga", "Hassan", "Haveri", "Kodagu", "Kolar", "Koppal", "Mandya", "Mysore", "Raichur", "Ramanagara", "Shimoga", "Tumkur", "Udupi", "Uttara Kannada", "Yadgir"];
  KL = ["Alappuzha", "Ernakulam", "Idukki", "Kannur", "Kasaragod", "Kollam", "Kottayam", "Kozhikode", "Malappuram", "Palakkad", "Pathanamthitta", "Thiruvananthapuram", "Thrissur", "Wayanad"];
  MP = ["Agar Malwa", "Alirajpur", "Anuppur", "Ashoknagar", "Balaghat", "Barwani", "Betul", "Bhind", "Bhopal", "Burhanpur", "Chhatarpur", "Chhindwara", "Damoh", "Datia", "Dewas", "Dhar", "Dindori", "Guna", "Gwalior", "Harda", "Hoshangabad", "Indore", "Jabalpur", "Jhabua", "Katni", "Khandwa", "Khargone", "Mandla", "Mandsaur", "Morena", "Narsinghpur", "Neemuch", "Panna", "Raisen", "Rajgarh", "Ratlam", "Rewa", "Sagar", "Satna",
    "Sehore", "Seoni", "Shahdol", "Shajapur", "Sheopur", "Shivpuri", "Sidhi", "Singrauli", "Tikamgarh", "Ujjain", "Umaria", "Vidisha"];
  MH = ["Ahmednagar", "Akola", "Amravati", "Aurangabad", "Beed", "Bhandara", "Buldhana", "Chandrapur", "Dhule", "Gadchiroli", "Gondia", "Hingoli", "Jalgaon", "Jalna", "Kolhapur", "Latur", "Mumbai City", "Mumbai Suburban", "Nagpur", "Nanded", "Nandurbar", "Nashik", "Osmanabad", "Palghar", "Parbhani", "Pune", "Raigad", "Ratnagiri", "Sangli", "Satara", "Sindhudurg", "Solapur", "Thane", "Wardha", "Washim", "Yavatmal"];
  MN = ["Bishnupur", "Chandel", "Churachandpur", "Imphal East", "Imphal West", "Jiribam", "Kakching", "Kamjong", "Kangpokpi", "Noney", "Pherzawl", "Senapati", "Tamenglong", "Tengnoupal", "Thoubal", "Ukhrul"];
  ML = ["East Garo Hills", "East Jaintia Hills", "East Khasi Hills", "North Garo Hills", "Ri Bhoi", "South Garo Hills", "South West Garo Hills", "South West Khasi Hills", "West Garo Hills", "West Jaintia Hills", "West Khasi Hills"];
  MZ = ["Aizawl", "Champhai", "Kolasib", "Lawngtlai", "Lunglei", "Mamit", "Saiha", "Serchhip", "Aizawl", "Champhai", "Kolasib", "Lawngtlai", "Lunglei", "Mamit", "Saiha", "Serchhip"];
  NL = ["Dimapur", "Kiphire", "Kohima", "Longleng", "Mokokchung", "Mon", "Peren", "Phek", "Tuensang", "Wokha", "Zunheboto"];
  OR = ["Angul", "Balangir", "Balasore", "Bargarh", "Bhadrak", "Boudh", "Cuttack", "Debagarh", "Dhenkanal", "Gajapati", "Ganjam", "Jagatsinghpur", "Jajpur", "Jharsuguda", "Kalahandi", "Kandhamal", "Kendrapara", "Kendujhar", "Khordha", "Koraput", "Malkangiri", "Mayurbhanj", "Nabarangpur", "Nayagarh", "Nuapada", "Puri", "Rayagada", "Sambalpur", "Subarnapur", "Sundergarh"];
  PB = ["Amritsar", "Barnala", "Bathinda", "Faridkot", "Fatehgarh Sahib", "Fazilka", "Firozpur", "Gurdaspur", "Hoshiarpur", "Jalandhar", "Kapurthala", "Ludhiana", "Mansa", "Moga", "Mohali", "Muktsar", "Pathankot", "Patiala", "Rupnagar", "Sangrur", "Shaheed Bhagat Singh Nagar", "Tarn Taran"];
  RJ = ["Ajmer", "Alwar", "Banswara", "Baran", "Barmer", "Bharatpur", "Bhilwara", "Bikaner", "Bundi", "Chittorgarh", "Churu", "Dausa", "Dholpur", "Dungarpur", "Ganganagar", "Hanumangarh", "Jaipur", "Jaisalmer", "Jalore", "Jhalawar", "Jhunjhunu", "Jodhpur", "Karauli", "Kota", "Nagaur", "Pali", "Pratapgarh", "Rajsamand", "Sawai Madhopur", "Sikar", "Sirohi", "Tonk", "Udaipur"];
  SK = ["East Sikkim", "North Sikkim", "South Sikkim", "West Sikkim"];
  TN = ["Ariyalur", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul", "Erode", "Kanchipuram", "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai", "Ramanathapuram", "Salem", "Sivaganga", "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruur", "Vellore", "Viluppuram", "Virudhunagar"];
  TG = ["Adilabad", "Bhadradri Kothagudem", "Hyderabad", "Jagtial", "Jangaon", "Jayashankar", "Jogulamba", "Kamareddy", "Karimnagar", "Khammam", "Komaram Bheem", "Mahabubabad", "Mahbubnagar", "Mancherial", "Medak", "Medchal", "Nagarkurnool", "Nalgonda", "Nirmal", "Nizamabad", "Peddapalli", "Rajanna Sircilla", "Ranga Reddy", "Sangareddy", "Siddipet", "Suryapet", "Vikarabad", "Wanaparthy", "Warangal Rural", "Warangal Urban", "Yadadri Bhuvanagiri"];
  TR = ["Dhalai", "Gomati", "Khowai", "North Tripura", "Sepahijala", "South Tripura", "Unakoti", "West Tripura"];
  UP = ["Agra", "Aligarh", "Allahabad", "Ambedkar Nagar", "Amethi", "Amroha", "Auraiya", "Azamgarh", "Baghpat", "Bahraich", "Ballia", "Balrampur", "Banda", "Barabanki", "Bareilly", "Basti", "Bhadohi", "Bijnor", "Budaun", "Bulandshahr", "Chandauli", "Chitrakoot", "Deoria", "Etah", "Etawah", "Faizabad", "Farrukhabad", "Fatehpur", "Firozabad", "Gautam Buddha Nagar", "Ghaziabad", "Ghazipur", "Gonda", "Gorakhpur", "Hamirpur", "Hapur", "Hardoi", "Hathras", "Jalaun", "Jaunpur", "Jhansi", "Kannauj", "Kanpur Dehat", "Kanpur Nagar", "Kasganj", "Kaushambi", "Kheri", "Kushinagar", "Lalitpur", "Lucknow", "Maharajganj", "Mahoba", "Mainpuri", "Mathura", "Mau", "Meerut", "Mirzapur", "Moradabad", "Muzaffarnagar", "Pilibhit", "Pratapgarh", "Raebareli", "Rampur", "Saharanpur", "Sambhal", "Sant Kabir Nagar", "Shahjahanpur", "Shamli", "Shravasti", "Siddharthnagar", "Sitapur", "Sonbhadra", "Sultanpur", "Unnao", "Varanasi"];
  UT = ["Almora", "Bageshwar", "Chamoli", "Champawat", "Dehradun", "Haridwar", "Nainital", "Pauri", "Pithoragarh", "Rudraprayag", "Tehri", "Udham Singh Nagar", "Uttarkashi"];
  WB = ["Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur", "Darjeeling", "Hooghly", "Howrah", "Jalpaiguri", "Jhargram", "Kalimpong", "Kolkata", "Malda", "Murshidabad", "Nadia", "North 24 Parganas", "Paschim Bardhaman", "Paschim Medinipur", "Purba Bardhaman", "Purba Medinipur", "Purulia", "South 24 Parganas", "Uttar Dinajpur"];
  AN = ["Nicobar", "North Middle Andaman", "South Andaman"];
  CH = ["Chandigarh"];
  DN = ["Dadra Nagar Haveli"];
  DD = ["Daman", "Diu"];
  DL = ["Central Delhi", "East Delhi", "New Delhi", "North Delhi", "North East Delhi", "North West Delhi", "Shahdara", "South Delhi", "South East Delhi", "South West Delhi", "West Delhi"];
  LD = ["Lakshadweep"];
  PY = ["Karaikal", "Mahe", "Puducherry", "Yanam"];

  selectedLink: string | null = null;
  userForm!: FormGroup;
  apiConstant = API_PATH;
  othersProfile: boolean = false;
  companyProfile: boolean = false;
  userName: any;
  fullName: any;
  companyGenId: any;
  role: any;
  registeredData: any;
  isDataLoaded: boolean = false;
  isDataLoaded1: boolean = false;
  // Change -- Aman -- Start
  AssignNewRoleReg: boolean = false;
  // Change -- Aman -- End

  optionsList: any;
//abhi start
  createBankAccount(
  bankName: string = '',
  ifscCode: string = '',
  accountNumber: string = ''
): FormGroup {
  return this.fb.group({
    bankName: [bankName],
    ifscCode: [ifscCode],
    accountNumber: [accountNumber]
  });
}

get bankAccounts(): FormArray {
  return this.userForm.get('bankAccounts') as FormArray;
}

addBankAccount(): void {
  this.bankAccounts.push(this.createBankAccount());
}

removeBankAccount(index: number): void {
  if (this.bankAccounts.length > 1) {
    this.bankAccounts.removeAt(index);
  }
}//abhi end
  constructor(private fb: FormBuilder, private service: CommonService,private dialog: MatDialog, private route: ActivatedRoute) { }

  ngOnInit() {
    this.userName = localStorage.getItem('userName');
    this.fullName = localStorage.getItem('fullName');
    this.companyGenId = localStorage.getItem('companyGenId');
    this.role = localStorage.getItem('role');

    this.route.queryParams.subscribe(params => {
      this.selectedLink = params['selected'];
      if (this.selectedLink == "Update Company Profile") {
        this.companyProfile = true;
      } else if (this.selectedLink == "Update Your Profile") {
        this.othersProfile = true;
        // Change -- Aman -- Start
      }else if (this.selectedLink == "Assign New Role To Registers"){
        this.AssignNewRoleReg = true;
      }
      // Change -- Aman -- End
    })

    const request = this.userName + '&companyRegGenId=' + this.companyGenId;

    this.service.getService(this.apiConstant.Get_Registration_Details, request).subscribe((res: any) => {
      if (res.httpStatus == "OK") {
        if (this.companyProfile) {
          this.registeredData = res.data.companyRegistered;
          console.log("hiii", this.registeredData);
          const count = res.data.companyRegistered.updateCount;
          console.log("companyRegistered count", count);
//abhi start
         this.isDataLoaded = false;
         this.registeredData.bankAccounts = res.data.bankAccounts || [];//abhinew
this.buildForm();//abhi end 
        } else if (this.othersProfile) {
          this.registeredData = res.data.registered;
          console.log("hii1", this.registeredData);

          // if (res.data.registered.updatedDate != null)
          const count = res.data.registered.updateCount;
          console.log("reg count", count);

          if (
            count === null ||
            (count >= 0 && count <= 4)
          ) {
            this.isDataLoaded1 = true;
            this.buildForm();

          } else {
            this.isDataLoaded1 = false;
            this.viewBuildForm();

          }
        }

      }
    });
  }
  buildForm() {
    this.userForm = this.fb.group({
      // pic: new FormControl(''),
      fullName: [this.registeredData.fullName, [Validators.required]],
      phoneNo: new FormControl('', Validators.required),
      emailId: new FormControl('', Validators.required),
      panNumber: new FormControl(this.registeredData.panNumber, Validators.required),
      aadharNumber: new FormControl(this.registeredData.aadharNumber),
      licenseNumber: new FormControl('', Validators.required),
      licenseValidity: new FormControl('', Validators.required),
     bankName: [''],
ifscCode: [''],
accountNumber: [''],
      gstNumber: new FormControl(this.registeredData.gstNumber, Validators.required),
      state: new FormControl(this.registeredData.state, Validators.required),
      district: new FormControl(this.registeredData.district, Validators.required),
      pinCode: new FormControl(this.registeredData.pinCode, [Validators.required, Validators.pattern(/^\d{6}$/)]),
      landMark: new FormControl(this.registeredData.landMark),
      location: new FormControl(this.registeredData.location, Validators.required),
      companyRegGenId: new FormControl(this.companyGenId),
      userName: new FormControl(this.userName),
      updateFor: new FormControl(this.selectedLink),
   bankAccounts: this.fb.array(
    (this.registeredData?.bankAccounts?.length
        ? this.registeredData.bankAccounts
        : [{
            bankName: this.registeredData?.bankName || '',
            ifscCode: this.registeredData?.ifscCode || '',
            accountNumber: this.registeredData?.accountNumber || ''
        }]
    ).map((bank: any) =>
        this.createBankAccount(
            bank.bankName || '',
            bank.ifscCode || '',
            bank.accountNumber || ''
        )
    )
),
    });
  }

  viewBuildForm() {
    this.userForm = this.fb.group({
      // pic: new FormControl(''),
      fullName: [this.registeredData.fullName],
      phoneNo: [this.registeredData.phoneNo],
      emailId: [this.registeredData.emailId],
      panNumber: [this.registeredData.panNumber],
      aadharNumber: [this.registeredData.aadharNumber],
      licenseNumber: [this.registeredData.licenseNumber],
      licenseValidity: [this.registeredData.licenseValidity],
      bankName: [this.registeredData.bankName],
      ifscCode: [this.registeredData.ifscCode],
      accountNumber: [this.registeredData.accountNumber],
      gstNumber: [this.registeredData.gstNumber],
      state: [this.registeredData.state],
      district: [this.registeredData.district],
      pinCode: [this.registeredData.pinCode],
      landMark: [this.registeredData.landMark],
      location: [this.registeredData.location],
    });
    // this.loadImageFromAPI();
  }

  onStateChange(event: MatSelectChange): void {
    const selectedValue = event.value;

    switch (selectedValue) {
      case "AP":
        this.optionsList = this.AP;
        break;
      case "AR":
        this.optionsList = this.AR;
        break;
      case "AS":
        this.optionsList = this.AS;
        break;
      case "BR":
        this.optionsList = this.BR;
        break;
      case "CT":
        this.optionsList = this.CT;
        break;
      case "GA":
        this.optionsList = this.GA;
        break;
      case "GJ":
        this.optionsList = this.GJ;
        break;
      case "HR":
        this.optionsList = this.HR;
        break;
      case "HP":
        this.optionsList = this.HP;
        break;
      case "JK":
        this.optionsList = this.JK;
        break;
      case "JH":
        this.optionsList = this.JH;
        break;
      case "KA":
        this.optionsList = this.KA;
        break;
      case "KL":
        this.optionsList = this.KL;
        break;
      case "MP":
        this.optionsList = this.MP;
        break;
      case "MH":
        this.optionsList = this.MH;
        break;
      case "MN":
        this.optionsList = this.MN;
        break;
      case "ML":
        this.optionsList = this.ML;
        break;
      case "MZ":
        this.optionsList = this.MZ;
        break;
      case "NL":
        this.optionsList = this.NL;
        break;
      case "OR":
        this.optionsList = this.OR;
        break;
      case "PB":
        this.optionsList = this.PB;
        break;
      case "RJ":
        this.optionsList = this.RJ;
        break;
      case "SK":
        this.optionsList = this.SK;
        break;
      case "TN":
        this.optionsList = this.TN;
        break;
      case "TG":
        this.optionsList = this.TG;
        break;
      case "TR":
        this.optionsList = this.TR;
        break;
      case "UP":
        this.optionsList = this.UP;
        break;
      case "UT":
        this.optionsList = this.UT;
        break;
      case "WB":
        this.optionsList = this.WB;
        break;
      case "AN":
        this.optionsList = this.AN;
        break;
      case "CH":
        this.optionsList = this.CH;
        break;
      case "DN":
        this.optionsList = this.DN;
        break;
      case "DD":
        this.optionsList = this.DD;
        break;
      case "DL":
        this.optionsList = this.DL;
        break;
      case "LD":
        this.optionsList = this.LD;
        break;
      case "PY":
        this.optionsList = this.PY;
        break;
    }
  }


  resetForm() {
    this.userForm.reset();
  }

  onSubmit() {
    if (this.userForm.valid) {
      console.log(this.userForm.value);
      console.log(
  'Bank Accounts:',
  this.userForm.get('bankAccounts')?.value
);

      this.service.postService(this.apiConstant.Upadate_Registration_Details, this.userForm.value)
        .subscribe({
          next: (res: any) => {
            console.log(res);

            // Show popup if status is 200 (OK)
            if (res && res.status === 'OK') {
             //window.alert('Registration details updated successfully!');
              const dialogRef = this.dialog.open(ConfirmDialogComponent, {
                data: {
                  action: 'success',
                  message: `Registration details updated successfully!`
                },
                panelClass: 'custom-dialog-container'
              });
              dialogRef.afterClosed().subscribe(() => {
              location.reload();
          });
              

            } else {
              // Fallback: still show message if no status provided
              //window.alert('Submitted successfully.');
              const dialogRef = this.dialog.open(ConfirmDialogComponent, {
                data: {
                  action: 'success',
                  message: `Registration details updated successfully!`
                },
                panelClass: 'custom-dialog-container'
              });
              dialogRef.afterClosed().subscribe(() => {
              location.reload();
          });

            }
          },
          error: (err) => {
            console.error(err);
            window.alert('An error occurred while submitting.');
          }
        });

    } else {
      console.log('Form is invalid');
      console.log(this.userForm.value);
    }
  }


}
