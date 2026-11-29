import { Directive, ElementRef, inject, input } from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { Subject, debounce, timer } from 'rxjs';

@Directive({
  host: { '(input)': 'typed.next(field.nativeElement.value)' },
  selector: 'input[appDebounce]',
})
export class DebounceDirective {
  appDebounce = input.required<number>();

  protected field = inject<ElementRef<HTMLInputElement>>(ElementRef);
  protected typed = new Subject<string>();

  debounced = outputFromObservable(this.typed.pipe(debounce(() => timer(this.appDebounce()))));
}
