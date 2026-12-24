// Leitor de placas 0/1. JavaScript puro, sem bibliotecas. Não usa cor, só o desenho.
// Medidas em milímetros, numa folha A4 em pé (210 x 297).
const PLACA = {
  moldura: [22, 22, 166, 253, 10],
  zero: { x: 57, y: 60, w: 96, h: 177, traco: 33 },
  um: [[90,60],[122.5,60],[122.5,207],[153,207],[153,237],[57,237],[57,207],[87.5,207],[87.5,103],[62,118],[62,84]]
};

function criarLeitor() {
  const COLS = 28, LINS = 40, N = COLS * LINS;
  const X0 = 12, Y0 = 12, LARG = 186, ALT = 273;

  function noRetRedondo(x, y, rx, ry, w, h, r) {
    if (x < rx || y < ry || x > rx + w || y > ry + h) return false;
    const dx = Math.max(rx + r - x, 0, x - (rx + w - r)), dy = Math.max(ry + r - y, 0, y - (ry + h - r));
    return dx * dx + dy * dy <= r * r;
  }
  function noPoligono(x, y, p) {
    let d = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d;
    return d;
  }
  function tinta(bit, x, y) {
    const [mx, my, mw, mh, mt] = PLACA.moldura;
    if (x >= mx && x <= mx + mw && y >= my && y <= my + mh &&
      !(x > mx + mt && x < mx + mw - mt && y > my + mt && y < my + mh - mt)) return true;
    if (bit) return noPoligono(x, y, PLACA.um);
    const z = PLACA.zero, t = z.traco;
    return noRetRedondo(x, y, z.x, z.y, z.w, z.h, z.w / 2) &&
      !noRetRedondo(x, y, z.x + t, z.y + t, z.w - 2 * t, z.h - 2 * t, z.w / 2 - t);
  }
  function modelo(bit, vira, espelha) {
    const m = new Float32Array(N);
    let s = 0;
    for (let l = 0; l < LINS; l++) for (let c = 0; c < COLS; c++) {
      let v = 0;
      for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) {
        let x = X0 + (c + (a + .5) / 5) * LARG / COLS, y = Y0 + (l + (b + .5) / 5) * ALT / LINS;
        if (vira) { x = 210 - x; y = 297 - y; }
        if (espelha) x = 210 - x;
        v += tinta(bit, x, y) ? 0 : 1;
      }
      m[l * COLS + c] = v / 25; s += v / 25;
    }
    let q = 0; s /= N;
    for (let i = 0; i < N; i++) { m[i] -= s; q += m[i] * m[i]; }
    q = Math.sqrt(q);
    for (let i = 0; i < N; i++) m[i] /= q;
    return m;
  }
  const MODELOS = [
    { bit: 0, esp: 0, m: modelo(0) },
    { bit: 1, esp: 0, m: modelo(1) }, { bit: 1, esp: 0, m: modelo(1, true) },
    { bit: 1, esp: 1, m: modelo(1, false, true) }, { bit: 1, esp: 1, m: modelo(1, true, true) }
  ];

  let G, W, H, integral;
  const amostra = new Float32Array(N);

  // cantos: [cimaEsq, cimaDir, baixoDir, baixoEsq] da região X0..X0+LARG, Y0..Y0+ALT
  function amostrar(c) {
    const x0 = c[0], y0 = c[1], x1 = c[2], y1 = c[3], x2 = c[4], y2 = c[5], x3 = c[6], y3 = c[7];
    const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3;
    const det = dx1 * dy2 - dx2 * dy1;
    if (Math.abs(det) < 1e-6) return 0;
    const g = (sx * dy2 - dx2 * sy) / det, h = (dx1 * sy - sx * dy1) / det;
    const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
    let s = 0, i = 0;
    for (let l = 0; l < LINS; l++) {
      const v = (l + .5) / LINS;
      for (let k = 0; k < COLS; k++) {
        const u = (k + .5) / COLS, w = g * u + h * v + 1;
        let x = (a * u + b * v + x0) / w, y = (d * u + e * v + y0) / w;
        x = x < 0 ? 0 : x > W - 1.01 ? W - 1.01 : x; y = y < 0 ? 0 : y > H - 1.01 ? H - 1.01 : y;
        const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, p = yi * W + xi;
        const val = (G[p] * (1 - fx) + G[p + 1] * fx) * (1 - fy) + (G[p + W] * (1 - fx) + G[p + W + 1] * fx) * fy;
        amostra[i++] = val; s += val;
      }
    }
    s /= N; let q = 0;
    for (i = 0; i < N; i++) { const z = amostra[i] -= s; q += z * z; }
    return Math.sqrt(q);
  }
  function nota(c, qual) {
    const q = amostrar(c);
    if (q < 10 * Math.sqrt(N)) return -1; // sem contraste
    if (qual >= 0) { const m = MODELOS[qual].m; let s = 0; for (let i = 0; i < N; i++) s += m[i] * amostra[i]; return s / q; }
    return MODELOS.map(({ m }) => { let s = 0; for (let i = 0; i < N; i++) s += m[i] * amostra[i]; return s / q; });
  }

  const MOV = [
    (u, v) => [1, 0], (u, v) => [0, 1], (u, v) => [u, 0], (u, v) => [0, v],
    (u, v) => [-v, u], (u, v) => [v, 0], (u, v) => [u * v, 0], (u, v) => [0, u * v]
  ];
  const UV = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  function refinar(c, qual, melhor) {
    for (const passo of [.09, .045, .02, .01]) {
      for (let volta = 0; volta < 3; volta++) {
        let mudou = false;
        const ex = [(c[2] + c[4] - c[0] - c[6]) / 4, (c[3] + c[5] - c[1] - c[7]) / 4];
        const ey = [(c[6] + c[4] - c[0] - c[2]) / 4, (c[7] + c[5] - c[1] - c[3]) / 4];
        for (const mv of MOV) for (const sinal of [passo, -passo]) {
          const t = c.slice();
          for (let k = 0; k < 4; k++) {
            const [a, b] = mv(UV[k][0], UV[k][1]);
            t[2 * k] += sinal * (a * ex[0] + b * ey[0]); t[2 * k + 1] += sinal * (a * ex[1] + b * ey[1]);
          }
          const n = nota(t, qual);
          if (n > melhor + .0005) { melhor = n; c = t; mudou = true; break; }
        }
        if (!mudou) break;
      }
    }
    return [c, melhor];
  }

  let pai, rx0, rx1, ry, rc, linhaIni;
  function raiz(i) { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; }

  function procurar(raio, folga, cand) {
    // 1. separa escuro/claro comparando com a média da vizinhança
    // 2. junta pedaços vizinhos  3. guarda os que têm jeito de número ou de miolo de placa
    const LW = W + 1; let n = 0;
    for (let y = 0; y < H; y++) {
      linhaIni[y] = n;
      const a = Math.max(0, y - raio) * LW, b = Math.min(H, y + raio + 1) * LW, dh = b / LW - a / LW;
      let ant = -1;
      for (let x = 0; x < W; x++) {
        const e = x > raio ? x - raio : 0, d = x + raio + 1 < W ? x + raio + 1 : W;
        const media = (integral[b + d] - integral[b + e] - integral[a + d] + integral[a + e]) / (dh * (d - e));
        const cl = G[y * W + x] > media - folga ? 1 : 0;
        if (cl !== ant) { if (n >= pai.length - 1) return; rx0[n] = x; ry[n] = y; rc[n] = cl; pai[n] = n; if (ant >= 0) rx1[n - 1] = x; n++; ant = cl; }
      }
      rx1[n - 1] = W;
      if (y) {
        let i = linhaIni[y - 1], j = linhaIni[y];
        while (i < linhaIni[y] && j < n) {
          if (rc[i] === rc[j] && rx0[i] < rx1[j] && rx0[j] < rx1[i]) { const p = raiz(i), q = raiz(j); if (p !== q) p < q ? pai[q] = p : pai[p] = q; }
          rx1[i] < rx1[j] ? i++ : j++;
        }
      }
    }
    const inf = new Map();
    const area = new Int32Array(n), mx0 = new Int32Array(n).fill(1e9), mx1 = new Int32Array(n), my1 = new Int32Array(n);
    for (let i = 0; i < n; i++) {
      const p = raiz(i); area[p] += rx1[i] - rx0[i];
      if (rx0[i] < mx0[p]) mx0[p] = rx0[i]; if (rx1[i] > mx1[p]) mx1[p] = rx1[i]; my1[p] = ry[i] + 1;
    }
    for (let i = 0; i < n; i++) if (pai[i] === i) {
      const w = mx1[i] - mx0[i], h = my1[i] - ry[i];
      if (h < 22 || w < 9 || h > H * .95 || w > h * 1.6 || w < h * .3 || area[i] < w * h * .25) continue;
      inf.set(i, []);
    }
    if (!inf.size) return;
    for (let i = 0; i < n; i++) { const l = inf.get(raiz(i)); if (l) l.push(rx0[i], ry[i], rx1[i], ry[i], rx0[i], ry[i] + 1, rx1[i], ry[i] + 1); }
    for (const [i, pts] of inf) {
      let best = null;
      for (let g = -36; g <= 36; g += 3) {
        const co = Math.cos(g * Math.PI / 180), si = Math.sin(g * Math.PI / 180);
        let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
        for (let k = 0; k < pts.length; k += 2) {
          const u = pts[k] * co + pts[k + 1] * si, v = -pts[k] * si + pts[k + 1] * co;
          if (u < a0) a0 = u; if (u > a1) a1 = u; if (v < b0) b0 = v; if (v > b1) b1 = v;
        }
        const ar = (a1 - a0) * (b1 - b0);
        if (!best || ar < best.ar) best = { ar, co, si, a0, a1, b0, b1 };
      }
      const razao = (best.a1 - best.a0) / (best.b1 - best.b0), cheio = area[i] / best.ar;
      if (razao < .33 || razao > .95 || cheio < .3 || cheio > .92) continue;
      const cx = 105, cy = 148.5, [bw, bh] = rc[i] ? [146, 233] : [96, 177];
      const mu = (best.a0 + best.a1) / 2, mv = (best.b0 + best.b1) / 2;
      const ku = (best.a1 - best.a0) / bw * LARG / 2, kv = (best.b1 - best.b0) / bh * ALT / 2;
      const c = [];
      for (const [u, v] of UV) { const p = mu + u * ku, q = mv + v * kv; c.push(p * best.co - q * best.si, p * best.si + q * best.co); }
      const ns = nota(c); if (ns === -1) continue;
      let qual = 0; for (let k = 1; k < ns.length; k++) if (ns[k] > ns[qual]) qual = k;
      if (ns[qual] > .38) cand.push({ c, qual, n: ns[qual] });
    }
  }

  function ler(cinza, w, h) {
    if (w !== W || h !== H) {
      integral = new Uint32Array((w + 1) * (h + 1)); const m = Math.ceil(w * h / 3);
      pai = new Int32Array(m); rx0 = new Int32Array(m); rx1 = new Int32Array(m); ry = new Int32Array(m); rc = new Uint8Array(m); linhaIni = new Int32Array(h);
    }
    G = cinza; W = w; H = h;
    for (let y = 0; y < H; y++) { let s = 0; for (let x = 0; x < W; x++) { s += G[y * W + x]; integral[(y + 1) * (W + 1) + x + 1] = integral[y * (W + 1) + x + 1] + s; } }
    const cand = [], f = W / 1280;
    procurar(Math.round(9 * f), 4, cand); procurar(Math.round(22 * f), 5, cand); procurar(Math.round(60 * f), 7, cand);
    cand.sort((a, b) => b.n - a.n);
    const ok = [];
    for (const k of cand) {
      const cx = (k.c[0] + k.c[2] + k.c[4] + k.c[6]) / 4, cy = (k.c[1] + k.c[3] + k.c[5] + k.c[7]) / 4;
      if (ok.some(o => Math.abs(o.x - cx) < o.larg * .5 && Math.abs(o.y - cy) < o.alt * .5)) continue;
      const [c] = refinar(k.c, k.qual, k.n), ns = nota(c); if (ns === -1) continue;
      const zero = ns[0], um = Math.max(ns[1], ns[2]), umE = Math.max(ns[3], ns[4]), mu = Math.max(um, umE);
      const bit = mu > zero ? 1 : 0, melhor = Math.max(mu, zero);
      if (melhor < .7 || Math.abs(mu - zero) < .1) continue;
      const larg = Math.hypot(c[2] - c[0], c[3] - c[1]), alt = Math.hypot(c[6] - c[0], c[7] - c[1]);
      if (larg / alt < .3 || larg / alt > 1.05) continue;
      ok.push({ bit, nota: melhor, espelho: bit ? umE - um : 0, cantos: c, x: (c[0] + c[2] + c[4] + c[6]) / 4, y: (c[1] + c[3] + c[5] + c[7]) / 4, larg, alt });
    }
    return ok.sort((a, b) => a.x - b.x);
  }
  return { ler };
}

// Junta vários quadros: só entrega a fileira quando ela está completa e parada.
function criarFileira(quantas, tempoParado = 1000) {
  let trilhas = [], desde = 0, ultima = '', ancora = [];
  return {
    zerar() { trilhas = []; desde = 0; ultima = ''; },
    quadro(placas, agora) {
      for (const t of trilhas) t.usada = false;
      for (const p of placas) {
        let m = null, md = 1e9;
        for (const t of trilhas) { if (t.usada) continue; const d = Math.hypot(t.x - p.x, t.y - p.y); if (d < md) { md = d; m = t; } }
        if (!m || md > p.larg * .6) { m = { votos: [], nasceu: agora }; trilhas.push(m); }
        Object.assign(m, { x: p.x, y: p.y, larg: p.larg, alt: p.alt, cantos: p.cantos, visto: agora, usada: true });
        m.votos.push([agora, p.bit]);
      }
      trilhas = trilhas.filter(t => agora - t.visto < 700);
      for (const t of trilhas) {
        t.votos = t.votos.filter(v => agora - v[0] < 900);
        const uns = t.votos.reduce((s, v) => s + v[1], 0); t.bit = uns * 2 > t.votos.length ? 1 : 0;
        t.firme = t.votos.length >= 2 && (uns === 0 || uns === t.votos.length || Math.max(uns, t.votos.length - uns) / t.votos.length > .8);
      }
      let vis = trilhas.filter(t => t.votos.length >= 2 || t.visto === agora);
      if (vis.length > quantas) { // sobra placa: ignora as bem menores, que estão no fundo
        const med = vis.map(t => t.alt).sort((a, b) => b - a)[quantas - 1 >> 1]; vis = vis.filter(t => t.alt > med * .6);
      }
      vis = vis.slice().sort((a, b) => a.x - b.x);
      const seq = vis.map(t => t.bit).join('');
      const completa = vis.length === quantas && vis.every(t => t.firme);
      const mexeu = ancora.length !== vis.length || vis.some((t, i) => Math.hypot(t.x - ancora[i][0], t.y - ancora[i][1]) > t.larg * .5);
      if (!completa || seq !== ultima || mexeu) { desde = agora; ultima = completa ? seq : ''; ancora = vis.map(t => [t.x, t.y]); }
      return { vistas: vis, seq, completa, parada: completa && agora - desde >= tempoParado, progresso: completa ? Math.min(1, (agora - desde) / tempoParado) : 0 };
    }
  };
}
if (typeof module !== 'undefined') module.exports = { PLACA, criarLeitor, criarFileira };
