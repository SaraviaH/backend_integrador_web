package com.compunex.b2b.modules.catalogo.service;

import com.compunex.b2b.config.audit.Auditable;
import com.compunex.b2b.exception.BusinessException;
import com.compunex.b2b.exception.DuplicateResourceException;
import com.compunex.b2b.exception.ResourceNotFoundException;
import com.compunex.b2b.modules.catalogo.dto.request.AdminCategoriaEstadoRequestDTO;
import com.compunex.b2b.modules.catalogo.dto.request.AdminCategoriaRequestDTO;
import com.compunex.b2b.modules.catalogo.dto.response.AdminCategoriaResponseDTO;
import com.compunex.b2b.modules.catalogo.entity.Categoria;
import com.compunex.b2b.modules.catalogo.entity.EstadoCategoria;
import com.compunex.b2b.modules.catalogo.entity.EstadoProducto;
import com.compunex.b2b.modules.catalogo.entity.Subcategoria;
import com.compunex.b2b.modules.catalogo.repository.CategoriaRepository;
import com.compunex.b2b.modules.catalogo.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AdminCategoriaService {

    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;

    @Transactional(readOnly = true)
    public List<AdminCategoriaResponseDTO> listarCategoriasAdmin() {
        return categoriaRepository.findAll().stream()
                .sorted(Comparator.comparing(Categoria::getNombre, String.CASE_INSENSITIVE_ORDER))
                .map(this::toAdminDTO)
                .toList();
    }

    @Transactional
    @Auditable(accion = "ADMIN_CATEGORY_CREATE")
    public AdminCategoriaResponseDTO crearCategoria(AdminCategoriaRequestDTO request) {
        if (request.id() == null || request.id().isBlank()) {
            throw new IllegalArgumentException("El slug (id) de categoría es obligatorio");
        }
        String slug = request.id().trim().toLowerCase();
        if (categoriaRepository.existsById(slug)) {
            throw new DuplicateResourceException("Ya existe una categoría con el identificador: " + slug);
        }

        Categoria categoria = new Categoria();
        categoria.setId(slug);
        categoria.setNombre(request.nombre().trim());
        categoria.setIcono(request.icono() != null ? request.icono().trim() : "Cpu");
        categoria.setDescripcion(request.descripcion() != null ? request.descripcion().trim() : "");
        categoria.setEstado(EstadoCategoria.ACTIVA);
        categoria.setTotalProductos(0);
        categoria.setFechaCreacion(Instant.now());
        categoria.setFechaActualizacion(Instant.now());

        reemplazarSubcategorias(categoria, request.subcategorias());
        Categoria guardada = categoriaRepository.save(categoria);
        return toAdminDTO(guardada);
    }

    @Transactional
    @Auditable(accion = "ADMIN_CATEGORY_UPDATE")
    public AdminCategoriaResponseDTO actualizarCategoria(String id, AdminCategoriaRequestDTO request) {
        Categoria categoria = categoriaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada: " + id));

        categoria.setNombre(request.nombre().trim());
        if (request.icono() != null) {
            categoria.setIcono(request.icono().trim());
        }
        if (request.descripcion() != null) {
            categoria.setDescripcion(request.descripcion().trim());
        }
        categoria.setFechaActualizacion(Instant.now());

        if (request.subcategorias() != null) {
            reemplazarSubcategorias(categoria, request.subcategorias());
        }

        Categoria guardada = categoriaRepository.save(categoria);
        return toAdminDTO(guardada);
    }

    @Transactional
    @Auditable(accion = "ADMIN_CATEGORY_STATUS")
    public AdminCategoriaResponseDTO cambiarEstadoCategoria(String id, AdminCategoriaEstadoRequestDTO request) {
        Categoria categoria = categoriaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada: " + id));

        EstadoCategoria nuevoEstado;
        try {
            nuevoEstado = EstadoCategoria.valueOf(request.estado().trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Estado de categoría inválido: " + request.estado() + ". Valores válidos: ACTIVA, INACTIVA");
        }

        if (nuevoEstado == EstadoCategoria.INACTIVA && !Boolean.TRUE.equals(request.force())) {
            long activos = productoRepository.countByCategoriaIdAndEstadoAndFechaEliminacionIsNull(id, EstadoProducto.ACTIVO);
            if (activos > 0) {
                throw new BusinessException(
                        "No se puede desactivar la categoría '" + categoria.getNombre() + "' porque tiene " + activos + " productos activos asociados.",
                        HttpStatus.CONFLICT
                );
            }
        }

        categoria.setEstado(nuevoEstado);
        categoria.setFechaActualizacion(Instant.now());
        Categoria guardada = categoriaRepository.save(categoria);
        return toAdminDTO(guardada);
    }

    private void reemplazarSubcategorias(Categoria categoria, List<String> nombres) {
        categoria.getSubcategorias().clear();
        if (nombres == null) {
            return;
        }
        Set<String> unicos = new LinkedHashSet<>();
        for (String n : nombres) {
            if (n != null && !n.trim().isEmpty()) {
                unicos.add(n.trim());
            }
        }
        for (String nombre : unicos) {
            categoria.getSubcategorias().add(new Subcategoria(categoria, nombre));
        }
    }

    private AdminCategoriaResponseDTO toAdminDTO(Categoria c) {
        long realCount = productoRepository.countByCategoriaIdAndFechaEliminacionIsNull(c.getId());
        List<String> subs = c.getSubcategorias() != null
                ? c.getSubcategorias().stream().map(Subcategoria::getNombre).toList()
                : List.of();
        return new AdminCategoriaResponseDTO(
                c.getId(),
                c.getNombre(),
                c.getIcono(),
                c.getDescripcion(),
                c.getEstado().name(),
                (int) realCount,
                subs
        );
    }
}
