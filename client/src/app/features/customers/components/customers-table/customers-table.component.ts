import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import { ChipComponent } from '../../../../shared/components/chip/chip.component';
import { IconComponent } from '../../../../shared/components/icon/icon.component';
import { SORT_COLUMNS, STATUS_LABELS } from '../../services/customers.config';
import { Customer, CustomerSort, CustomerSortField } from '../../services/customers.model';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChipComponent, DatePipe, IconComponent],
  selector: 'app-customers-table',
  styleUrl: './customers-table.component.scss',
  templateUrl: './customers-table.component.html',
})
export class CustomersTableComponent {
  customers = input.required<Customer[]>();
  sort = input.required<CustomerSort>();
  sortChange = output<CustomerSortField>();
  edit = output<Customer>();

  protected sortColumns = SORT_COLUMNS;
  protected statusLabels = STATUS_LABELS;
  protected direction = computed(() =>
    this.sort().order === 'asc' ? { ariaSort: 'ascending', arrow: '↑' } : { ariaSort: 'descending', arrow: '↓' },
  );
}
