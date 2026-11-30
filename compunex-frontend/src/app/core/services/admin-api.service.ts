import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface TopProveedorMetric {
  proveedorId: number;
  razonSocial: string;
  ruc: string;
  ventasCount: number;
  montoTotal: number;
}

export interface SerieMensualMetric {
  periodo: string;
  etiqueta: string;
  gmv: number;
  igv: number;
  ordenesCount: number;
  ticketPromedio: number;
  horasDespachoPromedio: number;
}

export interface CategoriaMetric {
  categoria: string;
  unidadesVendidas: number;
  ordenesCount: number;
  montoTotal: number;
  porcentajeParticipacion: number;
}

export interface AdminDashboardMetrics {
  gmvTotal: number;
  igvTotalRecaudado: number;
  ticketPromedio: number;
  totalOrdenes: number;
  ordenesPagadas: number;
  ordenesProcesando: number;
  ordenesCanceladas: number;
  totalSubordenes: number;
  tasaEntregaPorcentaje: number;
  tiempoPromedioDespachoHoras: number;
  crecimientoMensualPorcentaje: number;
  comisionPlataformaEstimada: number;
  ingresosTotalesPlataforma: number;
  subordenesPorEstado: Record<string, number>;
  ordenesPorMetodoPago: Record<string, number>;
  topProveedores: TopProveedorMetric[];
  ventasMensuales: SerieMensualMetric[];
  ventasPorCategoria: CategoriaMetric[];
  totalUsuarios: number;
  totalClientes: number;
  totalProveedores: number;
  proveedoresVerificados: number;
  totalProductos: number;
  productosActivos: number;
  productosOcultosAdmin: number;
  productosDeshabilitados: number;
  mrrSuscripciones: number;
  suscripcionesActivas: number;
  proveedoresConFacturacion: number;
  compradoresUnicos: number;
  compradoresRecurrentes: number;
  tasaRecompraPorcentaje: number;
}

export interface MetodoPagoMetric {
  metodo: string;
  ordenes: number;
  porcentaje: number;
  montoTotal: number;
}

export interface AdminCommercialDashboard {
  indiceSubordenesPorOrden: number;
  ordenesMultiProveedorCount: number;
  ordenesMultiProveedorPorcentaje: number;
  tasaExitoPagoPorcentaje: number;
  tasaCancelacionPorcentaje: number;
  comprobantesEmitidosTotal: number;
  igvTotalRecaudado: number;
  concentracionTop1Porcentaje: number;
  concentracionTop3Porcentaje: number;
  alertaConcentracionAlta: boolean;
  tasaActivacionProveedoresPorcentaje: number;
  rotacionCatalogoPorcentaje: number;
  tasaModeracionOcultosPorcentaje: number;
  tasaAprobacionProveedoresPorcentaje: number;
  tiempoPromedioAprobacionHoras: number;
  distribucionMetodosPago: MetodoPagoMetric[];
  ventasPorCategoria: CategoriaMetric[];
}

export interface EvolucionDespachoMetric {
  periodo: string;
  etiqueta: string;
  horasPromedio: number;
  sla24hPorcentaje: number;
}

export interface RankingLogisticoProveedor {
  proveedorId: number;
  razonSocial: string;
  subordenesTotales: number;
  subordenesEntregadas: number;
  tasaEntregaPorcentaje: number;
  horasDespachoPromedio: number;
  pendientesActuales: number;
}

export interface AlertaCuelloBotella {
  subordenId: number;
  ordenId: number | null;
  codigoOrden: string;
  proveedorNombre: string;
  estado: string;
  horasTranscurridas: number;
}

export interface AdminLogisticsDashboard {
  tiempoPromedioDespachoHoras: number;
  tasaEntregaExitosaPorcentaje: number;
  cumplimientoSla24hPorcentaje: number;
  subordenesRetrasadas24h: number;
  subordenesRetrasadas48h: number;
  embudoEstados: Record<string, number>;
  evolucionDespachoMensual: EvolucionDespachoMetric[];
  rankingLogisticoProveedores: RankingLogisticoProveedor[];
  alertasCuelloBotella: AlertaCuelloBotella[];
}

export interface AdminProviderItem {
  proveedorId: number;
  razonSocial: string;
  nombreComercial: string;
  ruc: string;
  ciudad: string;
  verificado: boolean;
  destacado: boolean;
  totalProductos: number;
  fechaCreacion: string;
}

export interface AdminProviderDetail {
  proveedorId: number;
  razonSocial: string;
  nombreComercial: string;
  ruc: string;
  ciudad: string;
  direccion: string;
  telefonoContacto: string;
  calificacion: number;
  verificado: boolean;
  destacado: boolean;
  suscripcionActual: {
    plan: string;
    estado: string;
    precioMensual: number;
    incluyeFacturacionSunat: boolean;
    incluyeGuiaRemision: boolean;
  };
  metricas: {
    gmvAcumulado: number;
    subordenesTotales: number;
    subordenesEntregadas: number;
    tiempoPromedioDespachoHoras: number;
    totalProductosActivos: number;
  };
  productosRecientes: {
    id: number;
    titulo: string;
    categoriaNombre: string;
    precioUnitarioRef: number;
    moneda: string;
    estado: string;
  }[];
}

export interface AdminUserItem {
  id: number;
  nombre: string;
  correo: string;
  rol: string;
  estado: string;
  fechaRegistro: string;
  ultimoAcceso: string | null;
}

export interface AdminOrderItem {
  ordenId: number;
  codigoOrden: string;
  compradorNombre: string;
  compradorRuc: string;
  metodoPago: string;
  codigoAutorizacionPago: string | null;
  estado: string;
  montoTotal: number;
  cantidadSubordenes: number;
  fechaCreacion: string;
}

export interface AdminOrderDetail {
  ordenId: number;
  codigoOrden: string;
  compradorNombre: string;
  compradorRuc: string;
  direccionFiscal: string;
  metodoPago: string;
  codigoAutorizacionPago: string | null;
  estado: string;
  montoSubtotal: number;
  montoIgv: number;
  montoTotal: number;
  fechaCreacion: string;
  subordenes: {
    subordenId: number;
    numeroComprobante: string;
    tipoComprobante: string;
    proveedorNombre: string;
    estado: string;
    subtotal: number;
    igv: number;
    total: number;
    items: {
      productoId: number | null;
      productoTitulo: string;
      cantidad: number;
      precioUnitario: number;
      subtotal: number;
    }[];
  }[];
}

export interface AdminSubscriptionItem {
  id: number;
  proveedorId: number;
  proveedorRazonSocial: string;
  proveedorRuc: string;
  plan: 'BASICO_CATALOGO' | 'PRO_FACTURACION' | 'ENTERPRISE_SUNAT';
  precioMensual: number;
  moneda: string;
  estado: 'ACTIVA' | 'PRUEBA' | 'VENCIDA' | 'CANCELADA';
  incluyeFacturacionSunat: boolean;
  incluyeGuiaRemision: boolean;
  fechaInicio: string;
  fechaVencimiento: string;
}

export interface AdminProductItem {
  id: number;
  titulo: string;
  categoriaId?: string;
  categoriaNombre: string;
  modeloComercial: string;
  precioUnitarioRef: number;
  moneda: string;
  stockDisponible?: number;
  estado: string;
  proveedorRazonSocial: string | null;
  motivoModeracion?: string | null;
}

export interface AdminProductPage {
  contenido: AdminProductItem[];
  pagina: number;
  tamano: number;
  totalElementos: number;
  totalPaginas: number;
}

export interface AdminCategoryItem {
  id: string;
  nombre: string;
  icono: string;
  descripcion: string;
  estado: 'ACTIVA' | 'INACTIVA';
  totalProductos: number;
  subcategorias: string[];
}

export interface AdminCategoryPayload {
  id?: string;
  nombre: string;
  icono: string;
  descripcion: string;
  subcategorias: string[];
}

export interface AdminProviderApplication {
  solicitudId: number;
  usuarioId: number | null;
  razonSocial: string;
  nombreComercial: string;
  ruc: string;
  correoContacto: string;
  telefonoContacto: string;
  ciudad: string;
  direccion: string;
  anosMercado: string | null;
  estado: 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';
  motivoRechazo: string | null;
  fechaSolicitud: string;
  fechaRevision: string | null;
}

export interface AdminApproveApplicationResponse {
  solicitudId: number;
  estado: string;
  proveedorIdCreado: number;
  mensaje: string;
  fechaRevision: string;
}

export interface AdminRejectApplicationResponse {
  solicitudId: number;
  estado: string;
  motivoRechazo: string;
  fechaRevision: string;
}

export interface AdminAuditLogItem {
  id: number;
  timestamp: string;
  ip: string;
  usuario: string;
  accion: string;
  metodo: string;
  resultado: string;
  duracionMs: number;
}

export interface AdminAuditLogPage {
  contenido: AdminAuditLogItem[];
  pagina: number;
  tamano: number;
  totalElementos: number;
  totalPaginas: number;
  esUltima: boolean;
}

export interface AdminSettings {
  igvPorcentaje: number;
  comisionMarketplacePorcentaje: number;
  tipoCambioUsdPen: number;
  tarifaPlanBasico: number;
  tarifaPlanPro: number;
  tarifaPlanEnterprise: number;
  bannerAvisoGlobal: string;
  modoMantenimientoInformativo: boolean;
  fechaActualizacion?: string;
}

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/admin`;

  public getDashboard(): Observable<AdminDashboardMetrics> {
    return this.http.get<AdminDashboardMetrics>(`${this.baseUrl}/dashboard`);
  }

  public getCommercialDashboard(): Observable<AdminCommercialDashboard> {
    return this.http.get<AdminCommercialDashboard>(`${this.baseUrl}/dashboard/commercial`);
  }

  public getLogisticsDashboard(): Observable<AdminLogisticsDashboard> {
    return this.http.get<AdminLogisticsDashboard>(`${this.baseUrl}/dashboard/logistics`);
  }

  public getProviders(): Observable<AdminProviderItem[]> {
    return this.http.get<AdminProviderItem[]>(`${this.baseUrl}/providers`);
  }

  public getProviderDetail(id: number): Observable<AdminProviderDetail> {
    return this.http.get<AdminProviderDetail>(`${this.baseUrl}/providers/${id}`);
  }

  public verifyProvider(id: number, verificado: boolean, destacado: boolean): Observable<AdminProviderItem> {
    return this.http.patch<AdminProviderItem>(`${this.baseUrl}/providers/${id}/verify`, { verificado, destacado });
  }

  public getUsers(): Observable<AdminUserItem[]> {
    return this.http.get<AdminUserItem[]>(`${this.baseUrl}/users`);
  }

  public updateUserStatus(id: number, estado: string, motivo = ''): Observable<AdminUserItem> {
    return this.http.patch<AdminUserItem>(`${this.baseUrl}/users/${id}/status`, { estado, motivo });
  }

  public getOrders(): Observable<AdminOrderItem[]> {
    return this.http.get<AdminOrderItem[]>(`${this.baseUrl}/orders`);
  }

  public getOrderDetail(ordenId: number): Observable<AdminOrderDetail> {
    return this.http.get<AdminOrderDetail>(`${this.baseUrl}/orders/${ordenId}`);
  }

  public getSubscriptions(): Observable<AdminSubscriptionItem[]> {
    return this.http.get<AdminSubscriptionItem[]>(`${this.baseUrl}/subscriptions`);
  }

  public upsertSubscription(
    proveedorId: number,
    plan: AdminSubscriptionItem['plan'],
    estado: AdminSubscriptionItem['estado']
  ): Observable<AdminSubscriptionItem> {
    return this.http.post<AdminSubscriptionItem>(`${this.baseUrl}/subscriptions`, {
      proveedorId,
      plan,
      estado,
    });
  }

  public getProducts(
    search = '',
    page = 0,
    size = 12,
    categoriaId = '',
    estado = ''
  ): Observable<AdminProductPage> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (search.trim()) params = params.set('search', search.trim());
    if (categoriaId.trim()) params = params.set('categoriaId', categoriaId.trim());
    if (estado.trim()) params = params.set('estado', estado.trim());
    return this.http.get<AdminProductPage>(`${this.baseUrl}/products`, { params });
  }

  public updateProductStatus(id: number, estado: string, motivo = ''): Observable<Record<string, unknown>> {
    return this.http.patch<Record<string, unknown>>(`${this.baseUrl}/products/${id}/status`, { estado, motivo });
  }

  public getCategories(): Observable<AdminCategoryItem[]> {
    return this.http.get<AdminCategoryItem[]>(`${this.baseUrl}/categories`);
  }

  public createCategory(payload: AdminCategoryPayload): Observable<AdminCategoryItem> {
    return this.http.post<AdminCategoryItem>(`${this.baseUrl}/categories`, payload);
  }

  public updateCategory(id: string, payload: AdminCategoryPayload): Observable<AdminCategoryItem> {
    return this.http.put<AdminCategoryItem>(`${this.baseUrl}/categories/${id}`, payload);
  }

  public updateCategoryStatus(id: string, estado: 'ACTIVA' | 'INACTIVA', force = false): Observable<AdminCategoryItem> {
    return this.http.patch<AdminCategoryItem>(`${this.baseUrl}/categories/${id}/status`, { estado, force });
  }

  public getProviderApplications(estado = '', search = ''): Observable<AdminProviderApplication[]> {
    let params = new HttpParams();
    if (estado.trim()) params = params.set('estado', estado.trim());
    if (search.trim()) params = params.set('search', search.trim());
    return this.http.get<AdminProviderApplication[]>(`${this.baseUrl}/provider-applications`, { params });
  }

  public approveProviderApplication(id: number, observacion = ''): Observable<AdminApproveApplicationResponse> {
    return this.http.patch<AdminApproveApplicationResponse>(
      `${this.baseUrl}/provider-applications/${id}/approve`,
      { observacion }
    );
  }

  public rejectProviderApplication(id: number, motivo: string): Observable<AdminRejectApplicationResponse> {
    return this.http.patch<AdminRejectApplicationResponse>(
      `${this.baseUrl}/provider-applications/${id}/reject`,
      { motivo }
    );
  }

  public getAuditLogs(
    accion = '',
    usuario = '',
    resultado = '',
    page = 0,
    size = 20
  ): Observable<AdminAuditLogPage> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (accion.trim()) params = params.set('accion', accion.trim());
    if (usuario.trim()) params = params.set('usuario', usuario.trim());
    if (resultado.trim()) params = params.set('resultado', resultado.trim());
    return this.http.get<AdminAuditLogPage>(`${this.baseUrl}/audit-logs`, { params });
  }

  public getSettings(): Observable<AdminSettings> {
    return this.http.get<AdminSettings>(`${this.baseUrl}/settings`);
  }

  public updateSettings(payload: AdminSettings): Observable<AdminSettings> {
    return this.http.put<AdminSettings>(`${this.baseUrl}/settings`, payload);
  }

  public downloadReport(type: 'executive' | 'orders' | 'subscriptions' | 'audit'): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/reports/${type}.csv`, { responseType: 'blob' });
  }
}
