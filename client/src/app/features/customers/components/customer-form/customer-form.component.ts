import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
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
}
