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
  private engine = queryEngine(toListParams, (params) => this.proxy.list(toCustomersQuery(params)));

  term = linkedSignal<string, string>({
    source: () => this.engine.query().term,
    computation: (urlTerm, typed) => (typed?.value.trim() === urlTerm ? typed.value : urlTerm),
  });
  statusFilter = computed(() => this.engine.query().statusFilter);
  sort = computed(() => this.engine.query().sort);
  customers = computed(() => this.engine.result()?.items ?? []);
  counts = computed(() => this.engine.result()?.counts);
  view = computed(() => toListView(this.engine.result()));
  listError = computed(() => {
    const error = this.engine.error();
    if (error === undefined) {
      return null;
    }
    return toGlobalErrorMessage(error instanceof HttpErrorResponse ? error.status : undefined);
  });

  list(): void {
    this.engine.reload();
  }

  dismissError(): void {
    this.engine.error.set(undefined);
  }

  search(term: string): void {
    this.term.set(term);
    this.engine.set({ [QUERY_PARAMS.term]: term.trim() || null }, true);
  }

  filterBy(statusFilter: StatusFilter): void {
    this.engine.set({ [QUERY_PARAMS.status]: statusFilter === 'all' ? null : statusFilter });
  }

  sortBy(field: CustomerSortField): void {
    const sort = nextSort(this.sort(), field);
    this.engine.set({ [QUERY_PARAMS.sort]: sort.field, [QUERY_PARAMS.order]: sort.order });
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
