import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminApiService, AdminProviderApplication } from '../../../core/services/admin-api.service';
import { ToastStateService } from '../../../core/state/toast-state.service';
import { AdminConfirmReasonModalComponent } from '../shared/admin-confirm-reason-modal.component';

type ApplicationTab = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';

@Component({
  selector: 'app-admin-provider-applications',
  standalone: true,
  imports: [CommonModule, AdminConfirmReasonModalComponent],
  template: `
    <section class="space-y-6">
      <nav aria-label="Ruta de navegación" class="flex items-center gap-2 text-xs text-[#527588] dark:text-[#B8DFEF]">
        <span>Administración</span>
        <span aria-hidden="true">/</span>
        <span class="font-semibold text-[#04202E] dark:text-white">Aprobación de Proveedores</span>
      </nav>

      <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E1F2FA] dark:bg-[#0A2535] border border-[#98D5EE] dark:border-[#1D4960] text-[11px] font-bold text-[#1786B4] dark:text-[#4FB3DA]">
            Incorporación B2B · P-ADM-13
          </span>
          <h1 class="text-xl sm:text-2xl font-extrabold text-[#04202E] dark:text-white tracking-tight">
            Bandeja de Solicitudes de Nuevos Proveedores
          </h1>
          <p class="text-xs sm:text-sm text-[#527588] dark:text-[#B8DFEF]">
            Evalúa la documentación comercial y RUC antes de habilitar nuevos mayoristas en COMPUNEX.
          </p>
        </div>

        <button
          type="button"
          (click)="loadApplications()"
          [disabled]="loading()"
          class="px-4 py-2.5 rounded-xl bg-[#1786B4] hover:bg-[#0F5E83] disabled:opacity-60 text-white text-xs font-semibold shrink-0 transition-colors"
        >
          {{ loading() ? 'Actualizando...' : 'Refrescar' }}
        </button>
      </div>

      <!-- Tabs de estado con contador -->
      <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-1.5 shadow-sm flex flex-wrap gap-1.5">
        @for (t of tabs; track t.key) {
          <button
            type="button"
            (click)="activeTab.set(t.key)"
            [class]="activeTab() === t.key
              ? 'bg-[#1786B4] text-white shadow-sm'
              : 'text-[#0A3C55] dark:text-[#B8DFEF] hover:bg-[#E1F2FA] dark:hover:bg-[#153F58]'"
            class="flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors"
          >
            <span>{{ t.label }}</span>
            <span
              [class]="activeTab() === t.key
                ? 'bg-white/20 text-white'
                : 'bg-[#E1F2FA] dark:bg-[#0A2535] text-[#1786B4] dark:text-[#4FB3DA]'"
              class="px-2 py-0.5 rounded-full text-[11px] font-mono font-extrabold"
            >
              {{ countByState(t.key) }}
            </span>
          </button>
        }
      </div>

      @if (errorMessage()) {
        <div class="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-5 flex items-center justify-between gap-4">
          <p class="text-xs sm:text-sm font-medium text-rose-700 dark:text-rose-200">{{ errorMessage() }}</p>
          <button type="button" (click)="loadApplications()" class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shrink-0">
            Reintentar
          </button>
        </div>
      }

      @if (loading() && applications().length === 0) {
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 animate-pulse space-y-3">
          @for (n of [1, 2, 3]; track n) {
            <div class="h-14 bg-[#E1F2FA] dark:bg-[#153F58] rounded-xl"></div>
          }
        </div>
      } @else {
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] overflow-hidden shadow-sm">
          <div class="b2b-table-wrapper overflow-x-auto">
            <table class="b2b-table w-full min-w-[900px] text-left border-collapse text-xs">
              <thead>
                <tr class="bg-[#E1F2FA] dark:bg-[#114662] text-[#0A3C55] dark:text-[#BCE6FA] border-b-2 border-[#7CC5E6] dark:border-[#2C7DA3] text-[11px] font-extrabold uppercase tracking-wider">
                  <th class="py-3 px-4">Empresa / RUC</th>
                  <th class="py-3 px-4">Contacto</th>
                  <th class="py-3 px-4">Ubicación / Exp.</th>
                  <th class="py-3 px-4">Fecha</th>
                  <th class="py-3 px-4">Estado / Motivo</th>
                  <th class="py-3 px-4 text-right">Decisión</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#D8ECF6] dark:divide-[#1D4960]">
                @for (app of filteredApplications(); track app.solicitudId) {
                  <tr class="hover:bg-[#EBF6FC] dark:hover:bg-[#153F58] transition-colors">
                    <td class="py-3 px-4">
                      <p class="font-bold text-[#04202E] dark:text-white">{{ app.razonSocial }}</p>
                      <p class="text-[11px] text-[#527588] dark:text-[#B8DFEF]">{{ app.nombreComercial }}</p>
                      <p class="font-mono text-[11px] text-[#1786B4] dark:text-[#4FB3DA]">RUC {{ app.ruc }}</p>
                    </td>
                    <td class="py-3 px-4">
                      <p class="text-[#04202E] dark:text-white">{{ app.correoContacto }}</p>
                      <p class="font-mono text-[11px] text-[#527588] dark:text-[#B8DFEF]">{{ app.telefonoContacto }}</p>
                    </td>
                    <td class="py-3 px-4 max-w-[240px]">
                      <p class="font-semibold text-[#04202E] dark:text-white">{{ app.ciudad }} · {{ app.anosMercado || 'Sin dato' }}</p>
                      <p class="text-[11px] text-[#527588] dark:text-[#B8DFEF] truncate" [title]="app.direccion">{{ app.direccion }}</p>
                    </td>
                    <td class="py-3 px-4 font-mono text-[11px] text-[#527588] dark:text-[#B8DFEF] whitespace-nowrap">
                      {{ app.fechaSolicitud | date:'dd/MM/yyyy HH:mm' }}
                    </td>
                    <td class="py-3 px-4 max-w-[220px]">
                      <span
                        [class]="badgeClass(app.estado)"
                        class="px-2 py-0.5 rounded-full border text-[10px] font-bold"
                      >
                        {{ app.estado }}
                      </span>
                      @if (app.motivoRechazo) {
                        <p class="mt-1 text-[11px] text-rose-600 dark:text-rose-300" [title]="app.motivoRechazo">
                          {{ app.motivoRechazo }}
                        </p>
                      }
                    </td>
                    <td class="py-3 px-4 text-right">
                      @if (app.estado === 'PENDIENTE') {
                        <div class="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            [disabled]="busyId() === app.solicitudId"
                            (click)="approve(app)"
                            class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-[11px] font-semibold"
                          >
                            {{ busyId() === app.solicitudId ? 'Procesando...' : 'Aprobar' }}
                          </button>
                          <button
                            type="button"
                            [disabled]="busyId() === app.solicitudId"
                            (click)="openRejectModal(app)"
                            class="px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 disabled:opacity-50 text-[11px] font-semibold"
                          >
                            Rechazar
                          </button>
                        </div>
                      } @else {
                        <span class="text-[11px] text-[#527588] dark:text-[#B8DFEF] font-mono">
                          {{ app.fechaRevision ? (app.fechaRevision | date:'dd/MM/yyyy') : 'Procesada' }}
                        </span>
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="6" class="py-10 text-center text-xs text-[#527588] dark:text-[#B8DFEF]">
                      No hay solicitudes en estado {{ activeTab() }}.
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      <app-admin-confirm-reason-modal
        [open]="rejectTarget() !== null"
        title="Rechazar solicitud de proveedor"
        [description]="'Indica el motivo obligatorio para rechazar a ' + (rejectTarget()?.razonSocial || '') + '.'"
        reasonLabel="Motivo de rechazo"
        placeholder="Ej. El RUC declarado no corresponde al rubro de hardware o figura inactivo..."
        confirmLabel="Confirmar rechazo"
        [requireReason]="true"
        [danger]="true"
        [busy]="busyId() !== null"
        (cancelled)="rejectTarget.set(null)"
        (confirmed)="confirmReject($event)"
      />
    </section>
  `
})
export class AdminProviderApplicationsComponent implements OnInit {
  private readonly adminApi = inject(AdminApiService);
  private readonly toast = inject(ToastStateService);

  public readonly applications = signal<AdminProviderApplication[]>([]);
  public readonly activeTab = signal<ApplicationTab>('PENDIENTE');
  public readonly loading = signal(false);
  public readonly errorMessage = signal<string | null>(null);
  public readonly busyId = signal<number | null>(null);
  public readonly rejectTarget = signal<AdminProviderApplication | null>(null);

  public readonly tabs: { key: ApplicationTab; label: string }[] = [
    { key: 'PENDIENTE', label: 'Pendientes' },
    { key: 'APROBADA', label: 'Aprobadas' },
    { key: 'RECHAZADA', label: 'Rechazadas' }
  ];

  public readonly filteredApplications = computed(() =>
    this.applications().filter(a => a.estado === this.activeTab())
  );

  ngOnInit(): void {
    this.loadApplications();
  }

  public countByState(state: ApplicationTab): number {
    return this.applications().filter(a => a.estado === state).length;
  }

  public loadApplications(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.adminApi.getProviderApplications().subscribe({
      next: (list) => {
        this.applications.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.mensaje || 'No se pudieron cargar las solicitudes de proveedores.');
        this.loading.set(false);
      }
    });
  }

  public approve(app: AdminProviderApplication): void {
    if (this.busyId() !== null) return;
    this.busyId.set(app.solicitudId);
    this.adminApi.approveProviderApplication(app.solicitudId, 'Aprobado desde consola administrativa').subscribe({
      next: (res) => {
        this.applications.update(list =>
          list.map(a =>
            a.solicitudId === app.solicitudId
              ? { ...a, estado: 'APROBADA', fechaRevision: res.fechaRevision, motivoRechazo: null }
              : a
          )
        );
        this.busyId.set(null);
        this.toast.success('Solicitud aprobada', `${app.razonSocial} habilitado como proveedor #${res.proveedorIdCreado}.`);
      },
      error: (err) => {
        this.busyId.set(null);
        this.toast.error('No se pudo aprobar', err?.error?.mensaje || 'Conflicto al aprobar la solicitud (verifica RUC duplicado).');
      }
    });
  }

  public openRejectModal(app: AdminProviderApplication): void {
    this.rejectTarget.set(app);
  }

  public confirmReject(motivo: string): void {
    const app = this.rejectTarget();
    if (!app || this.busyId() !== null) return;
    this.busyId.set(app.solicitudId);
    this.adminApi.rejectProviderApplication(app.solicitudId, motivo).subscribe({
      next: (res) => {
        this.applications.update(list =>
          list.map(a =>
            a.solicitudId === app.solicitudId
              ? { ...a, estado: 'RECHAZADA', motivoRechazo: res.motivoRechazo, fechaRevision: res.fechaRevision }
              : a
          )
        );
        this.busyId.set(null);
        this.rejectTarget.set(null);
        this.toast.success('Solicitud rechazada', `Se registró el rechazo de ${app.razonSocial}.`);
      },
      error: (err) => {
        this.busyId.set(null);
        this.toast.error('Error al rechazar', err?.error?.mensaje || 'No se pudo rechazar la solicitud.');
      }
    });
  }

  public badgeClass(estado: string): string {
    if (estado === 'APROBADA') {
      return 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
    }
    if (estado === 'RECHAZADA') {
      return 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800';
    }
    return 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-700';
  }
}
