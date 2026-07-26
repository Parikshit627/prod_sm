import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, timeout } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
import { API_PATH } from 'src/environment/api-constant';

@Injectable({
  providedIn: 'root'
})
export class CommonService {
   // Sidenav toggle state (default: closed)
   private sidenavState = new BehaviorSubject<boolean>(true); // Default state open
   sidenavState$ = this.sidenavState.asObservable();


   constructor(private http: HttpClient) {}

  setSidenavState(state: boolean): void {
     console.log('🔹 Sidebar state changed to:', state);
     this.sidenavState.next(state);
   }

  // Method to perform GET request
  getService(url: string, params?: any) {
    return this.http.get(url + (params??"")).pipe(timeout(500000));
  }

  // Method to perform POST request
  postService(url: string, data: any) {
    return this.http.post(url, data);
  }


  deleteService(url: string, options?: any) {
  return this.http.delete(url, options);
}

 getService1(url: string, params: any) {
    return this.http.get(url , params).pipe(timeout(10000));
  }
  // common.service.ts
getService2(apiUrl: string, params?: any): Observable<any> {
  return this.http.get(apiUrl, { params });  // 👈 Angular will serialize params correctly
}


  // getServiceonkeyup(url: string, params: any): Observable<Object> {
  //   // Use HttpParams to properly format the parameters
  //   const httpParams = new HttpParams({ fromObject: params });

  //   // Make the GET request with the URL and formatted parameters
  //   return this.http.get(url, { params: httpParams });
  // }
  //   checkDuplicate(vehicleNo: string, dol: string): Observable<any> {
  //   const params = new HttpParams()
  //     .set('vehicleNo', vehicleNo)
  //     .set('dol', dol);

  //   return this.http.get(API_PATH.Duplicate_Check_DOL_VehicleNo, { params });
  // }
  // common.service.ts



}
