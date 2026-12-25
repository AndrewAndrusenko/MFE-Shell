import { Component, inject, Signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule} from '@angular/material/menu'
import { Store } from '@ngrx/store';
import { coreFeature } from '@core/ngrx/core.reducer';
import { IJWTPayload } from '@mfe/contracts';
@Component({
    selector: 'apps-list',
    imports: [RouterLink, MatIconModule, CommonModule, MatButtonModule, MatMenuModule],
    templateUrl: './apps-list.component.html',
    styleUrl: './apps-list.component.scss'
})
export class AppListComponent {
  private store = inject(Store);
  public isLoading : Signal<boolean> = this.store.selectSignal(coreFeature.selectIsLoading);
  public userData : Signal<IJWTPayload|null> = this.store.selectSignal(coreFeature.selectUserData);
}