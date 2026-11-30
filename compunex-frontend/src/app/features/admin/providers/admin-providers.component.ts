import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminApiService, AdminProviderItem } from '../../../core/services/admin-api.service';
import { ToastStateService } from '../../../core/state/toast-state.service';
import { AdminFilterBarComponent, AdminFilterSelectConfig } from '../shared/admin-filter-bar.component';

@Component({
  selector: 'app-admin-providers',
  standalone: true,
  imports: [CommonModule, RouterLink, AdminFilterBarComponent],
  template: `
    <section class="space-y-6">
      <nav aria-label="Ruta de navegación" class="flex items-center gap-2 text-xs text-[#527588] dark:text-[#B8DFEF]">
        <span>Administración</span>
        <span aria-hidden="true">/</span>
        <span class="font-semibold text-[#04202E] dark:text-white">Proveedores</span>
      </nav>

      <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <h1 class="text-xl sm:text-2xl font-extrabold text-[#04202E] dark:text-white tracking-tight">
            Directorio de Proveedores B2B
          </h1>
          <p class="text-xs sm:text-sm text-[#527588] dark:text-[#B8DFEF]">
            Verifica identidad fiscal (RUC), destaca mayoristas e inspecciona su ficha operativa ({{ filteredProviders().length }} de {{ providers().length }}).
          </p>
        </div>

        <button
          type="button"
          (click)="loadProviders()"
          [disabled]="loading()"
          class="px-4 py-2.5 rounded-xl bg-[#1786B4] hover:bg-[#0F5E83] disabled:opacity-60 text-white text-xs font-semibold shrink-0 transition-colors"
        >
          {{ loading() ? 'Cargando...' : 'Refrescar' }}
        </button>
      </div>

      <app-admin-filter-bar
        searchPlaceholder="Buscar por razón social, RUC o ciudad..."
        [searchValue]="searchTerm()"
        [selects]="filterSelects"
        [selectValues]="{ verificado: verificadoFilter() }"
        (searchChange)="searchTerm.set($event)"
        (selectChange)="onFilterSelect($event)"
        (clearFilters)="clearFilters()"
      />

      @if (errorMessage()) {
        <div class="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-5 flex items-center justify-between gap-4">
          <p class="text-xs sm:text-sm font-medium text-rose-700 dark:text-rose-200">{{ errorMessage() }}</p>
          <button type="button" (click)="loadProviders()" class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shrink-0">
            Reintentar
          </button>
        </div>
      }

      @if (loading() && providers().length === 0) {
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 animate-pulse space-y-3">
          @for (n of [1, 2, 3]; track n) {
            <div class="h-12 bg-[#E1F2FA] dark:bg-[#153F58] rounded-xl"></div>
          }
        </div>
      } @else {
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] overflow-hidden shadow-sm">
          <div class="b2b-table-wrapper overflow-x-auto">
            <table class="b2b-table w-full min-w-[820px] text-left border-collapse text-xs">
              <thead>
                <tr class="bg-[#E1F2FA] dark:bg-[#114662] text-[#0A3C55] dark:text-[#BCE6FA] border-b-2 border-[#7CC5E6] dark:border-[#2C7DA3] text-[11px] font-extrabold uppercase tracking-wider">
                  <th class="py-3 px-4">Razón Social</th>
                  <th class="py-3 px-4">RUC</th>
                  <th class="py-3 px-4">Ciudad</th>
                  <th class="py-3 px-4 text-right">Productos</th>
                  <th class="py-3 px-4">Verificación</th>
                  <th class="py-3 px-4">Destacado</th>
                  <th class="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#D8ECF6] dark:divide-[#1D4960]">
                @for (prov of filteredProviders(); track prov.proveedorId) {
                  <tr class="hover:bg-[#EBF6FC] dark:hover:bg-[#153F58] transition-colors">
                    <td class="py-3 px-4">
                      <p class="font-bold text-[#04202E] dark:text-white">{{ prov.razonSocial }}</p>
                      <p class="text-[11px] text-[#527588] dark:text-[#B8DFEF]">{{ prov.nombreComercial }}</p>
                    </td>
                    <td class="py-3 px-4 font-mono text-[#0A3C55] dark:text-[#E1F2FA]">{{ prov.ruc }}</td>
                    <td class="py-3 px-4 text-[#527588] dark:text-[#B8DFEF]">{{ prov.ciudad || 'Lima' }}</td>
                    <td class="py-3 px-4 text-right font-mono font-semibold text-[#04202E] dark:text-white">
                      {{ prov.totalProductos }}
                    </td>
                    <td class="py-3 px-4">
                      <span
                        [class]="prov.verificado
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
                          : 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'"
                        class="px-2 py-0.5 rounded-full border text-[10px] font-bold"
                      >
                        {{ prov.verificado ? 'VERIFICADO' : 'PENDIENTE' }}
                      </span>
                    </td>
                    <td class="py-3 px-4">
                      <span
                        [class]="prov.destacado
                          ? 'bg-[#E1F2FA] dark:bg-[#0A2535] text-[#1786B4] dark:text-[#4FB3DA] border-[#98D5EE] dark:border-[#1D4960]'
                          : 'bg-slate-100 dark:bg-slate-800/50 text-slate-500 border-slate-200 dark:border-slate-700'"
                        class="px-2 py-0.5 rounded-full border text-[10px] font-bold"
                      >
                        {{ prov.destacado ? 'DESTACADO' : 'ESTÁNDAR' }}
                      </span>
                    </td>
                    <td class="py-3 px-4 text-right">
                      <div class="inline-flex items-center gap-1.5">
                        <a
                          [routerLink]="['/admin/providers', prov.proveedorId]"
                          class="px-2.5 py-1 rounded-lg border border-[#98D5EE] dark:border-[#1D4960] bg-[#E1F2FA] dark:bg-[#0A2535] hover:bg-[#CFE4EE] dark:hover:bg-[#153F58] text-[11px] font-semibold text-[#0A3C55] dark:text-[#4FB3DA]"
                        >
                          Ver Ficha
                        </a>
                        <button
                          type="button"
                          (click)="toggleVerify(prov)"
                          class="px-2.5 py-1 rounded-lg bg-[#1786B4] hover:bg-[#0F5E83] text-white text-[11px] font-semibold"
                        >
                          {{ prov.verificado ? 'Revocar' : 'Verificar' }}
                        </button>
                        <button
                          type="button"
                          (click)="toggleFeatured(prov)"
                          class="px-2.5 py-1 rounded-lg border border-[#CFE4EE] dark:border-[#1D4960] hover:bg-[#E1F2FA] dark:hover:bg-[#153F58] text-[11px] font-semibold text-[#0A3C55] dark:text-[#E1F2FA]"
                        >
                          {{ prov.destacado ? 'Quitar Dest.' : 'Destacar' }}
                        </button>
                      </div>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="7" class="py-10 text-center text-xs text-[#527588] dark:text-[#B8DFEF]">
                      No hay proveedores que coincidan con los filtros.
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </section>
  `
})
export class AdminProvidersComponent implements OnInit {
  private readonly adminApi = inject(AdminApiService);
  private readonly toast = inject(ToastStateService);

  public readonly providers = signal<AdminProviderItem[]>([]);
  public readonly loading = signal(false);
  public readonly errorMessage = signal<string | null>(null);
  public readonly searchTerm = signal('');
  public readonly verificadoFilter = signal('');

  public readonly filterSelects: AdminFilterSelectConfig[] = [
    {
      key: 'verificado',
      label: 'Verificación',
      options: [
        { value: 'VERIFICADO', label: 'VERIFICADO' },
        { value: 'PENDIENTE', label: 'PENDIENTE' }
      ]
    }
  ];

  public readonly filteredProviders = computed(() => {
    const q = this.searchTerm().trim().toLowerCase();
    const v = this.verificadoFilter();
    return this.providers().filter(p => {
      const matchQ = !q
        || p.razonSocial.toLowerCase().includes(q)
        || (p.nombreComercial || '').toLowerCase().includes(q)
        || p.ruc.toLowerCase().includes(q)
        || (p.ciudad || '').toLowerCase().includes(q);
      const matchV = !v || (v === 'VERIFICADO' ? p.verificado : !p.verificado);
      return matchQ && matchV;
    });
  });

  ngOnInit(): void {
    this.loadProviders();
  }

  public onFilterSelect(ev: { key: string; value: string }): void {
    if (ev.key === 'verificado') this.verificadoFilter.set(ev.value);
  }

  public clearFilters(): void {
    this.searchTerm.set('');
    this.verificadoFilter.set('');
  }

  public loadProviders(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.adminApi.getProviders().subscribe({
      next: (data) => {
        this.providers.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.mensaje || err?.error?.message || 'No se pudieron cargar los proveedores.');
        this.loading.set(false);
      }
    });
  }

  public toggleVerify(prov: AdminProviderItem): void {
    this.updateProvider(prov.proveedorId, !prov.verificado, prov.destacado);
  }

  public toggleFeatured(prov: AdminProviderItem): void {
    this.updateProvider(prov.proveedorId, prov.verificado, !prov.destacado);
  }

  private updateProvider(id: number, verificado: boolean, destacado: boolean): void {
    this.adminApi.verifyProvider(id, verificado, destacado).subscribe({
      next: (updated) => {
        this.providers.update(list => list.map(p => (p.proveedorId === updated.proveedorId ? updated : p)));
        this.toast.success('Proveedor actualizado', `${updated.razonSocial} actualizado correctamente.`);
      },
      error: (err) => {
        this.toast.error('Error', err?.error?.mensaje || err?.error?.message || 'No se pudo actualizar el proveedor.');
      }
    });
  }
}
