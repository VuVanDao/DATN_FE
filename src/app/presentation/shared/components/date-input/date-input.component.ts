import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  forwardRef,
  input,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-date-input',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './date-input.component.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DateInputComponent),
      multi: true,
    },
  ],
})
export class DateInputComponent implements ControlValueAccessor {
  readonly min = input<string | null | undefined>(null);
  readonly max = input<string | null | undefined>(null);
  readonly placeholder = input<string>('dd/mm/yyyy');
  readonly hasError = input<boolean>(false);
  readonly size = input<'sm' | 'md'>('md');
  readonly disabled = input<boolean>(false);

  readonly valueChange = output<string>();

  readonly internalValue = signal<string>('');
  private readonly formDisabled = signal<boolean>(false);

  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  readonly displayValue = computed(() => {
    const val = this.internalValue().trim();
    if (!val) return '';
    const parts = val.split('-');
    if (parts.length !== 3) return val;
    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  });

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string | null | undefined): void {
    this.internalValue.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  openPicker(inputEl: HTMLInputElement): void {
    if (this.isDisabled()) return;
    try {
      if (typeof inputEl.showPicker === 'function') {
        inputEl.showPicker();
      } else {
        inputEl.focus();
      }
    } catch {
      inputEl.focus();
    }
  }

  onNativeChange(value: string): void {
    const normalized = value ?? '';
    this.internalValue.set(normalized);
    this.onChange(normalized);
    this.onTouched();
    this.valueChange.emit(normalized);
  }
}
