import { CommonModule } from '@angular/common';
import { Component, effect, inject, input, output } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { AdminUpdateWorkspaceRequest } from '../../../../../../domain/models/admin.model';

export interface AdminEditableWorkspace {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
}

function nonWhitespaceValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (typeof value === 'string' && value.trim().length === 0) {
    return { required: true };
  }
  return null;
}

@Component({
  selector: 'app-admin-workspace-edit-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule],
  templateUrl: './workspace-edit-modal.component.html',
})
export class AdminWorkspaceEditModalComponent {
  private readonly fb = inject(FormBuilder);

  readonly isOpen = input<boolean>(false);
  readonly isSubmitting = input<boolean>(false);
  readonly workspace = input<AdminEditableWorkspace | null>(null);

  readonly closed = output<void>();
  readonly submitted = output<AdminUpdateWorkspaceRequest>();

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, nonWhitespaceValidator, Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(500)]],
  });

  constructor() {
    effect(() => {
      const open = this.isOpen();
      const ws = this.workspace();
      if (open && ws) {
        this.form.reset({
          name: ws.name,
          description: ws.description ?? '',
        });
      }
    });
  }

  get nameControl() {
    return this.form.controls.name;
  }

  get descriptionControl() {
    return this.form.controls.description;
  }

  close(): void {
    if (this.isSubmitting()) return;
    this.closed.emit();
  }

  submit(): void {
    if (this.isSubmitting()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const trimmedDesc = raw.description.trim();
    this.submitted.emit({
      name: raw.name.trim(),
      description: trimmedDesc.length > 0 ? trimmedDesc : null,
    });
  }
}
