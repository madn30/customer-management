import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { LoadingService } from '../../services/loading.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-loading-bar',
  styleUrl: './loading-bar.component.scss',
  templateUrl: './loading-bar.component.html',
})
export class LoadingBarComponent {
  protected loading = inject(LoadingService).loading;
}
