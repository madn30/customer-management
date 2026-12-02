import { ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { EMAIL_MAX_LENGTH, NAME_MAX_LENGTH, STATUS_OPTIONS } from '../../services/customers.config';
import { CustomersState } from '../../services/customers.state';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ButtonComponent, ModalComponent, ReactiveFormsModule],
  selector: 'app-customer-form',
  styleUrl: './customer-form.component.scss',
  templateUrl: './customer-form.component.html',
})
export class CustomerFormComponent {
  protected state = inject(CustomersState);
  protected statusOptions = STATUS_OPTIONS;
  protected nameMaxLength = NAME_MAX_LENGTH;
  protected emailMaxLength = EMAIL_MAX_LENGTH;

  private modal = viewChild.required(ModalComponent);
  private nameInput = viewChild.required<ElementRef<HTMLInputElement>>('nameInput');
  private emailInput = viewChild.required<ElementRef<HTMLInputElement>>('emailInput');

  protected async submit(): Promise<void> {
    const result = await this.state.submitForm();
    if (result.ok) {
      this.modal().close();
    } else if (result.invalidField) {
      const input = result.invalidField === 'name' ? this.nameInput() : this.emailInput();
      input.nativeElement.focus();
    }
  }
}
