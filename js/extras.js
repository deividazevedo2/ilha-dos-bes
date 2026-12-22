/* Depois do final: seguidores, gatos, Deivid, modo foto, álbum, pesca, bilhetes,
   piquenique, escritório e horários do dia. Tudo desenhado por código.
   Os textos ficam em js/content.js (bloco "pos"). */
window.EXTRAS = (function () {
  'use strict';
  let G = null, S = null, C = null, A = null, M = null;
  const $ = id => document.getElementById(id);
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const T16 = 16;

  const HORAS = ['dia', 'tarde', 'noite'];
  const DEF = () => ({ seg: { deivid: false, niko: false, gato: false }, pescas: 0, peixes: 0, conchas: 0, bilhetes: {}, piquenique: 0, hora: 'dia', fotos: 0, stay: {} });
  function ex() {
    const st = G.state;
    if (!st.extra) st.extra = DEF();
    const d = DEF(); for (const k in d) if (st.extra[k] === undefined) st.extra[k] = d[k];
    for (const k in d.seg) if (st.extra.seg[k] === undefined) st.extra.seg[k] = false;
    return st.extra;
  }
  const fin = () => !!(G && G.state.finished);
  const P2 = () => C.pos;

  /* ---------- sprites pequenos ---------- */
  let spr = null;
  function sprites() {
    if (spr) return spr;
    const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    let [c, g] = S.mk(10, 14);       // garrafa
    R(g, '#2f5d46', 4, 0, 2, 2); R(g, '#a9d8c9', 4, 2, 2, 3); R(g, '#8fcdbb', 2, 5, 6, 8); R(g, '#c8e8dd', 3, 6, 1, 5);
    R(g, '#f6ecd9', 4, 7, 3, 4); R(g, '#c0392b', 5, 8, 1, 1);
    const garrafa = c;
    [c, g] = S.mk(6, 6);             // bolinha
    R(g, '#e0525e', 1, 0, 4, 6); R(g, '#e0525e', 0, 1, 6, 4); R(g, '#ffb3b8', 1, 1, 2, 1); R(g, '#9e2a35', 4, 4, 1, 1);
    const bolinha = c;
    [c, g] = S.mk(14, 16);           // placa de pesca
    R(g, '#6b4a2f', 6, 4, 2, 12); R(g, '#c98f5a', 1, 0, 12, 6); R(g, '#8a5a35', 1, 5, 12, 1);
    R(g, '#2c7ab5', 3, 2, 5, 2); R(g, '#2c7ab5', 8, 1, 2, 4); R(g, '#fff', 4, 2, 1, 1);
    const placa = c;
    [c, g] = S.mk(11, 9);            // bilhete dobrado (canga da Tabatinga 2)
    R(g, '#00000030', 1, 8, 10, 1); R(g, '#f6ecd9', 0, 1, 11, 7); R(g, '#d9c9a8', 0, 1, 11, 1); R(g, '#2c5aa0', 1, 2, 1, 1); R(g, '#e0525e', 4, 4, 1, 1); R(g, '#e0525e', 6, 4, 1, 1); R(g, '#e0525e', 3, 3, 5, 1); R(g, '#e0525e', 4, 5, 3, 1); R(g, '#e0525e', 5, 6, 1, 1);
    const nota = c;
    spr = { garrafa, bolinha, placa, nota };
    return spr;
  }

  /* ---------- escolha (menu de botões) ---------- */
  let choiceCb = null;
  function choose(title, opts, onBack) {
    $('choiceTitle').textContent = title;
    const box = $('choiceBtns'); box.innerHTML = '';
    opts.forEach(o => {
      const b = document.createElement('button'); b.className = 'btn' + (o.alt ? ' alt' : ''); b.textContent = o.label;
      b.addEventListener('click', () => { closeChoice(); o.fn(); });
      box.appendChild(b);
    });
    const back = document.createElement('button'); back.className = 'btn alt'; back.textContent = P2().escolha_cancelar;
    back.addEventListener('click', () => { closeChoice(); if (onBack) onBack(); });
    box.appendChild(back);
    G.setMode('choice'); $('choice').hidden = false; choiceCb = onBack || null;
  }
  function closeChoice() { $('choice').hidden = true; if (G.getMode() === 'choice') G.setMode('play'); }

  /* ---------- seguidores ---------- */
  const trail = [];
  const F = {
    deivid: { x: 0, y: 0, dir: 2, anim: 0, mv: false, delay: 7 },
    niko: { x: 0, y: 0, dir: 0, anim: 0, mv: false, delay: 13 },
    gato: { x: 0, y: 0, dir: 0, anim: 0, mv: false, delay: 19 }
  };
  const follows = k => !!(G && fin() && ex().seg[k]);
  function homePos(k) {
    const st = ex().stay[k]; if (st) return st;                     // ficou onde o Júnior mandou
    if (k === 'deivid') return { x: G.deivid.x, y: G.deivid.y };
    return G.porch[k];
  }
  const posing = () => !!G && ['photo', 'photoRes'].includes(G.getMode());
  // posição do grupo na foto: gato | Júnior e Deivid no meio | gato, todos de frente
  function slot(k) {
    const P = G.P;
    return k === 'niko' ? { x: P.x - 22, y: P.y + 2 } : k === 'gato' ? { x: P.x + 37, y: P.y + 2 } : { x: P.x + 15, y: P.y };
  }
  function dismiss(k, toHome) { const e = ex(); e.seg[k] = false; if (toHome) delete e.stay[k]; else e.stay[k] = { x: F[k].x, y: F[k].y }; }
  function call(k) { const e = ex(); e.seg[k] = true; delete e.stay[k]; }
  let ball = null, fishing = null, picnic = null, inited = false;
  function initPositions() {
    for (const k of Object.keys(F)) { const h = homePos(k); F[k].x = h.x; F[k].y = h.y; }
    inited = true;
  }
  function targetFor(k) {
    if (posing()) { const s = slot(k); return { x: s.x, y: s.y, run: true }; }
    if (ball && k !== 'deivid') return { x: ball.x + (k === 'gato' ? 5 : -5), y: ball.y + 1, run: true };
    if (follows(k)) { const i = Math.max(0, trail.length - 1 - F[k].delay); return trail.length ? { x: trail[i].x, y: trail[i].y } : { x: G.P.x, y: G.P.y }; }
    return homePos(k);
  }
  function update(dt) {
    if (!G) return;
    const camShow = fin() && !boat && ['play', 'dialog', 'cutscene', 'choice'].includes(G.getMode());
    if ($('btnCam').hidden === camShow) $('btnCam').hidden = !camShow;
    if (!fin()) return;
    if (!inited) initPositions();
    const P = G.P, e = ex();
    if (boat) { boatTick(dt); return; }
    // trilha do Júnior
    const last = trail[trail.length - 1];
    if (!last || Math.hypot(P.x - last.x, P.y - last.y) > 40) { trail.length = 0; trail.push({ x: P.x, y: P.y }); for (const k of Object.keys(F)) if (follows(k)) { F[k].x = P.x - 6; F[k].y = P.y; } }
    else if (Math.hypot(P.x - last.x, P.y - last.y) >= 3) { trail.push({ x: P.x, y: P.y }); if (trail.length > 300) trail.shift(); }
    if (G.getMode() === 'photo' && !P.moving) P.dir = 0;
    // posições
    for (const k of Object.keys(F)) {
      const f = F[k];
      if (picnic && k === 'deivid') { f.x = picnic.dx; f.y = picnic.dy; f.dir = 2; f.mv = false; continue; }
      const t = targetFor(k);
      const dx = t.x - f.x, dy = t.y - f.y, d = Math.hypot(dx, dy);
      const sp = (t.run ? 90 : 62) * dt;
      f.mv = d > 1.2;
      if (f.mv) {
        const st = Math.min(d, sp); f.x += dx / d * st; f.y += dy / d * st; f.anim += dt;
        f.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0);
      } else { f.anim = 0; if (posing()) f.dir = 0; }
      if (k !== 'deivid' || follows('deivid')) { if (Math.hypot(P.x - f.x, P.y - f.y) > 220 && follows(k)) { f.x = P.x - 8; f.y = P.y; } }
    }
    // bolinha
    if (ball) {
      ball.t += dt; ball.vz -= 220 * dt; ball.z = Math.max(0, ball.z + ball.vz * dt);
      if (ball.z === 0 && ball.vz < 0) ball.vz = Math.abs(ball.vz) * 0.5;
      if (ball.t > 3.2) { ball = null; }
      else if (ball.t > 1.6 && Math.floor(ball.t * 10) % 6 === 0 && Math.random() < 0.05) { G.spawn('heart', ball.x, ball.y - 8, true); }
    }
    // pescaria
    if (fishing) {
      fishing.t += dt;
      if (!fishing.biteShown && fishing.t > fishing.wait - 0.4) { fishing.biteShown = true; G.toast(P2().pesca.puxou, 700); A.sfx('blip'); }
      if (fishing.t > fishing.wait) finishFish();
    }
    void e;
  }

  /* ---------- desenho no mundo ---------- */
  function frameOf(f) { return f.mv ? [1, 0, 3, 2][Math.floor(f.anim / 0.11) % 4] : 0; }
  function collect(list) {
    if (!G || !fin()) return;
    const e = ex(), sp = sprites(), time = G.time();
    // placas de pesca e garrafas
    for (const s of fishSpots) list.push({ y: s.y - 1, f: g => { g.drawImage(sp.placa, Math.round(s.x) - 7, Math.round(s.y) - 15); } });
    bottleSpots.forEach((b, i) => { if (e.bilhetes[i]) return; list.push({ y: b.y, f: g => { const bob = Math.round(Math.sin(time * 2 + i) * 0.8); G.shadow(g, b.x, b.y, 8); g.drawImage(sp.garrafa, Math.round(b.x) - 5, Math.round(b.y) - 13 + bob); } }); });
    if (!e.bilhetes[NOTE_TAB]) { const n = tabNote(); list.push({ y: n.y + 1, f: g => { const bob = Math.round(Math.sin(time * 2.3) * 0.8); g.drawImage(sp.nota, Math.round(n.x) - 5, Math.round(n.y) - 8 + bob); } }); }
    if (boat) list.push({ y: G.P.y, f: g => drawBoat(g) });
    // piquenique: toalha
    if (picnic) list.push({ y: picnic.y - 12, f: g => drawBlanket(g) });
    // Deivid seguidor
    if (!G.hugging() && !G.sitting() && !boat) list.push({ y: F.deivid.y, f: g => G.drawPerson(g, 'deivid', F.deivid.x, F.deivid.y, F.deivid.dir, frameOf(F.deivid)) });
    // gatos (sempre depois do final)
    for (const k of ['niko', 'gato']) {
      if (boat) break;
      const f = F[k], fr = f.mv ? Math.floor(time * 6) % 2 : Math.floor(time * 2 + (k === 'gato' ? 1 : 0)) % 2;
      list.push({ y: f.y, f: g => { G.shadow(g, f.x, f.y, 9); g.drawImage(S.catSprite(k, fr), Math.round(f.x) - 7, Math.round(f.y) - 13); } });
    }
    // bolinha
    if (ball) list.push({ y: ball.y + 1, f: g => { G.shadow(g, ball.x, ball.y, 5); g.drawImage(sp.bolinha, Math.round(ball.x) - 3, Math.round(ball.y - ball.z) - 6); } });
    // linha de pesca
    if (fishing) list.push({ y: fishing.by, f: g => drawLine(g) });
  }
  function drawBlanket(g) {
    const x = Math.round(picnic.x) - 4, y = Math.round(picnic.y) - 4;
    g.fillStyle = '#c4553a'; g.fillRect(x - 6, y, 36, 14);
    g.fillStyle = '#f6ecd9'; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) g.fillRect(x - 6 + i * 6, y + j * 5 - (j === 2 ? 1 : 0), 6, j === 2 ? 4 : 5);
    g.fillStyle = '#8a5a35'; g.fillRect(x + 10, y + 3, 8, 6); g.fillStyle = '#d9a441'; g.fillRect(x + 10, y + 3, 8, 2);
    g.fillStyle = '#14213d'; g.fillRect(x - 6, y + 14, 36, 1);
  }
  function drawLine(g) {
    const t = fishing.t, sway = Math.sin(t * 5) * 1;
    g.fillStyle = '#f6ecd9'; g.fillRect(Math.round(fishing.bx + sway), Math.round(fishing.by - 2), 1, 1);
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(Math.round(G.P.x), Math.round(G.P.y - 18)); g.lineTo(Math.round(fishing.bx + sway), Math.round(fishing.by - 2)); g.stroke();
    g.fillStyle = '#e0525e'; g.fillRect(Math.round(fishing.bx + sway) - 1, Math.round(fishing.by - 3 + (fishing.biteShown ? Math.sin(t * 30) : 0)), 3, 3);
    g.fillStyle = 'rgba(255,255,255,.7)'; const r = (t * 6) % 6; g.fillRect(Math.round(fishing.bx) - Math.round(r), Math.round(fishing.by), Math.round(r * 2) + 1, 1);
  }

  /* ---------- horário do dia: pôr do sol, noite, vaga-lumes ---------- */
  function drawTint(ctx) {
    if (!G) return;
    const h = ex().hora; if (h === 'dia') return;
    const v = G.view();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (h === 'tarde') {
      const grd = ctx.createLinearGradient(0, 0, 0, ctx.canvas.height);
      grd.addColorStop(0, 'rgba(255,120,60,.30)'); grd.addColorStop(1, 'rgba(255,170,90,.16)');
      ctx.fillStyle = grd; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    } else {
      ctx.fillStyle = 'rgba(8,16,64,.52)'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }
    ctx.setTransform(v.sc, 0, 0, v.sc, -v.camX * v.sc, -v.camY * v.sc);
    // brilhos das casas
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const lamps = [[20.5, 20.2], [9.5, 11.2], [G.M.farol.px / 16 + 1, G.M.farol.py / 16 + 1.8]];
    for (const [lx, ly] of lamps) {
      const x = lx * T16, y = ly * T16, r = h === 'noite' ? 34 : 22;
      const gr = ctx.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, h === 'noite' ? 'rgba(255,214,120,.55)' : 'rgba(255,190,110,.28)'); gr.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    ctx.restore();
  }
  function drawFireflies(ctx) {
    if (!G || ex().hora !== 'noite') return;
    const v = G.view(), t = G.time();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const bx = ((i * 97.13) % 1) * 0, ox = (Math.sin(i * 12.9898) * 43758.5453) % 1, oy = (Math.sin(i * 78.233) * 12345.6789) % 1;
      const x = v.camX + (Math.abs(ox) * v.vw + Math.sin(t * 0.4 + i) * 10 + v.vw) % v.vw;
      const y = v.camY + (Math.abs(oy) * v.vh + Math.cos(t * 0.35 + i * 1.7) * 10 + v.vh) % v.vh;
      const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + i * 2.1));
      const gr = ctx.createRadialGradient(x, y, 0, x, y, 6); gr.addColorStop(0, 'rgba(255,245,160,' + (a * 0.9).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(255,245,160,0)');
      ctx.fillStyle = gr; ctx.fillRect(x - 6, y - 6, 12, 12);
      ctx.fillStyle = 'rgba(255,255,200,' + a.toFixed(2) + ')'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
      void bx;
    }
    ctx.restore();
  }
  function setHora(h) { ex().hora = h; G.save(); A.setMood && A.setMood(h); refreshMenu(); }
  function applyMood() { if (G && A.setMood) A.setMood(ex().hora); }

  /* ---------- pontos de pesca e garrafas ---------- */
  let fishSpots = [], bottleSpots = [];
  function pickSpots() {
    const T = M.T, P = G.POI;
    const reach = M.reach([P.start[0], P.start[1]]);
    const hasWater = (x, y) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const gx = x + dx, gy = y + dy; if (M.inb(gx, gy) && (M.G[gy][gx] === T.WATER || M.G[gy][gx] === T.SHALLOW)) return true; } return false; };
    const avoid = [];
    const add = a => (a || []).forEach(p => avoid.push([p.x !== undefined ? p.x / T16 : p[0], p.y !== undefined ? p.y / T16 : p[1]]));
    add(G.heartSpots); add(G.memoSpots); add(G.itemSpots); add(G.potSpots); add(G.poolSpots); add(G.npcList); add([G.deivid]); add([[P.start[0], P.start[1]], P.farolFront]);
    const near = (x, y, d) => avoid.some(a => Math.hypot(a[0] - x, a[1] - y) < d);
    let cand = [];
    for (let y = 0; y < M.H; y++) for (let x = 0; x < M.W; x++) {
      if (M.G[y][x] !== T.SAND || M.blocked[y][x] || !reach[y][x] || !hasWater(x, y) || near(x + 0.5, y + 0.5, 3)) continue;
      cand.push([x + 0.5, y + 0.9]);
    }
    if (cand.length < 12) {   // plano B: qualquer tile livre e alcançável perto da água
      cand = [];
      for (let y = 0; y < M.H; y++) for (let x = 0; x < M.W; x++) if (!M.blocked[y][x] && reach[y][x] && hasWater(x, y) && !near(x + 0.5, y + 0.5, 2.5)) cand.push([x + 0.5, y + 0.9]);
    }
    const picked = [];
    const far = (n, minD) => {
      const out = [];
      let seed = 7;
      const first = cand[Math.floor(M.hash(seed, n, 3) * cand.length)];
      if (!first) return out; out.push(first);
      while (out.length < n) {
        let best = null, bd = -1;
        for (const c of cand) {
          const d = Math.min(...out.concat(picked).map(o => Math.hypot(o[0] - c[0], o[1] - c[1])));
          if (d > bd) { bd = d; best = c; }
        }
        if (!best || bd < minD) break; out.push(best);
      }
      return out;
    };
    const fs = far(5, 5); fs.forEach(p => picked.push(p));
    const bs = far(6, 5);
    fishSpots = fs.map(p => ({ x: p[0] * T16, y: p[1] * T16 }));
    bottleSpots = bs.map(p => ({ x: p[0] * T16, y: p[1] * T16 }));
  }

  /* ---------- interações ---------- */
  function interactables() {
    const out = [];
    if (!G || !fin()) return out;
    const e = ex(), L = P2();
    if (boat) return [{ x: G.P.x, y: G.P.y, r: 999, label: (P2().barco || C.pos.barco).descer, use: () => disembark(), prio: -9 }];
    // Deivid
    out.push({ x: F.deivid.x, y: F.deivid.y, r: 26, label: 'Deivid', use: deividMenu, prio: follows('deivid') ? -10 : 3 });
    // gatos
    for (const k of ['niko', 'gato']) out.push({ x: F[k].x, y: F[k].y, r: follows(k) ? 24 : 20, label: k === 'niko' ? 'Niko' : 'Gato', use: () => catMenu(k), prio: follows(k) ? -10 : 1 });
    // pesca
    for (const s of fishSpots) out.push({ x: s.x, y: s.y, r: 20, label: L.pesca.acao, use: () => startFish(s) });
    // bilhetes
    bottleSpots.forEach((b, i) => { if (!e.bilhetes[i]) out.push({ x: b.x, y: b.y, r: 18, label: L.bilhete_acao, use: () => readNote(i), prio: 2 }); });
    // bilhete da canga (Praia de Tabatinga 2)
    if (!e.bilhetes[NOTE_TAB]) { const n = tabNote(); out.push({ x: n.x, y: n.y, r: 20, label: L.bilhete_acao, use: () => readNote(NOTE_TAB), prio: 4 }); }
    // fervedouros de novo
    for (const p of G.poolSpots) if (G.state.pools[p.id]) out.push({ x: p.x, y: p.y, r: 18, label: 'Boiar', use: () => G.say('', rnd(L.boiar_de_novo)) });
    return out;
  }

  function deividMenu() {
    const L = P2(), O = L.deivid_opcoes, e = ex();
    choose(L.deivid_titulo, [
      { label: O.conversar, fn: () => G.say('Deivid', rnd(L.deivid_conversa)) },
      { label: O.piquenique, fn: startPicnic },
      { label: O.foto, fn: () => { call('deivid'); G.save(); snapDeivid(); openPhoto(); } },
      e.seg.deivid ? { label: O.ficar, fn: () => { dismiss('deivid'); G.save(); G.say('Deivid', L.deivid_ficar); }, alt: true }
                   : { label: O.seguir, fn: () => { call('deivid'); G.save(); snapDeivid(); G.say('Deivid', L.deivid_seguir); }, alt: true }
    ]);
  }
  function snapDeivid() { F.deivid.x = G.P.x - 10; F.deivid.y = G.P.y; trail.length = 0; trail.push({ x: G.P.x, y: G.P.y }); }

  function catMenu(k) {
    const L = P2(), O = L.gatos_opcoes, e = ex(), nome = L.gatos_titulo[k];
    choose(nome, [
      { label: O.carinho, fn: () => { A.sfx('meow'); for (let i = 0; i < 6; i++) G.spawn('heart', F[k].x + (Math.random() * 12 - 6), F[k].y - 10, true); G.say(nome, rnd(L.gatos_carinho)); } },
      { label: O.bolinha, fn: () => throwBall() },
      e.seg.niko && e.seg.gato ? { label: O.ficar, fn: () => { dismiss('niko'); dismiss('gato'); G.save(); G.toast(L.gatos_ficar); }, alt: true }
                               : { label: O.seguir, fn: () => { call('niko'); call('gato'); G.save(); trail.length = 0; A.sfx('meow'); G.toast(L.gatos_seguir); }, alt: true }
    ]);
  }
  function throwBall() {
    const P = G.P, L = P2();
    const dv = [[0, 1], [0, -1], [-1, 0], [1, 0]][P.dir] || [0, 1];
    let bx = P.x + dv[0] * 36, by = P.y + dv[1] * 36;
    if (G.boxBlocked(bx, by)) { bx = P.x + dv[0] * 18; by = P.y + dv[1] * 18; if (G.boxBlocked(bx, by)) { bx = P.x; by = P.y; } }
    ball = { x: bx, y: by, z: 14, vz: 40, t: 0 };
    A.sfx('item'); G.say('', L.gatos_bolinha);
  }

  /* pesca */
  function startFish(s) {
    const T = M.T; let dir = [0, 1], best = 1e9;
    for (const d of [[0, 1], [0, -1], [-1, 0], [1, 0]]) for (let k = 1; k <= 4; k++) {
      const gx = Math.floor(s.x / T16 + d[0] * k), gy = Math.floor(s.y / T16 + d[1] * k);
      if (M.inb(gx, gy) && (M.G[gy][gx] === T.WATER || M.G[gy][gx] === T.SHALLOW) && k < best) { best = k; dir = d; }
    }
    const k = Math.min(3, best === 1e9 ? 2 : best + 0.5);
    G.P.x = s.x; G.P.y = s.y; G.P.dir = dir[1] > 0 ? 0 : dir[1] < 0 ? 1 : dir[0] < 0 ? 2 : 3;
    fishing = { t: 0, wait: 1.8 + Math.random() * 1.4, bx: s.x + dir[0] * k * T16 * 0.9, by: s.y + dir[1] * k * T16 * 0.9 + 2, biteShown: false };
    G.setMode('cutscene'); G.toast(P2().pesca.esperando, 1500); A.sfx('blip');
  }
  function finishFish() {
    const L = P2().pesca, e = ex(); fishing = null; G.setMode('play');
    e.pescas++;
    const left = []; bottleSpots.forEach((b, i) => { if (!e.bilhetes[i]) left.push(i); });
    const r = Math.random();
    A.sfx('item');
    if (left.length && r > 0.9) {
      const i = rnd(left); G.toast('Você pescou ' + L.garrafa, 2400); setTimeout(() => readNote(i, true), 700);
    } else if (r < 0.5) { e.peixes++; G.toast('Você pescou ' + rnd(L.peixes) + '! 🐟', 2400); }
    else if (r < 0.72) { e.conchas++; G.toast('Você achou ' + rnd(L.conchas) + '! 🐚', 2400); }
    else G.toast('Você puxou ' + rnd(L.outros), 2600);
    G.spawn('spark', G.P.x, G.P.y - 12, true);
    G.save();
  }
  function readNote(i, viaFish) {
    const e = ex(), L = P2(); void viaFish;
    if (e.bilhetes[i]) return;
    e.bilhetes[i] = true; G.save(); A.sfx('quest'); updateNotesHud();
    for (let k = 0; k < 8; k++) G.spawn('heart', G.P.x + (Math.random() * 16 - 8), G.P.y - 14, true);
    const n = Object.keys(e.bilhetes).length, tot = L.bilhetes.length + 1;
    const generic = Object.keys(e.bilhetes).filter(k => Number(k) !== NOTE_TAB).length;
    const lines = [i === NOTE_TAB ? L.bilhete_tabatinga : L.bilhetes[generic - 1]];
    G.say('', lines, () => { G.toast(L.bilhetes_contador.replace('{n}', n).replace('{t}', tot), 2400); if (n >= tot) setTimeout(() => G.say('', L.bilhetes_todos), 500); });
  }


  /* ---------- Tabatinga 2: veleiro (navegar depois do final) e bilhete da canga ---------- */
  let boat = null;                       // { home:{x,y,dir}, wake:[], t, msgT }
  const boating = () => !!boat;
  const TAB = () => G.POI.tabatinga;
  const NOTE_TAB = 6;                    // chave do bilhete fixo da Tabatinga 2
  const tabNote = () => ({ x: (TAB().sentar[0] + 0.55) * T16, y: (TAB().sentar[1] - 0.2) * T16 });
  const LIM = 12;                        // tiles de mar aberto além da ilha
  function seaOK(x, y) {
    const T = M.T, tx = Math.floor(x / T16), ty = Math.floor(y / T16);
    if (tx < -LIM || ty < -LIM || tx >= M.W + LIM || ty >= M.H + LIM) return false;
    if (!M.inb(tx, ty)) return true;
    const t = M.G[ty][tx];
    return t === T.WATER || t === T.SHALLOW;
  }
  function boatFree(x, y) { return seaOK(x - 7, y - 4) && seaOK(x + 7, y - 4) && seaOK(x - 7, y) && seaOK(x + 7, y); }
  function boatMove(dx, dy) {
    const P = G.P, sp = 0.8;
    const nx = P.x + dx * sp, ny = P.y + dy * sp;
    if (dx && boatFree(nx, P.y)) P.x = nx;
    if (dy && boatFree(P.x, ny)) P.y = ny;
  }
  function embark() {
    if (!fin() || boat) return;
    const L = P2().barco || C.pos.barco;
    const falta = ['deivid', 'niko', 'gato'].filter(k => !follows(k));
    if (falta.length) {
      const nome = { deivid: 'o Deivid', niko: 'o Niko', gato: 'o Gato' };
      const lista = falta.map(k => nome[k]).join(falta.length > 1 ? ', ' : '').replace(/, ([^,]*)$/, ' e $1');
      G.say('Seu Marcos', [L.faltam_1, 'Ainda falta chamar ' + lista + '. Chame quem falta pelo menu (⋯) e volte aqui!']);
      return;
    }
    G.say('', L.embarcar, () => {
      const P = G.P, e = ex();
      for (const k of ['deivid', 'niko', 'gato']) call(k);
      boat = { home: { x: P.x, y: P.y, dir: P.dir }, wake: [], t: 0, msgT: 9 };
      P.x = TAB().barco[0] * T16; P.y = TAB().barco[1] * T16; P.dir = 3; P.carFlip = false;
      G.save(); void e;
      A.sfx('quest');
      for (let k = 0; k < 8; k++) G.spawn('heart', P.x + Math.random() * 30 - 15, P.y - 30, true);
    });
  }
  function nearLand(maxR) {
    const P = G.P;
    for (let r = 6; r <= maxR; r += 3) for (let a = 0; a < 32; a++) {
      const x = P.x + Math.cos(a / 32 * Math.PI * 2) * r, y = P.y + Math.sin(a / 32 * Math.PI * 2) * r;
      const tx = Math.floor(x / T16), ty = Math.floor(y / T16);
      if (!M.inb(tx, ty)) continue;
      if (!G.boxBlocked(x, y)) return { x, y };
    }
    return null;
  }
  function disembark(forceHome) {
    if (!boat) return;
    const P = G.P, L = P2().barco || C.pos.barco;
    let spot = forceHome ? { x: boat.home.x, y: boat.home.y } : nearLand(64);
    if (!spot) { askBack(); return; }
    P.x = spot.x; P.y = spot.y; P.dir = 0;
    boat = null;
    trail.length = 0;
    for (const k of Object.keys(F)) { F[k].x = P.x - 6 + (k === 'gato' ? 10 : k === 'niko' ? -12 : 0); F[k].y = P.y + 2; }
    G.save(); A.sfx('item'); G.toast(L.desceu, 3200);
    for (let k = 0; k < 6; k++) G.spawn('heart', P.x + Math.random() * 16 - 8, P.y - 14, true);
  }
  function askBack() {
    const L = P2().barco || C.pos.barco;
    choose(L.longe_titulo, [{ label: L.voltar_cais, fn: () => disembark(true) }, { label: L.continuar, alt: true, fn: () => {} }]);
  }
  function boatTick(dt) {
    const P = G.P;
    boat.t += dt;
    if (P.moving) {
      boat.wk = (boat.wk || 0) + dt;
      if (boat.wk > 0.1) { boat.wk = 0; boat.wake.push({ x: P.x + (P.carFlip ? 22 : -22), y: P.y - 1 + (Math.random() * 3 - 1), t: 0 }); }
    }
    for (let i = boat.wake.length - 1; i >= 0; i--) { boat.wake[i].t += dt; if (boat.wake[i].t > 1.4) boat.wake.splice(i, 1); }
    boat.msgT -= dt;
    if (boat.msgT <= 0 && G.getMode() === 'play') {
      boat.msgT = 16 + Math.random() * 10;
      G.toast(rnd((P2().barco || C.pos.barco).frases), 3600);
      for (let k = 0; k < 4; k++) G.spawn('heart', P.x + Math.random() * 30 - 15, P.y - 36, true);
    }
  }
  let boatCv = null;
  function boatFrame(flip, t) {
    if (!boatCv) { boatCv = document.createElement('canvas'); boatCv.width = 58; boatCv.height = 50; }
    const g = boatCv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 58, 50);
    const fr = Math.floor(t * 2) % 2;
    g.drawImage(S.get('veleiro'), 0, 0);
    const person = (n, x) => g.drawImage(S.personSprite(n, 0, 0), x, 43 - 24);
    person('junior', 3); person('deivid', 18);
    g.drawImage(S.catSprite('niko', fr), 33, 43 - 13); g.drawImage(S.catSprite('gato', (fr + 1) % 2), 44, 43 - 13);
    g.drawImage(S.get('veleiro', { front: true }), 0, 0);
    if (!flip) return boatCv;
    const c2 = boatFrame.c2 || (boatFrame.c2 = document.createElement('canvas')); c2.width = 58; c2.height = 50;
    const g2 = c2.getContext('2d'); g2.imageSmoothingEnabled = false; g2.clearRect(0, 0, 58, 50); g2.translate(58, 0); g2.scale(-1, 1); g2.drawImage(boatCv, 0, 0);
    return c2;
  }
  function drawBoat(g) {
    const P = G.P, t = G.time(), bob = Math.round(Math.sin(t * 1.7) * 0.8);
    for (const w of boat.wake) { g.globalAlpha = Math.max(0, 0.7 - w.t / 2); const r = 2 + Math.floor(w.t * 4); g.fillStyle = '#ffffff'; g.fillRect(Math.round(w.x) - r, Math.round(w.y), r * 2, 1); }
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(10,40,90,.25)'; g.fillRect(Math.round(P.x) - 24, Math.round(P.y) + 1, 48, 2);
    g.drawImage(boatFrame(!!P.carFlip, t), Math.round(P.x) - 29, Math.round(P.y) - 44 + bob);
  }
  function drawSea(ctx, camX, camY, vw, vh) {
    const t = G.time();
    const x0 = Math.floor(camX / T16) - 1, y0 = Math.floor(camY / T16) - 1, x1 = Math.ceil((camX + vw) / T16) + 1, y1 = Math.ceil((camY + vh) / T16) + 1;
    ctx.fillStyle = '#2a6faa';
    for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
      if (gx >= 0 && gy >= 0 && gx < M.W && gy < M.H) continue;
      const h = M.hash(gx, gy, 31);
      if (h < 0.45) continue;
      const ox = Math.floor(h * 9) + Math.round(Math.sin(t * 0.8 + gx + gy) * 1.5);
      ctx.globalAlpha = 0.55; ctx.fillStyle = '#6fb6e0';
      ctx.fillRect(gx * T16 + ox, gy * T16 + Math.floor(M.hash(gx, gy, 32) * 12), 5 + Math.floor(h * 4), 1);
    }
    // borda: tiles fora do mapa na cor do mar fundo
    ctx.globalAlpha = 1;
  }

  /* piquenique */
  function startPicnic() {
    const L = P2(), e = ex(), P = G.P;
    if (e.piquenique > 0) { G.say('Deivid', L.piquenique_repetido, () => { e.piquenique++; G.save(); for (let i = 0; i < 8; i++) G.spawn('heart', P.x + 8, P.y - 20, true); }); return; }
    call('deivid'); G.save();
    picnic = { x: P.x, y: P.y, dx: P.x + 16, dy: P.y };
    snapDeivid(); F.deivid.x = picnic.dx; F.deivid.y = picnic.dy;
    const seq = L.piquenique.slice();
    const next = () => {
      if (!seq.length) { picnic = null; e.piquenique++; G.save(); G.toast(L.piquenique_toast, 2600); A.sfx('quest'); return; }
      for (let i = 0; i < 4; i++) G.spawn('heart', P.x + 8 + (Math.random() * 14 - 7), P.y - 22, true);
      G.say('', seq.shift(), next);
    };
    next();
  }

  /* ---------- modo foto ---------- */
  let lastBlob = null;
  function openPhoto() {
    if (boat) { G.closeMenu && G.closeMenu(); G.toast('Desembarque para tirar fotos. 📸', 2200); return; }
    G.closeMenu && G.closeMenu();
    G.setMode('photo'); document.body.classList.add('photo-mode');
    $('photoHint').textContent = P2().foto.dica; $('photoBar').hidden = false;
  }
  function closePhoto() {
    $('photoBar').hidden = true; $('photoRes').hidden = true; document.body.classList.remove('photo-mode');
    if (G.getMode() === 'photo' || G.getMode() === 'photoRes') G.setMode('play');
  }
  function shoot() {
    for (const k of Object.keys(F)) { const s = slot(k); F[k].x = s.x; F[k].y = s.y; F[k].mv = false; F[k].dir = 0; F[k].anim = 0; }
    G.P.dir = 0; G.P.moving = false;
    setTimeout(doShoot, 160);
  }
  function doShoot() {
    const cv = G.cv, F2 = P2().foto, e = ex();
    $('flash').classList.add('on'); setTimeout(() => $('flash').classList.remove('on'), 60);
    A.sfx('item');
    const vw = cv.width, vh = cv.height;
    const ar = 1 / 1.1;                                   // proporção da foto interna (largura / altura)
    let sw = Math.min(vw, vh * ar), sh = sw / ar;
    if (sh > vh) { sh = vh; sw = sh * ar; }
    const sx = (vw - sw) / 2, sy = (vh - sh) / 2;
    const OW = 900, pad = 36, iw = OW - pad * 2, ih = Math.round(iw / ar), bottom = 130, OH = pad + ih + bottom;
    const out = document.createElement('canvas'); out.width = OW; out.height = OH;
    const g = out.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, OW, OH);
    g.drawImage(cv, sx, sy, sw, sh, pad, pad, iw, ih);
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 3; g.strokeRect(pad, pad, iw, ih);
    g.fillStyle = '#14213d'; g.textAlign = 'center';
    g.font = '800 38px "Trebuchet MS", system-ui, sans-serif'; g.fillText(F2.legenda, OW / 2, pad + ih + 62);
    g.fillStyle = '#c4553a'; g.font = '700 28px "Trebuchet MS", system-ui, sans-serif';
    g.fillText(new Date().toLocaleDateString('pt-BR') + '  💙', OW / 2, pad + ih + 104);
    e.fotos++; G.save();
    out.toBlob(b => {
      lastBlob = b; const url = URL.createObjectURL(b);
      const img = $('photoImg'); if (img.dataset.url) URL.revokeObjectURL(img.dataset.url);
      img.dataset.url = url; img.src = url;
      $('photoShare').hidden = !(navigator.canShare && navigator.canShare({ files: [new File([b], 'foto.png', { type: 'image/png' })] }));
      $('photoBar').hidden = true; $('photoRes').hidden = false; G.setMode('photoRes');
    }, 'image/png');
  }
  function savePhoto() {
    if (!lastBlob) return;
    const a = document.createElement('a'); a.href = URL.createObjectURL(lastBlob); a.download = 'rumo-ao-farol-be-' + Date.now() + '.png';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function sharePhoto() {
    if (!lastBlob) return;
    const f = new File([lastBlob], 'rumo-ao-farol-be.png', { type: 'image/png' });
    navigator.share({ files: [f], title: P2().foto.legenda }).catch(() => {});
  }

  /* ---------- álbum ---------- */
  let fromAlbum = false;
  function openAlbum() {
    const L = P2().album, e = ex(), st = G.state;
    $('albumTitle').textContent = L.titulo;
    const grid = $('albumGrid'); grid.innerHTML = '';
    C.lembrancas.forEach((m, i) => {
      const found = !!st.memos[m.id];
      const b = document.createElement('button'); b.className = 'album-item'; b.disabled = !found;
      const src = found ? (m.fotos ? m.fotos[0].src : m.foto) : null;
      if (src) { const im = new Image(); im.alt = ''; im.src = src; im.onerror = () => { const d = document.createElement('div'); d.className = 'ph'; d.textContent = '♥'; im.replaceWith(d); }; b.appendChild(im); }
      else { const d = document.createElement('div'); d.className = 'ph'; d.textContent = found ? '♥' : '?'; b.appendChild(d); }
      const s = document.createElement('span'); s.textContent = found ? (i + 1) + '. ' + m.titulo : (i + 1) + '. ' + L.bloqueada; b.appendChild(s);
      if (found) b.addEventListener('click', () => { fromAlbum = true; $('album').hidden = true; G.setMode('play'); G.openMemo(i); });
      grid.appendChild(b);
    });
    const P = P2().pesca;
    $('albumInfo').textContent = fin() ? L['coleção'] + ' · ' + P.total.replace('{n}', e.pescas).replace('{p}', e.peixes).replace('{c}', e.conchas) + ' · ' + P2().bilhetes_contador.replace('{n}', Object.keys(e.bilhetes).length).replace('{t}', P2().bilhetes.length + 1) : '';
    $('albumLetter').hidden = !fin(); $('albumLetter').textContent = L.carta; $('albumClose').textContent = L.voltar;
    $('album').hidden = false; G.setMode('album');
  }
  function closeAlbum() { $('album').hidden = true; if (G.getMode() === 'album') G.setMode('play'); }
  function afterMemo() { if (fromAlbum) { fromAlbum = false; setTimeout(openAlbum, 60); } }

  /* ---------- escritório ---------- */
  let officeT = 0, officeRaf = 0;
  function enterOffice() {
    const O = P2().escritorio;
    $('officeTitle').textContent = O.titulo;
    const box = $('officeBtns'); box.innerHTML = '';
    let txt = $('officeText'); if (!txt) { txt = document.createElement('p'); txt.id = 'officeText'; box.parentNode.insertBefore(txt, box); }
    txt.textContent = O.entrada[0];
    O.itens.forEach(it => { const b = document.createElement('button'); b.className = 'btn alt'; b.textContent = it.nome; b.addEventListener('click', () => { A.sfx('blip'); let i = 0; txt.textContent = it.texto[0]; if (it.texto.length > 1) { const n = document.createElement('span'); void n; } txt.dataset.k = it.nome; txt.onclick = () => { i = (i + 1) % it.texto.length; txt.textContent = it.texto[i]; }; }); box.appendChild(b); });
    $('officeClose').textContent = O.sair;
    $('office').hidden = false; G.setMode('office'); officeT = 0;
    cancelAnimationFrame(officeRaf); const loop = () => { if ($('office').hidden) return; officeT += 1 / 60; drawOffice(); officeRaf = requestAnimationFrame(loop); }; loop();
  }
  function closeOffice() { $('office').hidden = true; cancelAnimationFrame(officeRaf); if (G.getMode() === 'office') G.setMode('play'); }
  function drawOffice() {
    const cv = $('officeCv'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const noite = ex().hora === 'noite', tarde = ex().hora === 'tarde';
    R(noite ? '#2b2d52' : '#f1e3cd', 0, 0, 160, 64);                       // parede
    R('#b7773f', 0, 64, 160, 32); R('#a1672f', 0, 64, 160, 2);              // piso
    for (let i = 0; i < 160; i += 20) R('#a1672f', i, 66, 1, 30);
    // janela com ilha e farol
    R('#14213d', 60, 8, 40, 34); R(noite ? '#10163a' : tarde ? '#f2a35e' : '#8fcfee', 62, 10, 36, 30);
    R(noite ? '#1c2f5c' : '#2c7ab5', 62, 30, 36, 10); R(noite ? '#2f5236' : '#69b04c', 62, 28, 36, 3);
    R('#f6ecd9', 78, 14, 4, 14); R('#c0392b', 78, 18, 4, 2); R('#c0392b', 78, 23, 4, 2); R('#8a5a35', 77, 12, 6, 2);
    if (Math.sin(officeT * 3) > 0) R('#fff3a8', 78, 10, 4, 2);
    R('#14213d', 79, 10, 1, 31);
    R('#c4553a', 56, 6, 48, 3);                                              // cortina
    // quadros de arte abstrata (nada de porta-retratos)
    R('#f6ecd9', 8, 12, 16, 14); R('#8a5a35', 8, 12, 16, 1); R('#c4553a', 11, 15, 7, 7); R('#2c3e6b', 16, 17, 6, 7);
    R('#f6ecd9', 130, 10, 18, 16); R('#2f5d46', 133, 13, 12, 10); R('#d9a441', 137, 15, 5, 5);
    // mesa do Júnior (esq) e do Deivid (dir)
    R('#7a4a2e', 10, 50, 54, 4); R('#5e3a22', 12, 54, 3, 14); R('#5e3a22', 58, 54, 3, 14);
    R('#7a4a2e', 96, 50, 54, 4); R('#5e3a22', 98, 54, 3, 14); R('#5e3a22', 144, 54, 3, 14);
    R('#14213d', 24, 36, 22, 14); R('#9fd3ee', 26, 38, 18, 10); R('#e07a5f', 28, 40, 6, 6); R('#f4d35e', 36, 40, 6, 3);
    // mesa do Deivid: dois monitores e o teclado
    R('#14213d', 98, 34, 22, 16); R('#101820', 100, 36, 18, 12);
    for (let i = 0; i < 4; i++) R(Math.sin(officeT * 2 + i) > -0.5 ? '#6bd18a' : '#e0525e', 102, 38 + i * 3, 2 + ((i * 5) % 8), 1);
    R('#14213d', 124, 34, 22, 16); R('#101820', 126, 36, 18, 12); R('#6bd18a', 128, 38, 6, 1); R('#9fd3ee', 128, 41, 10, 1); R('#9fd3ee', 128, 44, 8, 1);
    R('#ddd', 108, 47, 24, 3); R('#bbb', 108, 49, 24, 1);                   // teclado
    R('#f6ecd9', 49, 46, 6, 4); R('#c0392b', 50, 47, 4, 1); R('#fff', 55, 47, 1, 2);   // caneca de café do Júnior
    R('#2f5d46', 15, 44, 6, 6); R('#69b04c', 14, 40, 8, 5);                  // plantinha
    // cadeiras
    R('#2c5d7c', 30, 56, 14, 8); R('#2c5d7c', 31, 52, 12, 5);
    R('#7c3f2c', 112, 56, 14, 8); R('#7c3f2c', 113, 52, 12, 5);
    // prateleira da janela: o Niko dorme aqui
    R('#8a5a35', 58, 42, 38, 3); R('#6b4226', 58, 45, 38, 1);
    const br = Math.round(Math.sin(officeT * 2) * 0.6);
    R('#8f8f98', 64, 38 - br, 14, 4 + br); R('#4a4a55', 67, 38 - br, 1, 4 + br); R('#4a4a55', 71, 38 - br, 1, 4 + br); R('#4a4a55', 75, 38 - br, 1, 4 + br);
    R('#8f8f98', 77, 37, 4, 5); R('#4a4a55', 78, 37, 2, 1); R('#1b1517', 78, 39, 2, 1); R('#4a4a55', 62, 41, 3, 1);
    // Gato dorme no teclado do Deivid
    R('#fff', 110, 44 - br, 14, 4 + br); R('#8a5a35', 112, 44 - br, 5, 3); R('#1b1517', 119, 45 - br, 4, 3); R('#1b1517', 108, 45, 3, 2); R('#8a5a35', 123, 45, 3, 3);
    // tapete
    R('#c4553a', 54, 78, 52, 12); R('#f6ecd9', 56, 80, 48, 8); R('#c4553a', 60, 82, 40, 4);
    if (tarde) { g.fillStyle = 'rgba(255,140,60,.15)'; g.fillRect(0, 0, 160, 96); }
    if (noite) { g.fillStyle = 'rgba(8,16,64,.25)'; g.fillRect(0, 0, 160, 96); }
  }

  /* ---------- menu ---------- */
  /* ---------- contador de bilhetes (no alto da tela) e lista "o que fazer" ---------- */
  function notesInfo() { return { n: Object.keys(ex().bilhetes).length, t: P2().bilhetes.length + 1 }; }
  function updateNotesHud() {
    const el = $('hudNotes'); if (!el) return;
    const f = fin(); el.hidden = !f;
    if (f) { const { n, t } = notesInfo(); el.textContent = '💌 ' + n + '/' + t; el.classList.toggle('done', n >= t); }
  }
  function showFazer() {
    const { n, t } = notesInfo();
    G.say('', P2().o_que_fazer.map(s => s.split('{n}').join(n).split('{t}').join(t)));
  }
  function afterEnd() { updateNotesHud(); refreshMenu(); const e = ex(); if (!e.fazerVisto) { e.fazerVisto = true; G.save(); showFazer(); } }

  function refreshMenu() {
    if (!G) return;
    const L = P2().menu, e = ex(), f = fin();
    $('mExtras').hidden = !f;
    $('mFazer').textContent = L.fazer;
    updateNotesHud();
    $('mAlbum').textContent = L.album;
    $('mPhoto').textContent = L.foto;
    $('mDeivid').textContent = e.seg.deivid ? L.deivid_dispensar : L.deivid_chamar;
    $('mGatos').textContent = (e.seg.niko && e.seg.gato) ? L.gatos_dispensar : L.gatos_chamar;
    $('mHorario').textContent = L.horario + P2().horarios[e.hora];
    $('btnCam').hidden = !(f && G.getMode() !== 'title');
  }

  function init(api) {
    G = api; S = G.S; C = G.C; A = G.A; M = G.M;
    pickSpots(); initPositions(); ex(); applyMood(); updateNotesHud();
    $('mAlbum').addEventListener('click', () => { G.closeMenu(); openAlbum(); });
    $('mFazer').addEventListener('click', () => { G.closeMenu(); showFazer(); });
    $('mPhoto').addEventListener('click', () => { G.closeMenu(); openPhoto(); });
    $('btnCam').addEventListener('click', () => { if (G.getMode() === 'play') openPhoto(); });
    $('mDeivid').addEventListener('click', () => { if (boat) { G.toast('Todos estão a bordo! ⛵', 1800); return; } const e = ex(); if (e.seg.deivid) dismiss('deivid'); else { call('deivid'); snapDeivid(); G.toast(P2().deivid_chamado, 2200); } G.save(); refreshMenu(); });
    $('mGatos').addEventListener('click', () => { if (boat) { G.toast('Todos estão a bordo! ⛵', 1800); return; } const e = ex(), on = !(e.seg.niko && e.seg.gato); if (on) { call('niko'); call('gato'); trail.length = 0; G.toast(P2().gatos_seguir, 2200); } else { dismiss('niko', true); dismiss('gato', true); G.toast(P2().gatos_ficar, 2200); } G.save(); refreshMenu(); });
    $('mHorario').addEventListener('click', () => { const e = ex(); setHora(HORAS[(HORAS.indexOf(e.hora) + 1) % HORAS.length]); });
    $('photoShot').addEventListener('click', shoot);
    $('photoClose').addEventListener('click', closePhoto);
    $('photoDone').addEventListener('click', closePhoto);
    $('photoAgain').addEventListener('click', () => { $('photoRes').hidden = true; $('photoBar').hidden = false; G.setMode('photo'); });
    $('photoSave').addEventListener('click', savePhoto);
    $('photoShare').addEventListener('click', sharePhoto);
    $('albumClose').addEventListener('click', closeAlbum);
    $('albumLetter').addEventListener('click', () => { closeAlbum(); G.openLetter(); });
    $('officeClose').addEventListener('click', closeOffice);
    window.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      const m = G.getMode();
      if (m === 'album') closeAlbum(); else if (m === 'office') closeOffice(); else if (m === 'photo' || m === 'photoRes') closePhoto(); else if (m === 'choice') { closeChoice(); void choiceCb; }
    });
  }

  return {
    choose, afterEnd, notesInfo, showFazer, init, update, collect, interactables, boating, boatMove, boatHome: () => boat ? boat.home : null, embark, disembark, drawSea, follows, drawTint, drawFireflies, refreshMenu, afterMemo, enterOffice,
    catsDrawn: () => fin(), deividDrawn: () => fin(), deividSolid: () => (fin() && !follows('deivid')) ? F.deivid : null,
    get spots() { return { fish: fishSpots, bottles: bottleSpots }; }, get followers() { return F; },
    api: { boatFree, nearLand, setHora, openAlbum, closeAlbum, openPhoto, closePhoto, shoot, startFish, finishFish, readNote, startPicnic, catMenu, deividMenu, throwBall, enterOffice, closeOffice, ex, trail, get ball() { return ball; }, get picnic() { return picnic; }, get fishing() { return fishing; } }
  };
})();
