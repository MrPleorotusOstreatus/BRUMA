# BRUMA Monitor — Dashboard Modular (M1–M5)

## Arranque rápido (sin instalar nada)
1. **Abrir directo:** doble clic en `dashboard/index.html` (funciona incluso vía `file://` gracias a `data/registry_bundle.js`).
2. **Con servidor local** (recomendado para autocargar `../resultados/verificacion_x2_status.json`):
   ```bash
   python -m http.server 8000
   ```
   y abre `http://localhost:8000/dashboard/index.html`.

## Probar cada módulo por separado
- **Aislado por URL:**
  - `dashboard/index.html?modulo=M1`
  - `dashboard/index.html?modulo=M2`
  - `dashboard/index.html?modulo=M3`
  - `dashboard/index.html?modulo=M4`
  - `dashboard/index.html?modulo=M5`
- **Smoke tests automáticos en navegador:** abre `dashboard/tests/test_modules.html`.

## Flujo al agregar una versión nueva (p. ej. `v2`)
1. Crea `models/v2.py` llamando a `register(ModelVersion(...))`.
2. Añade `from . import v2` en `models/__init__.py`.
3. Regenera el bundle del Dashboard: `python export_registry.py`.
4. Ejecuta la regresión automática: `python -m unittest discover -s tests -v`.
