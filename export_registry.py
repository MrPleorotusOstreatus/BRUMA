"""Exporta registry.py + models/ hacia dashboard/data/ (única fuente de verdad).

Genera:
  - dashboard/data/registry_bundle.json  (para inspección, CI y servidores HTTP)
  - dashboard/data/registry_bundle.js    (para abrir index.html incluso vía file:// sin CORS)
"""

from __future__ import annotations

import datetime as dt
import hashlib
import json
from pathlib import Path

import models  # noqa: F401  # Ejecuta autorregistro de v0, v1 y referencias
from registry import IDENTIDAD_PROYECTO, list_models


def build_bundle() -> dict:
    modelos = [m.to_metadata_dict() for m in list_models()]
    payload = {
        "schema_version": "1.0.0",
        "generado_utc": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "identidad": IDENTIDAD_PROYECTO,
        "modelos": modelos,
    }
    canon = json.dumps(
        {"identidad": IDENTIDAD_PROYECTO, "modelos": modelos},
        sort_keys=True,
        ensure_ascii=False,
    ).encode("utf-8")
    payload["sha256_contenido"] = hashlib.sha256(canon).hexdigest()[:16]
    return payload


def main() -> None:
    base = Path(__file__).resolve().parent
    out_dir = base / "dashboard" / "data"
    out_dir.mkdir(parents=True, exist_ok=True)

    bundle = build_bundle()
    json_text = json.dumps(bundle, ensure_ascii=False, indent=2)

    json_path = out_dir / "registry_bundle.json"
    js_path = out_dir / "registry_bundle.js"

    json_path.write_text(json_text, encoding="utf-8")
    js_path.write_text(
        "// ARCHIVO AUTOGENERADO por export_registry.py — NO EDITAR A MANO\n"
        f"// sha256_contenido: {bundle['sha256_contenido']}\n"
        f"window.BRUMA_REGISTRY = {json_text};\n",
        encoding="utf-8",
    )
    print(
        f"Exportado {len(bundle['modelos'])} modelos -> {json_path.name}, {js_path.name} "
        f"(sha256={bundle['sha256_contenido']})"
    )


if __name__ == "__main__":
    main()
