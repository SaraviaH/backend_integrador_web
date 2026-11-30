package com.compunex.b2b.modules.admin.repository;

import com.compunex.b2b.modules.admin.entity.SolicitudProveedor;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SolicitudProveedorRepository extends JpaRepository<SolicitudProveedor, Long> {

    @EntityGraph(attributePaths = {"usuario"})
    List<SolicitudProveedor> findAllByOrderByFechaSolicitudDesc();

    @EntityGraph(attributePaths = {"usuario"})
    Optional<SolicitudProveedor> findWithUsuarioById(Long id);

    boolean existsByRuc(String ruc);
}
