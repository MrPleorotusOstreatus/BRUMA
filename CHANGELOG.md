# Changelog

Todos los cambios notables del paquete **BRUMA** (`MS26_E15` · un paquete M&S 2026-II PROTOPIA) se documentan aquí siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Versionado Semántico (SemVer)](https://semver.org/lang/es/).

## [0.2.0] - 2026-12-19

### Agregado
- **Dashboard modular HTML+JS (`dashboard/`)** con design tokens oficiales claro/oscuro (`tokens.css`, `tokens.json`) e isotipos SVG (`bruma_color.svg`, `bruma_monocromo.svg`, `bruma_negativo.svg`, `bruma_favicon_32.svg`).
- **M1 (`js/m1_header.js`)**: cabecera de Identidad y Propósito con atribución obligatoria, usuario, decisión, insignias de versión/TRL y cargador de `verificacion_x2_status.json`.
- **M2 (`js/m2_controls.js`)**: panel de control dinámico generado desde `model.parametros` (unidad, rango, valor nominal) y 5 escenarios precargados.
- **M3 (`js/m3_simulation.js`)**: simulación híbrida RK4 + secante/bisección con serie temporal, plano de fase `(H, L)` / mapa de retorno `L_{k+1} = F(L_k)` y controles visibles de método, paso `dt` y tolerancia.
- **M4 (`js/m4_atlas.js`)**: Atlas embebido interactivo codim-1 (`Πq` vs `H_max`) y codim-2 (`κ`, `Πq` con curva analítica `G1`), punto de operación en vivo y enlaces por ID (`L-01`–`L-05`).
- **M5 (`js/m5_compare.js`)**: selector con versiones propias (`v0`, `v1`) y referencias externas de la literatura (`lit_unifasico_ref`, `lit_kong_2025`), superposición con mismos parámetros y condiciones iniciales, RMSE, diferencia de ecuaciones y texto `cambios` de cada ficha.
- **Registro extendido (`registry.py`) y exportador (`export_registry.py`)**: serializa el registro Python hacia `data/registry_bundle.json` y `data/registry_bundle.js` (única fuente de verdad sin parámetros duplicados).
- **Suite de regresión (`tests/test_registry_integrity.py`)** y banco de pruebas aisladas por módulo (`dashboard/tests/test_modules.html`).
- Modelo prototipo `v1` (`0.2.0-dev`, balance térmico sensible `dT/dt`), ablación `lit_unifasico_ref` (`0.1.0-lit`) y entrada bibliográfica catalogada `lit_kong_2025` (`0.0.0-lit`, no ejecutable).

### Cambiado
- `registry.py`: ampliada `ModelVersion` con `familia`, `cambios`, `ejecutable`, `solver_kernel` y `IDENTIDAD_PROYECTO` (Tarjeta IP, escenarios y láminas).
- `ParamSpec`: añadidos metadatos de presentación (`grupo`, `paso`, `escala_ui`, `unidad_ui`, `visible_ui`) conservando intactas las unidades internas SI.

### Corregido
- Unificado el token de acento **Gota Brote** a `#71B944` (contraste `6,69:1` AA con `#1E2220`) frente a la errata tipográfica `#718944` en las secciones 1 y 4 de la guía PDF.
- Bloqueo explícito de `lit_kong_2025` como no ejecutable en M5 para evitar inventar un balance de humedad ausente en la fuente.
- Validación preventiva de banda de histéresis (`H_on < H_off - 0,01`) en M2.

## [0.1.0] - 2026-12-18

### Agregado
- Versión semilla `v0` (`models/v0.py`) y contrato base `registry.py` (`M0 / P-TP-09`) calibrado a cámara piloto de 2,0 m³ (`T = 34,0 °C`, `n = 2,2 h⁻¹`, `he = 0,51`, `kd = 0,035 s⁻¹`).
