import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, input, output, viewChild } from '@angular/core';

import { IconComponent } from '../icon/icon.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  selector: 'app-modal',
  styleUrl: './modal.component.scss',
  templateUrl: './modal.component.html',
})
export class ModalComponent implements AfterViewInit {
  heading = input.required<string>();
  busy = input(false);

  closed = output<void>();

  private dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private pressStartedOnBackdrop = false;

  ngAfterViewInit(): void {
    this.dialog().nativeElement.showModal();
  }

  close(): void {
    this.dialog().nativeElement.close();
  }

  protected keepOpenWhileBusy(event: Event): void {
    if (this.busy()) {
      event.preventDefault();
    }
  }

  protected trackBackdropPress(event: MouseEvent): void {
    this.pressStartedOnBackdrop = event.target === this.dialog().nativeElement;
    if (this.pressStartedOnBackdrop) {
      event.preventDefault();
    }
  }

  protected closeFromBackdrop(event: MouseEvent): void {
    if (this.pressStartedOnBackdrop && event.target === this.dialog().nativeElement && !this.busy()) {
      this.close();
    }
  }
}
