"""Versión v0 del Modelo Semilla BRUMA: niebla híbrida + relé con histéresis (isotérmico).

Fuente exacta: simular_niebla_hibrida_nosuave_4.m (cámara piloto 2,0 m³, T = 34,0 °C).
"""

from __future__ import annotations

import math
from typing import Mapping, Sequence

from registry import ModelVersion, ParamSpec, register


def calcular_psicrometria(p: Mapping[str, float]) -> dict[str, float]:
    """Calcula Psat, Ws, rho_a, m_a, q_tilde y We mediante Magnus-Tetens y gas ideal."""
    temp_c = float(p["T"])
    volumen = float(p["V"])
    caudal_q = float(p["q"])
    he = float(p["he"])

    psat = 0.61078 * math.exp((17.27 * temp_c) / (temp_c + 237.3))
    ws = 0.621945 * psat / (101.325 - psat)
    rhoa = 101325.0 / (287.058 * (temp_c + 273.15))
    ma = rhoa * volumen
    qt = caudal_q / ma
    we = he * ws
    return {"Psat": psat, "Ws": ws, "rhoa": rhoa, "ma": ma, "qt": qt, "We": we}


def frontera_g1(kappa: float, h0: float, h_off: float) -> float:
    """Curva analítica G1: umbral crítico Pi_{q,c}(kappa) de existencia del ciclo."""
    return (h_off - h0) * (1.0 + 1.0 / (kappa * (1.0 - h_off)))


def calcular_adimensionales(p: Mapping[str, float]) -> dict[str, float]:
    """Devuelve los grupos adimensionales (Pq, eps, kap, gam, del, Pg, h0, Pqc)."""
    psi = calcular_psicrometria(p)
    n = float(p["n"])
    ws = psi["Ws"]
    qt = psi["qt"]
    ke = float(p["ke"])
    kd = float(p["kd"])
    kc = float(p["kc"])
    g = float(p["g"])
    he = float(p["he"])
    h_off = float(p["H_off"])

    pq = qt / (n * ws)
    eps = ke / n
    kap = ke / (n + kd)
    gam = kc / n
    delta = eps / kap - 1.0
    pg = g / (n * ws)
    h0 = he + pg
    pqc = frontera_g1(kap, h0, h_off)
    return {
        "Pq": pq, "eps": eps, "kap": kap, "gam": gam,
        "del": delta, "he": he, "Pg": pg, "h0": h0, "Pqc": pqc,
        "H_on": float(p["H_on"]), "H_off": h_off,
    }


def campo_vectorial_dim(
    t: float,
    x: Sequence[float],
    p: Mapping[str, float],
) -> tuple[float, float]:
    """Función pura f(t, x, p) dimensional para x = [W, L] (modo discreto en p['s'])."""
    del t
    psi = calcular_psicrometria(p)
    ws = psi["Ws"]
    we = psi["We"]
    qt = psi["qt"]

    w = max(0.0, float(x[0]))
    liq = max(0.0, float(x[1]))
    h = w / ws
    s = int(p.get("s", 0))

    evap = float(p["ke"]) * liq * max(0.0, 1.0 - h)
    cond = float(p["kc"]) * max(0.0, w - ws)

    dw = evap + float(p["n"]) * (we - w) + float(p["g"]) - cond
    dl = s * qt - evap - (float(p["n"]) + float(p["kd"])) * liq
    return (dw, dl)


def campo_vectorial_adim(
    tau: float,
    x: Sequence[float],
    p: Mapping[str, float],
) -> tuple[float, float]:
    """Forma adimensional (tau = n*t) para x = [l, h]."""
    del tau
    liq = float(x[0])
    h = float(x[1])
    s = int(p.get("s", 0))
    evap = float(p["eps"]) * liq * max(0.0, 1.0 - h)
    dl = s * float(p["Pq"]) - evap - (1.0 + float(p["del"])) * liq
    dh = evap + (float(p["he"]) - h) + float(p["Pg"]) - float(p["gam"]) * max(0.0, h - 1.0)
    return (dl, dh)


def equilibrio_adim(s: int, p_adim: Mapping[str, float]) -> tuple[float, float]:
    """Equilibrio único en forma cerrada E_s = (l*, h*) por modo."""
    h0 = float(p_adim["h0"])
    gam = float(p_adim["gam"])
    if s == 0:
        return (0.0, h0) if h0 <= 1.0 else (0.0, (h0 + gam) / (1.0 + gam))
    pq = float(p_adim["Pq"])
    delta = float(p_adim["del"])
    if h0 >= 1.0:
        return (pq / (1.0 + delta), (h0 + gam) / (1.0 + gam))
    kap = float(p_adim["kap"])
    eps = float(p_adim["eps"])
    a = 1.0 - h0
    b = 1.0 + kap * (pq - a)
    u = (-b + math.sqrt(b * b + 4.0 * kap * a)) / (2.0 * kap)
    return (pq / (eps * u + 1.0 + delta), 1.0 - u)


PARAMETROS_V0: dict[str, ParamSpec] = {
    "T": ParamSpec(
        34.0, "°C", 18.0, 42.0,
        "Temperatura interior nominal (constante en v0; rango real 29–34 °C)",
        grupo="fisica", paso=0.5,
    ),
    "V": ParamSpec(
        2.0, "m³", 0.5, 50.0,
        "Volumen interno de la cámara piloto (1 m × 1 m × 2 m)",
        grupo="fisica", paso=0.5,
    ),
    "q": ParamSpec(
        0.70 / 3600.0, "kg/s", 0.05 / 3600.0, 3.0 / 3600.0,
        "Caudal másico de niebla (2 nebulizadores × 350 mL/h = 0,70 kg/h)",
        grupo="control", paso=0.05, escala_ui=3600.0, unidad_ui="kg/h",
    ),
    "H_on": ParamSpec(
        0.69, "-", 0.40, 0.94,
        "Umbral inferior de encendido del relé",
        grupo="control", paso=0.01, escala_ui=100.0, unidad_ui="% HR",
    ),
    "H_off": ParamSpec(
        0.73, "-", 0.45, 0.98,
        "Umbral superior de apagado del relé",
        grupo="control", paso=0.01, escala_ui=100.0, unidad_ui="% HR",
    ),
    "n": ParamSpec(
        2.2 / 3600.0, "s⁻¹", 0.2 / 3600.0, 10.0 / 3600.0,
        "Tasa de intercambio / infiltración de aire",
        grupo="fisica", paso=0.1, escala_ui=3600.0, unidad_ui="h⁻¹",
    ),
    "he": ParamSpec(
        0.51, "-", 0.15, 0.95,
        "Humedad exterior normalizada respecto a W_s(T)",
        grupo="fisica", paso=0.01, escala_ui=100.0, unidad_ui="% HR",
    ),
    "g": ParamSpec(
        0.0, "kg_v/(kg_a·s)", 0.0, 1e-4,
        "Transpiración específica del cultivo (nula en incubación)",
        grupo="fisica", paso=0.05, escala_ui=1e4, unidad_ui="10⁻⁴ s⁻¹",
    ),
    "ke": ParamSpec(
        0.05, "s⁻¹", 0.005, 0.25,
        "Constante de evaporación de microgotas suspendidas",
        grupo="cinetica", paso=0.005,
    ),
    "kd": ParamSpec(
        0.035, "s⁻¹", 0.001, 0.15,
        "Tasa de arrastre / depósito de gotas en ductos",
        grupo="cinetica", paso=0.001,
    ),
    "kc": ParamSpec(
        0.01, "s⁻¹", 0.0, 0.10,
        "Tasa de condensación superficial sobre saturación",
        grupo="cinetica", paso=0.002,
    ),
    "s": ParamSpec(
        0, "-", 0, 1,
        "Modo discreto del relé (0 = apagado, 1 = encendido)",
        grupo="discreto", paso=1, visible_ui=False,
    ),
}

ECUACIONES_LATEX_V0: dict[str, str] = {
    "vapor": r"dW/dt = E + n(W_e - W) + g - C",
    "liquido": r"dL/dt = s·q̃ - E - (n + k_d)·L",
    "energia": r"T(t) = T_nom  (isotérmico; sin balance dT/dt)",
    "no_suavidades": r"E = k_e·L·max(0, 1 - W/W_s)  ;  C = k_c·max(0, W - W_s)",
    "guardas": r"G_{0→1}: H ≤ H_on ⇒ s←1  ;  G_{1→0}: H ≥ H_off ⇒ s←0",
    "curva_g1": r"Π_{q,c}(κ) = (H_off - h₀)·[1 + 1/(κ·(1 - H_off))]",
}

SUPUESTOS_V0: tuple[str, ...] = (
    "Temperatura interior constante T = 34,0 °C (isotérmico; sin balance energético dT/dt).",
    "Mezcla perfecta en la cámara de 2,0 m³ (parámetros concentrados).",
    "Presión atmosférica estándar fija en 101,325 kPa.",
    "Humedad exterior referida a la saturación interna: W_e = h_e · W_s(T).",
    "Transpiración nula del cultivo en incubación inicial (g = 0).",
    "Condensación estrictamente superficial (no retorna a L).",
    "Conmutación ideal del relé sin retardo ni salto de estado.",
)

CAMBIOS_V0: tuple[str, ...] = (
    "Línea base semilla migrada de simular_niebla_hibrida_nosuave_4.m al registro unificado.",
    "Calibración nominal de cámara piloto: V = 2,0 m³, T = 34,0 °C, n = 2,2 h⁻¹, he = 0,51, kd = 0,035 s⁻¹.",
    "Incluye forma adimensional exacta, equilibrios E0/E1 cerrados y frontera analítica G1.",
)

v0: ModelVersion = register(
    ModelVersion(
        id="v0",
        semver="0.1.0",
        nombre="v0 · Modelo Semilla (isotérmico, bifásico + histéresis)",
        descripcion="Sistema híbrido no suave de 2 estados (W, L) calibrado a la cámara piloto de 2,0 m³.",
        f=campo_vectorial_dim,
        parametros=PARAMETROS_V0,
        estados=("W", "L"),
        unidades_estados=("kg/kg", "kg/kg"),
        ecuaciones_latex=ECUACIONES_LATEX_V0,
        supuestos=SUPUESTOS_V0,
        cambios=CAMBIOS_V0,
        fuente="simular_niebla_hibrida_nosuave_4.m (MS26_E15, cámara piloto 2,0 m³)",
        familia="propio",
        ejecutable=True,
        solver_kernel="v0_hibrido_2d",
        auxiliares={
            "psicrometria": calcular_psicrometria,
            "adimensionales": calcular_adimensionales,
            "f_adim": campo_vectorial_adim,
            "equilibrio_adim": equilibrio_adim,
            "frontera_g1": frontera_g1,
        },
    )
)
