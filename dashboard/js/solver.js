/* Motor numérico híbrido BRUMA (RK4 + secante/Newton en guardas).
 * Lee exclusivamente parámetros y solver_kernel del registro; no contiene constantes duplicadas.
 */
(function (global) {
  "use strict";
  global.BRUMA = global.BRUMA || {};

  function psatKpa(T) {
    return 0.61078 * Math.exp((17.27 * T) / (T + 237.3));
  }

  function psychrometrics(T, V, q, he) {
    const Psat = psatKpa(T);
    const Ws = (0.621945 * Psat) / (101.325 - Psat);
    const rhoa = 101325.0 / (287.058 * (T + 273.15));
    const ma = rhoa * V;
    const qt = q / ma;
    const We = he * Ws;
    return { Psat, Ws, rhoa, ma, qt, We };
  }

  function fronteraG1(kappa, h0, hOff) {
    return (hOff - h0) * (1.0 + 1.0 / (kappa * (1.0 - hOff)));
  }

  function dimensionless(p) {
    const psi = psychrometrics(p.T, p.V, p.q, p.he);
    const n = p.n;
    const Pq = psi.qt / (n * psi.Ws);
    const eps = p.ke / n;
    const kap = p.ke / (n + p.kd);
    const gam = p.kc / n;
    const del = eps / kap - 1.0;
    const Pg = p.g / (n * psi.Ws);
    const h0 = p.he + Pg;
    const Pqc = fronteraG1(kap, h0, p.H_off);
    return { Pq, eps, kap, gam, del, Pg, h0, Pqc, psi };
  }

  function rk4Step(f, x, dt) {
    const n = x.length;
    const k1 = f(x);
    const x2 = new Array(n);
    for (let i = 0; i < n; i++) x2[i] = x[i] + 0.5 * dt * k1[i];
    const k2 = f(x2);
    const x3 = new Array(n);
    for (let i = 0; i < n; i++) x3[i] = x[i] + 0.5 * dt * k2[i];
    const k3 = f(x3);
    const x4 = new Array(n);
    for (let i = 0; i < n; i++) x4[i] = x[i] + dt * k3[i];
    const k4 = f(x4);
    const out = new Array(n);
    for (let i = 0; i < n; i++) {
      out[i] = x[i] + (dt / 6.0) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    }
    return out;
  }

  function simulateHybrid(model, params, opts) {
    const kernel = model.solver_kernel;
    const tf = opts.tf || 3600;
    const dt = opts.dt || 0.2;
    const tolEv = opts.tolEv || 1e-7;
    const sampleEvery = Math.max(1, Math.round((opts.sampleDt || 2.0) / dt));

    if (!model.ejecutable) {
      return { ok: false, reason: model.nota_no_ejecutable || "Versión no ejecutable." };
    }

    const Tnom = params.T;
    const V = params.V;
    const q = params.q;
    const Hon = params.H_on;
    const Hoff = params.H_off;
    const n = params.n;
    const he = params.he;
    const g = params.g;
    const ke = params.ke ?? 0;
    const kd = params.kd ?? 0;
    const kc = params.kc ?? 0;

    const psi0 = psychrometrics(Tnom, V, q, he);
    const H0 = opts.H0 !== undefined ? opts.H0 : 0.5 * (Hon + Hoff);
    let x;
    let s = opts.s0 !== undefined ? opts.s0 : 0;
    if (H0 <= Hon) s = 1;
    if (H0 >= Hoff) s = 0;

    if (kernel === "v0_hibrido_2d") {
      x = [H0 * psi0.Ws, opts.L0 ?? 0.0];
    } else if (kernel === "v1_termico_3d") {
      x = [H0 * psi0.Ws, opts.L0 ?? 0.0, opts.T0 ?? Tnom];
    } else if (kernel === "lit_unifasico_1d") {
      x = [H0 * psi0.Ws];
    } else {
      return { ok: false, reason: `Kernel '${kernel}' no implementado en solver.js.` };
    }

    const field = (state, mode) => {
      if (kernel === "v0_hibrido_2d") {
        const W = Math.max(0, state[0]);
        const L = Math.max(0, state[1]);
        const H = W / psi0.Ws;
        const E = ke * L * Math.max(0, 1 - H);
        const C = kc * Math.max(0, W - psi0.Ws);
        return [E + n * (psi0.We - W) + g - C, mode * psi0.qt - E - (n + kd) * L];
      }
      if (kernel === "v1_termico_3d") {
        const W = Math.max(0, state[0]);
        const L = Math.max(0, state[1]);
        const T = Math.max(5, Math.min(60, state[2]));
        const psiT = psychrometrics(T, V, q, he);
        const Te = params.T_e ?? Tnom;
        const psiE = psychrometrics(Te, V, q, he);
        const UA = params.UA;
        const cp = params.cp_a;
        const hfg = params.h_fg;
        const H = W / psiT.Ws;
        const E = ke * L * Math.max(0, 1 - H);
        const C = kc * Math.max(0, W - psiT.Ws);
        const dW = E + n * (psiE.We - W) + g - C;
        const dL = mode * psiT.qt - E - (n + kd) * L;
        const dT = (n + UA / (psiT.ma * cp)) * (Te - T) - (hfg / cp) * (E - C);
        return [dW, dL, dT];
      }
      // lit_unifasico_1d
      const W = Math.max(0, state[0]);
      const H = W / psi0.Ws;
      const Hsp = 0.5 * (Hon + Hoff);
      const banda = Math.max(1e-4, params.banda_p);
      const u = Math.max(0, Math.min(1, (Hsp - H) / banda));
      const C = kc * Math.max(0, W - psi0.Ws);
      return [(H < 1 ? u * psi0.qt : 0) + n * (psi0.We - W) + g - C];
    };

    const getH = (state) => {
      if (kernel === "v1_termico_3d") {
        return state[0] / psychrometrics(Math.max(5, Math.min(60, state[2])), V, q, he).Ws;
      }
      return state[0] / psi0.Ws;
    };

    const tArr = [];
    const HArr = [];
    const LArr = [];
    const TArr = [];
    const sArr = [];
    const tOn = [];
    const tOff = [];
    const LPoincare = [];

    let t = 0;
    let stepCount = 0;
    let hMax = -Infinity;
    let hMin = Infinity;
    let lMax = 0;
    let tMin = kernel === "v1_termico_3d" ? x[2] : Tnom;
    let tMax = tMin;
    let onTimeTotal = 0;

    const pushPoint = (time, state, mode) => {
      const H = getH(state);
      const L = kernel === "lit_unifasico_1d" ? 0 : state[1];
      const T = kernel === "v1_termico_3d" ? state[2] : Tnom;
      tArr.push(time);
      HArr.push(H);
      LArr.push(L);
      TArr.push(T);
      sArr.push(mode);
    };

    pushPoint(0, x, s);

    const hasRelay = kernel !== "lit_unifasico_1d";
    const maxSteps = Math.ceil(tf / dt) + 200;

    while (t < tf - 1e-12 && stepCount < maxSteps) {
      const hStep = Math.min(dt, tf - t);
      const xn = rk4Step((st) => field(st, s), x, hStep);
      for (let i = 0; i < xn.length; i++) {
        if (i < 2 && xn[i] < 0) xn[i] = 0;
      }

      if (hasRelay) {
        const thr = s === 0 ? Hon : Hoff;
        const g0 = getH(x) - thr;
        const g1 = getH(xn) - thr;
        const crossed = (s === 0 && g0 > 0 && g1 <= 0) || (s === 1 && g0 < 0 && g1 >= 0);

        if (crossed) {
          // Localización de evento por secante + bisección acotada
          let a = 0;
          let b = 1;
          let ga = g0;
          let th = Math.abs(g0 - g1) > 1e-15 ? g0 / (g0 - g1) : 0.5;
          let xe = xn;
          for (let it = 0; it < 18; it++) {
            xe = rk4Step((st) => field(st, s), x, th * hStep);
            if (xe[0] < 0) xe[0] = 0;
            if (xe.length > 1 && xe[1] < 0) xe[1] = 0;
            const ge = getH(xe) - thr;
            if (Math.abs(ge) <= tolEv || (b - a) * hStep < 1e-9) break;
            if ((ga > 0 && ge > 0) || (ga < 0 && ge < 0)) {
              a = th;
              ga = ge;
            } else {
              b = th;
            }
            th = 0.5 * (a + b);
          }
          const te = t + th * hStep;
          if (s === 1) onTimeTotal += te - t;
          pushPoint(te, xe, s);
          if (s === 0) {
            s = 1;
            tOn.push(te);
            LPoincare.push(xe[1]);
          } else {
            s = 0;
            tOff.push(te);
          }
          pushPoint(te, xe, s);
          x = xe;
          t = te;
          stepCount++;
          continue;
        }
      }

      if (hasRelay && s === 1) onTimeTotal += hStep;
      t += hStep;
      x = xn;
      stepCount++;

      const Hcur = getH(x);
      if (Hcur > hMax) hMax = Hcur;
      if (Hcur < hMin) hMin = Hcur;
      if (x.length > 1 && x[1] > lMax) lMax = x[1];
      if (kernel === "v1_termico_3d") {
        if (x[2] < tMin) tMin = x[2];
        if (x[2] > tMax) tMax = x[2];
      }

      if (stepCount % sampleEvery === 0 || t >= tf - 1e-12) {
        pushPoint(t, x, s);
      }
    }

    // Métricas del último ciclo cerrado
    let TonS = NaN;
    let ToffMin = NaN;
    let periodMin = NaN;
    let cyclesPerDay = 0;
    if (tOn.length >= 2) {
      periodMin = (tOn[tOn.length - 1] - tOn[tOn.length - 2]) / 60;
      cyclesPerDay = 1440 / periodMin;
    }
    if (tOff.length >= 1) {
      const lastOff = tOff[tOff.length - 1];
      let prevOnIdx = -1;
      for (let k = tOn.length - 1; k >= 0; k--) {
        if (tOn[k] < lastOff) { prevOnIdx = k; break; }
      }
      if (prevOnIdx >= 0) {
        TonS = lastOff - tOn[prevOnIdx];
        let prevOffIdx = -1;
        for (let k = tOff.length - 1; k >= 0; k--) {
          if (tOff[k] < tOn[prevOnIdx]) { prevOffIdx = k; break; }
        }
        if (prevOffIdx >= 0) ToffMin = (tOn[prevOnIdx] - tOff[prevOffIdx]) / 60;
      }
    }

    const adim = hasRelay ? dimensionless(params) : null;
    const dutyPct = hasRelay ? (onTimeTotal / tf) * 100 : NaN;

    return {
      ok: true,
      modelId: model.id,
      kernel,
      metodo: "RK4 híbrido + secante/bisección",
      dt,
      tolEv,
      tf,
      t: tArr,
      H: HArr,
      L: LArr,
      T: TArr,
      s: sArr,
      tOn,
      tOff,
      LPoincare,
      adim,
      metrics: {
        nOn: tOn.length,
        TonS,
        ToffMin,
        periodMin,
        cyclesPerDay,
        hMax,
        hMin,
        overshootPct: (hMax - Hoff) * 100,
        lMax1e4: lMax * 1e4,
        tMin,
        tMax,
        dutyPct,
      },
    };
  }

  function sweepCodim1(params, pqMin, pqMax, nPts) {
    // Barrido codim-1 analítico/numérico rápido en (Pi_q -> H_max) para M4
    const adim = dimensionless(params);
    const psi = adim.psi;
    const pts = [];
    for (let i = 0; i < nPts; i++) {
      const pq = pqMin + (pqMax - pqMin) * (i / (nPts - 1));
      const qVal = pq * params.n * psi.Ws * psi.ma;
      let hPeak;
      if (pq <= adim.Pqc) {
        // Equilibrio E1 encendido permanente (s=1)
        const a = 1 - adim.h0;
        const B = 1 + adim.kap * (pq - a);
        const u = (-B + Math.sqrt(B * B + 4 * adim.kap * a)) / (2 * adim.kap);
        hPeak = Math.min(1.0, 1 - u);
        pts.push({ pq, hPeak, regime: "stuck_on" });
      } else {
        // Ciclo límite rápido (integración compacta 2500 s)
        const sub = Object.assign({}, params, { q: qVal });
        const sim = simulateHybrid(
          { id: "codim1", ejecutable: true, solver_kernel: "v0_hibrido_2d" },
          sub,
          { tf: 1800, dt: 0.4, tolEv: 1e-5, sampleDt: 10, H0: params.H_off - 0.005, s0: 1 }
        );
        hPeak = sim.metrics.hMax;
        pts.push({ pq, hPeak, regime: "cycle" });
      }
    }
    return { adim, pts };
  }

  function interpolateAt(tRef, tSrc, ySrc) {
    const out = new Array(tRef.length);
    let j = 0;
    for (let i = 0; i < tRef.length; i++) {
      const tr = tRef[i];
      while (j < tSrc.length - 2 && tSrc[j + 1] < tr) j++;
      const t0 = tSrc[j];
      const t1 = tSrc[j + 1] ?? t0;
      const y0 = ySrc[j];
      const y1 = ySrc[j + 1] ?? y0;
      if (t1 - t0 < 1e-12) out[i] = y0;
      else {
        const w = Math.max(0, Math.min(1, (tr - t0) / (t1 - t0)));
        out[i] = y0 + w * (y1 - y0);
      }
    }
    return out;
  }

  function setupHiDpiCanvas(canvas, cssW, cssH) {
    const dpr = Math.min(global.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.height = cssH + "px";
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  global.BRUMA.Solver = {
    psychrometrics,
    dimensionless,
    fronteraG1,
    simulateHybrid,
    sweepCodim1,
    interpolateAt,
    setupHiDpiCanvas,
    cssVar,
  };
})(window);
