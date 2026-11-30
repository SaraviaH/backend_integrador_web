package com.compunex.b2b.modules.admin.repository;

import com.compunex.b2b.modules.admin.entity.RegistroAuditoriaAdmin;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface RegistroAuditoriaAdminRepository extends JpaRepository<RegistroAuditoriaAdmin, Long> {

    @Query("""
            SELECT r FROM RegistroAuditoriaAdmin r
            WHERE (:accion IS NULL OR LOWER(r.accion) LIKE LOWER(CONCAT('%', :accion, '%')))
              AND (:usuario IS NULL OR LOWER(r.usuarioCorreo) LIKE LOWER(CONCAT('%', :usuario, '%')))
              AND (:resultado IS NULL OR LOWER(r.resultado) LIKE LOWER(CONCAT('%', :resultado, '%')))
            ORDER BY r.timestampEvento DESC, r.id DESC
            """)
    Page<RegistroAuditoriaAdmin> buscarConFiltros(
            @Param("accion") String accion,
            @Param("usuario") String usuario,
            @Param("resultado") String resultado,
            Pageable pageable
    );

    List<RegistroAuditoriaAdmin> findAllByOrderByTimestampEventoDescIdDesc();
}
