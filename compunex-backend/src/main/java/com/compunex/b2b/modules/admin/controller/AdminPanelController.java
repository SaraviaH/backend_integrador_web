package com.compunex.b2b.modules.admin.controller;

import com.compunex.b2b.modules.admin.dto.*;
import com.compunex.b2b.modules.admin.service.AdminPanelService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "12. Panel Administrativo y Suscripciones", description = "KPIs de negocio, gráficas, reportes CSV, proveedores, usuarios, órdenes y suscripciones")
@SecurityRequirement(name = "bearerAuth")
public class AdminPanelController {

    private final AdminPanelService adminPanelService;

    @GetMapping("/dashboard")
    @Operation(summary = "Indicadores globales de negocio, series mensuales, categorías, tiempos, recompra y MRR (P-ADM-01A)")
    public ResponseEntity<AdminDashboardDTO> dashboard() {
        return ResponseEntity.ok(adminPanelService.obtenerDashboard());
    }

    @GetMapping("/dashboard/commercial")
    @Operation(summary = "Dashboard Comercial, Split Order y Salud de Oferta (P-ADM-01B)")
    public ResponseEntity<AdminCommercialDashboardDTO> commercialDashboard() {
        return ResponseEntity.ok(adminPanelService.obtenerDashboardComercial());
    }

    @GetMapping("/dashboard/logistics")
    @Operation(summary = "Dashboard Logístico, SLA <24h y Alertas de Retraso (P-ADM-01C)")
    public ResponseEntity<AdminLogisticsDashboardDTO> logisticsDashboard() {
        return ResponseEntity.ok(adminPanelService.obtenerDashboardLogistico());
    }

    @GetMapping("/providers")
    @Operation(summary = "Listar empresas proveedoras")
    public ResponseEntity<List<AdminDashboardDTO.AdminProveedorItemDTO>> providers() {
        return ResponseEntity.ok(adminPanelService.listarProveedores());
    }

    @GetMapping("/providers/{id}")
    @Operation(summary = "Consultar ficha detallada de un proveedor (P-ADM-09)")
    public ResponseEntity<AdminProviderDetailDTO> providerDetail(@PathVariable Long id) {
        return ResponseEntity.ok(adminPanelService.obtenerDetalleProveedor(id));
    }

    @PatchMapping("/providers/{id}/verify")
    @Operation(summary = "Verificar o destacar un proveedor")
    public ResponseEntity<AdminDashboardDTO.AdminProveedorItemDTO> verifyProvider(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body) {
        boolean verificado = Boolean.TRUE.equals(body.get("verificado"));
        boolean destacado = Boolean.TRUE.equals(body.get("destacado"));
        return ResponseEntity.ok(adminPanelService.toggleVerificarProveedor(id, verificado, destacado));
    }

    @GetMapping("/users")
    @Operation(summary = "Listar usuarios del sistema")
    public ResponseEntity<List<AdminDashboardDTO.AdminUsuarioItemDTO>> users() {
        return ResponseEntity.ok(adminPanelService.listarUsuarios());
    }

    @PatchMapping("/users/{id}/status")
    @Operation(summary = "Activar o bloquear un usuario")
    public ResponseEntity<AdminDashboardDTO.AdminUsuarioItemDTO> updateUserStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        String estado = body.getOrDefault("estado", "ACTIVO");
        String motivo = body.getOrDefault("motivo", "");
        return ResponseEntity.ok(adminPanelService.cambiarEstadoUsuario(id, estado, motivo));
    }

    @GetMapping("/orders")
    @Operation(summary = "Listar todas las órdenes del marketplace")
    public ResponseEntity<List<AdminDashboardDTO.AdminOrdenItemDTO>> orders() {
        return ResponseEntity.ok(adminPanelService.listarOrdenesGlobales());
    }

    @GetMapping("/orders/{ordenId}")
    @Operation(summary = "Consultar detalle completo Split Order de una orden (P-ADM-08)")
    public ResponseEntity<AdminOrderDetailDTO> orderDetail(@PathVariable Long ordenId) {
        return ResponseEntity.ok(adminPanelService.obtenerDetalleOrden(ordenId));
    }

    @GetMapping("/subscriptions")
    @Operation(summary = "Listar suscripciones de facturación electrónica de proveedores")
    public ResponseEntity<List<AdminDashboardDTO.SuscripcionItemDTO>> subscriptions() {
        return ResponseEntity.ok(adminPanelService.listarSuscripciones());
    }

    @PostMapping("/subscriptions")
    @Operation(summary = "Asignar o actualizar plan de suscripción de un proveedor")
    public ResponseEntity<AdminDashboardDTO.SuscripcionItemDTO> upsertSubscription(
            @RequestBody Map<String, Object> body) {
        Long proveedorId = Long.valueOf(String.valueOf(body.get("proveedorId")));
        String plan = String.valueOf(body.getOrDefault("plan", "PRO_FACTURACION"));
        String estado = String.valueOf(body.getOrDefault("estado", "ACTIVA"));
        return ResponseEntity.ok(adminPanelService.guardarSuscripcion(proveedorId, plan, estado));
    }

    @GetMapping(value = "/reports/executive.csv", produces = "text/csv; charset=UTF-8")
    @Operation(summary = "Descargar reporte ejecutivo consolidado en CSV para Excel")
    public ResponseEntity<byte[]> downloadExecutiveReport() {
        return csvResponse("compunex-reporte-ejecutivo.csv", adminPanelService.generarCsvEjecutivo());
    }

    @GetMapping(value = "/reports/orders.csv", produces = "text/csv; charset=UTF-8")
    @Operation(summary = "Descargar libro de órdenes B2B en CSV para Excel")
    public ResponseEntity<byte[]> downloadOrdersReport() {
        return csvResponse("compunex-ordenes-b2b.csv", adminPanelService.generarCsvOrdenes());
    }

    @GetMapping(value = "/reports/subscriptions.csv", produces = "text/csv; charset=UTF-8")
    @Operation(summary = "Descargar estado de suscripciones SaaS SUNAT en CSV")
    public ResponseEntity<byte[]> downloadSubscriptionsReport() {
        return csvResponse("compunex-suscripciones-saas.csv", adminPanelService.generarCsvSuscripciones());
    }

    @GetMapping(value = "/reports/audit.csv", produces = "text/csv; charset=UTF-8")
    @Operation(summary = "Descargar bitácora de auditoría del sistema en CSV (P-ADM-11)")
    public ResponseEntity<byte[]> downloadAuditReport() {
        return csvResponse("compunex-auditoria-sistema.csv", adminPanelService.generarCsvAuditoria());
    }

    @GetMapping("/provider-applications")
    @Operation(summary = "Listar solicitudes de nuevos proveedores (P-ADM-13)")
    public ResponseEntity<List<AdminProviderApplicationDTO>> providerApplications(
            @RequestParam(required = false) String estado,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(adminPanelService.listarSolicitudesProveedor(estado, search));
    }

    @PatchMapping("/provider-applications/{id}/approve")
    @Operation(summary = "Aprobar solicitud de nuevo proveedor y habilitar perfil comercial")
    public ResponseEntity<AdminProviderApplicationDTO.ApproveResponseDTO> approveProviderApplication(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body,
            Authentication authentication) {
        String obs = body != null ? body.get("observacion") : null;
        String adminCorreo = authentication != null ? authentication.getName() : "admin@compunex.com";
        return ResponseEntity.ok(adminPanelService.aprobarSolicitudProveedor(id, adminCorreo, obs));
    }

    @PatchMapping("/provider-applications/{id}/reject")
    @Operation(summary = "Rechazar solicitud de nuevo proveedor con motivo obligatorio")
    public ResponseEntity<AdminProviderApplicationDTO.RejectResponseDTO> rejectProviderApplication(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body,
            Authentication authentication) {
        String motivo = body != null ? body.get("motivo") : null;
        String adminCorreo = authentication != null ? authentication.getName() : "admin@compunex.com";
        return ResponseEntity.ok(adminPanelService.rechazarSolicitudProveedor(id, adminCorreo, motivo));
    }

    @GetMapping("/audit-logs")
    @Operation(summary = "Consultar bitácora paginada de auditoría administrativa (P-ADM-11)")
    public ResponseEntity<AdminAuditLogPageDTO> auditLogs(
            @RequestParam(required = false) String accion,
            @RequestParam(required = false) String usuario,
            @RequestParam(required = false) String resultado,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(adminPanelService.consultarAuditoria(accion, usuario, resultado, page, size));
    }

    @GetMapping("/settings")
    @Operation(summary = "Obtener parámetros comerciales globales de la plataforma (P-ADM-12)")
    public ResponseEntity<AdminSettingsDTO> getSettings() {
        return ResponseEntity.ok(adminPanelService.obtenerConfiguracion());
    }

    @PutMapping("/settings")
    @Operation(summary = "Actualizar parámetros comerciales globales de la plataforma (P-ADM-12)")
    public ResponseEntity<AdminSettingsDTO> updateSettings(@Valid @RequestBody AdminSettingsDTO request) {
        return ResponseEntity.ok(adminPanelService.actualizarConfiguracion(request));
    }

    private ResponseEntity<byte[]> csvResponse(String filename, byte[] bytes) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(bytes);
    }
}
