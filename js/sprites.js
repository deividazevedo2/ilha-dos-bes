/* Todos os sprites são desenhados por código (pixel art original). */
(function () {
  'use strict';
  const TILE = 16;

  function mk(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return [c, g];
  }
  function R(g, c, x, y, w, h) { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); }
  function P(g, c, x, y) { g.fillStyle = c; g.fillRect(x | 0, y | 0, 1, 1); }
  function disc(g, c, cx, cy, r) {
    g.fillStyle = c;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++)
      if (x * x + y * y <= r * r + r * 0.8) g.fillRect(cx + x, cy + y, 1, 1);
  }
  function line(g, c, x0, y0, x1, y1, w) {
    w = w || 1; g.fillStyle = c;
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      g.fillRect(x0, y0, w, w);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* ---------- Fonte minúscula 3x5 ---------- */
  const FONT = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110',
    E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101',
    I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
    M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100',
    Q: '010101101111011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
    U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
    Y: '101101010010010', Z: '111001010100111', ' ': '000000000000000'
  };
  function text(g, str, x, y, col, scale) {
    scale = scale || 1;
    let cx = x;
    for (const ch of str.toUpperCase()) {
      const bits = FONT[ch];
      if (bits) {
        for (let i = 0; i < 15; i++)
          if (bits[i] === '1') R(g, col, cx + (i % 3) * scale, y + ((i / 3) | 0) * scale, scale, scale);
      }
      cx += 4 * scale;
    }
  }
  function textW(str, scale) { return str.length * 4 * (scale || 1) - (scale || 1); }

  /* ======================== TILES DO CHÃO ======================== */
  const TILES = {};
  function tile(fn, seed) {
    const [c, g] = mk(16, 16);
    fn(g, rng(seed));
    return c;
  }
  function speck(g, r, cols, n) {
    for (let i = 0; i < n; i++) P(g, cols[(r() * cols.length) | 0], (r() * 16) | 0, (r() * 16) | 0);
  }
  TILES.grass = [0, 1, 2, 3].map(v => tile((g, r) => {
    R(g, '#79c15b', 0, 0, 16, 16);
    speck(g, r, ['#69b04c', '#6ab74e'], 9);
    speck(g, r, ['#8fd06c'], 4);
    if (v % 2 === 0) { const x = 2 + ((r() * 11) | 0), y = 4 + ((r() * 9) | 0); P(g, '#4f9a3d', x, y); P(g, '#4f9a3d', x, y - 1); P(g, '#4f9a3d', x + 1, y - 1); }
  }, 11 + v));
  TILES.sand = [0, 1, 2, 3].map(v => tile((g, r) => {
    R(g, '#ecd9a0', 0, 0, 16, 16);
    speck(g, r, ['#dcc588', '#e2cd92'], 8);
    speck(g, r, ['#f6ebc3'], 4);
  }, 31 + v));
  TILES.path = [0, 1, 2].map(v => tile((g, r) => {
    R(g, '#d2a974', 0, 0, 16, 16);
    speck(g, r, ['#bf935c', '#c99d66'], 8);
    speck(g, r, ['#e5c690'], 4);
    for (let i = 0; i < 2; i++) { const x = (r() * 13) | 0, y = (r() * 13) | 0; R(g, '#b98a56', x, y, 2, 1); R(g, '#e8cb98', x, y - 1, 2, 1); }
  }, 51 + v));
  TILES.prom = [0, 1].map(v => tile((g, r) => {
    R(g, '#e6d5b2', 0, 0, 16, 16);
    R(g, '#cdb98f', 0, 0, 16, 1); R(g, '#cdb98f', 0, 0, 1, 16);
    R(g, '#c8643c', 7, 5, 2, 6); R(g, '#c8643c', 5, 7, 6, 2);
    R(g, '#e6d5b2', 7, 7, 2, 2);
    if (v) { R(g, '#d9c29a', 2, 2, 2, 2); R(g, '#d9c29a', 12, 12, 2, 2); }
  }, 71 + v));
  TILES.stone = [0, 1].map(v => tile((g, r) => {
    R(g, '#c9c3b4', 0, 0, 16, 16);
    R(g, '#b2ab99', 0, 7, 16, 1); R(g, '#b2ab99', 7, 0, 1, 7); R(g, '#b2ab99', 3, 8, 1, 8); R(g, '#b2ab99', 11, 8, 1, 8);
    speck(g, r, ['#d8d3c6', '#bdb6a5'], 6);
  }, 91 + v));
  TILES.snow = [0, 1, 2].map(v => tile((g, r) => {
    R(g, '#f1f6fa', 0, 0, 16, 16);
    speck(g, r, ['#dbe8f2', '#cfe0ee'], 8);
    speck(g, r, ['#ffffff'], 5);
  }, 111 + v));
  TILES.orange = [0, 1, 2].map(v => tile((g, r) => {
    R(g, '#e0985a', 0, 0, 16, 16);
    speck(g, r, ['#cf8247', '#d68d4f'], 9);
    speck(g, r, ['#eeb479'], 5);
    if (v === 1) { R(g, '#cf8247', 3, 10, 6, 1); R(g, '#eeb479', 4, 9, 5, 1); }
  }, 131 + v));
  TILES.soil = [0, 1].map(v => tile((g, r) => {
    R(g, '#8a5a3a', 0, 0, 16, 16);
    for (let y = 2; y < 16; y += 5) { R(g, '#6e442a', 0, y, 16, 2); R(g, '#9c6b47', 0, y + 2, 16, 1); }
    speck(g, r, ['#a47450'], 4);
    if (v) { for (let x = 3; x < 16; x += 6) { P(g, '#4f9a3d', x, 1); P(g, '#69b04c', x + 1, 0); P(g, '#69b04c', x - 1, 0); } }
  }, 151 + v));
  TILES.wall = tile((g, r) => {
    R(g, '#8d8478', 0, 0, 16, 16);
    R(g, '#b9b0a2', 0, 0, 16, 5);
    R(g, '#cfc7b9', 0, 0, 16, 1);
    R(g, '#6f675c', 0, 13, 16, 3);
    R(g, '#7a7165', 4, 6, 1, 6); R(g, '#7a7165', 11, 6, 1, 6); R(g, '#7a7165', 0, 9, 16, 1);
  }, 171);
  TILES.bridge = tile((g) => {
    R(g, '#a8763f', 0, 0, 16, 16);
    for (let x = 0; x < 16; x += 4) { R(g, '#8a5d2d', x, 0, 1, 16); R(g, '#c0904f', x + 1, 0, 1, 16); }
    R(g, '#6b4421', 0, 0, 16, 1); R(g, '#6b4421', 0, 15, 16, 1);
  }, 191);

  /* água: devolve canvas para (tipo, frame) com marcação de bordas */
  function waterTile(kind, frame, edges) {
    // kind: 'deep' | 'shallow' | 'river'; edges: {n,s,e,w} lado que encosta em terra
    const [c, g] = mk(16, 16);
    const base = { deep: '#2f78b5', shallow: '#4aa0d0', river: '#58a8d6' }[kind];
    R(g, base, 0, 0, 16, 16);
    const hi = { deep: '#4a93cc', shallow: '#7cc4e0', river: '#86c7e6' }[kind];
    const o = frame ? 4 : 0;
    R(g, hi, (2 + o) % 14, 4, 4, 1); R(g, hi, (9 + o) % 13, 11, 5, 1);
    if (kind === 'deep') { R(g, '#276aa3', (6 + o) % 12, 8, 3, 1); }
    if (edges) {
      const f = '#ffffff', f2 = '#bfe6f5';
      if (edges.n) { R(g, f2, 0, 0, 16, 3); for (let x = frame ? 1 : 3; x < 16; x += 5) R(g, f, x, 0, 3, 1); R(g, f, 0, 0, 16, 1); }
      if (edges.s) { R(g, f2, 0, 13, 16, 3); for (let x = frame ? 3 : 1; x < 16; x += 5) R(g, f, x, 15, 3, 1); R(g, f, 0, 15, 16, 1); }
      if (edges.w) { R(g, f2, 0, 0, 3, 16); R(g, f, 0, 0, 1, 16); }
      if (edges.e) { R(g, f2, 13, 0, 3, 16); R(g, f, 15, 0, 1, 16); }
    }
    return c;
  }
  const WET = '#d6bb82';
  function wetEdges(g, e) { // areia molhada junto à água
    if (e.n) R(g, WET, 0, 0, 16, 2);
    if (e.s) R(g, WET, 0, 14, 16, 2);
    if (e.w) R(g, WET, 0, 0, 2, 16);
    if (e.e) R(g, WET, 14, 0, 2, 16);
  }

  /* ======================== OBJETOS ======================== */
  const DEFS = {};
  function def(name, w, h, fw, colRows, draw) { DEFS[name] = { w, h, fw, colRows, draw, cache: {} }; }
  function get(name, variant) {
    const d = DEFS[name]; const key = variant === undefined ? '_' : JSON.stringify(variant);
    if (!d.cache[key]) { const [c, g] = mk(d.w, d.h); d.draw(g, variant || {}); d.cache[key] = c; }
    return d.cache[key];
  }

  def('palma', 24, 40, 1, 1, (g) => {
    const trunk = ['#9a6a3f', '#8a5a34', '#7a4b2a'];
    for (let y = 38; y > 14; y--) {
      const t = (38 - y) / 24; const x = 10 + Math.round(Math.sin(t * 1.6) * 2.2);
      R(g, trunk[1], x, y, 4, 1); P(g, trunk[0], x, y); P(g, trunk[2], x + 3, y);
      if (y % 4 === 0) R(g, '#6b4226', x, y, 4, 1);
    }
    R(g, '#7a4b2a', 9, 38, 6, 2);
    const cx = 13, cy = 14;
    const leaves = [[-11, -2], [-9, 5], [-4, -8], [4, -8], [10, -2], [9, 5], [0, -10]];
    for (const [dx, dy] of leaves) {
      line(g, '#2f7d3c', cx, cy, cx + dx, cy + dy, 2);
      line(g, '#4aa855', cx, cy - 1, cx + dx, cy + dy - 1, 1);
      P(g, '#2f7d3c', cx + dx, cy + dy + 1);
    }
    disc(g, '#3f9a4a', cx, cy, 2);
    P(g, '#6b4226', cx - 1, cy + 2); P(g, '#6b4226', cx + 2, cy + 2); P(g, '#6b4226', cx + 1, cy + 3);
  });

  def('arvore', 24, 32, 1, 1, (g) => {
    R(g, '#8a5a34', 10, 21, 4, 10); R(g, '#6b4226', 13, 21, 1, 10); R(g, '#a77248', 10, 21, 1, 10);
    R(g, '#6b4226', 8, 30, 8, 1);
    disc(g, '#3a8444', 12, 13, 11);
    disc(g, '#4c9c4c', 10, 11, 9);
    disc(g, '#63b35a', 8, 8, 5);
    disc(g, '#7ccb66', 7, 6, 2);
    P(g, '#2f6e3a', 17, 18); P(g, '#2f6e3a', 18, 15); P(g, '#2f6e3a', 14, 21);
    P(g, '#e8564e', 15, 10); P(g, '#e8564e', 6, 16);
  });

  def('pinheiro', 20, 32, 1, 1, (g) => {
    R(g, '#6b4226', 9, 26, 3, 5);
    for (let i = 0; i < 3; i++) {
      const y0 = 3 + i * 8, hw = 5 + i * 2;
      for (let y = 0; y < 11; y++) {
        const w = Math.round(hw * (y / 10)) + 1;
        R(g, '#2f6b4f', 10 - w, y0 + y, w * 2, 1);
        if (y < 4) R(g, '#f4f9fc', 10 - Math.max(1, w - 1), y0 + y, Math.max(2, w * 2 - 2), 1);
      }
      R(g, '#244f3c', 10 - hw - 1, y0 + 10, hw * 2 + 2, 1);
    }
  });

  def('arbusto', 20, 14, 1, 0, (g) => {
    disc(g, '#3a8444', 6, 8, 5); disc(g, '#4c9c4c', 13, 8, 5); disc(g, '#56a851', 10, 6, 5);
    disc(g, '#7ccb66', 8, 4, 1);
    P(g, '#f6d3e0', 12, 8); P(g, '#f6d3e0', 5, 9);
  });

  def('pedra', 18, 12, 1, 1, (g) => {
    R(g, '#8c8c96', 2, 4, 14, 7); R(g, '#a9a9b4', 4, 2, 9, 3); R(g, '#a9a9b4', 3, 3, 12, 2);
    R(g, '#6f6f7a', 2, 10, 14, 1); R(g, '#c4c4cc', 5, 3, 3, 1);
  });

  def('flor', 8, 8, 1, 0, (g, o) => {
    const cols = [['#ffffff', '#f4d35e'], ['#f28fb1', '#f4d35e'], ['#6aa9ff', '#ffffff'], ['#e07a4f', '#f4d35e'], ['#f4d35e', '#c8643c']][(o.k || 0) % 5];
    R(g, '#4f9a3d', 3, 4, 1, 4); P(g, '#69b04c', 2, 6); P(g, '#69b04c', 4, 5);
    P(g, cols[0], 3, 1); P(g, cols[0], 2, 2); P(g, cols[0], 4, 2); P(g, cols[0], 3, 3); P(g, cols[1], 3, 2);
  });

  def('capim', 10, 10, 1, 0, (g) => {
    for (let i = 0; i < 5; i++) { line(g, i % 2 ? '#e8bb4c' : '#d9a441', 2 + i * 1.5, 9, 1 + i * 2, 1 + (i % 2) * 2, 1); }
    P(g, '#fff0b8', 3, 2); P(g, '#fff0b8', 7, 1);
  });

  def('concha_deco', 10, 8, 1, 0, (g) => { R(g, '#f6d7c3', 2, 3, 6, 4); R(g, '#e8b9a0', 3, 2, 4, 1); P(g, '#c8643c', 4, 4); P(g, '#c8643c', 6, 4); });

  /* ---------- Casas ---------- */
  def('casa', 48, 48, 3, 2, (g, o) => {
    const roof = o.roof || '#c8643c', roofD = o.roofD || '#a34e2c', wall = o.wall || '#f2e8d5';
    for (let r = 0; r < 17; r++) {
      const inset = Math.round((16 - r) * 0.6);
      R(g, roof, 2 + inset, r, 44 - inset * 2, 1);
      if (r % 3 === 2) R(g, roofD, 2 + inset, r, 44 - inset * 2, 1);
    }
    R(g, roofD, 1, 16, 46, 2); R(g, '#00000022', 3, 18, 42, 2);
    R(g, wall, 4, 18, 40, 30);
    R(g, '#d8ccb4', 4, 44, 40, 4); R(g, '#00000014', 4, 18, 40, 3);
    R(g, '#bfb39b', 4, 18, 1, 30); R(g, '#bfb39b', 43, 18, 1, 30);
    // porta
    R(g, '#ffffff', 19, 30, 10, 18); R(g, o.door || '#2c4a7a', 20, 31, 8, 17);
    R(g, '#1e3556', 20, 31, 1, 17); P(g, '#f4d35e', 26, 40);
    R(g, '#ffffff', 19, 29, 10, 1);
    // janelas
    for (const wx of [8, 33]) {
      R(g, '#ffffff', wx - 1, 25, 10, 10); R(g, '#9fd3ee', wx, 26, 8, 8);
      R(g, '#ffffff', wx + 3, 26, 2, 8); R(g, '#ffffff', wx, 29, 8, 1);
      R(g, '#6fb3d6', wx, 26, 8, 2);
      R(g, '#b0623a', wx - 1, 35, 10, 3);
      P(g, '#f28fb1', wx, 34); P(g, '#f4d35e', wx + 3, 33); P(g, '#e8564e', wx + 6, 34); P(g, '#69b04c', wx + 1, 35);
    }
    if (o.chimney) { R(g, '#8c5a44', 34, 2, 6, 10); R(g, '#6f4535', 34, 2, 6, 2); }
  });

  def('sobrado', 32, 48, 2, 2, (g, o) => {
    const wall = o.wall || '#f4a6b0', trim = '#ffffff';
    R(g, '#b9573a', 0, 0, 32, 5); R(g, '#d06f4a', 0, 0, 32, 2); R(g, '#8f3f27', 0, 5, 32, 1);
    for (let x = 0; x < 32; x += 4) R(g, '#9c452c', x, 1, 1, 4);
    R(g, wall, 1, 6, 30, 42); R(g, '#00000018', 1, 6, 30, 2);
    R(g, trim, 0, 6, 1, 42); R(g, trim, 31, 6, 1, 42);
    R(g, trim, 1, 24, 30, 2);
    // andar de cima: janelas arqueadas
    for (const wx of [5, 19]) {
      R(g, trim, wx - 1, 9, 10, 14); R(g, '#3a5a7a', wx, 10, 8, 13); R(g, '#9fd3ee', wx + 1, 11, 6, 6);
      R(g, trim, wx + 3, 10, 2, 13); R(g, '#b9573a', wx - 2, 23, 12, 2);
      R(g, '#2f5d46', wx - 1, 22, 10, 1);
    }
    // térreo
    R(g, trim, 4, 29, 8, 19); R(g, o.door || '#2f5d46', 5, 30, 6, 18); P(g, '#f4d35e', 9, 40);
    R(g, trim, 17, 31, 11, 11); R(g, '#9fd3ee', 18, 32, 9, 9); R(g, trim, 22, 32, 1, 9); R(g, trim, 18, 36, 9, 1);
    R(g, '#d8ccb4', 0, 46, 32, 2);
  });

  def('farol', 32, 80, 2, 2, (g, o) => {
    const navy = '#1d3557', white = '#f6f1e6', terra = '#c8643c', stone = '#9a9aa2';
    // base de pedra
    R(g, stone, 2, 72, 28, 8); R(g, '#b6b6be', 2, 72, 28, 2); R(g, '#7e7e88', 2, 78, 28, 2);
    // torre afunilada
    for (let y = 26; y < 72; y++) {
      const t = (y - 26) / 46; const hw = Math.round(8 + t * 5);
      const stripe = Math.floor((y - 26) / 9) % 2 === 0;
      R(g, stripe ? white : navy, 16 - hw, y, hw * 2, 1);
      R(g, stripe ? '#d8d2c2' : '#12253f', 16 + hw - 3, y, 3, 1);
    }
    // porta
    R(g, '#4a2f1d', 12, 60, 8, 12); R(g, '#6b4226', 13, 61, 6, 11); P(g, '#f4d35e', 17, 67);
    // janelinhas
    R(g, '#0b1a2e', 14, 40, 4, 5); R(g, '#9fd3ee', 15, 41, 2, 3);
    R(g, '#0b1a2e', 14, 52, 4, 5); R(g, '#9fd3ee', 15, 53, 2, 3);
    // galeria
    R(g, terra, 4, 22, 24, 4); R(g, '#a34e2c', 4, 25, 24, 1);
    for (let x = 5; x < 28; x += 4) R(g, navy, x, 17, 1, 5);
    R(g, navy, 4, 17, 24, 1);
    // sala da lâmpada
    R(g, navy, 8, 8, 16, 9);
    const lit = !!o.lit;
    R(g, lit ? '#fff5c0' : '#8fb2c8', 10, 9, 12, 7);
    if (lit) { R(g, '#ffffff', 13, 10, 6, 5); }
    R(g, navy, 15, 9, 2, 7);
    // cúpula
    for (let r = 0; r < 8; r++) { const hw = 11 - Math.round(r * 1.1); R(g, terra, 16 - hw, r + 1, hw * 2, 1); }
    R(g, '#a34e2c', 6, 8, 20, 1); R(g, '#f4d35e', 15, 0, 2, 2);
  });

  def('sorveteria', 64, 48, 4, 2, (g) => {
    const navy = '#1d3557', cream = '#f6ecd9', terra = '#c8643c';
    // sorvete gigante no telhado
    R(g, '#e8b46a', 28, 6, 8, 8);
    for (let y = 0; y < 8; y++) { const w = 8 - Math.floor(y / 2) * 2; R(g, '#d19a52', 32 - w / 2, 6 + y, w, 1); }
    disc(g, '#f28fb1', 32, 4, 4); disc(g, '#ffe3ec', 31, 3, 2); P(g, '#e8564e', 34, 1);
    // corpo
    R(g, cream, 3, 22, 58, 26); R(g, '#d8ccb4', 3, 44, 58, 4);
    R(g, terra, 3, 38, 58, 6); for (let x = 3; x < 61; x += 6) R(g, '#a34e2c', x, 38, 1, 6);
    // toldo
    for (let x = 0; x < 64; x += 8) {
      R(g, navy, x, 14, 4, 8); R(g, '#ffffff', x + 4, 14, 4, 8);
      R(g, navy, x, 22, 4, 2); R(g, '#ffffff', x + 4, 22, 4, 2);
      P(g, navy, x + 1, 24); P(g, '#ffffff', x + 5, 24);
    }
    R(g, '#0b1a2e', 0, 13, 64, 1);
    // placa
    R(g, navy, 14, 25, 36, 8); R(g, '#f4d35e', 14, 25, 36, 1); R(g, '#f4d35e', 14, 32, 36, 1);
    text(g, 'CHIQUINHO', 16, 27, '#ffffff', 1);
    // balcão/janela
    R(g, '#1b2a42', 8, 34, 14, 4); R(g, '#9fd3ee', 40, 34, 14, 4);
    // cones na vitrine
    for (const x of [10, 14, 18]) { R(g, '#e8b46a', x, 35, 2, 3); disc(g, ['#f28fb1', '#fff0b8', '#9fd3ee'][(x - 10) / 4], x + 1, 34, 1); }
  });

  def('busto', 32, 64, 2, 2, (g) => {
    // pedestal
    R(g, '#8f8f98', 2, 56, 28, 8); R(g, '#b5b5be', 2, 56, 28, 2);
    R(g, '#a4a4ad', 5, 50, 22, 7); R(g, '#c4c4cc', 5, 50, 22, 1);
    R(g, '#b5b5be', 8, 28, 16, 23); R(g, '#d0d0d8', 8, 28, 3, 23); R(g, '#8f8f98', 21, 28, 3, 23);
    R(g, '#6f6f78', 11, 38, 10, 6); R(g, '#c8b273', 12, 39, 8, 1); R(g, '#c8b273', 12, 41, 8, 1); R(g, '#c8b273', 12, 43, 5, 1);
    R(g, '#c4c4cc', 6, 26, 20, 3);
    // busto em bronze esverdeado
    R(g, '#5d8a7a', 8, 18, 16, 8); R(g, '#7aa896', 8, 18, 16, 2); R(g, '#476b5e', 8, 25, 16, 1);
    P(g, '#c8b273', 12, 21); P(g, '#c8b273', 12, 23); P(g, '#c8b273', 19, 21); P(g, '#c8b273', 19, 23);
    R(g, '#c8b273', 9, 19, 3, 2); R(g, '#c8b273', 20, 19, 3, 2);
    R(g, '#6f9c8a', 13, 11, 6, 8); R(g, '#8abaa6', 13, 11, 2, 8);
    R(g, '#476b5e', 14, 15, 4, 1); // bigode
    P(g, '#2b3d36', 14, 13); P(g, '#2b3d36', 17, 13);
    // quepe
    R(g, '#2f5148', 11, 6, 10, 5); R(g, '#476b5e', 11, 6, 10, 1); R(g, '#c8b273', 11, 10, 10, 1); P(g, '#e0cc87', 15, 8); P(g, '#e0cc87', 16, 8);
    R(g, '#1f3a32', 12, 11, 8, 1);
  });

  def('letreiro', 96, 24, 6, 1, (g) => {
    R(g, '#8f8f98', 2, 19, 92, 5); R(g, '#b5b5be', 2, 19, 92, 1);
    const str = 'JOAO PESSOA'; let x = 4;
    const cols = ['#f6ecd9', '#f4d35e', '#f28f5f'];
    let i = 0;
    for (const ch of str) {
      if (ch !== ' ') {
        text(g, ch, x + 1, 5, '#1d3557', 2);
        text(g, ch, x, 4, cols[i % 3], 2);
        i++;
      }
      x += 8;
    }
    // til no Ã
    R(g, '#f6ecd9', 21, 1, 3, 1); R(g, '#1d3557', 22, 2, 3, 1);
  });

  def('placaRua', 56, 26, 1, 1, (g) => {
    R(g, '#6b4226', 26, 10, 4, 16); R(g, '#8a5a34', 26, 10, 1, 16);
    R(g, '#ffffff', 0, 0, 56, 12); R(g, '#2f5d46', 1, 1, 54, 10);
    text(g, 'RUA DA AURORA', 2, 3, '#ffffff', 1);
  });

  def('placaViagens', 64, 48, 2, 1, (g) => {
    R(g, '#6b4226', 30, 4, 4, 44); R(g, '#8a5a34', 30, 4, 1, 44);
    P(g, '#f4d35e', 31, 2); P(g, '#f4d35e', 32, 3);
    const boards = [['CHILE', '#2c4a7a', 1], ['JALAPAO', '#d9a441', 0], ['NATAL', '#c8643c', 1], ['RECIFE', '#2f5d46', 0], ['RIO', '#8a4a6a', 1]];
    boards.forEach(([t, col, right], i) => {
      const w = textW(t) + 8, y = 6 + i * 8;
      const x = right ? 32 : 32 - w;
      R(g, col, x, y, w, 7);
      R(g, '#ffffff33', x, y, w, 1);
      if (right) { for (let k = 0; k < 4; k++) R(g, col, x + w + k, y + k, 1, 7 - k * 2); }
      else { for (let k = 0; k < 4; k++) R(g, col, x - 1 - k, y + k, 1, 7 - k * 2); }
      text(g, t, right ? x + 3 : x + 5, y + 1, '#ffffff', 1);
    });
  });

  def('portao', 32, 26, 2, 1, (g, o) => {
    const wood = '#8a5a34', dark = '#6b4226';
    R(g, dark, 0, 2, 4, 24); R(g, dark, 28, 2, 4, 24); R(g, '#a77248', 0, 2, 1, 24);
    if (!o.open) {
      for (let x = 4; x < 28; x += 4) { R(g, wood, x, 6, 3, 20); R(g, dark, x + 3, 6, 1, 20); }
      R(g, dark, 4, 10, 24, 2); R(g, dark, 4, 20, 24, 2);
      P(g, '#e8564e', 14, 15); P(g, '#e8564e', 17, 15); R(g, '#e8564e', 13, 16, 6, 1); R(g, '#e8564e', 14, 17, 4, 1); R(g, '#e8564e', 15, 18, 2, 1);
    } else {
      R(g, wood, 4, 6, 3, 20); R(g, wood, 25, 6, 3, 20);
    }
    R(g, '#f4d35e', 0, 0, 4, 2); R(g, '#f4d35e', 28, 0, 4, 2);
  });

  def('carro', 36, 22, 2, 1, (g) => {
    const navy = '#2c4a7a';
    R(g, '#00000030', 2, 19, 32, 3);
    R(g, navy, 2, 9, 32, 9); R(g, '#3d62a0', 2, 9, 32, 2);
    R(g, navy, 8, 3, 20, 7); R(g, '#3d62a0', 8, 3, 20, 1);
    R(g, '#9fd3ee', 10, 4, 7, 5); R(g, '#9fd3ee', 18, 4, 8, 5); R(g, navy, 17, 4, 1, 5);
    R(g, '#f4d35e', 31, 11, 3, 3); R(g, '#e8564e', 2, 11, 2, 3);
    R(g, '#1e3556', 2, 17, 32, 1);
    for (const wx of [9, 26]) { disc(g, '#1b1b22', wx, 18, 4); disc(g, '#8a8a96', wx, 18, 2); }
  });

  def('jipe', 36, 26, 2, 1, (g) => {
    const body = '#3b404b', top = '#555b68';
    R(g, '#00000030', 2, 23, 32, 3);
    R(g, body, 2, 13, 32, 9); R(g, top, 2, 13, 32, 2);
    R(g, body, 8, 7, 20, 7); R(g, top, 8, 7, 20, 1);
    R(g, '#9fd3ee', 10, 8, 7, 5); R(g, '#9fd3ee', 18, 8, 8, 5); R(g, body, 17, 8, 1, 5);
    R(g, '#2a2c33', 8, 5, 20, 2);                                   // bagageiro
    R(g, '#1b1b22', 11, 2, 7, 4); R(g, '#1b1b22', 19, 3, 6, 3);     // malas no teto
    R(g, '#f4d35e', 31, 15, 3, 3); R(g, '#e8564e', 2, 15, 2, 3);
    R(g, '#c8643c', 2, 20, 32, 2);                                  // poeira vermelha do Jalapão
    for (const wx of [9, 26]) { disc(g, '#1b1b22', wx, 22, 4); disc(g, '#8a8a96', wx, 22, 2); }
  });

  def('fervedouro', 28, 18, 2, 0, (g, o) => {
    const ell = (col, cx, cy, rx, ry) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) R(g, col, cx + x, cy + y, 1, 1); };
    ell('#e8d3a0', 14, 9, 13, 8); ell('#cdb27a', 14, 10, 12, 7);
    ell(o.done ? '#7fd6e0' : '#3fb6c9', 14, 9, 10, 6);
    ell(o.done ? '#b7efe9' : '#8fe0e0', 14, 9, 6, 3);
    R(g, '#ffffff', 10, 8, 1, 1); R(g, '#ffffff', 17, 10, 1, 1); R(g, '#ffffff', 13, 7, 1, 1);
  });

  def('cristo', 48, 72, 3, 1, (g) => {
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(4, 69, 40, 3);
    // degraus de granito
    R(g, '#8f897d', 3, 66, 42, 5); R(g, '#b9b2a5', 3, 66, 42, 2); R(g, '#a39c8f', 3, 69, 42, 2);
    R(g, '#9e988b', 7, 61, 34, 6); R(g, '#cfc8ba', 7, 61, 34, 2);
    // pedestal
    R(g, '#c9c2b3', 15, 42, 18, 20); R(g, '#e1dccf', 15, 42, 6, 20); R(g, '#a8a193', 29, 42, 4, 20);
    R(g, '#e1dccf', 13, 40, 22, 3); R(g, '#a8a193', 13, 42, 22, 1); R(g, '#b3ac9d', 19, 50, 10, 1); R(g, '#b3ac9d', 19, 56, 10, 1);
    // túnica
    for (let y = 20; y <= 40; y++) {
      const w = 4 + Math.floor((y - 20) * 0.19);
      R(g, '#f1efe5', 24 - w, y, w, 1); R(g, '#d3d0c2', 24, y, w, 1);
    }
    R(g, '#ffffff', 21, 23, 1, 14); R(g, '#c3bfb0', 25, 26, 1, 14); R(g, '#c3bfb0', 27, 30, 1, 10);
    // braços abertos
    line(g, '#f1efe5', 22, 20, 3, 22, 4); line(g, '#d3d0c2', 26, 20, 45, 22, 4);
    R(g, '#ffffff', 5, 19, 14, 1); R(g, '#c3bfb0', 27, 23, 16, 1);
    R(g, '#f1efe5', 0, 19, 3, 5); R(g, '#d3d0c2', 45, 19, 3, 5);
    // pescoço e cabeça
    R(g, '#e6e3d7', 22, 13, 4, 5); disc(g, '#f1efe5', 24, 10, 5);
    R(g, '#d3d0c2', 27, 8, 2, 5); R(g, '#b9b5a6', 20, 6, 8, 2); R(g, '#b9b5a6', 23, 12, 3, 1);
    P(g, '#ffffff', 22, 7); P(g, '#ffffff', 6, 19);
  });

  def('placaRio', 52, 30, 3, 1, (g) => {
    R(g, '#6b4226', 10, 14, 3, 16); R(g, '#6b4226', 39, 14, 3, 16); R(g, '#8a5a34', 10, 14, 1, 16); R(g, '#8a5a34', 39, 14, 1, 16);
    R(g, '#14213d', 0, 0, 52, 16); R(g, '#f6ecd9', 1, 1, 50, 14);
    text(g, 'I', 5, 5, '#14213d', 2);
    const hc = '#d94a3d', rows = ['01010', '11111', '11111', '01110', '00100'];
    rows.forEach((r, y) => { for (let x = 0; x < 5; x++) if (r[x] === '1') R(g, hc, 14 + x * 2, 5 + y * 2, 2, 2); });
    text(g, 'RIO', 28, 5, '#14213d', 2);
  });

  def('boia', 14, 12, 1, 0, (g) => {
    const ell = (col, cx, cy, rx, ry) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) R(g, col, cx + x, cy + y, 1, 1); };
    ell('#d94a3d', 7, 6, 6, 4); g.clearRect(5, 5, 4, 2);
    R(g, '#ffffff', 3, 4, 2, 2); R(g, '#ffffff', 9, 7, 2, 2); R(g, '#ffffff', 10, 3, 1, 1);
  });

  def('banco', 26, 14, 2, 0, (g) => {
    R(g, '#8a5a34', 1, 3, 24, 3); R(g, '#a77248', 1, 3, 24, 1);
    R(g, '#8a5a34', 1, 7, 24, 3); R(g, '#6b4226', 2, 10, 2, 3); R(g, '#6b4226', 22, 10, 2, 3);
  });

  def('banquinho', 8, 10, 1, 0, (g) => { R(g, '#c8643c', 0, 2, 8, 3); R(g, '#a34e2c', 1, 5, 1, 5); R(g, '#a34e2c', 6, 5, 1, 5); R(g, '#e07a4f', 0, 2, 8, 1); });

  def('guardasol', 22, 26, 1, 0, (g, o) => {
    const a = o.a || '#2f5d46', b = '#f6ecd9';
    R(g, '#6b4226', 10, 10, 2, 16);
    for (let r = 0; r < 9; r++) {
      const hw = 3 + r; for (let x = -hw; x <= hw; x++) R(g, (Math.floor((x + 12) / 3) % 2) ? a : b, 11 + x, r, 1, 1);
    }
  });

  def('barco', 34, 16, 2, 0, (g) => {
    R(g, '#2c4a7a', 2, 6, 30, 7); R(g, '#3d62a0', 2, 6, 30, 1);
    for (let i = 0; i < 4; i++) R(g, '#2c4a7a', 2 + i, 12 + 0, 30 - i * 2, 1);
    R(g, '#f6ecd9', 4, 8, 26, 1); R(g, '#c8643c', 4, 10, 26, 1);
    R(g, '#6b4226', 16, 0, 2, 7); R(g, '#f6ecd9', 18, 1, 8, 5);
  });

  /* ---- Praia de Tabatinga 2: cadeira listrada, canga e veleiro ---- */
  def('cadeira', 16, 20, 1, 1, (g) => {
    const B = '#2c5aa0', W = '#f6ecd9';
    R(g, '#6b4226', 2, 15, 2, 5); R(g, '#6b4226', 12, 15, 2, 5);          // pés
    for (let i = 0; i < 6; i++) { R(g, i % 2 ? W : B, 3 + i * 2, 1 + (i === 0 || i === 5 ? 1 : 0), 2, 9 - (i === 0 || i === 5 ? 1 : 0)); }   // encosto listrado
    R(g, '#1d3557', 3, 1, 10, 1);
    R(g, '#6b4226', 2, 5, 1, 8); R(g, '#6b4226', 13, 5, 1, 8);            // braços
    for (let i = 0; i < 6; i++) R(g, i % 2 ? W : B, 3 + i * 2, 10, 2, 5);  // assento listrado
    R(g, '#1d3557', 3, 14, 10, 1);
  });
  def('canga', 32, 16, 2, 0, (g) => {
    R(g, '#2c5aa0', 1, 1, 30, 14); R(g, '#f6ecd9', 1, 1, 30, 2); R(g, '#f6ecd9', 1, 13, 30, 2);
    for (let i = 0; i < 7; i++) R(g, '#f6ecd9', 3 + i * 4, 4, 2, 8);
    for (let i = 0; i < 8; i++) { R(g, '#f6ecd9', 1 + i * 4, 0, 1, 1); R(g, '#f6ecd9', 2 + i * 4, 15, 1, 1); }
    R(g, '#00000022', 1, 14, 30, 1);
  });
  def('veleiro', 58, 50, 4, 0, (g, o) => {
    const B = '#2c5aa0', W = '#f6ecd9';
    if (!o.front) {
      R(g, '#6b4226', 36, 0, 2, 38);                                  // mastro
      R(g, '#e0525e', 38, 1, 5, 3); R(g, '#b3303d', 38, 3, 5, 1);     // bandeirinha
      for (let y = 6; y < 36; y++) { const w = Math.min(33, Math.round((y - 6) * 0.95)); for (let x = 0; x < w; x++) R(g, Math.floor(x / 4) % 2 ? W : B, 35 - x, y, 1, 1); }  // vela grande
      for (let y = 12; y < 36; y++) { const w = Math.min(17, Math.round((y - 12) * 0.7)); for (let x = 0; x < w; x++) R(g, Math.floor(x / 3) % 2 ? B : W, 39 + x, y, 1, 1); }   // vela menor
      R(g, '#8a5a35', 2, 36, 54, 2);                                  // convés
    }
    // casco
    for (let y = 0; y < 9; y++) {
      const ins = y < 2 ? 0 : Math.round((y - 1) * 0.9);
      const x0 = 2 + ins, x1 = 54 - Math.round(ins * 0.6) + (y < 3 ? 2 : 0);
      if (o.front && y < 1) continue;
      R(g, y === 0 ? '#3d62a0' : B, x0, 38 + y - (o.front ? 0 : 0), x1 - x0, 1);
    }
    if (o.front) return;
    R(g, W, 5, 41, 48, 1); R(g, '#c8643c', 8, 43, 42, 1);
    R(g, '#2c5aa0', 55, 38, 2, 2); R(g, '#3d62a0', 55, 38, 2, 1);      // proa
    R(g, '#1d3557', 6, 47, 44, 1);
  });

  def('vaso', 14, 16, 1, 0, (g, o) => {
    R(g, '#c8643c', 2, 9, 10, 6); R(g, '#e07a4f', 1, 8, 12, 2); R(g, '#a34e2c', 3, 14, 8, 1); R(g, '#8a3f22', 2, 9, 1, 5);
    R(g, '#5a3a22', 3, 8, 8, 1);
    if (o.bloom) {
      line(g, '#4f9a3d', 7, 8, 7, 2); line(g, '#4f9a3d', 7, 6, 4, 4); line(g, '#4f9a3d', 7, 6, 10, 4);
      disc(g, '#f28fb1', 7, 2, 2); P(g, '#f4d35e', 7, 2);
      disc(g, '#6aa9ff', 4, 4, 1); disc(g, '#f4d35e', 10, 4, 1);
    } else {
      line(g, '#8a7a4f', 7, 8, 6, 4); P(g, '#8a7a4f', 5, 4); P(g, '#8a7a4f', 8, 5);
    }
  });

  def('duna', 48, 28, 3, 1, (g) => {
    for (let y = 0; y < 28; y++) {
      const t = y / 27; const hw = Math.round(8 + 15 * Math.sin(t * 1.5));
      R(g, '#e0985a', 24 - hw, y + 0, hw * 2, 1);
    }
    for (let y = 8; y < 28; y++) R(g, '#c9783f', 24, y, 22 - Math.round((y - 8) * 0.2), 1);
    R(g, '#f2bc84', 16, 6, 8, 1); R(g, '#f2bc84', 12, 10, 8, 1);
    R(g, '#b86a35', 4, 26, 40, 2);
  });

  def('falesia', 48, 40, 3, 2, (g) => {
    const r = rng(5);
    const cols = ['#f2e7d4', '#e9b07a', '#f2e7d4', '#d98c55', '#e5a46c', '#c8703f'];
    let hs = [];
    for (let x = 0; x < 48; x++) { const edge = Math.min(x, 47 - x); hs[x] = 7 + Math.min(edge * 1.2, 22) + ((r() * 5) | 0); }
    for (let k = 0; k < 3; k++) hs = hs.map((v, i) => Math.round(((hs[i - 1] || v) + v + (hs[i + 1] || v)) / 3));
    for (let x = 0; x < 48; x++) {
      const h = Math.min(37, hs[x]);
      for (let y = 40 - h; y < 40; y++) {
        const band = Math.floor((39 - y + (x % 7 < 3 ? 1 : 0)) / 6) % cols.length;
        R(g, cols[band], x, y, 1, 1);
        if (x > 33) R(g, '#00000026', x, y, 1, 1);
      }
      R(g, '#4aa855', x, 40 - h, 1, 2); if (x % 3 === 0) R(g, '#2f7d3c', x, 40 - h + 1, 1, 1);
    }
    for (let i = 0; i < 6; i++) R(g, '#b9632f', 4 + ((r() * 38) | 0), 22 + ((r() * 14) | 0), 3, 1);
    R(g, '#00000030', 0, 38, 48, 2);
  });

  def('vitrine', 10, 10, 1, 0, () => {});

  /* ---------- Itens ---------- */
  def('coracao', 12, 11, 1, 0, (g, o) => {
    const c1 = o.gold ? '#f4b942' : '#e8404f', c2 = o.gold ? '#ffe08a' : '#ff8f9a', c3 = o.gold ? '#c98a1e' : '#a62032';
    const rows = ['.xx..xx.', 'xxxxxxxx', 'xxxxxxxx', 'xxxxxxxx', '.xxxxxx.', '..xxxx..', '...xx...'];
    rows.forEach((r, y) => { for (let x = 0; x < 8; x++) if (r[x] === 'x') P(g, c1, x + 2, y + 1); });
    P(g, c2, 3, 2); P(g, c2, 4, 2); P(g, c2, 3, 3);
    P(g, c3, 8, 4); P(g, c3, 7, 5); P(g, c3, 6, 6); P(g, c3, 6, 7);
  });
  def('concha', 12, 12, 1, 0, (g) => {
    R(g, '#f6d7c3', 2, 3, 8, 6); R(g, '#f6d7c3', 3, 2, 6, 1); R(g, '#e8b9a0', 3, 9, 6, 1);
    for (const x of [4, 6, 8]) R(g, '#e0a98c', x, 3, 1, 6);
    R(g, '#ffffff', 3, 3, 2, 1);
  });
  def('cenoura', 10, 14, 1, 0, (g) => {
    R(g, '#4f9a3d', 4, 0, 1, 4); R(g, '#69b04c', 3, 1, 1, 3); R(g, '#69b04c', 5, 1, 1, 3);
    R(g, '#f28f3b', 3, 4, 4, 3); R(g, '#f28f3b', 4, 7, 2, 4); R(g, '#f28f3b', 4, 11, 1, 2);
    P(g, '#c8703f', 4, 6); P(g, '#c8703f', 5, 9); P(g, '#ffb870', 3, 5);
  });
  def('sombrinha', 16, 16, 1, 0, (g) => {
    const cols = ['#e8404f', '#f4d35e', '#2f5d46', '#2c7ab5', '#f28fb1'];
    for (let r = 0; r < 7; r++) {
      const hw = 2 + r; for (let x = -hw; x <= hw; x++) R(g, cols[Math.floor((x + 12) / 2) % cols.length], 8 + x, 1 + r, 1, 1);
    }
    R(g, '#6b4226', 8, 7, 1, 8); P(g, '#6b4226', 7, 14);
  });

  /* ---------- Personagens ---------- */
  const CHARS = {}; // cache de frames
  const SKIN = { junior: '#c98c64', deivid: '#d29d76' };
  function person(st, dir, f) {
    const [c, g] = mk(16, 24);
    const tall = !!st.tall;
    const legSkin = tall ? 3 : 2;
    const shoeY = 22, legsY = 22 - legSkin, shortsY = legsY - 3, torsoY = shortsY - 6, headY = torsoY - 8;
    const skin = st.skin, skinD = st.skinD || '#00000022';
    const walk = (f === 1 || f === 3);
    const bob = walk ? -1 : 0;
    const step = f === 1 ? 1 : f === 3 ? -1 : 0;
    const beardC = st.beardC || '#1b1517';
    const side = dir === 2;
    const back = dir === 1;

    // pernas
    const dressy = !!st.dress;
    const legC = skin;
    function leg(x, lift, w, shoeW) {
      const top = dressy ? shortsY + 3 : shortsY + 3;
      R(g, legC, x, top, w, 22 - top - lift);
      R(g, st.shoe || '#3b2a22', x - (shoeW - w) / 2, 22 - lift, shoeW, 2);
    }
    if (side) {
      leg(6 + (step > 0 ? -1 : step < 0 ? 1 : 0), 0, 2, 3);
      leg(8 + (step > 0 ? 1 : step < 0 ? -1 : 0), 0, 2, 3);
    } else {
      leg(5, step > 0 ? 1 : 0, 2, 3);
      leg(9, step < 0 ? 1 : 0, 2, 3);
    }
    // calção/saia
    g.save(); g.translate(0, bob);
    if (dressy) {
      R(g, st.dressC, 3, shortsY - 1, 10, 5); R(g, st.dressC, 2, shortsY + 3, 12, 1);
      R(g, '#00000018', 3, shortsY + 3, 10, 1);
    } else {
      R(g, st.shorts, side ? 4 : 4, shortsY, 8, 3);
      R(g, '#00000018', 4, shortsY + 2, 8, 1);
      if (!side) { R(g, st.shorts, 5, shortsY + 3, 2, 1); R(g, st.shorts, 9, shortsY + 3, 2, 1); }
    }
    // tronco
    const shirt = st.shirt;
    if (side) R(g, shirt, 5, torsoY, 6, 6); else R(g, shirt, 4, torsoY, 8, 6);
    if (st.stripes && !side) for (let x = 5; x < 12; x += 2) R(g, st.stripes, x, torsoY, 1, 6);
    if (st.stripes && side) for (let x = 6; x < 11; x += 2) R(g, st.stripes, x, torsoY, 1, 6);
    // decote em V (camisa aberta)
    if (st.open && dir === 0) {
      R(g, skin, 7, torsoY, 2, 2); R(g, skin, 6, torsoY + 1, 4, 1); R(g, skin, 7, torsoY + 2, 2, 2);
      R(g, shirt, 7, torsoY + 4, 2, 1);
      P(g, '#d6d6de', 6, torsoY); P(g, '#d6d6de', 7, torsoY + 1); P(g, '#d6d6de', 8, torsoY + 1); P(g, '#d6d6de', 9, torsoY);
    }
    if (st.open && side) { R(g, skin, 5, torsoY, 1, 3); }
    if (st.print && !back) { P(g, '#1b1517', 5, torsoY + 3); P(g, '#1b1517', 10, torsoY + 4); P(g, '#1b1517', 11, torsoY + 2); P(g, '#1b1517', 4, torsoY + 5); }
    if (st.pearls && dir === 0) { P(g, '#ffffff', 6, torsoY); P(g, '#ffffff', 7, torsoY + 1); P(g, '#ffffff', 8, torsoY + 1); P(g, '#ffffff', 9, torsoY); }
    if (st.buttons && dir === 0) { P(g, '#8a6a4a', 8, torsoY + 2); P(g, '#8a6a4a', 8, torsoY + 4); }
    // braços
    const sw = walk ? (f === 1 ? 1 : -1) : 0;
    if (side) {
      const ax = 7 + sw;
      R(g, shirt, ax, torsoY + 1, 2, 2); R(g, skin, ax, torsoY + 3, 2, 2);
      if (st.watch) R(g, '#3b2a22', ax, torsoY + 4, 2, 1);
    } else {
      R(g, shirt, 3, torsoY + 1 + sw, 1, 2); R(g, skin, 3, torsoY + 3 + sw, 1, 2);
      R(g, shirt, 12, torsoY + 1 - sw, 1, 2); R(g, skin, 12, torsoY + 3 - sw, 1, 2);
      if (st.watch) P(g, '#3b2a22', 3, torsoY + 4 + sw);
    }
    // cabeça
    const hx = 4, hy = headY;
    if (side) {
      R(g, skin, 4, hy, 8, 8);
    } else {
      R(g, skin, hx, hy, 8, 8);
      R(g, skin, 3, hy + 4, 1, 2); R(g, skin, 12, hy + 4, 1, 2); // orelhas
    }
    if (st.earring && dir !== 1) { if (side) P(g, '#16161c', 8, hy + 6); else P(g, '#16161c', 12, hy + 6); }
    const hairC = st.hairC || '#1f1a1d';
    // cabelo
    if (st.hair === 'shaved') {
      const stub = '#6e4f42';
      if (back) { R(g, skin, 4, hy, 8, 6); R(g, stub, 5, hy, 6, 1); R(g, stub, 4, hy + 1, 8, 2); R(g, '#7e5d4e', 6, hy + 1, 3, 1); }
      else if (side) { R(g, stub, 4, hy, 8, 1); R(g, stub, 8, hy + 1, 4, 3); R(g, '#7a625b', 5, hy, 4, 1); }
      else { R(g, stub, 4, hy, 8, 1); R(g, stub, 4, hy + 1, 1, 2); R(g, stub, 11, hy + 1, 1, 2); R(g, '#7a625b', 6, hy, 4, 1); }
    } else if (st.hair === 'quiff') {
      if (back) { R(g, hairC, 4, hy - 1, 8, 6); R(g, hairC, 5, hy - 2, 6, 1); R(g, '#4a3a36', 4, hy + 4, 1, 2); R(g, '#4a3a36', 11, hy + 4, 1, 2); }
      else if (side) { R(g, hairC, 5, hy - 2, 6, 1); R(g, hairC, 4, hy - 1, 8, 3); R(g, hairC, 8, hy + 2, 4, 3); P(g, '#4a3a36', 4, hy + 2); }
      else { R(g, hairC, 5, hy - 2, 6, 1); R(g, hairC, 4, hy - 1, 8, 2); R(g, '#3f3438', 6, hy - 2, 3, 1); R(g, '#3f3438', 5, hy - 1, 2, 1); R(g, hairC, 4, hy + 1, 2, 1); R(g, hairC, 10, hy + 1, 2, 1); P(g, '#4a3a36', 4, hy + 2); P(g, '#4a3a36', 11, hy + 2); P(g, '#4a3a36', 4, hy + 3); P(g, '#4a3a36', 11, hy + 3); }
    } else if (st.hair === 'short') {
      if (back) R(g, hairC, 4, hy - 1, 8, 6);
      else if (side) { R(g, hairC, 4, hy - 1, 8, 3); R(g, hairC, 8, hy + 2, 4, 3); }
      else { R(g, hairC, 4, hy - 1, 8, 3); R(g, hairC, 4, hy + 2, 1, 2); R(g, hairC, 11, hy + 2, 1, 2); }
    } else if (st.hair === 'long') {
      if (back) R(g, hairC, 3, hy - 1, 10, 10);
      else if (side) { R(g, hairC, 4, hy - 1, 8, 3); R(g, hairC, 7, hy + 2, 5, 8); }
      else { R(g, hairC, 4, hy - 1, 8, 3); R(g, hairC, 3, hy + 1, 2, 8); R(g, hairC, 11, hy + 1, 2, 8); }
    } else if (st.hair === 'gray') {
      const gc = '#e4e4ea';
      if (back) R(g, gc, 4, hy - 1, 8, 6);
      else if (side) { R(g, gc, 4, hy - 1, 8, 3); R(g, gc, 8, hy + 2, 4, 3); }
      else { R(g, gc, 4, hy - 1, 8, 3); R(g, gc, 4, hy + 2, 1, 2); R(g, gc, 11, hy + 2, 1, 2); }
    }
    if (st.hat) { // chapéu de palha / boné
      R(g, st.hat, 2, hy - 1, 12, 2); R(g, st.hat, 4, hy - 3, 8, 3); R(g, st.hatBand || '#c8643c', 4, hy - 1, 8, 1);
    }
    if (st.bandana) { R(g, st.bandana, 3, hy - 1, 10, 2); P(g, st.bandana, 13, hy); P(g, st.bandana, 14, hy + 1); }
    // rosto
    const brow = (st.hair === 'shaved' || st.hair === 'quiff');
    if (dir === 0) {
      const ey = hy + 3;
      if (brow) { R(g, '#1b1517', 5, hy + 1, 2, 1); R(g, '#1b1517', 9, hy + 1, 2, 1); }
      P(g, '#1b1517', 6, ey); P(g, '#1b1517', 9, ey);
      if (st.blush) { P(g, '#f0a0a0', 4, hy + 6); P(g, '#f0a0a0', 11, hy + 6); }
      if (st.beard) {
        R(g, beardC, 4, hy + 5, 1, 3); R(g, beardC, 11, hy + 5, 1, 3);   // costeletas
        R(g, beardC, 5, hy + 5, 6, 1);                                    // bigode
        R(g, beardC, 5, hy + 6, 1, 1); R(g, beardC, 10, hy + 6, 1, 1);
        R(g, '#ffffff', 6, hy + 6, 4, 1);                                 // sorriso
        R(g, beardC, 5, hy + 7, 6, 1);                                    // queixo
        P(g, skin, 4, hy + 7); P(g, skin, 11, hy + 7);
      } else {
        R(g, '#b04a4a', 7, hy + 6, 2, 1); P(g, '#b04a4a', 6, hy + 5); P(g, '#b04a4a', 9, hy + 5);
      }
    } else if (dir === 2) {
      const ey = hy + 3;
      if (brow) R(g, '#1b1517', 4, hy + 1, 3, 1);
      P(g, '#1b1517', 5, ey);
      P(g, skin, 3, hy + 5);                                              // nariz
      if (st.beard) {
        R(g, beardC, 5, hy + 5, 4, 1); R(g, beardC, 5, hy + 6, 5, 1); R(g, beardC, 5, hy + 7, 5, 1);
        P(g, '#ffffff', 4, hy + 6); P(g, beardC, 4, hy + 7); P(g, beardC, 8, hy + 4);
      } else { P(g, '#b04a4a', 4, hy + 6); P(g, '#b04a4a', 5, hy + 6); }
    } else if (dir === 1) {
      if (st.beard) { R(g, beardC, 4, hy + 6, 1, 2); R(g, beardC, 11, hy + 6, 1, 2); }
    }
    if (st.chain && dir === 0) { P(g, '#d6d6de', 6, hy + 8); P(g, '#d6d6de', 9, hy + 8); }
    g.restore();
    return c;
  }
  function flip(c) { const [o, g] = mk(c.width, c.height); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return o; }
  function personFrames(key, st) {
    if (CHARS[key]) return CHARS[key];
    const F = [[], [], [], []];
    for (let d = 0; d < 3; d++) for (let f = 0; f < 4; f++) F[d][f] = person(st, d, f);
    F[3] = F[2].map(flip);
    CHARS[key] = F;
    return F;
  }
  const STYLES = {
    junior: { tall: true, skin: SKIN.junior, hair: 'shaved', beard: true, earring: true, shirt: '#f6f2e8', print: true, open: true, shorts: '#ece8cc', chain: true, shoe: '#d8ccb4' },
    deivid: { tall: false, skin: SKIN.deivid, hair: 'quiff', beard: true, shirt: '#efe4cc', stripes: '#d6c8a4', shorts: '#4f5a3a', pearls: true, buttons: true, watch: true, shoe: '#d8ccb4' },
    chico: { tall: false, skin: '#b87f58', hair: 'gray', beard: false, shirt: '#ffffff', stripes: '#9fc3e6', shorts: '#2c4a7a', hat: '#f6ecd9', hatBand: '#2c4a7a' },
    aurora: { tall: false, skin: '#a9704c', hair: 'long', hairC: '#2b1d1a', dress: true, dressC: '#e8404f', shirt: '#f4d35e', shorts: '#e8404f', blush: true, bandana: '#2f5d46' },
    lala: { tall: false, skin: '#e0b090', hair: 'long', hairC: '#c8703f', dress: true, dressC: '#2f5d46', shirt: '#f6ecd9', shorts: '#2f5d46', blush: true },
    celiane: { tall: false, skin: '#b98560', hair: 'long', hairC: '#4a2f26', dress: true, dressC: '#7a4a8c', shirt: '#f6e9d9', shorts: '#7a4a8c', blush: true },
    cleide: { tall: false, skin: '#c99872', hair: 'gray', dress: true, dressC: '#8a4a6a', shirt: '#f28fb1', shorts: '#8a4a6a', blush: true },
    marcos: { tall: true, skin: '#b9784f', hair: 'short', hairC: '#2a2420', beard: true, beardC: '#3a2e2a', shirt: '#2c5aa0', shorts: '#f6ecd9', hat: '#f6ecd9', hatBand: '#2c5aa0' },
    ze: { tall: true, skin: '#a9704c', hair: 'short', hairC: '#3a2a22', beard: true, beardC: '#4a3a36', shirt: '#d9a441', shorts: '#6b4a2f', hat: '#d9b66a', hatBand: '#6b4226' },
    albano: { tall: true, skin: '#c99872', hair: 'gray', beard: true, beardC: '#e4e4ea', shirt: '#2c4a7a', stripes: '#f6f2e8', shorts: '#1d3557', hat: '#1d3557', hatBand: '#f4d35e' }
  };

  function personSprite(name, dir, frame) { return personFrames(name, STYLES[name])[dir][frame]; }

  /* gatos, boneco de neve, abraço */
  function catSprite(kind, frame) {
    const key = 'cat' + kind + frame; if (CHARS[key]) return CHARS[key];
    const [c, g] = mk(14, 14);
    const tail = frame ? 1 : 0;
    if (kind === 'niko') {
      const b = '#a98a62', d = '#5b4630', l = '#cfb68a';
      R(g, b, 3, 6, 8, 7); R(g, l, 5, 10, 4, 3);
      R(g, b, 3, 2, 8, 6); P(g, b, 3, 1); P(g, b, 4, 0); P(g, b, 10, 1); P(g, b, 9, 0);
      R(g, d, 3, 1, 1, 1); R(g, d, 10, 1, 1, 1);
      R(g, d, 5, 2, 1, 2); R(g, d, 8, 2, 1, 2); R(g, d, 7, 2, 0, 0);
      R(g, d, 3, 8, 2, 1); R(g, d, 9, 8, 2, 1); R(g, d, 3, 10, 2, 1); R(g, d, 9, 10, 2, 1);
      R(g, '#f2d13a', 4, 4, 2, 2); R(g, '#f2d13a', 8, 4, 2, 2); P(g, '#1b1517', 5, 4); P(g, '#1b1517', 9, 4);
      P(g, '#e89aa4', 6, 6); P(g, '#e89aa4', 7, 6);
      R(g, b, 11, 9 - tail, 2, 4); R(g, d, 12, 8 - tail, 1, 3);
    } else {
      const w = '#f4f1ea', br = '#a0663b', bl = '#2a2426';
      R(g, w, 3, 6, 8, 7); R(g, br, 3, 6, 4, 4);
      R(g, w, 3, 2, 8, 6); P(g, w, 3, 1); P(g, w, 4, 0); P(g, w, 10, 1); P(g, w, 9, 0);
      R(g, bl, 3, 1, 1, 1); R(g, bl, 3, 2, 4, 3); R(g, br, 8, 2, 3, 3);
      R(g, bl, 9, 8, 2, 4);
      P(g, '#1b1517', 5, 4); P(g, '#1b1517', 9, 4); P(g, '#5a9a5a', 4, 4); P(g, '#5a9a5a', 8, 4);
      P(g, '#e89aa4', 6, 6); P(g, '#e89aa4', 7, 6);
      R(g, bl, 11, 9 - tail, 2, 4);
    }
    CHARS[key] = c; return c;
  }
  function snowman(hasNose) {
    const key = 'snow' + hasNose; if (CHARS[key]) return CHARS[key];
    const [c, g] = mk(18, 26);
    disc(g, '#dbe8f2', 9, 20, 6); disc(g, '#ffffff', 8, 19, 5);
    disc(g, '#dbe8f2', 9, 11, 5); disc(g, '#ffffff', 8, 10, 4);
    R(g, '#c8643c', 5, 14, 9, 2); R(g, '#c8643c', 11, 15, 2, 5);
    P(g, '#1b1517', 7, 9); P(g, '#1b1517', 11, 9);
    P(g, '#1b1517', 8, 12); P(g, '#1b1517', 9, 12); P(g, '#1b1517', 10, 12);
    if (hasNose) { R(g, '#f28f3b', 9, 10, 4, 1); P(g, '#f28f3b', 13, 10); } else { P(g, '#7a7a82', 9, 10); }
    R(g, '#1d3557', 5, 3, 8, 3); R(g, '#1d3557', 3, 6, 12, 1); R(g, '#f4d35e', 5, 5, 8, 1);
    line(g, '#6b4226', 2, 17, 0, 14, 1); line(g, '#6b4226', 15, 17, 17, 14, 1);
    P(g, '#1b1517', 9, 18); P(g, '#1b1517', 9, 21);
    CHARS[key] = c; return c;
  }

  /* ---------- UI ícones ---------- */
  function iconHeart(gold) {
    const [c, g] = mk(12, 11);
    const rows = ['.xx..xx.', 'xxxxxxxx', 'xxxxxxxx', 'xxxxxxxx', '.xxxxxx.', '..xxxx..', '...xx...'];
    const c1 = gold ? '#f4b942' : '#e8404f';
    rows.forEach((r, y) => { for (let x = 0; x < 8; x++) if (r[x] === 'x') P(g, c1, x + 2, y + 2); });
    P(g, gold ? '#ffe08a' : '#ff8f9a', 3, 3); P(g, gold ? '#ffe08a' : '#ff8f9a', 4, 3);
    return c.toDataURL();
  }
  function iconStar() {
    const [c, g] = mk(12, 12);
    const col = '#8fd0ff', hi = '#ffffff';
    R(g, col, 5, 1, 2, 10); R(g, col, 1, 5, 10, 2); R(g, col, 3, 3, 6, 6);
    R(g, hi, 5, 4, 2, 4); R(g, hi, 4, 5, 4, 2);
    return c.toDataURL();
  }

  window.SPR = { TILE, mk, R, P, disc, line, rng, text, textW, TILES, DEFS, get, waterTile, wetEdges, personSprite, STYLES, catSprite, snowman, iconHeart, iconStar, flip };
})();
