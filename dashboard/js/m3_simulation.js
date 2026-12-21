/* M3 — Simulación temporal y Plano de fase / Mapa de retorno de Poincaré */
(function (global) {
  "use strict";
  global.BRUMA = global.BRUMA || {};

  function drawAxes(ctx, pad, W, H, xMin, xMax, yMin, yMax, xLabel, yLabel) {
    const css = global.BRUMA.Solver.cssVar;
    const gridCol = css("--grid-plot") || "rgba(0,0,0,0.1)";
    const textCol = css("--texto-secundario") || "#444";
    const borderCol = css("--borde-fuerte") || "#999";

    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;

    ctx.strokeStyle = gridCol;
    ctx.lineWidth = 1;
    ctx.font = "11px JetBrains Mono, Consolas, monospace";
    ctx.fillStyle = textCol;

    const nx = 5;
    const ny = 5;
    for (let i = 0; i <= nx; i++) {
      const f = i / nx;
      const x = pad.l + f * pw;
      const v = xMin + f * (xMax - xMin);
      ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, pad.t + ph); ctx.stroke();
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(Math.abs(v) >= 10 ? v.toFixed(0) : v.toFixed(2), x, pad.t + ph + 4);
    }
    for (let j = 0; j <= ny; j++) {
      const f = j / ny;
      const y = pad.t + ph - f * ph;
      const v = yMin + f * (yMax - yMin);
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + pw, y); ctx.stroke();
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(Math.abs(v) >= 10 ? v.toFixed(1) : v.toFixed(3), pad.l - 6, y);
    }

    ctx.strokeStyle = borderCol;
    ctx.strokeRect(pad.l, pad.t, pw, ph);

    ctx.fillStyle = textCol;
    ctx.font = "11.5px Inter, Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(xLabel, pad.l + pw / 2, H - 2);

    ctx.save();
    ctx.translate(12, pad.t + ph / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(yLabel, 0, 0);
    ctx.restore();

    return {
      px: (vx) => pad.l + ((vx - xMin) / Math.max(1e-12, xMax - xMin)) * pw,
      py: (vy) => pad.t + ph - ((vy - yMin) / Math.max(1e-12, yMax - yMin)) * ph,
      pw,
      ph,
    };
  }

  function renderTimeSeries(canvas, sim, params) {
    const cssW = Math.max(320, Math.floor(canvas.parentElement.clientWidth - 18));
    const cssH = 290;
    const ctx = global.BRUMA.Solver.setupHiDpiCanvas(canvas, cssW, cssH);
    const css = global.BRUMA.Solver.cssVar;
    ctx.clearRect(0, 0, cssW, cssH);

    const hasT = sim.kernel === "v1_termico_3d";
    const cEst = css("--atlas-estable");
    const cInest = css("--atlas-inestable");
    const cBif = css("--atlas-bifurcacion");
    const cAlerta = css("--atlas-alerta");
    const cSec = css("--marca-secundario");
    const cPri = css("--marca-primario");

    const tMin = sim.t.map((v) => v / 60);
    const Hpct = sim.H.map((v) => v * 100);
    const tMax = sim.tf / 60;
    const yMin = Math.max(0, Math.min(...Hpct, params.H_on * 100) - 3);
    const yMax = Math.min(105, Math.max(...Hpct, params.H_off * 100) + 4);

    // Panel superior: H(t)
    const pad1 = { l: 50, r: 44, t: 12, b: 28 };
    const topH = 185;
    const map1 = drawAxes(ctx, pad1, cssW, topH, 0, tMax, yMin, yMax, "Tiempo [min]", "H [% HR]");

    // Bandas H_on / H_off
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = cSec;
    ctx.beginPath(); ctx.moveTo(pad1.l, map1.py(params.H_on * 100)); ctx.lineTo(cssW - pad1.r, map1.py(params.H_on * 100)); ctx.stroke();
    ctx.strokeStyle = cAlerta;
    ctx.beginPath(); ctx.moveTo(pad1.l, map1.py(params.H_off * 100)); ctx.lineTo(cssW - pad1.r, map1.py(params.H_off * 100)); ctx.stroke();
    ctx.restore();

    // Curva H(t)
    ctx.strokeStyle = cEst;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    for (let i = 0; i < tMin.length; i++) {
      const px = map1.px(tMin[i]);
      const py = map1.py(Hpct[i]);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Eje derecho para T(t) si es v1
    if (hasT) {
      const tLo = Math.floor(Math.min(...sim.T) - 0.5);
      const tHi = Math.ceil(Math.max(...sim.T) + 0.5);
      ctx.strokeStyle = cBif;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 3, 1.5, 3]);
      ctx.beginPath();
      for (let i = 0; i < tMin.length; i++) {
        const px = map1.px(tMin[i]);
        const py = pad1.t + map1.ph - ((sim.T[i] - tLo) / Math.max(1e-6, tHi - tLo)) * map1.ph;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = cBif;
      ctx.font = "10.5px JetBrains Mono, monospace";
      ctx.textAlign = "left";
      ctx.fillText(`${tHi}°C`, cssW - pad1.r + 4, pad1.t + 6);
      ctx.fillText(`${tLo}°C`, cssW - pad1.r + 4, pad1.t + map1.ph - 2);
    }

    // Panel inferior: L(t) y relé s(t)
    const pad2 = { l: 50, r: 44, t: topH + 10, b: 30 };
    const L1e4 = sim.L.map((v) => v * 1e4);
    const lMax = Math.max(2, Math.max(...L1e4) * 1.15);
    const map2 = drawAxes(ctx, pad2, cssW, cssH, 0, tMax, 0, lMax, "Tiempo [min]", "L [10⁻⁴ kg/kg]");

    // Relé como sombreado en fondo
    ctx.fillStyle = "rgba(113, 185, 68, 0.14)";
    for (let i = 1; i < tMin.length; i++) {
      if (sim.s[i] === 1) {
        const x0 = map2.px(tMin[i - 1]);
        const x1 = map2.px(tMin[i]);
        ctx.fillRect(x0, pad2.t, Math.max(1, x1 - x0), map2.ph);
      }
    }

    ctx.strokeStyle = cPri;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    for (let i = 0; i < tMin.length; i++) {
      const px = map2.px(tMin[i]);
      const py = map2.py(L1e4[i]);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Mini etiqueta modo relé
    ctx.fillStyle = cInest;
    ctx.font = "10.5px JetBrains Mono, monospace";
    ctx.textAlign = "left";
    ctx.fillText("s=1", cssW - pad2.r + 4, pad2.t + 12);
    ctx.fillStyle = css("--texto-secundario");
    ctx.fillText("ON", cssW - pad2.r + 4, pad2.t + 26);
  }

  function renderSecondary(canvas, sim, mode) {
    const cssW = Math.max(260, Math.floor(canvas.parentElement.clientWidth - 18));
    const cssH = 290;
    const ctx = global.BRUMA.Solver.setupHiDpiCanvas(canvas, cssW, cssH);
    const css = global.BRUMA.Solver.cssVar;
    ctx.clearRect(0, 0, cssW, cssH);

    const pad = { l: 54, r: 16, t: 18, b: 36 };
    const cEst = css("--atlas-estable");
    const cBif = css("--atlas-bifurcacion");
    const cAlerta = css("--atlas-alerta");

    if (mode === "poincare") {
      const lp = sim.LPoincare.map((v) => v * 1e4);
      if (lp.length < 2) {
        ctx.fillStyle = css("--texto-secundario");
        ctx.font = "12.5px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Se requieren ≥ 2 encendidos para trazar L_{k+1} = F(L_k).", cssW / 2, cssH / 2);
        return;
      }
      const mMax = Math.max(0.05, Math.max(...lp) * 1.25);
      const map = drawAxes(ctx, pad, cssW, cssH, 0, mMax, 0, mMax, "L_k [10⁻⁴ kg/kg]", "L_{k+1} [10⁻⁴ kg/kg]");
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = css("--texto-secundario");
      ctx.beginPath(); ctx.moveTo(map.px(0), map.py(0)); ctx.lineTo(map.px(mMax), map.py(mMax)); ctx.stroke();
      ctx.restore();

      for (let i = 0; i < lp.length - 1; i++) {
        ctx.strokeStyle = cBif;
        ctx.fillStyle = cEst;
        ctx.beginPath();
        ctx.arc(map.px(lp[i]), map.py(lp[i + 1]), 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      return;
    }

    // Plano de fase (H, L)
    const Hpct = sim.H.map((v) => v * 100);
    const L1e4 = sim.L.map((v) => v * 1e4);
    const hLo = Math.min(...Hpct) - 1;
    const hHi = Math.max(...Hpct) + 1;
    const lHi = Math.max(1, Math.max(...L1e4) * 1.15);
    const map = drawAxes(ctx, pad, cssW, cssH, hLo, hHi, 0, lHi, "H [% HR]", "L [10⁻⁴ kg/kg]");

    ctx.strokeStyle = cEst;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    for (let i = 0; i < Hpct.length; i++) {
      const px = map.px(Hpct[i]);
      const py = map.py(L1e4[i]);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Punto inicial (cuadrado) y final (círculo)
    ctx.fillStyle = cAlerta;
    ctx.fillRect(map.px(Hpct[0]) - 4, map.py(L1e4[0]) - 4, 8, 8);
    ctx.fillStyle = cBif;
    ctx.beginPath();
    ctx.arc(map.px(Hpct[Hpct.length - 1]), map.py(L1e4[L1e4.length - 1]), 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function render(container, state, callbacks) {
    const model = global.BRUMA.Registry.getModel(state.activeModelId);
    const sim = state.lastSim;
    const m = sim && sim.ok ? sim.metrics : null;
    const secondaryMode = state.m3Mode || "phase";

    container.innerHTML = `
      <section class="card" id="module-m3">
        <div class="card-title-row">
          <h2 class="card-title"><span class="module-tag">M3</span> Simulación dinámica · ${model.id}</h2>
          <span class="muted mono">${model.estados.join(", ")} (${model.unidades_estados.join(", ")})</span>
        </div>

        <div class="solver-bar">
          <span><strong>Método:</strong> <span class="mono">RK4 híbrido + secante/bisección</span></span>
          <label>Paso dt [s]: <input type="number" id="m3-dt" min="0.05" max="1.0" step="0.05" value="${state.simOpts.dt}" /></label>
          <label>Tol. evento: <input type="number" id="m3-tol" min="1e-9" max="1e-4" step="1e-7" value="${state.simOpts.tolEv}" /></label>
          <label>Horizonte [min]: <input type="number" id="m3-tf" min="10" max="180" step="10" value="${Math.round(state.simOpts.tf / 60)}" /></label>
          <button type="button" class="btn btn-primary btn-sm" id="m3-run-btn">Aplicar</button>
        </div>

        ${
          !sim || !sim.ok
            ? `<div class="warning-banner">${sim ? sim.reason : "Sin datos de simulación."}</div>`
            : `
          <div class="kpi-grid">
            <div class="kpi-card">
              <div class="kpi-label">Ciclos / día</div>
              <div class="kpi-value">${m.cyclesPerDay > 0 ? m.cyclesPerDay.toFixed(1) : "0"}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">T_on / T_off</div>
              <div class="kpi-value" style="font-size:14px;">${Number.isFinite(m.TonS) ? m.TonS.toFixed(1) + " s" : "—"} / ${Number.isFinite(m.ToffMin) ? m.ToffMin.toFixed(2) + " m" : "—"}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">H_max (overshoot)</div>
              <div class="kpi-value">${(m.hMax * 100).toFixed(2)}<span class="kpi-unit">% (${m.overshootPct >= 0 ? "+" : ""}${m.overshootPct.toFixed(2)})</span></div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">L_max</div>
              <div class="kpi-value">${m.lMax1e4.toFixed(2)}<span class="kpi-unit">10⁻⁴</span></div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Margen Πq / Πq,c</div>
              <div class="kpi-value">${sim.adim ? (sim.adim.Pq / Math.max(1e-6, sim.adim.Pqc)).toFixed(2) + "×" : "N/A"}</div>
            </div>
            ${
              sim.kernel === "v1_termico_3d"
                ? `<div class="kpi-card">
                     <div class="kpi-label">Rango T(t)</div>
                     <div class="kpi-value" style="font-size:14px;">${m.tMin.toFixed(1)}–${m.tMax.toFixed(1)}<span class="kpi-unit">°C</span></div>
                   </div>`
                : `<div class="kpi-card">
                     <div class="kpi-label">Duty cycle</div>
                     <div class="kpi-value">${Number.isFinite(m.dutyPct) ? m.dutyPct.toFixed(1) + "%" : "—"}</div>
                   </div>`
            }
          </div>

          <div class="plots-2col">
            <div class="plot-wrap">
              <div class="plot-header">
                <span>Serie temporal híbrida</span>
                <span class="muted mono">${m.nOn} encendidos en ${Math.round(sim.tf / 60)} min</span>
              </div>
              <canvas id="m3-ts-canvas" class="plot-canvas"></canvas>
              <div class="legend-row">
                <span class="legend-item" style="color:var(--atlas-estable);"><span class="legend-swatch"></span> H(t)</span>
                <span class="legend-item" style="color:var(--marca-secundario);"><span class="legend-swatch" style="border-top-style:dashed;"></span> H_on</span>
                <span class="legend-item" style="color:var(--atlas-alerta);"><span class="legend-swatch" style="border-top-style:dashed;"></span> H_off</span>
                <span class="legend-item" style="color:var(--marca-primario);"><span class="legend-swatch"></span> L(t)</span>
                ${sim.kernel === "v1_termico_3d" ? `<span class="legend-item" style="color:var(--atlas-bifurcacion);"><span class="legend-swatch" style="border-top-style:dotted;"></span> T(t)</span>` : ""}
                <span class="legend-item" style="color:var(--marca-acento-texto);">■ Banda s=1</span>
              </div>
            </div>
            <div class="plot-wrap">
              <div class="plot-header">
                <span>Espacio de estados</span>
                <select id="m3-mode-sel">
                  <option value="phase" ${secondaryMode === "phase" ? "selected" : ""}>Plano de fase (H, L)</option>
                  <option value="poincare" ${secondaryMode === "poincare" ? "selected" : ""}>Mapa de retorno L_{k+1}</option>
                </select>
              </div>
              <canvas id="m3-sec-canvas" class="plot-canvas"></canvas>
              <div class="legend-row">
                <span class="legend-item" style="color:var(--atlas-alerta);">■ inicio</span>
                <span class="legend-item" style="color:var(--atlas-bifurcacion);">● estado final / retorno</span>
              </div>
            </div>
          </div>
        `
        }
      </section>
    `;

    container.querySelector("#m3-run-btn").addEventListener("click", () => {
      const dt = Math.max(0.05, Math.min(1.0, Number(container.querySelector("#m3-dt").value) || 0.2));
      const tolEv = Math.max(1e-9, Math.min(1e-4, Number(container.querySelector("#m3-tol").value) || 1e-7));
      const tf = Math.max(10, Math.min(180, Number(container.querySelector("#m3-tf").value) || 60)) * 60;
      callbacks.onSimOptsChange({ dt, tolEv, tf });
    });

    const modeSel = container.querySelector("#m3-mode-sel");
    if (modeSel) {
      modeSel.addEventListener("change", () => callbacks.onM3ModeChange(modeSel.value));
    }

    if (sim && sim.ok) {
      renderTimeSeries(container.querySelector("#m3-ts-canvas"), sim, state.params);
      renderSecondary(container.querySelector("#m3-sec-canvas"), sim, secondaryMode);
    }
  }

  global.BRUMA.M3 = { render };
})(window);
