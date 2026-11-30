import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService, AdminAuditLogItem } from '../../../core/services/admin-api.service';
import { ToastStateService } from '../../../core/state/toast-state.service';

@Component({
  selector: 'app-admin-audit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="space-y-6">
      <nav aria-label="Ruta de navegación" class="flex items-center gap-2 text-xs text-[#527588] dark:text-[#B8DFEF]">
        <span>Administración</span>
        <span aria-hidden="true">/</span>
        <span class="font-semibold text-[#04202E] dark:text-white">Bitácora de Auditoría</span>
      </nav>

      <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E1F2FA] dark:bg-[#0A2535] border border-[#98D5EE] dark:border-[#1D4960] text-[11px] font-bold text-[#1786B4] dark:text-[#4FB3DA]">
            Registro Inmutable · P-ADM-11
          </span>
          <h1 class="text-xl sm:text-2xl font-extrabold text-[#04202E] dark:text-white tracking-tight">
            Bitácora de Auditoría del Sistema
          </h1>
          <p class="text-xs sm:text-sm text-[#527588] dark:text-[#B8DFEF]">
            Trazabilidad de solo lectura de eventos críticos capturados por AOP ({{ totalElementos() }} registros).
          </p>
        </div>

        <button
          type="button"
          (click)="exportCsv()"
          [disabled]="exporting()"
          class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1786B4] hover:bg-[#0F5E83] disabled:opacity-60 text-white text-xs font-semibold shrink-0 transition-colors"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
          </svg>
          <span>{{ exporting() ? 'Exportando...' : 'Exportar CSV' }}</span>
        </button>
      </div>

      <!-- Filtros -->
      <form (ngSubmit)="applyFilters()" class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-4 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3">
        <input
          type="text"
          [(ngModel)]="accionFilter"
          name="accion"
          placeholder="Filtrar por acción (ej. ADMIN_PRODUCT_MODERATION)"
          class="px-3.5 py-2 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] text-xs text-[#04202E] dark:text-white"
        />
        <input
          type="text"
          [(ngModel)]="usuarioFilter"
          name="usuario"
          placeholder="Filtrar por usuario/correo..."
          class="px-3.5 py-2 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] text-xs text-[#04202E] dark:text-white"
        />
        <select
          [(ngModel)]="resultadoFilter"
          name="resultado"
          aria-label="Filtrar por resultado"
          class="px-3.5 py-2 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] text-xs text-[#04202E] dark:text-white"
        >
          <option value="">Resultado: Todos</option>
          <option value="OK">OK</option>
          <option value="ERROR">ERROR</option>
        </select>
        <div class="flex items-center gap-2">
          <button type="submit" class="flex-1 py-2 rounded-xl bg-[#1786B4] hover:bg-[#0F5E83] text-white text-xs font-semibold">
            Filtrar
          </button>
          <button type="button" (click)="clearFilters()" class="px-3 py-2 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] text-xs font-semibold text-[#0A3C55] dark:text-[#E1F2FA]">
            Limpiar
          </button>
        </div>
      </form>

      @if (errorMessage()) {
        <div class="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-5 flex items-center justify-between gap-4">
          <p class="text-xs sm:text-sm font-medium text-rose-700 dark:text-rose-200">{{ errorMessage() }}</p>
          <button type="button" (click)="loadLogs()" class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shrink-0">
            Reintentar
          </button>
        </div>
      }

      @if (loading() && logs().length === 0) {
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 animate-pulse space-y-3">
          @for (n of [1, 2, 3, 4]; track n) {
            <div class="h-10 bg-[#E1F2FA] dark:bg-[#153F58] rounded-xl"></div>
          }
        </div>
      } @else {
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] overflow-hidden shadow-sm">
          <div class="b2b-table-wrapper overflow-x-auto">
            <table class="b2b-table w-full min-w-[880px] text-left border-collapse text-xs">
              <thead>
                <tr class="bg-[#E1F2FA] dark:bg-[#114662] text-[#0A3C55] dark:text-[#BCE6FA] border-b-2 border-[#7CC5E6] dark:border-[#2C7DA3] text-[11px] font-extrabold uppercase tracking-wider">
                  <th class="py-3 px-4">Timestamp</th>
                  <th class="py-3 px-4">Usuario</th>
                  <th class="py-3 px-4">IP</th>
                  <th class="py-3 px-4">Acción / Método</th>
                  <th class="py-3 px-4">Resultado</th>
                  <th class="py-3 px-4 text-right">Duración</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#D8ECF6] dark:divide-[#1D4960]">
                @for (log of logs(); track log.id) {
                  <tr class="hover:bg-[#EBF6FC] dark:hover:bg-[#153F58] transition-colors">
                    <td class="py-3 px-4 font-mono text-[11px] text-[#527588] dark:text-[#B8DFEF] whitespace-nowrap">
                      {{ log.timestamp | date:'dd/MM/yyyy HH:mm:ss' }}
                    </td>
                    <td class="py-3 px-4 font-semibold text-[#04202E] dark:text-white">{{ log.usuario }}</td>
                    <td class="py-3 px-4 font-mono text-[11px] text-[#527588] dark:text-[#B8DFEF]">{{ log.ip || 'INTERNAL' }}</td>
                    <td class="py-3 px-4 max-w-[280px]">
                      <p class="font-mono font-bold text-[#1786B4] dark:text-[#4FB3DA]">{{ log.accion }}</p>
                      <p class="text-[11px] text-[#527588] dark:text-[#B8DFEF] truncate" [title]="log.metodo">{{ log.metodo }}</p>
                    </td>
                    <td class="py-3 px-4 max-w-[200px]">
                      <span
                        [class]="log.resultado === 'OK'
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                          : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'"
                        class="inline-block px-2 py-0.5 rounded-full border text-[10px] font-bold truncate max-w-full"
                        [title]="log.resultado"
                      >
                        {{ log.resultado }}
                      </span>
                    </td>
                    <td class="py-3 px-4 text-right font-mono text-[#04202E] dark:text-white whitespace-nowrap">
                      {{ log.duracionMs }} ms
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="6" class="py-10 text-center text-xs text-[#527588] dark:text-[#B8DFEF]">
                      No hay eventos de auditoría que coincidan con los filtros.
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          @if (totalPaginas() > 1) {
            <div class="px-5 py-3 border-t border-[#CFE4EE] dark:border-[#1D4960] flex items-center justify-between text-xs">
              <span class="text-[#527588] dark:text-[#B8DFEF]">Página {{ page() + 1 }} de {{ totalPaginas() }}</span>
              <div class="flex items-center gap-2">
                <button type="button" (click)="goToPage(page() - 1)" [disabled]="page() === 0" class="px-3 py-1.5 rounded-lg border border-[#CFE4EE] dark:border-[#1D4960] disabled:opacity-40 font-semibold">
                  Anterior
                </button>
                <button type="button" (click)="goToPage(page() + 1)" [disabled]="esUltima()" class="px-3 py-1.5 rounded-lg border border-[#CFE4EE] dark:border-[#1D4960] disabled:opacity-40 font-semibold">
                  Siguiente
                </button>
              </div>
            </div>
          }
        </div>
      }
    </section>
  `
})
export class AdminAuditComponent implements OnInit {
  private readonly adminApi = inject(AdminApiService);
  private readonly toast = inject(ToastStateService);

  public accionFilter = '';
  public usuarioFilter = '';
  public resultadoFilter = '';

  public readonly logs = signal<AdminAuditLogItem[]>([]);
  public readonly loading = signal(false);
  public readonly exporting = signal(false);
  public readonly errorMessage = signal<string | null>(null);
  public readonly page = signal(0);
  public readonly totalPaginas = signal(0);
  public readonly totalElementos = signal(0);
  public readonly esUltima = signal(true);

  ngOnInit(): void {
    this.loadLogs();
  }

  public applyFilters(): void {
    this.page.set(0);
    this.loadLogs();
  }

  public clearFilters(): void {
    this.accionFilter = '';
    this.usuarioFilter = '';
    this.resultadoFilter = '';
    this.page.set(0);
    this.loadLogs();
  }

  public goToPage(nextPage: number): void {
    if (nextPage < 0 || nextPage >= this.totalPaginas()) return;
    this.page.set(nextPage);
    this.loadLogs();
  }

  public loadLogs(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.adminApi.getAuditLogs(this.accionFilter, this.usuarioFilter, this.resultadoFilter, this.page(), 20).subscribe({
      next: (res) => {
        this.logs.set(res.contenido);
        this.totalPaginas.set(res.totalPaginas);
        this.totalElementos.set(res.totalElementos);
        this.esUltima.set(res.esUltima);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.mensaje || 'No se pudo cargar la bitácora de auditoría.');
        this.loading.set(false);
      }
    });
  }

  public exportCsv(): void {
    this.exporting.set(true);
    this.adminApi.downloadReport('audit').subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'compunex-auditoria-sistema.csv';
        a.click();
        window.URL.revokeObjectURL(url);
        this.exporting.set(false);
        this.toast.success('Auditoría exportada', 'Se descargó compunex-auditoria-sistema.csv.');
      },
      error: () => {
        this.exporting.set(false);
        this.toast.error('Error', 'No se pudo exportar la bitácora en CSV.');
      }
    });
  }
}
