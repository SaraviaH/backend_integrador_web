import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminApiService, AdminCommercialDashboard } from '../../../core/services/admin-api.service';
import { AdminDashboardTabsComponent } from './components/admin-dashboard-tabs.component';
import { AdminCategoryChartComponent } from './components/admin-category-chart.component';

@Component({
  selector: 'app-admin-commercial-dashboard',
  standalone: true,
  imports: [CommonModule, AdminDashboardTabsComponent, AdminCategoryChartComponent],
  template: `
    <section class="space-y-6">
      <nav aria-label="Ruta de navegación" class="flex items-center gap-2 text-xs text-[#527588] dark:text-[#B8DFEF]">
        <span>Administración</span>
        <span aria-hidden="true">/</span>
        <span>Dashboards</span>
        <span aria-hidden="true">/</span>
        <span class="font-semibold text-[#04202E] dark:text-white">Comercial &amp; Split Order</span>
      </nav>

      <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E1F2FA] dark:bg-[#0A2535] border border-[#98D5EE] dark:border-[#1D4960] text-[11px] font-bold text-[#1786B4] dark:text-[#4FB3DA]">
            Analítica Comercial · KPIs 7–10 y 16–20
          </span>
          <h1 class="text-xl sm:text-2xl font-extrabold text-[#04202E] dark:text-white tracking-tight">
            Eficacia Comercial, Split Order y Salud de Oferta
          </h1>
          <p class="text-xs sm:text-sm text-[#527588] dark:text-[#B8DFEF]">
            Evalúa la consolidación multi-proveedor, conversión de pago, concentración de ingresos y rotación del catálogo.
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
            <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 h-[152px] animate-pulse space-y-3">
              <div class="h-3.5 w-28 bg-[#E1F2FA] dark:bg-[#1D4960] rounded"></div>
              <div class="h-7 w-24 bg-[#CFE4EE] dark:bg-[#153F58] rounded"></div>
              <div class="h-3 w-40 bg-[#E1F2FA] dark:bg-[#1D4960] rounded"></div>
            </div>
          }
        </div>
      }

      @if (data(); as d) {
        <!-- Alerta de concentración si corresponde -->
        @if (d.alertaConcentracionAlta) {
          <div class="rounded-2xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/35 p-4 flex items-start gap-3">
            <svg class="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <div class="text-xs text-amber-900 dark:text-amber-200">
              <strong class="block font-bold">Alerta de concentración de oferta detectada</strong>
              El proveedor líder concentra <strong class="font-mono">{{ d.concentracionTop1Porcentaje | number:'1.1-1' }}%</strong> del GMV (Top 3: <strong class="font-mono">{{ d.concentracionTop3Porcentaje | number:'1.1-1' }}%</strong>). Se recomienda acelerar la incorporación de nuevos mayoristas en <em>Aprobar Proveedores</em>.
            </div>
          </div>
        }

        <!-- 4 KPI Cards principales -->
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
          <!-- KPI-7: Índice Multi-Proveedor -->
          <article class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-5 shadow-sm flex flex-col justify-between gap-3">
            <div>
              <p class="text-[11px] font-bold uppercase tracking-wider text-[#527588] dark:text-[#B8DFEF]">Índice Split Order</p>
              <p class="mt-2 text-2xl font-extrabold font-mono text-[#1786B4] dark:text-[#4FB3DA]">
                {{ d.indiceSubordenesPorOrden | number:'1.2-2' }} <span class="text-xs font-normal text-[#527588]">sub/orden</span>
              </p>
            </div>
            <p class="text-xs text-[#527588] dark:text-[#B8DFEF]">
              <strong class="font-mono text-[#04202E] dark:text-white">{{ d.ordenesMultiProveedorCount }}</strong> órdenes multi-proveedor ({{ d.ordenesMultiProveedorPorcentaje | number:'1.1-1' }}%)
            </p>
          </article>

          <!-- KPI-8: Éxito Pago vs Cancelación -->
          <article class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-5 shadow-sm flex flex-col justify-between gap-3">
            <div>
              <p class="text-[11px] font-bold uppercase tracking-wider text-[#527588] dark:text-[#B8DFEF]">Éxito de Pago B2B</p>
              <p class="mt-2 text-2xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                {{ d.tasaExitoPagoPorcentaje | number:'1.1-1' }}%
              </p>
            </div>
            <p class="text-xs text-[#527588] dark:text-[#B8DFEF]">
              Cancelación: <strong class="font-mono text-rose-600 dark:text-rose-400">{{ d.tasaCancelacionPorcentaje | number:'1.1-1' }}%</strong> · {{ d.comprobantesEmitidosTotal }} comprobantes
            </p>
          </article>

          <!-- KPI-16: Concentración Top 1 / Top 3 -->
          <article
            [class]="d.alertaConcentracionAlta ? 'border-amber-300 dark:border-amber-700' : 'border-[#CFE4EE] dark:border-[#1D4960]'"
            class="bg-white dark:bg-[#0F3043] rounded-2xl border p-5 shadow-sm flex flex-col justify-between gap-3"
          >
            <div class="flex items-start justify-between gap-2">
              <div>
                <p class="text-[11px] font-bold uppercase tracking-wider text-[#527588] dark:text-[#B8DFEF]">Concentración Top 1</p>
                <p class="mt-2 text-2xl font-extrabold font-mono text-[#04202E] dark:text-white">
                  {{ d.concentracionTop1Porcentaje | number:'1.1-1' }}%
                </p>
              </div>
              <span
                [class]="d.alertaConcentracionAlta
                  ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                  : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'"
                class="px-2 py-0.5 rounded-full border text-[10px] font-bold"
              >
                {{ d.alertaConcentracionAlta ? 'ALTA' : 'EQUILIBRADA' }}
              </span>
            </div>
            <p class="text-xs text-[#527588] dark:text-[#B8DFEF]">
              Concentración Top 3: <strong class="font-mono text-[#04202E] dark:text-white">{{ d.concentracionTop3Porcentaje | number:'1.1-1' }}%</strong>
            </p>
          </article>

          <!-- KPI-18 y KPI-20: Rotación y Aprobación -->
          <article class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-5 shadow-sm flex flex-col justify-between gap-3">
            <div>
              <p class="text-[11px] font-bold uppercase tracking-wider text-[#527588] dark:text-[#B8DFEF]">Rotación Catálogo</p>
              <p class="mt-2 text-2xl font-extrabold font-mono text-[#04202E] dark:text-white">
                {{ d.rotacionCatalogoPorcentaje | number:'1.1-1' }}%
              </p>
            </div>
            <p class="text-xs text-[#527588] dark:text-[#B8DFEF]">
              Aprobación prov.: <strong class="font-mono text-[#1786B4] dark:text-[#4FB3DA]">{{ d.tasaAprobacionProveedoresPorcentaje | number:'1.1-1' }}%</strong> ({{ d.tiempoPromedioAprobacionHoras | number:'1.1-1' }}h)
            </p>
          </article>
        </div>

        <!-- Indicadores secundarios de Salud de Oferta y Tributario -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-4 shadow-sm">
            <p class="text-[11px] font-bold uppercase text-[#527588] dark:text-[#B8DFEF]">Activación Proveedores</p>
            <p class="mt-1 text-xl font-extrabold font-mono text-[#1786B4] dark:text-[#4FB3DA]">{{ d.tasaActivacionProveedoresPorcentaje | number:'1.1-1' }}%</p>
            <p class="text-[11px] text-[#527588] dark:text-[#B8DFEF]">Verificados con ≥ 1 venta</p>
          </div>
          <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-4 shadow-sm">
            <p class="text-[11px] font-bold uppercase text-[#527588] dark:text-[#B8DFEF]">Tasa Moderación Ocultos</p>
            <p class="mt-1 text-xl font-extrabold font-mono text-amber-600 dark:text-amber-400">{{ d.tasaModeracionOcultosPorcentaje | number:'1.1-1' }}%</p>
            <p class="text-[11px] text-[#527588] dark:text-[#B8DFEF]">Productos en OCULTO_POR_ADMIN</p>
          </div>
          <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-4 shadow-sm">
            <p class="text-[11px] font-bold uppercase text-[#527588] dark:text-[#B8DFEF]">IGV Total Recaudado</p>
            <p class="mt-1 text-xl font-extrabold font-mono text-[#04202E] dark:text-white whitespace-nowrap">S/ {{ d.igvTotalRecaudado | number:'1.2-2' }}</p>
            <p class="text-[11px] text-[#527588] dark:text-[#B8DFEF]">Sobre órdenes válidas</p>
          </div>
          <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-4 shadow-sm">
            <p class="text-[11px] font-bold uppercase text-[#527588] dark:text-[#B8DFEF]">Comprobantes Emitidos</p>
            <p class="mt-1 text-xl font-extrabold font-mono text-[#04202E] dark:text-white">{{ d.comprobantesEmitidosTotal }}</p>
            <p class="text-[11px] text-[#527588] dark:text-[#B8DFEF]">Subórdenes fiscales no canceladas</p>
          </div>
        </div>

        <!-- Gráficas: Métodos de Pago + Categorías -->
        <div class="grid grid-cols-1 xl:grid-cols-5 gap-6">
          <div class="xl:col-span-3 bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 shadow-sm space-y-4">
            <div>
              <h2 class="text-sm sm:text-base font-bold text-[#04202E] dark:text-white">
                Preferencia de Métodos de Pago B2B (KPI-9)
              </h2>
              <p class="text-xs text-[#527588] dark:text-[#B8DFEF]">
                Distribución porcentual y monto total transaccionado por modalidad de pago corporativo.
              </p>
            </div>

            <div class="space-y-4">
              @for (pm of d.distribucionMetodosPago; track pm.metodo) {
                <div class="space-y-1.5">
                  <div class="flex items-center justify-between text-xs gap-2">
                    <span class="font-bold text-[#04202E] dark:text-white">{{ pm.metodo }}</span>
                    <div class="flex items-center gap-3 font-mono">
                      <span class="text-[#527588] dark:text-[#B8DFEF]">{{ pm.ordenes }} órd. ({{ pm.porcentaje | number:'1.1-1' }}%)</span>
                      <span class="font-bold text-[#1786B4] dark:text-[#4FB3DA] whitespace-nowrap">S/ {{ pm.montoTotal | number:'1.2-2' }}</span>
                    </div>
                  </div>
                  <div class="w-full h-3 rounded-full bg-[#E1F2FA] dark:bg-[#0A2535] overflow-hidden">
                    <div
                      class="h-full rounded-full bg-gradient-to-r from-[#1786B4] to-[#4FB3DA] transition-all"
                      [style.width.%]="pm.porcentaje"
                    ></div>
                  </div>
                </div>
              } @empty {
                <p class="py-6 text-center text-xs text-[#527588] dark:text-[#B8DFEF]">
                  Sin transacciones registradas por método de pago.
                </p>
              }
            </div>
          </div>

          <app-admin-category-chart class="xl:col-span-2" [categories]="d.ventasPorCategoria || []" />
        </div>
      }
    </section>
  `
})
export class AdminCommercialDashboardComponent implements OnInit {
  private readonly adminApi = inject(AdminApiService);

  public readonly data = signal<AdminCommercialDashboard | null>(null);
  public readonly loading = signal(false);
  public readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.loadData();
  }

  public loadData(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.adminApi.getCommercialDashboard().subscribe({
      next: (res) => {
        this.data.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.mensaje || err?.error?.message || 'No se pudo cargar el dashboard comercial.');
        this.loading.set(false);
      }
    });
  }
}
