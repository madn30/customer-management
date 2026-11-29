import { Routes } from '@angular/router';

import { CUSTOMERS_ROUTES } from './features/customers';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'customers' },
  { path: 'customers', children: CUSTOMERS_ROUTES },
  { path: '**', redirectTo: 'customers' },
];
