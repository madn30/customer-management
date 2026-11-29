import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { CustomerInput, CustomerList, CustomersQuery } from './customers.model';

const CUSTOMERS_URL = '/api/customers';

@Injectable({ providedIn: 'root' })
export class CustomersProxy {
  private http = inject(HttpClient);

  list(query: CustomersQuery): Observable<CustomerList> {
    return this.http.get<CustomerList>(CUSTOMERS_URL, { params: { ...query } });
  }

  create(input: CustomerInput): Observable<unknown> {
    return this.http.post<unknown>(CUSTOMERS_URL, input);
  }

  update(id: string, input: CustomerInput): Observable<unknown> {
    return this.http.put<unknown>(`${CUSTOMERS_URL}/${encodeURIComponent(id)}`, input);
  }
}
