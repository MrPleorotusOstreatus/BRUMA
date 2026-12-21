"""Registro central de versiones del modelo BRUMA (M0 / P-TP-09, M5 / P-TP-11).

Fuente única de verdad (single source of truth) para parámetros, ecuaciones,
supuestos, cambios semver, escenarios y metadatos de identidad. El exportador
`export_registry.py` serializa este registro hacia el Dashboard HTML+JS.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Any, Callable, Mapping, Sequence

VectorField = Callable[[float, Sequence[float], Mapping[str, float]], tuple[float, ...]]

_SEMVER_RE = re.compile(r"^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$")
_FAMILIAS_VALIDAS = {"propio", "literatura"}


@dataclass(frozen=True)
class ParamSpec:
    """Metadatos y cotas admisibles de un parámetro físico o de control."""

    valor: float
    unidad: str
    minimo: float
    maximo: float
    descripcion: str = ""
    grupo: str = "fisica"  # "fisica" | "control" | "cinetica" | "termica" | "discreto"
    paso: float | None = None
    escala_ui: float = 1.0  # Ej. 3600 para mostrar kg/s como kg/h o s^-1 como h^-1
    unidad_ui: str = ""
    visible_ui: bool = True

    def __post_init__(self) -> None:
        if self.minimo > self.maximo:
            raise ValueError(
                f"Rango inválido [{self.minimo}, {self.maximo}] para '{self.descripcion}'."
            )
        if not (self.minimo <= self.valor <= self.maximo):
            raise ValueError(
                f"Valor nominal {self.valor} fuera de [{self.minimo}, {self.maximo}] "
                f"para '{self.descripcion}'."
            )

    def to_dict(self) -> dict[str, Any]:
        """Serializa el parámetro a JSON conservando unidades internas y de UI."""
        paso = self.paso
        if paso is None:
            rango_ui = (self.maximo - self.minimo) * self.escala_ui
            paso = round(rango_ui / 200.0, 6) if rango_ui > 0 else 0.01
        return {
            "valor": self.valor,
            "unidad": self.unidad,
            "minimo": self.minimo,
            "maximo": self.maximo,
            "descripcion": self.descripcion,
            "grupo": self.grupo,
            "paso": paso,
            "escala_ui": self.escala_ui,
            "unidad_ui": self.unidad_ui or self.unidad,
            "visible_ui": self.visible_ui,
        }


@dataclass(frozen=True)
class ModelVersion:
    """Ficha técnica inmutable de una versión registrada del modelo."""

    id: str
    semver: str
    nombre: str
    f: VectorField | None
    parametros: dict[str, ParamSpec]
    estados: tuple[str, ...]
    unidades_estados: tuple[str, ...]
    ecuaciones_latex: dict[str, str]
    supuestos: tuple[str, ...]
    fuente: str
    descripcion: str = ""
    familia: str = "propio"  # "propio" | "literatura"
    cambios: tuple[str, ...] = ()
    ejecutable: bool = True
    solver_kernel: str = ""  # Identificador del kernel numérico compartido con JS
    nota_no_ejecutable: str = ""
    auxiliares: dict[str, Callable[..., Any]] = field(default_factory=dict)

    def default_params(self) -> dict[str, float]:
        """Devuelve un diccionario nuevo {nombre: valor_nominal} listo para simular."""
        return {clave: spec.valor for clave, spec in self.parametros.items()}

    def validar_params(self, p: Mapping[str, float]) -> dict[str, float]:
        """Verifica presencia y cotas de todos los parámetros declarados."""
        limpios: dict[str, float] = {}
        for clave, spec in self.parametros.items():
            if clave not in p:
                raise KeyError(
                    f"Falta el parámetro requerido '{clave}' en modelo '{self.id}'."
                )
            val = float(p[clave])
            if not (spec.minimo <= val <= spec.maximo):
                raise ValueError(
                    f"Parámetro '{clave}'={val} fuera de [{spec.minimo}, {spec.maximo}] "
                    f"{spec.unidad}."
                )
            limpios[clave] = val
        return limpios

    def to_metadata_dict(self) -> dict[str, Any]:
        """Exporta metadatos declarativos (sin closures) para el Dashboard HTML+JS."""
        return {
            "id": self.id,
            "semver": self.semver,
            "nombre": self.nombre,
            "descripcion": self.descripcion,
            "familia": self.familia,
            "ejecutable": self.ejecutable,
            "solver_kernel": self.solver_kernel,
            "nota_no_ejecutable": self.nota_no_ejecutable,
            "estados": list(self.estados),
            "unidades_estados": list(self.unidades_estados),
            "parametros": {k: v.to_dict() for k, v in self.parametros.items()},
            "ecuaciones_latex": dict(self.ecuaciones_latex),
            "supuestos": list(self.supuestos),
            "cambios": list(self.cambios),
            "fuente": self.fuente,
        }


# Tarjeta de Identidad y Propósito (IP) — única fuente para M1
IDENTIDAD_PROYECTO: dict[str, Any] = {
    "codigo_paquete": "MS26_E15",
    "nombre_corto": "BRUMA",
    "nombre_largo": "Balance y Regulación de Umbrales, Microclima y Arrastre",
    "dashboard_titulo": "BRUMA Monitor",
    "modelo_p1": "SmartFungi Farmer v1.0.0-sim",
    "atribucion": "BRUMA · un paquete M&S 2026-II PROTOPIA",
    "usuario": "Sebastián López Sánchez · SmartFungi Farm (Universidad del Magdalena)",
    "decision": (
        "Dimensionar capacidad de nebulización y banda de histéresis para la cámara "
        "piloto real de incubación de Pleurotus spp. (V = 2,0 m³; T nominal = 34,0 °C)."
    ),
    "inspiracion": (
        "Stenocara gracilipes (escarabajo de la niebla del Namib) en la corriente fría "
        "de Benguela, acoplado al microclima húmedo de Pleurotus spp."
    ),
    "trl": {
        "nivel": "TRL 3–4",
        "estado": "Verificación matemática lista; pendiente calibración con serie real en cámara.",
        "proximo_hito": "TRL 4 consolidado (corrida en vacío) -> TRL 5 (enero 2027)",
    },
    "licencia": "MIT (código) / CC BY 4.0 (documentación y figuras)",
    "version_dashboard": "0.2.0",
    "escenarios": [
        {
            "id": "piloto_nominal",
            "nombre": "Piloto nominal (34 °C)",
            "descripcion": "Cámara piloto real 2,0 m³: 2 nebulizadores (0,70 kg/h), n = 2,2 h⁻¹, he = 0,51.",
            "overrides": {},
        },
        {
            "id": "cerca_g1",
            "nombre": "Cerca de frontera G1 (BEB)",
            "descripcion": "Caudal reducido (q ≈ 0,16 kg/h) próximo al salto de extinción del ciclo Πq,c.",
            "overrides": {"q": 0.16 / 3600.0},
        },
        {
            "id": "stuck_on",
            "nombre": "Subdimensionado (ON permanente)",
            "descripcion": "Caudal insuficiente (q = 0,10 kg/h): Πq < Πq,c, el relé nunca apaga (s = 1).",
            "overrides": {"q": 0.10 / 3600.0},
        },
        {
            "id": "banda_ancha",
            "nombre": "Banda de histéresis ancha",
            "descripcion": "Histéresis ΔH = 0,16 (H_on = 0,62, H_off = 0,78) para reducir conmutaciones diarias.",
            "overrides": {"H_on": 0.62, "H_off": 0.78},
        },
        {
            "id": "ventilacion_alta",
            "nombre": "Alta ventilación / aire seco",
            "descripcion": "Infiltración elevada (n = 5,0 h⁻¹) y ambiente exterior seco (he = 0,40).",
            "overrides": {"n": 5.0 / 3600.0, "he": 0.40},
        },
    ],
    "laminas_atlas": [
        {
            "id": "L-01",
            "titulo": "Serie temporal híbrida — Cámara piloto (2 m³)",
            "archivo": "Simulación Híbrida - Cámara Piloto (2 m^3).png",
            "codim": "Temporal",
            "descripcion": "H(t), L(t) y conmutación del relé s(t) a T = 34 °C, Πq = 4,02 (~166,9 ciclos/día).",
        },
        {
            "id": "L-02",
            "titulo": "Atlas Codim 1 (preset 1): bifurcación BEB en Πq,c",
            "archivo": "MS26_E01_Atlas_codim1_preset1.png",
            "codim": "Codim-1",
            "descripcion": "Barrido adelante/atrás en Πq ∈ [0,20; 5,00] con κ = 1,40, h₀ = 0,510 y λ_max.",
        },
        {
            "id": "L-03",
            "titulo": "Atlas Codim 2: frontera analítica G1 (caso base)",
            "archivo": "MS26_E01_Atlas_codim2_plano1.png",
            "codim": "Codim-2",
            "descripcion": "Plano (Πq, κ) de regímenes/periodo y exponente de Lyapunov λ_max.",
        },
        {
            "id": "L-04",
            "titulo": "Atlas No Suave: colisión equilibrio-borde (ΔHc = 0,400)",
            "archivo": "MS26_E15 - Atlas No Suave Camara Piloto (2 m^3).png",
            "codim": "No suave",
            "descripcion": "Extremos de ciclo vs ΔH y plano (kd, ΔH) con zonas P=0 (Stuck ON/OFF) y P=1.",
        },
        {
            "id": "L-05",
            "titulo": "Atlas Semilla piloto: frontera Πq,c(κ)",
            "archivo": "altlas_semilla_ppro5.png",
            "codim": "Referencia",
            "descripcion": "Contraste inicial analítico vs numérico (rele) para h₀ = 0,65 < h_on = 0,69.",
        },
    ],
}

_REGISTRY: dict[str, ModelVersion] = {}


def register(version: ModelVersion) -> ModelVersion:
    """Registra una versión inmutable y valida su contrato."""
    if not version.id or not isinstance(version.id, str):
        raise ValueError("El campo 'id' debe ser una cadena no vacía.")
    if not _SEMVER_RE.match(version.semver):
        raise ValueError(
            f"El campo 'semver'='{version.semver}' debe seguir formato MAJOR.MINOR.PATCH."
        )
    if version.familia not in _FAMILIAS_VALIDAS:
        raise ValueError(
            f"Familia '{version.familia}' inválida. Permitidas: {sorted(_FAMILIAS_VALIDAS)}."
        )
    if version.id in _REGISTRY:
        raise ValueError(f"Ya existe una versión registrada con id='{version.id}'.")
    if len(version.estados) != len(version.unidades_estados):
        raise ValueError("Las tuplas 'estados' y 'unidades_estados' deben tener igual longitud.")
    if version.ejecutable and (version.f is None or not version.solver_kernel):
        raise ValueError(
            f"La versión ejecutable '{version.id}' requiere 'f' y 'solver_kernel'."
        )
    _REGISTRY[version.id] = version
    return version


def get_model(model_id: str) -> ModelVersion:
    """Obtiene una versión registrada por su id."""
    if model_id not in _REGISTRY:
        disponibles = ", ".join(sorted(_REGISTRY)) or "(ninguno)"
        raise KeyError(f"Modelo '{model_id}' no encontrado. Disponibles: {disponibles}.")
    return _REGISTRY[model_id]


def list_models() -> list[ModelVersion]:
    """Lista todas las versiones registradas en orden de registro."""
    return list(_REGISTRY.values())
