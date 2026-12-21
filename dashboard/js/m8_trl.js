/* M8 — Línea TRL del curso (1–6) con nivel actual estricto y evidencia enlazada */
(function (global) {
  "use strict";
  global.BRUMA = global.BRUMA || {};

  function render(container) {
    const levels = [
      { n: 1, title: "Principios básicos", status: "done", ev: "Balance bifásico vapor–niebla (W, L), evaporación saturada y arrastre k_d documentados." },
      { n: 2, title: "Concepto y formulación", status: "done", ev: "Modelo Semilla adimensional (Πq, ε, δ, γ, κ) y Pregunta Faro formalizada." },
      { n: 3, title: "Prueba de concepto (Atlas ×2)", status: "done", ev: "Atlas Codim 1 y Codim 2 (MS26_E15 / MS26_E01) + Verificación ×2 RK4 vs. analítica (~10⁻¹³)." },
      { n: 4, title: "Validación laboratorio (literatura + métricas)", status: "active", ev: "M5 y M7 activos con lit-FitzRodriguez-2010 y lit_kong_2025; pendiente contraste con ecuación literal exacta de Fitz-Rodríguez (2010)." },
      { n: 5, title: "Entorno relevante (datos reales)", status: "pending", ev: "M6 listo para conectar a ThingSpeak (Santa Marta, 2,0 m³). Falta consolidar RMSE < 3 % HR en campaña real." },
      { n: 6, title: "Sombra digital", status: "pending", ev: "Pendiente operación continua sincronizada en tiempo real con el cuarto piloto." },
    ];

    container.innerHTML = `
      <section class="card module-card" id="module-m8">
        <div class="module-head">
          <div>
            <h2>M8 · Línea de madurez TRL (escala del curso 1–6)</h2>
            <p class="muted">Evaluación estricta basada en evidencia: <strong>no se sube de nivel por cortesía</strong>.</p>
          </div>
          <span class="badge badge-primary">Nivel actual: TRL 3 (en transición a TRL 4)</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-top:12px;">
          ${levels.map((l) => {
            const bg = l.status === "done" ? "rgba(113,185,68,0.14)" : l.status === "active" ? "rgba(27,77,92,0.14)" : "rgba(120,130,125,0.08)";
            const border = l.status === "done" ? "#3D701D" : l.status === "active" ? "#1B4D5C" : "var(--borde, #cfd6cf)";
            const pill = l.status === "done" ? "Cumplido" : l.status === "active" ? "En curso" : "Pendiente";
            return `
              <div style="border:1.5px solid ${border};background:${bg};border-radius:10px;padding:10px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                  <strong style="font-size:13px;">TRL ${l.n}</strong>
                  <span style="font-size:10px;font-weight:700;padding:2px 6px;border-radius:99px;border:1px solid ${border};">${pill}</span>
                </div>
                <div style="font-size:12px;font-weight:600;margin-bottom:4px;">${l.title}</div>
                <p class="muted" style="font-size:11px;line-height:1.35;margin:0;">${l.ev}</p>
              </div>`;
          }).join("")}
        </div>

        <div style="margin-top:14px;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">
          <div style="border:1px solid var(--borde, #d4dad4);border-radius:8px;padding:10px;">
            <strong style="font-size:12px;">Próximo hito 1 · Cierre TRL 4 (2027-01-31)</strong>
            <p class="muted" style="font-size:11px;margin:4px 0 0;">Entregable: contraste M7 actualizado con las ecuaciones literales de Fitz-Rodríguez et al. (2010) y reporte de 4 métricas reproducibles. <em>Criterio:</em> 100 % de tests en verde y tabla M7 congelada en v1.1.0.</p>
          </div>
          <div style="border:1px solid var(--borde, #d4dad4);border-radius:8px;padding:10px;">
            <strong style="font-size:12px;">Próximo hito 2 · Cierre TRL 5 (2027-02-28)</strong>
            <p class="muted" style="font-size:11px;margin:4px 0 0;">Entregable: campaña real ThingSpeak (mín. 48 h continuas en cámara 2,0 m³, Santa Marta) comparada en M6. <em>Criterio:</em> <strong>RMSE &lt; 3,0 % HR</strong> en ventana validada.</p>
          </div>
        </div>
      </section>
    `;
  }

  global.BRUMA.M8 = { render };
})(window);
