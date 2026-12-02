import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { CustomersState } from '../../services/customers.state';
import { CustomersTableComponent } from '../customers-table/customers-table.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ButtonComponent, CustomersTableComponent, EmptyStateComponent],
  selector: 'app-customers-list',
  styleUrl: './customers-list.component.scss',
  templateUrl: './customers-list.component.html',
})
export class CustomersListComponent {
  protected state = inject(CustomersState);
}
