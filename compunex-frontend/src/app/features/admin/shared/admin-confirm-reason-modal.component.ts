import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-confirm-reason-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (open) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#04202E]/65 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="titleId"
      >
        <div class="w-full max-w-md rounded-2xl bg-white dark:bg-[#0F3043] border border-[#CFE4EE] dark:border-[#1D4960] shadow-2xl overflow-hidden">
          <div class="px-5 py-4 border-b border-[#CFE4EE] dark:border-[#1D4960] flex items-center justify-between gap-3">
            <h2 [id]="titleId" class="text-sm sm:text-base font-extrabold text-[#04202E] dark:text-white">
              {{ title }}
            </h2>
            <button
              type="button"
              (click)="onCancel()"
              class="p-1 rounded-lg text-[#527588] hover:text-[#04202E] dark:text-[#98D5EE] dark:hover:text-white hover:bg-[#E1F2FA] dark:hover:bg-[#153F58]"
              aria-label="Cerrar modal"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div class="p-5 space-y-4">
            @if (description) {
              <p class="text-xs sm:text-sm text-[#527588] dark:text-[#B8DFEF] leading-relaxed">
                {{ description }}
              </p>
            }

            <div class="space-y-1.5">
              <label for="admin-reason-textarea" class="block text-xs font-bold text-[#04202E] dark:text-white">
                {{ reasonLabel }}
                @if (requireReason) {
                  <span class="text-rose-600 dark:text-rose-400">*</span>
                } @else {
                  <span class="font-normal text-[#527588] dark:text-[#B8DFEF]">(Opcional)</span>
                }
              </label>
              <textarea
                id="admin-reason-textarea"
                [(ngModel)]="reason"
                (ngModelChange)="touched = true"
                rows="3"
                [placeholder]="placeholder"
                class="w-full rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] px-3.5 py-2.5 text-xs text-[#04202E] dark:text-white placeholder:text-[#527588] focus:outline-none focus:ring-2 focus:ring-[#1786B4] resize-none"
              ></textarea>
              @if (requireReason && touched && !reason.trim()) {
                <p class="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                  Debes ingresar un motivo válido antes de confirmar.
                </p>
              }
            </div>
          </div>

          <div class="px-5 py-3.5 bg-[#F4F9FC] dark:bg-[#0A2535] border-t border-[#CFE4EE] dark:border-[#1D4960] flex items-center justify-end gap-2.5">
            <button
              type="button"
              (click)="onCancel()"
              [disabled]="busy"
              class="px-4 py-2 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-white dark:bg-[#0F3043] hover:bg-[#E1F2FA] dark:hover:bg-[#153F58] text-xs font-semibold text-[#0A3C55] dark:text-[#E1F2FA] transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              (click)="onConfirm()"
              [disabled]="busy || (requireReason && !reason.trim())"
              [class]="danger
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-[#1786B4] hover:bg-[#0F5E83] text-white'"
              class="px-4 py-2 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed text-xs font-semibold transition-colors"
            >
              {{ busy ? 'Procesando...' : confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class AdminConfirmReasonModalComponent implements OnChanges {
  @Input() open = false;
  @Input() title = 'Confirmar acción';
  @Input() description = '';
  @Input() reasonLabel = 'Motivo';
  @Input() placeholder = 'Describe el motivo de la decisión administrativa...';
  @Input() confirmLabel = 'Confirmar';
  @Input() requireReason = false;
  @Input() danger = true;
  @Input() busy = false;

  @Output() cancelled = new EventEmitter<void>();
  @Output() confirmed = new EventEmitter<string>();

  public readonly titleId = 'admin-confirm-modal-title';
  public reason = '';
  public touched = false;

  ngOnChanges(): void {
    if (!this.open) {
      this.reason = '';
      this.touched = false;
    }
  }

  public onCancel(): void {
    this.cancelled.emit();
  }

  public onConfirm(): void {
    this.touched = true;
    if (this.requireReason && !this.reason.trim()) {
      return;
    }
    this.confirmed.emit(this.reason.trim());
  }
}
