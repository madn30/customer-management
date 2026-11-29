import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icon-names';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  selector: 'app-button',
  styleUrl: './button.component.scss',
  templateUrl: './button.component.html',
})
export class ButtonComponent {
  text = input.required<string>();
  icon = input<IconName>();
  variant = input<'primary' | 'secondary'>('secondary');
  type = input<'button' | 'submit'>('button');
  disabled = input(false);
  iconOnlyOnMobile = input(false);
}
