import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';

import { ErrorBannerComponent } from '../../../core/layout/error-banner/error-banner.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { SearchComponent } from '../../../shared/components/search/search.component';
import { TabsComponent } from '../../../shared/components/tabs/tabs.component';
import { CustomerFormComponent } from '../components/customer-form/customer-form.component';
import { CustomersListComponent } from '../components/customers-list/customers-list.component';
import { SEARCH_DEBOUNCE_MS, SEARCH_MAX_LENGTH } from '../services/customers.config';
import { toFilterTabs } from '../services/customers.functions';
import { CustomerFormModalState } from '../services/customers.model';
import { CustomersState } from '../services/customers.state';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ButtonComponent,
    CustomerFormComponent,
    CustomersListComponent,
    ErrorBannerComponent,
    SearchComponent,
    TabsComponent,
  ],
  selector: 'app-customer-page',
  styleUrl: './customer.page.scss',
  templateUrl: './customer.page.html',
})
export class CustomerPage implements OnInit {
  protected state = inject(CustomersState);
  protected searchMaxLength = SEARCH_MAX_LENGTH;
  protected searchDebounceMs = SEARCH_DEBOUNCE_MS;
  protected customerFormModal = signal<CustomerFormModalState | null>(null);

  protected tabs = computed(() => toFilterTabs(this.state.counts(), this.state.statusFilter()));

  ngOnInit(): void {
    this.state.list();
  }
}
