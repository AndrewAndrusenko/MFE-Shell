import { CanActivateFn, CanMatchFn, Router, UrlSegment } from "@angular/router"
import { inject } from "@angular/core"
import { SnacksService } from "@shared/snacks.service"
import { catchError, map, Observable, of, tap } from "rxjs"
import { Store } from "@ngrx/store"
import { coreFeature } from "@core/ngrx/core.reducer"
import { RoutesPaths } from "@core/models/routes.consts"
import { TAcRole } from "@mfe/contracts"
import { goBackOrMainPage } from "@core/utils/core-utils"

const roleGuard = (role:TAcRole[], segments?:UrlSegment[], url?: string):Observable<boolean> => {
  const userData = inject(Store).selectSignal(coreFeature.selectUserData)
  const router = inject(Router)
  const snackService = inject(SnacksService)
  const goBack = goBackOrMainPage()
  let fullRequestedUrl = url 
  if (segments) {
    fullRequestedUrl = router.currentNavigation()?.extractedUrl.toString() ?? segments.map(s => s.path).join('/');
  } 
  const urlTree =  router.createUrlTree([RoutesPaths.LoginPage],{
    queryParams: fullRequestedUrl && fullRequestedUrl !== '/'? {returnUrl:fullRequestedUrl} : undefined}
  )
  if (userData() && role.includes(userData()!.role)) {
      return of(true)
  } else {
    const message =  userData()?.role? 'You do not have the required access role' : 'You are not authenticated'
      return snackService.openSnackObserve(message,'Okay','error-snackBar')
      .pipe(
          tap(() => userData()?.role? goBack() : router.navigateByUrl(urlTree)),
          map(() => false),
          catchError(() => of(false)) 
      )
  }
}
export const roleActivateGuard = (role:TAcRole[]):CanActivateFn => {
    return (_route, state) => roleGuard(role, undefined, state.url)
}
export const roleMatchGuard = (role:TAcRole[]): CanMatchFn => {
    return (_route, segments) => roleGuard(role, segments, undefined)
}