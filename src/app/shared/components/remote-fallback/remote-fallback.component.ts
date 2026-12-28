import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { goBackOrMainPage } from '@core/utils/core-utils';

@Component({
  selector: 'app-remote-fallback',
  imports: [MatButtonModule],
  templateUrl: './remote-fallback.component.html',
  styleUrl: './remote-fallback.component.scss',
})
export class RemoteFallbackComponent {
  goBack = goBackOrMainPage()
}
