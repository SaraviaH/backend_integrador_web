package com.compunex.b2b.modules.admin.service;

import com.compunex.b2b.config.audit.Auditable;
import com.compunex.b2b.exception.BusinessException;
import com.compunex.b2b.exception.ResourceNotFoundException;
import com.compunex.b2b.modules.admin.dto.*;
import com.compunex.b2b.modules.admin.entity.ConfiguracionPlataforma;
import com.compunex.b2b.modules.admin.entity.RegistroAuditoriaAdmin;
import com.compunex.b2b.modules.admin.entity.SolicitudProveedor;
import com.compunex.b2b.modules.admin.entity.SuscripcionProveedor;
import com.compunex.b2b.modules.admin.repository.ConfiguracionPlataformaRepository;
import com.compunex.b2b.modules.admin.repository.RegistroAuditoriaAdminRepository;
import com.compunex.b2b.modules.admin.repository.SolicitudProveedorRepository;
import com.compunex.b2b.modules.admin.repository.SuscripcionProveedorRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import com.compunex.b2b.modules.auth.entity.EstadoUsuario;
import com.compunex.b2b.modules.auth.entity.RolUsuario;
import com.compunex.b2b.modules.auth.entity.Usuario;
import com.compunex.b2b.modules.auth.repository.UsuarioRepository;
import com.compunex.b2b.modules.catalogo.entity.EstadoProducto;
import com.compunex.b2b.modules.catalogo.entity.Producto;
import com.compunex.b2b.modules.catalogo.repository.ProductoRepository;
import com.compunex.b2b.modules.ordenes.entity.EstadoOrden;
import com.compunex.b2b.modules.ordenes.entity.EstadoSuborden;
import com.compunex.b2b.modules.ordenes.entity.Orden;
import com.compunex.b2b.modules.ordenes.entity.OrdenItem;
import com.compunex.b2b.modules.ordenes.entity.SubordenFactura;
import com.compunex.b2b.modules.ordenes.repository.OrdenItemRepository;
import com.compunex.b2b.modules.ordenes.repository.OrdenRepository;
import com.compunex.b2b.modules.ordenes.repository.SubordenFacturaRepository;
import com.compunex.b2b.modules.perfiles.entity.PerfilProveedor;
import com.compunex.b2b.modules.perfiles.repository.PerfilProveedorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AdminPanelService {

    private static final ZoneId LIMA_ZONE = ZoneId.of("America/Lima");
    private static final String[] MESES_ES = {
            "Ene", "Feb", "Mar", "Abr", "May", "Jun",
            "Jul", "Ago", "Set", "Oct", "Nov", "Dic"
    };

    private final OrdenRepository ordenRepository;
    private final SubordenFacturaRepository subordenRepository;
    private final OrdenItemRepository ordenItemRepository;
    private final UsuarioRepository usuarioRepository;
    private final PerfilProveedorRepository proveedorRepository;
    private final ProductoRepository productoRepository;
    private final SuscripcionProveedorRepository suscripcionRepository;
    private final SolicitudProveedorRepository solicitudProveedorRepository;
    private final RegistroAuditoriaAdminRepository auditRepository;
    private final ConfiguracionPlataformaRepository configuracionRepository;

    @Transactional
    public AdminDashboardDTO obtenerDashboard() {
        asegurarSuscripcionesIniciales();

        List<Orden> ordenes = ordenRepository.findAll();
        List<SubordenFactura> subordenes = subordenRepository.findAll();
        List<OrdenItem> ordenItems = ordenItemRepository.findAll();
        List<Usuario> usuarios = usuarioRepository.findAll();
        List<PerfilProveedor> proveedores = proveedorRepository.findAll();
        List<Producto> productos = productoRepository.findAll();
        List<SuscripcionProveedor> suscripciones = suscripcionRepository.findAll();

        BigDecimal gmvTotal = BigDecimal.ZERO;
        BigDecimal igvTotal = BigDecimal.ZERO;
        long pagadas = 0;
        long procesando = 0;
        long canceladas = 0;
        Map<String, Long> porMetodoPago = new LinkedHashMap<>();

        for (Orden o : ordenes) {
            if (o.getEstado() != EstadoOrden.CANCELADO) {
                gmvTotal = gmvTotal.add(o.getMontoTotal() != null ? o.getMontoTotal() : BigDecimal.ZERO);
                igvTotal = igvTotal.add(o.getMontoIgv() != null ? o.getMontoIgv() : BigDecimal.ZERO);
            }
            if (o.getEstado() == EstadoOrden.PAGADO) pagadas++;
            else if (o.getEstado() == EstadoOrden.PROCESANDO) procesando++;
            else if (o.getEstado() == EstadoOrden.CANCELADO) canceladas++;

            String mp = o.getMetodoPagoSimulado() != null ? o.getMetodoPagoSimulado() : "OTRO";
            porMetodoPago.merge(mp, 1L, Long::sum);
        }

        long ordenesValidas = ordenes.size() - canceladas;
        BigDecimal ticketPromedio = ordenesValidas > 0
                ? gmvTotal.divide(BigDecimal.valueOf(ordenesValidas), 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        Map<String, Long> subPorEstado = new LinkedHashMap<>();
        for (EstadoSuborden es : EstadoSuborden.values()) {
            subPorEstado.put(es.name(), 0L);
        }
        long entregadas = 0;
        double sumaHorasDespacho = 0.0;
        long countConDespacho = 0;

        Map<Long, BigDecimal> montoPorProveedorUsuario = new HashMap<>();
        Map<Long, Long> ventasPorProveedorUsuario = new HashMap<>();

        for (SubordenFactura s : subordenes) {
            subPorEstado.merge(s.getEstado().name(), 1L, Long::sum);
            if (s.getEstado() == EstadoSuborden.ENTREGADO) entregadas++;
            if ((s.getEstado() == EstadoSuborden.DESPACHADO || s.getEstado() == EstadoSuborden.ENTREGADO)
                    && s.getFechaCreacion() != null && s.getFechaActualizacion() != null) {
                long mins = Math.max(15L, Duration.between(s.getFechaCreacion(), s.getFechaActualizacion()).toMinutes());
                sumaHorasDespacho += mins / 60.0;
                countConDespacho++;
            }
            if (s.getEstado() != EstadoSuborden.CANCELADO && s.getProveedor() != null) {
                Long uid = s.getProveedor().getId();
                montoPorProveedorUsuario.merge(uid, s.getTotal() != null ? s.getTotal() : BigDecimal.ZERO, BigDecimal::add);
                ventasPorProveedorUsuario.merge(uid, 1L, Long::sum);
            }
        }

        double tasaEntrega = !subordenes.isEmpty()
                ? Math.round((entregadas * 1000.0) / subordenes.size()) / 10.0
                : 0.0;
        double tiempoPromedioHoras = countConDespacho > 0
                ? Math.round((sumaHorasDespacho / countConDespacho) * 10.0) / 10.0
                : 0.0;

        List<AdminDashboardDTO.TopProveedorDTO> topProveedores = proveedores.stream()
                .map(p -> {
                    Long uid = p.getUsuario().getId();
                    return AdminDashboardDTO.TopProveedorDTO.builder()
                            .proveedorId(p.getId())
                            .razonSocial(p.getRazonSocial())
                            .ruc(p.getIdentificacionFiscal())
                            .ventasCount(ventasPorProveedorUsuario.getOrDefault(uid, 0L))
                            .montoTotal(montoPorProveedorUsuario.getOrDefault(uid, BigDecimal.ZERO))
                            .build();
                })
                .sorted((a, b) -> b.getMontoTotal().compareTo(a.getMontoTotal()))
                .toList();

        List<AdminDashboardDTO.SerieMensualDTO> ventasMensuales = calcularSerieMensual(ordenes, subordenes);
        List<AdminDashboardDTO.CategoriaMetricDTO> ventasPorCategoria = calcularMetricasPorCategoria(ordenItems);

        double crecimientoMensual = calcularCrecimientoMensual(ventasMensuales);

        long clientes = usuarios.stream().filter(u -> u.getRol() == RolUsuario.CLIENTE).count();
        long provUsers = usuarios.stream().filter(u -> u.getRol() == RolUsuario.PROVEEDOR).count();
        long verificados = proveedores.stream().filter(p -> Boolean.TRUE.equals(p.getVerificado())).count();

        long activos = productos.stream().filter(p -> p.getFechaEliminacion() == null && p.getEstado() == EstadoProducto.ACTIVO).count();
        long ocultosAdmin = productos.stream().filter(p -> p.getFechaEliminacion() == null && p.getEstado() == EstadoProducto.OCULTO_POR_ADMIN).count();
        long deshab = productos.stream().filter(p -> p.getFechaEliminacion() == null && p.getEstado() == EstadoProducto.DESHABILITADO_POR_PROVEEDOR).count();

        BigDecimal mrr = suscripciones.stream()
                .filter(s -> "ACTIVA".equalsIgnoreCase(s.getEstado()))
                .map(SuscripcionProveedor::getPrecioMensual)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        long susActivas = suscripciones.stream().filter(s -> "ACTIVA".equalsIgnoreCase(s.getEstado())).count();
        long conFact = suscripciones.stream().filter(s -> "ACTIVA".equalsIgnoreCase(s.getEstado()) && s.isIncluyeFacturacionSunat()).count();

        ConfiguracionPlataforma cfg = obtenerOCrearConfiguracion();
        BigDecimal tasaComision = cfg.getComisionMarketplacePorcentaje()
                .divide(BigDecimal.valueOf(100), 6, RoundingMode.HALF_UP);
        BigDecimal comisionPlataforma = gmvTotal.multiply(tasaComision).setScale(2, RoundingMode.HALF_UP);
        BigDecimal ingresosTotales = comisionPlataforma.add(mrr);

        Map<Long, Long> ordenesValidasPorComprador = new HashMap<>();
        for (Orden o : ordenes) {
            if (o.getEstado() != EstadoOrden.CANCELADO && o.getComprador() != null) {
                ordenesValidasPorComprador.merge(o.getComprador().getId(), 1L, Long::sum);
            }
        }
        long compradoresUnicos = ordenesValidasPorComprador.size();
        long compradoresRecurrentes = ordenesValidasPorComprador.values().stream()
                .filter(c -> c >= 2L)
                .count();
        double tasaRecompra = compradoresUnicos > 0
                ? redondear1((compradoresRecurrentes * 100.0) / compradoresUnicos)
                : 0.0;

        return AdminDashboardDTO.builder()
                .gmvTotal(gmvTotal)
                .igvTotalRecaudado(igvTotal)
                .ticketPromedio(ticketPromedio)
                .totalOrdenes(ordenes.size())
                .ordenesPagadas(pagadas)
                .ordenesProcesando(procesando)
                .ordenesCanceladas(canceladas)
                .totalSubordenes(subordenes.size())
                .tasaEntregaPorcentaje(tasaEntrega)
                .tiempoPromedioDespachoHoras(tiempoPromedioHoras)
                .crecimientoMensualPorcentaje(crecimientoMensual)
                .comisionPlataformaEstimada(comisionPlataforma)
                .ingresosTotalesPlataforma(ingresosTotales)
                .subordenesPorEstado(subPorEstado)
                .ordenesPorMetodoPago(porMetodoPago)
                .topProveedores(topProveedores)
                .ventasMensuales(ventasMensuales)
                .ventasPorCategoria(ventasPorCategoria)
                .totalUsuarios(usuarios.size())
                .totalClientes(clientes)
                .totalProveedores(provUsers)
                .proveedoresVerificados(verificados)
                .totalProductos(productos.stream().filter(p -> p.getFechaEliminacion() == null).count())
                .productosActivos(activos)
                .productosOcultosAdmin(ocultosAdmin)
                .productosDeshabilitados(deshab)
                .mrrSuscripciones(mrr)
                .suscripcionesActivas(susActivas)
                .proveedoresConFacturacion(conFact)
                .compradoresUnicos(compradoresUnicos)
                .compradoresRecurrentes(compradoresRecurrentes)
                .tasaRecompraPorcentaje(tasaRecompra)
                .build();
    }

    private List<AdminDashboardDTO.SerieMensualDTO> calcularSerieMensual(
            List<Orden> ordenes, List<SubordenFactura> subordenes) {
        YearMonth ultimoMes = YearMonth.now(LIMA_ZONE);
        for (Orden o : ordenes) {
            if (o.getFechaCreacion() != null) {
                YearMonth ym = YearMonth.from(o.getFechaCreacion().atZone(LIMA_ZONE));
                if (ym.isAfter(ultimoMes)) {
                    ultimoMes = ym;
                }
            }
        }

        List<YearMonth> meses = new ArrayList<>(6);
        for (int i = 5; i >= 0; i--) {
            meses.add(ultimoMes.minusMonths(i));
        }

        Map<YearMonth, BigDecimal> gmvMes = new HashMap<>();
        Map<YearMonth, BigDecimal> igvMes = new HashMap<>();
        Map<YearMonth, Long> countMes = new HashMap<>();
        for (Orden o : ordenes) {
            if (o.getFechaCreacion() == null || o.getEstado() == EstadoOrden.CANCELADO) continue;
            YearMonth ym = YearMonth.from(o.getFechaCreacion().atZone(LIMA_ZONE));
            gmvMes.merge(ym, o.getMontoTotal() != null ? o.getMontoTotal() : BigDecimal.ZERO, BigDecimal::add);
            igvMes.merge(ym, o.getMontoIgv() != null ? o.getMontoIgv() : BigDecimal.ZERO, BigDecimal::add);
            countMes.merge(ym, 1L, Long::sum);
        }

        Map<YearMonth, Double> horasSumMes = new HashMap<>();
        Map<YearMonth, Long> horasCountMes = new HashMap<>();
        for (SubordenFactura s : subordenes) {
            if ((s.getEstado() == EstadoSuborden.DESPACHADO || s.getEstado() == EstadoSuborden.ENTREGADO)
                    && s.getFechaCreacion() != null && s.getFechaActualizacion() != null) {
                YearMonth ym = YearMonth.from(s.getFechaCreacion().atZone(LIMA_ZONE));
                long mins = Math.max(15L, Duration.between(s.getFechaCreacion(), s.getFechaActualizacion()).toMinutes());
                horasSumMes.merge(ym, mins / 60.0, Double::sum);
                horasCountMes.merge(ym, 1L, Long::sum);
            }
        }

        List<AdminDashboardDTO.SerieMensualDTO> serie = new ArrayList<>(6);
        for (YearMonth ym : meses) {
            BigDecimal gmv = gmvMes.getOrDefault(ym, BigDecimal.ZERO);
            BigDecimal igv = igvMes.getOrDefault(ym, BigDecimal.ZERO);
            long count = countMes.getOrDefault(ym, 0L);
            BigDecimal ticket = count > 0
                    ? gmv.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;
            long hc = horasCountMes.getOrDefault(ym, 0L);
            double horasProm = hc > 0
                    ? Math.round((horasSumMes.getOrDefault(ym, 0.0) / hc) * 10.0) / 10.0
                    : 0.0;

            String etiqueta = MESES_ES[ym.getMonthValue() - 1] + " " + String.valueOf(ym.getYear()).substring(2);
            serie.add(AdminDashboardDTO.SerieMensualDTO.builder()
                    .periodo(ym.toString())
                    .etiqueta(etiqueta)
                    .gmv(gmv)
                    .igv(igv)
                    .ordenesCount(count)
                    .ticketPromedio(ticket)
                    .horasDespachoPromedio(horasProm)
                    .build());
        }
        return serie;
    }

    private List<AdminDashboardDTO.CategoriaMetricDTO> calcularMetricasPorCategoria(List<OrdenItem> items) {
        Map<String, Long> unidadesPorCat = new HashMap<>();
        Map<String, BigDecimal> montoPorCat = new HashMap<>();
        Map<String, Set<Long>> ordenesPorCat = new HashMap<>();
        BigDecimal totalGeneral = BigDecimal.ZERO;

        for (OrdenItem item : items) {
            if (item.getSuborden() != null && item.getSuborden().getEstado() == EstadoSuborden.CANCELADO) continue;
            if (item.getProducto() == null || item.getProducto().getCategoria() == null) continue;

            String cat = item.getProducto().getCategoria().getNombre();
            long qty = item.getCantidad() != null ? item.getCantidad() : 0L;
            BigDecimal sub = item.getSubtotal() != null ? item.getSubtotal() : BigDecimal.ZERO;

            unidadesPorCat.merge(cat, qty, Long::sum);
            montoPorCat.merge(cat, sub, BigDecimal::add);
            totalGeneral = totalGeneral.add(sub);

            if (item.getSuborden() != null && item.getSuborden().getOrden() != null) {
                ordenesPorCat.computeIfAbsent(cat, k -> new HashSet<>())
                        .add(item.getSuborden().getOrden().getId());
            }
        }

        final BigDecimal divisor = totalGeneral;
        return montoPorCat.entrySet().stream()
                .map(entry -> {
                    String cat = entry.getKey();
                    BigDecimal monto = entry.getValue();
                    double pct = divisor.compareTo(BigDecimal.ZERO) > 0
                            ? monto.multiply(BigDecimal.valueOf(100))
                                    .divide(divisor, 1, RoundingMode.HALF_UP)
                                    .doubleValue()
                            : 0.0;
                    return AdminDashboardDTO.CategoriaMetricDTO.builder()
                            .categoria(cat)
                            .unidadesVendidas(unidadesPorCat.getOrDefault(cat, 0L))
                            .ordenesCount(ordenesPorCat.getOrDefault(cat, Set.of()).size())
                            .montoTotal(monto)
                            .porcentajeParticipacion(pct)
                            .build();
                })
                .sorted((a, b) -> b.getMontoTotal().compareTo(a.getMontoTotal()))
                .toList();
    }

    private double calcularCrecimientoMensual(List<AdminDashboardDTO.SerieMensualDTO> serie) {
        if (serie.size() < 2) return 0.0;
        BigDecimal anterior = serie.get(serie.size() - 2).getGmv();
        BigDecimal actual = serie.get(serie.size() - 1).getGmv();
        if (anterior == null || anterior.compareTo(BigDecimal.ZERO) <= 0) {
            return actual != null && actual.compareTo(BigDecimal.ZERO) > 0 ? 100.0 : 0.0;
        }
        return actual.subtract(anterior)
                .multiply(BigDecimal.valueOf(100))
                .divide(anterior, 1, RoundingMode.HALF_UP)
                .doubleValue();
    }

    @Transactional
    public byte[] generarCsvEjecutivo() {
        AdminDashboardDTO dto = obtenerDashboard();
        StringBuilder sb = new StringBuilder();
        sb.append('\uFEFF');
        sb.append("COMPUNEX B2B - REPORTE EJECUTIVO DE NEGOCIO\n");
        sb.append("Generado UTC,").append(Instant.now()).append('\n');
        sb.append('\n');
        sb.append("INDICADOR,VALOR\n");
        sb.append("GMV Total (S/),").append(dto.getGmvTotal()).append('\n');
        sb.append("IGV Recaudado SUNAT (S/),").append(dto.getIgvTotalRecaudado()).append('\n');
        sb.append("Comision Marketplace Estimada 3.5% (S/),").append(dto.getComisionPlataformaEstimada()).append('\n');
        sb.append("MRR Suscripciones SaaS (S/),").append(dto.getMrrSuscripciones()).append('\n');
        sb.append("Ingresos Totales Plataforma (S/),").append(dto.getIngresosTotalesPlataforma()).append('\n');
        sb.append("Total Ordenes,").append(dto.getTotalOrdenes()).append('\n');
        sb.append("Ordenes Pagadas,").append(dto.getOrdenesPagadas()).append('\n');
        sb.append("Ticket Promedio B2B (S/),").append(dto.getTicketPromedio()).append('\n');
        sb.append("Tasa Entrega Completa (%),").append(dto.getTasaEntregaPorcentaje()).append('\n');
        sb.append("Tiempo Promedio Despacho (horas),").append(dto.getTiempoPromedioDespachoHoras()).append('\n');
        sb.append('\n');
        sb.append("EVOLUCION MENSUAL\n");
        sb.append("Periodo,Etiqueta,GMV (S/),IGV (S/),Ordenes,Ticket Promedio (S/),Despacho Promedio (h)\n");
        for (AdminDashboardDTO.SerieMensualDTO m : dto.getVentasMensuales()) {
            sb.append(csvCell(m.getPeriodo())).append(',')
                    .append(csvCell(m.getEtiqueta())).append(',')
                    .append(m.getGmv()).append(',')
                    .append(m.getIgv()).append(',')
                    .append(m.getOrdenesCount()).append(',')
                    .append(m.getTicketPromedio()).append(',')
                    .append(m.getHorasDespachoPromedio()).append('\n');
        }
        sb.append('\n');
        sb.append("VENTAS POR CATEGORIA\n");
        sb.append("Categoria,Unidades,Ordenes,Monto Total (S/),Participacion (%)\n");
        for (AdminDashboardDTO.CategoriaMetricDTO c : dto.getVentasPorCategoria()) {
            sb.append(csvCell(c.getCategoria())).append(',')
                    .append(c.getUnidadesVendidas()).append(',')
                    .append(c.getOrdenesCount()).append(',')
                    .append(c.getMontoTotal()).append(',')
                    .append(c.getPorcentajeParticipacion()).append('\n');
        }
        sb.append('\n');
        sb.append("TOP PROVEEDORES\n");
        sb.append("Razon Social,RUC,Subordenes,Facturacion (S/)\n");
        for (AdminDashboardDTO.TopProveedorDTO p : dto.getTopProveedores()) {
            sb.append(csvCell(p.getRazonSocial())).append(',')
                    .append(csvCell(p.getRuc())).append(',')
                    .append(p.getVentasCount()).append(',')
                    .append(p.getMontoTotal()).append('\n');
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Transactional(readOnly = true)
    public byte[] generarCsvOrdenes() {
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm").withZone(LIMA_ZONE);
        StringBuilder sb = new StringBuilder();
        sb.append('\uFEFF');
        sb.append("Codigo Orden,Fecha Lima,Comprador,RUC,Metodo Pago,Autorizacion,Subtotal (S/),IGV (S/),Total (S/),Estado,Subordenes\n");
        List<Orden> ordenes = ordenRepository.findAll().stream()
                .sorted(Comparator.comparing(Orden::getFechaCreacion).reversed())
                .toList();
        for (Orden o : ordenes) {
            sb.append(csvCell(o.getCodigoOrden())).append(',')
                    .append(csvCell(o.getFechaCreacion() != null ? fmt.format(o.getFechaCreacion()) : "")).append(',')
                    .append(csvCell(o.getRazonSocialReceptor())).append(',')
                    .append(csvCell(o.getRucReceptor())).append(',')
                    .append(csvCell(o.getMetodoPagoSimulado())).append(',')
                    .append(csvCell(o.getCodigoAutorizacionPago())).append(',')
                    .append(o.getMontoSubtotal()).append(',')
                    .append(o.getMontoIgv()).append(',')
                    .append(o.getMontoTotal()).append(',')
                    .append(csvCell(o.getEstado().name())).append(',')
                    .append(o.getSubordenes().size()).append('\n');
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Transactional
    public byte[] generarCsvSuscripciones() {
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd").withZone(LIMA_ZONE);
        List<AdminDashboardDTO.SuscripcionItemDTO> lista = listarSuscripciones();
        StringBuilder sb = new StringBuilder();
        sb.append('\uFEFF');
        sb.append("Proveedor,RUC,Plan SaaS,Estado,Tarifa Mensual (S/),Facturacion SUNAT,Guia Remision GRE,Inicio,Vencimiento\n");
        for (AdminDashboardDTO.SuscripcionItemDTO s : lista) {
            sb.append(csvCell(s.getProveedorRazonSocial())).append(',')
                    .append(csvCell(s.getProveedorRuc())).append(',')
                    .append(csvCell(s.getPlan())).append(',')
                    .append(csvCell(s.getEstado())).append(',')
                    .append(s.getPrecioMensual()).append(',')
                    .append(s.isIncluyeFacturacionSunat() ? "SI" : "NO").append(',')
                    .append(s.isIncluyeGuiaRemision() ? "SI" : "NO").append(',')
                    .append(csvCell(s.getFechaInicio() != null ? fmt.format(s.getFechaInicio()) : "")).append(',')
                    .append(csvCell(s.getFechaVencimiento() != null ? fmt.format(s.getFechaVencimiento()) : "")).append('\n');
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    private String csvCell(String val) {
        if (val == null) return "\"\"";
        String clean = val.replace("\"", "\"\"");
        return "\"" + clean + "\"";
    }

    @Transactional(readOnly = true)
    public List<AdminDashboardDTO.AdminProveedorItemDTO> listarProveedores() {
        List<Producto> productos = productoRepository.findAll();
        return proveedorRepository.findAll().stream()
                .map(p -> AdminDashboardDTO.AdminProveedorItemDTO.builder()
                        .proveedorId(p.getId())
                        .razonSocial(p.getRazonSocial())
                        .nombreComercial(p.getNombreComercial())
                        .ruc(p.getIdentificacionFiscal())
                        .ciudad(p.getCiudad())
                        .verificado(Boolean.TRUE.equals(p.getVerificado()))
                        .destacado(Boolean.TRUE.equals(p.getDestacado()))
                        .totalProductos(productos.stream().filter(pr -> pr.getFechaEliminacion() == null && pr.getProveedor().getId().equals(p.getId())).count())
                        .fechaCreacion(p.getFechaCreacion())
                        .build())
                .toList();
    }

    @Transactional
    @Auditable(accion = "ADMIN_PROVIDER_VERIFY")
    public AdminDashboardDTO.AdminProveedorItemDTO toggleVerificarProveedor(Long proveedorId, boolean verificado, boolean destacado) {
        PerfilProveedor p = proveedorRepository.findById(proveedorId)
                .orElseThrow(() -> new ResourceNotFoundException("Proveedor no encontrado: " + proveedorId));
        p.setVerificado(verificado);
        p.setDestacado(destacado);
        p.setFechaActualizacion(Instant.now());
        proveedorRepository.save(p);
        long totalProductosReales = productoRepository.countByProveedorIdAndFechaEliminacionIsNull(p.getId());
        return AdminDashboardDTO.AdminProveedorItemDTO.builder()
                .proveedorId(p.getId())
                .razonSocial(p.getRazonSocial())
                .nombreComercial(p.getNombreComercial())
                .ruc(p.getIdentificacionFiscal())
                .ciudad(p.getCiudad())
                .verificado(Boolean.TRUE.equals(p.getVerificado()))
                .destacado(Boolean.TRUE.equals(p.getDestacado()))
                .totalProductos(totalProductosReales)
                .fechaCreacion(p.getFechaCreacion())
                .build();
    }

    @Transactional
    public AdminProviderDetailDTO obtenerDetalleProveedor(Long proveedorId) {
        asegurarSuscripcionesIniciales();
        PerfilProveedor p = proveedorRepository.findById(proveedorId)
                .orElseThrow(() -> new ResourceNotFoundException("Proveedor no encontrado: " + proveedorId));

        SuscripcionProveedor sus = suscripcionRepository.findFirstByProveedorIdOrderByIdAsc(proveedorId).orElse(null);
        AdminProviderDetailDTO.SuscripcionActualDTO susDto = sus != null
                ? AdminProviderDetailDTO.SuscripcionActualDTO.builder()
                        .plan(sus.getPlan())
                        .estado(sus.getEstado())
                        .precioMensual(sus.getPrecioMensual())
                        .incluyeFacturacionSunat(sus.isIncluyeFacturacionSunat())
                        .incluyeGuiaRemision(sus.isIncluyeGuiaRemision())
                        .build()
                : AdminProviderDetailDTO.SuscripcionActualDTO.builder()
                        .plan("BASICO_CATALOGO")
                        .estado("INACTIVA")
                        .precioMensual(BigDecimal.ZERO)
                        .incluyeFacturacionSunat(false)
                        .incluyeGuiaRemision(false)
                        .build();

        Long usuarioId = p.getUsuario() != null ? p.getUsuario().getId() : null;
        List<SubordenFactura> subsProv = subordenRepository.findAll().stream()
                .filter(s -> s.getProveedor() != null && Objects.equals(s.getProveedor().getId(), usuarioId))
                .toList();

        BigDecimal gmvAcumulado = BigDecimal.ZERO;
        long subEntregadas = 0;
        double sumaHoras = 0.0;
        long countDespachadas = 0;
        for (SubordenFactura s : subsProv) {
            if (s.getEstado() != EstadoSuborden.CANCELADO && s.getTotal() != null) {
                gmvAcumulado = gmvAcumulado.add(s.getTotal());
            }
            if (s.getEstado() == EstadoSuborden.ENTREGADO) {
                subEntregadas++;
            }
            if ((s.getEstado() == EstadoSuborden.DESPACHADO || s.getEstado() == EstadoSuborden.ENTREGADO)
                    && s.getFechaCreacion() != null && s.getFechaActualizacion() != null) {
                long mins = Math.max(15L, Duration.between(s.getFechaCreacion(), s.getFechaActualizacion()).toMinutes());
                sumaHoras += mins / 60.0;
                countDespachadas++;
            }
        }
        double slaHoras = countDespachadas > 0
                ? Math.round((sumaHoras / countDespachadas) * 10.0) / 10.0
                : 0.0;

        List<Producto> productosProv = productoRepository.findAll().stream()
                .filter(pr -> pr.getFechaEliminacion() == null
                        && pr.getProveedor() != null
                        && Objects.equals(pr.getProveedor().getId(), proveedorId))
                .sorted(Comparator.comparing(Producto::getFechaPublicacion, Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();

        long activos = productosProv.stream()
                .filter(pr -> pr.getEstado() == EstadoProducto.ACTIVO)
                .count();

        List<AdminProviderDetailDTO.ProductoRecienteDTO> recientes = productosProv.stream()
                .limit(20)
                .map(pr -> AdminProviderDetailDTO.ProductoRecienteDTO.builder()
                        .id(pr.getId())
                        .titulo(pr.getTitulo())
                        .categoriaNombre(pr.getCategoria() != null ? pr.getCategoria().getNombre() : "Sin categoría")
                        .precioUnitarioRef(pr.getPrecioUnitarioRef())
                        .moneda(pr.getMoneda())
                        .estado(pr.getEstado() != null ? pr.getEstado().name() : "ACTIVO")
                        .build())
                .toList();

        return AdminProviderDetailDTO.builder()
                .proveedorId(p.getId())
                .razonSocial(p.getRazonSocial())
                .nombreComercial(p.getNombreComercial())
                .ruc(p.getIdentificacionFiscal())
                .ciudad(p.getCiudad())
                .direccion(p.getDireccion())
                .telefonoContacto(p.getTelefonoContacto())
                .calificacion(p.getCalificacion())
                .verificado(Boolean.TRUE.equals(p.getVerificado()))
                .destacado(Boolean.TRUE.equals(p.getDestacado()))
                .suscripcionActual(susDto)
                .metricas(AdminProviderDetailDTO.MetricasProveedorDTO.builder()
                        .gmvAcumulado(gmvAcumulado)
                        .subordenesTotales(subsProv.size())
                        .subordenesEntregadas(subEntregadas)
                        .tiempoPromedioDespachoHoras(slaHoras)
                        .totalProductosActivos(activos)
                        .build())
                .productosRecientes(recientes)
                .build();
    }

    @Transactional(readOnly = true)
    public List<AdminDashboardDTO.AdminUsuarioItemDTO> listarUsuarios() {
        return usuarioRepository.findAll().stream()
                .sorted(Comparator.comparing(Usuario::getId))
                .map(u -> AdminDashboardDTO.AdminUsuarioItemDTO.builder()
                        .id(u.getId())
                        .nombre(u.getNombre())
                        .correo(u.getCorreo())
                        .rol(u.getRol().name())
                        .estado(u.getEstado().name())
                        .fechaRegistro(u.getFechaRegistro())
                        .ultimoAcceso(u.getUltimoAcceso())
                        .build())
                .toList();
    }

    @Transactional
    @Auditable(accion = "ADMIN_USER_STATUS_CHANGE")
    public AdminDashboardDTO.AdminUsuarioItemDTO cambiarEstadoUsuario(Long usuarioId, String estadoStr, String motivo) {
        Usuario u = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado: " + usuarioId));
        if (u.getRol() == RolUsuario.ADMIN) {
            throw new IllegalArgumentException("No se puede bloquear una cuenta de administrador.");
        }
        if (estadoStr == null || estadoStr.isBlank()) {
            throw new IllegalArgumentException("El estado del usuario es obligatorio. Valores permitidos: ACTIVO, INACTIVO, BLOQUEADO");
        }
        EstadoUsuario nuevoEstado;
        try {
            nuevoEstado = EstadoUsuario.valueOf(estadoStr.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Estado de usuario inválido: '" + estadoStr + "'. Valores permitidos: ACTIVO, INACTIVO, BLOQUEADO");
        }
        u.setEstado(nuevoEstado);
        u.setMotivoEstado(motivo);
        u.setFechaActualizacion(Instant.now());
        usuarioRepository.save(u);
        return AdminDashboardDTO.AdminUsuarioItemDTO.builder()
                .id(u.getId())
                .nombre(u.getNombre())
                .correo(u.getCorreo())
                .rol(u.getRol().name())
                .estado(u.getEstado().name())
                .fechaRegistro(u.getFechaRegistro())
                .ultimoAcceso(u.getUltimoAcceso())
                .build();
    }

    @Transactional(readOnly = true)
    public AdminOrderDetailDTO obtenerDetalleOrden(Long ordenId) {
        Orden o = ordenRepository.findById(ordenId)
                .orElseThrow(() -> new ResourceNotFoundException("Orden no encontrada: " + ordenId));

        Map<Long, String> razonSocialPorUsuario = new HashMap<>();
        for (PerfilProveedor prov : proveedorRepository.findAll()) {
            if (prov.getUsuario() != null) {
                razonSocialPorUsuario.put(prov.getUsuario().getId(), prov.getRazonSocial());
            }
        }

        List<AdminOrderDetailDTO.SubordenDetalleDTO> subordenesDto = o.getSubordenes().stream()
                .map(s -> {
                    String provNombre = s.getProveedor() != null
                            ? razonSocialPorUsuario.getOrDefault(s.getProveedor().getId(), s.getProveedor().getNombre())
                            : "Proveedor";
                    List<AdminOrderDetailDTO.ItemDetalleDTO> itemsDto = s.getItems().stream()
                            .map(it -> AdminOrderDetailDTO.ItemDetalleDTO.builder()
                                    .productoId(it.getProducto() != null ? it.getProducto().getId() : null)
                                    .productoTitulo(it.getProducto() != null ? it.getProducto().getTitulo() : "Producto")
                                    .cantidad(it.getCantidad())
                                    .precioUnitario(it.getPrecioUnitario())
                                    .subtotal(it.getSubtotal())
                                    .build())
                            .toList();

                    return AdminOrderDetailDTO.SubordenDetalleDTO.builder()
                            .subordenId(s.getId())
                            .numeroComprobante(s.getNumeroComprobante())
                            .tipoComprobante(s.getTipoComprobante())
                            .proveedorNombre(provNombre)
                            .estado(s.getEstado() != null ? s.getEstado().name() : "PENDIENTE_DESPACHO")
                            .subtotal(s.getSubtotal())
                            .igv(s.getIgv())
                            .total(s.getTotal())
                            .items(itemsDto)
                            .build();
                })
                .toList();

        return AdminOrderDetailDTO.builder()
                .ordenId(o.getId())
                .codigoOrden(o.getCodigoOrden())
                .compradorNombre(o.getRazonSocialReceptor())
                .compradorRuc(o.getRucReceptor())
                .direccionFiscal(o.getDireccionFiscal())
                .metodoPago(o.getMetodoPagoSimulado())
                .codigoAutorizacionPago(o.getCodigoAutorizacionPago())
                .estado(o.getEstado() != null ? o.getEstado().name() : "PENDIENTE")
                .montoSubtotal(o.getMontoSubtotal())
                .montoIgv(o.getMontoIgv())
                .montoTotal(o.getMontoTotal())
                .fechaCreacion(o.getFechaCreacion())
                .subordenes(subordenesDto)
                .build();
    }

    @Transactional(readOnly = true)
    public List<AdminDashboardDTO.AdminOrdenItemDTO> listarOrdenesGlobales() {
        return ordenRepository.findAll().stream()
                .sorted(Comparator.comparing(Orden::getFechaCreacion).reversed())
                .map(o -> AdminDashboardDTO.AdminOrdenItemDTO.builder()
                        .ordenId(o.getId())
                        .codigoOrden(o.getCodigoOrden())
                        .compradorNombre(o.getRazonSocialReceptor())
                        .compradorRuc(o.getRucReceptor())
                        .metodoPago(o.getMetodoPagoSimulado())
                        .codigoAutorizacionPago(o.getCodigoAutorizacionPago())
                        .estado(o.getEstado().name())
                        .montoTotal(o.getMontoTotal())
                        .cantidadSubordenes(o.getSubordenes().size())
                        .fechaCreacion(o.getFechaCreacion())
                        .build())
                .toList();
    }

    @Transactional
    public List<AdminDashboardDTO.SuscripcionItemDTO> listarSuscripciones() {
        asegurarSuscripcionesIniciales();
        return suscripcionRepository.findAll().stream()
                .sorted(Comparator.comparing(s -> s.getProveedor().getId()))
                .map(this::toSuscripcionDTO)
                .toList();
    }

    @Transactional
    public AdminDashboardDTO.SuscripcionItemDTO guardarSuscripcion(Long proveedorId, String plan, String estado) {
        PerfilProveedor prov = proveedorRepository.findById(proveedorId)
                .orElseThrow(() -> new ResourceNotFoundException("Proveedor no encontrado: " + proveedorId));

        SuscripcionProveedor sus = suscripcionRepository.findFirstByProveedorIdOrderByIdAsc(proveedorId)
                .orElseGet(() -> {
                    SuscripcionProveedor n = new SuscripcionProveedor();
                    n.setProveedor(prov);
                    return n;
                });

        String planNorm = plan.toUpperCase();
        sus.setPlan(planNorm);
        sus.setEstado(estado.toUpperCase());
        if ("ENTERPRISE_SUNAT".equals(planNorm)) {
            sus.setPrecioMensual(new BigDecimal("349.00"));
            sus.setIncluyeFacturacionSunat(true);
            sus.setIncluyeGuiaRemision(true);
        } else if ("PRO_FACTURACION".equals(planNorm)) {
            sus.setPrecioMensual(new BigDecimal("149.00"));
            sus.setIncluyeFacturacionSunat(true);
            sus.setIncluyeGuiaRemision(false);
        } else {
            sus.setPrecioMensual(BigDecimal.ZERO);
            sus.setIncluyeFacturacionSunat(false);
            sus.setIncluyeGuiaRemision(false);
        }
        sus.setFechaInicio(Instant.now());
        sus.setFechaVencimiento(Instant.now().plus(30, ChronoUnit.DAYS));
        sus.setFechaActualizacion(Instant.now());

        return toSuscripcionDTO(suscripcionRepository.save(sus));
    }

    private void asegurarSuscripcionesIniciales() {
        List<PerfilProveedor> proveedores = proveedorRepository.findAll();
        List<SuscripcionProveedor> existentes = suscripcionRepository.findAll();
        Map<Long, List<SuscripcionProveedor>> porProveedor = new HashMap<>();
        for (SuscripcionProveedor s : existentes) {
            porProveedor.computeIfAbsent(s.getProveedor().getId(), k -> new ArrayList<>()).add(s);
        }

        for (int i = 0; i < proveedores.size(); i++) {
            PerfilProveedor p = proveedores.get(i);
            List<SuscripcionProveedor> lista = porProveedor.getOrDefault(p.getId(), List.of());
            if (lista.size() > 1) {
                lista.sort(Comparator.comparing(SuscripcionProveedor::getId));
                for (int k = 1; k < lista.size(); k++) {
                    suscripcionRepository.delete(lista.get(k));
                }
            } else if (lista.isEmpty()) {
                SuscripcionProveedor s = new SuscripcionProveedor();
                s.setProveedor(p);
                if (i == 0) {
                    s.setPlan("PRO_FACTURACION");
                    s.setPrecioMensual(new BigDecimal("149.00"));
                    s.setIncluyeFacturacionSunat(true);
                    s.setIncluyeGuiaRemision(false);
                } else {
                    s.setPlan("ENTERPRISE_SUNAT");
                    s.setPrecioMensual(new BigDecimal("349.00"));
                    s.setIncluyeFacturacionSunat(true);
                    s.setIncluyeGuiaRemision(true);
                }
                s.setEstado("ACTIVA");
                suscripcionRepository.save(s);
            }
        }
    }

    private AdminDashboardDTO.SuscripcionItemDTO toSuscripcionDTO(SuscripcionProveedor s) {
        return AdminDashboardDTO.SuscripcionItemDTO.builder()
                .id(s.getId())
                .proveedorId(s.getProveedor().getId())
                .proveedorRazonSocial(s.getProveedor().getRazonSocial())
                .proveedorRuc(s.getProveedor().getIdentificacionFiscal())
                .plan(s.getPlan())
                .precioMensual(s.getPrecioMensual())
                .moneda(s.getMoneda())
                .estado(s.getEstado())
                .incluyeFacturacionSunat(s.isIncluyeFacturacionSunat())
                .incluyeGuiaRemision(s.isIncluyeGuiaRemision())
                .fechaInicio(s.getFechaInicio())
                .fechaVencimiento(s.getFechaVencimiento())
                .build();
    }

    // =========================================================================
    // Sprint-B06: Dashboards Comercial (P-ADM-01B) y Logístico SLA (P-ADM-01C)
    // =========================================================================

    @Transactional(readOnly = true)
    public AdminCommercialDashboardDTO obtenerDashboardComercial() {
        List<Orden> ordenes = ordenRepository.findAll();
        List<SubordenFactura> subordenes = subordenRepository.findAll();
        List<OrdenItem> ordenItems = ordenItemRepository.findAll();
        List<PerfilProveedor> proveedores = proveedorRepository.findAll();
        List<Producto> productos = productoRepository.findAll();
        List<SolicitudProveedor> solicitudes = solicitudProveedorRepository.findAll();

        long totalOrdenes = ordenes.size();
        long pagadas = 0;
        long canceladas = 0;
        long multiProveedorCount = 0;
        BigDecimal igvTotal = BigDecimal.ZERO;

        Map<Long, Long> subordenesPorOrdenId = new HashMap<>();
        for (SubordenFactura s : subordenes) {
            if (s.getOrden() != null) {
                subordenesPorOrdenId.merge(s.getOrden().getId(), 1L, Long::sum);
            }
        }

        Map<String, Long> countMetodo = new LinkedHashMap<>();
        Map<String, BigDecimal> montoMetodo = new LinkedHashMap<>();

        for (Orden o : ordenes) {
            if (o.getEstado() == EstadoOrden.PAGADO) pagadas++;
            if (o.getEstado() == EstadoOrden.CANCELADO) {
                canceladas++;
            } else {
                igvTotal = igvTotal.add(o.getMontoIgv() != null ? o.getMontoIgv() : BigDecimal.ZERO);
            }
            long subCount = subordenesPorOrdenId.getOrDefault(o.getId(), 0L);
            if (subCount >= 2L) {
                multiProveedorCount++;
            }
            String metodo = (o.getMetodoPagoSimulado() != null && !o.getMetodoPagoSimulado().isBlank())
                    ? o.getMetodoPagoSimulado()
                    : "TRANSFERENCIA_B2B";
            countMetodo.merge(metodo, 1L, Long::sum);
            BigDecimal montoOrden = o.getEstado() != EstadoOrden.CANCELADO && o.getMontoTotal() != null
                    ? o.getMontoTotal()
                    : BigDecimal.ZERO;
            montoMetodo.merge(metodo, montoOrden, BigDecimal::add);
        }

        double indiceSubordenes = totalOrdenes > 0
                ? redondear2((double) subordenes.size() / totalOrdenes)
                : 0.0;
        double multiProveedorPct = totalOrdenes > 0
                ? redondear1((multiProveedorCount * 100.0) / totalOrdenes)
                : 0.0;
        double tasaExitoPago = totalOrdenes > 0
                ? redondear1((pagadas * 100.0) / totalOrdenes)
                : 0.0;
        double tasaCancelacion = totalOrdenes > 0
                ? redondear1((canceladas * 100.0) / totalOrdenes)
                : 0.0;

        long comprobantesEmitidos = subordenes.stream()
                .filter(s -> s.getEstado() != EstadoSuborden.CANCELADO)
                .count();

        Map<Long, BigDecimal> gmvPorProveedorUsuario = new HashMap<>();
        BigDecimal gmvSubordenesTotal = BigDecimal.ZERO;
        for (SubordenFactura s : subordenes) {
            if (s.getEstado() != EstadoSuborden.CANCELADO && s.getProveedor() != null) {
                BigDecimal val = s.getTotal() != null ? s.getTotal() : BigDecimal.ZERO;
                gmvPorProveedorUsuario.merge(s.getProveedor().getId(), val, BigDecimal::add);
                gmvSubordenesTotal = gmvSubordenesTotal.add(val);
            }
        }

        List<BigDecimal> montosOrdenados = gmvPorProveedorUsuario.values().stream()
                .sorted(Comparator.reverseOrder())
                .toList();
        BigDecimal top1 = montosOrdenados.isEmpty() ? BigDecimal.ZERO : montosOrdenados.get(0);
        BigDecimal top3 = montosOrdenados.stream().limit(3).reduce(BigDecimal.ZERO, BigDecimal::add);

        double concTop1 = gmvSubordenesTotal.compareTo(BigDecimal.ZERO) > 0
                ? top1.multiply(BigDecimal.valueOf(100)).divide(gmvSubordenesTotal, 1, RoundingMode.HALF_UP).doubleValue()
                : 0.0;
        double concTop3 = gmvSubordenesTotal.compareTo(BigDecimal.ZERO) > 0
                ? top3.multiply(BigDecimal.valueOf(100)).divide(gmvSubordenesTotal, 1, RoundingMode.HALF_UP).doubleValue()
                : 0.0;
        boolean alertaConcentracion = concTop1 >= 60.0 || concTop3 >= 85.0;

        long provVerificados = proveedores.stream().filter(p -> Boolean.TRUE.equals(p.getVerificado())).count();
        long provConVentas = proveedores.stream()
                .filter(p -> Boolean.TRUE.equals(p.getVerificado())
                        && p.getUsuario() != null
                        && gmvPorProveedorUsuario.getOrDefault(p.getUsuario().getId(), BigDecimal.ZERO).compareTo(BigDecimal.ZERO) > 0)
                .count();
        double tasaActivacionProv = provVerificados > 0
                ? redondear1((provConVentas * 100.0) / provVerificados)
                : 0.0;

        List<Producto> noEliminados = productos.stream().filter(p -> p.getFechaEliminacion() == null).toList();
        long prodActivos = noEliminados.stream().filter(p -> p.getEstado() == EstadoProducto.ACTIVO).count();
        long prodOcultos = noEliminados.stream().filter(p -> p.getEstado() == EstadoProducto.OCULTO_POR_ADMIN).count();

        Set<Long> productosVendidos = new HashSet<>();
        for (OrdenItem it : ordenItems) {
            if (it.getSuborden() != null && it.getSuborden().getEstado() != EstadoSuborden.CANCELADO && it.getProducto() != null) {
                productosVendidos.add(it.getProducto().getId());
            }
        }
        double rotacionCatalogo = prodActivos > 0
                ? redondear1((productosVendidos.size() * 100.0) / prodActivos)
                : 0.0;
        double tasaModeracion = !noEliminados.isEmpty()
                ? redondear1((prodOcultos * 100.0) / noEliminados.size())
                : 0.0;

        long solAprobadas = solicitudes.stream().filter(s -> "APROBADA".equalsIgnoreCase(s.getEstado())).count();
        long solRechazadas = solicitudes.stream().filter(s -> "RECHAZADA".equalsIgnoreCase(s.getEstado())).count();
        long solResueltas = solAprobadas + solRechazadas;
        double tasaAprobacion = solResueltas > 0
                ? redondear1((solAprobadas * 100.0) / solResueltas)
                : 0.0;

        double sumaHorasRevision = 0.0;
        long countRevision = 0;
        for (SolicitudProveedor sol : solicitudes) {
            if (sol.getFechaSolicitud() != null && sol.getFechaRevision() != null) {
                long mins = Math.max(5L, Duration.between(sol.getFechaSolicitud(), sol.getFechaRevision()).toMinutes());
                sumaHorasRevision += mins / 60.0;
                countRevision++;
            }
        }
        double tiempoPromedioAprobacion = countRevision > 0
                ? redondear1(sumaHorasRevision / countRevision)
                : 0.0;

        List<AdminCommercialDashboardDTO.MetodoPagoMetricDTO> metodosDto = countMetodo.entrySet().stream()
                .map(e -> AdminCommercialDashboardDTO.MetodoPagoMetricDTO.builder()
                        .metodo(e.getKey())
                        .ordenes(e.getValue())
                        .porcentaje(totalOrdenes > 0 ? redondear1((e.getValue() * 100.0) / totalOrdenes) : 0.0)
                        .montoTotal(montoMetodo.getOrDefault(e.getKey(), BigDecimal.ZERO))
                        .build())
                .sorted(Comparator.comparing(AdminCommercialDashboardDTO.MetodoPagoMetricDTO::getMontoTotal).reversed())
                .toList();

        return AdminCommercialDashboardDTO.builder()
                .indiceSubordenesPorOrden(indiceSubordenes)
                .ordenesMultiProveedorCount(multiProveedorCount)
                .ordenesMultiProveedorPorcentaje(multiProveedorPct)
                .tasaExitoPagoPorcentaje(tasaExitoPago)
                .tasaCancelacionPorcentaje(tasaCancelacion)
                .comprobantesEmitidosTotal(comprobantesEmitidos)
                .igvTotalRecaudado(igvTotal)
                .concentracionTop1Porcentaje(concTop1)
                .concentracionTop3Porcentaje(concTop3)
                .alertaConcentracionAlta(alertaConcentracion)
                .tasaActivacionProveedoresPorcentaje(tasaActivacionProv)
                .rotacionCatalogoPorcentaje(rotacionCatalogo)
                .tasaModeracionOcultosPorcentaje(tasaModeracion)
                .tasaAprobacionProveedoresPorcentaje(tasaAprobacion)
                .tiempoPromedioAprobacionHoras(tiempoPromedioAprobacion)
                .distribucionMetodosPago(metodosDto)
                .ventasPorCategoria(calcularMetricasPorCategoria(ordenItems))
                .build();
    }

    @Transactional(readOnly = true)
    public AdminLogisticsDashboardDTO obtenerDashboardLogistico() {
        List<SubordenFactura> subordenes = subordenRepository.findAll();
        List<PerfilProveedor> proveedores = proveedorRepository.findAll();
        Instant ahora = Instant.now();

        Map<Long, PerfilProveedor> perfilPorUsuarioId = new HashMap<>();
        for (PerfilProveedor p : proveedores) {
            if (p.getUsuario() != null) {
                perfilPorUsuarioId.put(p.getUsuario().getId(), p);
            }
        }

        Map<String, Long> embudo = new LinkedHashMap<>();
        for (EstadoSuborden es : EstadoSuborden.values()) {
            embudo.put(es.name(), 0L);
        }

        long entregadas = 0;
        long validasNoCanceladas = 0;
        double sumaHorasDespacho = 0.0;
        long countDespachadas = 0;
        long sla24hCumplidas = 0;
        long retrasadas24h = 0;
        long retrasadas48h = 0;

        List<AdminLogisticsDashboardDTO.AlertaCuelloBotellaDTO> alertas = new ArrayList<>();

        YearMonth ultimoMes = YearMonth.now(LIMA_ZONE);
        for (SubordenFactura s : subordenes) {
            if (s.getFechaCreacion() != null) {
                YearMonth ym = YearMonth.from(s.getFechaCreacion().atZone(LIMA_ZONE));
                if (ym.isAfter(ultimoMes)) ultimoMes = ym;
            }
        }
        Map<YearMonth, Double> horasMesSum = new HashMap<>();
        Map<YearMonth, Long> horasMesCount = new HashMap<>();
        Map<YearMonth, Long> slaMesCumplidas = new HashMap<>();

        Map<Long, List<SubordenFactura>> subsPorUsuarioProv = new HashMap<>();

        for (SubordenFactura s : subordenes) {
            if (s.getEstado() != null) {
                embudo.merge(s.getEstado().name(), 1L, Long::sum);
            }
            if (s.getEstado() != EstadoSuborden.CANCELADO) {
                validasNoCanceladas++;
            }
            if (s.getEstado() == EstadoSuborden.ENTREGADO) {
                entregadas++;
            }
            if (s.getProveedor() != null) {
                subsPorUsuarioProv.computeIfAbsent(s.getProveedor().getId(), k -> new ArrayList<>()).add(s);
            }

            if ((s.getEstado() == EstadoSuborden.DESPACHADO || s.getEstado() == EstadoSuborden.ENTREGADO)
                    && s.getFechaCreacion() != null && s.getFechaActualizacion() != null) {
                long mins = Math.max(15L, Duration.between(s.getFechaCreacion(), s.getFechaActualizacion()).toMinutes());
                double horas = mins / 60.0;
                sumaHorasDespacho += horas;
                countDespachadas++;
                boolean okSla = horas <= 24.0;
                if (okSla) sla24hCumplidas++;

                YearMonth ym = YearMonth.from(s.getFechaCreacion().atZone(LIMA_ZONE));
                horasMesSum.merge(ym, horas, Double::sum);
                horasMesCount.merge(ym, 1L, Long::sum);
                if (okSla) slaMesCumplidas.merge(ym, 1L, Long::sum);
            }

            if ((s.getEstado() == EstadoSuborden.PENDIENTE_DESPACHO || s.getEstado() == EstadoSuborden.EN_PREPARACION)
                    && s.getFechaCreacion() != null) {
                double horasTranscurridas = Math.max(0.0, Duration.between(s.getFechaCreacion(), ahora).toMinutes() / 60.0);
                if (horasTranscurridas > 24.0) {
                    retrasadas24h++;
                    if (horasTranscurridas > 48.0) {
                        retrasadas48h++;
                    }
                    PerfilProveedor prov = s.getProveedor() != null ? perfilPorUsuarioId.get(s.getProveedor().getId()) : null;
                    String provNombre = prov != null ? prov.getRazonSocial()
                            : (s.getProveedor() != null ? s.getProveedor().getNombre() : "Proveedor");
                    alertas.add(AdminLogisticsDashboardDTO.AlertaCuelloBotellaDTO.builder()
                            .subordenId(s.getId())
                            .ordenId(s.getOrden() != null ? s.getOrden().getId() : null)
                            .codigoOrden(s.getOrden() != null ? s.getOrden().getCodigoOrden() : "—")
                            .proveedorNombre(provNombre)
                            .estado(s.getEstado().name())
                            .horasTranscurridas(redondear1(horasTranscurridas))
                            .build());
                }
            }
        }

        alertas.sort(Comparator.comparingDouble(AdminLogisticsDashboardDTO.AlertaCuelloBotellaDTO::getHorasTranscurridas).reversed());

        List<AdminLogisticsDashboardDTO.EvolucionDespachoDTO> evolucion = new ArrayList<>(6);
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = ultimoMes.minusMonths(i);
            long cnt = horasMesCount.getOrDefault(ym, 0L);
            double promH = cnt > 0 ? redondear1(horasMesSum.getOrDefault(ym, 0.0) / cnt) : 0.0;
            double slaPct = cnt > 0 ? redondear1((slaMesCumplidas.getOrDefault(ym, 0L) * 100.0) / cnt) : 0.0;
            String etiqueta = MESES_ES[ym.getMonthValue() - 1] + " " + String.valueOf(ym.getYear()).substring(2);
            evolucion.add(AdminLogisticsDashboardDTO.EvolucionDespachoDTO.builder()
                    .periodo(ym.toString())
                    .etiqueta(etiqueta)
                    .horasPromedio(promH)
                    .sla24hPorcentaje(slaPct)
                    .build());
        }

        List<AdminLogisticsDashboardDTO.RankingLogisticoProveedorDTO> ranking = proveedores.stream()
                .map(p -> {
                    Long uid = p.getUsuario() != null ? p.getUsuario().getId() : null;
                    List<SubordenFactura> list = uid != null ? subsPorUsuarioProv.getOrDefault(uid, List.of()) : List.of();
                    long totalProv = list.size();
                    long noCancel = list.stream().filter(s -> s.getEstado() != EstadoSuborden.CANCELADO).count();
                    long entrProv = list.stream().filter(s -> s.getEstado() == EstadoSuborden.ENTREGADO).count();
                    long pendProv = list.stream().filter(s -> s.getEstado() == EstadoSuborden.PENDIENTE_DESPACHO
                            || s.getEstado() == EstadoSuborden.EN_PREPARACION).count();
                    double sumH = 0.0;
                    long cntH = 0;
                    for (SubordenFactura s : list) {
                        if ((s.getEstado() == EstadoSuborden.DESPACHADO || s.getEstado() == EstadoSuborden.ENTREGADO)
                                && s.getFechaCreacion() != null && s.getFechaActualizacion() != null) {
                            sumH += Math.max(15L, Duration.between(s.getFechaCreacion(), s.getFechaActualizacion()).toMinutes()) / 60.0;
                            cntH++;
                        }
                    }
                    return AdminLogisticsDashboardDTO.RankingLogisticoProveedorDTO.builder()
                            .proveedorId(p.getId())
                            .razonSocial(p.getRazonSocial())
                            .subordenesTotales(totalProv)
                            .subordenesEntregadas(entrProv)
                            .tasaEntregaPorcentaje(noCancel > 0 ? redondear1((entrProv * 100.0) / noCancel) : 0.0)
                            .horasDespachoPromedio(cntH > 0 ? redondear1(sumH / cntH) : 0.0)
                            .pendientesActuales(pendProv)
                            .build();
                })
                .sorted(Comparator.comparingDouble(AdminLogisticsDashboardDTO.RankingLogisticoProveedorDTO::getTasaEntregaPorcentaje).reversed())
                .toList();

        return AdminLogisticsDashboardDTO.builder()
                .tiempoPromedioDespachoHoras(countDespachadas > 0 ? redondear1(sumaHorasDespacho / countDespachadas) : 0.0)
                .tasaEntregaExitosaPorcentaje(validasNoCanceladas > 0 ? redondear1((entregadas * 100.0) / validasNoCanceladas) : 0.0)
                .cumplimientoSla24hPorcentaje(countDespachadas > 0 ? redondear1((sla24hCumplidas * 100.0) / countDespachadas) : 0.0)
                .subordenesRetrasadas24h(retrasadas24h)
                .subordenesRetrasadas48h(retrasadas48h)
                .embudoEstados(embudo)
                .evolucionDespachoMensual(evolucion)
                .rankingLogisticoProveedores(ranking)
                .alertasCuelloBotella(alertas)
                .build();
    }

    // =========================================================================
    // Sprint-B05: Aprobación de Solicitudes de Nuevos Proveedores (P-ADM-13)
    // =========================================================================

    @Transactional(readOnly = true)
    public List<AdminProviderApplicationDTO> listarSolicitudesProveedor(String estado, String search) {
        String estadoFilter = (estado != null && !estado.trim().isEmpty()) ? estado.trim().toUpperCase() : null;
        String searchFilter = (search != null && !search.trim().isEmpty()) ? search.trim().toLowerCase() : null;

        return solicitudProveedorRepository.findAllByOrderByFechaSolicitudDesc().stream()
                .filter(s -> estadoFilter == null || estadoFilter.equalsIgnoreCase(s.getEstado()))
                .filter(s -> searchFilter == null
                        || (s.getRazonSocial() != null && s.getRazonSocial().toLowerCase().contains(searchFilter))
                        || (s.getNombreComercial() != null && s.getNombreComercial().toLowerCase().contains(searchFilter))
                        || (s.getRuc() != null && s.getRuc().toLowerCase().contains(searchFilter))
                        || (s.getCiudad() != null && s.getCiudad().toLowerCase().contains(searchFilter)))
                .map(s -> AdminProviderApplicationDTO.builder()
                        .solicitudId(s.getId())
                        .usuarioId(s.getUsuario() != null ? s.getUsuario().getId() : null)
                        .razonSocial(s.getRazonSocial())
                        .nombreComercial(s.getNombreComercial())
                        .ruc(s.getRuc())
                        .correoContacto(s.getCorreoContacto())
                        .telefonoContacto(s.getTelefonoContacto())
                        .ciudad(s.getCiudad())
                        .direccion(s.getDireccion())
                        .anosMercado(s.getAnosMercado())
                        .estado(s.getEstado())
                        .motivoRechazo(s.getMotivoRechazo())
                        .fechaSolicitud(s.getFechaSolicitud())
                        .fechaRevision(s.getFechaRevision())
                        .build())
                .toList();
    }

    @Transactional
    @Auditable(accion = "ADMIN_PROVIDER_APPLICATION_APPROVE")
    public AdminProviderApplicationDTO.ApproveResponseDTO aprobarSolicitudProveedor(Long solicitudId, String adminCorreo, String observacion) {
        SolicitudProveedor sol = solicitudProveedorRepository.findWithUsuarioById(solicitudId)
                .orElseThrow(() -> new ResourceNotFoundException("Solicitud de proveedor no encontrada: " + solicitudId));

        if (!"PENDIENTE".equalsIgnoreCase(sol.getEstado())) {
            throw new BusinessException("La solicitud #" + solicitudId + " ya fue procesada con estado " + sol.getEstado(), HttpStatus.CONFLICT);
        }

        Usuario solicitante = sol.getUsuario();
        proveedorRepository.findByIdentificacionFiscal(sol.getRuc()).ifPresent(existente -> {
            if (solicitante == null || !existente.getUsuario().getId().equals(solicitante.getId())) {
                throw new BusinessException("El RUC " + sol.getRuc() + " ya pertenece a otro proveedor activo.", HttpStatus.CONFLICT);
            }
        });

        solicitante.setRol(RolUsuario.PROVEEDOR);
        solicitante.setFechaActualizacion(Instant.now());
        usuarioRepository.save(solicitante);

        PerfilProveedor perfil = proveedorRepository.findByUsuarioId(solicitante.getId())
                .orElseGet(PerfilProveedor::new);
        perfil.setUsuario(solicitante);
        perfil.setIdentificacionFiscal(sol.getRuc());
        perfil.setRazonSocial(sol.getRazonSocial());
        perfil.setNombreComercial(sol.getNombreComercial());
        perfil.setTelefonoContacto(sol.getTelefonoContacto());
        perfil.setCiudad(sol.getCiudad());
        perfil.setDireccion(sol.getDireccion());
        perfil.setAnosMercado(sol.getAnosMercado() != null ? sol.getAnosMercado() : "1 año");
        perfil.setVerificado(true);
        perfil.setFechaActualizacion(Instant.now());
        perfil = proveedorRepository.save(perfil);

        if (suscripcionRepository.findFirstByProveedorIdOrderByIdAsc(perfil.getId()).isEmpty()) {
            SuscripcionProveedor sus = new SuscripcionProveedor();
            sus.setProveedor(perfil);
            sus.setPlan("BASICO_CATALOGO");
            sus.setPrecioMensual(BigDecimal.ZERO);
            sus.setEstado("ACTIVA");
            sus.setIncluyeFacturacionSunat(false);
            sus.setIncluyeGuiaRemision(false);
            suscripcionRepository.save(sus);
        }

        Long adminId = usuarioRepository.findByCorreo(adminCorreo).map(Usuario::getId).orElse(null);
        Instant ahora = Instant.now();
        sol.setEstado("APROBADA");
        sol.setMotivoRechazo(null);
        sol.setRevisadoPor(adminId);
        sol.setFechaRevision(ahora);
        solicitudProveedorRepository.save(sol);

        return AdminProviderApplicationDTO.ApproveResponseDTO.builder()
                .solicitudId(sol.getId())
                .estado("APROBADA")
                .proveedorIdCreado(perfil.getId())
                .mensaje("Solicitud aprobada; perfil de proveedor habilitado.")
                .fechaRevision(ahora)
                .build();
    }

    @Transactional
    @Auditable(accion = "ADMIN_PROVIDER_APPLICATION_REJECT")
    public AdminProviderApplicationDTO.RejectResponseDTO rechazarSolicitudProveedor(Long solicitudId, String adminCorreo, String motivo) {
        if (motivo == null || motivo.trim().isEmpty()) {
            throw new IllegalArgumentException("El motivo de rechazo es obligatorio.");
        }
        SolicitudProveedor sol = solicitudProveedorRepository.findWithUsuarioById(solicitudId)
                .orElseThrow(() -> new ResourceNotFoundException("Solicitud de proveedor no encontrada: " + solicitudId));

        if (!"PENDIENTE".equalsIgnoreCase(sol.getEstado())) {
            throw new BusinessException("La solicitud #" + solicitudId + " ya fue procesada con estado " + sol.getEstado(), HttpStatus.CONFLICT);
        }

        Long adminId = usuarioRepository.findByCorreo(adminCorreo).map(Usuario::getId).orElse(null);
        Instant ahora = Instant.now();
        sol.setEstado("RECHAZADA");
        sol.setMotivoRechazo(motivo.trim());
        sol.setRevisadoPor(adminId);
        sol.setFechaRevision(ahora);
        solicitudProveedorRepository.save(sol);

        return AdminProviderApplicationDTO.RejectResponseDTO.builder()
                .solicitudId(sol.getId())
                .estado("RECHAZADA")
                .motivoRechazo(sol.getMotivoRechazo())
                .fechaRevision(ahora)
                .build();
    }

    // =========================================================================
    // Sprint-B07: Auditoría (P-ADM-11) y Configuración Comercial (P-ADM-12)
    // =========================================================================

    @Transactional(readOnly = true)
    public AdminAuditLogPageDTO consultarAuditoria(String accion, String usuario, String resultado, int page, int size) {
        String a = (accion != null && !accion.trim().isEmpty()) ? accion.trim() : null;
        String u = (usuario != null && !usuario.trim().isEmpty()) ? usuario.trim() : null;
        String r = (resultado != null && !resultado.trim().isEmpty()) ? resultado.trim() : null;
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 100);

        Page<RegistroAuditoriaAdmin> pagina = auditRepository.buscarConFiltros(a, u, r, PageRequest.of(safePage, safeSize));
        List<AdminAuditLogPageDTO.AuditItemDTO> items = pagina.getContent().stream()
                .map(reg -> AdminAuditLogPageDTO.AuditItemDTO.builder()
                        .id(reg.getId())
                        .timestamp(reg.getTimestampEvento())
                        .ip(reg.getIpOrigen())
                        .usuario(reg.getUsuarioCorreo())
                        .accion(reg.getAccion())
                        .metodo(reg.getMetodo())
                        .resultado(reg.getResultado())
                        .duracionMs(reg.getDuracionMs())
                        .build())
                .toList();

        return AdminAuditLogPageDTO.builder()
                .contenido(items)
                .pagina(pagina.getNumber())
                .tamano(pagina.getSize())
                .totalElementos(pagina.getTotalElements())
                .totalPaginas(pagina.getTotalPages())
                .esUltima(pagina.isLast())
                .build();
    }

    @Transactional(readOnly = true)
    public byte[] generarCsvAuditoria() {
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss").withZone(LIMA_ZONE);
        List<RegistroAuditoriaAdmin> logs = auditRepository.findAllByOrderByTimestampEventoDescIdDesc();
        StringBuilder sb = new StringBuilder();
        sb.append('\uFEFF');
        sb.append("ID,Fecha Lima,IP Origen,Usuario,Accion,Metodo,Resultado,Duracion (ms)\n");
        for (RegistroAuditoriaAdmin r : logs) {
            sb.append(r.getId()).append(',')
                    .append(csvCell(r.getTimestampEvento() != null ? fmt.format(r.getTimestampEvento()) : "")).append(',')
                    .append(csvCell(r.getIpOrigen())).append(',')
                    .append(csvCell(r.getUsuarioCorreo())).append(',')
                    .append(csvCell(r.getAccion())).append(',')
                    .append(csvCell(r.getMetodo())).append(',')
                    .append(csvCell(r.getResultado())).append(',')
                    .append(r.getDuracionMs()).append('\n');
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Transactional
    public AdminSettingsDTO obtenerConfiguracion() {
        return toSettingsDTO(obtenerOCrearConfiguracion());
    }

    @Transactional
    @Auditable(accion = "ADMIN_SETTINGS_UPDATE")
    public AdminSettingsDTO actualizarConfiguracion(AdminSettingsDTO dto) {
        ConfiguracionPlataforma cfg = obtenerOCrearConfiguracion();
        cfg.setIgvPorcentaje(dto.getIgvPorcentaje().setScale(2, RoundingMode.HALF_UP));
        cfg.setComisionMarketplacePorcentaje(dto.getComisionMarketplacePorcentaje().setScale(2, RoundingMode.HALF_UP));
        cfg.setTipoCambioUsdPen(dto.getTipoCambioUsdPen().setScale(3, RoundingMode.HALF_UP));
        cfg.setTarifaPlanBasico(dto.getTarifaPlanBasico().setScale(2, RoundingMode.HALF_UP));
        cfg.setTarifaPlanPro(dto.getTarifaPlanPro().setScale(2, RoundingMode.HALF_UP));
        cfg.setTarifaPlanEnterprise(dto.getTarifaPlanEnterprise().setScale(2, RoundingMode.HALF_UP));
        cfg.setBannerAvisoGlobal(dto.getBannerAvisoGlobal() != null ? dto.getBannerAvisoGlobal().trim() : "");
        cfg.setModoMantenimientoInformativo(dto.isModoMantenimientoInformativo());
        cfg.setFechaActualizacion(Instant.now());
        return toSettingsDTO(configuracionRepository.save(cfg));
    }

    private ConfiguracionPlataforma obtenerOCrearConfiguracion() {
        return configuracionRepository.findById(1L).orElseGet(() -> {
            ConfiguracionPlataforma def = new ConfiguracionPlataforma();
            def.setId(1L);
            return configuracionRepository.save(def);
        });
    }

    private AdminSettingsDTO toSettingsDTO(ConfiguracionPlataforma cfg) {
        return AdminSettingsDTO.builder()
                .igvPorcentaje(cfg.getIgvPorcentaje())
                .comisionMarketplacePorcentaje(cfg.getComisionMarketplacePorcentaje())
                .tipoCambioUsdPen(cfg.getTipoCambioUsdPen())
                .tarifaPlanBasico(cfg.getTarifaPlanBasico())
                .tarifaPlanPro(cfg.getTarifaPlanPro())
                .tarifaPlanEnterprise(cfg.getTarifaPlanEnterprise())
                .bannerAvisoGlobal(cfg.getBannerAvisoGlobal())
                .modoMantenimientoInformativo(cfg.isModoMantenimientoInformativo())
                .fechaActualizacion(cfg.getFechaActualizacion())
                .build();
    }

    private double redondear1(double value) {
        return Math.round(value * 10.0) / 10.0;
    }

    private double redondear2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
