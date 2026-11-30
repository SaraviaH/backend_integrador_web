import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AdminApiService, AdminOrderDetail } from '../../../core/services/admin-api.service';

@Component({
  selector: 'app-admin-order-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="space-y-6">
      <nav aria-label="Ruta de navegación" class="flex items-center gap-2 text-xs text-[#527588] dark:text-[#B8DFEF]">
        <span>Administración</span>
        <span aria-hidden="true">/</span>
        <a routerLink="/admin/orders" class="hover:text-[#1786B4] dark:hover:text-[#4FB3DA]">Órdenes Globales</a>
        <span aria-hidden="true">/</span>
        <span class="font-semibold text-[#04202E] dark:text-white">{{ order()?.codigoOrden || ('Orden #' + orderId()) }}</span>
      </nav>

      @if (loading()) {
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 animate-pulse space-y-4">
          <div class="h-6 w-56 bg-[#E1F2FA] dark:bg-[#153F58] rounded"></div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="h-28 bg-[#E1F2FA] dark:bg-[#153F58] rounded-xl"></div>
            <div class="h-28 bg-[#E1F2FA] dark:bg-[#153F58] rounded-xl"></div>
          </div>
        </div>
      } @else if (errorMessage()) {
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-rose-200 dark:border-rose-900/60 p-8 text-center space-y-4 max-w-lg mx-auto">
          <h2 class="text-base font-bold text-rose-700 dark:text-rose-300">No se pudo cargar el detalle de la orden</h2>
          <p class="text-xs text-[#527588] dark:text-[#B8DFEF]">{{ errorMessage() }}</p>
          <div class="flex items-center justify-center gap-3">
            <a routerLink="/admin/orders" class="px-4 py-2 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] text-xs font-semibold text-[#0A3C55] dark:text-[#E1F2FA]">
              Volver a Órdenes
            </a>
            <button type="button" (click)="loadOrder()" class="px-4 py-2 rounded-xl bg-[#1786B4] hover:bg-[#0F5E83] text-white text-xs font-semibold">
              Reintentar
            </button>
          </div>
        </div>
      } @else {
        @if (order(); as o) {
        <!-- Cabecera -->
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="space-y-1">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="text-xl sm:text-2xl font-extrabold font-mono text-[#04202E] dark:text-white">{{ o.codigoOrden }}</h1>
              <span
                [class]="o.estado === 'PAGADO'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : o.estado === 'CANCELADO'
                    ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                    : 'bg-[#E1F2FA] dark:bg-[#0A2535] text-[#1786B4] dark:text-[#4FB3DA] border-[#98D5EE] dark:border-[#1D4960]'"
                class="px-2.5 py-0.5 rounded-full border text-[11px] font-bold"
              >
                {{ o.estado }}
              </span>
            </div>
            <p class="text-xs text-[#527588] dark:text-[#B8DFEF]">
              Registrada el {{ o.fechaCreacion | date:'dd/MM/yyyy HH:mm' }} · {{ o.subordenes.length }} suborden(es) Split Order
            </p>
          </div>

          <a routerLink="/admin/orders" class="px-4 py-2 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] hover:bg-[#E1F2FA] dark:hover:bg-[#153F58] text-xs font-semibold text-[#0A3C55] dark:text-[#E1F2FA] self-start sm:self-auto">
            &larr; Volver a Órdenes
          </a>
        </div>

        <!-- Tarjetas Comprador y Pago -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <article class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-5 shadow-sm space-y-2.5">
            <p class="text-[11px] font-bold uppercase tracking-wider text-[#1786B4] dark:text-[#4FB3DA]">Empresa Compradora</p>
            <p class="text-base font-extrabold text-[#04202E] dark:text-white">{{ o.compradorNombre }}</p>
            <p class="text-xs font-mono text-[#0A3C55] dark:text-[#E1F2FA]">RUC: {{ o.compradorRuc }}</p>
            <p class="text-xs text-[#527588] dark:text-[#B8DFEF]">Dirección Fiscal: {{ o.direccionFiscal }}</p>
          </article>

          <article class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-5 shadow-sm space-y-2.5">
            <p class="text-[11px] font-bold uppercase tracking-wider text-[#1786B4] dark:text-[#4FB3DA]">Pago y Resumen Tributario</p>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="text-[#527588] dark:text-[#B8DFEF]">Método: <strong class="text-[#04202E] dark:text-white">{{ o.metodoPago }}</strong></span>
              <span class="font-mono text-[#527588] dark:text-[#B8DFEF]">Auth: {{ o.codigoAutorizacionPago || '—' }}</span>
            </div>
            <div class="grid grid-cols-3 gap-2 pt-2 border-t border-[#E1F2FA] dark:border-[#1D4960] text-xs">
              <div>
                <p class="text-[10px] text-[#527588] dark:text-[#B8DFEF] uppercase">Subtotal</p>
                <p class="font-mono font-bold text-[#04202E] dark:text-white whitespace-nowrap">S/ {{ o.montoSubtotal | number:'1.2-2' }}</p>
              </div>
              <div>
                <p class="text-[10px] text-[#527588] dark:text-[#B8DFEF] uppercase">IGV (18%)</p>
                <p class="font-mono font-bold text-[#04202E] dark:text-white whitespace-nowrap">S/ {{ o.montoIgv | number:'1.2-2' }}</p>
              </div>
              <div>
                <p class="text-[10px] text-[#527588] dark:text-[#B8DFEF] uppercase">Total</p>
                <p class="font-mono font-extrabold text-[#1786B4] dark:text-[#4FB3DA] whitespace-nowrap">S/ {{ o.montoTotal | number:'1.2-2' }}</p>
              </div>
            </div>
          </article>
        </div>

        <!-- Desglose Split Order por Proveedor -->
        <div class="space-y-4">
          <h2 class="text-sm sm:text-base font-bold text-[#04202E] dark:text-white">
            Desglose de Subórdenes por Proveedor (Solo lectura)
          </h2>

          @for (sub of o.subordenes; track sub.subordenId) {
            <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] overflow-hidden shadow-sm">
              <div class="px-5 py-4 bg-[#F4F9FC] dark:bg-[#0A2535] border-b border-[#CFE4EE] dark:border-[#1D4960] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p class="text-sm font-bold text-[#04202E] dark:text-white">{{ sub.proveedorNombre }}</p>
                  <p class="text-xs font-mono text-[#527588] dark:text-[#B8DFEF]">
                    {{ sub.tipoComprobante }} · {{ sub.numeroComprobante }}
                  </p>
                </div>
                <div class="flex items-center gap-3">
                  <span class="px-2.5 py-0.5 rounded-full border border-[#98D5EE] dark:border-[#1D4960] bg-[#E1F2FA] dark:bg-[#0F3043] text-[10px] font-bold text-[#0A3C55] dark:text-[#4FB3DA]">
                    {{ sub.estado }}
                  </span>
                  <span class="font-mono font-extrabold text-sm text-[#1786B4] dark:text-[#4FB3DA] whitespace-nowrap">
                    S/ {{ sub.total | number:'1.2-2' }}
                  </span>
                </div>
              </div>

              <div class="b2b-table-wrapper overflow-x-auto">
                <table class="b2b-table w-full min-w-[600px] text-left border-collapse text-xs">
                  <thead>
                    <tr class="bg-[#E1F2FA] dark:bg-[#114662] text-[#0A3C55] dark:text-[#BCE6FA] border-b-2 border-[#7CC5E6] dark:border-[#2C7DA3] text-[11px] font-extrabold uppercase tracking-wider">
                      <th class="py-2.5 px-4">Producto</th>
                      <th class="py-2.5 px-4 text-right">Cantidad</th>
                      <th class="py-2.5 px-4 text-right">P. Unitario</th>
                      <th class="py-2.5 px-4 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-[#D8ECF6] dark:divide-[#1D4960]">
                    @for (it of sub.items; track $index) {
                      <tr class="hover:bg-[#EBF6FC] dark:hover:bg-[#153F58]">
                        <td class="py-2.5 px-4 font-semibold text-[#04202E] dark:text-white">{{ it.productoTitulo }}</td>
                        <td class="py-2.5 px-4 text-right font-mono">{{ it.cantidad }}</td>
                        <td class="py-2.5 px-4 text-right font-mono whitespace-nowrap">S/ {{ it.precioUnitario | number:'1.2-2' }}</td>
                        <td class="py-2.5 px-4 text-right font-mono font-bold text-[#04202E] dark:text-white whitespace-nowrap">S/ {{ it.subtotal | number:'1.2-2' }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>

              <div class="px-5 py-3 bg-[#F4F9FC] dark:bg-[#0A2535] border-t border-[#CFE4EE] dark:border-[#1D4960] flex flex-wrap justify-end gap-5 text-xs font-mono">
                <span class="text-[#527588] dark:text-[#B8DFEF]">Subtotal: <strong class="text-[#04202E] dark:text-white">S/ {{ sub.subtotal | number:'1.2-2' }}</strong></span>
                <span class="text-[#527588] dark:text-[#B8DFEF]">IGV: <strong class="text-[#04202E] dark:text-white">S/ {{ sub.igv | number:'1.2-2' }}</strong></span>
                <span class="text-[#1786B4] dark:text-[#4FB3DA] font-bold">Total: S/ {{ sub.total | number:'1.2-2' }}</span>
              </div>
            </div>
          }
        </div>
        }
      }
    </section>
  `
})
export class AdminOrderDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly adminApi = inject(AdminApiService);

  public readonly orderId = signal<number>(0);
  public readonly order = signal<AdminOrderDetail | null>(null);
  public readonly loading = signal(true);
  public readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    const idParam = Number(this.route.snapshot.paramMap.get('id'));
    this.orderId.set(idParam);
    this.loadOrder();
  }

  public loadOrder(): void {
    const id = this.orderId();
    if (!id || Number.isNaN(id)) {
      this.loading.set(false);
      this.errorMessage.set('Identificador de orden inválido.');
      return;
    }
    this.loading.set(true);
    this.errorMessage.set(null);
    this.adminApi.getOrderDetail(id).subscribe({
      next: (data) => {
        this.order.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err?.status === 404
          ? `No se encontró la orden #${id}.`
          : (err?.error?.mensaje || 'Error al obtener el detalle de la orden.'));
      }
    });
  }
}
