"""Suite automática de regresión del registro BRUMA (M0 + M5).

Garantiza que agregar una nueva versión (v1, v2, lit_*) nunca rompa
las versiones existentes ni la exportación hacia el Dashboard HTML+JS.

Ejecución:
    python -m unittest discover -s tests -v
"""

from __future__ import annotations

import json
import math
import re
import unittest
from pathlib import Path

import models  # noqa: F401
from export_registry import build_bundle
from registry import ModelVersion, ParamSpec, get_model, list_models, register, _REGISTRY

_SEMVER_RE = re.compile(r"^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$")


class TestRegistryIntegrity(unittest.TestCase):
    def test_01_sin_ids_duplicados_y_semver_valido(self) -> None:
        modelos = list_models()
        self.assertGreaterEqual(len(modelos), 2, "Se esperan al menos v0 y v1 registrados.")
        ids = [m.id for m in modelos]
        self.assertEqual(len(ids), len(set(ids)), "IDs duplicados detectados.")
        for m in modelos:
            self.assertRegex(m.semver, _SEMVER_RE, f"semver inválido en {m.id}: {m.semver}")
            self.assertTrue(len(m.ecuaciones_latex) > 0, f"Sin ecuaciones en {m.id}.")
            self.assertTrue(len(m.supuestos) > 0, f"Sin supuestos en {m.id}.")
            self.assertTrue(len(m.cambios) > 0, f"Falta campo 'cambios' en {m.id}.")

    def test_02_parametros_nominales_en_rango_y_con_unidades(self) -> None:
        for m in list_models():
            for clave, spec in m.parametros.items():
                self.assertTrue(spec.unidad, f"Parámetro '{clave}' de '{m.id}' sin unidad.")
                self.assertLessEqual(spec.minimo, spec.valor)
                self.assertLessEqual(spec.valor, spec.maximo)

    def test_03_funciones_puras_y_deterministas(self) -> None:
        for m in list_models():
            if not m.ejecutable:
                continue
            p = m.default_params()
            p_copia = dict(p)
            x0 = [0.024, 0.0, 34.0][: len(m.estados)]
            out1 = m.f(0.0, x0, p)
            out2 = m.f(0.0, x0, p)
            self.assertEqual(p, p_copia, f"f() mutó el diccionario p en '{m.id}'.")
            self.assertEqual(len(out1), len(m.estados), f"Dimensión incorrecta en '{m.id}'.")
            self.assertEqual(out1, out2, f"f() no es determinista en '{m.id}'.")
            self.assertTrue(all(math.isfinite(v) for v in out1), f"Salida NaN/Inf en '{m.id}'.")

    def test_04_regresion_numerica_v0(self) -> None:
        """Verifica que v0 conserve exactamente los invariantes de cámara piloto 2,0 m³."""
        v0 = get_model("v0")
        p = v0.default_params()
        adim = v0.auxiliares["adimensionales"](p)
        self.assertAlmostEqual(adim["Pq"], 4.017519, places=4)
        self.assertAlmostEqual(adim["kap"], 1.404056, places=4)
        self.assertAlmostEqual(adim["Pqc"], 0.800329, places=4)
        e1 = v0.auxiliares["equilibrio_adim"](1, adim)
        res = v0.auxiliares["f_adim"](0.0, e1, dict(adim, s=1))
        self.assertLess(max(abs(res[0]), abs(res[1])), 1e-12)

    def test_05_aislamiento_al_registrar_nueva_version(self) -> None:
        """Simula añadir una versión temporal y confirma que v0 no cambia y IDs chocan."""
        v0_antes = get_model("v0").default_params()
        dummy_id = "_tmp_test_v99"
        dummy = ModelVersion(
            id=dummy_id,
            semver="99.0.0-test",
            nombre="Modelo Dummy",
            f=lambda t, x, p: (0.0,),
            parametros={"k": ParamSpec(1.0, "-", 0.0, 2.0, "dummy")},
            estados=("z",),
            unidades_estados=("-",),
            ecuaciones_latex={"ode": "dz/dt = 0"},
            supuestos=("solo prueba",),
            cambios=("prueba",),
            fuente="test",
            ejecutable=True,
            solver_kernel="dummy",
        )
        try:
            register(dummy)
            self.assertIn(dummy_id, [m.id for m in list_models()])
            self.assertEqual(get_model("v0").default_params(), v0_antes)
            with self.assertRaises(ValueError):
                register(dummy)  # Protege contra colisión de ID
        finally:
            _REGISTRY.pop(dummy_id, None)

    def test_06_paridad_exportacion_json(self) -> None:
        """Asegura que dashboard/data/registry_bundle.json está sincronizado con Python."""
        bundle_path = Path(__file__).resolve().parent.parent / "dashboard" / "data" / "registry_bundle.json"
        self.assertTrue(bundle_path.exists(), "Falta ejecutar export_registry.py.")
        en_disco = json.loads(bundle_path.read_text(encoding="utf-8"))
        actual = build_bundle()
        self.assertEqual(
            en_disco["sha256_contenido"],
            actual["sha256_contenido"],
            "registry_bundle.json desfasado respecto a registry.py/models/. Ejecuta export_registry.py.",
        )


if __name__ == "__main__":
    unittest.main()
