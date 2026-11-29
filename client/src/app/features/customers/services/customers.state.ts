import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, linkedSignal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { toGlobalErrorMessage } from '../../../core/errors/error-messages';
import { queryEngine } from '../../../core/services/query-engine';
import { QUERY_PARAMS } from './customers.config';
import { nextSort, toCustomersQuery, toListParams, toListView } from './customers.functions';
import { CustomerInput, CustomerSortField, SaveResult, StatusFilter } from './customers.model';
import { CustomersProxy } from './customers.proxy';

@Injectable()
export class CustomersState {
  private proxy = inject(CustomersProxy);
  private queryEngine = queryEngine(toListParams, (params) => this.proxy.list(toCustomersQuery(params)));

  term = linkedSignal<string, string>({
    source: () => this.queryEngine.query().term,
    computation: (urlTerm, typed) => (typed?.value.trim() === urlTerm ? typed.value : urlTerm),
  });
  statusFilter = computed(() => this.queryEngine.query().statusFilter);
  sort = computed(() => this.queryEngine.query().sort);
  customers = computed(() => this.queryEngine.result()?.items ?? []);
  counts = computed(() => this.queryEngine.result()?.counts);
  view = computed(() => toListView(this.queryEngine.result()));
  listError = computed(() => {
    const error = this.queryEngine.error();
    if (error === undefined) {
      return null;
    }
    return toGlobalErrorMessage(error instanceof HttpErrorResponse ? error.status : undefined);
  });

  list(): void {
    this.queryEngine.reload();
  }

  dismissError(): void {
    this.queryEngine.error.set(undefined);
  }

  search(term: string): void {
    this.term.set(term);
    this.queryEngine.set({ [QUERY_PARAMS.term]: term.trim() || null }, true);
  }

  filterBy(statusFilter: StatusFilter): void {
    this.queryEngine.set({ [QUERY_PARAMS.status]: statusFilter === 'all' ? null : statusFilter });
  }

  sortBy(field: CustomerSortField): void {
    const sort = nextSort(this.sort(), field);
    this.queryEngine.set({ [QUERY_PARAMS.sort]: sort.field, [QUERY_PARAMS.order]: sort.order });
  }

  async save(input: CustomerInput, id?: string): Promise<SaveResult> {
    try {
      await firstValueFrom(id === undefined ? this.proxy.create(input) : this.proxy.update(id, input));
    } catch (error) {
      const httpStatus = error instanceof HttpErrorResponse ? error.status : undefined;
      return httpStatus === 409
        ? { ok: false, reason: 'email_taken' }
        : { ok: false, reason: 'failed', message: toGlobalErrorMessage(httpStatus) };
    }

    this.list();
    return { ok: true };
  }
}
