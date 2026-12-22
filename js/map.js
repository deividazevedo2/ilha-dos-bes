/* Mapa da ilha: terreno, objetos, colisões e posições de moradores/itens. */
(function () {
  'use strict';
  const S = window.SPR;
  const TILE = 16, W = 48, H = 42;
  const T = { WATER: 0, SHALLOW: 1, RIVER: 2, SAND: 3, GRASS: 4, PATH: 5, PROM: 6, BRIDGE: 7, SNOW: 8, ORANGE: 9, SOIL: 10, STONE: 11, WALL: 12 };
  const isWater = t => t === T.WATER || t === T.SHALLOW || t === T.RIVER;

  const G = Array.from({ length: H }, () => Array(W).fill(T.WATER));
  const blocked = Array.from({ length: H }, () => Array(W).fill(false));
  const occ = Array.from({ length: H }, () => Array(W).fill(false));
  const objects = [];
  const rand = S.rng(20261221);

  function hash(x, y, s) { let h = (x * 374761393 + y * 668265263 + (s || 0) * 982451653) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function inb(x, y) { return x >= 0 && y >= 0 && x < W && y < H; }

  /* ----- ilha ----- */
  function dist(x, y) {
    const nx = (x + 0.5 - 24) / 21, ny = (y + 0.5 - 20) / 18;
    return nx * nx + ny * ny + (Math.sin(x * 0.9 + 1) + Math.cos(y * 0.8) + Math.sin((x - y) * 0.5)) * 0.018;
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = dist(x, y);
    if (d < 1) G[y][x] = d > 0.9 ? T.SAND : T.GRASS;
  }
  const isLand = (x, y) => inb(x, y) && !isWater(G[y][x]);
  function paint(type, x0, y0, x1, y1, opt) {
    opt = opt || {};
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!inb(x, y)) continue;
      const cur = G[y][x];
      if (!opt.force && isWater(cur)) continue;
      if (opt.skip && opt.skip.includes(cur)) continue;
      G[y][x] = type;
    }
  }

  /* ----- regiões ----- */
  paint(T.SAND, 8, 33, 40, 39);                       // praia sul
  paint(T.SAND, 36, 21, 45, 33);                      // Tabatinga
  paint(T.SNOW, 12, 5, 20, 11);                       // neve (Chile)
  for (let y = 5; y <= 11; y++) for (let x = 12; x <= 20; x++) { // cantos arredondados
    const dx = (x - 16) / 4.8, dy = (y - 8) / 3.9;
    if (dx * dx + dy * dy > 1.05 && G[y][x] === T.SNOW) G[y][x] = T.GRASS;
  }
  paint(T.ORANGE, 31, 7, 42, 17);                     // Jalapão
  for (let y = 7; y <= 17; y++) for (let x = 31; x <= 42; x++) {
    const dx = (x - 36.5) / 6.2, dy = (y - 12) / 5.4;
    if (dx * dx + dy * dy > 1.05 && G[y][x] === T.ORANGE) G[y][x] = T.GRASS;
  }
  paint(T.SOIL, 12, 25, 16, 27);                      // horta
  paint(T.STONE, 26, 12, 31, 15);                     // praça das viagens
  paint(T.STONE, 21, 4, 26, 9);                       // pátio do farol
  // muros do farol
  for (let y = 3; y <= 10; y++) for (let x = 20; x <= 27; x++) {
    const edge = (y === 3 || y === 10 || x === 20 || x === 27);
    if (edge) G[y][x] = T.WALL;
  }
  G[10][23] = T.PATH; G[10][24] = T.PATH;

  // rio
  paint(T.RIVER, 8, 16, 10, 33, { force: true });   // o rio nasce mais ao sul, longe da casa da Celiane
  paint(T.BRIDGE, 8, 21, 10, 22, { force: true });

  // Rio de Janeiro: pontinha de terra no sudeste, ao lado do cais do barco (Cristo Redentor em miniatura)
  const RIO = { cx: 41.5, cy: 36.5, rx: 5.9, ry: 4.4 };
  for (let y = 31; y < H; y++) for (let x = 30; x < W; x++) {
    if (!isWater(G[y][x])) continue;
    const nx = (x + 0.5 - RIO.cx) / RIO.rx, ny = (y + 0.5 - RIO.cy) / RIO.ry;
    const d = nx * nx + ny * ny + (Math.sin(x * 0.9 + 2) + Math.cos(y * 1.1) + Math.sin((x + y) * 0.45)) * 0.018;
    if (d < 1) G[y][x] = d > 0.78 ? T.SAND : T.GRASS;
  }
  paint(T.STONE, 38, 34, 44, 38);                     // praça do Cristo

  // calçadão e caminhos
  const SK = [T.RIVER, T.BRIDGE, T.WALL];
  paint(T.PROM, 12, 31, 36, 32, { skip: SK });
  paint(T.PATH, 23, 11, 24, 30, { skip: SK });        // eixo norte-sul
  paint(T.PATH, 4, 21, 43, 22, { skip: SK });         // eixo leste-oeste
  paint(T.PATH, 17, 11, 22, 11, { skip: SK });        // spur para a neve
  paint(T.PATH, 25, 11, 31, 11, { skip: SK });        // spur para o Jalapão
  paint(T.PATH, 25, 14, 25, 15, { skip: SK });        // praça
  paint(T.PATH, 34, 23, 34, 27, { skip: SK });        // casa da Cleide
  paint(T.PATH, 11, 13, 11, 21, { skip: SK });        // margem do rio
  paint(T.PATH, 12, 19, 17, 19, { skip: SK });        // frente dos sobrados
  paint(T.PATH, 12, 15, 15, 15, { skip: SK });
  paint(T.PATH, 20, 20, 20, 20, { skip: SK });        // porta da casa
  paint(T.PATH, 9, 11, 16, 11, { skip: SK });         // caminho até a casa da mãe
  paint(T.PATH, 28, 20, 28, 20, { skip: SK });

  // água rasa (perto da terra)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (G[y][x] !== T.WATER) continue;
    let near = false;
    for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) if (isLand(x + dx, y + dy)) { near = true; break; }
    if (near) G[y][x] = T.SHALLOW;
  }

  /* ----- colisão por tipo ----- */
  function recalcBlocked() {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      blocked[y][x] = isWater(G[y][x]) && G[y][x] !== T.BRIDGE || G[y][x] === T.WALL;
    }
    for (const o of objects) if (o.col) for (const [x, y] of o.col) blocked[y][x] = true;
  }

  /* ----- objetos ----- */
  function place(name, tx, ty, variant, opts) {
    const d = S.DEFS[name]; opts = opts || {};
    const tiles = [], col = [];
    for (let x = tx; x < tx + d.fw; x++) {
      if (!isLand(x, ty) || G[ty][x] === T.WALL) { if (!opts.force) { console.warn('[map] sem terra para', name, tx, ty); return null; } }
      tiles.push([x, ty]);
    }
    for (let r = 0; r < d.colRows; r++) for (let x = tx; x < tx + d.fw; x++) {
      if (inb(x, ty - r)) col.push([x, ty - r]);
    }
    const o = {
      name, variant, tx, ty,
      px: tx * TILE - (d.w - d.fw * TILE) / 2, py: (ty + 1) * TILE - d.h,
      sortY: (ty + 1) * TILE, col: col.length ? col : null, w: d.w, h: d.h, id: opts.id || null
    };
    objects.push(o);
    for (let x = tx; x < tx + d.fw; x++) for (let r = 0; r < Math.max(1, d.colRows); r++) if (inb(x, ty - r)) occ[ty - r][x] = true;
    return o;
  }

  /* Um ponto (em tiles) fica "escondido" se um objeto mais ao sul (casa, palmeira, busto…) é desenhado por cima dele. */
  function coveredBy(o, X, Y) {
    return o.sortY > Y && X + 5 > o.px && X - 5 < o.px + o.w && ((Y - 3 >= o.py && Y - 3 < o.py + o.h) || (Y - 12 >= o.py && Y - 12 < o.py + o.h));
  }
  function hiddenAt(x, y) {
    const X = x * TILE, Y = y * TILE;
    for (const o of objects) if (o.name !== 'veleiro' && coveredBy(o, X, Y)) return true;
    return false;
  }

  // casas
  const casaBes = place('casa', 19, 19, { roof: '#c8643c', roofD: '#a34e2c', wall: '#f2e8d5', door: '#2c4a7a', chimney: true }, { id: 'casa' });
  place('casa', 27, 19, { roof: '#2c4a7a', roofD: '#1d3557', wall: '#efe0c8', door: '#c8643c' });
  place('casa', 33, 26, { roof: '#2f5d46', roofD: '#1f4332', wall: '#f4efe0', door: '#d9a441' });
  // casa da mãe do Júnior (ponto de partida da aventura)
  const casaMae = place('casa', 8, 10, { roof: '#7a4a8c', roofD: '#5e3770', wall: '#f6e9d9', door: '#d9a441' }, { id: 'casaMae' });
  // Recife
  place('sobrado', 12, 18, { wall: '#f4a6b0', door: '#2f5d46' });
  place('sobrado', 14, 18, { wall: '#f6d365', door: '#2c4a7a' });
  place('sobrado', 16, 18, { wall: '#7fcdbb', door: '#c8643c' });
  place('sobrado', 12, 14, { wall: '#f4a261', door: '#2c4a7a' });
  place('sobrado', 14, 14, { wall: '#b8a1d9', door: '#2f5d46' });
  place('placaRua', 12, 20, {}, { id: 'placaRua' });
  // orla
  place('sorveteria', 13, 30, {}, { id: 'sorveteria' });
  place('busto', 26, 31, {}, { id: 'busto' });
  place('letreiro', 29, 31, {}, { id: 'letreiro' });
  [[12, 32], [20, 32], [35, 32], [14, 35], [30, 36], [34, 34], [18, 34], [24, 35]].forEach(([x, y]) => place('palma', x, y));
  place('guardasol', 18, 36, { a: '#2f5d46' }); place('guardasol', 31, 34, { a: '#c8643c' });
  place('barco', 21, 37);
  // Praia de Tabatinga 2: falésia, pedras, mar calmo e só as nossas coisas (cadeiras e guarda-sol azul e branco, canga). Sem coqueiros, sem barracas.
  place('guardasol', 38, 27, { a: '#2c5aa0' });
  place('cadeira', 37, 28); place('cadeira', 40, 28);
  [[36, 26], [41, 26], [40, 31], [37, 32], [42, 27]].forEach(([x, y]) => place('pedra', x, y));
  place('veleiro', 32, 38, {}, { force: true, id: 'veleiro' });
  // Rio de Janeiro: Cristo Redentor pequeno, placa "I ♥ RIO" e um cantinho de descanso
  place('cristo', 40, 36, {}, { id: 'cristo' });
  place('placaRio', 43, 37, {}, { id: 'placaRio' });
  [[36, 37], [46, 37], [39, 39], [44, 39]].forEach(([x, y]) => place('palma', x, y));
  [[37, 35], [46, 35]].forEach(([x, y]) => place('pedra', x, y));
  place('banco', 41, 39);
  place('banquinho', 14, 34); place('banquinho', 16, 34);
  // praça das viagens
  place('placaViagens', 30, 13, {}, { id: 'placaViagens' });
  place('carro', 27, 15, {}, { id: 'carro' });
  place('banco', 27, 13);
  // farol
  const farol = place('farol', 23, 8, { lit: false }, { id: 'farol' });
  const portao = place('portao', 23, 10, { open: false }, { id: 'portao', force: true });
  portao.col = null; // o bloqueio do portão é dinâmico (ver game.js)
  // Jalapão & Tabatinga
  place('duna', 34, 13); place('duna', 38, 10); place('duna', 40, 16);
  place('jipe', 36, 16, {}, { id: 'jipe' });
  place('falesia', 38, 24); place('falesia', 41, 24);
  // pedras
  [[10, 36], [6, 26], [29, 9]].forEach(([x, y]) => place('pedra', x, y));

  /* ----- pontos de interesse (em tiles, centro = x+.5) ----- */
  const POI = {
    start: [9.5, 11.8],
    tabatinga: { sentar: [39.0, 29.9], cais: [36.6, 38.5], barco: [34.4, 39.3] }   /* o cais do veleiro fica no Rio, no canto sudoeste da pontinha, perto do Seu Marcos */,
    spots: {
      sorvete: [15.0, 33.6], beijo: [27.2, 34.8], namoro: [9.5, 22.0], casamento: [41.0, 27.5], mudanca: [27.4, 24.6], chile: [14.6, 7.4], rio: [41.5, 37.8], vida: [20.5, 22.6], jalapao: [37.0, 17.5]
    },
    npcs: {
      chico: [17.6, 30.7], aurora: [11.6, 19.8], gelinho: [16.5, 9.8], lala: [25.4, 20.6],
      cleide: [20.5, 21.0], marcos: [38.6, 37.4], ze: [36.4, 12.6], albano: [21.8, 11.8]
    },
    deivid: [25.4, 9.7],
    pots: [[25.5, 23.6], [30.8, 23.6], [30.6, 18.6]],
    pools: [[33.6, 9.4], [40.0, 14.2], [34.6, 15.4]],
    cats: { niko: [5.6, 13.6], gato: [37.6, 15.4] },
    porchCats: { niko: [18.3, 20.9], gato: [22.2, 20.9] },
    items: {
      concha1: [13.6, 34.6], concha2: [25.5, 36.4], concha3: [33.4, 34.6],
      sombrinha: [5.4, 18.5], cenoura: [14.5, 26.6]
    },
    hearts: [
      [21, 13], [26, 17.5], [30, 7.5], [17, 14.5], [8, 7], [6, 19], [5, 24], [13, 22.5], [19.5, 27], [22, 26],
      [29, 24], [38, 19.5], [35, 9], [40, 13], [39, 31], [37, 24.5], [14, 29], [32, 31], [16, 35], [28, 33.5],
      [18.5, 8.5], [14.5, 11], [33, 20], [24.5, 18],
      [37.2, 36.2], [45.6, 36.4]
    ],
    farolFront: [24.0, 10.9]
  };

  /* ----- achar tile livre mais próximo ----- */
  const reserved = [];
  function walkable(x, y) { return inb(x, y) && !blocked[y][x] && !occ[y][x] && G[y][x] !== T.WATER; }
  function nearestFree(px, py, minDist) {
    const cx = Math.floor(px), cy = Math.floor(py);
    for (let r = 0; r < 8; r++) {
      let best = null, bd = 1e9;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = cx + dx, y = cy + dy;
        if (!walkable(x, y)) continue;
        if (G[y][x] === T.BRIDGE) continue;
        if (hiddenAt(x + .5, y + .5)) continue;
        let ok = true;
        for (const q of reserved) if (Math.hypot(q[0] - (x + .5), q[1] - (y + .5)) < (minDist || 1.4)) { ok = false; break; }
        if (!ok) continue;
        const d = Math.hypot(x + .5 - px, y + .5 - py);
        if (d < bd) { bd = d; best = [x + .5, y + .5]; }
      }
      if (best) return best;
    }
    return [px, py];
  }

  recalcBlocked();
  // reservar pontos fixos
  const fixed = [POI.start, POI.deivid, POI.farolFront];
  Object.values(POI.spots).forEach(p => fixed.push(p));
  Object.values(POI.npcs).forEach(p => fixed.push(p));
  Object.values(POI.porchCats).forEach(p => fixed.push(p));
  fixed.forEach(p => reserved.push([p[0], p[1]]));
  // ajustar itens/pots/gatos/corações
  function snapList(list) { return list.map(p => { const q = nearestFree(p[0], p[1], 1.2); reserved.push([q[0], q[1]]); return q; }); }
  POI.hearts = snapList(POI.hearts);
  /* Itens das missões (conchas, sombrinha, cenoura, vasos, fervedouros, gatinhos) mudam de lugar a cada vez
     que o jogo é aberto. Só as lembranças (brilhos azuis) e os corações ficam fixos.
     Para repetir um sorteio ao testar, abra com ?seed=123 no endereço. */
  const seedM = /[?&]seed=(\d+)/.exec(location.search);
  const rnd = seedM ? (function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })(Number(seedM[1])) : Math.random;
  const startReach = reach(POI.start);
  const okTile = (x, y, types, r) => {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const gx = x + dx, gy = y + dy; if (!walkable(gx, gy) || G[gy][gx] === T.BRIDGE) return false; }
    return startReach[y][x] && types.includes(G[y][x]);
  };
  function randomSpots(n, types, o) {
    o = o || {};
    // escada de exigências: se não houver lugar, vai relaxando distância e folga, nunca ignora o alcance
    const ladder = [[o.avoid || 3, o.sep || 6, o.clear || 0], [(o.avoid || 3) * .8, (o.sep || 6) * .75, o.clear || 0], [(o.avoid || 3) * .65, (o.sep || 6) * .6, 0], [1.8, 3, 0], [1.4, 2.2, 0]];
    const out = [];
    for (let k = 0; k < n; k++) {
      let pick = null;
      for (const [av, sp, cl] of ladder) {
        const pool = [];
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          if (!okTile(x, y, types, cl)) continue;
          const c = [x + .5, y + .5];
          if (reserved.some(q => Math.hypot(q[0] - c[0], q[1] - c[1]) < av)) continue;
          if (hiddenAt(c[0], c[1])) continue;
          if (out.some(q => Math.hypot(q[0] - c[0], q[1] - c[1]) < sp)) continue;
          if (o.far && Math.hypot(c[0] - o.far[0], c[1] - o.far[1]) < o.farD) continue;
          if (o.near && Math.hypot(c[0] - o.near[0], c[1] - o.near[1]) > o.nearD) continue;
          pool.push(c);
        }
        if (pool.length) { pick = pool[Math.floor(rnd() * pool.length)]; break; }
      }
      if (!pick) pick = [POI.start[0], POI.start[1]];
      out.push(pick); reserved.push([pick[0], pick[1]]);
    }
    return out;
  }
  const gTipos = [T.GRASS, T.SAND];
  const conchas = randomSpots(3, [T.SAND], { sep: 3.5, avoid: 2.2, near: [16, 34.5], nearD: 7.5 });   // conchas na areia da orla, perto da sorveteria
  conchas.forEach((p, i) => { POI.items['concha' + (i + 1)] = p; });
  POI.items.sombrinha = randomSpots(1, gTipos, { avoid: 4 })[0];
  POI.items.cenoura = randomSpots(1, [T.SOIL], { avoid: 1.6, sep: 2 })[0];   // sempre dentro da horta (campo ao sul)
  POI.pots = randomSpots(3, [T.GRASS], { sep: 7, avoid: 4 });
  POI.pools = randomSpots(3, [T.ORANGE], { sep: 5, avoid: 3, clear: 1 });
  // boias do barqueiro: sempre no mar rasinho, coladas na areia, espalhadas pela orla da ilha toda
  (function () {
    const lands = (x, y) => inb(x, y) && (G[y][x] === T.SAND || G[y][x] === T.GRASS) && walkable(x, y) && startReach[y][x];
    const ok = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (G[y][x] !== T.SHALLOW || occ[y][x]) continue;
      if (!(lands(x + 1, y) || lands(x - 1, y) || lands(x, y + 1) || lands(x, y - 1))) continue;
      const c = [x + .5, y + .5];
      if (Math.hypot(c[0] - 34, c[1] - 38.6) < 6) continue;        // longe do cais do barco
      ok.push(c);
    }
    const out = [];
    for (let k = 0; k < 3; k++) {
      let pick = null;
      for (const sep of [16, 11, 7, 3]) {
        const pool = ok.filter(c => !reserved.some(q => Math.hypot(q[0] - c[0], q[1] - c[1]) < 2.5) && !out.some(q => Math.hypot(q[0] - c[0], q[1] - c[1]) < sep));
        if (pool.length) { pick = pool[Math.floor(rnd() * pool.length)]; break; }
      }
      if (!pick) pick = ok[0];
      out.push(pick); reserved.push([pick[0], pick[1]]);
      POI.items['boia' + (k + 1)] = pick;
    }
  })();
  const gatos = randomSpots(2, gTipos.concat([T.PATH]), { sep: 14, avoid: 4, far: [20.5, 21], farD: 10 });
  POI.cats.niko = gatos[0]; POI.cats.gato = gatos[1];
  // as posições fixas podem cair em tiles bloqueados — validar
  function fixPoint(p, minD) {
    const tx = Math.floor(p[0]), ty = Math.floor(p[1]);
    if (!blocked[ty][tx]) return p;
    const q = nearestFree(p[0], p[1], 0.5); return q;
  }
  Object.keys(POI.npcs).forEach(k => { POI.npcs[k] = fixPoint(POI.npcs[k]); });
  Object.keys(POI.spots).forEach(k => { POI.spots[k] = fixPoint(POI.spots[k]); });

  /* ----- vegetação espalhada ----- */
  function nearTypes(x, y, types, r) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (inb(x + dx, y + dy) && types.includes(G[y + dy][x + dx])) return true;
    return false;
  }
  function nearReserved(x, y, d) { for (const q of reserved) if (Math.hypot(q[0] - (x + .5), q[1] - (y + .5)) < d) return true; return false; }
  function nearOcc(x, y, r) { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (inb(x + dx, y + dy) && occ[y + dy][x + dx]) return true; return false; }
  // árvores e arbustos nunca podem cobrir um item, gatinho, coração, morador ou lembrança
  function wouldHide(name, x, y) {
    const d = S.DEFS[name];
    const o = { px: x * TILE - (d.w - d.fw * TILE) / 2, py: (y + 1) * TILE - d.h, w: d.w, h: d.h, sortY: (y + 1) * TILE };
    return reserved.some(q => coveredBy(o, q[0] * TILE, q[1] * TILE));
  }
  const treeSpots = [];
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    const t = G[y][x];
    if (t !== T.GRASS && t !== T.SNOW) continue;
    if (nearTypes(x, y, [T.PATH, T.PROM, T.SAND, T.BRIDGE, T.WALL, T.STONE, T.SOIL], 1) || nearTypes(x, y, [T.WATER, T.SHALLOW, T.RIVER], 1)) continue;
    if (nearReserved(x, y, 1.8) || nearOcc(x, y, 1) || wouldHide(t === T.SNOW ? 'pinheiro' : 'arvore', x, y)) continue;
    let p = 0.055;
    if (t === T.SNOW) p = 0.12;
    if (x >= 4 && x <= 11 && y >= 5 && y <= 13) p = 0.22;       // bosque noroeste
    if (x >= 28 && x <= 36 && y >= 5 && y <= 8) p = 0.16;
    if (x >= 38 && x <= 44 && y >= 22 && y <= 24) p = 0;
    if (y >= 23 && y <= 29 && x >= 4 && x <= 11) p = 0.14;
    if (x >= 4 && x <= 7 && y >= 14 && y <= 20) p = 0.10;
    if (y >= 23 && y <= 29 && x >= 18 && x <= 32) p = 0.09;
    if (x >= 17 && x <= 21 && y >= 12 && y <= 16) p = 0.1;
    if (hash(x, y, 1) < p) {
      if (treeSpots.some(q => Math.abs(q[0] - x) < 2 && Math.abs(q[1] - y) < 2)) continue;
      treeSpots.push([x, y]);
    }
  }
  treeSpots.forEach(([x, y]) => { place(G[y][x] === T.SNOW ? 'pinheiro' : 'arvore', x, y); });
  // arbustos
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    if (G[y][x] !== T.GRASS || occ[y][x]) continue;
    if (nearTypes(x, y, [T.PATH, T.PROM, T.SAND, T.BRIDGE, T.WALL, T.STONE], 1) || nearTypes(x, y, [T.WATER, T.SHALLOW, T.RIVER], 1)) continue;
    if (nearReserved(x, y, 1.5) || wouldHide('arbusto', x, y)) continue;
    if (hash(x, y, 2) < 0.018) place('arbusto', x, y, undefined, { });
  }
  // flores e capim (decor sem colisão)
  const decor = [];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const t = G[y][x];
    if (occ[y][x]) continue;
    const r = hash(x, y, 3);
    if (t === T.GRASS && r < 0.11) decor.push({ name: 'flor', variant: { k: Math.floor(hash(x, y, 4) * 5) }, x: x * 16 + 4 + Math.floor(hash(x, y, 5) * 6), y: y * 16 + 4 + Math.floor(hash(x, y, 6) * 6) });
    else if (t === T.ORANGE && r < 0.12) decor.push({ name: 'capim', variant: undefined, x: x * 16 + 3 + Math.floor(hash(x, y, 5) * 4), y: y * 16 + 3 + Math.floor(hash(x, y, 6) * 4) });
    else if (t === T.SAND && r < 0.025 && nearTypes(x, y, [T.PROM], 3) === false) decor.push({ name: 'concha_deco', variant: undefined, x: x * 16 + 3, y: y * 16 + 6 });
  }
  // canteiros de flores no pátio do farol e em volta de casas
  for (let x = 21; x <= 26; x++) { if (x !== 23 && x !== 24) decor.push({ name: 'flor', variant: { k: x % 5 }, x: x * 16 + 4, y: 9 * 16 + 5 }); }
  decor.push({ name: 'canga', variant: undefined, x: 38 * 16, y: 29 * 16 });   // canga estendida na areia da Tabatinga 2
  const sortedObjs = objects.slice().sort((a, b) => a.sortY - b.sortY);
  recalcBlocked();

  /* ----- chão pré-renderizado (2 quadros de água) ----- */
  function tileCanvas(x, y) {
    const t = G[y][x]; const v = Math.floor(hash(x, y, 9) * 4);
    switch (t) {
      case T.GRASS: return S.TILES.grass[v];
      case T.SAND: return S.TILES.sand[v];
      case T.PATH: return S.TILES.path[v % 3];
      case T.PROM: return S.TILES.prom[(x + y) % 2];
      case T.SNOW: return S.TILES.snow[v % 3];
      case T.ORANGE: return S.TILES.orange[v % 3];
      case T.SOIL: return S.TILES.soil[(x + y) % 2];
      case T.STONE: return S.TILES.stone[(x + y) % 2];
      case T.WALL: return S.TILES.wall;
      case T.BRIDGE: return S.TILES.bridge;
    }
    return null;
  }
  function renderGround(frame) {
    const [c, g] = S.mk(W * TILE, H * TILE);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const t = G[y][x]; const dx = x * TILE, dy = y * TILE;
      if (isWater(t) || t === T.BRIDGE) {
        const kind = t === T.RIVER || t === T.BRIDGE ? 'river' : t === T.SHALLOW ? 'shallow' : 'deep';
        const land = (xx, yy) => inb(xx, yy) && !isWater(G[yy][xx]) && G[yy][xx] !== T.BRIDGE;
        const e = { n: land(x, y - 1), s: land(x, y + 1), w: land(x - 1, y), e: land(x + 1, y) };
        g.drawImage(S.waterTile(kind, frame, (e.n || e.s || e.w || e.e) ? e : null), dx, dy);
        if (t === T.BRIDGE) g.drawImage(S.TILES.bridge, dx, dy);
      } else {
        g.drawImage(tileCanvas(x, y), dx, dy);
        if (t === T.SAND || t === T.GRASS) {
          const wat = (xx, yy) => inb(xx, yy) && isWater(G[yy][xx]);
          const e = { n: wat(x, y - 1), s: wat(x, y + 1), w: wat(x - 1, y), e: wat(x + 1, y) };
          if (e.n || e.s || e.w || e.e) {
            g.save(); g.translate(dx, dy);
            if (t === T.SAND) S.wetEdges(g, e); else {
              g.fillStyle = '#5a9a45';
              if (e.n) g.fillRect(0, 0, 16, 2); if (e.s) g.fillRect(0, 14, 16, 2); if (e.w) g.fillRect(0, 0, 2, 16); if (e.e) g.fillRect(14, 0, 2, 16);
            }
            g.restore();
          }
        }
      }
    }
    return c;
  }
  const ground = [renderGround(0), renderGround(1)];

  /* ----- validação de alcance (tiles) ----- */
  function reach(from) {
    const sx = Math.floor(from[0]), sy = Math.floor(from[1]);
    const seen = Array.from({ length: H }, () => Array(W).fill(false));
    const q = [[sx, sy]]; seen[sy][sx] = true;
    const extra = (x, y) => false;
    while (q.length) {
      const [x, y] = q.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (!inb(nx, ny) || seen[ny][nx] || blocked[ny][nx]) continue;
        seen[ny][nx] = true; q.push([nx, ny]);
      }
    }
    return seen;
  }

  window.MAP = {
    W, H, TILE, T, G, blocked, occ, objects: sortedObjs, allObjects: objects, decor, ground, POI,
    isWater, inb, recalcBlocked, reach, casaBes, casaMae, farol, portao, hash
  };
})();
