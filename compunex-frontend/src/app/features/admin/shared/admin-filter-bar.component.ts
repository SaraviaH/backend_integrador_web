import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface AdminFilterSelectConfig {
  key: string;
  label: string;
  options: { value: string; label: string }[];
}

@Component({
  selector: 'app-admin-filter-bar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-4 shadow-sm flex flex-col lg:flex-row lg:items-center gap-3">
      <!-- Buscador -->
      <div class="relative flex-1 min-w-[200px]">
        <svg class="w-4 h-4 text-[#527588] dark:text-[#7CC5E6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
        <input
          type="text"
          [ngModel]="searchValue"
          (ngModelChange)="searchChange.emit($event)"
          [placeholder]="searchPlaceholder"
          class="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] text-xs text-[#04202E] dark:text-white placeholder:text-[#527588] focus:outline-none focus:ring-2 focus:ring-[#1786B4]"
        />
      </div>

      <!-- Selects configurables -->
      <div class="flex flex-wrap items-center gap-2.5">
        @for (sel of selects; track sel.key) {
          <select
            [attr.aria-label]="sel.label"
            [ngModel]="selectValues[sel.key] || ''"
            (ngModelChange)="onSelectChange(sel.key, $event)"
            class="rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] px-3 py-2 text-xs font-medium text-[#04202E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1786B4]"
          >
            <option value="">{{ sel.label }}: Todos</option>
            @for (opt of sel.options; track opt.value) {
              <option [value]="opt.value">{{ opt.label }}</option>
            }
          </select>
        }

        @if (hasActiveFilters()) {
          <button
            type="button"
            (click)="clearFilters.emit()"
            class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] hover:bg-[#E1F2FA] dark:hover:bg-[#153F58] text-xs font-semibold text-[#0A3C55] dark:text-[#E1F2FA] transition-colors"
          >
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span>Limpiar</span>
          </button>
        }
      </div>
    </div>
  `
})
export class AdminFilterBarComponent {
  @Input() searchPlaceholder = 'Buscar...';
  @Input() searchValue = '';
  @Input() selects: AdminFilterSelectConfig[] = [];
  @Input() selectValues: Record<string, string> = {};

  @Output() searchChange = new EventEmitter<string>();
  @Output() selectChange = new EventEmitter<{ key: string; value: string }>();
  @Output() clearFilters = new EventEmitter<void>();

  public onSelectChange(key: string, value: string): void {
    this.selectChange.emit({ key, value });
  }

  public hasActiveFilters(): boolean {
    if (this.searchValue.trim().length > 0) return true;
    return Object.values(this.selectValues).some(v => Boolean(v && v.trim()));
  }
}
