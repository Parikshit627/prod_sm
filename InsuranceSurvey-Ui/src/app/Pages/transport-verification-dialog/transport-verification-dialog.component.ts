import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { HttpClient } from '@angular/common/http';
import { API_PATH } from 'src/environment/api-constant';

@Component({
  selector: 'app-transport-verification-dialog',
  templateUrl: './transport-verification-dialog.component.html',
  styleUrls: ['./transport-verification-dialog.component.scss'],
})
export class TransportVerificationDialogComponent implements OnInit {
  isLoading = false;
  apiResponse: any = null;
  errorMessage: string = '';

  constructor(
    public dialogRef: MatDialogRef<TransportVerificationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private http: HttpClient,
  ) {}
  rawCertificate: any;

  ngOnInit(): void {}

  verify() {
    this.isLoading = true;
    this.errorMessage = '';

    // 1. Build the strictly structured JSON required by the API Setu Gateway
    const payload = {
      txnId: crypto.randomUUID(),
      format: 'xml',
      certificateParameters:
        this.data.type === 'DL'
          ? {
              dlno: this.data.id,
              UID: this.data.uid || '123412341234',
              DOB: this.data.dob || '31-12-1980',
              FullName: this.data.fullName || 'Demo user',
            }
          : this.data.type === 'RC'
            ? {
                reg_no: this.data.id,
                chasis_no: this.data.chasisNo || 'MBLKC12EFBGJ1234',
                UID: this.data.uid || '123412341234',
                FullName: this.data.fullName || 'Demo user',
              }
            : {
                reg_no: this.data.id,
                swd_name: this.data.swdName || 'Demo user',
                chasis_no: this.data.chasisNo || 'MBLKC12EFBGJ1234',
                UID: this.data.uid || '123412341234',
                FullName: this.data.fullName || 'Demo user',
              },
      consentArtifact: {
        consent: {
          consentId: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          dataConsumer: { id: 'string' },
          dataProvider: { id: 'string' },
          purpose: { description: 'Verification for Insurance Survey' },
          user: {
            idType: this.data.idType || 'AADHAR',
            idNumber: this.data.idNumber || '123412341234',
            mobile: this.data.mobile || '9988776655',
            email: this.data.email || 'test@email.com',
          },
          data: { id: 'string' },
          permission: {
            access: 'string',
            dateRange: {
              from: new Date().toISOString(),
              to: new Date().toISOString(),
            },
            frequency: { unit: 'string', value: 0, repeats: 0 },
          },
        },
        signature: { signature: 'string' },
      },
    };

    // 2. Determine Endpoint from API_PATH
    let endpoint = '';
    if (this.data.type === 'DL') endpoint = API_PATH.verify_dl;
    else if (this.data.type === 'RC') endpoint = API_PATH.verify_rc;
    else if (this.data.type === 'Fitness') endpoint = API_PATH.verify_fitness;

    // 3. Execute Dynamic API Call to your Spring Boot Backend
    this.http
      .post(`${endpoint}?companyGenId=${this.data.companyGenId}`, payload, {
        responseType: 'text',
      })
      .subscribe({
        next: (res: any) => {
          this.rawCertificate = res;
          console.log('RAW XML RESPONSE', res);

          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(res, 'text/xml');

          const certificate = xmlDoc.getElementsByTagName('Certificate')[0];

          const person = xmlDoc.getElementsByTagName('Person')[0];

          this.apiResponse = {
            name: person?.getAttribute('name') || 'N/A',

            status: certificate?.getAttribute('status') || 'Active',

            expiryDate: certificate?.getAttribute('expiryDate') || 'N/A',

            issuedAt: certificate?.getAttribute('issuedAt') || 'N/A',

            dob: person?.getAttribute('dob') || 'N/A',

            vehicleMake:
              certificate?.getAttribute('vehicleMake') ||
              certificate?.getAttribute('makerName') ||
              'N/A',

            vehicleModel:
              certificate?.getAttribute('vehicleModel') ||
              certificate?.getAttribute('model') ||
              'N/A',

            engineNo: certificate?.getAttribute('engineNumber') || 'N/A',

            fuelType: certificate?.getAttribute('fuelType') || 'N/A',

            fitnessValidUpto: certificate?.getAttribute('expiryDate') || 'N/A',
          };

          this.isLoading = false;
          this.errorMessage = '';
        },
        error: (err) => {
          console.error('Verification Error:', err);
          if (typeof err.error === 'string') {
            if (err.error.includes('record_not_found')) {
              this.errorMessage =
                'No Driving License record found. Please check DL Number and DOB.';
            } else {
              this.errorMessage =
                'Government verification service temporarily unavailable.';
            }
          } else {
            this.errorMessage =
              err.error?.message || 'Verification failed. Please try again.';
          }
          this.isLoading = false;
        },
      });
  }

  // Helper to format date for API Setu requirement (dd-mm-yyyy) [cite: 1]
  private formatDate(date: any): string {
    const d = new Date(date);
    return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
  }

  // Basic XML Parser to extract data for the UI table
  private parseXmlResponse(xmlString: string): any {
    if (typeof xmlString !== 'string') return xmlString; // Return as-is if already JSON

    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlString, 'text/xml');
    const rawStatus =
      xmlDoc.getElementsByTagName('status')[0]?.textContent || 'N/A';

    if (this.data.type === 'DL') {
      return {
        name: xmlDoc.getElementsByTagName('name')[0]?.textContent || 'N/A',
        status: xmlDoc.getElementsByTagName('status')[0]?.textContent || 'N/A',
        expiryDate:
          xmlDoc.getElementsByTagName('expiryDate')[0]?.textContent || 'N/A',
        dob: xmlDoc.getElementsByTagName('dob')[0]?.textContent || 'N/A',
        issuedAt:
          xmlDoc.getElementsByTagName('issuedAt')[0]?.textContent || 'N/A',
        address: xmlDoc.getElementsByTagName('line1')[0]?.textContent || 'N/A',
      };
    } else {
      return {
        name: xmlDoc.getElementsByTagName('name')[0]?.textContent || 'N/A',
        vehicleMake:
          xmlDoc.getElementsByTagName('make')[0]?.textContent || 'N/A',
        vehicleModel:
          xmlDoc.getElementsByTagName('model')[0]?.textContent || 'N/A',
        engineNo:
          xmlDoc.getElementsByTagName('engineNo')[0]?.textContent || 'N/A',
        fuelType:
          xmlDoc.getElementsByTagName('fuelDesc')[0]?.textContent || 'N/A',
        status:
          rawStatus === 'A'
            ? 'Active'
            : rawStatus === 'I'
              ? 'Inactive'
              : rawStatus,
        fitnessValidUpto:
          xmlDoc.getElementsByTagName('fitnessValidUpto')[0]?.textContent ||
          'N/A',
      };
    }
  }

  updateForm() {
    this.dialogRef.close({ verifiedData: this.apiResponse });
  }
  downloadCertificate() {
    const blob = new Blob([this.rawCertificate], { type: 'application/xml' });

    const url = window.URL.createObjectURL(blob);

    const a = document.createElement('a');

    a.href = url;

    a.download = 'Fitness_Certificate.xml';

    a.click();

    window.URL.revokeObjectURL(url);
  }
}
