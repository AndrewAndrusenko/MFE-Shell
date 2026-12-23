import { inject, Injectable } from "@angular/core";
import { coreFeature } from "@core/ngrx/core.reducer";
import { AuthState, SessionClearReason } from "@mfe/contracts";
import { Store } from "@ngrx/store";
import { JwtHandlerService } from "./jwt-handler.service";
import { coreActions } from "@core/ngrx/core.actions";
@Injectable({
  providedIn:'root'
})
export class shellAuthService implements AuthState {
  private readonly jwtService = inject(JwtHandlerService)
  private readonly store = inject(Store)
  readonly userData = this.store.selectSignal(coreFeature.selectUserData);
  refreshToken = () => this.jwtService.refreshTokenAndWait$();
  clearSession = (reason?: SessionClearReason) => this.store.dispatch(coreActions.logout()) 
}