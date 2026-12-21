"""Modelo externo de literatura: lit-FitzRodriguez-2010.

Referencia:
  Fitz-Rodríguez, E., Kubota, C., Giacomelli, G. A., Tignor, M. E., Wilson, S. B.,
  & McMahon, M. (2010). Dynamic modeling and simulation of greenhouse environments
  under several scenarios: A web-based application. Computers and Electronics in
  Agriculture, 70(1), 105–116. https://doi.org/10.1016/j.compag.2009.09.010

Nota metodológica:
  Implementado como versión externa de contraste unifásico (balance de masa de
  vapor tipo tanque agitado con evaporación instantánea, sin fase líquida L ni
  arrastre k_d), conforme a la disponibilidad del documento en el cuaderno local.
"""

from __future__ import annotations

from typing import Mapping, Sequence

from registry import ModelVersion, ParamSpec, register
from .v0 import calcular_psicrometria, PARAMETROS_V0


def campo_vectorial_fitzrodriguez(
    t: float,
    x: Sequence[float],
    p: Mapping[str, float],
) -> tuple[float]:
    """Balance unifásico de vapor (L = 0, evaporación instantánea) tipo Fitz-Rodríguez (2010)."""
    del t
    psi = calcular_psicrometria(p)
    ws = psi["Ws"]
    we = psi["We"]
    qt = psi["qt"]

    w = max(0.0, float(x[0]))
    h = w / ws
    h_sp = 0.5 * (float(p["H_on"]) + float(p["H_off"]))
    banda = max(1e-4, float(p["banda_p"]))

    u = max(0.0, min(1.0, (h_sp - h) / banda))
    cond = float(p["kc"]) * max(0.0, w - ws)
    dw = (u * qt if h < 1.0 else 0.0) + float(p["n"]) * (we - w) + float(p["g"]) - cond
    return (dw,)


PARAMETROS_FITZ: dict[str, ParamSpec] = {
    k: PARAMETROS_V0[k]
    for k in ("T", "V", "q", "H_on", "H_off", "n", "he", "g", "kc")
}
PARAMETROS_FITZ["banda_p"] = ParamSpec(
    0.005, "-", 0.001, 0.05,
    "Banda proporcional equivalente (sin retardo de fase líquida L)",
    grupo="control", paso=0.001, visible_ui=False,
)

ECUACIONES_LATEX_FITZ: dict[str, str] = {
    "vapor": r"dW/dt = u(H)·q̃ + n(W_e - W) + g - C   (balance unifásico tanque agitado)",
    "liquido": r"L(t) ≡ 0  (sin fase de microgotas suspendidas ni arrastre k_d)",
    "energia": r"T(t) = T_nom  (isotérmico en este contraste)",
    "no_suavidades": r"u(H) = clip((H_sp - H)/Δ_p, 0, 1)  ;  C = k_c·max(0, W - W_s)",
    "guardas": r"Referencia sin histéresis discreta s(t) ni sobreimpulso de niebla L",
    "curva_g1": r"No aplica (sin bifurcación G1 de colisión equilibrio-borde)",
}

SUPUESTOS_FITZ: tuple[str, ...] = (
    "Cita completa: Fitz-Rodríguez et al. (2010), Computers and Electronics in Agriculture, 70(1), 105–116 (DOI: 10.1016/j.compag.2009.09.010).",
    "Balance de masa de vapor tipo tanque agitado (0-D) con mezcla perfecta.",
    "Evaporación instantánea: 100 % de q pasa directamente a vapor W (sin L ni k_d).",
    "No captura el sobreimpulso post-corte (+0,62 pp) ni la bifurcación BEB G1 (Πq,c = 0,8003).",
)

CAMBIOS_FITZ: tuple[str, ...] = (
    "Registrado como versión externa lit-FitzRodriguez-2010 para contraste en M7 y Shark Capital.",
)

lit_fitzrodriguez_2010: ModelVersion = register(
    ModelVersion(
        id="lit-FitzRodriguez-2010",
        semver="1.0.0-lit",
        nombre="lit-FitzRodriguez-2010 (Balance vapor unifásico)",
        descripcion="Referencia externa de literatura basada en balance de vapor tipo tanque agitado (Fitz-Rodríguez et al., 2010). Sin fase líquida L ni arrastre k_d.",
        f=campo_vectorial_fitzrodriguez,
        parametros=PARAMETROS_FITZ,
        estados=("W",),
        unidades_estados=("kg/kg",),
        ecuaciones_latex=ECUACIONES_LATEX_FITZ,
        supuestos=SUPUESTOS_FITZ,
        cambios=CAMBIOS_FITZ,
        fuente="Fitz-Rodríguez et al. (2010), Comp. Electron. Agric. 70(1):105-116 (DOI: 10.1016/j.compag.2009.09.010)",
        familia="literatura",
        ejecutable=True,
        solver_kernel="lit_unifasico_1d",
    )
)
