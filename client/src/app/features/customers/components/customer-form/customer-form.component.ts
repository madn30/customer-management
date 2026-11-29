import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidatorFn } from '@angular/forms';

import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { firstValidationMessage } from '../../services/customers.functions';
import { Customer, CustomerStatus } from '../../services/customers.model';
import { EMAIL_MAX_LENGTH, EMAIL_PATTERN, NAME_MAX_LENGTH, STATUS_OPTIONS } from '../../services/customers.config';
import { CustomersState } from '../../services/customers.state';

const required: ValidatorFn = (control: AbstractControl<string>) =>
  control.value.trim() === '' ? { required: true } : null;

const email: ValidatorFn = (control: AbstractControl<string>) => {
  const value = control.value.trim();
  return value === '' || EMAIL_PATTERN.test(value) ? null : { email: true };
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ButtonComponent, ModalComponent, ReactiveFormsModule],
  selector: 'app-customer-form',
  styleUrl: './customer-form.component.scss',
  templateUrl: './customer-form.component.html',
})
export class CustomerFormComponent implements OnInit {
  customer = input<Customer>();
  closed = output<void>();

  private state = inject(CustomersState);
  private formBuilder = inject(NonNullableFormBuilder);
  private modal = viewChild.required(ModalComponent);
  private nameInput = viewChild.required<ElementRef<HTMLInputElement>>('nameInput');
  private emailInput = viewChild.required<ElementRef<HTMLInputElement>>('emailInput');

  protected statusOptions = STATUS_OPTIONS;
  protected nameMaxLength = NAME_MAX_LENGTH;
  protected emailMaxLength = EMAIL_MAX_LENGTH;
  protected saving = signal(false);
  protected submitError = signal<string | null>(null);

  protected form = this.formBuilder.group({
    name: ['', [required, Validators.maxLength(NAME_MAX_LENGTH)]],
    email: ['', [required, email, Validators.maxLength(EMAIL_MAX_LENGTH)]],
    status: this.formBuilder.control<CustomerStatus>('active'),
  });

  protected heading = computed(() => (this.customer() ? 'Edit customer' : 'New customer'));
  protected saveLabel = computed(() => (this.customer() ? 'Save changes' : 'Create customer'));

  ngOnInit(): void {
    const customer = this.customer();
    if (customer) {
      this.form.reset({ name: customer.name, email: customer.email, status: customer.status });
    }
  }

  protected errorMessage(control: AbstractControl): string | null {
    return control.touched ? firstValidationMessage(control.errors) : null;
  }

  protected async submit(): Promise<void> {
    if (this.saving()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focusFirstInvalidField();
      return;
    }

    const customer = this.customer();
    if (customer && this.form.pristine) {
      this.modal().close();
      return;
    }

    this.saving.set(true);
    this.submitError.set(null);
    const result = await this.state.save(this.form.getRawValue(), customer?.id);
    this.saving.set(false);

    if (result.ok) {
      this.modal().close();
    } else if (result.reason === 'email_taken') {
      this.showEmailTaken();
    } else {
      this.submitError.set(result.message);
    }
  }

  private focusFirstInvalidField(): void {
    const field = this.form.controls.name.invalid ? this.nameInput() : this.emailInput();
    field.nativeElement.focus();
  }

  private showEmailTaken(): void {
    this.form.controls.email.setErrors({ taken: true });
    this.form.controls.email.markAsTouched();
    this.emailInput().nativeElement.focus();
  }
}
