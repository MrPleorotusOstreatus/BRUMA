// ARCHIVO AUTOGENERADO por export_registry.py — NO EDITAR A MANO
// sha256_contenido: 8ce6c74a8ca00023
window.BRUMA_REGISTRY = {
  "schema_version": "1.0.0",
  "generado_utc": "2026-12-20T23:32:18Z",
  "identidad": {
    "codigo_paquete": "MS26_E15",
    "nombre_corto": "BRUMA",
    "nombre_largo": "Balance y Regulación de Umbrales, Microclima y Arrastre", 
    "dashboard_titulo": "BRUMA Monitor por Sebastian Lopez Sanchez · CEO  SmartFungi Farm S.A.S",
    "modelo_p1": "SmartFungi Farmer v1.0.0-sim",
    "atribucion": "BRUMA · un paquete M&S 2026-II PROTOPIA",
    "usuario": "Fungicultor - Cultivador de Hongos Comestibles del Genero Pleurotus.",
    "decision": "Dimensionar capacidad de nebulización y banda de histéresis para la cámara piloto real de incubación de Pleurotus spp. (V = 2,0 m³; T nominal = 34,0 °C).SmartFungi Farm S.A.S",
    "inspiracion": "Stenocara gracilipes (escarabajo de la niebla del Namib) en la corriente fría de Benguela, acoplado al microclima húmedo de Pleurotus spp.",
    "trl": {
      "nivel": "TRL 3–4",
      "estado": "Verificación matemática lista; pendiente calibración con serie real en cámara.",
      "proximo_hito": "TRL 4 consolidado (corrida en vacío) -> TRL 5 (enero 2027)"
    },
    "licencia": "MIT (código) / CC BY 4.0 (documentación y figuras)",
    "version_dashboard": "0.2.0",
    "escenarios": [
      {
        "id": "piloto_nominal",
        "nombre": "Piloto nominal (34 °C)",
        "descripcion": "Cámara piloto real 2,0 m³: 2 nebulizadores (0,70 kg/h), n = 2,2 h⁻¹, he = 0,51.",
        "overrides": {}
      },
      {
        "id": "cerca_g1",
        "nombre": "Cerca de frontera G1 (BEB)",
        "descripcion": "Caudal reducido (q ≈ 0,16 kg/h) próximo al salto de extinción del ciclo Πq,c.",
        "overrides": {
          "q": 4.4444444444444447e-05
        }
      },
      {
        "id": "stuck_on",
        "nombre": "Subdimensionado (ON permanente)",
        "descripcion": "Caudal insuficiente (q = 0,10 kg/h): Πq < Πq,c, el relé nunca apaga (s = 1).",
        "overrides": {
          "q": 2.777777777777778e-05
        }
      },
      {
        "id": "banda_ancha",
        "nombre": "Banda de histéresis ancha",
        "descripcion": "Histéresis ΔH = 0,16 (H_on = 0,62, H_off = 0,78) para reducir conmutaciones diarias.",
        "overrides": {
          "H_on": 0.62,
          "H_off": 0.78
        }
      },
      {
        "id": "ventilacion_alta",
        "nombre": "Alta ventilación / aire seco",
        "descripcion": "Infiltración elevada (n = 5,0 h⁻¹) y ambiente exterior seco (he = 0,40).",
        "overrides": {
          "n": 0.001388888888888889,
          "he": 0.4
        }
      }
    ],
    "laminas_atlas": [
      {
        "id": "L-01",
        "titulo": "Serie temporal híbrida — Cámara piloto (2 m³)",
        "archivo": "Simulación Híbrida - Cámara Piloto (2 m^3).png",
        "codim": "Temporal",
        "descripcion": "H(t), L(t) y conmutación del relé s(t) a T = 34 °C, Πq = 4,02 (~166,9 ciclos/día)."
      },
      {
        "id": "L-02",
        "titulo": "Atlas Codim 1 (preset 1): bifurcación BEB en Πq,c",
        "archivo": "MS26_E01_Atlas_codim1_preset1.png",
        "codim": "Codim-1",
        "descripcion": "Barrido adelante/atrás en Πq ∈ [0,20; 5,00] con κ = 1,40, h₀ = 0,510 y λ_max."
      },
      {
        "id": "L-03",
        "titulo": "Atlas Codim 2: frontera analítica G1 (caso base)",
        "archivo": "MS26_E01_Atlas_codim2_plano1.png",
        "codim": "Codim-2",
        "descripcion": "Plano (Πq, κ) de regímenes/periodo y exponente de Lyapunov λ_max."
      },
      {
        "id": "L-04",
        "titulo": "Atlas No Suave: colisión equilibrio-borde (ΔHc = 0,400)",
        "archivo": "MS26_E15 - Atlas No Suave Camara Piloto (2 m^3).png",
        "codim": "No suave",
        "descripcion": "Extremos de ciclo vs ΔH y plano (kd, ΔH) con zonas P=0 (Stuck ON/OFF) y P=1."
      },
      {
        "id": "L-05",
        "titulo": "Atlas Semilla piloto: frontera Πq,c(κ)",
        "archivo": "altlas_semilla_ppro5.png",
        "codim": "Referencia",
        "descripcion": "Contraste inicial analítico vs numérico (rele) para h₀ = 0,65 < h_on = 0,69."
      }
    ]
  },
  "modelos": [
    {
      "id": "v0",
      "semver": "0.1.0",
      "nombre": "v0 · Modelo Semilla (isotérmico, bifásico + histéresis)",
      "descripcion": "Sistema híbrido no suave de 2 estados (W, L) calibrado a la cámara piloto de 2,0 m³.",
      "familia": "propio",
      "ejecutable": true,
      "solver_kernel": "v0_hibrido_2d",
      "nota_no_ejecutable": "",
      "estados": [
        "W",
        "L"
      ],
      "unidades_estados": [
        "kg/kg",
        "kg/kg"
      ],
      "parametros": {
        "T": {
          "valor": 34.0,
          "unidad": "°C",
          "minimo": 18.0,
          "maximo": 42.0,
          "descripcion": "Temperatura interior nominal (constante en v0; rango real 29–34 °C)",
          "grupo": "fisica",
          "paso": 0.5,
          "escala_ui": 1.0,
          "unidad_ui": "°C",
          "visible_ui": true
        },
        "V": {
          "valor": 2.0,
          "unidad": "m³",
          "minimo": 0.5,
          "maximo": 50.0,
          "descripcion": "Volumen interno de la cámara piloto (1 m × 1 m × 2 m)",
          "grupo": "fisica",
          "paso": 0.5,
          "escala_ui": 1.0,
          "unidad_ui": "m³",
          "visible_ui": true
        },
        "q": {
          "valor": 0.00019444444444444443,
          "unidad": "kg/s",
          "minimo": 1.388888888888889e-05,
          "maximo": 0.0008333333333333334,
          "descripcion": "Caudal másico de niebla (2 nebulizadores × 350 mL/h = 0,70 kg/h)",
          "grupo": "control",
          "paso": 0.05,
          "escala_ui": 3600.0,
          "unidad_ui": "kg/h",
          "visible_ui": true
        },
        "H_on": {
          "valor": 0.69,
          "unidad": "-",
          "minimo": 0.4,
          "maximo": 0.94,
          "descripcion": "Umbral inferior de encendido del relé",
          "grupo": "control",
          "paso": 0.01,
          "escala_ui": 100.0,
          "unidad_ui": "% HR",
          "visible_ui": true
        },
        "H_off": {
          "valor": 0.73,
          "unidad": "-",
          "minimo": 0.45,
          "maximo": 0.98,
          "descripcion": "Umbral superior de apagado del relé",
          "grupo": "control",
          "paso": 0.01,
          "escala_ui": 100.0,
          "unidad_ui": "% HR",
          "visible_ui": true
        },
        "n": {
          "valor": 0.0006111111111111112,
          "unidad": "s⁻¹",
          "minimo": 5.555555555555556e-05,
          "maximo": 0.002777777777777778,
          "descripcion": "Tasa de intercambio / infiltración de aire",
          "grupo": "fisica",
          "paso": 0.1,
          "escala_ui": 3600.0,
          "unidad_ui": "h⁻¹",
          "visible_ui": true
        },
        "he": {
          "valor": 0.51,
          "unidad": "-",
          "minimo": 0.15,
          "maximo": 0.95,
          "descripcion": "Humedad exterior normalizada respecto a W_s(T)",
          "grupo": "fisica",
          "paso": 0.01,
          "escala_ui": 100.0,
          "unidad_ui": "% HR",
          "visible_ui": true
        },
        "g": {
          "valor": 0.0,
          "unidad": "kg_v/(kg_a·s)",
          "minimo": 0.0,
          "maximo": 0.0001,
          "descripcion": "Transpiración específica del cultivo (nula en incubación)",
          "grupo": "fisica",
          "paso": 0.05,
          "escala_ui": 10000.0,
          "unidad_ui": "10⁻⁴ s⁻¹",
          "visible_ui": true
        },
        "ke": {
          "valor": 0.05,
          "unidad": "s⁻¹",
          "minimo": 0.005,
          "maximo": 0.25,
          "descripcion": "Constante de evaporación de microgotas suspendidas",
          "grupo": "cinetica",
          "paso": 0.005,
          "escala_ui": 1.0,
          "unidad_ui": "s⁻¹",
          "visible_ui": true
        },
        "kd": {
          "valor": 0.035,
          "unidad": "s⁻¹",
          "minimo": 0.001,
          "maximo": 0.15,
          "descripcion": "Tasa de arrastre / depósito de gotas en ductos",
          "grupo": "cinetica",
          "paso": 0.001,
          "escala_ui": 1.0,
          "unidad_ui": "s⁻¹",
          "visible_ui": true
        },
        "kc": {
          "valor": 0.01,
          "unidad": "s⁻¹",
          "minimo": 0.0,
          "maximo": 0.1,
          "descripcion": "Tasa de condensación superficial sobre saturación",
          "grupo": "cinetica",
          "paso": 0.002,
          "escala_ui": 1.0,
          "unidad_ui": "s⁻¹",
          "visible_ui": true
        },
        "s": {
          "valor": 0,
          "unidad": "-",
          "minimo": 0,
          "maximo": 1,
          "descripcion": "Modo discreto del relé (0 = apagado, 1 = encendido)",
          "grupo": "discreto",
          "paso": 1,
          "escala_ui": 1.0,
          "unidad_ui": "-",
          "visible_ui": false
        }
      },
      "ecuaciones_latex": {
        "vapor": "dW/dt = E + n(W_e - W) + g - C",
        "liquido": "dL/dt = s·q̃ - E - (n + k_d)·L",
        "energia": "T(t) = T_nom  (isotérmico; sin balance dT/dt)",
        "no_suavidades": "E = k_e·L·max(0, 1 - W/W_s)  ;  C = k_c·max(0, W - W_s)",
        "guardas": "G_{0→1}: H ≤ H_on ⇒ s←1  ;  G_{1→0}: H ≥ H_off ⇒ s←0",
        "curva_g1": "Π_{q,c}(κ) = (H_off - h₀)·[1 + 1/(κ·(1 - H_off))]"
      },
      "supuestos": [
        "Temperatura interior constante T = 34,0 °C (isotérmico; sin balance energético dT/dt).",
        "Mezcla perfecta en la cámara de 2,0 m³ (parámetros concentrados).",
        "Presión atmosférica estándar fija en 101,325 kPa.",
        "Humedad exterior referida a la saturación interna: W_e = h_e · W_s(T).",
        "Transpiración nula del cultivo en incubación inicial (g = 0).",
        "Condensación estrictamente superficial (no retorna a L).",
        "Conmutación ideal del relé sin retardo ni salto de estado."
      ],
      "cambios": [
        "Línea base semilla migrada de simular_niebla_hibrida_nosuave_4.m al registro unificado.",
        "Calibración nominal de cámara piloto: V = 2,0 m³, T = 34,0 °C, n = 2,2 h⁻¹, he = 0,51, kd = 0,035 s⁻¹.",
        "Incluye forma adimensional exacta, equilibrios E0/E1 cerrados y frontera analítica G1."
      ],
      "fuente": "simular_niebla_hibrida_nosuave_4.m (MS26_E15, cámara piloto 2,0 m³)"
    },
    {
      "id": "v1",
      "semver": "0.2.0-dev",
      "nombre": "v1 · Termohíbrido acoplado (W, L, T) [Roadmap v2]",
      "descripcion": "Extiende v0 con balance de energía sensible dT/dt para cuantificar ruptura isotérmica.",
      "familia": "propio",
      "ejecutable": true,
      "solver_kernel": "v1_termico_3d",
      "nota_no_ejecutable": "",
      "estados": [
        "W",
        "L",
        "T"
      ],
      "unidades_estados": [
        "kg/kg",
        "kg/kg",
        "°C"
      ],
      "parametros": {
        "T": {
          "valor": 34.0,
          "unidad": "°C",
          "minimo": 18.0,
          "maximo": 42.0,
          "descripcion": "Temperatura interior nominal (constante en v0; rango real 29–34 °C)",
          "grupo": "fisica",
          "paso": 0.5,
          "escala_ui": 1.0,
          "unidad_ui": "°C",
          "visible_ui": true
        },
        "V": {
          "valor": 2.0,
          "unidad": "m³",
          "minimo": 0.5,
          "maximo": 50.0,
          "descripcion": "Volumen interno de la cámara piloto (1 m × 1 m × 2 m)",
          "grupo": "fisica",
          "paso": 0.5,
          "escala_ui": 1.0,
          "unidad_ui": "m³",
          "visible_ui": true
        },
        "q": {
          "valor": 0.00019444444444444443,
          "unidad": "kg/s",
          "minimo": 1.388888888888889e-05,
          "maximo": 0.0008333333333333334,
          "descripcion": "Caudal másico de niebla (2 nebulizadores × 350 mL/h = 0,70 kg/h)",
          "grupo": "control",
          "paso": 0.05,
          "escala_ui": 3600.0,
          "unidad_ui": "kg/h",
          "visible_ui": true
        },
        "H_on": {
          "valor": 0.69,
          "unidad": "-",
          "minimo": 0.4,
          "maximo": 0.94,
          "descripcion": "Umbral inferior de encendido del relé",
          "grupo": "control",
          "paso": 0.01,
          "escala_ui": 100.0,
          "unidad_ui": "% HR",
          "visible_ui": true
        },
        "H_off": {
          "valor": 0.73,
          "unidad": "-",
          "minimo": 0.45,
          "maximo": 0.98,
          "descripcion": "Umbral superior de apagado del relé",
          "grupo": "control",
          "paso": 0.01,
          "escala_ui": 100.0,
          "unidad_ui": "% HR",
          "visible_ui": true
        },
        "n": {
          "valor": 0.0006111111111111112,
          "unidad": "s⁻¹",
          "minimo": 5.555555555555556e-05,
          "maximo": 0.002777777777777778,
          "descripcion": "Tasa de intercambio / infiltración de aire",
          "grupo": "fisica",
          "paso": 0.1,
          "escala_ui": 3600.0,
          "unidad_ui": "h⁻¹",
          "visible_ui": true
        },
        "he": {
          "valor": 0.51,
          "unidad": "-",
          "minimo": 0.15,
          "maximo": 0.95,
          "descripcion": "Humedad exterior normalizada respecto a W_s(T)",
          "grupo": "fisica",
          "paso": 0.01,
          "escala_ui": 100.0,
          "unidad_ui": "% HR",
          "visible_ui": true
        },
        "g": {
          "valor": 0.0,
          "unidad": "kg_v/(kg_a·s)",
          "minimo": 0.0,
          "maximo": 0.0001,
          "descripcion": "Transpiración específica del cultivo (nula en incubación)",
          "grupo": "fisica",
          "paso": 0.05,
          "escala_ui": 10000.0,
          "unidad_ui": "10⁻⁴ s⁻¹",
          "visible_ui": true
        },
        "ke": {
          "valor": 0.05,
          "unidad": "s⁻¹",
          "minimo": 0.005,
          "maximo": 0.25,
          "descripcion": "Constante de evaporación de microgotas suspendidas",
          "grupo": "cinetica",
          "paso": 0.005,
          "escala_ui": 1.0,
          "unidad_ui": "s⁻¹",
          "visible_ui": true
        },
        "kd": {
          "valor": 0.035,
          "unidad": "s⁻¹",
          "minimo": 0.001,
          "maximo": 0.15,
          "descripcion": "Tasa de arrastre / depósito de gotas en ductos",
          "grupo": "cinetica",
          "paso": 0.001,
          "escala_ui": 1.0,
          "unidad_ui": "s⁻¹",
          "visible_ui": true
        },
        "kc": {
          "valor": 0.01,
          "unidad": "s⁻¹",
          "minimo": 0.0,
          "maximo": 0.1,
          "descripcion": "Tasa de condensación superficial sobre saturación",
          "grupo": "cinetica",
          "paso": 0.002,
          "escala_ui": 1.0,
          "unidad_ui": "s⁻¹",
          "visible_ui": true
        },
        "s": {
          "valor": 0,
          "unidad": "-",
          "minimo": 0,
          "maximo": 1,
          "descripcion": "Modo discreto del relé (0 = apagado, 1 = encendido)",
          "grupo": "discreto",
          "paso": 1,
          "escala_ui": 1.0,
          "unidad_ui": "-",
          "visible_ui": false
        },
        "T_e": {
          "valor": 34.0,
          "unidad": "°C",
          "minimo": 18.0,
          "maximo": 42.0,
          "descripcion": "Temperatura del aire exterior / envolvente de referencia",
          "grupo": "termica",
          "paso": 0.5,
          "escala_ui": 1.0,
          "unidad_ui": "°C",
          "visible_ui": true
        },
        "UA": {
          "valor": 4.0,
          "unidad": "W/K",
          "minimo": 0.2,
          "maximo": 40.0,
          "descripcion": "Conductancia térmica global de paredes de la cámara (estimación nominal)",
          "grupo": "termica",
          "paso": 0.2,
          "escala_ui": 1.0,
          "unidad_ui": "W/K",
          "visible_ui": true
        },
        "cp_a": {
          "valor": 1006.0,
          "unidad": "J/(kg·K)",
          "minimo": 990.0,
          "maximo": 1030.0,
          "descripcion": "Calor específico a presión constante del aire seco",
          "grupo": "termica",
          "paso": 1.0,
          "escala_ui": 1.0,
          "unidad_ui": "J/(kg·K)",
          "visible_ui": false
        },
        "h_fg": {
          "valor": 2420000.0,
          "unidad": "J/kg",
          "minimo": 2250000.0,
          "maximo": 2500000.0,
          "descripcion": "Entalpía específica de vaporización del agua (~34 °C)",
          "grupo": "termica",
          "paso": 10000.0,
          "escala_ui": 1.0,
          "unidad_ui": "J/kg",
          "visible_ui": false
        }
      },
      "ecuaciones_latex": {
        "vapor": "dW/dt = E + n(W_e(T_e) - W) + g - C",
        "liquido": "dL/dt = s·q̃(T) - E - (n + k_d)·L",
        "energia": "dT/dt = [n + UA/(m_a(T)·c_p)]·(T_e - T) - (h_fg/c_p)·(E - C)",
        "no_suavidades": "E = k_e·L·max(0, 1 - W/W_s(T))  ;  C = k_c·max(0, W - W_s(T))",
        "guardas": "G_{0→1}: H(W,T) ≤ H_on ⇒ s←1  ;  G_{1→0}: H(W,T) ≥ H_off ⇒ s←0",
        "curva_g1": "Π_{q,c}(T) varía dinámicamente al caer W_s(T) (sin curva cerrada 2D)"
      },
      "supuestos": [
        "Balance de energía sensible de mezcla perfecta en cámara de 2,0 m³ (prototipo).",
        "Se omite la inercia térmica de las paredes/sustrato (solo masa de aire seco m_a).",
        "UA = 4,0 W/K y h_fg = 2,42 MJ/kg son valores nominales [PENDIENTE: calibración experimental].",
        "Mantiene vapor W, gotas L, arrastre k_d e histéresis de relé idénticos a v0."
      ],
      "cambios": [
        "Agregado estado dinámico T(t) con enfriamiento evaporativo latente -(h_fg/c_p)·(E - C).",
        "Cambiado W_s y rho_a de constantes a funciones vivas W_s(T), rho_a(T) en cada paso RK4.",
        "Agregados parámetros térmicos T_e, UA, cp_a y h_fg (sin modificar parámetros heredados de v0).",
        "Efecto dinámico observado: T cae ~3 °C por niebla, elevando frecuencia de ~167 a ~290 ciclos/día."
      ],
      "fuente": "Extensión interna Roadmap v2.0.0 sobre v0 (sin calibración en cámara todavía)."
    },
    {
      "id": "lit_unifasico_ref",
      "semver": "0.1.0-lit",
      "nombre": "Lit · Unifásico sin histéresis (contraste tipo Fitz-Rodríguez, 2010)",
      "descripcion": "Referencia conceptual unifásica (sin L, sin k_d, sin histéresis) para ablación en M5.",
      "familia": "literatura",
      "ejecutable": true,
      "solver_kernel": "lit_unifasico_1d",
      "nota_no_ejecutable": "",
      "estados": [
        "W"
      ],
      "unidades_estados": [
        "kg/kg"
      ],
      "parametros": {
        "T": {
          "valor": 34.0,
          "unidad": "°C",
          "minimo": 18.0,
          "maximo": 42.0,
          "descripcion": "Temperatura interior nominal (constante en v0; rango real 29–34 °C)",
          "grupo": "fisica",
          "paso": 0.5,
          "escala_ui": 1.0,
          "unidad_ui": "°C",
          "visible_ui": true
        },
        "V": {
          "valor": 2.0,
          "unidad": "m³",
          "minimo": 0.5,
          "maximo": 50.0,
          "descripcion": "Volumen interno de la cámara piloto (1 m × 1 m × 2 m)",
          "grupo": "fisica",
          "paso": 0.5,
          "escala_ui": 1.0,
          "unidad_ui": "m³",
          "visible_ui": true
        },
        "q": {
          "valor": 0.00019444444444444443,
          "unidad": "kg/s",
          "minimo": 1.388888888888889e-05,
          "maximo": 0.0008333333333333334,
          "descripcion": "Caudal másico de niebla (2 nebulizadores × 350 mL/h = 0,70 kg/h)",
          "grupo": "control",
          "paso": 0.05,
          "escala_ui": 3600.0,
          "unidad_ui": "kg/h",
          "visible_ui": true
        },
        "H_on": {
          "valor": 0.69,
          "unidad": "-",
          "minimo": 0.4,
          "maximo": 0.94,
          "descripcion": "Umbral inferior de encendido del relé",
          "grupo": "control",
          "paso": 0.01,
          "escala_ui": 100.0,
          "unidad_ui": "% HR",
          "visible_ui": true
        },
        "H_off": {
          "valor": 0.73,
          "unidad": "-",
          "minimo": 0.45,
          "maximo": 0.98,
          "descripcion": "Umbral superior de apagado del relé",
          "grupo": "control",
          "paso": 0.01,
          "escala_ui": 100.0,
          "unidad_ui": "% HR",
          "visible_ui": true
        },
        "n": {
          "valor": 0.0006111111111111112,
          "unidad": "s⁻¹",
          "minimo": 5.555555555555556e-05,
          "maximo": 0.002777777777777778,
          "descripcion": "Tasa de intercambio / infiltración de aire",
          "grupo": "fisica",
          "paso": 0.1,
          "escala_ui": 3600.0,
          "unidad_ui": "h⁻¹",
          "visible_ui": true
        },
        "he": {
          "valor": 0.51,
          "unidad": "-",
          "minimo": 0.15,
          "maximo": 0.95,
          "descripcion": "Humedad exterior normalizada respecto a W_s(T)",
          "grupo": "fisica",
          "paso": 0.01,
          "escala_ui": 100.0,
          "unidad_ui": "% HR",
          "visible_ui": true
        },
        "g": {
          "valor": 0.0,
          "unidad": "kg_v/(kg_a·s)",
          "minimo": 0.0,
          "maximo": 0.0001,
          "descripcion": "Transpiración específica del cultivo (nula en incubación)",
          "grupo": "fisica",
          "paso": 0.05,
          "escala_ui": 10000.0,
          "unidad_ui": "10⁻⁴ s⁻¹",
          "visible_ui": true
        },
        "kc": {
          "valor": 0.01,
          "unidad": "s⁻¹",
          "minimo": 0.0,
          "maximo": 0.1,
          "descripcion": "Tasa de condensación superficial sobre saturación",
          "grupo": "cinetica",
          "paso": 0.002,
          "escala_ui": 1.0,
          "unidad_ui": "s⁻¹",
          "visible_ui": true
        },
        "banda_p": {
          "valor": 0.005,
          "unidad": "-",
          "minimo": 0.001,
          "maximo": 0.05,
          "descripcion": "Banda proporcional equivalente (sin histéresis; solo referencia de ablación)",
          "grupo": "control",
          "paso": 0.001,
          "escala_ui": 1.0,
          "unidad_ui": "-",
          "visible_ui": false
        }
      },
      "ecuaciones_latex": {
        "vapor": "dW/dt = u(H)·q̃ + n(W_e - W) + g - C   (evaporación instantánea)",
        "liquido": "L(t) ≡ 0  (sin fase de microgotas suspendidas ni k_d)",
        "energia": "T(t) = T_nom  (isotérmico)",
        "no_suavidades": "u(H) = clip((H_sp - H)/Δ_p, 0, 1)  ;  C = k_c·max(0, W - W_s)",
        "guardas": "Sin histéresis ni conmutación discreta s",
        "curva_g1": "No aplica (sin ciclo límite de relajación por relé)"
      },
      "supuestos": [
        "Ablación estructural unifásica: 100 % de q se evapora al instante (k_d = 0, sin retardo L).",
        "Control continuo proporcional centrado en H_sp = (H_on + H_off)/2 sin histéresis.",
        "[PENDIENTE] Verificar ecuación literal de humidificación en Fitz-Rodríguez et al. (2010)."
      ],
      "cambios": [
        "Versión de referencia externa (ablación): elimina estado L, pérdida k_d y guarda de histéresis.",
        "Demuestra por contraste que sin L ni relé desaparecen tanto el sobreimpulso como los ciclos/día."
      ],
      "fuente": "Contraste estructural tipo Fitz-Rodríguez et al. (2010) [ecuación literal PENDIENTE]"
    },
    {
      "id": "lit_kong_2025",
      "semver": "0.0.0-lit",
      "nombre": "Lit · Kong et al. (2025) [solo térmico — no ejecutable]",
      "descripcion": "Referencia catalogada sin balance explícito de humedad W(t) ni fase de niebla L(t).",
      "familia": "literatura",
      "ejecutable": false,
      "solver_kernel": "",
      "nota_no_ejecutable": "No puede superponerse sobre H(t)/W(t) porque carece de balance explícito de humedad y parámetros reproducibles en el registro. Se mantiene visible en M5 como evidencia de contraste bibliográfico.",
      "estados": [
        "T"
      ],
      "unidades_estados": [
        "°C"
      ],
      "parametros": {
        "T": {
          "valor": 34.0,
          "unidad": "°C",
          "minimo": 18.0,
          "maximo": 42.0,
          "descripcion": "Temperatura de referencia (no calibrada)",
          "grupo": "fisica",
          "paso": 0.5,
          "escala_ui": 1.0,
          "unidad_ui": "°C",
          "visible_ui": true
        }
      },
      "ecuaciones_latex": {
        "vapor": "No declarado en la fuente (sin balance explícito de W)",
        "liquido": "No declarado en la fuente (sin fase de gotas L)",
        "energia": "[PENDIENTE: extraer ecuación literal del artículo Kong et al., 2025]",
        "no_suavidades": "No reportadas",
        "guardas": "No reportadas",
        "curva_g1": "No aplica"
      },
      "supuestos": [
        "Registro bibliográfico de trazabilidad; excluido de simulación superpuesta por falta de balance de humedad reproducible."
      ],
      "cambios": [
        "Catalogado en el registro M5 para documentar la brecha de modelado frente a BRUMA v0/v1."
      ],
      "fuente": "Kong et al. (2025) — citado en revisión interna [PDF/ecuaciones literales PENDIENTE]"
    },
    {
      "id": "lit-FitzRodriguez-2010",
      "semver": "1.0.0-lit",
      "nombre": "lit-FitzRodriguez-2010 (Balance vapor unifásico)",
      "descripcion": "Referencia externa de literatura basada en balance de vapor tipo tanque agitado (Fitz-Rodríguez et al., 2010). Sin fase líquida L ni arrastre k_d.",
      "familia": "literatura",
      "ejecutable": true,
      "solver_kernel": "lit_unifasico_1d",
      "nota_no_ejecutable": "",
      "estados": [
        "W"
      ],
      "unidades_estados": [
        "kg/kg"
      ],
      "parametros": {
        "T": {
          "valor": 34.0,
          "unidad": "°C",
          "minimo": 18.0,
          "maximo": 42.0,
          "descripcion": "Temperatura interior nominal (constante en v0; rango real 29–34 °C)",
          "grupo": "fisica",
          "paso": 0.5,
          "escala_ui": 1.0,
          "unidad_ui": "°C",
          "visible_ui": true
        },
        "V": {
          "valor": 2.0,
          "unidad": "m³",
          "minimo": 0.5,
          "maximo": 50.0,
          "descripcion": "Volumen interno de la cámara piloto (1 m × 1 m × 2 m)",
          "grupo": "fisica",
          "paso": 0.5,
          "escala_ui": 1.0,
          "unidad_ui": "m³",
          "visible_ui": true
        },
        "q": {
          "valor": 0.00019444444444444443,
          "unidad": "kg/s",
          "minimo": 1.388888888888889e-05,
          "maximo": 0.0008333333333333334,
          "descripcion": "Caudal másico de niebla (2 nebulizadores × 350 mL/h = 0,70 kg/h)",
          "grupo": "control",
          "paso": 0.05,
          "escala_ui": 3600.0,
          "unidad_ui": "kg/h",
          "visible_ui": true
        },
        "H_on": {
          "valor": 0.69,
          "unidad": "-",
          "minimo": 0.4,
          "maximo": 0.94,
          "descripcion": "Umbral inferior de encendido del relé",
          "grupo": "control",
          "paso": 0.01,
          "escala_ui": 100.0,
          "unidad_ui": "% HR",
          "visible_ui": true
        },
        "H_off": {
          "valor": 0.73,
          "unidad": "-",
          "minimo": 0.45,
          "maximo": 0.98,
          "descripcion": "Umbral superior de apagado del relé",
          "grupo": "control",
          "paso": 0.01,
          "escala_ui": 100.0,
          "unidad_ui": "% HR",
          "visible_ui": true
        },
        "n": {
          "valor": 0.0006111111111111112,
          "unidad": "s⁻¹",
          "minimo": 5.555555555555556e-05,
          "maximo": 0.002777777777777778,
          "descripcion": "Tasa de intercambio / infiltración de aire",
          "grupo": "fisica",
          "paso": 0.1,
          "escala_ui": 3600.0,
          "unidad_ui": "h⁻¹",
          "visible_ui": true
        },
        "he": {
          "valor": 0.51,
          "unidad": "-",
          "minimo": 0.15,
          "maximo": 0.95,
          "descripcion": "Humedad exterior normalizada respecto a W_s(T)",
          "grupo": "fisica",
          "paso": 0.01,
          "escala_ui": 100.0,
          "unidad_ui": "% HR",
          "visible_ui": true
        },
        "g": {
          "valor": 0.0,
          "unidad": "kg_v/(kg_a·s)",
          "minimo": 0.0,
          "maximo": 0.0001,
          "descripcion": "Transpiración específica del cultivo (nula en incubación)",
          "grupo": "fisica",
          "paso": 0.05,
          "escala_ui": 10000.0,
          "unidad_ui": "10⁻⁴ s⁻¹",
          "visible_ui": true
        },
        "kc": {
          "valor": 0.01,
          "unidad": "s⁻¹",
          "minimo": 0.0,
          "maximo": 0.1,
          "descripcion": "Tasa de condensación superficial sobre saturación",
          "grupo": "cinetica",
          "paso": 0.002,
          "escala_ui": 1.0,
          "unidad_ui": "s⁻¹",
          "visible_ui": true
        },
        "banda_p": {
          "valor": 0.005,
          "unidad": "-",
          "minimo": 0.001,
          "maximo": 0.05,
          "descripcion": "Banda proporcional equivalente (sin retardo de fase líquida L)",
          "grupo": "control",
          "paso": 0.001,
          "escala_ui": 1.0,
          "unidad_ui": "-",
          "visible_ui": false
        }
      },
      "ecuaciones_latex": {
        "vapor": "dW/dt = u(H)·q̃ + n(W_e - W) + g - C   (balance unifásico tanque agitado)",
        "liquido": "L(t) ≡ 0  (sin fase de microgotas suspendidas ni arrastre k_d)",
        "energia": "T(t) = T_nom  (isotérmico en este contraste)",
        "no_suavidades": "u(H) = clip((H_sp - H)/Δ_p, 0, 1)  ;  C = k_c·max(0, W - W_s)",
        "guardas": "Referencia sin histéresis discreta s(t) ni sobreimpulso de niebla L",
        "curva_g1": "No aplica (sin bifurcación G1 de colisión equilibrio-borde)"
      },
      "supuestos": [
        "Cita completa: Fitz-Rodríguez et al. (2010), Computers and Electronics in Agriculture, 70(1), 105–116 (DOI: 10.1016/j.compag.2009.09.010).",
        "Balance de masa de vapor tipo tanque agitado (0-D) con mezcla perfecta.",
        "Evaporación instantánea: 100 % de q pasa directamente a vapor W (sin L ni k_d).",
        "No captura el sobreimpulso post-corte (+0,62 pp) ni la bifurcación BEB G1 (Πq,c = 0,8003)."
      ],
      "cambios": [
        "Registrado como versión externa lit-FitzRodriguez-2010 para contraste en M7 y Shark Capital."
      ],
      "fuente": "Fitz-Rodríguez et al. (2010), Comp. Electron. Agric. 70(1):105-116 (DOI: 10.1016/j.compag.2009.09.010)"
    }
  ],
  "sha256_contenido": "8ce6c74a8ca00023"
};
