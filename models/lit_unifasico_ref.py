"""Referencia estructural de literatura: modelo unifásico sin gotas L ni histéresis.

Inspirado conceptualmente en balances unifásicos de humedad en recintos (tipo
Fitz-Rodríguez et al., 2010), usado exclusivamente como ablación de contraste
para evidenciar qué aportan la fase de gotas L, el arrastre k_d y el relé híbrido.
Nota: NO reproduce parámetros ni ecuaciones literales del artículo citado.
"""

from __future__ import annotations

from typing import Mapping, Sequence

from registry import ModelVersion, ParamSpec, register
from .v0 import calcular_psicrometria, PARAMETROS_V0


def campo_vectorial_unifasico(
    t: float,
    x: Sequence[float],
    p: Mapping[str, float],
) -> tuple[float]:
    """Función pura f(t, [W], p) con evaporación instantánea y control proporcional."""
    del t
    psi = calcular_psicrometria(p)
    ws = psi["Ws"]
    we = psi["We"]
    qt = psi["qt"]

    w = max(0.0, float(x[0]))
    h = w / ws
    h_sp = 0.5 * (float(p["H_on"]) + float(p["H_off"]))
    banda = max(1e-4, float(p["banda_p"]))

    # Control proporcional suave sin histéresis ni retardo por fase líquida L
    u = max(0.0, min(1.0, (h_sp - h) / banda))
    cond = float(p["kc"]) * max(0.0, w - ws)
    dw = (u * qt if h < 1.0 else 0.0) + float(p["n"]) * (we - w) + float(p["g"]) - cond
    return (dw,)


PARAMETROS_LIT_UNI: dict[str, ParamSpec] = {
    k: PARAMETROS_V0[k]
    for k in ("T", "V", "q", "H_on", "H_off", "n", "he", "g", "kc")
}
PARAMETROS_LIT_UNI["banda_p"] = ParamSpec(
    0.005, "-", 0.001, 0.05,
    "Banda proporcional equivalente (sin histéresis; solo referencia de ablación)",
    grupo="control", paso=0.001, visible_ui=False,
)

ECUACIONES_LATEX_LIT_UNI: dict[str, str] = {
    "vapor": r"dW/dt = u(H)·q̃ + n(W_e - W) + g - C   (evaporación instantánea)",
    "liquido": r"L(t) ≡ 0  (sin fase de microgotas suspendidas ni k_d)",
    "energia": r"T(t) = T_nom  (isotérmico)",
    "no_suavidades": r"u(H) = clip((H_sp - H)/Δ_p, 0, 1)  ;  C = k_c·max(0, W - W_s)",
    "guardas": r"Sin histéresis ni conmutación discreta s",
    "curva_g1": r"No aplica (sin ciclo límite de relajación por relé)",
}

SUPUESTOS_LIT_UNI: tuple[str, ...] = (
    "Ablación estructural unifásica: 100 % de q se evapora al instante (k_d = 0, sin retardo L).",
    "Control continuo proporcional centrado en H_sp = (H_on + H_off)/2 sin histéresis.",
    "[PENDIENTE] Verificar ecuación literal de humidificación en Fitz-Rodríguez et al. (2010).",
)

CAMBIOS_LIT_UNI: tuple[str, ...] = (
    "Versión de referencia externa (ablación): elimina estado L, pérdida k_d y guarda de histéresis.",
    "Demuestra por contraste que sin L ni relé desaparecen tanto el sobreimpulso como los ciclos/día.",
)

lit_unifasico_ref: ModelVersion = register(
    ModelVersion(
        id="lit_unifasico_ref",
        semver="0.1.0-lit",
        nombre="Lit · Unifásico sin histéresis (contraste tipo Fitz-Rodríguez, 2010)",
        descripcion="Referencia conceptual unifásica (sin L, sin k_d, sin histéresis) para ablación en M5.",
        f=campo_vectorial_unifasico,
        parametros=PARAMETROS_LIT_UNI,
        estados=("W",),
        unidades_estados=("kg/kg",),
        ecuaciones_latex=ECUACIONES_LATEX_LIT_UNI,
        supuestos=SUPUESTOS_LIT_UNI,
        cambios=CAMBIOS_LIT_UNI,
        fuente="Contraste estructural tipo Fitz-Rodríguez et al. (2010) [ecuación literal PENDIENTE]",
        familia="literatura",
        ejecutable=True,
        solver_kernel="lit_unifasico_1d",
    )
)
