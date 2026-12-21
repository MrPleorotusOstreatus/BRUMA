/* Orquestador de BRUMA Monitor — coordina estado compartido entre M1–M5 y modo aislado ?modulo=Mx */
(function (global) {
  "use strict";

  const Reg = global.BRUMA.Registry;
  const Solver = global.BRUMA.Solver;
  const urlParams = new URLSearchParams(window.location.search);
  const isolatedMod = (urlParams.get("modulo") || "").toUpperCase();
  const validViews = new Set(["ALL", "M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9"]);

  const initialModel = Reg.getModel("v0");
  const state = {
    theme: "light",
    view: validViews.has(isolatedMod) ? isolatedMod : "ALL",
    activeModelId: initialModel.id,
    activeScenarioId: "piloto_nominal",
    params: Reg.getDefaultParams(initialModel),
    simOpts: { dt: 0.2, tolEv: 1e-7, tf: 3600 },
    m3Mode: "phase",
    selectedLaminaId: null,
    compareA: "v0",
    compareB: "v1",
    verification: null,
    lastSim: null,
  };

  function recomputeSim() {
    const model = Reg.getModel(state.activeModelId);
    state.lastSim = Solver.simulateHybrid(model, state.params, state.simOpts);
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
  }

  function updateVisibility() {
    const show = (id) => state.view === "ALL" || state.view === id;
    document.getElementById("slot-m1").classList.toggle("hidden", !show("M1") && state.view !== "ALL");
    // En modo aislado estricto ?modulo=Mx se oculta el resto; en tabs se conserva M1 como cabecera excepto si URL lo pide
    if (isolatedMod && validViews.has(isolatedMod) && isolatedMod !== "M1") {
      document.getElementById("slot-m1").classList.add("hidden");
    }
    const ws = document.getElementById("workspace-m2-m3");
    const showM2 = show("M2");
    const showM3 = show("M3");
    document.getElementById("slot-m2").classList.toggle("hidden", !showM2);
    document.getElementById("slot-m3").classList.toggle("hidden", !showM3);
    ws.classList.toggle("hidden", !showM2 && !showM3);
    ws.style.gridTemplateColumns = showM2 && showM3 ? "" : "1fr";

    document.getElementById("slot-m4").classList.toggle("hidden", !show("M4"));
    document.getElementById("slot-m5").classList.toggle("hidden", !show("M5"));
    document.getElementById("slot-m6").classList.toggle("hidden", !show("M6"));
    document.getElementById("slot-m7").classList.toggle("hidden", !show("M7"));
    document.getElementById("slot-m8").classList.toggle("hidden", !show("M8"));
    document.getElementById("slot-m9").classList.toggle("hidden", !show("M9"));
  }

  const callbacks = {
    onToggleTheme() {
      state.theme = state.theme === "light" ? "dark" : "light";
      applyTheme();
      renderAll();
    },
    onChangeView(view) {
      state.view = view;
      renderAll();
    },
    onLoadVerification(obj) {
      state.verification = obj;
      global.BRUMA.M1.render(document.getElementById("slot-m1"), state, callbacks);
    },
    onSelectScenario(scId) {
      const sc = Reg.getScenarios().find((s) => s.id === scId);
      if (!sc) return;
      const model = Reg.getModel(state.activeModelId);
      state.params = Object.assign(Reg.getDefaultParams(model), sc.overrides || {});
      state.activeScenarioId = scId;
      recomputeSim();
      renderAll();
    },
    onResetParams() {
      const model = Reg.getModel(state.activeModelId);
      state.params = Reg.getDefaultParams(model);
      state.activeScenarioId = "piloto_nominal";
      recomputeSim();
      renderAll();
    },
    onParamChange(key, value) {
      state.params[key] = value;
      state.activeScenarioId = null;
      recomputeSim();
      // Actualiza dinámicamente M3, M4 y M5 sin recrear el slider activo (mantiene foco de teclado/ratón)
      global.BRUMA.M3.render(document.getElementById("slot-m3"), state, callbacks);
      global.BRUMA.M4.render(document.getElementById("slot-m4"), state, callbacks);
      global.BRUMA.M5.render(document.getElementById("slot-m5"), state, callbacks);
    if (global.BRUMA.M6) global.BRUMA.M6.render(document.getElementById("slot-m6"), state, callbacks);
    if (global.BRUMA.M7) global.BRUMA.M7.render(document.getElementById("slot-m7"), state, callbacks);
    if (global.BRUMA.M8) global.BRUMA.M8.render(document.getElementById("slot-m8"), state, callbacks);
    if (global.BRUMA.M9) global.BRUMA.M9.render(document.getElementById("slot-m9"), state, callbacks);
      const box = document.querySelector("#module-m2 .dimless-box");
      if (box) {
        const adim = Solver.dimensionless(Object.assign({}, global.BRUMA.Registry.getDefaultParams(global.BRUMA.Registry.getModel('v0')), state.params));
        box.innerHTML = `
          <div>Πq = <strong>${adim.Pq.toFixed(3)}</strong></div>
          <div>Πq,c = <strong>${adim.Pqc.toFixed(4)}</strong></div>
          <div>κ = <strong>${adim.kap.toFixed(3)}</strong></div>
          <div>h₀ = <strong>${adim.h0.toFixed(3)}</strong></div>
          <div>ε = <strong>${adim.eps.toFixed(1)}</strong></div>
          <div>γ = <strong>${adim.gam.toFixed(2)}</strong></div>
        `;
      }
    },
    onSimOptsChange(opts) {
      state.simOpts = opts;
      recomputeSim();
      global.BRUMA.M3.render(document.getElementById("slot-m3"), state, callbacks);
      global.BRUMA.M5.render(document.getElementById("slot-m5"), state, callbacks);
    if (global.BRUMA.M6) global.BRUMA.M6.render(document.getElementById("slot-m6"), state, callbacks);
    if (global.BRUMA.M7) global.BRUMA.M7.render(document.getElementById("slot-m7"), state, callbacks);
    if (global.BRUMA.M8) global.BRUMA.M8.render(document.getElementById("slot-m8"), state, callbacks);
    if (global.BRUMA.M9) global.BRUMA.M9.render(document.getElementById("slot-m9"), state, callbacks);
    },
    onM3ModeChange(mode) {
      state.m3Mode = mode;
      global.BRUMA.M3.render(document.getElementById("slot-m3"), state, callbacks);
    },
    onSelectLamina(lamId) {
      state.selectedLaminaId = lamId;
      global.BRUMA.M4.render(document.getElementById("slot-m4"), state, callbacks);
    },
    onCompareChange(a, b) {
      state.compareA = a;
      state.compareB = b;
      global.BRUMA.M5.render(document.getElementById("slot-m5"), state, callbacks);
    if (global.BRUMA.M6) global.BRUMA.M6.render(document.getElementById("slot-m6"), state, callbacks);
    if (global.BRUMA.M7) global.BRUMA.M7.render(document.getElementById("slot-m7"), state, callbacks);
    if (global.BRUMA.M8) global.BRUMA.M8.render(document.getElementById("slot-m8"), state, callbacks);
    if (global.BRUMA.M9) global.BRUMA.M9.render(document.getElementById("slot-m9"), state, callbacks);
    },
  };

  function renderAll() {
    updateVisibility();
    global.BRUMA.M1.render(document.getElementById("slot-m1"), state, callbacks);
    global.BRUMA.M2.render(document.getElementById("slot-m2"), state, callbacks);
    global.BRUMA.M3.render(document.getElementById("slot-m3"), state, callbacks);
    global.BRUMA.M4.render(document.getElementById("slot-m4"), state, callbacks);
    global.BRUMA.M5.render(document.getElementById("slot-m5"), state, callbacks);
    if (global.BRUMA.M6) global.BRUMA.M6.render(document.getElementById("slot-m6"), state, callbacks);
    if (global.BRUMA.M7) global.BRUMA.M7.render(document.getElementById("slot-m7"), state, callbacks);
    if (global.BRUMA.M8) global.BRUMA.M8.render(document.getElementById("slot-m8"), state, callbacks);
    if (global.BRUMA.M9) global.BRUMA.M9.render(document.getElementById("slot-m9"), state, callbacks);
  }

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (state.view === "ALL" || state.view === "M3") {
        global.BRUMA.M3.render(document.getElementById("slot-m3"), state, callbacks);
      }
      if (state.view === "ALL" || state.view === "M4") {
        global.BRUMA.M4.render(document.getElementById("slot-m4"), state, callbacks);
      }
      if (state.view === "ALL" || state.view === "M5") {
        global.BRUMA.M5.render(document.getElementById("slot-m5"), state, callbacks);
    if (global.BRUMA.M6) global.BRUMA.M6.render(document.getElementById("slot-m6"), state, callbacks);
    if (global.BRUMA.M7) global.BRUMA.M7.render(document.getElementById("slot-m7"), state, callbacks);
    if (global.BRUMA.M8) global.BRUMA.M8.render(document.getElementById("slot-m8"), state, callbacks);
    if (global.BRUMA.M9) global.BRUMA.M9.render(document.getElementById("slot-m9"), state, callbacks);
      }
    }, 150);
  });

  document.addEventListener("DOMContentLoaded", async () => {
    applyTheme();
    recomputeSim();
    renderAll();

    // Si se sirve por HTTP y existe ../resultados/verificacion_x2_status.json, se carga automático
    const autoVer = await Reg.tryFetchVerificationStatus();
    if (autoVer) {
      state.verification = global.BRUMA.M1.normalizeVerification(autoVer);
      global.BRUMA.M1.render(document.getElementById("slot-m1"), state, callbacks);
    }

    const foot = document.getElementById("bruma-footer");
    if (foot) {
      const bundle = Reg.getBundle();
      foot.textContent = `${Reg.getIdentity().atribucion} · ${Reg.getIdentity().licencia} · registro sha256:${bundle.sha256_contenido}`;
    }
  });
})(window);
