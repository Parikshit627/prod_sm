import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AsyncValidatorFn, AbstractControl, ValidationErrors, FormControl, FormControlName } from '@angular/forms';
import { MatSelectChange } from '@angular/material/select';
import { ActivatedRoute } from '@angular/router';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { PageEvent } from '@angular/material/paginator';
import { Observable, of } from 'rxjs';
import { map, catchError, debounceTime, switchMap } from 'rxjs/operators';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { HttpParams } from '@angular/common/http';

interface Insurer {
  index: any;
  sr: number;
  abbreviation: string;
  insurer: string;
  gstn: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

interface Workshop {
  sr: number;
  workshop_name: string;
  gstn: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  state_code: string;
}

interface ClaimOffice {
  sr: number;
  insurer_abbreviation: string;
  insurer_name: string;
  office_code: string;
  office_name: string;
  gstn: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  state_code: string;
}

interface UnderwritingOffice {
  sr: number;
  insurer_abbreviation: string;
  insurer_name: string;
  office_code: string;
  office_name: string;
  gstn: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  state_code: string;
}

interface BranchMaster {
  branchGenId: Number;
  branchAbbreviation: string;
  branchName: string;
  contactNumbers: string;
  brancheEmail: string;
  branchAddress: string;
  companyGenId: string;
  state: string;
  district: string;
  pinCode: Number;
  location: string;
  stateCode: string;
}

@Component({
  selector: 'app-master-data',
  templateUrl: './master-data.component.html',
  styleUrls: ['./master-data.component.scss']
})
export class MasterDataComponent implements OnInit {
  @ViewChild('myModal') modal!: ElementRef;

  AP = ["Anantapur", "Chittoor", "East Godavari", "Guntur", "Kadapa", "Krishna", "Kurnool", "Prakasam", "Nellore", "Srikakulam", "Visakhapatnam", "Vizianagaram", "West Godavari"];
  AR = ["Anjaw", "Changlang", "Dibang Valley", "East Kameng", "East Siang", "Kra Daadi", "Kurung Kumey", "Lohit", "Longding", "Lower Dibang Valley", "Lower Subansiri", "Namsai", "Papum Pare", "Siang", "Tawang", "Tirap", "Upper Siang", "Upper Subansiri", "West Kameng", "West Siang", "Itanagar"];
  AS = ["Baksa", "Barpeta", "Biswanath", "Bongaigaon", "Cachar", "Charaideo", "Chirang", "Darrang", "Dhemaji", "Dhubri", "Dibrugarh", "Goalpara", "Golaghat", "Hailakandi", "Hojai", "Jorhat", "Kamrup Metropolitan", "Kamrup (Rural)", "Karbi Anglong", "Karimganj", "Kokrajhar", "Lakhimpur", "Majuli", "Morigaon", "Nagaon", "Nalbari", "Dima Hasao", "Sivasagar", "Sonitpur", "South Salmara Mankachar", "Tinsukia", "Udalguri", "West Karbi Anglong"];
  BR = ["Araria", "Arwal", "Aurangabad", "Banka", "Begusarai", "Bhagalpur", "Bhojpur", "Buxar", "Darbhanga", "East Champaran", "Gaya", "Gopalganj", "Jamui", "Jehanabad", "Kaimur", "Katihar", "Khagaria", "Kishanganj", "Lakhisarai", "Madhepura", "Madhubani", "Munger", "Muzaffarpur", "Nalanda", "Nawada", "Patna", "Purnia", "Rohtas", "Saharsa", "Samastipur", "Saran", "Sheikhpura", "Sheohar", "Sitamarhi", "Siwan", "Supaul", "Vaishali", "West Champaran"];
  CT = ["Balod", "Baloda Bazar", "Balrampur", "Bastar", "Bemetara", "Bijapur", "Bilaspur", "Dantewada", "Dhamtari", "Durg", "Gariaband", "Janjgir Champa", "Jashpur", "Kabirdham", "Kanker", "Kondagaon", "Korba", "Koriya", "Mahasamund", "Mungeli", "Narayanpur", "Raigarh", "Raipur", "Rajnandgaon", "Sukma", "Surajpur", "Surguja"];
  GA = ["North Goa", "South Goa"];
  GJ = ["Ahmedabad", "Amreli", "Anand", "Aravalli", "Banaskantha", "Bharuch", "Bhavnagar", "Botad", "Chhota Udaipur", "Dahod", "Dang", "Devbhoomi Dwarka", "Gandhinagar", "Gir Somnath", "Jamnagar", "Junagadh", "Kheda", "Kutch", "Mahisagar", "Mehsana", "Morbi", "Narmada", "Navsari", "Panchmahal", "Patan", "Porbandar", "Rajkot", "Sabarkantha", "Surat", "Surendranagar", "Tapi", "Vadodara", "Valsad"];
  HR = ["Ambala", "Bhiwani", "Charkhi Dadri", "Faridabad", "Fatehabad", "Gurugram", "Hisar", "Jhajjar", "Jind", "Kaithal", "Karnal", "Kurukshetra", "Mahendragarh", "Mewat", "Palwal", "Panchkula", "Panipat", "Rewari", "Rohtas", "Sirsa", "Sonipat", "Yamunanagar"];
  HP = ["Bilaspur", "Chamba", "Hamirpur", "Kangra", "Kinnaur", "Kullu", "Lahaul Spiti", "Mandi", "Shimla", "Sirmaur", "Solan", "Una"];
  JK = ["Anantnag", "Bandipora", "Baramulla", "Budgam", "Doda", "Ganderbal", "Jammu", "Kargil", "Kathua", "Kishtwar", "Kulgam", "Kupwara", "Leh", "Poonch", "Pulwama", "Rajouri", "Ramban", "Reasi", "Samba", "Shopian", "Srinagar", "Udhampur"];
  JH = ["Bokaro", "Chatra", "Deoghar", "Dhanbad", "Dumka", "East Singhbhum", "Garhwa", "Giridih", "Godda", "Gumla", "Hazaribagh", "Jamtara", "Khunti", "Koderma", "Latehar", "Lohardaga", "Pakur", "Palamu", "Ramgarh", "Ranchi", "Sahebganj", "Seraikela Kharsawan", "Simdega", "West Singhbhum"];
  KA = ["Bagalkot", "Bangalore Rural", "Bangalore Urban", "Belgaum", "Bellary", "Bidar", "Vijayapura", "Chamarajanagar", "Chikkaballapur", "Chikkamagaluru", "Chitradurga", "Dakshina Kannada", "Davanagere", "Dharwad", "Gadag", "Gulbarga", "Hassan", "Haveri", "Kodagu", "Kolar", "Koppal", "Mandya", "Mysore", "Raichur", "Ramanagara", "Shimoga", "Tumkur", "Udupi", "Uttara Kannada", "Yadgir"];
  KL = ["Alappuzha", "Ernakulam", "Idukki", "Kannur", "Kasaragod", "Kollam", "Kottayam", "Kozhikode", "Malappuram", "Palakkad", "Pathanamthitta", "Thiruvananthapuram", "Thrissur", "Wayanad"];
  MP = ["Agar Malwa", "Alirajpur", "Anuppur", "Ashoknagar", "Balaghat", "Barwani", "Betul", "Bhind", "Bhopal", "Burhanpur", "Chhatarpur", "Chhindwara", "Damoh", "Datia", "Dewas", "Dhar", "Dindori", "Guna", "Gwalior", "Harda", "Hoshangabad", "Indore", "Jabalpur", "Jhabua", "Katni", "Khandwa", "Khargone", "Mandla", "Mandsaur", "Morena", "Narsinghpur", "Neemuch", "Panna", "Raisen", "Rajgarh", "Ratlam", "Rewa", "Sagar", "Satna", "Sehore", "Seoni", "Shahdol", "Shajapur", "Sheopur", "Shivpuri", "Sidhi", "Singrauli", "Tikamgarh", "Ujjain", "Umaria", "Vidisha"];
  MH = ["Ahmednagar", "Akola", "Amravati", "Aurangabad", "Beed", "Bhandara", "Buldhana", "Chandrapur", "Dhule", "Gadchiroli", "Gondia", "Hingoli", "Jalgaon", "Jalna", "Kolhapur", "Latur", "Mumbai City", "Mumbai Suburban", "Nagpur", "Nanded", "Nandurbar", "Nashik", "Osmanabad", "Palghar", "Parbhani", "Pune", "Raigad", "Ratnagiri", "Sangli", "Satara", "Sindhudurg", "Solapur", "Thane", "Wardha", "Washim", "Yavatmal"];
  MN = ["Bishnupur", "Chandel", "Churachandpur", "Imphal East", "Imphal West", "Jiribam", "Kakching", "Kamjong", "Kangpokpi", "Noney", "Pherzawl", "Senapati", "Tamenglong", "Tengnoupal", "Thoubal", "Ukhrul"];
  ML = ["East Garo Hills", "East Jaintia Hills", "East Khasi Hills", "North Garo Hills", "Ri Bhoi", "South Garo Hills", "South West Garo Hills", "South West Khasi Hills", "West Garo Hills", "West Jaintia Hills", "West Khasi Hills"];
  MZ = ["Aizawl", "Champhai", "Kolasib", "Lawngtlai", "Lunglei", "Mamit", "Saiha", "Serchhip"];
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

  stateMapObj: { [key: string]: string } = {
    'AN': 'Andaman and Nicobar Islands',
    'AP': 'Andhra Pradesh',
    'AR': 'Arunachal Pradesh',
    'AS': 'Assam',
    'BR': 'Bihar',
    'CH': 'Chandigarh',
    'CT': 'Chhattisgarh',
    'DN': 'Dadra and Nagar Haveli',
    'DD': 'Daman and Diu',
    'DL': 'Delhi',
    'GA': 'Goa',
    'GJ': 'Gujarat',
    'HR': 'Haryana',
    'HP': 'Himachal Pradesh',
    'JK': 'Jammu and Kashmir',
    'JH': 'Jharkhand',
    'KA': 'Karnataka',
    'KL': 'Kerala',
    'LA': 'Ladakh',
    'LD': 'Lakshadweep',
    'MP': 'Madhya Pradesh',
    'MH': 'Maharashtra',
    'MN': 'Manipur',
    'ML': 'Meghalaya',
    'MZ': 'Mizoram',
    'NL': 'Nagaland',
    'OR': 'Odisha',
    'PY': 'Puducherry',
    'PB': 'Punjab',
    'RJ': 'Rajasthan',
    'SK': 'Sikkim',
    'TN': 'Tamil Nadu',
    'TG': 'Telangana',
    'TR': 'Tripura',
    'UP': 'Uttar Pradesh',
    'UT': 'Uttarakhand',
    'WB': 'West Bengal'
  };

  optionsList: string[] = [];
  masterDataType: string = 'Under Writing Office';
  masterData!: FormGroup;
  branchForm!: FormGroup;
  selectedLink: string | null = null;
  viewWorkshop: boolean = false;
  viewInsurer: boolean = false;
  viewBranch: boolean = false;
  claim: boolean = false;
  underwriting: boolean = false;
  apiConstant = API_PATH;
  insurerDetails: Insurer[] = [];
  workshopDetails: Workshop[] = [];
  claimOfficeDetails: ClaimOffice[] = [];
  underWrittingDetails: UnderwritingOffice[] = [];
  paginatedInsurerDetails: Insurer[] = [];
  paginatedWorkshopDetails: Workshop[] = [];
  paginatedClaimOfficeDetails: ClaimOffice[] = [];
  paginatedUnderWrittingDetails: UnderwritingOffice[] = [];
  filteredInsurers: Insurer[] = [];
  insureName: string = '';
  searchText: string = '';
  workshopSearchText: string = '';
  claimSearchText: string = '';
  underwritingSearchText: string = '';
  editIndex: number = -1;
  editWorkshopIndex: number = -1;
  editClaimIndex: number = -1;
  editUnderwritingIndex: number = -1;
  pageSize: number = 5;
  pageIndex: number = 0;
  companyGenId: string | null = null;
  branchMasterDetails: BranchMaster[] = [];
  paginatedBranchDetails: BranchMaster[] = [];
  branchSearchText: string = '';
  editBranchIndex: number = -1;
  duplicateErrorMessage: any;
  isDuplicate: boolean = false;
  duplicateNameMessage: any;
  duplicateCodeMessage: any;

  constructor(private fb: FormBuilder, private service: CommonService, private route: ActivatedRoute, private dialog: MatDialog
  ) { }

  ngOnInit() {
    this.companyGenId = localStorage.getItem('companyGenId');
    this.route.queryParams.subscribe(params => {
      this.selectedLink = params['selected'];
      if (this.selectedLink === 'Add Workshop') {
        this.viewWorkshop = true;
      } else if (this.selectedLink === 'Add Insurer Data') {
        this.viewInsurer = true;
      } else if (this.selectedLink === 'Add Claim Processing Office') {
        this.claim = true;
      } else if (this.selectedLink === 'Add Under Writing Office') {
        this.underwriting = true;
      } else if (this.selectedLink === 'Add Branch') {
        this.viewBranch = true;
      }
    });

    this.buildForm();
    this.buildBranchForm();

    const mockEvent = { target: { value: '' } };
    this.fetchInsurerData(mockEvent);
    this.fetchWorkshopData(mockEvent);
    this.fetchClaimData(mockEvent);
    this.fetchUnderwrittingData(mockEvent);
    this.fetchAllBranch(mockEvent);
  }

  // Async validator for insurerAbbreviation
  //   checkDuplicateAbbreviation(): AsyncValidatorFn {
  //     return (control: AbstractControl): Observable<ValidationErrors | null> => {
  //       if (!control.value || control.value.trim() === '') {
  //         return of(null);
  //       }

  //       const abbreviation = control.value.trim();
  //       const apiUrl = `${this.apiConstant.Check_Duplicate_Insure_Details}?abbreviation=${encodeURIComponent(abbreviation)}`;

  //       return this.service.getService(apiUrl, '').pipe(
  //         debounceTime(300), // Wait 300ms after user stops typing
  //         switchMap(() =>
  //           this.service.getService(apiUrl, '').pipe(
  //             map((res: any) => {
  //               if (res.httpStatus === 'CONFLICT' && res.message.startsWith('Duplicate Found')) {
  //                 return { duplicate: { message: res.message } }; // Set error with API message
  //               }
  //               return null;
  //             }),
  //             catchError(() => of(null)) // Handle errors gracefully
  //           )
  //         )
  //       );
  //     };
  //   }



  //   // Async validator for insurerName
  //  checkDuplicateInsurerName(): AsyncValidatorFn {
  //   return (control: AbstractControl): Observable<ValidationErrors | null> => {
  //     if (!control.value || control.value.trim() === '') {
  //       return of(null);
  //     }

  //     const insurerName = control.value.trim();
  //     const apiUrl = `${this.apiConstant.Check_Duplicate_Insure_Details}insurer=${encodeURIComponent(insurerName)}`;

  //    return this.service.getService(apiUrl, '').pipe(
  //         debounceTime(300), // Wait 300ms after user stops typing
  //         switchMap(() =>
  //           this.service.getService(apiUrl, '').pipe(
  //             map((res: any) => {
  //               if (res.httpStatus === 'CONFLICT' && res.message.startsWith('Duplicate Found')) {
  //                 return { duplicate: { message: res.message } }; // Set error with API message
  //               }
  //               return null;
  //             }),
  //             catchError(() => of(null)) // Handle errors gracefully
  //           )
  //         )
  //       );
  //   };
  // }

  buildBranchForm() {
    this.branchForm = this.fb.group({
      branchAbbreviation: ['', [Validators.required]],
      branchName: ['', [Validators.required]],
      contactNumbers: ['', [Validators.required]],
      brancheEmail: ['', [Validators.required, Validators.email]],
      branchAddress: [''],
      companyGenId: [''],
      state: ['', [Validators.required]],
      district: ['', [Validators.required]],
      pinCode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
      landMark: [''],
      location: ['', [Validators.required]],
      stateCode: ['', [Validators.required, Validators.pattern(/^\d{2}$/)]]
    });
  }

  buildForm() {
    this.masterData = this.fb.group({
      pic: [''],
      insurerAbbreviation: ['', [Validators.required]],
      insurerName: [''],
      officeCode: [''],
      officeName: [''],
      contactNumbers: [''],
      emailId: [''],
      panNumber: [''],
      aadharNumber: [''],
      bankName: [''],
      ifscCode: [''],
      accountNumber: [''],
      gstNumber: [''],
      state: ['', [Validators.required]],
      district: ['', [Validators.required]],
      pinCode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
      landMark: [''],
      location: [''],
      stateCode: [''],
      save_for: [this.selectedLink]
    });

    switch (this.selectedLink) {
      case 'Add Workshop':
        this.masterData.get('officeName')?.setValidators([Validators.required]);
        this.masterData.get('officeCode')?.clearValidators();
        // this.masterData.get('panNumber')?.setValidators([Validators.required]);
        // this.masterData.get('aadharNumber')?.setValidators([Validators.required, Validators.pattern(/^\d{12}$/)]);
        // this.masterData.get('bankName')?.setValidators([Validators.required]);
        // this.masterData.get('ifscCode')?.setValidators([Validators.required]);
        // this.masterData.get('accountNumber')?.setValidators([Validators.required]);
        // Clear validators for insurerAbbreviation and insurerName
        this.masterData.get('insurerAbbreviation')?.clearValidators();
        this.masterData.get('insurerName')?.clearValidators();
        break;
      case 'Add Insurer Data':
        this.masterData.get('insurerAbbreviation')?.setValidators([Validators.required]);
        this.masterData.get('insurerName')?.setValidators([Validators.required]);
        break;
      case 'Add Claim Processing Office':
      case 'Add Under Writing Office':
        this.masterData.get('insurerAbbreviation')?.setValidators([Validators.required]);
        this.masterData.get('insurerName')?.setValidators([Validators.required,]);
        this.masterData.get('officeCode')?.setValidators([Validators.required]);
        this.masterData.get('officeName')?.setValidators([Validators.required]);
        break;
    }

    // Update validators for all controls
    Object.keys(this.masterData.controls).forEach(key => {
      this.masterData.get(key)?.updateValueAndValidity();
    });

  }

  onPageChange(event: PageEvent, type: string) {
    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
    const startIndex = event.pageIndex * event.pageSize;
    const endIndex = startIndex + event.pageSize;

    if (type === 'insurer') {
      this.paginatedInsurerDetails = this.insurerDetails
        .map((item, index) => ({ ...item, index }))
        .slice(startIndex, endIndex);
    } else if (type === 'workshop') {
      this.paginatedWorkshopDetails = this.workshopDetails
        .map((item, index) => ({ ...item, index }))
        .slice(startIndex, endIndex);
    } else if (type === 'claim') {
      this.paginatedClaimOfficeDetails = this.claimOfficeDetails
        .map((item, index) => ({ ...item, index }))
        .slice(startIndex, endIndex);
    } else if (type === 'underwriting') {
      this.paginatedUnderWrittingDetails = this.underWrittingDetails
        .map((item, index) => ({ ...item, index }))
        .slice(startIndex, endIndex);
    } else if (type === 'branch') {
      this.paginatedBranchDetails = this.branchMasterDetails
        .map((item, index) => ({ ...item, index }))
        .slice(startIndex, endIndex);
    }
  }

  fetchInsurerData(event: any): void {
    const abbreviation = event.target.value || '';
    this.searchText = abbreviation;
    this.service.getService(this.apiConstant.Basic_Abbreviation, abbreviation).subscribe(
      (res: any) => {
        if (res.httpStatus === 'OK') {
          this.insurerDetails = res.data;
          this.paginatedInsurerDetails = this.insurerDetails
            .map((item: Insurer, index: number) => ({ ...item, index }))
            .slice(0, this.pageSize);
        } else {
          this.insurerDetails = [];
          this.paginatedInsurerDetails = [];
          // alert('No insurer data found.');
          this.openConfirmationPopup('warning', 'No insurer data found.');
        }
      },
      (error: any) => {
        console.error('Error fetching insurer data:', error);
        this.insurerDetails = [];
        this.paginatedInsurerDetails = [];
        // alert('Error fetching insurer data.');
        this.openConfirmationPopup('error', 'Error fetching insurer data.');

      }
    );
  }

  fetchWorkshopData(event: any): void {
    const searchText = event.target.value || '';
    this.workshopSearchText = searchText;
    this.service.getService(this.apiConstant.Workshop_Details, searchText).subscribe(
      (res: any) => {
        if (res.httpStatus === 'OK') {
          this.workshopDetails = res.data;
          this.paginatedWorkshopDetails = this.workshopDetails
            .map((item: Workshop, index: number) => ({ ...item, index }))
            .slice(0, this.pageSize);
        } else {
          this.workshopDetails = [];
          this.paginatedWorkshopDetails = [];
          // alert('No workshop data found.');
          this.openConfirmationPopup('warning', 'No workshop data found.');


        }
      },
      (error: any) => {
        console.error('Error fetching workshop data:', error);
        this.workshopDetails = [];
        this.paginatedWorkshopDetails = [];
        // alert('Error fetching workshop data.');
        this.openConfirmationPopup('warning', 'Error fetching workshop data.');
      }
    );
  }

  fetchClaimData(event: any): void {
    const searchText = event.target.value || '';
    this.claimSearchText = searchText;
    this.service.getService(this.apiConstant.Basic_Office_Code, searchText).subscribe(
      (res: any) => {
        if (res.httpStatus === 'OK') {
          this.claimOfficeDetails = res.data;
          this.paginatedClaimOfficeDetails = this.claimOfficeDetails
            .map((item: ClaimOffice, index: number) => ({ ...item, index }))
            .slice(0, this.pageSize);
        } else {
          this.claimOfficeDetails = [];
          this.paginatedClaimOfficeDetails = [];
          // alert('No claim office data found.');
          this.openConfirmationPopup('warning', 'No claim office data found.');

        }
      },
      (error: any) => {
        console.error('Error fetching claim office data:', error);
        this.claimOfficeDetails = [];
        this.paginatedClaimOfficeDetails = [];
        // alert('Error fetching claim office data.');
        this.openConfirmationPopup('error', 'Error fetching claim office data.');
      }
    );
  }

  fetchUnderwrittingData(event: any): void {
    const searchText = event.target.value || '';
    this.underwritingSearchText = searchText;
    this.service.getService(this.apiConstant.Basic_Underwritting_Office_Code, searchText).subscribe(
      (res: any) => {
        if (res.httpStatus === 'OK') {
          this.underWrittingDetails = res.data;
          console.log("Update Response", res);
          this.paginatedUnderWrittingDetails = this.underWrittingDetails
            .map((item: UnderwritingOffice, index: number) => ({ ...item, index }))
            .slice(0, this.pageSize);
        } else {
          this.underWrittingDetails = [];
          this.paginatedUnderWrittingDetails = [];
          // alert('No underwriting office data found.');
          this.openConfirmationPopup('warning', 'No underwriting office data found.');
        }
      },
      (error: any) => {
        console.error('Error fetching underwriting office data:', error);
        this.underWrittingDetails = [];
        this.paginatedUnderWrittingDetails = [];
        alert('Error fetching underwriting office data.');
        this.openConfirmationPopup('error', 'Error fetching underwriting office data.');

      }
    );
  }

  fetchInsurerAbbreviationData(value: string): void {
    if (!value || value.trim() === '') {
      this.filteredInsurers = [];
      return;
    }

    const params: { abbreviation?: string; insurer?: string } = { abbreviation: value };
    const insurerName = this.masterData.get('insurerName')?.value?.trim();
    if (insurerName) {
      params.insurer = insurerName;
    }

    this.service.getService(this.apiConstant.Basic_Abbreviation, value).subscribe(
      (res: any) => {
        if (res.httpStatus === 'OK') {
          this.filteredInsurers = res.data;
          console.log(this.filteredInsurers);

        } else {
          this.filteredInsurers = [];
          this.openConfirmationPopup('warning', 'No insurer data found.');
        }
      },
      (error: any) => {
        console.error('Error fetching insurer data:', error);
        this.filteredInsurers = [];
        this.openConfirmationPopup('error', 'Error fetching insurer data.');

      }
    );

    this.checkDuplicate(params).subscribe(
      (errors: ValidationErrors | null) => {
        if (!errors) {
          this.filteredInsurers = []; // Fetch suggestions if needed
          // Optionally call a different API for autocomplete suggestions

        } else {
          this.filteredInsurers = [];
        }
      },
      (error: any) => {
        console.error('Error during API call:', error);
        this.filteredInsurers = [];
        this.openConfirmationPopup('error', 'Something went wrong with the API call.');
      }
    );
  }

  fetchAllBranch(event: any): void {
    const searchText = event.target.value || '';
    this.branchSearchText = searchText;
    const request = `${this.companyGenId}&branchName=${searchText}`;
    this.service.getService(this.apiConstant.Get_Branch_Details, request).subscribe(
      (res: any) => {
        if (res.httpStatus === 'OK') {
          this.branchMasterDetails = res.data;
          this.paginatedBranchDetails = this.branchMasterDetails
            .map((item: BranchMaster, index: number) => ({ ...item, index }))
            .slice(0, this.pageSize);
        } else {
          this.branchMasterDetails = [];
          this.paginatedBranchDetails = [];
          // alert('No Branch Master data found.');
          this.openConfirmationPopup('warning', 'No Branch Master data found.');

        }
      },
      (error: any) => {
        console.error('Error fetching Branch Master data:', error);
        this.branchMasterDetails = [];
        this.paginatedBranchDetails = [];
        // alert('Error fetching Branch Master data.');
        this.openConfirmationPopup('error', 'Error fetching Branch Master data.');

      }
    );
  }

  updateInsurerData(index: number): void {
    const formData = this.insurerDetails[index];
    const json = {
      sr: formData.sr,
      insurerAbbreviation: formData.abbreviation,
      insurerName: formData.insurer,
      gstNumber: formData.gstn,
      state: formData.state,
      district: formData.city,
      pinCode: formData.pincode,
      location: formData.address,
      save_for: 'Add Insurer Data'
    };
    this.service.postService(this.apiConstant.Update_Insurer_Data, json).subscribe(
      (res: any) => {
        if (res.httpStatus === 'OK') {
          //  this.insurerDetails = res.data;
          this.insurerDetails[index] = {
            ...this.insurerDetails[index],
            ...json
          };
          this.paginatedInsurerDetails = this.insurerDetails
            .map((item: Insurer, index: number) => ({ ...item, index }))
            .slice(this.pageIndex * this.pageSize, (this.pageIndex + 1) * this.pageSize);
          this.openConfirmationPopup('success', 'Data saved successfully.');
          this.editIndex = -1;
        } else {
          this.openConfirmationPopup('error', 'Something went wrong with the API call.');
        }
      },
      (error: any) => {
        console.error('Error updating insurer data:', error);
        this.openConfirmationPopup('error', 'Something went wrong with Error updating insurer data.');
        // alert('Error updating insurer data.');
      }
    );
  }
  openConfirmationPopup(action: string, message: string): void {
    this.dialog.open(ConfirmDialogComponent, {
      data: {
        action: action,
        message: message,
      },
      panelClass: 'custom-dialog-container'
    });
  }

  updateWorkshop(index: number): void {
    const formData = this.workshopDetails[index];
    const json = {
      sr: formData.sr,
      officeName: formData.workshop_name,
      gstNumber: formData.gstn,
      state: formData.state,
      district: formData.city,
      pinCode: formData.pincode,
      location: formData.address,
      stateCode: formData.state_code,
      save_for: 'Add Workshop'
    };
    this.service.postService(this.apiConstant.Update_Workshop, json).subscribe(
      (res: any) => {
        if (res.httpStatus === 'OK') {
          //  this.workshopDetails = res.data;
          this.workshopDetails[index] = {
            ...this.workshopDetails[index],
            ...json
          };
          this.paginatedWorkshopDetails = this.workshopDetails
            .map((item: Workshop, index: number) => ({ ...item, index }))
            .slice(this.pageIndex * this.pageSize, (this.pageIndex + 1) * this.pageSize);
          this.openConfirmationPopup('success', 'Data saved successfully.');
          this.editWorkshopIndex = -1;
        } else {
          // alert('Issues with API.');
          this.openConfirmationPopup('error', 'Issues with API.');

        }
      },
      (error: any) => {
        console.error('Error updating workshop data:', error);
        // alert('Error updating workshop data.');
        this.openConfirmationPopup('error', 'Error updating workshop data.');

      }
    );
  }

  updateClaim(index: number): void {
    const formData = this.claimOfficeDetails[index];
    const json = {
      sr: formData.sr,
      insurerAbbreviation: formData.insurer_abbreviation,
      insurerName: formData.insurer_name,
      officeCode: formData.office_code,
      officeName: formData.office_name,
      gstNumber: formData.gstn,
      state: formData.state,
      district: formData.city,
      pinCode: formData.pincode,
      location: formData.address,
      stateCode: formData.state_code,
      save_for: 'Add Claim Processing Office'
    };
    this.service.postService(this.apiConstant.Update_Claim_Processing, json).subscribe(
      (res: any) => {
        if (res.httpStatus === 'OK') {
          // Update only the edited row in the UI
          this.claimOfficeDetails[index] = {
            ...this.claimOfficeDetails[index],
            insurer_abbreviation: json.insurerAbbreviation,
            insurer_name: json.insurerName,
            office_code: json.officeCode,
            office_name: json.officeName,
            gstn: json.gstNumber,
            state: json.state,
            city: json.district,
            pincode: json.pinCode,
            address: json.location,
            state_code: json.stateCode
          };
          // Refresh paginated data
          this.paginatedClaimOfficeDetails = this.claimOfficeDetails
            .map((item: ClaimOffice, index: number) => ({
              ...item,
              index
            }))
            .slice(
              this.pageIndex * this.pageSize,
              (this.pageIndex + 1) * this.pageSize);
          this.openConfirmationPopup('success', 'Data updated successfully.');
          this.editClaimIndex = -1;
        } else {
          this.openConfirmationPopup('error', 'Issues with API.');
        }
      },
      (error: any) => {
        console.error('Error updating claim office data:', error);
        // alert('Error updating claim office data.');
        this.openConfirmationPopup('error', 'Error updating claim office data.');
      }
    );
  }

  updateUnderwriting(index: number): void {
    const formData = this.underWrittingDetails[index];
    const json = {
      sr: formData.sr,
      insurerAbbreviation: formData.insurer_abbreviation,
      insurerName: formData.insurer_name,
      officeCode: formData.office_code,
      officeName: formData.office_name,
      gstNumber: formData.gstn,
      state: formData.state,
      district: formData.city,
      pinCode: formData.pincode,
      location: formData.address,
      stateCode: formData.state_code,
      save_for: 'Add Under Writing Office'
    };
    this.service.postService(this.apiConstant.Update_Underwritting_Office, json).subscribe(
      (res: any) => {
        if (res.httpStatus === 'OK') {
          // Update only the edited row
          this.underWrittingDetails[index] = {
            ...this.underWrittingDetails[index],
            insurer_abbreviation: json.insurerAbbreviation,
            insurer_name: json.insurerName,
            office_code: json.officeCode,
            office_name: json.officeName,
            gstn: json.gstNumber,
            state: json.state,
            city: json.district,
            pincode: json.pinCode,
            address: json.location,
            state_code: json.stateCode
          };
          this.paginatedUnderWrittingDetails = this.underWrittingDetails
            .map((item: UnderwritingOffice, index: number) => ({
              ...item,
              index
            }))
            .slice(
              this.pageIndex * this.pageSize,
              (this.pageIndex + 1) * this.pageSize
            );
          this.openConfirmationPopup('success', 'Data updated successfully.');
          this.editUnderwritingIndex = -1;
        } else {
          // alert('Issues with API.');
          this.openConfirmationPopup('error', 'Issues with API');
        }
      },
      (error: any) => {
        console.error('Error updating underwriting office data:', error);
        // alert('Error updating underwriting office data.');
        this.openConfirmationPopup('error', 'Error updating underwriting office data.');
      }
    );
  }

  updateBranch(index: number): void {
    const formData = this.branchMasterDetails[index];
    const json = {
      branchGenId: formData.branchGenId,
      branchAbbreviation: formData.branchAbbreviation,
      branchName: formData.branchName,
      contactNumbers: formData.contactNumbers,
      brancheEmail: formData.brancheEmail,
      branchAddress: formData.branchAddress,
      companyGenId: formData.companyGenId,
      state: formData.state,
      district: formData.district,
      pinCode: formData.pinCode,
      location: formData.location,
      stateCode: formData.stateCode
    };
    this.service.postService(this.apiConstant.Update_Branch_Details, json).subscribe(
      (res: any) => {
        if (res.httpStatus === 'OK') {
          this.branchMasterDetails = res.data;
          this.paginatedBranchDetails = this.branchMasterDetails
            .map((item: BranchMaster, index: number) => ({ ...item, index }))
            .slice(this.pageIndex * this.pageSize, (this.pageIndex + 1) * this.pageSize);
          this.openConfirmationPopup('success', 'Data saved successfully.');
          this.editBranchIndex = -1;
        } else {
          alert('Issues with API.');
        }
      },
      (error: any) => {
        console.error('Error updating branch data:', error);
        alert('Error updating branch data.');
      }
    );
  }

  onMasterDataChange(value: string): void {
    this.masterDataType = value;
  }

  onStateChange(event: MatSelectChange): void {
    const selectedValue = event.value;
    this.optionsList = [];
    switch (selectedValue) {
      case 'AP': this.optionsList = this.AP; break;
      case 'AR': this.optionsList = this.AR; break;
      case 'AS': this.optionsList = this.AS; break;
      case 'BR': this.optionsList = this.BR; break;
      case 'CT': this.optionsList = this.CT; break;
      case 'GA': this.optionsList = this.GA; break;
      case 'GJ': this.optionsList = this.GJ; break;
      case 'HR': this.optionsList = this.HR; break;
      case 'HP': this.optionsList = this.HP; break;
      case 'JK': this.optionsList = this.JK; break;
      case 'JH': this.optionsList = this.JH; break;
      case 'KA': this.optionsList = this.KA; break;
      case 'KL': this.optionsList = this.KL; break;
      case 'MP': this.optionsList = this.MP; break;
      case 'MH': this.optionsList = this.MH; break;
      case 'MN': this.optionsList = this.MN; break;
      case 'ML': this.optionsList = this.ML; break;
      case 'MZ': this.optionsList = this.MZ; break;
      case 'NL': this.optionsList = this.NL; break;
      case 'OR': this.optionsList = this.OR; break;
      case 'PB': this.optionsList = this.PB; break;
      case 'RJ': this.optionsList = this.RJ; break;
      case 'SK': this.optionsList = this.SK; break;
      case 'TN': this.optionsList = this.TN; break;
      case 'TG': this.optionsList = this.TG; break;
      case 'TR': this.optionsList = this.TR; break;
      case 'UP': this.optionsList = this.UP; break;
      case 'UT': this.optionsList = this.UT; break;
      case 'WB': this.optionsList = this.WB; break;
      case 'AN': this.optionsList = this.AN; break;
      case 'CH': this.optionsList = this.CH; break;
      case 'DN': this.optionsList = this.DN; break;
      case 'DD': this.optionsList = this.DD; break;
      case 'DL': this.optionsList = this.DL; break;
      case 'LD': this.optionsList = this.LD; break;
      case 'PY': this.optionsList = this.PY; break;
    }
  }

  onAbbreviationInput(event: any): void {
    const abbreviation = event.target.value;
    if (abbreviation) {
      this.fetchInsurerAbbreviationData(abbreviation);
    } else {
      this.filteredInsurers = [];
    }
  }

  onInsurerNameInput(event: any): void {
    const insurerName = event.target.value;
    if (insurerName) {
      this.fetchInsurerAbbreviationData(insurerName);
    } else {
      this.filteredInsurers = [];
    }
  }

  onAbbreviationSelected(event: any): void {
    const selectedAbbreviation = event.option.value;
    const selectedInsurer = this.filteredInsurers.find(
      (insurer) => insurer.abbreviation === selectedAbbreviation
    );
    if (selectedInsurer) {
      this.insureName = selectedInsurer.insurer;
      this.masterData.get('insurerName')?.setValue(this.insureName);
    }
  }

  resetForm() {
    this.masterData.reset();
    this.branchForm.reset();
    this.masterData.get('save_for')?.setValue(this.selectedLink);
  }

  onSubmit() {
    if (this.masterData.valid) {
      this.service.postService(this.apiConstant.Save_Master_Data, this.masterData.value).subscribe(
        (res: any) => {
          if (res.httpStatus === 'OK') {
            this.openConfirmationPopup('success', 'Data saved successfully.');
            this.resetForm();
            const mockEvent = { target: { value: '' } };
            this.fetchInsurerData(mockEvent);
            this.fetchWorkshopData(mockEvent);
            this.fetchClaimData(mockEvent);
            this.fetchUnderwrittingData(mockEvent);
          } else {
            // alert('Data not saved.');
            this.openConfirmationPopup('warning', 'Data not saved..');
          }
        },
        (error: any) => {
          console.error('Error saving data:', error);
          this.openConfirmationPopup('error', 'Failed to save data. Please try again.');
        }
      );
    } else {
      console.log('Form is invalid. Errors:', this.masterData.errors);
      const errorMessages: string[] = [];
      Object.keys(this.masterData.controls).forEach(key => {
        const controlErrors = this.masterData.get(key)?.errors;
        if (controlErrors) {
          if (controlErrors['required']) {
            errorMessages.push(`${key} is required.`);
          }
          if (controlErrors['pattern']) {
            errorMessages.push(`${key} has an invalid format.`);
          }
          if (controlErrors['email']) {
            errorMessages.push(`${key} must be a valid email address.`);
          }
          if (controlErrors['duplicate']) {
            errorMessages.push(controlErrors['duplicate'].message);
          }
        }

      });
      alert('Please correct the following errors:\n' + errorMessages.join('\n'));
    }
  }
  onBranchSubmit() {
    if (this.branchForm.valid) {
      const address = `${this.branchForm.get('location')?.value || ''} ` +
        `${this.branchForm.get('district')?.value || ''}, ` +
        `${this.stateMapObj[this.branchForm.get('state')?.value || '']}-${this.branchForm.get('pinCode')?.value || ''}`;
      this.branchForm.get('branchAddress')?.setValue(address);
      this.branchForm.get('companyGenId')?.setValue(this.companyGenId);
      this.branchForm.get('state')?.setValue(this.stateMapObj[this.branchForm.get('state')?.value || '']);
      this.service.postService(this.apiConstant.Save_Branch_Details, this.branchForm.value).subscribe(
        (res: any) => {
          if (res.httpStatus === 'OK') {
            this.openConfirmationPopup('success', 'Data saved successfully.');
            this.resetForm();
          } else {
            // alert('Data not saved.');
            this.openConfirmationPopup('warning', 'Data not saved');
          }
        },
        (error: any) => {
          console.error('Error saving data:', error);
          this.openConfirmationPopup('error', 'Failed to save data. Please try again.');
        }
      );
    } else {
      console.log('Form is invalid. Errors:', this.branchForm.errors);
      Object.keys(this.branchForm.controls).forEach(key => {
        const controlErrors = this.branchForm.get(key)?.errors;
        if (controlErrors) {
          console.log(`Field: ${key}, Errors:`, controlErrors);
        }
      });
      // alert('Please fill all required fields correctly.');
      this.openConfirmationPopup('warning', 'Please fill all required fields correctly.');
    }
  }

  saveInsurer(index: number) {
    this.updateInsurerData(index);
  }

  saveWorkshop(index: number) {
    this.updateWorkshop(index);
  }

  saveClaim(index: number) {
    this.updateClaim(index);
  }

  saveUnderwriting(index: number) {
    this.updateUnderwriting(index);
  }

  private checkDuplicate(params: { abbreviation?: string; insurer?: string }): Observable<any> {
    if (!params.abbreviation && !params.insurer) {
      return of(null);
    }

    const queryParams = [];
    if (params.abbreviation) {
      queryParams.push(`abbreviation=${encodeURIComponent(params.abbreviation)}`);
    }
    if (params.insurer) {
      queryParams.push(`insurer=${encodeURIComponent(params.insurer)}`);
    }
    const apiUrl = `${this.apiConstant.Check_Duplicate_Insure_Details}?${queryParams.join('&')}`;

    return this.service.getService(apiUrl, '').pipe(
      map((res: any) => res),
      catchError(() => {
        this.openConfirmationPopup('error', 'Error checking for duplicates. Please try again.');
        return of(null);
      })
    );
  }

  checkDuplicateAbbreviation(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value || control.value.trim() === '') {
        return of(null);
      }

      const abbreviation = control.value.trim();
      const insurerName = this.masterData.get('insurerName')?.value?.trim() || '';

      return of(null).pipe(
        debounceTime(300),
        switchMap(() => this.checkDuplicate({ abbreviation, insurer: insurerName }).pipe(
          map((res: any) => {
            if (res?.httpStatus === 'CONFLICT') {
              return { duplicate: { message: res.message } };
            } else if (res?.httpStatus === 'BAD_REQUEST') {
              return { duplicate: { message: res.message } };
            }
            return null;
          })
        ))
      );
    };
  }

  checkDuplicateInsurerName(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value || control.value.trim() === '') {
        return of(null);
      }

      const insurerName = control.value.trim();
      const abbreviation = this.masterData.get('insurerAbbreviation')?.value?.trim() || '';

      return of(null).pipe(
        debounceTime(300),
        switchMap(() => this.checkDuplicate({ abbreviation, insurer: insurerName }).pipe(
          map((res: any) => {
            if (res?.httpStatus === 'CONFLICT') {
              return { duplicate: { message: res.message } };
            } else if (res?.httpStatus === 'BAD_REQUEST') {
              return { duplicate: { message: res.message } };
            }
            return null;
          })
        ))
      );
    };
  }

  onInsurerNameBlur(event: any): void {
    const insurerName = event.target.value?.trim();
    const abbreviation = this.masterData.get('insurerAbbreviation')?.value?.trim() || '';
    if (!insurerName) {
      this.masterData.get('insurerName')?.setErrors(null);
      return;
    }

    this.masterData.get('insurerName')?.markAsPending();
    this.checkDuplicate({ abbreviation, insurer: insurerName }).subscribe(
      (res: any) => {
        if (res?.httpStatus === 'CONFLICT') {
          this.masterData.get('insurerName')?.setErrors({
            duplicate: { message: res.message }
          });
        } else {
          this.masterData.get('insurerName')?.setErrors(null);
        }
      }
    );
  }
  onAbbreviationBlur(event: any): void {
    const abbreviation = event.target.value?.trim();
    const insurerName = this.masterData.get('insurerName')?.value?.trim() || '';
    if (!abbreviation) {
      this.masterData.get('insurerAbbreviation')?.setErrors(null);
      return;
    }

    this.masterData.get('insurerAbbreviation')?.markAsPending();
    this.checkDuplicate({ abbreviation, insurer: insurerName }).subscribe(
      (res: any) => {
        if (res?.httpStatus === 'CONFLICT') {
          this.masterData.get('insurerAbbreviation')?.setErrors({
            duplicate: { message: res.message }
          });
        } else {
          this.masterData.get('insurerAbbreviation')?.setErrors(null);
        }
      }
    );
  }


  // or true depending on context
  // Define in the component

  Check_Duplicate_Claim_Processing_Office = this.apiConstant.Check_Duplicate_Claim_Processing_Office;
  Check_Duplicate_Underwriting_Office = this.apiConstant.Check_Duplicate_Underwriting_Office;

  // Called on keyup in Office Code or Office Name
  onFieldKeyup(fieldName: 'code' | 'name') {
    const code = this.masterData.get('officeCode')?.value;
    const name = this.masterData.get('officeName')?.value;

    if (fieldName === 'code' && code?.length >= 3) {
      this.checkDuplicateOffice('code', code);
    }

    if (fieldName === 'name' && name?.length >= 3) {
      this.checkDuplicateOffice('name', name);
    }
  }

  checkDuplicateOffice(fieldType: 'code' | 'name', value: string) {
    let apiUrl = '';

    if (this.claim) {
      apiUrl = this.Check_Duplicate_Claim_Processing_Office;
    } else if (this.underwriting) {
      apiUrl = this.Check_Duplicate_Underwriting_Office;
    }

    let params = new HttpParams();

    if (fieldType === 'code') {
      params = params.set(
        this.claim ? 'claimProcessingOfficeCode' : 'underwritingOfficeCode',
        value
      );
    } else if (fieldType === 'name') {
      params = params.set(
        this.claim ? 'claimProcessingOfficeName' : 'underwritingOfficeName',
        value
      );
    }

    this.service.getService1(apiUrl, { params }).subscribe((response: any) => {
      if (fieldType === 'code') {
        this.duplicateCodeMessage = '';
        this.masterData.get('officeCode')?.setErrors(null);
      } else {
        this.duplicateNameMessage = '';
        this.masterData.get('officeName')?.setErrors(null);
      }

      if (response?.httpStatus === 'CONFLICT') {
        const message = response.message || '';
        if (fieldType === 'code') {
          this.duplicateCodeMessage = message;
          this.masterData.get('officeCode')?.setErrors({ duplicate: true });
        } else {
          this.duplicateNameMessage = message;
          this.masterData.get('officeName')?.setErrors({ duplicate: true });
        }
      }
    });
  }





}