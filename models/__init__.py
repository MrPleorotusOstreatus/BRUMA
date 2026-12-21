"""Carga automática de todas las versiones del registro BRUMA.

Para agregar una versión nueva (v2, lit_xxx, ...):
  1. Crea models/<nuevo>.py llamando a register(ModelVersion(...)).
  2. Añade UNA línea `from . import <nuevo>` aquí abajo.
  3. Ejecuta `python export_registry.py` y `python -m unittest discover tests`.
"""

from . import v0  # noqa: F401
from . import v1  # noqa: F401
from . import lit_unifasico_ref  # noqa: F401
from . import lit_kong_2025  # noqa: F401
from . import lit_fitzrodriguez_2010  # noqa: F401
