/* M1 — Cabecera de Identidad y Propósito (BRUMA Monitor) */
(function (global) {
  "use strict";
  global.BRUMA = global.BRUMA || {};

  function render(container, state, callbacks) {
    const ip = global.BRUMA.Registry.getIdentity();
    const model = global.BRUMA.Registry.getModel(state.activeModelId);
    const ver = state.verification;
    const isDark = state.theme === "dark";
    const logoSrc = isDark ? "assets/bruma_negativo.svg" : "assets/bruma_color.svg";

    let verBadgeClass = "badge-pending";
    let verBadgeText = "Verificación: cargar JSON";
    if (ver && typeof ver.passed === "number" && typeof ver.total === "number") {
      if (ver.failed === 0 && ver.incomplete === 0 && ver.passed === ver.total && ver.total > 0) {
        verBadgeClass = "badge-verified";
        verBadgeText = `✓ Verificado ×2 (${ver.passed}/${ver.total})`;
      } else {
        verBadgeClass = "badge-pending";
        verBadgeText = `⚠ ${ver.passed}/${ver.total} tests`;
      }
    } else if (ver && ver.ok === true) {
      verBadgeClass = "badge-verified";
      verBadgeText = `✓ Verificado ×2 (${ver.resumen || "OK"})`;
    }

    const tabs = [
      { id: "ALL", label: "Vista completa (M1–M9)" },
      { id: "M1", label: "M1 · Identidad" },
      { id: "M2", label: "M2 · Control" },
      { id: "M3", label: "M3 · Simulación" },
      { id: "M4", label: "M4 · Atlas" },
      { id: "M5", label: "M5 · Versiones" },
      { id: "M6", label: "M6 · ThingSpeak" },
      { id: "M7", label: "M7 · Benchmark" },
      { id: "M8", label: "M8 · TRL" },
      { id: "M9", label: "M9 · Ciencia abierta" },
    ];

    container.innerHTML = `
      <header class="card m1-header" id="module-m1">
        <div class="m1-top">
          <div class="m1-brand">
            <img class="m1-logo" src="${logoSrc}" alt="Isotipo BRUMA" />
            <div>
              <h1>${ip.dashboard_titulo} <span class="module-tag">${ip.codigo_paquete}</span></h1>
              <p class="m1-subtitle">${ip.nombre_largo} · ${ip.modelo_p1}</p>
              <div class="m1-attribution">${ip.atribucion}</div>
            </div>
          </div>
          <div class="m1-actions">
            <label class="btn btn-sm" title="Carga resultados/verificacion_x2_status.json desde disco">
              Cargar JSON verificación
              <input type="file" accept=".json" id="m1-ver-file" class="hidden" />
            </label>
            <button type="button" class="btn btn-sm" id="m1-theme-btn">
              ${isDark ? "☀ Modo claro" : "◐ Modo oscuro"}
            </button>
          </div>
        </div>

        <div class="m1-badges">
          <span class="badge badge-primary">Modelo activo: ${model.id} (${model.semver})</span>
          <span class="badge badge-secondary" title="${ip.trl.estado}">${ip.trl.nivel}</span>
          <span class="badge ${verBadgeClass}" id="m1-ver-badge">${verBadgeText}</span>
          <span class="badge">Dashboard v${ip.version_dashboard}</span>
        </div>

        <div class="m1-ip-grid">
          <div class="ip-item">
            <strong>Usuario responsable</strong>
            <span>${ip.usuario}</span>
          </div>
          <div class="ip-item">
            <strong>Decisión que soporta</strong>
            <span>${ip.decision}</span>
          </div>
          <div class="ip-item">
            <strong>Próximo hito TRL</strong>
            <span>${ip.trl.proximo_hito}</span>
          </div>
        </div>

        <nav class="nav-tabs" aria-label="Selector de módulos">
          ${tabs
            .map(
              (t) =>
                `<button type="button" class="tab-btn ${state.view === t.id ? "active" : ""}" data-view="${t.id}">${t.label}</button>`
            )
            .join("")}
        </nav>
      </header>
    `;

    container.querySelector("#m1-theme-btn").addEventListener("click", () => {
      callbacks.onToggleTheme();
    });

    container.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => callbacks.onChangeView(btn.dataset.view));
    });

    container.querySelector("#m1-ver-file").addEventListener("change", (ev) => {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result));
          callbacks.onLoadVerification(normalizeVerification(data));
        } catch (err) {
          alert("No se pudo leer el JSON de verificación: " + err.message);
        }
      };
      reader.readAsText(file, "utf-8");
    });
  }

  function normalizeVerification(raw) {
    if (typeof raw.passed === "number" && typeof raw.total === "number") {
      return raw;
    }
    if (typeof raw.n_pasados === "number" && typeof raw.n_total === "number") {
      return {
        passed: raw.n_pasados,
        total: raw.n_total,
        failed: raw.n_fallidos ?? 0,
        incomplete: raw.n_incompletos ?? 0,
      };
    }
    if (Array.isArray(raw.tests)) {
      const total = raw.tests.length;
      const passed = raw.tests.filter((t) => t.status === "PASS" || t.ok === true).length;
      const failed = raw.tests.filter((t) => t.status === "FAIL" || t.ok === false).length;
      return { passed, total, failed, incomplete: total - passed - failed };
    }
    if (raw.estado && /verificado/i.test(String(raw.estado))) {
      return { ok: true, resumen: String(raw.estado) };
    }
    return raw;
  }

  global.BRUMA.M1 = { render, normalizeVerification };
})(window);
