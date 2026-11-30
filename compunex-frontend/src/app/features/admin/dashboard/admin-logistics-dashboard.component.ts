import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminApiService, AdminLogisticsDashboard } from '../../../core/services/admin-api.service';
import { AdminDashboardTabsComponent } from './components/admin-dashboard-tabs.component';

@Component({
  selector: 'app-admin-logistics-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, AdminDashboardTabsComponent],
  template: `
    <section class="space-y-6">
      <nav aria-label="Ruta de navegación" class="flex items-center gap-2 text-xs text-[#527588] dark:text-[#B8DFEF]">
        <span>Administración</span>
        <span aria-hidden="true">/</span>
        <span>Dashboards</span>
        <span aria-hidden="true">/</span>
        <span class="font-semibold text-[#04202E] dark:text-white">Logística &amp; SLA</span>
      </nav>

      <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E1F2FA] dark:bg-[#0A2535] border border-[#98D5EE] dark:border-[#1D4960] text-[11px] font-bold text-[#1786B4] dark:text-[#4FB3DA]">
            Analítica Logística · KPIs 11–15
          </span>
          <h1 class="text-xl sm:text-2xl font-extrabold text-[#04202E] dark:text-white tracking-tight">
            Despacho, Cumplimiento SLA &lt;24h y Cuellos de Botella
          </h1>
          <p class="text-xs sm:text-sm text-[#527588] dark:text-[#B8DFEF]">
            Monitorea tiempos de despacho, tasa de entrega efectiva, alertas por retraso y desempeño logístico por proveedor.
          </p>
        </div>

        <button
          type="button"
          (click)="loadData()"
          [disabled]="loading()"
          class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1786B4] hover:bg-[#0F5E83] disabled:opacity-60 text-white text-xs font-semibold shrink-0 transition-colors"
        >
          <svg class="w-4 h-4" [class.animate-spin]="loading()" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
          </svg>
          <span>{{ loading() ? 'Actualizando...' : 'Actualizar' }}</span>
        </button>
      </div>

      <app-admin-dashboard-tabs />

      @if (errorMessage()) {
        <div class="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-5 flex items-center justify-between gap-4">
          <p class="text-xs sm:text-sm font-medium text-rose-700 dark:text-rose-200">{{ errorMessage() }}</p>
          <button type="button" (click)="loadData()" class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shrink-0">
            Reintentar
          </button>
        </div>
      }

      @if (loading() && !data()) {
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          @for (n of [1, 2, 3, 4]; track n) {
            <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 h-[144px] animate-pulse space-y-3">
              <div class="h-3.5 w-28 bg-[#E1F2FA] dark:bg-[#1D4960] rounded"></div>
              <div class="h-7 w-24 bg-[#CFE4EE] dark:bg-[#153F58] rounded"></div>
            </div>
          }
        </div>
      }

      @if (data(); as d) {
        <!-- 4 KPI Cards SLA -->
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
          <article class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-5 shadow-sm">
            <p class="text-[11px] font-bold uppercase tracking-wider text-[#527588] dark:text-[#B8DFEF]">Tiempo Prom. Despacho</p>
            <p class="mt-2 text-2xl font-extrabold font-mono text-[#04202E] dark:text-white">
              {{ d.tiempoPromedioDespachoHoras | number:'1.1-1' }} h
            </p>
            <p class="mt-2 text-xs text-[#527588] dark:text-[#B8DFEF]">Meta operativa B2B: ≤ 24.0 h</p>
          </article>

          <article class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-5 shadow-sm">
            <p class="text-[11px] font-bold uppercase tracking-wider text-[#527588] dark:text-[#B8DFEF]">Tasa Entrega Exitosa</p>
            <p class="mt-2 text-2xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
              {{ d.tasaEntregaExitosaPorcentaje | number:'1.1-1' }}%
            </p>
            <p class="mt-2 text-xs text-[#527588] dark:text-[#B8DFEF]">Subórdenes completadas vs válidas</p>
          </article>

          <article class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-5 shadow-sm">
            <p class="text-[11px] font-bold uppercase tracking-wider text-[#527588] dark:text-[#B8DFEF]">Cumplimiento SLA &lt;24h</p>
            <p class="mt-2 text-2xl font-extrabold font-mono text-[#1786B4] dark:text-[#4FB3DA]">
              {{ d.cumplimientoSla24hPorcentaje | number:'1.1-1' }}%
            </p>
            <p class="mt-2 text-xs text-[#527588] dark:text-[#B8DFEF]">Despachadas dentro de 24 horas</p>
          </article>

          <article class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-5 shadow-sm">
            <p class="text-[11px] font-bold uppercase tracking-wider text-[#527588] dark:text-[#B8DFEF]">Retrasadas &gt;24h / &gt;48h</p>
            <p class="mt-2 text-2xl font-extrabold font-mono" [class]="d.subordenesRetrasadas24h > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'">
              {{ d.subordenesRetrasadas24h }} <span class="text-sm font-normal text-[#527588]">/ {{ d.subordenesRetrasadas48h }} críticas</span>
            </p>
            <p class="mt-2 text-xs text-[#527588] dark:text-[#B8DFEF]">Pendientes o en preparación</p>
          </article>
        </div>

        <!-- Embudo de Estados + Evolución Mensual -->
        <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 shadow-sm space-y-4">
            <div>
              <h2 class="text-sm sm:text-base font-bold text-[#04202E] dark:text-white">Embudo de Estados Logísticos</h2>
              <p class="text-xs text-[#527588] dark:text-[#B8DFEF]">Distribución actual de todas las subórdenes por etapa.</p>
            </div>
            <div class="space-y-3">
              @for (item of funnelItems(); track item.estado) {
                <div class="space-y-1">
                  <div class="flex items-center justify-between text-xs">
                    <span class="font-semibold text-[#0A3C55] dark:text-[#E1F2FA]">{{ item.estado }}</span>
                    <span class="font-mono font-bold text-[#04202E] dark:text-white">{{ item.count }} ({{ item.pct | number:'1.0-0' }}%)</span>
                  </div>
                  <div class="w-full h-2.5 rounded-full bg-[#E1F2FA] dark:bg-[#0A2535] overflow-hidden">
                    <div class="h-full rounded-full transition-all" [class]="item.barClass" [style.width.%]="item.pct"></div>
                  </div>
                </div>
              }
            </div>
          </div>

          <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 shadow-sm space-y-4">
            <div>
              <h2 class="text-sm sm:text-base font-bold text-[#04202E] dark:text-white">Evolución Mensual de Despacho y SLA &lt;24h</h2>
              <p class="text-xs text-[#527588] dark:text-[#B8DFEF]">Promedio de horas y cumplimiento SLA en los últimos 6 meses.</p>
            </div>
            <div class="space-y-2.5">
              @for (row of d.evolucionDespachoMensual; track row.periodo) {
                <div class="flex items-center justify-between gap-3 text-xs py-1.5 border-b border-[#E1F2FA] dark:border-[#1D4960]/60 last:border-b-0">
                  <span class="font-bold text-[#04202E] dark:text-white w-20 shrink-0">{{ row.etiqueta }}</span>
                  <div class="flex-1 h-2.5 rounded-full bg-[#E1F2FA] dark:bg-[#0A2535] overflow-hidden">
                    <div class="h-full rounded-full bg-[#1786B4] dark:bg-[#4FB3DA]" [style.width.%]="row.sla24hPorcentaje"></div>
                  </div>
                  <span class="font-mono text-[#527588] dark:text-[#B8DFEF] w-16 text-right shrink-0">{{ row.horasPromedio | number:'1.1-1' }} h</span>
                  <span class="font-mono font-bold text-emerald-600 dark:text-emerald-400 w-16 text-right shrink-0">{{ row.sla24hPorcentaje | number:'1.0-0' }}% SLA</span>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Tabla Alertas de Cuello de Botella -->
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] overflow-hidden shadow-sm">
          <div class="px-5 py-4 border-b border-[#CFE4EE] dark:border-[#1D4960] flex items-center justify-between gap-3">
            <div>
              <h2 class="text-sm sm:text-base font-bold text-[#04202E] dark:text-white">
                Alertas de Cuello de Botella (&gt;24h sin despacho)
              </h2>
              <p class="text-xs text-[#527588] dark:text-[#B8DFEF]">
                Subórdenes activas que superan el umbral SLA de 24 horas.
              </p>
            </div>
          </div>

          @if (d.alertasCuelloBotella.length === 0) {
            <div class="p-8 text-center space-y-2">
              <div class="w-10 h-10 mx-auto rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p class="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                Sin cuellos de botella logísticos activos
              </p>
              <p class="text-xs text-[#527588] dark:text-[#B8DFEF]">
                Todas las subórdenes pendientes se encuentran dentro de la ventana SLA operativa.
              </p>
            </div>
          } @else {
            <div class="b2b-table-wrapper overflow-x-auto">
              <table class="b2b-table w-full min-w-[740px] text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-[#E1F2FA] dark:bg-[#114662] text-[#0A3C55] dark:text-[#BCE6FA] border-b-2 border-[#7CC5E6] dark:border-[#2C7DA3] text-[11px] font-extrabold uppercase tracking-wider">
                    <th class="py-3 px-4">Orden</th>
                    <th class="py-3 px-4">Proveedor</th>
                    <th class="py-3 px-4">Estado</th>
                    <th class="py-3 px-4 text-right">Antigüedad</th>
                    <th class="py-3 px-4">Severidad</th>
                    <th class="py-3 px-4 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#D8ECF6] dark:divide-[#1D4960]">
                  @for (a of d.alertasCuelloBotella; track a.subordenId) {
                    <tr class="hover:bg-[#EBF6FC] dark:hover:bg-[#153F58] transition-colors">
                      <td class="py-3 px-4 font-mono font-bold text-[#1786B4] dark:text-[#4FB3DA]">{{ a.codigoOrden }}</td>
                      <td class="py-3 px-4 font-semibold text-[#04202E] dark:text-white">{{ a.proveedorNombre }}</td>
                      <td class="py-3 px-4 text-[#527588] dark:text-[#B8DFEF]">{{ a.estado }}</td>
                      <td class="py-3 px-4 text-right font-mono font-bold text-rose-600 dark:text-rose-400">{{ a.horasTranscurridas | number:'1.1-1' }} h</td>
                      <td class="py-3 px-4">
                        <span
                          [class]="a.horasTranscurridas > 48
                            ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                            : 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-700'"
                          class="px-2 py-0.5 rounded-full border text-[10px] font-bold"
                        >
                          {{ a.horasTranscurridas > 48 ? 'CRÍTICA >48h' : 'ALERTA >24h' }}
                        </span>
                      </td>
                      <td class="py-3 px-4 text-right">
                        @if (a.ordenId) {
                          <a
                            [routerLink]="['/admin/orders', a.ordenId]"
                            class="inline-flex px-2.5 py-1 rounded-lg bg-[#1786B4] hover:bg-[#0F5E83] text-white text-[11px] font-semibold"
                          >
                            Auditar Orden
                          </a>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>

        <!-- Tabla Ranking Logístico por Proveedor -->
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] overflow-hidden shadow-sm">
          <div class="px-5 py-4 border-b border-[#CFE4EE] dark:border-[#1D4960]">
            <h2 class="text-sm sm:text-base font-bold text-[#04202E] dark:text-white">
              Ranking Logístico por Proveedor (KPI-15)
            </h2>
            <p class="text-xs text-[#527588] dark:text-[#B8DFEF]">
              Velocidad de despacho, tasa de cumplimiento y carga pendiente por mayorista.
            </p>
          </div>
          <div class="b2b-table-wrapper overflow-x-auto">
            <table class="b2b-table w-full min-w-[760px] text-left border-collapse text-xs">
              <thead>
                <tr class="bg-[#E1F2FA] dark:bg-[#114662] text-[#0A3C55] dark:text-[#BCE6FA] border-b-2 border-[#7CC5E6] dark:border-[#2C7DA3] text-[11px] font-extrabold uppercase tracking-wider">
                  <th class="py-3 px-4">Proveedor</th>
                  <th class="py-3 px-4 text-right">Subórdenes</th>
                  <th class="py-3 px-4 text-right">Entregadas</th>
                  <th class="py-3 px-4 text-right">% Entrega</th>
                  <th class="py-3 px-4 text-right">Velocidad Prom.</th>
                  <th class="py-3 px-4 text-right">Pendientes</th>
                  <th class="py-3 px-4 text-right">Ficha</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#D8ECF6] dark:divide-[#1D4960]">
                @for (p of d.rankingLogisticoProveedores; track p.proveedorId) {
                  <tr class="hover:bg-[#EBF6FC] dark:hover:bg-[#153F58] transition-colors">
                    <td class="py-3 px-4 font-bold text-[#04202E] dark:text-white">{{ p.razonSocial }}</td>
                    <td class="py-3 px-4 text-right font-mono">{{ p.subordenesTotales }}</td>
                    <td class="py-3 px-4 text-right font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{{ p.subordenesEntregadas }}</td>
                    <td class="py-3 px-4 text-right font-mono font-bold text-[#1786B4] dark:text-[#4FB3DA]">{{ p.tasaEntregaPorcentaje | number:'1.1-1' }}%</td>
                    <td class="py-3 px-4 text-right font-mono">{{ p.horasDespachoPromedio | number:'1.1-1' }} h</td>
                    <td class="py-3 px-4 text-right font-mono">{{ p.pendientesActuales }}</td>
                    <td class="py-3 px-4 text-right">
                      <a
                        [routerLink]="['/admin/providers', p.proveedorId]"
                        class="text-xs font-semibold text-[#1786B4] dark:text-[#4FB3DA] hover:underline"
                      >
                        Ver Ficha &rarr;
                      </a>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="7" class="py-8 text-center text-xs text-[#527588] dark:text-[#B8DFEF]">
                      Sin datos logísticos de proveedores todavía.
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
export class AdminLogisticsDashboardComponent implements OnInit {
  private readonly adminApi = inject(AdminApiService);

  public readonly data = signal<AdminLogisticsDashboard | null>(null);
  public readonly loading = signal(false);
  public readonly errorMessage = signal<string | null>(null);

  public readonly funnelItems = computed(() => {
    const map = this.data()?.embudoEstados ?? {};
    const total = Object.values(map).reduce((acc, v) => acc + v, 0);
    const colors: Record<string, string> = {
      PENDIENTE_DESPACHO: 'bg-amber-500',
      EN_PREPARACION: 'bg-sky-500',
      DESPACHADO: 'bg-[#1786B4]',
      ENTREGADO: 'bg-emerald-500',
      CANCELADO: 'bg-rose-500'
    };
    return Object.entries(map).map(([estado, count]) => ({
      estado,
      count,
      pct: total > 0 ? (count * 100) / total : 0,
      barClass: colors[estado] || 'bg-[#1786B4]'
    }));
  });

  ngOnInit(): void {
    this.loadData();
  }

  public loadData(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.adminApi.getLogisticsDashboard().subscribe({
      next: (res) => {
        this.data.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.mensaje || err?.error?.message || 'No se pudo cargar el dashboard logístico.');
        this.loading.set(false);
      }
    });
  }
}
