# COMPUNEX B2B — Plataforma Mayorista de Hardware

> **Curso:** Desarrollo Web Integrado — Sección 48942 (UTP)  
> **Grupo:** Grupo 02  
> **Arquitectura:** Cliente – Servidor (`Angular 18` + `Spring Boot 3.5.16` + `MySQL 8.0`)  
> **Despliegue Cloud:** Back-end en **Render** (`Dockerfile` + `${PORT:8080}`) · Front-end en **Netlify** (`netlify.toml`) · Base de Datos en **Enzonic MySQL 8.0** (`main`)

---

## 1. Contexto del Proyecto

**COMPUNEX B2B** es una plataforma web mayorista orientada al rubro de componentes y hardware de computación (RAM, SSD, GPU, procesadores, placas, periféricos) enfocada en conectar **proveedores mayoristas** con **MYPES y compradores empresariales** en Perú.

El sistema sigue una arquitectura **cliente–servidor** desacoplada mediante una API REST asegurada con **JWT (JSON Web Token)** y control de acceso basado en roles (**RBAC**: `ADMIN`, `PROVEEDOR`, `CLIENTE`):

* **Portal Público / Catálogo y Comprador B2B:** Exploración de categorías, búsqueda, detalle técnico de productos, carrito multi-proveedor y checkout con modelo *Split Order* (subórdenes independientes por proveedor).
* **Módulo Proveedor:** Autenticación, registro y edición de perfil corporativo (`GET/PUT /api/v1/providers/me/profile`), gestión completa de catálogo propio (CRUD, especificaciones, imágenes, estados y borrado lógico) y despacho de ventas.
* **Módulo Administrador (15 pantallas · 20 KPIs · 27 endpoints):** 3 dashboards analíticos (Ejecutivo, Comercial & *Split Order*, Logística & SLA), moderación de productos con motivo, gestión de categorías, aprobación de nuevos proveedores, auditoría persistente, configuración comercial, reportes CSV y simulación comercial de suscripciones SaaS.

---

## 2. Estructura del Repositorio

```text
backend_integrador_web/
├── compunex-backend/               # API REST en Spring Boot 3.5.16 (Java 21) + MySQL 8.0 + JWT + Dockerfile (Render)
├── compunex-frontend/              # Aplicación web cliente en Angular 18 + Tailwind CSS (Netlify)
├── documentacion/                  # Documentación general por fases (análisis, arquitectura, QA y evidencias)
├── documentacion_entrega_final/    # Especificaciones, backlogs y bitácoras de la entrega final
├── Pruebas unitarias/              # Colección Postman completa (incluyendo 12. Panel Administrativo)
└── README.md                       # Este archivo general
```

---

## 3. Inicio Rápido

1. **Base de Datos MySQL 8.0 y Back-end:**  
   Sigue las instrucciones de instalación, configuración de MySQL 8.0 (Enzonic en producción o `compunex_b2b` en local con perfil `local`), variables de entorno y ejecución en:  
   👉 [compunex-backend/README.md](compunex-backend/README.md)

2. **Front-end (Angular):**  
   Sigue las instrucciones de instalación de dependencias, entornos (`environment.ts` / `environment.prod.ts`) y arranque en:  
   👉 [compunex-frontend/README.md](compunex-frontend/README.md)

3. **URLs locales por defecto:**
   * **Front-end:** `http://localhost:4200`
   * **Back-end API:** `http://localhost:8080/api/v1`
   * **Swagger UI:** `http://localhost:8080/swagger-ui.html`

---

## 4. Equipo (Grupo 02)

* Sivipaucar Quispe, Edison Edgar
* Saravia Huamán, José Manuel Elias
* Rosales Miranda, Owen Sebastian
* Rodríguez Lapa, Yussef Amir
* Rodríguez Guevara, Eudes
* Yarleque Valladolid, Guadalupe Jamile
