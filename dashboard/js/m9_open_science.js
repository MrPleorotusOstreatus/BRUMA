/* M9 — Ciencia abierta: cómo citar, licencia libre, repositorio editable, DOI Zenodo editable y declaración de IA */
(function (global) {
  "use strict";
  global.BRUMA = global.BRUMA || {};

  const META_KEY = "bruma_open_science_meta_v1";

  function loadMeta() {
    try {
      const raw = localStorage.getItem(META_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_e) {}
    return {
      repoUrl: "https://github.com/EDITAR-USUARIO/bruma-m1-m9",
      zenodoDoi: "PENDIENTE (plan: vincular GitHub → Zenodo)",
      license: "Código: MIT · Datos y figuras: CC BY 4.0",
    };
  }

  function saveMeta(m) {
    try {
      localStorage.setItem(META_KEY, JSON.stringify(m));
    } catch (_e) {}
  }

  function render(container) {
    const meta = loadMeta();
    const citationText =
      `López Sánchez, S., Taborda Giraldo, J., & Asistente IA (codirección como tutor socrático). (2026). ` +
      `BRUMA: Balance y Regulación de Umbrales, Microclima y Arrastre en cámara piloto de Pleurotus spp. ` +
      `(Versión 1.0.0) [Software]. SmartFungi Farm · Santa Marta, Colombia. ` +
      `Repo: ${meta.repoUrl} · DOI: ${meta.zenodoDoi}`;

    container.innerHTML = `
      <section class="card module-card" id="module-m9">
        <div class="module-head">
          <div>
            <h2>M9 · Ciencia abierta, citación y declaración de IA</h2>
            <p class="muted">Puedes editar el <strong>enlace real del repositorio</strong> y el <strong>DOI de Zenodo</strong> aquí mismo una vez los tengas.</p>
          </div>
          <span class="badge badge-verified">Código abierto · MIT / CC BY 4.0</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin:12px 0;">
          <label class="field-label">Enlace real del repositorio (GitHub)
            <input type="url" id="m9-repo-url" class="input" value="${meta.repoUrl}" placeholder="https://github.com/tu-usuario/bruma" />
          </label>
          <label class="field-label">DOI de Zenodo (editable al publicarlo)
            <input type="text" id="m9-zenodo-doi" class="input" value="${meta.zenodoDoi}" placeholder="10.5281/zenodo.XXXXXXX" />
          </label>
        </div>

        <div style="display:flex;gap:8px;align-items:center;margin-bottom:12px;">
          <button type="button" class="btn btn-primary btn-sm" id="m9-save-btn">Guardar enlaces y actualizar cita</button>
          <button type="button" class="btn btn-sm" id="m9-copy-cite-btn">Copiar cita</button>
          <span class="muted" id="m9-feedback" style="font-size:12px;"></span>
        </div>

        <div style="border:1px solid var(--borde, #d4dad4);border-radius:8px;padding:12px;margin-bottom:10px;">
          <strong style="font-size:12px;">Cómo citar (ver también <code>CITATION.cff</code> en la raíz del paquete)</strong>
          <p id="m9-citation-text" style="font-size:12px;line-height:1.45;margin:6px 0 0;font-family:var(--font-mono, monospace);">${citationText}</p>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">
          <div style="border:1px solid var(--borde, #d4dad4);border-radius:8px;padding:10px;">
            <strong style="font-size:12px;">Licencia y plan para obtener DOI en Zenodo</strong>
            <p class="muted" style="font-size:11px;line-height:1.4;margin:4px 0 0;">
              <strong>Licencia libre:</strong> ${meta.license}.<br/>
              <strong>Plan Zenodo:</strong> (1) Subir el paquete a GitHub, (2) activar el repositorio en <em>zenodo.org → GitHub</em>, (3) crear un Release <code>v1.0.0</code>, (4) pegar el DOI generado en el campo superior y en <code>CITATION.cff</code>.
            </p>
          </div>
          <div style="border:1px solid var(--borde, #d4dad4);border-radius:8px;padding:10px;">
            <strong style="font-size:12px;">Declaración de uso de IA (codirección como tutor socrático)</strong>
            <p class="muted" style="font-size:11px;line-height:1.4;margin:4px 0 0;">
              La inteligencia artificial participó en <strong>codirección como tutor socrático</strong>: formuló preguntas críticas para auditar supuestos, apoyó la estructuración de código, la construcción de los módulos web M1–M9 y la revisión de redacción científica. Las decisiones físicas, el diseño experimental en la cámara piloto de SmartFungi Farm (Santa Marta, Colombia), la interpretación de resultados y la validación final son responsabilidad de <strong>Sebastián López Sánchez</strong> y <strong>John Taborda Giraldo</strong>.
            </p>
          </div>
        </div>
      </section>
    `;

    const saveBtn = container.querySelector("#m9-save-btn");
    const copyBtn = container.querySelector("#m9-copy-cite-btn");
    if (saveBtn) {
      saveBtn.onclick = () => {
        const next = {
          repoUrl: container.querySelector("#m9-repo-url").value.trim() || meta.repoUrl,
          zenodoDoi: container.querySelector("#m9-zenodo-doi").value.trim() || meta.zenodoDoi,
          license: meta.license,
        };
        saveMeta(next);
        render(container);
        const fb = container.querySelector("#m9-feedback");
        if (fb) fb.textContent = "Enlaces guardados en este navegador.";
      };
    }
    if (copyBtn) {
      copyBtn.onclick = async () => {
        const txt = container.querySelector("#m9-citation-text").textContent;
        try {
          await navigator.clipboard.writeText(txt);
          const fb = container.querySelector("#m9-feedback");
          if (fb) fb.textContent = "Cita copiada al portapapeles.";
        } catch (_e) {}
      };
    }
  }

  global.BRUMA.M9 = { render };
})(window);
