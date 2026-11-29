import { Routes } from '@angular/router';

import { CustomerPage } from './pages/customer.page';
import { CustomersState } from './services/customers.state';

export const CUSTOMERS_ROUTES: Routes = [
  { path: '', component: CustomerPage, providers: [CustomersState], title: 'Customers' },
];
