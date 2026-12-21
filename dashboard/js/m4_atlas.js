/* M4 — Atlas embebido: diagramas Codim-1 / Codim-2 con punto de operación vivo + enlaces por ID */
(function (global) {
  "use strict";
  global.BRUMA = global.BRUMA || {};

  // Ruta base donde están las imágenes (cambia a "resultados/" si tu index.html está al lado de la carpeta resultados)
  const RESULTADOS_DIR = "resultados/";

  // Imágenes confirmadas en la carpeta resultados
  const IMAGENES_RESULTADOS = [
    {
      id: "IMG-01",
      codim: "Semilla",
      titulo: "Atlas Semilla (ppro5)",
      descripcion: "Curva base del atlas de parámetros semilla.",
      archivo: "altlas_semilla_ppro5.png"
    },
    {
      id: "IMG-02",
      codim: "Codim 1",
      titulo: "Atlas Codim 1 (preset 1)",
      descripcion: "Diagrama de bifurcación de codimensión 1.",
      archivo: "MS26_E01_Atlas_codim1_preset1.png"
    },
    {
      id: "IMG-03",
      codim: "Codim 2",
      titulo: "Atlas Codim 2 (plano 1)",
      descripcion: "Plano de regímenes y fronteras de codimensión 2.",
      archivo: "MS26_E01_Atlas_codim2_plano1.png"
    },
    {
      id: "IMG-04",
      codim: "MS26_E15",
      titulo: "Atlas No Suave Cámara Piloto (2 m³)",
      descripcion: "Atlas no suave para la cámara piloto de 2 m³.",
      archivo: "MS26_E15 - Atlas No Suave Camara Piloto (2 m^3).png"
    },
    {
      id: "IMG-05",
      codim: "Simulación",
      titulo: "Simulación Híbrida Cámara Piloto (2 m³)",
      descripcion: "Respuesta temporal de la simulación híbrida.",
      archivo: "Simulación Híbrida - Cámara Piloto (2 m^3).png"
    }
  ];

  function buildImgUrl(archivo) {
    return `${RESULTADOS_DIR}${encodeURIComponent(archivo)}`;
  }

  function drawCodim1(canvas, params) {
    const cssW = Math.max(300, Math.floor(canvas.parentElement.clientWidth - 18));
    const cssH = 260;
    const ctx = global.BRUMA.Solver.setupHiDpiCanvas(canvas, cssW, cssH);
    const css = global.BRUMA.Solver.cssVar;
    ctx.clearRect(0, 0, cssW, cssH);

    const safeP = Object.assign({}, global.BRUMA.Registry.getDefaultParams(global.BRUMA.Registry.getModel("v0")), params);
    const adimNow = global.BRUMA.Solver.dimensionless(safeP);
    const pqMin = 0.2;
    const pqMax = Math.max(5.0, Math.ceil(adimNow.Pq * 1.35));
    const { pts, adim } = global.BRUMA.Solver.sweepCodim1(safeP, pqMin, pqMax, 42);

    const pad = { l: 50, r: 16, t: 18, b: 36 };
    const pw = cssW - pad.l - pad.r;
    const ph = cssH - pad.t - pad.b;
    const yMin = Math.min(adim.h0, params.H_on, ...pts.map((p) => p.hPeak)) - 0.03;
    const yMax = Math.max(params.H_off + 0.03, ...pts.map((p) => p.hPeak)) + 0.02;

    const px = (v) => pad.l + ((v - pqMin) / (pqMax - pqMin)) * pw;
    const py = (v) => pad.t + ph - ((v - yMin) / (yMax - yMin)) * ph;

    // Grid
    ctx.strokeStyle = css("--grid-plot");
    ctx.lineWidth = 1;
    ctx.font = "11px JetBrains Mono, monospace";
    ctx.fillStyle = css("--texto-secundario");
    for (let i = 0; i <= 5; i++) {
      const f = i / 5;
      const gx = pad.l + f * pw;
      const gy = pad.t + ph - f * ph;
      ctx.beginPath(); ctx.moveTo(gx, pad.t); ctx.lineTo(gx, pad.t + ph); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad.l, gy); ctx.lineTo(pad.l + pw, gy); ctx.stroke();
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText((pqMin + f * (pqMax - pqMin)).toFixed(2), gx, pad.t + ph + 4);
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      ctx.fillText((yMin + f * (yMax - yMin)).toFixed(2), pad.l - 6, gy);
    }
    ctx.strokeStyle = css("--borde-fuerte");
    ctx.strokeRect(pad.l, pad.t, pw, ph);

    // Frontera BEB analítica G1 (punto-raya Ciruela Umbral)
    if (adim.Pqc >= pqMin && adim.Pqc <= pqMax) {
      ctx.save();
      ctx.strokeStyle = css("--atlas-bifurcacion");
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 3, 2, 3]);
      ctx.beginPath();
      ctx.moveTo(px(adim.Pqc), pad.t);
      ctx.lineTo(px(adim.Pqc), pad.t + ph);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = css("--atlas-bifurcacion");
      ctx.textAlign = "left";
      ctx.fillText(`Πq,c=${adim.Pqc.toFixed(3)}`, px(adim.Pqc) + 4, pad.t + 10);
    }

    // Referencia H_off
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = css("--atlas-alerta");
    ctx.beginPath(); ctx.moveTo(pad.l, py(params.H_off)); ctx.lineTo(pad.l + pw, py(params.H_off)); ctx.stroke();
    ctx.restore();

    // Puntos de la rama
    pts.forEach((pt) => {
      ctx.fillStyle = pt.regime === "cycle" ? css("--atlas-estable") : css("--atlas-inestable");
      ctx.beginPath();
      if (pt.regime === "cycle") {
        ctx.arc(px(pt.pq), py(pt.hPeak), 3.3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const cx = px(pt.pq), cy = py(pt.hPeak);
        ctx.moveTo(cx, cy - 4); ctx.lineTo(cx - 3.6, cy + 3); ctx.lineTo(cx + 3.6, cy + 3); ctx.closePath();
        ctx.fill();
      }
    });

    // Punto de operación actual (diamante verde acento)
    const curPt = pts.reduce((a, b) => (Math.abs(b.pq - adim.Pq) < Math.abs(a.pq - adim.Pq) ? b : a), pts[0]);
    const ox = px(adim.Pq);
    const oy = py(curPt.hPeak);
    ctx.fillStyle = css("--marca-acento");
    ctx.strokeStyle = css("--texto-principal");
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ox, oy - 7); ctx.lineTo(ox + 7, oy); ctx.lineTo(ox, oy + 7); ctx.lineTo(ox - 7, oy); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Ejes
    ctx.fillStyle = css("--texto-secundario");
    ctx.font = "11.5px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("p₁ = Πq (capacidad niebla / secado)", pad.l + pw / 2, cssH - 6);
    ctx.save();
    ctx.translate(12, pad.t + ph / 2); ctx.rotate(-Math.PI / 2);
    ctx.fillText("H_max [-]", 0, 0);
    ctx.restore();
  }

  function drawCodim2(canvas, params) {
    const cssW = Math.max(300, Math.floor(canvas.parentElement.clientWidth - 18));
    const cssH = 260;
    const ctx = global.BRUMA.Solver.setupHiDpiCanvas(canvas, cssW, cssH);
    const css = global.BRUMA.Solver.cssVar;
    ctx.clearRect(0, 0, cssW, cssH);

    const safeP = Object.assign({}, global.BRUMA.Registry.getDefaultParams(global.BRUMA.Registry.getModel("v0")), params);
    const adim = global.BRUMA.Solver.dimensionless(safeP);

    const pad = { l: 52, r: 16, t: 18, b: 36 };
    const pw = cssW - pad.l - pad.r;
    const ph = cssH - pad.t - pad.b;

    const kMin = Math.log10(0.6);
    const kMax = Math.log10(25.0);
    const pqMin = 0.05;
    const pqMax = Math.max(6.0, Math.ceil(adim.Pq * 1.35));

    const px = (k) => pad.l + ((Math.log10(k) - kMin) / (kMax - kMin)) * pw;
    const py = (pq) => pad.t + ph - ((pq - pqMin) / (pqMax - pqMin)) * ph;

    // Fondo de regiones (arriba = ciclo, abajo = stuck ON)
    ctx.fillStyle = "rgba(0, 130, 180, 0.12)";
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t);
    ctx.lineTo(pad.l + pw, pad.t);
    for (let i = 100; i >= 0; i--) {
      const k = Math.pow(10, kMin + (kMax - kMin) * (i / 100));
      const pqc = Math.max(pqMin, Math.min(pqMax, global.BRUMA.Solver.fronteraG1(k, adim.h0, params.H_off)));
      ctx.lineTo(px(k), py(pqc));
    }
    ctx.closePath();
    ctx.fill();

    // Grid
    ctx.strokeStyle = css("--grid-plot");
    ctx.lineWidth = 1;
    ctx.font = "11px JetBrains Mono, monospace";
    ctx.fillStyle = css("--texto-secundario");
    [1, 2, 5, 10, 20].forEach((kv) => {
      const gx = px(kv);
      ctx.beginPath(); ctx.moveTo(gx, pad.t); ctx.lineTo(gx, pad.t + ph); ctx.stroke();
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText(String(kv), gx, pad.t + ph + 4);
    });
    for (let j = 0; j <= 5; j++) {
      const f = j / 5;
      const pv = pqMin + f * (pqMax - pqMin);
      const gy = py(pv);
      ctx.beginPath(); ctx.moveTo(pad.l, gy); ctx.lineTo(pad.l + pw, gy); ctx.stroke();
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      ctx.fillText(pv.toFixed(1), pad.l - 6, gy);
    }
    ctx.strokeStyle = css("--borde-fuerte");
    ctx.strokeRect(pad.l, pad.t, pw, ph);

    // Curva G1 analítica
    ctx.save();
    ctx.strokeStyle = css("--atlas-bifurcacion");
    ctx.lineWidth = 2.2;
    ctx.setLineDash([7, 3, 2, 3]);
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const k = Math.pow(10, kMin + (kMax - kMin) * (i / 120));
      const pqc = global.BRUMA.Solver.fronteraG1(k, adim.h0, params.H_off);
      const cx = px(k);
      const cy = Math.max(pad.t, Math.min(pad.t + ph, py(pqc)));
      if (i === 0) ctx.moveTo(cx, cy); else ctx.lineTo(cx, cy);
    }
    ctx.stroke();
    ctx.restore();

    // Etiquetas de zonas
    ctx.fillStyle = css("--atlas-estable");
    ctx.font = "11px Inter, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("P=1 · Ciclo de relajación", pad.l + 10, pad.t + 16);
    ctx.fillStyle = css("--atlas-inestable");
    ctx.fillText("P=0 · Encendido permanente (s=1)", pad.l + 10, pad.t + ph - 10);

    // Punto de operación actual
    const okK = Math.max(Math.pow(10, kMin), Math.min(Math.pow(10, kMax), adim.kap));
    const okPq = Math.max(pqMin, Math.min(pqMax, adim.Pq));
    const ox = px(okK), oy = py(okPq);
    ctx.fillStyle = css("--marca-acento");
    ctx.strokeStyle = css("--texto-principal");
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ox, oy - 7); ctx.lineTo(ox + 7, oy); ctx.lineTo(ox, oy + 7); ctx.lineTo(ox - 7, oy); ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = css("--texto-secundario");
    ctx.font = "11.5px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("p₂ = κ = k_e / (n + k_d) [escala log]", pad.l + pw / 2, cssH - 6);
    ctx.save();
    ctx.translate(12, pad.t + ph / 2); ctx.rotate(-Math.PI / 2);
    ctx.fillText("p₁ = Πq", 0, 0);
    ctx.restore();
  }

  function render(container, state, callbacks) {
    // Usa las láminas del registro si existen, o las 5 imágenes de resultados
    const registryLaminas =
      global.BRUMA.Registry && typeof global.BRUMA.Registry.getLaminas === "function"
        ? global.BRUMA.Registry.getLaminas()
        : [];
    const laminas = IMAGENES_RESULTADOS.concat(
      registryLaminas.filter((r) => !IMAGENES_RESULTADOS.some((i) => i.archivo === r.archivo))
    );

    const safeP = Object.assign({}, global.BRUMA.Registry.getDefaultParams(global.BRUMA.Registry.getModel("v0")), state.params);
    const adim = global.BRUMA.Solver.dimensionless(safeP);
    const enCiclo = adim.Pq > adim.Pqc;
    const selectedId = state.selectedLaminaId || null;
    const selected = laminas.find((l) => l.id === selectedId);

    container.innerHTML = `
      <section class="card" id="module-m4">
        <div class="card-title-row">
          <h2 class="card-title"><span class="module-tag">M4</span> Atlas embebido · punto de operación en vivo</h2>
          <span class="badge ${enCiclo ? "badge-verified" : "badge-pending"}">
            ${enCiclo ? "Régimen P=1 (Ciclo)" : "Régimen P=0 (ON permanente)"} · Πq=${adim.Pq.toFixed(2)}, κ=${adim.kap.toFixed(2)}
          </span>
        </div>

        <div class="plots-even">
          <div class="plot-wrap">
            <div class="plot-header">
              <span>Codim 1 · Bifurcación BEB (Πq vs H_max)</span>
              <span class="muted mono">h₀=${adim.h0.toFixed(2)}</span>
            </div>
            <canvas id="m4-codim1-canvas" class="plot-canvas"></canvas>
            <div class="legend-row">
              <span class="legend-item" style="color:var(--atlas-estable);">● ciclo (P=1)</span>
              <span class="legend-item" style="color:var(--atlas-inestable);">▲ equilibrio E₁</span>
              <span class="legend-item" style="color:var(--atlas-bifurcacion);">—·— frontera G1</span>
              <span class="legend-item" style="color:var(--marca-acento-texto);">◆ operación actual</span>
            </div>
          </div>
          <div class="plot-wrap">
            <div class="plot-header">
              <span>Codim 2 · Frontera analítica G1 (κ, Πq)</span>
              <span class="muted mono">Πq,c=${adim.Pqc.toFixed(3)}</span>
            </div>
            <canvas id="m4-codim2-canvas" class="plot-canvas"></canvas>
            <div class="legend-row">
              <span class="legend-item" style="color:var(--atlas-bifurcacion);">—·— G1: Πq,c(κ)</span>
              <span class="legend-item" style="color:var(--marca-acento-texto);">◆ operación actual</span>
            </div>
          </div>
        </div>

        <h3 class="param-group-title" style="margin-top:14px;">Láminas del Atlas por ID (carpeta resultados)</h3>
        <div class="laminas-grid">
          ${laminas
            .map(
              (lam) => `
              <div class="lamina-card" id="lamina-${lam.id}">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span class="module-tag">${lam.id}</span>
                  <span class="muted mono">${lam.codim}</span>
                </div>
                <a href="#lamina-${lam.id}" data-lam-id="${lam.id}" style="display:block;margin:6px 0;">
                  <img
                    src="${buildImgUrl(lam.archivo)}"
                    alt="${lam.titulo}"
                    loading="lazy"
                    style="width:100%;height:140px;object-fit:contain;background:#fff;border:1px solid var(--borde-fuerte, #ddd);border-radius:6px;"
                  />
                </a>
                <a href="#lamina-${lam.id}" data-lam-id="${lam.id}">${lam.titulo}</a>
                <span class="muted">${lam.descripcion}</span>
                <span class="muted mono" style="font-size:10.5px;">resultados/${lam.archivo}</span>
              </div>`
            )
            .join("")}
        </div>

        ${
          selected
            ? `
          <div class="lamina-preview" style="margin-top:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong>Detalle ${selected.id}: ${selected.titulo}</strong>
              <a href="${buildImgUrl(selected.archivo)}" target="_blank" rel="noopener">Abrir PNG en pestaña nueva</a>
            </div>
            <div style="margin:8px 0;">
              <img
                src="${buildImgUrl(selected.archivo)}"
                alt="${selected.titulo}"
                style="width:100%;max-height:520px;object-fit:contain;background:#fff;border:1px solid var(--borde-fuerte, #ddd);border-radius:8px;"
              />
            </div>
            <p class="muted" style="margin:4px 0 0;">
              ${selected.descripcion} — archivo: <span class="mono">resultados/${selected.archivo}</span>
            </p>
          </div>`
            : ""
        }
      </section>
    `;

    container.querySelectorAll("a[data-lam-id]").forEach((a) => {
      a.addEventListener("click", (ev) => {
        ev.preventDefault();
        if (callbacks && typeof callbacks.onSelectLamina === "function") {
          callbacks.onSelectLamina(a.dataset.lamId);
        }
      });
    });

    drawCodim1(container.querySelector("#m4-codim1-canvas"), state.params);
    drawCodim2(container.querySelector("#m4-codim2-canvas"), state.params);
  }

  global.BRUMA.M4 = { render };
})(window);