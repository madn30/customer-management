import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type ChipTone = 'active' | 'pending' | 'inactive';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-chip',
  styleUrl: './chip.component.scss',
  templateUrl: './chip.component.html',
})
export class ChipComponent {
  label = input.required<string>();
  tone = input.required<ChipTone>();
}
