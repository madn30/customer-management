import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { ButtonComponent } from '../../../shared/components/button/button.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ButtonComponent, IconComponent],
  selector: 'app-error-banner',
  styleUrl: './error-banner.component.scss',
  templateUrl: './error-banner.component.html',
})
export class ErrorBannerComponent {
  message = input.required<string | null>();
  retry = output<void>();
  dismiss = output<void>();
}
