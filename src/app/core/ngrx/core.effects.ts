import { Actions, createEffect, ofType } from "@ngrx/effects";
import { concatLatestFrom} from "@ngrx/operators"
import { coreActions } from "./core.actions";
import { catchError, EMPTY, exhaustMap, ignoreElements, map, merge, mergeMap, of, switchMap, tap } from "rxjs";
import { inject } from "@angular/core";
import { StorageService, StorageType } from "@core/services/storage.service";
import { ActivatedRoute, Router } from "@angular/router";
import { IAuthData, IUser } from "@core/models/user.models";
import { UserCoreAPIService } from "@core/services/user-core-api.service";
import { Store } from "@ngrx/store";
import { coreFeature } from "./core.reducer";
import { KeysIndexDB } from "@core/models/index-db-conffig";
import { RoutesPaths } from "@core/models/routes.consts";
import { IJWTPayload } from "@mfe/contracts";

export const storageGetUserDataEffect = createEffect(
  (actions$ = inject(Actions), appStorage = inject(StorageService).storage(StorageType.IndexDB)) => 
    actions$.pipe(
      ofType(coreActions.storageGetUserData),
      switchMap(() => appStorage.getStorageData(KeysIndexDB.userData)),
      map(val => {
         const userData = (val as {code:string, data:IJWTPayload})?.data;
         return userData? coreActions.storageGetUserDataSuccess(userData) : coreActions.storageGetUserDataFailure()
      })
    ),
    {functional:true} 
)

export const loginEffect = createEffect(
  (actions$ = inject(Actions), userAPIServie = inject(UserCoreAPIService)) => 
    actions$.pipe(
      ofType(coreActions.login),
      exhaustMap((user:IUser) => userAPIServie.loginUser(user).pipe(
        map(userData => coreActions.loginSuccess((userData as IAuthData).jwtInfo)),
        catchError(error => of(coreActions.loginFailure(error)))
      )),
    ),
    {functional:true}
)

export const loginSuccessEffect = createEffect(
  (
    actions$ = inject(Actions), 
    router = inject(Router), 
    route = inject(ActivatedRoute), 
    appStorage = inject(StorageService).storage(StorageType.IndexDB)
  ) =>
    actions$.pipe(
      ofType(coreActions.loginSuccess),
      mergeMap(userData =>
        merge(
          of(userData),
          appStorage.setStorageData(KeysIndexDB.userData,{code:KeysIndexDB.userData,data:userData}).pipe(
            ignoreElements(),
            catchError(() => EMPTY)
          )
        )
      ),
      tap(() => {
        const rawUrl = route.snapshot.queryParamMap.get('returnUrl')
        const safeUrl = rawUrl && rawUrl.startsWith('/') && !rawUrl.startsWith('//')?  rawUrl : '/' + RoutesPaths.MainPage
        router.navigateByUrl(safeUrl)
      })
    ),
    {functional:true, dispatch:false}
)

export const logoutEffect = createEffect(
  (
    actions$ = inject(Actions), 
    store = inject(Store),
    userCoreAPIServie = inject(UserCoreAPIService),
  ) => actions$.pipe(
    ofType(coreActions.logout),
    concatLatestFrom(() => store.select(coreFeature.selectUserData)),
    exhaustMap(([_, userData]) => 
      userCoreAPIServie.logOutUser(userData as IJWTPayload).pipe(
        map(res => coreActions.logoutSuccess()),
        catchError(error => of(coreActions.logoutFailure(error)))
      )),
  ),
  {functional:true}
)

export const logoutSuccessEffect = createEffect(
  (
    actions$ = inject(Actions),
    appStorage = inject(StorageService).storage(StorageType.IndexDB),
    router = inject(Router)
  ) => actions$.pipe(
    ofType(coreActions.logoutSuccess),
    switchMap(() => appStorage.deleteStorageData(KeysIndexDB.userData)),
    tap(() => router.navigate([RoutesPaths.LoginPage]))
  ),
  {functional:true, dispatch:false}
)
