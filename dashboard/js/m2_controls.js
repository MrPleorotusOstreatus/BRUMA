/* M2 — Panel de Control (100% dinámico desde model.parametros en el registro) */
(function (global) {
  "use strict";
  global.BRUMA = global.BRUMA || {};

  const GROUP_LABELS = {
    control: "Control e histéresis",
    fisica: "Geometría y entorno",
    cinetica: "Cinética de niebla",
    termica: "Balance térmico (v1)",
  };

  function formatDisplay(val, scale) {
    const d = val * scale;
    if (Math.abs(d) >= 100) return d.toFixed(0);
    if (Math.abs(d) >= 10) return d.toFixed(2);
    if (Math.abs(d) >= 1) return d.toFixed(3).replace(/0$/, "");
    return d.toFixed(4).replace(/0+$/, "").replace(/\.$/, "");
  }

  function render(container, state, callbacks) {
    const model = global.BRUMA.Registry.getModel(state.activeModelId);
    const scenarios = global.BRUMA.Registry.getScenarios();
    const params = state.params;

    const grouped = {};
    for (const [key, spec] of Object.entries(model.parametros)) {
      if (spec.visible_ui === false) continue;
      const grp = spec.grupo || "fisica";
      grouped[grp] = grouped[grp] || [];
      grouped[grp].push([key, spec]);
    }

    const adim =
      model.solver_kernel !== "lit_unifasico_1d" && model.ejecutable
        ? global.BRUMA.Solver.dimensionless(Object.assign({}, global.BRUMA.Registry.getDefaultParams(global.BRUMA.Registry.getModel('v0')), params))
        : null;

    const bandWarn =
      params.H_on !== undefined && params.H_off !== undefined && params.H_on >= params.H_off - 0.01
        ? `<div class="warning-banner">⚠ Banda inválida: H_on (${(params.H_on * 100).toFixed(0)}%) debe ser menor que H_off (${(params.H_off * 100).toFixed(0)}%).</div>`
        : "";

    container.innerHTML = `
      <aside class="card" id="module-m2">
        <div class="card-title-row">
          <h2 class="card-title"><span class="module-tag">M2</span> Panel de control</h2>
          <button type="button" class="btn btn-sm" id="m2-reset-btn">Restablecer</button>
        </div>

        <p class="muted" style="margin:0 0 8px;">
          Escenarios precargados (leídos de <span class="mono">registry.identidad.escenarios</span>):
        </p>
        <div class="scenario-list">
          ${scenarios
            .map(
              (sc) =>
                `<button type="button" class="scenario-chip ${state.activeScenarioId === sc.id ? "active" : ""}" data-sc="${sc.id}" title="${sc.descripcion}">${sc.nombre}</button>`
            )
            .join("")}
        </div>

        ${bandWarn}

        ${Object.entries(grouped)
          .map(
            ([grp, entries]) => `
            <section class="param-group">
              <h3 class="param-group-title">${GROUP_LABELS[grp] || grp}</h3>
              ${entries
                .map(([key, spec]) => {
                  const scale = spec.escala_ui || 1;
                  const unitUi = spec.unidad_ui || spec.unidad;
                  const minUi = spec.minimo * scale;
                  const maxUi = spec.maximo * scale;
                  const curVal = params[key] !== undefined ? params[key] : spec.valor;
                  const curUi = curVal * scale;
                  return `
                    <div class="slider-row">
                      <div class="slider-header" title="${spec.descripcion}">
                        <span class="slider-name">${key}</span>
                        <span class="slider-val" id="m2-val-${key}">${formatDisplay(curVal, scale)} ${unitUi}</span>
                      </div>
                      <input type="range"
                        data-key="${key}"
                        data-scale="${scale}"
                        data-unit="${unitUi}"
                        min="${minUi}"
                        max="${maxUi}"
                        step="${spec.paso}"
                        value="${curUi}" />
                      <div class="slider-bounds">
                        <span>${formatDisplay(spec.minimo, scale)}</span>
                        <span>nom: ${formatDisplay(spec.valor, scale)}</span>
                        <span>${formatDisplay(spec.maximo, scale)}</span>
                      </div>
                    </div>
                  `;
                })
                .join("")}
            </section>
          `
          )
          .join("")}

        ${
          adim
            ? `
          <div class="dimless-box" title="Grupos adimensionales calculados desde los parámetros activos">
            <div>Πq = <strong>${adim.Pq.toFixed(3)}</strong></div>
            <div>Πq,c = <strong>${adim.Pqc.toFixed(4)}</strong></div>
            <div>κ = <strong>${adim.kap.toFixed(3)}</strong></div>
            <div>h₀ = <strong>${adim.h0.toFixed(3)}</strong></div>
            <div>ε = <strong>${adim.eps.toFixed(1)}</strong></div>
            <div>γ = <strong>${adim.gam.toFixed(2)}</strong></div>
          </div>`
            : ""
        }
      </aside>
    `;

    container.querySelectorAll(".scenario-chip").forEach((btn) => {
      btn.addEventListener("click", () => callbacks.onSelectScenario(btn.dataset.sc));
    });

    container.querySelector("#m2-reset-btn").addEventListener("click", () => {
      callbacks.onResetParams();
    });

    container.querySelectorAll('input[type="range"]').forEach((inp) => {
      inp.addEventListener("input", () => {
        const key = inp.dataset.key;
        const scale = Number(inp.dataset.scale);
        const unit = inp.dataset.unit;
        const raw = Number(inp.value) / scale;
        const lbl = container.querySelector(`#m2-val-${key}`);
        if (lbl) lbl.textContent = `${formatDisplay(raw, scale)} ${unit}`;
        callbacks.onParamChange(key, raw);
      });
    });
  }

  global.BRUMA.M2 = { render };
})(window);
