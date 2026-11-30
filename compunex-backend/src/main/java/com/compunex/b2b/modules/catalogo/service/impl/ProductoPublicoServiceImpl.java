package com.compunex.b2b.modules.catalogo.service.impl;

import com.compunex.b2b.exception.ResourceNotFoundException;
import com.compunex.b2b.modules.auth.repository.UsuarioRepository;
import com.compunex.b2b.modules.catalogo.dto.response.ProductoPublicoDetalleDTO;
import com.compunex.b2b.modules.catalogo.dto.response.ProductoPublicoItemDTO;
import com.compunex.b2b.modules.catalogo.dto.response.ProductoPublicoPaginadoResponseDTO;
import com.compunex.b2b.modules.catalogo.entity.EstadoProducto;
import com.compunex.b2b.modules.catalogo.repository.ProductoRepository;
import com.compunex.b2b.modules.catalogo.repository.ProductoSpecification;
import com.compunex.b2b.modules.catalogo.service.ProductoPublicoService;
import com.compunex.b2b.modules.perfiles.entity.PerfilProveedor;
import com.compunex.b2b.modules.perfiles.repository.PerfilProveedorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Implementación pública para búsqueda facetada y ficha técnica del catálogo B2B.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductoPublicoServiceImpl implements ProductoPublicoService {

    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;
    private final PerfilProveedorRepository perfilProveedorRepository;

    @Override
    public ProductoPublicoPaginadoResponseDTO listarProductosPublicos(String search, String categoryId, Pageable pageable) {
        Long excluirProveedorId = obtenerProveedorIdAutenticado();
        Page<ProductoPublicoItemDTO> paginaDto = productoRepository
                .findAll(ProductoSpecification.filtroPublico(search, categoryId, excluirProveedorId), pageable)
                .map(ProductoPublicoItemDTO::from);

        return new ProductoPublicoPaginadoResponseDTO(
                paginaDto.getContent(),
                paginaDto.getNumber(),
                paginaDto.getSize(),
                paginaDto.getTotalElements(),
                paginaDto.getTotalPages(),
                paginaDto.isLast()
        );
    }

    private Long obtenerProveedorIdAutenticado() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
            return null;
        }
        String correo = auth.getName();
        if (correo == null || correo.isBlank() || "anonymousUser".equalsIgnoreCase(correo)) {
            return null;
        }
        return usuarioRepository.findByCorreo(correo)
                .flatMap(u -> perfilProveedorRepository.findByUsuarioId(u.getId()))
                .map(PerfilProveedor::getId)
                .orElse(null);
    }

    @Override
    public ProductoPublicoDetalleDTO obtenerProductoPublicoPorId(Long productoId) {
        var producto = productoRepository.findById(productoId)
                .filter(p -> p.getFechaEliminacion() == null && p.getEstado() == EstadoProducto.ACTIVO)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado: " + productoId));
        return ProductoPublicoDetalleDTO.from(producto);
    }
}
