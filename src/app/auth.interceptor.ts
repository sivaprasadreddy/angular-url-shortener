import { inject } from '@angular/core';
import { HttpErrorResponse, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { AuthService } from './services/auth.service';

const PUBLIC_APIS = ['login', 'register'];

export function authInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn) {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.getAuthToken();
  const isPublicApi = PUBLIC_APIS.some((api) => req.url.includes(api));

  if (!token || isPublicApi) {
    return next(req);
  }

  const tokenizedReq = req.clone({
    headers: req.headers.set('Authorization', `Bearer ${token}`),
  });
  return next(tokenizedReq).pipe(
    tap({
      error: (err: unknown) => {
        if (err instanceof HttpErrorResponse && (err.status === 401 || err.status === 403)) {
          authService.logout();
          router.navigate(['/login']);
        }
      },
    }),
  );
}
