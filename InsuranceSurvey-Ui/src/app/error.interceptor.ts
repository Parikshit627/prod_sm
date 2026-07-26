import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpInterceptor,
  HttpHandler,
  HttpRequest,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MatDialog } from '@angular/material/dialog';
import { ErrorDialogComponent } from './shared/error-dialog/error-dialog.component';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(private dialog: MatDialog) {}

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler,
  ): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        let message = 'Something went wrong!';

        // 🔥 Backend message
        const backendMsg = error.error?.message || error.message || '';

        if (error.status === 0) {
          message = 'Server not reachable';
        } else if (error.status === 404) {
          message = 'API not found';
        } else if (error.status === 500) {
          message = 'Internal server error';
        } else if (error.status === 400) {
          // 🔥 CUSTOM FIELD MAPPING
          if (backendMsg.includes('licenceType')) {
            message = 'Please select Licence Type';
          } else if (backendMsg.includes('JSON parse error')) {
            message = 'Invalid data entered. Please check required fields';
          } else {
            message = 'Please fill all required fields correctly';
          }
        }

        // 🔥 OPEN CENTER POPUP
        this.dialog.open(ErrorDialogComponent, {
          width: '350px',
          disableClose: true,
          data: { message },
        });

        return throwError(() => error);
      }),
    );
  }
}
