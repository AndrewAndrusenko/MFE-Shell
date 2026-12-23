import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, exhaustMap, map, Observable, of, Subject, take, tap } from 'rxjs';
import { ConfigService } from './config.service';

@Injectable({
  providedIn: 'root',
})
export class JwtHandlerService {
  private readonly http = inject(HttpClient)
  private readonly configService = inject(ConfigService)
  private refreshTokenSub$: Subject<boolean> = new Subject();
  private _refreshTokenState$: Subject<boolean> = new Subject();
  private _refreshReqCount: number = 0;

  constructor() {
    this.refreshTokenSub$
      .pipe(
        tap(() => console.log('Request to refresh token', ++this._refreshReqCount)),
        exhaustMap(() => this._refreshToken()),
        tap(isRefreshed => this._refreshTokenState$.next(isRefreshed))
      )
      .subscribe(()=>this._refreshReqCount = 0);
  }
  get refreshReqCount() {return this._refreshReqCount}
  get refreshTokenReady$():Observable<boolean> {return this._refreshTokenState$.asObservable()}
  
  private _refreshToken(): Observable<boolean> {
    return this.http.get<boolean>(this.configService.config?.REST_ENDPOINT + 'users/refresh', { withCredentials: true }).pipe(
      map(() => true),
      catchError((err) => {
        console.error('catchError refreshToken', err);
        return of(false)
      }),
    );
  }
  public refreshTokenAndWait$():Observable<boolean> {
    this.refreshTokenSub$.next(true)
    return this._refreshTokenState$.pipe(take(1))
  }
}
