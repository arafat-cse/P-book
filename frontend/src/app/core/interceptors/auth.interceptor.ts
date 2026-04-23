import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, finalize, throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';
import { UiService } from '../services/ui.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const uiService = inject(UiService);

  uiService.beginRequest();

  const token = authService.token();
  const authReq = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(authReq).pipe(
    catchError((error) => {
      if (error.status === 401 && authService.isAuthenticated()) {
        authService.forceLogout();
        router.navigateByUrl('/auth');
      }

      return throwError(() => error);
    }),
    finalize(() => uiService.endRequest()),
  );
};
