import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { IconName } from './icon-names';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[style.--icon-url]': 'url()' },
  selector: 'app-icon',
  styleUrl: './icon.component.scss',
  template: '',
})
export class IconComponent {
  name = input.required<IconName>();

  protected url = computed(() => `url(/icons/${this.name()}.svg)`);
}
