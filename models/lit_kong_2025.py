"""Entrada catalogada de literatura: Kong et al. (2025) — no ejecutable en W(t).

Se registra para trazabilidad en M5/M6 sin inventar parámetros ni balances de humedad
que el estudio de referencia no reporta explícitamente.
"""

from __future__ import annotations

from registry import ModelVersion, ParamSpec, register

lit_kong_2025: ModelVersion = register(
    ModelVersion(
        id="lit_kong_2025",
        semver="0.0.0-lit",
        nombre="Lit · Kong et al. (2025) [solo térmico — no ejecutable]",
        descripcion="Referencia catalogada sin balance explícito de humedad W(t) ni fase de niebla L(t).",
        f=None,
        parametros={
            "T": ParamSpec(34.0, "°C", 18.0, 42.0, "Temperatura de referencia (no calibrada)", grupo="fisica", paso=0.5),
        },
        estados=("T",),
        unidades_estados=("°C",),
        ecuaciones_latex={
            "vapor": r"No declarado en la fuente (sin balance explícito de W)",
            "liquido": r"No declarado en la fuente (sin fase de gotas L)",
            "energia": r"[PENDIENTE: extraer ecuación literal del artículo Kong et al., 2025]",
            "no_suavidades": r"No reportadas",
            "guardas": r"No reportadas",
            "curva_g1": r"No aplica",
        },
        supuestos=(
            "Registro bibliográfico de trazabilidad; excluido de simulación superpuesta por falta de balance de humedad reproducible.",
        ),
        cambios=(
            "Catalogado en el registro M5 para documentar la brecha de modelado frente a BRUMA v0/v1.",
        ),
        fuente="Kong et al. (2025) — citado en revisión interna [PDF/ecuaciones literales PENDIENTE]",
        familia="literatura",
        ejecutable=False,
        solver_kernel="",
        nota_no_ejecutable=(
            "No puede superponerse sobre H(t)/W(t) porque carece de balance explícito de humedad "
            "y parámetros reproducibles en el registro. Se mantiene visible en M5 como evidencia "
            "de contraste bibliográfico."
        ),
    )
)
