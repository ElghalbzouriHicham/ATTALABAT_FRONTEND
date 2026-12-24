import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { SessionService } from '../services/session.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(SessionService);
  const jeton = session.jeton();
  if (jeton) req = req.clone({ setHeaders: { Authorization: `Bearer ${jeton}` } });
  return next(req).pipe(catchError((e: HttpErrorResponse) => {
    if (e.status === 401 && jeton) session.fermer();
    return throwError(() => e);
  }));
};
