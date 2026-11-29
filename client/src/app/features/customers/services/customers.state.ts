import { HttpErrorResponse } from '@angular/common/http';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription, firstValueFrom } from 'rxjs';

import { nextSort, toListView } from './customers.functions';
import {
  Customer,
  CustomerInput,
  CustomerSort,
  CustomerSortField,
  CustomersQuery,
  SaveResult,
  StatusCounts,
  StatusFilter,
} from './customers.model';
import { toGlobalErrorMessage } from '../../../core/errors/error-messages';
import { DEFAULT_SORT } from './customers.config';
import { CustomersProxy } from './customers.proxy';

@Injectable()
export class CustomersState {
  private proxy = inject(CustomersProxy);
  private destroyRef = inject(DestroyRef);
  private listRequest: Subscription | undefined;

  term = signal('');
  searchTerm = computed(() => this.term().trim());
  statusFilter = signal<StatusFilter>('all');
  sort = signal<CustomerSort>(DEFAULT_SORT);
  customers = signal<Customer[]>([]);
  counts = signal<StatusCounts | undefined>(undefined);
  total = signal(0);
  loaded = signal(false);
  listError = signal<string | null>(null);
  private query = computed<CustomersQuery>(() => {
    const statusFilter = this.statusFilter();
    const sort = this.sort();
    return {
      q: this.searchTerm(),
      sort: sort.field,
      order: sort.order,
      ...(statusFilter === 'all' ? {} : { status: statusFilter }),
    };
  });
  view = computed(() => toListView(this.loaded(), this.customers().length, this.total()));

  list(): void {
    this.listRequest?.unsubscribe();
    this.listRequest = this.proxy
      .list(this.query())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (list) => {
          this.listError.set(null);
          this.customers.set(list.items);
          this.counts.set(list.counts);
          this.total.set(list.total);
          this.loaded.set(true);
        },
        error: (error: unknown) => {
          this.listError.set(toGlobalErrorMessage(error instanceof HttpErrorResponse ? error.status : undefined));
        },
      });
  }

  search(term: string): void {
    const previous = this.searchTerm();
    this.term.set(term);
    if (this.searchTerm() !== previous) {
      this.list();
    }
  }

  filterBy(statusFilter: StatusFilter): void {
    if (statusFilter === this.statusFilter()) {
      return;
    }
    this.statusFilter.set(statusFilter);
    this.list();
  }

  sortBy(field: CustomerSortField): void {
    this.sort.update((current) => nextSort(current, field));
    this.list();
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
