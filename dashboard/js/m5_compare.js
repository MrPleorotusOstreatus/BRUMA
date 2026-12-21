/* M5 — Selector y Comparador de Versiones (superposición A vs B + diff de ecuaciones + cambios) */
(function (global) {
  "use strict";
  global.BRUMA = global.BRUMA || {};

  function drawOverlay(canvas, simA, simB, labelA, labelB, params) {
    const cssW = Math.max(320, Math.floor(canvas.parentElement.clientWidth - 18));
    const cssH = 260;
    const ctx = global.BRUMA.Solver.setupHiDpiCanvas(canvas, cssW, cssH);
    const css = global.BRUMA.Solver.cssVar;
    ctx.clearRect(0, 0, cssW, cssH);

    const pad = { l: 50, r: 18, t: 16, b: 34 };
    const pw = cssW - pad.l - pad.r;
    const ph = cssH - pad.t - pad.b;

    const allH = [];
    if (simA && simA.ok) allH.push(...simA.H.map((v) => v * 100));
    if (simB && simB.ok) allH.push(...simB.H.map((v) => v * 100));
    const tfMin = (simA && simA.ok ? simA.tf : simB.tf) / 60;
    const yMin = Math.max(0, Math.min(...allH, params.H_on * 100) - 2);
    const yMax = Math.min(105, Math.max(...allH, params.H_off * 100) + 3);

    const px = (t) => pad.l + (t / tfMin) * pw;
    const py = (h) => pad.t + ph - ((h - yMin) / Math.max(1e-6, yMax - yMin)) * ph;

    // Grid
    ctx.strokeStyle = css("--grid-plot");
    ctx.font = "11px JetBrains Mono, monospace";
    ctx.fillStyle = css("--texto-secundario");
    for (let i = 0; i <= 5; i++) {
      const f = i / 5;
      const gx = pad.l + f * pw;
      const gy = pad.t + ph - f * ph;
      ctx.beginPath(); ctx.moveTo(gx, pad.t); ctx.lineTo(gx, pad.t + ph); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad.l, gy); ctx.lineTo(pad.l + pw, gy); ctx.stroke();
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText((f * tfMin).toFixed(0), gx, pad.t + ph + 4);
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      ctx.fillText((yMin + f * (yMax - yMin)).toFixed(1), pad.l - 6, gy);
    }
    ctx.strokeStyle = css("--borde-fuerte");
    ctx.strokeRect(pad.l, pad.t, pw, ph);

    // H_on / H_off
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = css("--marca-secundario");
    ctx.beginPath(); ctx.moveTo(pad.l, py(params.H_on * 100)); ctx.lineTo(pad.l + pw, py(params.H_on * 100)); ctx.stroke();
    ctx.strokeStyle = css("--atlas-alerta");
    ctx.beginPath(); ctx.moveTo(pad.l, py(params.H_off * 100)); ctx.lineTo(pad.l + pw, py(params.H_off * 100)); ctx.stroke();
    ctx.restore();

    // Trazo A: continua + círculo (#0082B4)
    if (simA && simA.ok) {
      const colA = css("--atlas-estable");
      ctx.strokeStyle = colA;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      simA.t.forEach((tv, i) => {
        const cx = px(tv / 60), cy = py(simA.H[i] * 100);
        if (i === 0) ctx.moveTo(cx, cy); else ctx.lineTo(cx, cy);
      });
      ctx.stroke();
      ctx.fillStyle = colA;
      const step = Math.max(1, Math.floor(simA.t.length / 18));
      for (let i = 0; i < simA.t.length; i += step) {
        ctx.beginPath();
        ctx.arc(px(simA.t[i] / 60), py(simA.H[i] * 100), 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Trazo B: discontinua + triángulo (#5B2168)
    if (simB && simB.ok) {
      const colB = css("--atlas-bifurcacion");
      ctx.save();
      ctx.strokeStyle = colB;
      ctx.lineWidth = 2.0;
      ctx.setLineDash([7, 4]);
      ctx.beginPath();
      simB.t.forEach((tv, i) => {
        const cx = px(tv / 60), cy = py(simB.H[i] * 100);
        if (i === 0) ctx.moveTo(cx, cy); else ctx.lineTo(cx, cy);
      });
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = colB;
      const step = Math.max(1, Math.floor(simB.t.length / 16));
      for (let i = Math.floor(step / 2); i < simB.t.length; i += step) {
        const cx = px(simB.t[i] / 60), cy = py(simB.H[i] * 100);
        ctx.beginPath();
        ctx.moveTo(cx, cy - 3.8); ctx.lineTo(cx - 3.2, cy + 2.8); ctx.lineTo(cx + 3.2, cy + 2.8); ctx.closePath();
        ctx.fill();
      }
    }

    ctx.fillStyle = css("--texto-secundario");
    ctx.font = "11.5px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`Tiempo [min] — superposición ${labelA} vs ${labelB}`, pad.l + pw / 2, cssH - 6);
    ctx.save();
    ctx.translate(12, pad.t + ph / 2); ctx.rotate(-Math.PI / 2);
    ctx.fillText("H [% HR]", 0, 0);
    ctx.restore();
  }

  function buildSharedParams(model, activeParams) {
    // Toma parámetros por defecto de `model` y sobreescribe toda clave común con el estado de M2
    const p = global.BRUMA.Registry.getDefaultParams(model);
    for (const key of Object.keys(p)) {
      if (activeParams[key] !== undefined) p[key] = activeParams[key];
    }
    return p;
  }

  function render(container, state, callbacks) {
    const models = global.BRUMA.Registry.listModels();
    const propios = models.filter((m) => m.familia === "propio");
    const literatura = models.filter((m) => m.familia === "literatura");

    const idA = state.compareA || "v0";
    const idB = state.compareB || "v1";
    const modA = global.BRUMA.Registry.getModel(idA);
    const modB = global.BRUMA.Registry.getModel(idB);

    const pA = buildSharedParams(modA, state.params);
    const pB = buildSharedParams(modB, state.params);
    const baseRef = global.BRUMA.Registry.getDefaultParams(global.BRUMA.Registry.getModel("v0"));
    const sharedIC = {
      H0: 0.5 * ((state.params.H_on ?? baseRef.H_on) + (state.params.H_off ?? baseRef.H_off)),
      L0: 0.0,
      T0: state.params.T ?? baseRef.T,
      s0: 0,
    };
    const simOpts = Object.assign({}, state.simOpts, sharedIC);

    const simA = global.BRUMA.Solver.simulateHybrid(modA, pA, simOpts);
    const simB = global.BRUMA.Solver.simulateHybrid(modB, pB, simOpts);

    // RMSE en H [% HR] cuando ambas son ejecutables
    let rmsePct = NaN;
    if (simA.ok && simB.ok) {
      const bInterp = global.BRUMA.Solver.interpolateAt(simA.t, simB.t, simB.H);
      let s2 = 0;
      for (let i = 0; i < simA.H.length; i++) {
        const d = (simA.H[i] - bInterp[i]) * 100;
        s2 += d * d;
      }
      rmsePct = Math.sqrt(s2 / Math.max(1, simA.H.length));
    }

    const eqKeys = Array.from(
      new Set([...Object.keys(modA.ecuaciones_latex), ...Object.keys(modB.ecuaciones_latex)])
    );

    const renderOptions = (selected) => `
      <optgroup label="Versiones propias (SmartFungi / BRUMA)">
        ${propios
          .map(
            (m) =>
              `<option value="${m.id}" ${m.id === selected ? "selected" : ""}>${m.nombre} · ${m.semver}</option>`
          )
          .join("")}
      </optgroup>
      <optgroup label="Referencias externas de la literatura">
        ${literatura
          .map(
            (m) =>
              `<option value="${m.id}" ${m.id === selected ? "selected" : ""}>${m.nombre} · ${m.semver}</option>`
          )
          .join("")}
      </optgroup>
    `;

    container.innerHTML = `
      <section class="card" id="module-m5">
        <div class="card-title-row">
          <h2 class="card-title"><span class="module-tag">M5</span> Selector y comparador de versiones</h2>
          <span class="muted mono">${models.length} versiones en registro (${propios.length} propias · ${literatura.length} literatura)</span>
        </div>

        <div class="m5-selectors">
          <div class="m5-select-group">
            <label for="m5-sel-a">Versión A (trazo continuo ● azul)</label>
            <select id="m5-sel-a">${renderOptions(idA)}</select>
          </div>
          <div class="m5-select-group">
            <label for="m5-sel-b">Versión B (trazo discontinuo ▲ ciruela)</label>
            <select id="m5-sel-b">${renderOptions(idB)}</select>
          </div>
          <button type="button" class="btn btn-sm" id="m5-swap-btn" style="align-self:flex-end;">⇄ Intercambiar</button>
        </div>

        ${!simA.ok ? `<div class="warning-banner"><strong>${modA.id}:</strong> ${simA.reason}</div>` : ""}
        ${!simB.ok ? `<div class="warning-banner"><strong>${modB.id}:</strong> ${simB.reason}</div>` : ""}

        ${
          simA.ok || simB.ok
            ? `
          <div class="plot-wrap">
            <div class="plot-header">
              <span>Superposición con mismos parámetros y C.I. (H₀=${(sharedIC.H0 * 100).toFixed(1)}%, L₀=0, s₀=0, T₀=${sharedIC.T0.toFixed(1)}°C)</span>
              <span class="mono" style="color:var(--marca-primario);">
                ${Number.isFinite(rmsePct) ? `RMSE = ${rmsePct.toFixed(2)} % HR` : "Comparación parcial (una versión no ejecutable)"}
              </span>
            </div>
            <canvas id="m5-overlay-canvas" class="plot-canvas"></canvas>
            <div class="legend-row">
              <span class="legend-item" style="color:var(--atlas-estable);">● <strong>${modA.id}</strong> (${modA.semver})</span>
              <span class="legend-item" style="color:var(--atlas-bifurcacion);">▲ <strong>${modB.id}</strong> (${modB.semver})</span>
            </div>
          </div>`
            : ""
        }

        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Métrica / atributo</th>
                <th>A · ${modA.id} (${modA.semver})</th>
                <th>B · ${modB.id} (${modB.semver})</th>
                <th>Diferencia (B − A)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Familia / ejecutable</td>
                <td>${modA.familia} · ${modA.ejecutable ? "sí" : "no"}</td>
                <td>${modB.familia} · ${modB.ejecutable ? "sí" : "no"}</td>
                <td>—</td>
              </tr>
              <tr>
                <td>Estados dinámicos</td>
                <td class="mono">${modA.estados.join(", ")}</td>
                <td class="mono">${modB.estados.join(", ")}</td>
                <td class="mono">${modA.estados.length === modB.estados.length ? "igual dim." : `Δdim=${modB.estados.length - modA.estados.length}`}</td>
              </tr>
              <tr>
                <td>Ciclos / día</td>
                <td class="mono">${simA.ok ? simA.metrics.cyclesPerDay.toFixed(1) : "—"}</td>
                <td class="mono">${simB.ok ? simB.metrics.cyclesPerDay.toFixed(1) : "—"}</td>
                <td class="mono">${simA.ok && simB.ok ? (simB.metrics.cyclesPerDay - simA.metrics.cyclesPerDay >= 0 ? "+" : "") + (simB.metrics.cyclesPerDay - simA.metrics.cyclesPerDay).toFixed(1) : "—"}</td>
              </tr>
              <tr>
                <td>H_max [% HR]</td>
                <td class="mono">${simA.ok ? (simA.metrics.hMax * 100).toFixed(2) : "—"}</td>
                <td class="mono">${simB.ok ? (simB.metrics.hMax * 100).toFixed(2) : "—"}</td>
                <td class="mono">${simA.ok && simB.ok ? ((simB.metrics.hMax - simA.metrics.hMax) * 100 >= 0 ? "+" : "") + ((simB.metrics.hMax - simA.metrics.hMax) * 100).toFixed(2) : "—"}</td>
              </tr>
              <tr>
                <td>T_on [s]</td>
                <td class="mono">${simA.ok && Number.isFinite(simA.metrics.TonS) ? simA.metrics.TonS.toFixed(1) : "—"}</td>
                <td class="mono">${simB.ok && Number.isFinite(simB.metrics.TonS) ? simB.metrics.TonS.toFixed(1) : "—"}</td>
                <td class="mono">${simA.ok && simB.ok && Number.isFinite(simA.metrics.TonS) && Number.isFinite(simB.metrics.TonS) ? (simB.metrics.TonS - simA.metrics.TonS >= 0 ? "+" : "") + (simB.metrics.TonS - simA.metrics.TonS).toFixed(1) : "—"}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 class="param-group-title" style="margin-top:14px;">Diferencia de ecuaciones (desde ficha de cada versión)</h3>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th style="width:120px;">Bloque</th>
                <th>Ecuación A (${modA.id})</th>
                <th>Ecuación B (${modB.id})</th>
                <th style="width:92px;">Estado</th>
              </tr>
            </thead>
            <tbody>
              ${eqKeys
                .map((k) => {
                  const ea = modA.ecuaciones_latex[k] || "—";
                  const eb = modB.ecuaciones_latex[k] || "—";
                  const diff = ea !== eb;
                  return `
                    <tr class="${diff ? "diff-row" : ""}">
                      <td class="mono"><strong>${k}</strong></td>
                      <td class="eq-code">${ea}</td>
                      <td class="eq-code">${eb}</td>
                      <td><span class="badge ${diff ? "badge-bif" : ""}" style="font-size:10.5px;">${diff ? "DIFERENTE" : "IGUAL"}</span></td>
                    </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>

        <div class="cambios-grid">
          <div class="cambios-box">
            <h4>Cambios · ${modA.id} (${modA.semver})</h4>
            <ul>${modA.cambios.map((c) => `<li>${c}</li>`).join("")}</ul>
            <p class="muted" style="margin:6px 0 0;"><strong>Fuente:</strong> ${modA.fuente}</p>
          </div>
          <div class="cambios-box">
            <h4>Cambios · ${modB.id} (${modB.semver})</h4>
            <ul>${modB.cambios.map((c) => `<li>${c}</li>`).join("")}</ul>
            <p class="muted" style="margin:6px 0 0;"><strong>Fuente:</strong> ${modB.fuente}</p>
          </div>
        </div>
      </section>
    `;

    container.querySelector("#m5-sel-a").addEventListener("change", (ev) => {
      callbacks.onCompareChange(ev.target.value, idB);
    });
    container.querySelector("#m5-sel-b").addEventListener("change", (ev) => {
      callbacks.onCompareChange(idA, ev.target.value);
    });
    container.querySelector("#m5-swap-btn").addEventListener("click", () => {
      callbacks.onCompareChange(idB, idA);
    });

    const ovCanvas = container.querySelector("#m5-overlay-canvas");
    if (ovCanvas && (simA.ok || simB.ok)) {
      drawOverlay(ovCanvas, simA, simB, modA.id, modB.id, state.params);
    }
  }

  global.BRUMA.M5 = { render };
})(window);
