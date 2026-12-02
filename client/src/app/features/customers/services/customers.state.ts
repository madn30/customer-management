import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, linkedSignal, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ValidatorFn, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

import { toGlobalErrorMessage } from '../../../core/errors/error-messages';
import { queryEngine } from '../../../core/services/query-engine';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import {
  EMAIL_MAX_LENGTH,
  EMAIL_PATTERN,
  NAME_MAX_LENGTH,
  QUERY_PARAMS,
  SEARCH_DEBOUNCE_MS,
  SEARCH_MAX_LENGTH,
  STATUS_OPTIONS,
} from './customers.config';
import {
  firstValidationMessage,
  nextSort,
  toCustomersQuery,
  toFilterTabs,
  toListParams,
  toListView,
} from './customers.functions';
import {
  Customer,
  CustomerFormField,
  CustomerFormModalState,
  CustomerSortField,
  CustomerStatus,
  StatusFilter,
  SubmitResult,
} from './customers.model';
import { CustomersProxy } from './customers.proxy';

const required: ValidatorFn = (control: AbstractControl<string>) =>
  control.value.trim() === '' ? { required: true } : null;

const email: ValidatorFn = (control: AbstractControl<string>) => {
  const value = control.value.trim();
  return value === '' || EMAIL_PATTERN.test(value) ? null : { email: true };
};

@Injectable()
export class CustomersState {
  private proxy = inject(CustomersProxy);
  private formBuilder = inject(NonNullableFormBuilder);
  private queryEngine = queryEngine(toListParams, (params) => this.proxy.list(toCustomersQuery(params)));

  searchMaxLength = SEARCH_MAX_LENGTH;
  searchDebounceMs = SEARCH_DEBOUNCE_MS;
  statusOptions = STATUS_OPTIONS;
  nameMaxLength = NAME_MAX_LENGTH;
  emailMaxLength = EMAIL_MAX_LENGTH;

  term = linkedSignal<string, string>({
    source: () => this.queryEngine.query().term,
    computation: (urlTerm, typed) => (typed?.value.trim() === urlTerm ? typed.value : urlTerm),
  });
  statusFilter = computed(() => this.queryEngine.query().statusFilter);
  sort = computed(() => this.queryEngine.query().sort);
  customers = computed(() => this.queryEngine.result()?.items ?? []);
  counts = computed(() => this.queryEngine.result()?.counts);
  view = computed(() => toListView(this.queryEngine.result()));
  tabs = computed(() => toFilterTabs(this.counts(), this.statusFilter()));
  listError = computed(() => {
    const error = this.queryEngine.error();
    if (error === undefined) {
      return null;
    }
    return toGlobalErrorMessage(error instanceof HttpErrorResponse ? error.status : undefined);
  });

  formModal = signal<CustomerFormModalState | null>(null);
  form = this.formBuilder.group({
    name: ['', [required, Validators.maxLength(NAME_MAX_LENGTH)]],
    email: ['', [required, email, Validators.maxLength(EMAIL_MAX_LENGTH)]],
    status: this.formBuilder.control<CustomerStatus>('active'),
  });
  saving = signal(false);
  submitError = signal<string | null>(null);
  formHeading = computed(() => (this.formModal()?.customer ? 'Edit customer' : 'New customer'));
  saveLabel = computed(() => (this.formModal()?.customer ? 'Save changes' : 'Create customer'));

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

  openForm(customer?: Customer): void {
    this.form.reset(customer && { name: customer.name, email: customer.email, status: customer.status });
    this.submitError.set(null);
    this.formModal.set({ customer });
  }

  closeForm(): void {
    this.formModal.set(null);
  }

  fieldError(control: AbstractControl): string | null {
    return control.touched ? firstValidationMessage(control.errors) : null;
  }

  async submitForm(modal: ModalComponent, inputs: Record<CustomerFormField, HTMLInputElement>): Promise<void> {
    const result = await this.save();
    if (result.ok) {
      modal.close();
    } else if (result.invalidField) {
      inputs[result.invalidField].focus();
    }
  }

  private async save(): Promise<SubmitResult> {
    if (this.saving()) {
      return { ok: false };
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return { ok: false, invalidField: this.form.controls.name.invalid ? 'name' : 'email' };
    }

    const customer = this.formModal()?.customer;
    if (customer && this.form.pristine) {
      return { ok: true };
    }

    this.saving.set(true);
    this.submitError.set(null);
    try {
      const input = this.form.getRawValue();
      await firstValueFrom(customer ? this.proxy.update(customer.id, input) : this.proxy.create(input));
    } catch (error) {
      const httpStatus = error instanceof HttpErrorResponse ? error.status : undefined;
      if (httpStatus === 409) {
        this.form.controls.email.setErrors({ taken: true });
        this.form.controls.email.markAsTouched();
        return { ok: false, invalidField: 'email' };
      }
      this.submitError.set(toGlobalErrorMessage(httpStatus));
      return { ok: false };
    } finally {
      this.saving.set(false);
    }

    this.list();
    return { ok: true };
  }
}
