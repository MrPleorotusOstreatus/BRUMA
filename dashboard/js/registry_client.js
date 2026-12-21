/* Cliente único de lectura del registro BRUMA (cero parámetros duplicados). */
(function (global) {
  "use strict";
  global.BRUMA = global.BRUMA || {};

  function getBundle() {
    if (!global.BRUMA_REGISTRY) {
      throw new Error(
        "No se cargó window.BRUMA_REGISTRY. Ejecuta `python export_registry.py` y verifica data/registry_bundle.js."
      );
    }
    return global.BRUMA_REGISTRY;
  }

  function getIdentity() {
    return getBundle().identidad;
  }

  function listModels() {
    return getBundle().modelos.slice();
  }

  function getModel(id) {
    const found = getBundle().modelos.find((m) => m.id === id);
    if (!found) {
      throw new Error(`Modelo '${id}' no encontrado en registry_bundle.`);
    }
    return found;
  }

  function getDefaultParams(model) {
    const out = {};
    for (const [k, spec] of Object.entries(model.parametros)) {
      out[k] = Number(spec.valor);
    }
    return out;
  }

  function getScenarios() {
    return getIdentity().escenarios || [];
  }

  function getLaminas() {
    return getIdentity().laminas_atlas || [];
  }

  async function tryFetchVerificationStatus() {
    try {
      const resp = await fetch("../resultados/verificacion_x2_status.json", { cache: "no-store" });
      if (!resp.ok) return null;
      return await resp.json();
    } catch (_err) {
      // Silencioso en file:// o cuando aún no está servido HTTP
      return null;
    }
  }

  global.BRUMA.Registry = {
    getBundle,
    getIdentity,
    listModels,
    getModel,
    getDefaultParams,
    getScenarios,
    getLaminas,
    tryFetchVerificationStatus,
  };
})(window);
