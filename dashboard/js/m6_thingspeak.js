/* M6 — Espejo en vivo del cuarto (ThingSpeak configurable: Channel ID, Read API Key y rango de fechas) */
(function (global) {
  "use strict";
  global.BRUMA = global.BRUMA || {};

  const STORAGE_KEY = "bruma_thingspeak_cfg_v1";

  function loadCfg() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_e) {}
    return {
      channelId: "EDITAR_CHANNEL_ID",
      readApiKey: "",
      hrField: "2",
      tempField: "1",
      startDate: "2026-12-08T00:00",
      endDate: "2026-12-10T20:40",
      results: "800",
      lastRows: null,
      lastStatus: "Listo para consultar ThingSpeak o usar modo demo.",
    };
  }

  function saveCfg(cfg) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch (_e) {}
  }

  function computeRMSE(realVals, simVals) {
    const n = Math.min(realVals.length, simVals.length);
    if (n === 0) return null;
    let s = 0;
    for (let i = 0; i < n; i++) {
      const d = realVals[i] - simVals[i];
      s += d * d;
    }
    return Math.sqrt(s / n);
  }

  function buildDemoSeries(sim) {
    const pts = (sim && sim.H && sim.t) ? sim.t : [];
    const stride = Math.max(1, Math.floor(pts.length / 80));
    const labels = [];
    const realHR = [];
    const simHR = [];
    for (let i = 0; i < pts.length; i += stride) {
      const hSim = sim.H[i] * 100;
      const noise = Math.sin(i * 0.17) * 1.4 + (i % 7 === 0 ? 1.8 : -0.6);
      // Simular cuantización de 1% típica del DHT11/DHT22 en cámara real
      const hReal = Math.round(Math.min(100, Math.max(40, hSim + noise)));
      labels.push(`${(pts[i] / 60).toFixed(1)} min`);
      simHR.push(Number(hSim.toFixed(2)));
      realHR.push(hReal);
    }
    return { labels, realHR, simHR };
  }

  function renderSvgChart(labels, realHR, simHR) {
    const w = 780, h = 220, pad = { l: 48, r: 18, t: 18, b: 32 };
    const iw = w - pad.l - pad.r;
    const ih = h - pad.t - pad.b;
    const all = realHR.concat(simHR);
    const minY = Math.floor(Math.min(...all, 65) - 2);
    const maxY = Math.ceil(Math.max(...all, 77) + 2);
    const n = Math.max(2, labels.length);
    const xOf = (i) => pad.l + (i / (n - 1)) * iw;
    const yOf = (v) => pad.t + ih - ((v - minY) / Math.max(1, maxY - minY)) * ih;

    const pathOf = (arr) => arr.map((v, i) => `${i === 0 ? "M" : "L"}${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(" ");
    const gridY = [];
    for (let k = 0; k <= 4; k++) {
      const val = minY + (k / 4) * (maxY - minY);
      const y = yOf(val);
      gridY.push(`<line x1="${pad.l}" y1="${y}" x2="${w - pad.r}" y2="${y}" stroke="var(--borde, #d4dad4)" stroke-dasharray="3,3" />
                  <text x="${pad.l - 8}" y="${y + 4}" text-anchor="end" font-size="10" fill="var(--texto-suave, #556)">${val.toFixed(0)}%</text>`);
    }
    return `
      <svg viewBox="0 0 ${w} ${h}" class="bruma-svg" style="width:100%;height:auto;max-height:230px;">
        ${gridY.join("")}
        <path d="${pathOf(simHR)}" fill="none" stroke="#1B4D5C" stroke-width="2.2" />
        <path d="${pathOf(realHR)}" fill="none" stroke="#71B944" stroke-width="2" stroke-dasharray="4,2" />
        <text x="${pad.l + 10}" y="${pad.t + 12}" font-size="11" fill="#1B4D5C" font-weight="600">— Simulado BRUMA v1 (HR%)</text>
        <text x="${pad.l + 210}" y="${pad.t + 12}" font-size="11" fill="#3D701D" font-weight="600">-- Real / ThingSpeak (HR%)</text>
        <text x="${w / 2}" y="${h - 6}" text-anchor="middle" font-size="10" fill="var(--texto-suave, #556)">Muestras en ventana temporal</text>
      </svg>`;
  }

  function render(container, state) {
    const cfg = loadCfg();
    const demo = buildDemoSeries(state.lastSim);
    let activeSeries = demo;
    let modeLabel = "DEMO (sin conexión a ThingSpeak)";
    if (cfg.lastRows && cfg.lastRows.realHR && cfg.lastRows.realHR.length > 1) {
      const realHR = cfg.lastRows.realHR;
      const simBase = state.lastSim && state.lastSim.H ? state.lastSim.H : [];
      const simHR = realHR.map((_, i) => {
        const idx = simBase.length ? Math.floor((i / Math.max(1, realHR.length - 1)) * (simBase.length - 1)) : 0;
        return simBase.length ? Number((simBase[idx] * 100).toFixed(2)) : 71.0;
      });
      activeSeries = { labels: cfg.lastRows.labels, realHR, simHR };
      modeLabel = `LIVE · Canal ${cfg.channelId} (${realHR.length} lecturas)`;
    }

    const rmse = computeRMSE(activeSeries.realHR, activeSeries.simHR);
    let badge = "badge-pending", verdict = "Pendiente";
    if (rmse !== null) {
      if (rmse < 1.5) { badge = "badge-verified"; verdict = "Óptimo (< 1,5 % HR)"; }
      else if (rmse < 3.0) { badge = "badge-verified"; verdict = "Meta cumplida (< 3,0 % HR)"; }
      else { badge = "badge-alert"; verdict = "Descalibrado (> 3,0 % HR)"; }
    }

    container.innerHTML = `
      <section class="card module-card" id="module-m6">
        <div class="module-head">
          <div>
            <h2>M6 · Espejo en vivo del cuarto (ThingSpeak)</h2>
            <p class="muted">Configura tu <strong>Channel ID</strong>, <strong>Read API Key</strong> y <strong>rango de fechas</strong> directamente aquí (se guarda en tu navegador con <code>localStorage</code>).</p>
          </div>
          <span class="badge ${badge}">RMSE: ${rmse !== null ? rmse.toFixed(2) + " % HR" : "—"} · ${verdict}</span>
        </div>

        <div class="grid-2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:12px 0;">
          <label class="field-label">Channel ID (ThingSpeak)
            <input type="text" id="m6-channel-id" class="input" value="${cfg.channelId}" placeholder="Ej: 1234567" />
          </label>
          <label class="field-label">Read API Key (opcional si canal es público)
            <input type="password" id="m6-api-key" class="input" value="${cfg.readApiKey}" placeholder="Tu Read API Key" />
          </label>
          <label class="field-label">Campo HR% (field1..8)
            <input type="number" min="1" max="8" id="m6-hr-field" class="input" value="${cfg.hrField}" />
          </label>
          <label class="field-label">Fecha inicio (America/Bogota)
            <input type="datetime-local" id="m6-start" class="input" value="${cfg.startDate}" />
          </label>
          <label class="field-label">Fecha fin (America/Bogota)
            <input type="datetime-local" id="m6-end" class="input" value="${cfg.endDate}" />
          </label>
          <label class="field-label">Máx. lecturas
            <input type="number" min="10" max="8000" id="m6-results" class="input" value="${cfg.results}" />
          </label>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px;">
          <button type="button" class="btn btn-primary btn-sm" id="m6-fetch-btn">Consultar ThingSpeak</button>
          <button type="button" class="btn btn-sm" id="m6-demo-btn">Usar datos DEMO</button>
          <span class="muted" id="m6-status" style="font-size:12px;">${modeLabel} · ${cfg.lastStatus}</span>
        </div>

        <div class="chart-box">
          ${renderSvgChart(activeSeries.labels, activeSeries.realHR, activeSeries.simHR)}
        </div>
        <p class="muted" style="font-size:11px;margin-top:6px;">
          Dónde editar en código si lo prefieres fijo: <code>dashboard/js/m6_thingspeak.js</code> → objeto por defecto en <code>loadCfg()</code> (<code>channelId</code>, <code>readApiKey</code>, <code>startDate</code>, <code>endDate</code>).
        </p>
      </section>
    `;

    const bind = () => {
      const fetchBtn = container.querySelector("#m6-fetch-btn");
      const demoBtn = container.querySelector("#m6-demo-btn");
      if (demoBtn) {
        demoBtn.onclick = () => {
          const c = loadCfg();
          c.lastRows = null;
          c.lastStatus = "Mostrando serie DEMO sincronizada con el solver actual.";
          saveCfg(c);
          render(container, state);
        };
      }
      if (fetchBtn) {
        fetchBtn.onclick = async () => {
          const c = loadCfg();
          c.channelId = container.querySelector("#m6-channel-id").value.trim();
          c.readApiKey = container.querySelector("#m6-api-key").value.trim();
          c.hrField = container.querySelector("#m6-hr-field").value.trim() || "2";
          c.startDate = container.querySelector("#m6-start").value;
          c.endDate = container.querySelector("#m6-end").value;
          c.results = container.querySelector("#m6-results").value.trim() || "800";
          if (!c.channelId || c.channelId === "EDITAR_CHANNEL_ID") {
            c.lastStatus = "Ingresa un Channel ID numérico válido de ThingSpeak.";
            saveCfg(c);
            render(container, state);
            return;
          }
          const params = new URLSearchParams({ results: c.results });
          if (c.readApiKey) params.set("api_key", c.readApiKey);
          if (c.startDate) params.set("start", c.startDate.replace("T", " ") + ":00");
          if (c.endDate) params.set("end", c.endDate.replace("T", " ") + ":59");
          params.set("timezone", "America/Bogota");
          const url = `https://api.thingspeak.com/channels/${encodeURIComponent(c.channelId)}/fields/${encodeURIComponent(c.hrField)}.json?${params.toString()}`;
          try {
            const resp = await fetch(url);
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            const data = await resp.json();
            const feeds = (data.feeds || []).filter((f) => f[`field${c.hrField}`] !== null && f[`field${c.hrField}`] !== "");
            if (!feeds.length) throw new Error("Sin lecturas en ese rango de fechas.");
            c.lastRows = {
              labels: feeds.map((f) => (f.created_at || "").slice(11, 16)),
              realHR: feeds.map((f) => Number(f[`field${c.hrField}`])).filter((v) => !Number.isNaN(v)),
            };
            c.lastStatus = `Actualizado OK (${c.lastRows.realHR.length} lecturas).`;
          } catch (err) {
            c.lastStatus = `Error al consultar ThingSpeak: ${err.message}`;
          }
          saveCfg(c);
          render(container, state);
        };
      }
    };
    bind();
  }

  global.BRUMA.M6 = { render };
})(window);
