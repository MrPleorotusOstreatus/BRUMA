# BRUMA Monitor — Dashboard Modular (M1–M5)

Plataforma web interactiva y entorno de modelado híbrido para el análisis de **humedad con niebla, arrastre y relé de histéresis** en una cámara piloto de cultivo de hongos comestibles (*Pleurotus spp.*) de $2\text{ m}^3$.

El proyecto combina un núcleo de modelos y pruebas en **Python**, figuras generadas desde simulaciones en **MATLAB R2025b** y un dashboard modular en **HTML5/CSS3/JavaScript** que permite visualizar en vivo las bifurcaciones no suaves (**Codim-1**: $\Pi_q$ vs. $H_{\max}$ frente a la frontera $G_1$; **Codim-2**: plano $(\kappa, \Pi_q)$) junto con las láminas del atlas (`MS26_E15`).

---

## Estructura del proyecto

```text
bruma_2.0/
├── dashboard/                      # Interfaz web modular (M1–M5)
│   ├── index.html                  # Punto de entrada principal del visor
│   ├── data/
│   │   └── registry_bundle.js      # Registro empaquetado (permite abrir vía file://)
│   ├── laminas/                    # Figuras PNG del Atlas (ej. L-01, Codim-1, Codim-2)
│   └── tests/
│       └── test_modules.html       # Smoke tests automáticos en navegador
├── models/                         # Definición de versiones del modelo (Python)
│   ├── __init__.py                 # Registro central de versiones (v0, v1, v2...)
│   └── v*.py                       # Modelos individuales vía register(ModelVersion(...))
├── resultados/                     # Salidas de simulación y verificación
│   └── verificacion_x2_status.json # Estado autocargado por el dashboard en servidor local
├── tests/                          # Pruebas unitarias y de regresión automática (Python)
├── export_registry.py              # Script que regenera dashboard/data/registry_bundle.js
└── README.md
