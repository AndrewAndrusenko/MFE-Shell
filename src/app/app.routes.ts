import { Routes } from '@angular/router';
import { roleGuard } from '@core/guards/access-roles.guard';
import { LayoutComponent } from '@core/layout/layout.component';
import { provideState } from '@ngrx/store';
import * as authEffects from './features/auth/ngrx/auth.effects'
import { provideEffects } from '@ngrx/effects';
import { emailConfirmFeature, emailResendFeature, passwordResetFeature, signUpFeature } from './features/auth/ngrx/auth.reducer';
import {loadRemoteModule} from '@angular-architects/native-federation'
export const appRoutes: Routes = [
  {
    path:'register',
    loadChildren: ()=>import('./features/auth/auth.routes').then(m=>m.registerRoutes),
    providers:[
      provideState(signUpFeature),
      provideState(emailResendFeature),
      provideState(emailConfirmFeature),
      provideState(passwordResetFeature),
      provideEffects(authEffects)
    ]
  },
  {
    path:'',
    component:LayoutComponent,
    canActivate:[roleGuard(['user','admin'])],
    children: [
      {
        canActivate:[roleGuard(['user','admin'])],
        path:'apps',
        loadComponent: () => import('./features/apps-list/apps-list.component').then(c => c.AppListComponent)
      },
      {
        canActivate:[roleGuard(['user','admin'])],
        path:'rtq',
        loadChildren: () => loadRemoteModule('remote-rtq','./routes').then(m => m.RTQRoutes)
      },
      {
        canActivate:[roleGuard(['admin'])],
        path:'admin',
        loadChildren: () => loadRemoteModule('remote-admin','./routes').then(m=>m.appRoutes)
      }
    ]
  },
];