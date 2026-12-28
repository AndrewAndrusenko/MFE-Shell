import { Routes } from '@angular/router';
import { roleActivateGuard, roleMatchGuard } from '@core/guards/access-roles.guard';
import { LayoutComponent } from '@core/layout/layout.component';
import { provideState } from '@ngrx/store';
import * as authEffects from './features/auth/ngrx/auth.effects'
import { provideEffects } from '@ngrx/effects';
import { emailConfirmFeature, emailResendFeature, passwordResetFeature, signUpFeature } from './features/auth/ngrx/auth.reducer';
import {loadRemoteModule} from '@angular-architects/native-federation'
import { RemoteFallbackComponent } from '@shared/components/remote-fallback/remote-fallback.component';

const fallBackRoute: Routes = [
  {path:'**', component: RemoteFallbackComponent}
]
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
    children: [
      {
        canActivate:[roleActivateGuard(['user','admin'])],
        path:'apps',
        loadComponent: () => import('./features/apps-list/apps-list.component').then(c => c.AppListComponent)
      },
      {
        canActivate:[roleActivateGuard(['user','admin'])],
        path:'rtq',
        loadChildren: () => loadRemoteModule({
          remoteName: 'remote-rtq',
          exposedModule: './routes',
          fallback: {RTQRoutes:fallBackRoute}
        }
          
        ).then(m => m.RTQRoutes)
      },
      {
        canMatch: [roleMatchGuard(['admin'])],
        path:'admin',
        loadChildren: () => loadRemoteModule({
          remoteName: 'remote-admin', 
          exposedModule:'./routes',
          fallback:{appRoutes:fallBackRoute}
        }
      ).then(m=>m.appRoutes)
      }
    ]
  },
];