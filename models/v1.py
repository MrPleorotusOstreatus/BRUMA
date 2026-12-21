"""Versión v1 (prototipo Roadmap v2.0.0): acopla balance de energía sensible dT/dt.

Extiende v0 agregando el estado térmico T(t) y el enfriamiento evaporativo latente
h_fg/c_p · (E - C), actualizando W_s(T) y rho_a(T) en cada paso de integración.
Estado: prototipo no calibrado experimentalmente (usar para análisis de sensibilidad en M5).
"""

from __future__ import annotations

import math
from typing import Mapping, Sequence

from registry import ModelVersion, ParamSpec, register
from .v0 import PARAMETROS_V0


def psicrometria_T(temp_c: float) -> tuple[float, float]:
    """Devuelve (W_s(T), rho_a(T)) a 101,325 kPa."""
    psat = 0.61078 * math.exp((17.27 * temp_c) / (temp_c + 237.3))
    ws = 0.621945 * psat / (101.325 - psat)
    rhoa = 101325.0 / (287.058 * (temp_c + 273.15))
    return ws, rhoa


def campo_vectorial_v1(
    t: float,
    x: Sequence[float],
    p: Mapping[str, float],
) -> tuple[float, float, float]:
    """Función pura f(t, [W, L, T], p) con enfriamiento evaporativo acoplado."""
    del t
    w = max(0.0, float(x[0]))
    liq = max(0.0, float(x[1]))
    temp_c = max(5.0, min(60.0, float(x[2])))
    s = int(p.get("s", 0))

    ws, rhoa = psicrometria_T(temp_c)
    ws_ext, _ = psicrometria_T(float(p["T_e"]))
    we = float(p["he"]) * ws_ext
    ma = rhoa * float(p["V"])
    qt = float(p["q"]) / ma
    h = w / ws

    evap = float(p["ke"]) * liq * max(0.0, 1.0 - h)
    cond = float(p["kc"]) * max(0.0, w - ws)

    dw = evap + float(p["n"]) * (we - w) + float(p["g"]) - cond
    dl = s * qt - evap - (float(p["n"]) + float(p["kd"])) * liq
    # Balance de energía sensible: ventilación + paredes (UA) - calor latente neto
    dt = (
        (float(p["n"]) + float(p["UA"]) / (ma * float(p["cp_a"]))) * (float(p["T_e"]) - temp_c)
        - (float(p["h_fg"]) / float(p["cp_a"])) * (evap - cond)
    )
    return (dw, dl, dt)


PARAMETROS_V1: dict[str, ParamSpec] = {
    **PARAMETROS_V0,
    "T_e": ParamSpec(
        34.0, "°C", 18.0, 42.0,
        "Temperatura del aire exterior / envolvente de referencia",
        grupo="termica", paso=0.5,
    ),
    "UA": ParamSpec(
        4.0, "W/K", 0.2, 40.0,
        "Conductancia térmica global de paredes de la cámara (estimación nominal)",
        grupo="termica", paso=0.2,
    ),
    "cp_a": ParamSpec(
        1006.0, "J/(kg·K)", 990.0, 1030.0,
        "Calor específico a presión constante del aire seco",
        grupo="termica", paso=1.0, visible_ui=False,
    ),
    "h_fg": ParamSpec(
        2420000.0, "J/kg", 2250000.0, 2500000.0,
        "Entalpía específica de vaporización del agua (~34 °C)",
        grupo="termica", paso=10000.0, visible_ui=False,
    ),
}

ECUACIONES_LATEX_V1: dict[str, str] = {
    "vapor": r"dW/dt = E + n(W_e(T_e) - W) + g - C",
    "liquido": r"dL/dt = s·q̃(T) - E - (n + k_d)·L",
    "energia": r"dT/dt = [n + UA/(m_a(T)·c_p)]·(T_e - T) - (h_fg/c_p)·(E - C)",
    "no_suavidades": r"E = k_e·L·max(0, 1 - W/W_s(T))  ;  C = k_c·max(0, W - W_s(T))",
    "guardas": r"G_{0→1}: H(W,T) ≤ H_on ⇒ s←1  ;  G_{1→0}: H(W,T) ≥ H_off ⇒ s←0",
    "curva_g1": r"Π_{q,c}(T) varía dinámicamente al caer W_s(T) (sin curva cerrada 2D)",
}

SUPUESTOS_V1: tuple[str, ...] = (
    "Balance de energía sensible de mezcla perfecta en cámara de 2,0 m³ (prototipo).",
    "Se omite la inercia térmica de las paredes/sustrato (solo masa de aire seco m_a).",
    "UA = 4,0 W/K y h_fg = 2,42 MJ/kg son valores nominales [PENDIENTE: calibración experimental].",
    "Mantiene vapor W, gotas L, arrastre k_d e histéresis de relé idénticos a v0.",
)

CAMBIOS_V1: tuple[str, ...] = (
    "Agregado estado dinámico T(t) con enfriamiento evaporativo latente -(h_fg/c_p)·(E - C).",
    "Cambiado W_s y rho_a de constantes a funciones vivas W_s(T), rho_a(T) en cada paso RK4.",
    "Agregados parámetros térmicos T_e, UA, cp_a y h_fg (sin modificar parámetros heredados de v0).",
    "Efecto dinámico observado: T cae ~3 °C por niebla, elevando frecuencia de ~167 a ~290 ciclos/día.",
)

v1: ModelVersion = register(
    ModelVersion(
        id="v1",
        semver="0.2.0-dev",
        nombre="v1 · Termohíbrido acoplado (W, L, T) [Roadmap v2]",
        descripcion="Extiende v0 con balance de energía sensible dT/dt para cuantificar ruptura isotérmica.",
        f=campo_vectorial_v1,
        parametros=PARAMETROS_V1,
        estados=("W", "L", "T"),
        unidades_estados=("kg/kg", "kg/kg", "°C"),
        ecuaciones_latex=ECUACIONES_LATEX_V1,
        supuestos=SUPUESTOS_V1,
        cambios=CAMBIOS_V1,
        fuente="Extensión interna Roadmap v2.0.0 sobre v0 (sin calibración en cámara todavía).",
        familia="propio",
        ejecutable=True,
        solver_kernel="v1_termico_3d",
    )
)
