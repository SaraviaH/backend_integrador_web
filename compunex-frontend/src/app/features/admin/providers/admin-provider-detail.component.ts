import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AdminApiService, AdminProviderDetail } from '../../../core/services/admin-api.service';
import { ToastStateService } from '../../../core/state/toast-state.service';

@Component({
  selector: 'app-admin-provider-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="space-y-6">
      <nav aria-label="Ruta de navegación" class="flex items-center gap-2 text-xs text-[#527588] dark:text-[#B8DFEF]">
        <span>Administración</span>
        <span aria-hidden="true">/</span>
        <a routerLink="/admin/providers" class="hover:text-[#1786B4] dark:hover:text-[#4FB3DA]">Proveedores</a>
        <span aria-hidden="true">/</span>
        <span class="font-semibold text-[#04202E] dark:text-white">{{ provider()?.razonSocial || ('Proveedor #' + providerId()) }}</span>
      </nav>

      @if (loading()) {
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 animate-pulse space-y-4">
          <div class="h-7 w-64 bg-[#E1F2FA] dark:bg-[#153F58] rounded"></div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="h-24 bg-[#E1F2FA] dark:bg-[#153F58] rounded-xl"></div>
            <div class="h-24 bg-[#E1F2FA] dark:bg-[#153F58] rounded-xl"></div>
            <div class="h-24 bg-[#E1F2FA] dark:bg-[#153F58] rounded-xl"></div>
          </div>
        </div>
      } @else if (errorMessage()) {
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-rose-200 dark:border-rose-900/60 p-8 text-center space-y-4 max-w-lg mx-auto">
          <h2 class="text-base font-bold text-rose-700 dark:text-rose-300">No se pudo cargar la ficha del proveedor</h2>
          <p class="text-xs text-[#527588] dark:text-[#B8DFEF]">{{ errorMessage() }}</p>
          <div class="flex items-center justify-center gap-3">
            <a routerLink="/admin/providers" class="px-4 py-2 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] text-xs font-semibold text-[#0A3C55] dark:text-[#E1F2FA]">
              Volver a Proveedores
            </a>
            <button type="button" (click)="loadProvider()" class="px-4 py-2 rounded-xl bg-[#1786B4] hover:bg-[#0F5E83] text-white text-xs font-semibold">
              Reintentar
            </button>
          </div>
        </div>
      } @else {
        @if (provider(); as p) {
        <!-- Cabecera corporativa -->
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="text-xl sm:text-2xl font-extrabold text-[#04202E] dark:text-white">{{ p.razonSocial }}</h1>
              <span
                [class]="p.verificado
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'"
                class="px-2.5 py-0.5 rounded-full border text-[10px] font-bold"
              >
                {{ p.verificado ? 'VERIFICADO' : 'PENDIENTE' }}
              </span>
              @if (p.destacado) {
                <span class="px-2.5 py-0.5 rounded-full border border-[#98D5EE] dark:border-[#1D4960] bg-[#E1F2FA] dark:bg-[#0A2535] text-[10px] font-bold text-[#1786B4] dark:text-[#4FB3DA]">
                  DESTACADO
                </span>
              }
            </div>
            <p class="text-xs text-[#527588] dark:text-[#B8DFEF]">
              {{ p.nombreComercial }} · RUC <strong class="font-mono text-[#04202E] dark:text-white">{{ p.ruc }}</strong> · {{ p.ciudad }}
            </p>
            <p class="text-xs text-[#527588] dark:text-[#B8DFEF]">
              {{ p.direccion }} · Tel: <span class="font-mono">{{ p.telefonoContacto }}</span>
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              [disabled]="updating()"
              (click)="toggleFlag('verificado')"
              class="px-3.5 py-2 rounded-xl bg-[#1786B4] hover:bg-[#0F5E83] disabled:opacity-50 text-white text-xs font-semibold transition-colors"
            >
              {{ p.verificado ? 'Revocar Verificación' : 'Verificar' }}
            </button>
            <button
              type="button"
              [disabled]="updating()"
              (click)="toggleFlag('destacado')"
              class="px-3.5 py-2 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] hover:bg-[#E1F2FA] dark:hover:bg-[#153F58] disabled:opacity-50 text-xs font-semibold text-[#0A3C55] dark:text-[#E1F2FA] transition-colors"
            >
              {{ p.destacado ? 'Quitar Destacado' : 'Destacar' }}
            </button>
            <a routerLink="/admin/providers" class="px-3.5 py-2 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] text-xs font-semibold text-[#527588] dark:text-[#B8DFEF]">
              &larr; Volver
            </a>
          </div>
        </div>

        <!-- 3 Mini-KPIs + Plan SaaS Simulado -->
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <article class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-5 shadow-sm">
            <p class="text-[11px] font-bold uppercase text-[#527588] dark:text-[#B8DFEF]">GMV Acumulado</p>
            <p class="mt-2 text-2xl font-extrabold font-mono text-[#1786B4] dark:text-[#4FB3DA] whitespace-nowrap">
              S/ {{ p.metricas.gmvAcumulado | number:'1.2-2' }}
            </p>
            <p class="mt-1 text-xs text-[#527588] dark:text-[#B8DFEF]">{{ p.metricas.totalProductosActivos }} productos activos</p>
          </article>

          <article class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-5 shadow-sm">
            <p class="text-[11px] font-bold uppercase text-[#527588] dark:text-[#B8DFEF]">Subórdenes Entregadas</p>
            <p class="mt-2 text-2xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
              {{ p.metricas.subordenesEntregadas }} <span class="text-sm font-normal text-[#527588]">/ {{ p.metricas.subordenesTotales }}</span>
            </p>
            <p class="mt-1 text-xs text-[#527588] dark:text-[#B8DFEF]">Calificación: {{ p.calificacion | number:'1.2-2' }}</p>
          </article>

          <article class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-5 shadow-sm">
            <p class="text-[11px] font-bold uppercase text-[#527588] dark:text-[#B8DFEF]">SLA Despacho Promedio</p>
            <p class="mt-2 text-2xl font-extrabold font-mono text-[#04202E] dark:text-white">
              {{ p.metricas.tiempoPromedioDespachoHoras | number:'1.1-1' }} h
            </p>
            <p class="mt-1 text-xs text-[#527588] dark:text-[#B8DFEF]">Objetivo B2B: ≤ 24.0 h</p>
          </article>

          <article class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-5 shadow-sm space-y-2">
            <div class="flex items-center justify-between gap-2">
              <p class="text-[11px] font-bold uppercase text-[#527588] dark:text-[#B8DFEF]">Plan SaaS (Simulado)</p>
              <span class="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 text-[9px] font-bold">
                SIMULADO
              </span>
            </div>
            <p class="text-sm font-extrabold text-[#04202E] dark:text-white">{{ p.suscripcionActual.plan }}</p>
            <p class="text-xs font-mono text-[#1786B4] dark:text-[#4FB3DA] whitespace-nowrap">
              S/ {{ p.suscripcionActual.precioMensual | number:'1.2-2' }}/mes · {{ p.suscripcionActual.estado }}
            </p>
            <div class="flex gap-1.5 text-[10px] font-bold">
              <span class="px-2 py-0.5 rounded bg-[#E1F2FA] dark:bg-[#0A2535] text-[#0A3C55] dark:text-[#4FB3DA]">
                SUNAT {{ p.suscripcionActual.incluyeFacturacionSunat ? 'ON' : 'OFF' }}
              </span>
              <span class="px-2 py-0.5 rounded bg-[#E1F2FA] dark:bg-[#0A2535] text-[#0A3C55] dark:text-[#4FB3DA]">
                GRE {{ p.suscripcionActual.incluyeGuiaRemision ? 'ON' : 'OFF' }}
              </span>
            </div>
          </article>
        </div>

        <!-- Productos publicados del proveedor -->
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] overflow-hidden shadow-sm">
          <div class="px-5 py-4 border-b border-[#CFE4EE] dark:border-[#1D4960]">
            <h2 class="text-sm sm:text-base font-bold text-[#04202E] dark:text-white">
              Productos Publicados Recientes ({{ p.productosRecientes.length }})
            </h2>
          </div>
          <div class="b2b-table-wrapper overflow-x-auto">
            <table class="b2b-table w-full min-w-[640px] text-left border-collapse text-xs">
              <thead>
                <tr class="bg-[#E1F2FA] dark:bg-[#114662] text-[#0A3C55] dark:text-[#BCE6FA] border-b-2 border-[#7CC5E6] dark:border-[#2C7DA3] text-[11px] font-extrabold uppercase tracking-wider">
                  <th class="py-3 px-4">Producto</th>
                  <th class="py-3 px-4">Categoría</th>
                  <th class="py-3 px-4 text-right">Precio Ref.</th>
                  <th class="py-3 px-4">Estado</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#D8ECF6] dark:divide-[#1D4960]">
                @for (prod of p.productosRecientes; track prod.id) {
                  <tr class="hover:bg-[#EBF6FC] dark:hover:bg-[#153F58]">
                    <td class="py-3 px-4 font-bold text-[#04202E] dark:text-white">{{ prod.titulo }}</td>
                    <td class="py-3 px-4 text-[#527588] dark:text-[#B8DFEF]">{{ prod.categoriaNombre }}</td>
                    <td class="py-3 px-4 text-right font-mono font-bold whitespace-nowrap">{{ prod.moneda || 'PEN' }} {{ prod.precioUnitarioRef | number:'1.2-2' }}</td>
                    <td class="py-3 px-4">
                      <span class="px-2 py-0.5 rounded-full border border-[#98D5EE] dark:border-[#1D4960] bg-[#E1F2FA] dark:bg-[#0A2535] text-[10px] font-bold text-[#0A3C55] dark:text-[#4FB3DA]">
                        {{ prod.estado }}
                      </span>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="4" class="py-8 text-center text-xs text-[#527588] dark:text-[#B8DFEF]">
                      Este proveedor aún no tiene productos publicados.
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
        }
      }
    </section>
  `
})
export class AdminProviderDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly adminApi = inject(AdminApiService);
  private readonly toast = inject(ToastStateService);

  public readonly providerId = signal<number>(0);
  public readonly provider = signal<AdminProviderDetail | null>(null);
  public readonly loading = signal(true);
  public readonly updating = signal(false);
  public readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    const idParam = Number(this.route.snapshot.paramMap.get('id'));
    this.providerId.set(idParam);
    this.loadProvider();
  }

  public loadProvider(): void {
    const id = this.providerId();
    if (!id || Number.isNaN(id)) {
      this.loading.set(false);
      this.errorMessage.set('Identificador de proveedor inválido.');
      return;
    }
    this.loading.set(true);
    this.errorMessage.set(null);
    this.adminApi.getProviderDetail(id).subscribe({
      next: (data) => {
        this.provider.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err?.status === 404
          ? `No se encontró el proveedor #${id}.`
          : (err?.error?.mensaje || 'Error al cargar la ficha del proveedor.'));
      }
    });
  }

  public toggleFlag(flag: 'verificado' | 'destacado'): void {
    const current = this.provider();
    if (!current) return;
    const nextVerificado = flag === 'verificado' ? !current.verificado : current.verificado;
    const nextDestacado = flag === 'destacado' ? !current.destacado : current.destacado;

    this.updating.set(true);
    this.adminApi.verifyProvider(current.proveedorId, nextVerificado, nextDestacado).subscribe({
      next: (updated) => {
        this.provider.update(p => p ? { ...p, verificado: updated.verificado, destacado: updated.destacado } : null);
        this.updating.set(false);
        this.toast.success('Proveedor actualizado', `${updated.razonSocial} actualizado sin perder métricas.`);
      },
      error: (err) => {
        this.updating.set(false);
        this.toast.error('Error', err?.error?.mensaje || 'No se pudo actualizar el proveedor.');
      }
    });
  }
}
