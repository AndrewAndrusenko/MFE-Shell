import {
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { ConfigService } from '@core/services/config.service';
import { Observable } from 'rxjs';
export const withCredentialsInterceptor:HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> => {
  const isApiReq = req.url.startsWith(inject(ConfigService).config?.REST_ENDPOINT||'')
  if (isApiReq === true) {
    return  next(req.clone({ withCredentials: true }))
  } else {
    return  next(req)
  }
};
