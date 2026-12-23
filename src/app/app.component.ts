import { Component, inject} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MFE_EVENT_BUS } from '@mfe/contracts';
import { SnacksService } from '@shared/snacks.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
@Component({
    selector: 'app-root',
    imports: [RouterOutlet, CommonModule],
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss'
})
export class AppComponent {
  private readonly eventBus = inject(MFE_EVENT_BUS);
  private readonly snackService = inject(SnacksService);
  constructor() {
    this.eventBus
    .on('SHOW_SNACK')
    .pipe(takeUntilDestroyed())
    .subscribe(p =>this.snackService.openSnack(p.message, p.buttonName, p.panelClass,p.verticalPosition,p.duration))
  }
}