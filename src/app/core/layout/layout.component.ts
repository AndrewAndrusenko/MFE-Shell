import { Component, inject, Signal, VERSION } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule} from '@angular/material/menu'
import { Store } from '@ngrx/store';
import { coreFeature } from '@core/ngrx/core.reducer';
import { coreActions } from '@core/ngrx/core.actions';
import { IJWTPayload } from '@mfe/contracts';
import { UserCoreAPIService } from '@core/services/user-core-api.service';
@Component({
    selector: 'app-layout',
    imports: [RouterOutlet, RouterLink, MatIconModule, CommonModule, MatButtonModule, MatMenuModule],
    templateUrl: './layout.component.html',
    styleUrl: './layout.component.scss'
})
export class LayoutComponent {
  private store = inject(Store)
  public myVer = VERSION.full;
  public isLoading : Signal<boolean> = this.store.selectSignal(coreFeature.selectIsLoading);
  public userData : Signal<IJWTPayload|null> = this.store.selectSignal(coreFeature.selectUserData);

  private api = inject(UserCoreAPIService)
  public logout() {
    this.store.dispatch(coreActions.logout())
  }
  updateUserData() {
    //temp method to test refresh token error handler
    this.api.getUserData().subscribe(data=>console.log('user updated',data ))
  }
}