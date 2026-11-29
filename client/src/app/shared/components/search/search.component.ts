import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

import { DebounceDirective } from '../../directives/debounce.directive';
import { IconComponent } from '../icon/icon.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DebounceDirective, IconComponent],
  selector: 'app-search',
  styleUrl: './search.component.scss',
  templateUrl: './search.component.html',
})
export class SearchComponent {
  value = model('');
  label = input.required<string>();
  placeholder = input('');
  maxLength = input<number>();
  debounceMs = input(0);
}
