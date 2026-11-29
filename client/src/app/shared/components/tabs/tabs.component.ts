import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export interface Tab<T> {
  value: T;
  label: string;
  count: number | undefined;
  selected: boolean;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tabs',
  styleUrl: './tabs.component.scss',
  templateUrl: './tabs.component.html',
})
export class TabsComponent<T> {
  label = input.required<string>();
  tabs = input.required<Tab<T>[]>();
  selectTab = output<T>();
}
