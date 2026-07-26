import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, ViewChild } from '@angular/core';
import { AbstractControl, AsyncValidatorFn, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSelectChange } from '@angular/material/select';
import { debounceTime, distinctUntilChanged, first, map, of, switchMap } from 'rxjs';
import { CommonService } from 'src/app/service/common.service';
import { HomePopupComponent } from 'src/app/stats_component/home-popup/home-popup.component';
import { API_PATH } from 'src/environment/api-constant';


@Component({
  selector: 'app-company-registration',
  templateUrl: './company-registration.component.html',
  styleUrls: ['./company-registration.component.scss']
})
export class CompanyRegistrationComponent {

  constructor(private fb: FormBuilder, private service: CommonService, private dialog: MatDialog , private http: HttpClient  ) { }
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
  registrationForm = new FormGroup({
    fullName: new FormControl('', Validators.required),
    regAbbreviation: new FormControl('', {
        validators:  [Validators.required, Validators.pattern('^[A-Z]{2,5}[A-Z0-9]$')],
        asyncValidators: [this.abbrevationDuplicateValidator()]
    }
     ),
    password: new FormControl('', Validators.required),
    panNumber: new FormControl('', Validators.required),
    licenseNumber: new FormControl(''),
    licenseValidity: new FormControl(''),
   emailId: new FormControl('', {
        validators: [Validators.required, Validators.email],
        asyncValidators: [this.emailDuplicateValidator()],
        updateOn: 'blur'
      }),
      phoneNo: new FormControl('', {
        validators: [Validators.required, Validators.pattern("^[0-9]{10}$")],
        asyncValidators: [this.phoneDuplicateValidator()],
        updateOn: 'blur'
      }),
    bankName: new FormControl(''),
    companyType: new FormControl('', Validators.required),
    ifscCode: new FormControl(''),
    accountNumber: new FormControl(''),
    state: new FormControl('', Validators.required),
    district: new FormControl('', Validators.required),
    pinCode: new FormControl('', Validators.required),
    landMark: new FormControl(''),
    location: new FormControl('', Validators.required),
    gstNumber: new FormControl('', Validators.required),
    service: new FormControl('', [Validators.required]),
    logoUUID :new FormControl(''),
    logoName :new FormControl(''),
  });

  isSecondFormActive: boolean = false;
  isThirdFormActive: boolean = false;
  optionsList: any;
  apiConstant = API_PATH;
  services:any[]= [];
  hidePassword = true;
hideConfirmPassword = true;
showPasswordMessage = false;
passwordMismatch = false;
  
  ngOnInit(): void {
    this.getServices();
  }

togglePasswordVisibility() {
  this.hidePassword = !this.hidePassword;
}

toggleConfirmPasswordVisibility() {
  this.hideConfirmPassword = !this.hideConfirmPassword;
}

checkPasswordMatch(confirmPassword: string) {
  const originalPassword = this.registrationForm.get('password')?.value;
  this.passwordMismatch = confirmPassword !== originalPassword;
  this.showPasswordMessage = confirmPassword.length > 0;
}

emailDuplicateValidator(): AsyncValidatorFn {
  return (control: AbstractControl) => {
    if (!control.value) return of(null);

    return this.service.getService(`${this.apiConstant.Email_duplicacy_Check}${control.value}`, '')
      .pipe(
        debounceTime(300),
        map((res: any) => {
          // Check based on httpStatus
          return res?.httpStatus === 'CONFLICT' ? { emailExists: true } : null;
        }),
        first()
      );
  };
}

abbrevationDuplicateValidator(): AsyncValidatorFn {
  return (control: AbstractControl) => {
    if (!control.value) return of(null);

    return this.service.getService(`${this.apiConstant.Abbrevation_duplicacy_Check}${control.value}`, '')
      .pipe(
        debounceTime(300),
        map((res: any) => {
          // Check based on httpStatus
          return res?.httpStatus === 'CONFLICT' ? { abbrevationExists: true } : null;
        }),
        first()
      );
  };
}

phoneDuplicateValidator(): AsyncValidatorFn {
  return (control: AbstractControl) => {
    if (!control.value) return of(null);

    return this.service.getService(`${this.apiConstant.Phone_duplicacy_Check}${control.value}`, '')
      .pipe(
        debounceTime(300),
        map((res: any) => {
          return res?.httpStatus === 'CONFLICT' ? { phoneExists: true } : null;
        }),
        first()
      );
  };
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
      this.registrationForm.reset();
    }
  
  // submit() {
  //   if (this.registrationForm.valid) {
  //     // You can access the form values here
  //     const formData = this.registrationForm.value;
  //     console.log('Company details With Logo', formData);
  //     // this.service.postService(this.apiConstant.Company_Regestration_Form_Save, formData).subscribe
  //     (
  //       (res: any) => {
  //         console.log(res);
  //         const dialogRef = this.dialog.open(HomePopupComponent, {
  //               width: '75%',
  //               height: '75%',
  //               data: res.data  // pass any data you want to the modal (optional)
  //             });
            
  //             // Optionally, you can listen to events when the modal is closed
  //             dialogRef.afterClosed().subscribe(result => {
  //               console.log('The dialog was closed', result);
  //             });
        
  //       }
  //     );
  //   } else {
  //     console.log('Form is invalid');
  //     console.log(this.registrationForm.value,'decline call');
  //   }
  // }
  submit() {
    if (this.registrationForm.valid) {
      const formData = this.registrationForm.value;
      console.log('Company details With Logo', formData);
  
      this.service.postService(this.apiConstant.Company_Regestration_Form_Save, formData).subscribe
      (
        (res: any) => {
          console.log(res);
          let message : Map<string,string>=new Map();
          message.set("userId", res.data.companyRegGenId);
          message.set("regCode", res.data.regCode);
          const dialogRef = this.dialog.open(HomePopupComponent, {
            // width: '75%',
            // height: '50%',
            data: message
          });
  
          dialogRef.afterClosed().subscribe(result => {
            console.log('The dialog was closed', result);
          });
        }
      );

      this.registrationForm.reset();
    } else {
      console.log('Form is invalid');
      console.log(this.registrationForm.value, 'decline call');
    }
  }
  

  getServices(): void {
      
    this.service.getService(this.apiConstant.Get_All_Services, "").subscribe(
      (response: any) => {
        if (response.httpStatus === "OK") {
          this.services = response.data.service
            .filter((item: { serviceId: any }) => item.serviceId !== "105" && item.serviceId !== "106")
            .map((item: { serviceId: any; serviceName: any }) => ({
              serviceId: item.serviceId,
              serviceName: item.serviceName
            }));
          
        } if(response.httpStatus === "NO_CONTENT"){
           alert('no data found');
        }
      },
      (error) => {
        alert('Issue in api'); // Reset error on API failure
      }
    );
  }

  fileName: any = 'File name will come here';

  uploadDoc(event: any, arrayName: string, extensions = ['pdf', 'jpeg', 'jpg' , 'png']) {
    
    const abb=this.registrationForm.get('regAbbreviation')?.value

    if(abb=='' || abb==null || abb==undefined){
      alert('Please enter abbreviation first');
      return;
    }

    if(this.registrationForm.get('regAbbreviation')?.invalid){
      alert('Please enter correct abbreviation first');
      return;
    }


    const fileData = event.target.files[0];

    const maxSize = 52428800;
    const formDataForReq = new FormData();

    const fileExtension = fileData.name.split('.').pop()?.toLowerCase();
    if (!extensions.includes(fileExtension)) {
      alert('upload Photo');
      event.target.value = '';
      return;
    }

    console.log("File size:", fileData.size);
    if (fileData.size > maxSize) {
      alert('Please upload a file under ' + (maxSize / (1024 * 1024)) + ' MB.');
      event.target.value = '';
      return;
    }

    const originalName = fileData.name;
    const onlyFileName = originalName.substring(originalName.lastIndexOf("\\") + 1);
    this.fileName = onlyFileName;

    const reader = new FileReader();
    reader.readAsDataURL(fileData);

    reader.onload = (event: any) => {
      const inputValue = event.target.result;

      

      formDataForReq.append('file', fileData);
      formDataForReq.append('regAbbreviation', abb ?? '');
      formDataForReq.append('uploadType', 'logo');

      // this.service.postService(this.apiConstant.alfresco_dms_insert, formDataForReq).subscribe((res: any) => {
      //   console.log("data =================> ", res);
      //   if (!res.uuid) {
      //     return;
      //   }

      
      this.service.postService(this.apiConstant.Save_File_Syste_Data_RegAbbreviation, formDataForReq).subscribe((res: any) => {
        console.log("data =================> ", res);
        if (!res.uuid) {
          return;
        }


        
               const docData = {
        // "docType": onlyFileName,        // Only the filename, clean
        "logoName": onlyFileName,         // From API response
        "logoUUID": res.uuid,         // From API response
        "docByteStream": inputValue.split(",")[1], // Just the Base64 part
      };

      this.registrationForm.value.logoUUID = res.uuid;
      this.registrationForm.value.logoName = res.docName;


      console.log("Uploaded Document Data:", docData);


      });
    };
  }

  convertToUpperCase() {
  const control = this.registrationForm.get('regAbbreviation');
  const value = control?.value?.toUpperCase().replace(/[^A-Z0-9]/g, '') || '';
  control?.setValue(value, { emitEvent: false });
}
 

}