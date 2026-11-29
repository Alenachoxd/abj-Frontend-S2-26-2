// Cálculo de la geometría del tablero: posición y ángulo de cada casilla de ruta,
// tableros de los puentes y pilares. Es un port directo de la lógica del diseño
// "Tablero Conecta Europa" (Claude Design); las constantes y el algoritmo de
// optimización de curvas se mantienen sin cambios.

import { TIERRA, AGUAS_INTERIORES } from './mapaBase.js';

// El mapa se estira horizontalmente respecto de las coordenadas originales
export const ESCALA_X = 1.2458;

// Ancho de casilla, separación mínima y máxima, margen en los extremos y ancho del puente
const SW = 62;
const GMIN = 9;
const GMAX = 40;
const PAD = 34;
const DECK = 48;

const medir = (pts) => {
  const cum = [0];
  for (let i = 1; i < pts.length; i += 1) {
    cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  return { pts, cum, len: cum[cum.length - 1] };
};

// Curva cuadrática entre a y b, con el punto de control desplazado c unidades
const cuadratica = (a, b, c) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const cx = ((a[0] + b[0]) / 2) - ((dy / L) * c * 2);
  const cy = ((a[1] + b[1]) / 2) + ((dx / L) * c * 2);
  const pts = [];
  for (let i = 0; i <= 90; i += 1) {
    const t = i / 90;
    const u = 1 - t;
    pts.push([
      (u * u * a[0]) + (2 * u * t * cx) + (t * t * b[0]),
      (u * u * a[1]) + (2 * u * t * cy) + (t * t * b[1]),
    ]);
  }
  return medir(pts);
};

// Spline de Catmull-Rom que pasa por todos los puntos de control
const spline = (ctrl) => {
  const P = [ctrl[0], ...ctrl, ctrl[ctrl.length - 1]];
  const pts = [];
  for (let i = 0; i < P.length - 3; i += 1) {
    const [p0, p1, p2, p3] = [P[i], P[i + 1], P[i + 2], P[i + 3]];
    for (let j = 0; j < 40; j += 1) {
      const t = j / 40;
      const t2 = t * t;
      const t3 = t2 * t;
      pts.push([
        0.5 * (
          (2 * p1[0])
          + ((-p0[0] + p2[0]) * t)
          + (((2 * p0[0]) - (5 * p1[0]) + (4 * p2[0]) - p3[0]) * t2)
          + ((-p0[0] + (3 * p1[0]) - (3 * p2[0]) + p3[0]) * t3)
        ),
        0.5 * (
          (2 * p1[1])
          + ((-p0[1] + p2[1]) * t)
          + (((2 * p0[1]) - (5 * p1[1]) + (4 * p2[1]) - p3[1]) * t2)
          + ((-p0[1] + (3 * p1[1]) - (3 * p2[1]) + p3[1]) * t3)
        ),
      ]);
    }
  }
  pts.push(ctrl[ctrl.length - 1]);
  return medir(pts);
};

// Punto a distancia s sobre el trazado
const puntoEn = (p, s) => {
  const { pts, cum, len } = p;
  const n = pts.length - 1;
  const d = Math.max(0, Math.min(len, s));
  let i = 1;
  while (i < n && cum[i] < d) i += 1;
  const t = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
  return [
    pts[i - 1][0] + ((pts[i][0] - pts[i - 1][0]) * t),
    pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * t),
  ];
};

// Ángulo (grados) de la tangente en la distancia s
const anguloEn = (p, s) => {
  const a = puntoEn(p, Math.max(0, s - 3));
  const b = puntoEn(p, Math.min(p.len, s + 3));
  return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
};

// Geometría de una ruta con curvatura cv: trazado, casillas y tablero de puente
const geometriaRuta = (ruta, N, cv) => {
  const { longitud: n, es_puente: esPuente } = ruta;
  const { desplazamiento: par, waypoints: wp } = ruta.trazado;
  let A = [N[ruta.ciudad_a_id][0], N[ruta.ciudad_a_id][1]];
  let B = [N[ruta.ciudad_b_id][0], N[ruta.ciudad_b_id][1]];
  if (par) {
    const dx = B[0] - A[0];
    const dy = B[1] - A[1];
    const L = Math.hypot(dx, dy) || 1;
    A = [A[0] - ((dy / L) * par), A[1] + ((dx / L) * par)];
    B = [B[0] - ((dy / L) * par), B[1] + ((dx / L) * par)];
  }
  const need = (n * SW) + ((n - 1) * GMIN) + (2 * PAD);
  let p;
  if (wp) p = spline([A, ...wp.map((w) => [Math.round(w[0]), w[1]]), B]);
  else {
    p = cuadratica(A, B, cv);
    if (p.len < need) {
      const sign = cv < 0 ? -1 : 1;
      let lo = Math.abs(cv);
      let hi = Math.max(40, Math.abs(cv));
      while (cuadratica(A, B, sign * hi).len < need && hi < 900) hi *= 1.5;
      for (let i = 0; i < 22; i += 1) {
        const mid = (lo + hi) / 2;
        if (cuadratica(A, B, sign * mid).len < need) lo = mid;
        else hi = mid;
      }
      p = cuadratica(A, B, sign * hi);
    }
  }
  const avail = p.len - (2 * PAD);
  const gap = n > 1 ? Math.min(GMAX, Math.max(GMIN, (avail - (n * SW)) / (n - 1))) : 0;
  const total = (n * SW) + ((n - 1) * gap);
  const s0 = PAD + ((avail - total) / 2);
  const T = [];
  for (let i = 0; i < n; i += 1) {
    const s = s0 + (i * (SW + gap)) + (SW / 2);
    const q = puntoEn(p, s);
    const a = anguloEn(p, s);
    const rad = (a * Math.PI) / 180;
    const cs = Math.cos(rad);
    const sn = Math.sin(rad);
    T.push({
      x: q[0],
      y: q[1],
      a,
      poly: [[31, 12], [31, -12], [-31, -12], [-31, 12]].map(([dx, dy]) => [
        q[0] + (dx * cs) - (dy * sn),
        q[1] + (dx * sn) + (dy * cs),
      ]),
    });
  }
  let deck = null;
  if (esPuente) {
    deck = [];
    for (let i = 0; i <= 40; i += 1) {
      deck.push(puntoEn(p, (s0 - 5) + (((total + 10) * i) / 40)));
    }
  }
  return {
    p, T, deck, s0, total,
  };
};

// --- Detección de choques entre casillas ---
const dentro = (pt, P) => {
  let sg = 0;
  for (let i = 0; i < 4; i += 1) {
    const a = P[i];
    const b = P[(i + 1) % 4];
    const cr = ((b[0] - a[0]) * (pt[1] - a[1])) - ((b[1] - a[1]) * (pt[0] - a[0]));
    if (cr) {
      const s = cr > 0 ? 1 : -1;
      if (!sg) sg = s;
      else if (s !== sg) return false;
    }
  }
  return true;
};

const cruz3 = (a, b, c) => ((b[0] - a[0]) * (c[1] - a[1])) - ((b[1] - a[1]) * (c[0] - a[0]));

const cruzanSegmentos = (p1, p2, p3, p4) => {
  const d1 = cruz3(p3, p4, p1);
  const d2 = cruz3(p3, p4, p2);
  const d3 = cruz3(p1, p2, p3);
  const d4 = cruz3(p1, p2, p4);
  return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0));
};

const chocan = (t1, t2) => {
  if (Math.abs(t1.x - t2.x) > 70 || Math.abs(t1.y - t2.y) > 70) return false;
  if (t1.poly.some((p) => dentro(p, t2.poly)) || t2.poly.some((p) => dentro(p, t1.poly))) {
    return true;
  }
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      if (cruzanSegmentos(
        t1.poly[i],
        t1.poly[(i + 1) % 4],
        t2.poly[j],
        t2.poly[(j + 1) % 4],
      )) {
        return true;
      }
    }
  }
  return false;
};

// Crea una función que indica si un punto cae sobre tierra firme, usando un SVG
// temporal fuera de pantalla. Si no hay DOM disponible devuelve null.
const crearDetectorTierra = () => {
  try {
    const NS = 'http://www.w3.org/2000/svg';
    const sv = document.createElementNS(NS, 'svg');
    sv.setAttribute('width', '1');
    sv.setAttribute('height', '1');
    sv.setAttribute('class', 'tablero-medidor');
    const mk = (d) => {
      const q = document.createElementNS(NS, 'path');
      q.setAttribute('d', d);
      sv.appendChild(q);
      return q;
    };
    const LP = TIERRA.map(mk);
    const HP = AGUAS_INTERIORES.map(mk);
    document.body.appendChild(sv);
    const sp = sv.createSVGPoint();
    const cache = new Map();
    const enTierra = (x, y) => {
      const k = `${Math.trunc(x / 8)},${Math.trunc(y / 8)}`;
      if (cache.has(k)) return cache.get(k);
      sp.x = x / ESCALA_X;
      sp.y = y;
      const v = LP.some((q) => q.isPointInFill(sp)) && !HP.some((q) => q.isPointInFill(sp));
      cache.set(k, v);
      return v;
    };
    return { enTierra, liberar: () => sv.remove() };
  } catch {
    return null;
  }
};

// La configuración del tablero es estática, así que la geometría se calcula una sola vez
const cache = new WeakMap();

export function calcularGeometria(tablero) {
  if (cache.has(tablero)) return cache.get(tablero);

  const R = tablero.rutas;
  const N = {};
  tablero.ciudades.forEach((c) => {
    N[c.id] = [Math.round(c.coord_x * ESCALA_X), c.coord_y];
  });

  // Las rutas dobles entre las mismas ciudades comparten curvatura
  const groups = [];
  const gIndex = new Map();
  R.forEach((r, i) => {
    const k = [r.ciudad_a_id, r.ciudad_b_id].slice().sort().join('>');
    let g = gIndex.get(k);
    if (!g) {
      g = {
        idx: [], cv: r.trazado.curva, cvNow: r.trazado.curva, fixed: false,
      };
      gIndex.set(k, g);
      groups.push(g);
    }
    g.idx.push(i);
    if (r.trazado.waypoints || r.trazado.fija) g.fixed = true;
  });
  const geoms = new Array(R.length);
  const setGroup = (g, cv, out) => {
    const objetivo = out;
    g.idx.forEach((i) => {
      objetivo[i] = geometriaRuta(R[i], N, cv);
    });
  };
  groups.forEach((g) => setGroup(g, g.cv, geoms));

  const detector = crearDetectorTierra();
  const enTierra = detector ? detector.enTierra : null;

  // Costo de una curvatura candidata: choques con otras casillas, puentes y ciudades,
  // y casillas terrestres que quedan en el mar
  const costo = (g, cand) => {
    const tmp = {};
    setGroup(g, cand, tmp);
    let c = 0;
    const idsGrupo = new Set(g.idx);
    const ciudadesIds = Object.keys(N);

    g.idx.forEach((i) => {
      const G = tmp[i];
      const r = R[i];
      const blanda = r.es_puente || r.trazado.maritima || r.color === 'gris';

      R.forEach((_, j) => {
        if (idsGrupo.has(j)) return;
        const O = geoms[j];
        if (!O) return;
        G.T.forEach((t) => {
          O.T.forEach((o) => {
            if (chocan(t, o)) c += 100;
          });
        });
        if (O.deck) {
          G.T.forEach((t) => {
            if (O.deck.some((d) => Math.hypot(t.x - d[0], t.y - d[1]) < 36)) c += 100;
          });
        }
        if (G.deck) {
          O.T.forEach((o) => {
            if (G.deck.some((d) => Math.hypot(o.x - d[0], o.y - d[1]) < 36)) c += 100;
          });
        }
      });

      G.T.forEach((t) => {
        ciudadesIds.forEach((k) => {
          if (+k === r.ciudad_a_id || +k === r.ciudad_b_id) return;
          if (Math.hypot(t.x - N[k][0], t.y - N[k][1]) < 44) c += 60;
        });
      });

      if (enTierra && !blanda) {
        G.T.forEach((t) => {
          if (!enTierra(t.x, t.y)) c += 45;
        });
      }
    });

    return c + (Math.abs(cand - g.cv) * 0.05);
  };

  const CANDS = [];
  for (let m = 0; m <= 180; m += 20) {
    CANDS.push(m);
    if (m) CANDS.push(-m);
  }
  for (let pass = 0; pass < 6; pass += 1) {
    let changed = false;
    groups.forEach((g) => {
      if (g.fixed) return;
      let best = g.cvNow;
      let bestC = costo(g, best);
      if (bestC < 1) return;
      CANDS.forEach((cand) => {
        const c = costo(g, cand);
        if (c < bestC - 1e-9) {
          bestC = c;
          best = cand;
        }
      });
      if (best !== g.cvNow) {
        Object.assign(g, { cvNow: best });
        setGroup(g, best, geoms);
        changed = true;
      }
    });
    if (!changed) break;
  }
  if (detector) detector.liberar();

  // Resultado listo para renderizar
  const rutas = R.map((r, i) => {
    const G = geoms[i];
    const { p } = G;
    let puente = null;
    if (r.es_puente) {
      const franja = (off) => {
        const a = G.s0 - 5;
        const b = G.s0 + G.total + 5;
        const out = [];
        for (let k = 0; k <= 40; k += 1) {
          const s = a + (((b - a) * k) / 40);
          const q = puntoEn(p, s);
          let x = q[0];
          let y = q[1];
          if (off) {
            const rr = (anguloEn(p, s) * Math.PI) / 180;
            x += -Math.sin(rr) * off;
            y += Math.cos(rr) * off;
          }
          out.push(`${(k ? 'L ' : 'M ') + x.toFixed(1)} ${y.toFixed(1)}`);
        }
        return out.join(' ');
      };
      puente = {
        tablero: franja(0),
        barandas: [franja((DECK / 2) - 1), franja(-((DECK / 2) - 1))],
        pilares: [G.s0 - 5, G.s0 + G.total + 5].map((s) => {
          const q = puntoEn(p, s);
          return { x: +q[0].toFixed(1), y: +q[1].toFixed(1), a: +anguloEn(p, s).toFixed(1) };
        }),
      };
    }
    const casillas = G.T.map((t) => ({
      x: +t.x.toFixed(1),
      y: +t.y.toFixed(1),
      a: +t.a.toFixed(1),
    }));
    return {
      id: r.id, color: r.color, esPuente: r.es_puente, casillas, puente,
    };
  });

  const nodos = tablero.ciudades.map((c) => ({ id: c.id, x: N[c.id][0], y: N[c.id][1] }));

  const resultado = { rutas, nodos };
  cache.set(tablero, resultado);
  return resultado;
}
