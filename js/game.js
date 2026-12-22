/* Motor do jogo: movimento, colisão, interação, missões, lembranças, final. */
(function () {
  'use strict';
  const NMEMO = window.CONTENT.lembrancas.length;
  const NQUESTS = window.CONTENT.lembrancas.filter(l => l.missao).length;
  const C = window.CONTENT, M = window.MAP, S = window.SPR, A = window.AUDIO;
  const TILE = 16, POI = M.POI;
  const SAVE_KEY = /[?&]teste\b/.test(location.search) ? 'ilha-dos-bes-teste' : 'ilha-dos-bes-v1';   // ?teste usa um save separado
  const DEV = /[?&]dev\b/.test(location.search);
  const $ = id => document.getElementById(id);

  /* =========================== ESTADO / SALVAMENTO =========================== */
  function defaults() {
    return { memos: {}, hearts: {}, items: {}, quests: {}, rewards: {}, pots: {}, pools: {}, cats: {}, lighted: false, alertaGatos: false, chave: 0, avisou: false, finished: false, intro: false, uber: 0, visita: 0, started: false, sound: true, x: POI.start[0] * TILE, y: POI.start[1] * TILE, dir: 0 };
  }
  let state = defaults();
  let memStore = null; // se localStorage falhar
  // saves antigos: sem abertura de Uber
  function migrate(saved) {
    if (saved.uber === undefined && saved.intro) state.uber = 2;
    if (state.visita === 0 && (state.memos.chile || state.memos.vida)) state.visita = 3;
    const nh = Object.keys(state.hearts || {}).length + Object.keys(state.rewards || {}).length;
    if (state.lighted && (Object.keys(state.memos || {}).length < NMEMO || nh < POI.hearts.length + NQUESTS + 1)) { state.lighted = false; state.finished = false; }
    if (state.lighted) state.chave = 2;                       // saves antigos: farol já aceso
    else if (state.chave === 2) state.chave = 0;
  }
  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) { const o = JSON.parse(raw); if (o && o.v === 1) { state = Object.assign(defaults(), o.d); migrate(o.d); } }
    } catch (e) { if (memStore) state = Object.assign(defaults(), memStore); }
  }
  function save() {
    memStore = state;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, d: state })); } catch (e) { /* modo privado: segue sem salvar */ }
  }
  const memoCount = () => Object.keys(state.memos).length;
  const TOTAL_HEARTS = POI.hearts.length + NQUESTS + 1;   // corações do mapa + 1 por missão + a visita à casa da mãe
  const heartCount = () => Object.keys(state.hearts).length + Object.keys(state.rewards).length;

  /* =========================== CANVAS / CÂMERA =========================== */
  const cv = $('game'), ctx = cv.getContext('2d');
  let sc = 3, vw = 0, vh = 0; // escala (px de dispositivo por px lógico), viewport lógico
  const cam = { x: 0, y: 0 };
  let zoomOut = false;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const w = window.innerWidth, h = window.innerHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    // zoom pela menor dimensão: ~10 tiles na lateral curta em celulares, mais em telas grandes
    const short = Math.min(w, h);
    const tilesShort = short < 520 ? 10 : short < 800 ? 11.5 : 13;
    sc = Math.max(2, Math.round((short * dpr) / (TILE * tilesShort)));
    if (zoomOut) sc = Math.max(0.5, Math.min(cv.width / (M.W * TILE), cv.height / (M.H * TILE)));   // mapa inteiro na tela
    vw = Math.ceil(cv.width / sc); vh = Math.ceil(cv.height / sc);
    ctx.imageSmoothingEnabled = false;
  }
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => setTimeout(resize, 150));
  resize();

  /* =========================== ENTIDADES =========================== */
  let sit = null; const SEATS = [[37.5, 28.95], [40.5, 28.95]];   // cadeiras da Tabatinga 2: Júnior à esquerda, Deivid à direita
  const P = { x: state.x, y: state.y, dir: 0, anim: 0, moving: false };
  const npcList = [
    ['chico', 'chico'], ['aurora', 'aurora'], ['lala', 'lala'], ['ze', 'ze'], ['marcos', 'marcos'], ['albano', 'albano']
  ].map(([id, style]) => ({ id, style, x: POI.npcs[id][0] * TILE, y: POI.npcs[id][1] * TILE, dir: 0 }));
  const gelinho = { id: 'gelinho', x: POI.npcs.gelinho[0] * TILE, y: POI.npcs.gelinho[1] * TILE };
  const celiane = { id: 'celiane', style: 'celiane', x: 10.9 * TILE, y: 11.9 * TILE, dir: 2 };
  let celianeOut = false;
  const celianeOn = () => state.visita === 1;
  const deivid = { id: 'deivid', x: POI.deivid[0] * TILE, y: POI.deivid[1] * TILE, dir: 3 };
  const npcById = {}; npcList.forEach(n => npcById[n.id] = n);

  const ITEM_INFO = {
    concha1: { quest: 'chico', nome: 'uma concha' }, concha2: { quest: 'chico', nome: 'uma concha' }, concha3: { quest: 'chico', nome: 'uma concha' },
    boia1: { quest: 'marcos', nome: 'uma boia' }, boia2: { quest: 'marcos', nome: 'uma boia' }, boia3: { quest: 'marcos', nome: 'uma boia' },
    sombrinha: { quest: 'aurora', nome: 'a sombrinha de frevo' }, cenoura: { quest: 'gelinho', nome: 'uma cenoura' }
  };
  const QUESTS = {
    chico: { ids: ['concha1', 'concha2', 'concha3'], store: 'items' },
    aurora: { ids: ['sombrinha'], store: 'items' },
    gelinho: { ids: ['cenoura'], store: 'items' },
    lala: { ids: ['pot0', 'pot1', 'pot2'], store: 'pots' },
    cleide: { ids: ['niko', 'gato'], store: 'cats' },
    ze: { ids: ['pool0', 'pool1', 'pool2'], store: 'pools' },
    marcos: { ids: ['boia1', 'boia2', 'boia3'], store: 'items' }
  };
  const remaining = q => QUESTS[q].ids.filter(id => !state[QUESTS[q].store][id]).length;
  // itens, vasos e gatinhos de uma missão só aparecem depois de aceitá-la com o morador
  const questOn = q => (state.quests[q] || 0) >= 1;

  /* =========================== SOLIDEZ / MOVIMENTO =========================== */
  const gateClosed = () => !state.lighted;
  function tileBlocked(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= M.W || ty >= M.H) return true;
    if (M.blocked[ty][tx]) return true;
    if (gateClosed() && ty === 10 && (tx === 23 || tx === 24)) return true;
    return false;
  }
  /* Se o boneco estiver preso (save antigo, teleporte), leva ao ponto livre mais próximo. */
  function unstick() {
    if (!boxBlocked(P.x, P.y)) return false;
    const cx = P.x, cy = P.y;
    for (let r = 4; r <= 400; r += 4) for (let a = 0; a < 24; a++) {
      const x = cx + Math.cos(a / 24 * Math.PI * 2) * r, y = cy + Math.sin(a / 24 * Math.PI * 2) * r;
      if (!boxBlocked(x, y) && !hitsSolid(x, y)) { P.x = x; P.y = y; return true; }
    }
    P.x = POI.start[0] * TILE; P.y = POI.start[1] * TILE; return true;
  }
  function boxBlocked(x, y) {
    const x0 = Math.floor((x - 4) / TILE), x1 = Math.floor((x + 3.99) / TILE);
    const y0 = Math.floor((y - 5) / TILE), y1 = Math.floor((y - 0.01) / TILE);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (tileBlocked(tx, ty)) return true;
    return false;
  }
  function solids() {
    const list = npcList.concat([gelinho]);
    if (state.lighted && !(window.EXTRAS && state.finished)) list.push(deivid);
    else if (window.EXTRAS && state.finished) { const d = EXTRAS.deividSolid(); if (d) list.push(d); }
    if (celianeOn()) list.push(celiane);
    return list;
  }
  function hitsSolid(x, y) {
    for (const s of solids()) { if (Math.hypot(x - s.x, (y - 3) - (s.y - 3)) < 8) return s; }
    return null;
  }
  function tryMove(dx, dy) {
    if (boating()) { EXTRAS.boatMove(dx, dy); return; }
    if (dx) {
      const nx = P.x + dx;
      if (!boxBlocked(nx, P.y)) { const h = hitsSolid(nx, P.y); if (!h || Math.abs(nx - h.x) > Math.abs(P.x - h.x)) P.x = nx; }
    }
    if (dy) {
      const ny = P.y + dy;
      if (!boxBlocked(P.x, ny)) { const h = hitsSolid(P.x, ny); if (!h || Math.abs(ny - h.y) > Math.abs(P.y - h.y)) P.y = ny; }
    }
  }

  /* =========================== ENTRADA =========================== */
  let mode = 'title'; // title | play | dialog | modal | letter | cutscene | menu
  const keys = new Set();
  let joy = { x: 0, y: 0, id: null };
  function inputVec() {
    let x = 0, y = 0;
    if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A')) x -= 1;
    if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) x += 1;
    if (keys.has('ArrowUp') || keys.has('w') || keys.has('W')) y -= 1;
    if (keys.has('ArrowDown') || keys.has('s') || keys.has('S')) y += 1;
    if (!x && !y) { x = joy.x; y = joy.y; }
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    return [x, y];
  }
  window.addEventListener('keydown', e => {
    if (e.key === 'Tab') return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    document.body.classList.add('mouse');
    if (e.key === 'Escape') { if (mode === 'play') openMenu(); else if (mode === 'menu') closeMenu(); return; }
    if (e.key === 'e' || e.key === 'E' || e.key === 'Enter' || e.key === ' ') { if (!e.repeat) action(); return; }
    keys.add(e.key);
  });
  window.addEventListener('keyup', e => { keys.delete(e.key); });
  window.addEventListener('blur', () => { keys.clear(); joy = { x: 0, y: 0, id: null }; resetKnob(); });

  // joystick virtual
  const joyEl = $('joy'), knob = $('knob');
  function resetKnob() { knob.style.transform = 'translate(0,0)'; }
  function joyMove(e) {
    const r = joyEl.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2 - 8;
    let dx = e.clientX - cx, dy = e.clientY - cy; const l = Math.hypot(dx, dy);
    if (l > R) { dx = dx / l * R; dy = dy / l * R; }
    knob.style.transform = `translate(${dx}px,${dy}px)`;
    const mx = dx / R, my = dy / R, m = Math.hypot(mx, my);
    joy.x = m < 0.2 ? 0 : mx; joy.y = m < 0.2 ? 0 : my;
  }
  joyEl.addEventListener('pointerdown', e => { e.preventDefault(); joy.id = e.pointerId; try { joyEl.setPointerCapture(e.pointerId); } catch (_) {} joyMove(e); A.resume(); });
  joyEl.addEventListener('pointermove', e => { if (e.pointerId === joy.id) { e.preventDefault(); joyMove(e); } });
  const joyEnd = e => { if (e.pointerId === joy.id) { joy = { x: 0, y: 0, id: null }; resetKnob(); } };
  joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd);
  $('btnA').addEventListener('pointerdown', e => { e.preventDefault(); action(); });

  // sem zoom acidental
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault()));
  document.addEventListener('touchmove', e => { if (!e.target.closest('.card, #letterBody')) e.preventDefault(); }, { passive: false });
  document.addEventListener('dblclick', e => e.preventDefault());
  document.addEventListener('contextmenu', e => e.preventDefault());
  let lastTouchEnd = 0;
  document.addEventListener('touchend', e => { const n = Date.now(); if (n - lastTouchEnd < 350 && !e.target.closest('button')) e.preventDefault(); lastTouchEnd = n; }, { passive: false });
  if (window.matchMedia && !window.matchMedia('(pointer: coarse)').matches) document.body.classList.add('mouse');
  window.addEventListener('touchstart', () => document.body.classList.remove('mouse'), { once: true, passive: true });

  /* =========================== UI: toast, HUD =========================== */
  let toastT = null;
  function toast(msg, ms) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms || 2300);
  }
  const heartURL = S.iconHeart(false), starURL = S.iconStar();
  $('heartIcon').src = heartURL;
  function buildHud() {
    const m = $('hudMemos'); m.innerHTML = '';
    for (let i = 0; i < NMEMO; i++) { const im = document.createElement('img'); im.className = 'star' + (i < memoCount() ? ' on' : ''); im.src = starURL; im.alt = ''; m.appendChild(im); }
    const sp = document.createElement('span'); sp.textContent = memoCount() + '/' + NMEMO; m.appendChild(sp);
    $('heartCount').textContent = heartCount() + '/' + TOTAL_HEARTS;
  }

  /* =========================== DIÁLOGO =========================== */
  let dlg = null;
  function say(name, lines, onEnd) {
    lines = [].concat(lines);
    dlg = { name, lines, i: 0, pos: 0, onEnd, acc: 0 };
    prevMode = mode === 'dialog' ? prevMode : mode;
    mode = 'dialog';
    $('dlgName').textContent = name; $('dlgName').hidden = !name;
    $('dialog').hidden = false; $('dlgText').textContent = ''; $('dlgArrow').style.visibility = 'hidden';
    A.sfx('blip');
  }
  let prevMode = 'play';
  function advanceDialog() {
    if (!dlg) return;
    const full = dlg.lines[dlg.i];
    if (dlg.pos < full.length) { dlg.pos = full.length; renderDlg(); return; }
    dlg.i++;
    if (dlg.i >= dlg.lines.length) {
      const cb = dlg.onEnd; dlg = null; $('dialog').hidden = true; mode = 'play';
      if (cb) cb();
      return;
    }
    dlg.pos = 0; dlg.acc = 0; renderDlg(); A.sfx('blip');
  }
  function renderDlg() {
    if (!dlg) return;
    const full = dlg.lines[dlg.i];
    $('dlgText').textContent = full.slice(0, Math.floor(dlg.pos));
    $('dlgArrow').style.visibility = dlg.pos >= full.length ? 'visible' : 'hidden';
  }
  function updateDlg(dt) {
    if (!dlg) return;
    const full = dlg.lines[dlg.i];
    if (dlg.pos < full.length) {
      const before = Math.floor(dlg.pos);
      dlg.pos = Math.min(full.length, dlg.pos + dt * 55);
      if (Math.floor(dlg.pos) !== before && Math.floor(dlg.pos) % 3 === 0) A.sfx('talk');
      renderDlg();
    }
  }

  /* =========================== MISSÕES =========================== */
  function talkQuest(id) {
    const N = C.npcs[id], q = QUESTS[id], st = state.quests[id] || 0;
    if (st === 0 && !stageReached(questStage[id])) return say(N.nome, N.bloqueado);
    const rep = s => s.replace('{faltam}', remaining(id));
    if (st === 0) {
      say(N.nome, N.inicio, () => {
        state.quests[id] = 1; save();
        A.sfx('item'); toast('Missão aceita! Procure pela ilha.');
        if (remaining(id) === 0) finishQuest(id);
      });
    } else if (st === 1) {
      if (remaining(id) === 0) finishQuest(id);
      else say(N.nome, N.andamento.map(rep), () => offerHint(id));
    } else {
      // depois do final, o Seu Marcos já explica como embarcar (ou que está tudo pronto)
      let dep = N.depois;
      if (id === 'marcos' && state.finished && window.EXTRAS && N.depois_final) dep = ['deivid', 'niko', 'gato'].every(k => EXTRAS.follows(k)) ? N.depois_junto : N.depois_final;
      if (id === 'chico' && state.finished && window.EXTRAS) say(N.nome, dep, () => EXTRAS.choose(C.sorvete.titulo, [{ label: C.sorvete.botao, fn: sorveteDepois }]));
      else say(N.nome, dep);
    }
  }
  /* ---- dicas: quem pediu a ajuda dá uma pista por região (sem seta) ---- */
  function spotFor(q, id) {
    if (q === 'lala') return potSpots.find(p => p.id === id);
    if (q === 'ze') return poolSpots.find(p => p.id === id);
    if (q === 'cleide') return catSpots[id];
    return itemSpots.find(i => i.id === id);
  }
  function whereIs(x, y) {
    const tx = x / TILE, ty = y / TILE, dx = tx - 24, dy = ty - 20;
    const ns = dy < -6 ? 'n' : dy > 6 ? 's' : '', ew = dx < -7 ? 'o' : dx > 7 ? 'l' : '';
    const nome = { n: 'norte', s: 'sul', o: 'oeste', l: 'leste', no: 'noroeste', nl: 'nordeste', so: 'sudoeste', sl: 'sudeste' }[ns + ew];
    const reg = nome ? 'no ' + nome + ' da ilha' : 'no centro da ilha';
    let best = null, bd = 1e9;
    for (const l of C.dica.lugares) { const d = Math.hypot(l.x - tx, l.y - ty); if (d < bd) { bd = d; best = l; } }
    return reg + ', ' + best.txt;
  }
  function giveHint(q) {
    const rest = QUESTS[q].ids.filter(id => !state[QUESTS[q].store][id]);
    if (!rest.length) return;
    let best = null, bd = 1e9;
    for (const id of rest) { const s = spotFor(q, id); if (!s) continue; const d = Math.hypot(P.x - s.x, P.y - s.y); if (d < bd) { bd = d; best = { id, s }; } }
    if (!best) return;
    const txt = C.dica.modelos[q].replace('{gato}', best.id === 'niko' ? 'Niko' : 'Gato').replace('{onde}', whereIs(best.s.x, best.s.y));
    say(C.npcs[q].nome, [txt]);
  }
  function offerHint(q) {
    if (!window.EXTRAS || remaining(q) === 0) return;
    EXTRAS.choose(C.dica.titulo, [{ label: C.dica.botao, fn: () => giveHint(q) }]);
  }
  function finishQuest(id) {
    const N = C.npcs[id];
    say(N.nome, N.fim, () => {
      state.quests[id] = 2; state.rewards[id] = true; save(); buildHud(); A.sfx('quest');
      toast('Missão cumprida! +1 coração dourado');
      checkLight();
      for (let i = 0; i < 10; i++) spawn('heart', npcPos(id)[0], npcPos(id)[1] - 16, true);
    });
  }
  // a missão dos gatos não tem morador: quem "fala" é a nossa casa
  function npcPos(id) { if (id === 'cleide') return [POI.npcs.cleide[0] * TILE, POI.npcs.cleide[1] * TILE]; const n = id === 'gelinho' ? gelinho : npcById[id]; return [n.x, n.y]; }

  /* =========================== LEMBRANÇAS =========================== */
  let memoOpenAt = 0;
  let lastMemoId = null;
  function fillPhotos(m) {
    const box = $('memoPhoto'); box.innerHTML = '';
    const fotos = m.fotos || [{ src: m.foto, pos: m.fotoPos, legenda: m.legenda }];
    box.style.aspectRatio = m.ratio || '';
    const dots = $('memoDots'); dots.innerHTML = ''; dots.hidden = fotos.length < 2;
    let cur = 0;
    const show = (i) => {
      cur = i; const f = fotos[i];
      $('memoCaption').textContent = f.legenda || '';
      [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
      const ph = () => {
        box.innerHTML = '<div class="ph"><b>♥</b>Aqui vai uma foto nossa' + (DEV ? '<code>' + f.src + '</code>' : '') + '</div>';
      };
      if (!f.src) return ph();
      const img = new Image(); img.alt = m.titulo; img.draggable = false;
      img.onload = () => { if (cur === i) { box.innerHTML = ''; box.appendChild(img); } };
      img.style.objectPosition = f.pos || '50% 40%';
      img.onerror = ph; img.src = f.src;
      ph();
    };
    fotos.forEach((_, i) => { const d = document.createElement('i'); dots.appendChild(d); });
    box.onclick = fotos.length > 1 ? () => { A.sfx('memo'); show((cur + 1) % fotos.length); } : null;
    box.classList.toggle('multi', fotos.length > 1);
    show(0);
  }
  /* galerias de fotos (Rio de Janeiro, Tabatinga 2): usam a mesma janela das lembranças, mas não contam como lembrança */
  function openGaleria(key) {
    const g = C.galerias[key]; if (!g) return;
    lastMemoId = null; modalFirst = false;
    $('memoCount').textContent = g.rotulo; $('memoTitle').textContent = g.titulo; $('memoText').textContent = g.texto;
    $('memoFig').style.transform = 'rotate(-1.2deg)';
    fillPhotos(g);
    $('memo').hidden = false; $('memo').querySelector('.card').scrollTop = 0;
    mode = 'modal'; memoOpenAt = performance.now(); A.sfx('memo');
  }
  function openMemo(idx) {
    const m = C.lembrancas[idx];
    const first = !state.memos[m.id]; lastMemoId = m.id;
    state.memos[m.id] = true; save(); buildHud();
    $('memoCount').textContent = 'Lembrança ' + (idx + 1) + ' de ' + NMEMO;
    $('memoTitle').textContent = m.titulo;
    $('memoText').textContent = m.texto;
    $('memoFig').style.transform = 'rotate(' + (idx % 2 ? 1.6 : -1.6) + 'deg)';
    fillPhotos(m);
    $('memo').hidden = false; $('memo').querySelector('.card').scrollTop = 0;
    mode = 'modal'; memoOpenAt = performance.now();
    A.sfx('memo');
    if (first) for (let i = 0; i < 14; i++) spawn('heart', P.x, P.y - 10, true);
    modalFirst = first;
  }
  let modalFirst = false;
  function closeMemo() {
    if (performance.now() - memoOpenAt < 500) return;
    $('memo').hidden = true; mode = 'play';
    if (window.EXTRAS) EXTRAS.afterMemo();
    if (lastMemoId === 'mudanca' && state.visita === 0) setTimeout(startVisita, 1100);
    if (lastMemoId === 'rio' && modalFirst) setTimeout(showAlerta, 500);
    if (allDone() && !state.lighted) checkLight();
    else if (modalFirst) {
      if (memoCount() < NMEMO) toast('Lembrança guardada! ' + memoCount() + '/' + NMEMO + ' · outra lembrança surgiu pela ilha ✨', 3400);
      else toast('Todas as lembranças! Faltam ' + heartsLeft() + ' corações pra acender o farol 💛', 4200);
    }
  }
  // o farol acende quando TODAS as lembranças e TODOS os corações foram encontrados
  const allDone = () => memoCount() >= NMEMO && heartCount() >= TOTAL_HEARTS;
  const heartsLeft = () => TOTAL_HEARTS - heartCount();
  // tudo encontrado: avisa para falar com o faroleiro (que entrega a chave do portão)
  function checkLight() {
    if (state.lighted || state.chave > 0 || state.avisou || !allDone()) return;
    state.avisou = true; save(); A.sfx('light');
    setTimeout(() => say('', C.farol_pronto), 350);
  }
  function giveKey() {
    const N = C.npcs.albano;
    say(N.nome, N.chave, () => {
      state.chave = 1; save(); A.sfx('quest');
      toast('Você ganhou a chave do farol! 🗝️ Vá até o portão.', 4200);
      for (let i = 0; i < 10; i++) spawn('heart', npcById.albano.x, npcById.albano.y - 16, true);
    });
  }
  function openGate() {
    state.lighted = true; state.chave = 2; save(); A.sfx('light'); M.farol.variant = { lit: true };
    for (let i = 0; i < 12; i++) spawn('spark', POI.farolFront[0] * TILE + Math.random() * 20 - 10, POI.farolFront[1] * TILE - 8, true);
    say('', C.portao_abriu, () => setTimeout(() => say('', C.farol_acendeu), 250));
  }
  $('memoClose').addEventListener('click', () => closeMemo());
  /* aviso URGENTE no centro da tela, com botão FECHAR */
  function showAlerta() {
    if (state.alertaGatos || (state.quests.cleide || 0) > 0 || mode !== 'play') return;
    $('alertaText').textContent = C.npcs.cleide.urgente; $('alerta').hidden = false; mode = 'alerta'; A.sfx('quest');
  }
  /* bilhete de abertura: aparece uma vez, antes da narração inicial */
  let aberturaCb = null, aberturaT = 0;
  function showAbertura(cb) {
    const B = C.abertura.bilhete;
    $('aberturaTitulo').textContent = B.titulo; $('aberturaClose').textContent = B.botao;
    const box = $('aberturaTexto'); box.innerHTML = '';
    B.linhas.forEach(l => { const p = document.createElement('p'); p.textContent = l; box.appendChild(p); });
    aberturaCb = cb; aberturaT = performance.now(); $('abertura').hidden = false; mode = 'bilhete'; A.sfx('quest');
  }
  $('aberturaClose').addEventListener('click', () => { $('abertura').hidden = true; const cb = aberturaCb; aberturaCb = null; mode = state.uber === 0 ? 'cutscene' : 'play'; if (cb) cb(); });
  $('alertaClose').addEventListener('click', () => { $('alerta').hidden = true; if (mode === 'alerta') mode = 'play'; state.alertaGatos = true; save(); });

  /* =========================== FINAL =========================== */
  let hug = null;
  function startEnding() {
    mode = 'cutscene';
    say(C.deivid.nome, C.deivid.chegada, () => {
      mode = 'cutscene';
      hug = { t: 0 }; A.sfx('hug');
      const hx = deivid.x - 5, hy = deivid.y;
      for (let i = 0; i < 36; i++) setTimeout(() => spawn('heart', hx + (Math.random() * 36 - 18), hy - 26, true), i * 110);
      setTimeout(() => say(C.deivid.nome, C.deivid.depois_abraco, () => { hug = null; openLetter(); }), 4200);
    });
  }
  function openLetter() {
    mode = 'letter';
    const env = $('envelope'); env.classList.remove('open'); env.hidden = false;
    $('paper').hidden = true; $('letter').hidden = false;
    letterOpened = false;
  }
  let letterOpened = false;
  function openEnvelope() {
    if (letterOpened) return; letterOpened = true;
    $('envelope').classList.add('open'); A.sfx('open');
    setTimeout(() => {
      $('envelope').hidden = true;
      const L = C.carta, body = $('letterBody'); body.innerHTML = '';
      const add = (cls, txt, i) => { const p = document.createElement('p'); if (cls) p.className = cls; p.textContent = txt; p.classList.add('fade-in'); p.style.animationDelay = (i * 0.5) + 's'; body.appendChild(p); };
      let i = 0; add('sal', L.saudacao, i++); L.paragrafos.forEach(t => add('', t, i++)); add('sig', L.assinatura, i++);
      body.scrollTop = 0;
      $('paper').hidden = false;
    }, 700);
  }
  $('envelope').addEventListener('click', openEnvelope);
  $('envelope').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEnvelope(); } });
  $('letterClose').addEventListener('click', () => {
    $('letter').hidden = true;
    if (!state.finished) {
      state.finished = true; save();
      $('endTitle').textContent = C.fim.titulo; $('endText').textContent = C.fim.texto;
      $('endcard').hidden = false; mode = 'modal-end';
    } else mode = 'play';
  });
  $('endExplore').addEventListener('click', () => { $('endcard').hidden = true; mode = 'play'; if (window.EXTRAS) EXTRAS.afterEnd(); });
  $('endReread').addEventListener('click', () => { $('endcard').hidden = true; openLetter(); });

  /* =========================== INTERAÇÕES =========================== */
  const SIGN = {
    placaRua: () => say('Placa', ['Rua da Aurora, Recife.', 'Dizem que aqui os corações disparam mais rápido. ♥']),
    placaViagens: () => say('Placa', ['Chile ❄️  ·  Jalapão 🌾  ·  Natal  ·  Recife  ·  Rio de Janeiro  ·  Praia de Tabatinga 2', 'E o próximo destino ainda está por vir…'])
  };
  const MEMO_IDS = C.lembrancas.map(l => l.id);
  // ordem da aventura: cada etapa só chega depois da lembrança anterior; se tem missão, só depois de cumpri-la
  const stageReached = i => (i === 0 || !!state.memos[MEMO_IDS[i - 1]]) && (C.lembrancas[i].requer !== 'visita' || state.visita === 3);
  const questStage = {}; C.lembrancas.forEach((l, i) => { if (l.missao) questStage[l.missao] = i; });
  const memoAvail = s => !!state.memos[s.id] || (stageReached(s.i) && (!C.lembrancas[s.i].missao || state.quests[C.lembrancas[s.i].missao] === 2));
  const memoSpots = MEMO_IDS.map((id, i) => ({ id, i, x: POI.spots[id][0] * TILE, y: POI.spots[id][1] * TILE }));
  const poolSpots = POI.pools.map((p, i) => ({ id: 'pool' + i, x: p[0] * TILE, y: p[1] * TILE }));
  const potSpots = POI.pots.map((p, i) => ({ id: 'pot' + i, x: p[0] * TILE, y: p[1] * TILE }));
  const catSpots = { niko: { x: POI.cats.niko[0] * TILE, y: POI.cats.niko[1] * TILE }, gato: { x: POI.cats.gato[0] * TILE, y: POI.cats.gato[1] * TILE } };
  const porch = { niko: { x: POI.porchCats.niko[0] * TILE, y: POI.porchCats.niko[1] * TILE }, gato: { x: POI.porchCats.gato[0] * TILE, y: POI.porchCats.gato[1] * TILE } };
  const heartSpots = POI.hearts.map((p, i) => ({ id: i, x: p[0] * TILE, y: p[1] * TILE }));
  const itemSpots = Object.keys(POI.items).map(id => ({ id, x: POI.items[id][0] * TILE, y: POI.items[id][1] * TILE }));

  const boating = () => !!(window.EXTRAS && EXTRAS.boating());
  function interactables() {
    if (state.uber === 1) return [];
    if (boating()) return EXTRAS.interactables();
    if (sit) return [{ x: P.x, y: P.y, r: 9999, label: 'Levantar', use: () => { sit = null; }, prio: 99 }];
    const out = [];
    if (celianeOn()) out.push({ x: celiane.x, y: celiane.y, r: 22, label: 'Falar', use: talkCeliane, prio: 3 });
    for (const n of npcList) out.push({ x: n.x, y: n.y, r: 22, label: 'Falar', use: () => talkNpc(n.id) });
    out.push({ x: gelinho.x, y: gelinho.y, r: 22, label: 'Falar', use: () => talkQuest('gelinho') });
    for (const s of memoSpots) if (memoAvail(s)) out.push({ x: s.x, y: s.y, r: 20, label: 'Lembrança', use: () => openMemo(s.i), prio: 2 });
    for (const p of poolSpots) if (!state.pools[p.id] && questOn('ze')) out.push({ x: p.x, y: p.y, r: 20, label: 'Boiar', use: () => boiar(p.id) });
    for (const p of potSpots) if (!state.pots[p.id] && questOn('lala')) out.push({ x: p.x, y: p.y, r: 18, label: 'Cuidar', use: () => carePot(p.id) });
    for (const k of ['niko', 'gato']) if (!state.cats[k] && questOn('cleide')) out.push({ x: catSpots[k].x, y: catSpots[k].y, r: 20, label: 'Pegar', use: () => findCat(k) });
    out.push({ x: 20.5 * TILE, y: 20.6 * TILE, r: 16, label: 'Abrir', use: () => doorHome() });
    out.push({ x: 9.5 * TILE, y: 11.6 * TILE, r: 16, label: 'Abrir', use: () => state.finished ? visitaCeliane() : say('Casa da Celiane', C.abertura.casaMae) });
    const TB = POI.tabatinga;
    const sentar = () => {
      if (!(state.finished && window.EXTRAS && EXTRAS.follows('deivid'))) { say('', state.finished ? C.abertura.tabatinga.falta_deivid : C.abertura.tabatinga.falta_deivid_antes); return; }
      sit = {};
      const burst = () => { for (let k = 0; k < 6; k++) spawn('heart', (SEATS[0][0] + SEATS[1][0]) / 2 * TILE + Math.random() * 16 - 8, SEATS[0][1] * TILE - 20, true); };
      if (state.extra && state.extra.sentouTab) { burst(); toast('Sentados juntos. Ande para levantar.', 2200); return; }
      say('', C.abertura.tabatinga.sentar, () => { burst(); if (state.extra) { state.extra.sentouTab = true; save(); } openGaleria('tabatinga'); });
    };
    out.push({ x: TB.sentar[0] * TILE, y: TB.sentar[1] * TILE, r: 22, label: 'Sentar', use: sentar, prio: 1 });
    for (const [sx, sy] of SEATS) out.push({ x: sx * TILE, y: (sy - 0.5) * TILE, r: 26, label: 'Sentar', use: sentar, prio: 1 });
    out.push({ x: TB.cais[0] * TILE, y: TB.cais[1] * TILE, r: 20, label: (state.finished && window.EXTRAS) ? C.pos.barco.acao : 'Ver o barco', use: () => (state.finished && window.EXTRAS) ? EXTRAS.embark() : say('', C.abertura.tabatinga.barco_antes), prio: 1 });
    const placaRua = M.allObjects.find(o => o.id === 'placaRua'), placaV = M.allObjects.find(o => o.id === 'placaViagens');
    if (placaRua) out.push({ x: (placaRua.tx + 0.5) * TILE, y: (placaRua.ty + 1.6) * TILE, r: 18, label: 'Ler', use: SIGN.placaRua });
    if (placaV) out.push({ x: (placaV.tx + 1) * TILE, y: (placaV.ty + 1.6) * TILE, r: 20, label: 'Ler', use: SIGN.placaViagens });
    if (gateClosed()) out.push({ x: POI.farolFront[0] * TILE, y: POI.farolFront[1] * TILE, r: 20, label: state.chave === 1 ? 'Usar chave' : 'Portão', use: () => state.chave === 1 ? openGate() : say('', allDone() ? C.portao_fechado_pronto : C.portao_fechado) });
    if (state.lighted && !state.finished) out.push({ x: deivid.x, y: deivid.y, r: 24, label: 'Abraçar', use: () => talkDeivid(), prio: 3 });
    if (window.EXTRAS && state.finished) out.push(...EXTRAS.interactables());
    return out;
  }
  function talkNpc(id) {
    if (QUESTS[id]) return talkQuest(id);
    const N = C.npcs[id];
    if (id === 'albano') {
      if (state.lighted) return say(N.nome, N.depois);
      if (state.chave === 1) return say(N.nome, N.lembrete);
      if (allDone()) return giveKey();
      const falta = [];
      if (memoCount() < NMEMO) falta.push((NMEMO - memoCount()) + ' lembrança(s)');
      if (heartsLeft() > 0) falta.push(heartsLeft() + ' coração(ões)');
      return say(N.nome, N.antes.concat(['Ainda faltam ' + falta.join(' e ') + '.']));
    }
  }
  function talkDeivid() {
    if (!state.finished) startEnding();
    else say(C.deivid.nome, C.deivid.repetir, () => openLetter());
  }
  function doorHome() {
    if (state.finished && window.EXTRAS) return EXTRAS.enterOffice();
    if (stageReached(questStage.cleide) && (state.quests.cleide || 0) < 2) return talkQuest('cleide');
    const lines = C.casa.slice(); if (state.cats.niko && state.cats.gato) lines.push(...C.casa_gatos);
    say('Casa dos Bês', lines);
  }
  function boiar(id) {
    state.pools[id] = true; save(); A.sfx('item');
    const p = poolSpots.find(q => q.id === id);
    for (let i = 0; i < 10; i++) spawn('spark', p.x + (Math.random() * 14 - 7), p.y - 4, true);
    const n = Number(id.slice(4));
    say('', C.fervedouros[n] || C.fervedouros[0], () => {
      const rem = remaining('ze');
      toast(rem ? 'Fervedouro visitado! Faltam ' + rem : 'Os três fervedouros! Fale com o Seu Zé');
    });
  }
  function carePot(id) {
    state.pots[id] = true; save(); A.sfx('item');
    for (let i = 0; i < 6; i++) spawn('spark', potSpots.find(p => p.id === id).x, potSpots.find(p => p.id === id).y - 8, true);
    const rem = remaining('lala');
    toast(rem ? 'O vaso floresceu! Faltam ' + rem : 'Todos os vasos floresceram! Fale com a Dona Berê');
  }
  function findCat(k) {
    state.cats[k] = true; save(); A.sfx('meow');
    const nome = k === 'niko' ? 'Niko' : 'Gato';
    say(nome, ['Miau! 🐱', nome + ' saiu correndo de volta para casa.'], () => {
      const rem = remaining('cleide');
      if (rem) toast('Falta ' + rem + ' gatinho'); else toast('Os dois correram pra casa! Vá ver como eles estão 🏠', 4200);
    });
  }
  function collect(it) {
    state.items[it.id] = true; save(); A.sfx('item');
    const info = ITEM_INFO[it.id], rem = remaining(info.quest);
    for (let i = 0; i < 6; i++) spawn('spark', it.x, it.y - 6, true);
    toast('Você achou ' + info.nome + '!' + (QUESTS[info.quest].ids.length > 1 ? (rem ? ' Faltam ' + rem : ' Era a última!') : ''));
  }
  function collectHeart(h) {
    state.hearts[h.id] = true; save(); buildHud(); A.sfx('heart');
    for (let i = 0; i < 5; i++) spawn('spark', h.x, h.y - 6, true);
    if (allDone()) checkLight();
    else if (memoCount() >= NMEMO && heartsLeft() <= 3) toast(heartsLeft() === 1 ? 'Falta só 1 coração pro farol acender!' : 'Faltam ' + heartsLeft() + ' corações pro farol acender!');
  }
  function action() {
    A.resume();
    if (mode === 'title') return;
    if (mode === 'dialog') return advanceDialog();
    if (mode === 'modal') return closeMemo();
    if (mode === 'alerta') return $('alertaClose').click();
    if (mode === 'bilhete') { if (performance.now() - aberturaT > 1500) $('aberturaClose').click(); return; }
    if (mode === 'play' && cand) cand.use();
  }

  /* =========================== PARTÍCULAS =========================== */
  const parts = [];
  function spawn(type, x, y, burst) {
    if (type === 'heart') parts.push({ type, x, y, vx: (Math.random() - .5) * 24, vy: -18 - Math.random() * 22, life: 0, max: 1.6 + Math.random() * 1.2, s: Math.random() < .3 ? 1 : 0 });
    else parts.push({ type, x, y, vx: (Math.random() - .5) * 50, vy: -20 - Math.random() * 30, life: 0, max: .5 + Math.random() * .4, c: ['#fff3a8', '#ffffff', '#9fd3ee'][Math.random() * 3 | 0] });
  }

  /* =========================== ATUALIZAÇÃO =========================== */
  let time = 0, saveT = 0, cand = null;
  function update(dt) {
    time += dt;
    updateDlg(dt);
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.type === 'spark') p.vy += 60 * dt; if (p.life > p.max) parts.splice(i, 1); }
    if (hug) hug.t += dt;

    P.moving = false;
    if (mode === 'play' || mode === 'photo') {
      const [ix, iy] = inputVec();
      if ((ix || iy) && sit && mode === 'play') sit = null;   // levantam ao andar
      if (ix || iy) {
        const sp = (state.uber === 1 ? 80 : 58) * dt;
        if (ix) P.carFlip = ix < 0;
        tryMove(ix * sp, 0); tryMove(0, iy * sp);
        P.moving = true;
        P.dir = Math.abs(ix) > Math.abs(iy) ? (ix < 0 ? 2 : 3) : (iy < 0 ? 1 : 0);
        P.anim += dt;
      } else P.anim = 0;
      if (state.uber === 1 && Math.hypot(P.x - npcById.chico.x, P.y - npcById.chico.y) < 36) arrive();
      // coleta automática
      for (const h of heartSpots) if (!state.hearts[h.id] && Math.hypot(P.x - h.x, (P.y - 6) - h.y) < 11) collectHeart(h);
      for (const it of itemSpots) if (!state.items[it.id] && questOn(ITEM_INFO[it.id].quest) && Math.hypot(P.x - it.x, (P.y - 6) - it.y) < (it.id.startsWith('boia') ? 20 : 11)) collect(it);
      // candidato
      let best = null, bd = 1e9;
      for (const c of interactables()) {
        const d = Math.hypot(P.x - c.x, (P.y - 2) - (c.y - 2));
        if (d <= c.r && d - (c.prio || 0) * 3 < bd) { bd = d - (c.prio || 0) * 3; best = c; }
      }
      cand = best;
    } else cand = null;
    if (window.EXTRAS) EXTRAS.update(dt);
    const btn = $('btnA');
    btn.classList.toggle('ready', !!cand);
    if (mode === 'play') $('btnALabel').textContent = cand ? cand.label : 'Interagir';

    // NPCs olham para o jogador
    for (const n of npcList.concat([deivid])) {
      if (n === deivid) continue;
      const dx = P.x - n.x, dy = P.y - n.y;
      if (Math.hypot(dx, dy) < 42) n.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0);
    }
    // câmera
    const tx = P.x - vw / 2, ty = P.y - 10 - vh / 2;
    const mw = M.W * TILE, mh = M.H * TILE;
    const free = boating();
    const cx = free ? tx : mw <= vw ? (mw - vw) / 2 : Math.max(0, Math.min(mw - vw, tx));
    const cy = free ? ty : mh <= vh ? (mh - vh) / 2 : Math.max(0, Math.min(mh - vh, ty));
    if (time < 0.05 || dist2(cam.x, cam.y, cx, cy) > 120 * 120) { cam.x = cx; cam.y = cy; }
    else { const k = 1 - Math.pow(0.0008, dt); cam.x += (cx - cam.x) * k; cam.y += (cy - cam.y) * k; }

    saveT += dt;
    if (saveT > 2 && mode === 'play') { saveT = 0; const hm = boating() ? EXTRAS.boatHome() : null; state.x = hm ? hm.x : P.x; state.y = hm ? hm.y : P.y; state.dir = P.dir; save(); }
  }
  const dist2 = (a, b, c, d) => (a - c) * (a - c) + (b - d) * (b - d);

  /* =========================== DESENHO =========================== */
  const heartSpr = S.get('coracao', { gold: false }), heartGold = S.get('coracao', { gold: true });
  const starC = (() => { const [c, g] = S.mk(12, 12); const img = new Image(); img.src = starURL; img.onload = () => g.drawImage(img, 0, 0); return c; })();

  function shadow(g, x, y, w) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(Math.round(x - w / 2), Math.round(y - 2), w, 3); }
  function drawSeated(g, name, x, y) {
    const spr = S.personSprite(name, 0, 0);
    g.save(); g.beginPath(); g.rect(Math.round(x) - 8, Math.round(y) - 22, 16, 17); g.clip();
    g.drawImage(spr, Math.round(x) - 8, Math.round(y) - 21);
    g.restore();
  }
  function drawPerson(g, name, x, y, dir, frame) { shadow(g, x, y, 10); g.drawImage(S.personSprite(name, dir, frame), Math.round(x) - 8, Math.round(y) - 24); }

  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2f78b5'; ctx.fillRect(0, 0, cv.width, cv.height);
    const camX = Math.round(cam.x), camY = Math.round(cam.y);
    ctx.setTransform(sc, 0, 0, sc, -camX * sc, -camY * sc);
    ctx.imageSmoothingEnabled = false;
    if (boating()) EXTRAS.drawSea(ctx, camX, camY, vw, vh);
    // chão
    const gf = M.ground[Math.floor(time / 0.6) % 2];
    const sx = Math.max(0, camX), sy = Math.max(0, camY);
    const ex = Math.min(M.W * TILE, camX + vw + 1), ey = Math.min(M.H * TILE, camY + vh + 1);
    if (ex > sx && ey > sy) ctx.drawImage(gf, sx, sy, ex - sx, ey - sy, sx, sy, ex - sx, ey - sy);

    const inView = (x, y, w, h) => x + w > camX - 8 && x < camX + vw + 8 && y + h > camY - 8 && y < camY + vh + 8;
    // decoração (flores etc.)
    for (const d of M.decor) {
      if (!inView(d.x, d.y, 12, 12)) continue;
      const bloomShift = d.name === 'flor' ? Math.round(Math.sin(time * 2 + d.x) * 0.4) : 0;
      ctx.drawImage(S.get(d.name, d.variant), d.x, d.y + bloomShift);
    }

    // lista ordenada
    const list = [];
    for (const o of M.objects) if (inView(o.px, o.py, o.w, o.h)) {
      if (o.id === 'veleiro') { if (!boating()) list.push({ y: o.sortY, f: g => g.drawImage(S.get('veleiro'), o.px, o.py + Math.round(Math.sin(time * 1.6) * 0.8)) }); continue; }
      list.push({ y: o.sortY, f: g => g.drawImage(S.get(o.name, o.name === 'portao' ? { open: !gateClosed() } : o.variant), o.px, o.py) });
    }
    for (const n of npcList) list.push({ y: n.y, f: g => drawPerson(g, n.style, n.x, n.y, n.dir, 0) });
    if (celianeOn() || celianeOut) list.push({ y: celiane.y, f: g => drawPerson(g, 'celiane', celiane.x, celiane.y, celiane.dir, 0) });
    list.push({ y: gelinho.y, f: g => { shadow(g, gelinho.x, gelinho.y, 12); g.drawImage(S.snowman(state.quests.gelinho === 2), Math.round(gelinho.x) - 9, Math.round(gelinho.y) - 25); } });
    // fervedouros (Jalapão)
    if (questOn('ze')) for (const p of poolSpots) list.push({ y: p.y - 6, f: g => { g.drawImage(S.get('fervedouro', { done: !!state.pools[p.id] }), Math.round(p.x) - 14, Math.round(p.y) - 14); g.fillStyle = '#fff'; for (let k = 0; k < 3; k++) { const ph = (time * 1.6 + k * .37 + p.x) % 1; g.globalAlpha = 1 - ph; g.fillRect(Math.round(p.x) - 5 + k * 5, Math.round(p.y) - 10 - Math.round(ph * 7), 1, 1); } g.globalAlpha = 1; } });
    // vasos
    if (questOn('lala')) for (const p of potSpots) list.push({ y: p.y, f: g => { shadow(g, p.x, p.y, 8); g.drawImage(S.get('vaso', { bloom: !!state.pots[p.id] }), Math.round(p.x) - 7, Math.round(p.y) - 15); } });
    // gatos
    if (window.EXTRAS && state.finished) EXTRAS.collect(list);
    else for (const k of ['niko', 'gato']) {
      const found = state.cats[k]; const pos = found ? porch[k] : catSpots[k];
      if (!found && !questOn('cleide')) continue;
      list.push({ y: pos.y, f: g => { shadow(g, pos.x, pos.y, 9); g.drawImage(S.catSprite(k, Math.floor(time * 2 + (k === 'gato' ? 1 : 0)) % 2), Math.round(pos.x) - 7, Math.round(pos.y) - 13); } });
    }
    // itens
    for (const it of itemSpots) if (!state.items[it.id] && questOn(ITEM_INFO[it.id].quest)) list.push({ y: it.y - 6, f: g => { const s = S.get(it.id.startsWith('concha') ? 'concha' : it.id.startsWith('boia') ? 'boia' : it.id); const bob = Math.round(Math.sin(time * 3 + it.x) * 1.2); if (it.id.startsWith('boia')) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(Math.round(it.x) - 8, Math.round(it.y) + 1 + (Math.floor(time * 2) % 2), 16, 1); } else shadow(g, it.x, it.y, 8); g.drawImage(s, Math.round(it.x - s.width / 2), Math.round(it.y - s.height + bob - 2)); } });
    // corações
    for (const h of heartSpots) if (!state.hearts[h.id]) list.push({ y: h.y - 6, f: g => { const bob = Math.round(Math.sin(time * 3 + h.x) * 1.5); shadow(g, h.x, h.y, 7); g.drawImage(heartSpr, Math.round(h.x - 6), Math.round(h.y - 14 + bob)); } });
    // lembranças (brilhos)
    for (const s of memoSpots) if (memoAvail(s)) list.push({ y: s.y - 4, f: g => drawSpot(g, s) });
    // Deivid
    const showD = state.lighted;
    if (showD && !hug && !(window.EXTRAS && EXTRAS.deividDrawn())) list.push({ y: deivid.y, f: g => drawPerson(g, 'deivid', deivid.x, deivid.y, 2, Math.floor(time * 1.5) % 2 ? 0 : 2) });
    // jogador
    if (sit) for (let i = 0; i < 2; i++) list.push({ y: SEATS[i][1] * TILE + 1, f: g => drawSeated(g, i ? 'deivid' : 'junior', SEATS[i][0] * TILE, SEATS[i][1] * TILE) });
    if (sit) { /* Júnior e Deivid sentados nas cadeiras */ }
    else if (!hug && state.uber === 1) list.push({ y: P.y, f: g => drawCar(g) });
    else if (!hug && boating()) { /* o Júnior vai a bordo do barco (desenhado em EXTRAS.collect) */ }
    else if (!hug) list.push({ y: P.y, f: g => { const fr = P.moving ? [1, 0, 3, 2][Math.floor(P.anim / 0.11) % 4] : 0; drawPerson(g, 'junior', P.x, P.y, P.dir, fr); } });
    else list.push({ y: deivid.y, f: g => drawHug(g) });
    if (zoomOut && !boating()) list.push({ y: 1e6, f: g => { const r = 7 + Math.round(Math.sin(time * 5) * 1.5); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(Math.round(P.x), Math.round(P.y) - 8, r, 0, 6.2832); g.stroke(); g.strokeStyle = '#c8643c'; g.lineWidth = 1; g.beginPath(); g.arc(Math.round(P.x), Math.round(P.y) - 8, r, 0, 6.2832); g.stroke(); } });
    list.sort((a, b) => a.y - b.y);
    for (const e of list) e.f(ctx);

    // indicador de interação
    if (cand && mode === 'play') {
      const bx = Math.round(cand.x), by = Math.round(cand.y - 34 + Math.sin(time * 6) * 1.5);
      ctx.fillStyle = '#14213d'; ctx.fillRect(bx - 6, by - 2, 12, 11);
      ctx.fillStyle = '#f6ecd9'; ctx.fillRect(bx - 5, by - 1, 10, 9);
      ctx.fillStyle = '#14213d'; ctx.fillRect(bx - 1, by + 9, 3, 2);
      ctx.drawImage(heartSpr, bx - 6, by - 1, 12, 11);
    }
    // partículas
    for (const p of parts) {
      const a = 1 - p.life / p.max;
      ctx.globalAlpha = Math.max(0, Math.min(1, a * 1.5));
      if (p.type === 'heart') ctx.drawImage(p.s ? heartGold : heartSpr, Math.round(p.x - 6), Math.round(p.y - 6));
      else { ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }
    }
    ctx.globalAlpha = 1;

    drawGuide();

    if (window.EXTRAS) EXTRAS.drawTint(ctx);
    // luz do farol (entardecer + feixes)
    if (state.lighted) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = 'rgba(25, 30, 90, 0.17)'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.setTransform(sc, 0, 0, sc, -camX * sc, -camY * sc);
      const lx = M.farol.px + 16, ly = M.farol.py + 14;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const ang = time * 0.9;
      for (let k = 0; k < 2; k++) {
        const a = ang + k * Math.PI;
        const grad = ctx.createLinearGradient(lx, ly, lx + Math.cos(a) * 110, ly + Math.sin(a) * 110);
        grad.addColorStop(0, 'rgba(255,240,170,0.32)'); grad.addColorStop(1, 'rgba(255,240,170,0)');
        ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(lx, ly);
        ctx.lineTo(lx + Math.cos(a - 0.16) * 110, ly + Math.sin(a - 0.16) * 110);
        ctx.lineTo(lx + Math.cos(a + 0.16) * 110, ly + Math.sin(a + 0.16) * 110); ctx.fill();
      }
      const gl = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26); gl.addColorStop(0, 'rgba(255,240,170,.6)'); gl.addColorStop(1, 'rgba(255,240,170,0)');
      ctx.fillStyle = gl; ctx.fillRect(lx - 26, ly - 26, 52, 52);
      ctx.restore();
    }
    if (window.EXTRAS) EXTRAS.drawFireflies(ctx);
  }

  function drawCar(g) {
    const car = S.get('carro'), bob = P.moving ? Math.round(Math.sin(time * 30) * 0.6) : 0;
    shadow(g, P.x, P.y, 30);
    g.save();
    if (P.carFlip) { g.translate(Math.round(P.x) + 18, 0); g.scale(-1, 1); g.drawImage(car, 0, Math.round(P.y) - 20 + bob); }
    else g.drawImage(car, Math.round(P.x) - 18, Math.round(P.y) - 20 + bob);
    g.restore();
  }
  // seta na borda da tela apontando para o destino (Chiquinho ao dirigir; próxima lembrança depois)
  function guideTarget() {
    if (state.uber === 1) return [npcById.chico.x, npcById.chico.y - 6];
    if (mode !== 'play') return null;
    if (state.memos.mudanca && state.visita < 3) return state.visita === 1 ? [celiane.x, celiane.y - 8] : null;
    const s = memoSpots.find(m => !state.memos[m.id]);
    if (!s) {
      if (state.lighted) return state.finished ? null : [deivid.x, deivid.y - 8];
      if (allDone()) return state.chave === 1 ? [POI.farolFront[0] * TILE, POI.farolFront[1] * TILE - 8] : [npcById.albano.x, npcById.albano.y - 8];
      return null;                  // só faltam corações: sem seta, o Júnior procura sozinho
    }
    if (memoAvail(s)) return [s.x, s.y - 8];
    const q = C.lembrancas[s.i].missao; if (!q) return null;
    if ((state.quests[q] || 0) >= 1 && remaining(q) > 0) return null;   // a busca pelos itens é sem ajuda: o Júnior explora sozinho
    const [nx, ny] = npcPos(q); return [nx, ny - 8];
  }
  function drawGuide() {
    const t = guideTarget(); if (!t) return;
    const cx = Math.round(cam.x), cy = Math.round(cam.y);
    const px = t[0] - cx, py = t[1] - cy, L = 14, R = vw - 14, T = 40, B = vh - 68;
    if (px > L && px < R && py > T && py < B) return;
    const mx = vw / 2, my = (T + B) / 2, dx = px - mx, dy = py - my;
    const k = Math.min(dx ? ((dx > 0 ? R : L) - mx) / dx : 1e9, dy ? ((dy > 0 ? B : T) - my) / dy : 1e9);
    const ex = mx + dx * k, ey = my + dy * k, a = Math.atan2(dy, dx), pulse = 1 + Math.sin(time * 7) * 0.15;
    ctx.save(); ctx.translate(ex + cx, ey + cy); ctx.rotate(a); ctx.scale(pulse, pulse);
    ctx.globalAlpha = 0.9; ctx.fillStyle = '#f4d35e'; ctx.strokeStyle = '#14213d'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-5, -6); ctx.lineTo(-2, 0); ctx.lineTo(-5, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function arrive() {
    state.uber = 2; save(); P.moving = false; P.dir = 0;
    A.sfx('quest');
    for (let i = 0; i < 12; i++) spawn('heart', P.x + Math.random() * 20 - 10, P.y - 10, true);
    say('', C.abertura.chegada);
  }
  /* --- celular: chamar o Uber --- */
  let phoneGo = null;
  function openPhone(T, onGo) {
    T = T || C.abertura.celular; phoneGo = onGo || introGo;
    const tt = C.abertura.celular;
    $('phTitle').textContent = T.titulo || tt.titulo; $('phQ').textContent = T.pergunta || tt.pergunta; $('phDest').textContent = T.destino; $('phDestSub').textContent = T.destinoSub;
    $('phAsk').textContent = T.pedir || tt.pedir; $('phSearch').textContent = T.buscando || tt.buscando; $('phFound').textContent = T.achou || tt.achou;
    $('phName').textContent = T.motorista; $('phCar').textContent = T.carro; $('phTrip').textContent = T.viagem || ''; $('phJoke').textContent = T.piada || ''; $('phJoke').hidden = !T.piada; $('phGo').textContent = T.entrar;
    const av = $('phAvatar').getContext('2d'), spr = S.personSprite(T.avatar || 'junior', 0, 0);
    av.clearRect(0, 0, 48, 48); av.imageSmoothingEnabled = false;
    const sc2 = Math.floor(48 / spr.height * 2) / 2 || 1; av.drawImage(spr, Math.round((48 - spr.width * sc2) / 2), 48 - Math.round(spr.height * sc2) + 4, Math.round(spr.width * sc2), Math.round(spr.height * sc2));
    $('phA').hidden = false; $('phB').hidden = true; $('phC').hidden = true;
    $('phone').hidden = false; mode = 'phone';
  }
  $('phAsk').addEventListener('click', () => {
    $('phA').hidden = true; $('phB').hidden = false; A.sfx('blip');
    setTimeout(() => { $('phB').hidden = true; $('phC').hidden = false; A.sfx('item'); }, 1700);
  });
  $('phGo').addEventListener('click', () => { $('phone').hidden = true; A.sfx('item'); if (phoneGo) phoneGo(); });
  function introGo() {
    state.uber = 1; P.carFlip = false; save(); mode = 'play';
    toast(C.abertura.dirigir, 4500);
  }

  /* --- etapa obrigatória: visita à casa da mãe (cena rápida de Uber) --- */
  function fadeRide(text, moveFn, done) {
    const f = $('fade'); $('fadeText').textContent = text; f.hidden = false; mode = 'cutscene';
    requestAnimationFrame(() => requestAnimationFrame(() => f.classList.add('on')));
    setTimeout(() => {
      moveFn(); cam.x = P.x; cam.y = P.y;
      setTimeout(() => { f.classList.remove('on'); setTimeout(() => { f.hidden = true; done(); }, 520); }, 1500);
    }, 650);
  }
  function startVisita() {
    const V = C.visita;
    if (state.visita === 0) say('', V.convite, () => openPhone(V.celularIda, goIda));
    else if (state.visita === 2) say('', V.convite_volta, () => openPhone(V.celularVolta, goVolta));
  }
  function goIda() {
    fadeRide(C.visita.viagemIda, () => { P.x = 9.5 * TILE; P.y = 12.6 * TILE; P.dir = 1; state.visita = 1; save(); },
      () => { unstick(); mode = 'play'; say('', C.visita.chegada); });
  }
  function chain(parts, end) {
    const p = parts.shift();
    if (!p) { if (end) end(); return; }
    say(p.nome, p.falas, () => chain(parts, end));
  }
  function visitaCeliane() {
    const together = !!(window.EXTRAS && EXTRAS.follows('deivid'));
    celianeOut = true; celiane.dir = 0;
    chain((together ? C.celianeDepois.com : C.celianeDepois.sem).map(p => ({ nome: p.nome, falas: p.falas.slice() })), () => {
      for (let i = 0; i < 8; i++) spawn('heart', celiane.x - 6, celiane.y - 18, true);
      celianeOut = false;
    });
  }
  function sorveteDepois() {
    if (!(window.EXTRAS && EXTRAS.follows('deivid'))) { say(C.npcs.chico.nome, C.sorvete.sem); return; }
    chain(C.sorvete.com.map(p => ({ nome: p.nome, falas: p.falas.slice() })), () => {
      for (let i = 0; i < 12; i++) spawn('heart', P.x + Math.random() * 20 - 10, P.y - 18, true);
      A.sfx('quest'); toast('Que sorvete bom! 🍦');
    });
  }
  function talkCeliane() {
    const V = C.visita, parts = V.cena.slice();
    const next = () => {
      const p = parts.shift();
      if (p) return say(p.nome, p.falas, next);
      state.rewards.visita = true; state.visita = 2; save(); buildHud(); A.sfx('quest');
      for (let i = 0; i < 14; i++) spawn('heart', celiane.x - 6, celiane.y - 18, true);
      toast('+1 coração dourado');
      say('', V.abraco, () => { checkLight(); startVisita(); });
    };
    next();
  }
  function goVolta() {
    fadeRide(C.visita.viagemVolta, () => { P.x = 20.5 * TILE; P.y = 20.8 * TILE; P.dir = 0; state.visita = 3; save(); },
      () => { mode = 'play'; say('', C.visita.chegadaCasa); });
  }

  function drawSpot(g, s) {
    const found = !!state.memos[s.id];
    const t = time * 2 + s.i;
    const bob = Math.sin(t) * 2;
    const rr = 7 + ((time * 8 + s.i * 3) % 8);
    g.save();
    g.globalAlpha = found ? 0.35 : 0.5;
    g.strokeStyle = found ? '#f4d35e' : '#8fd0ff'; g.lineWidth = 1;
    g.beginPath(); g.ellipse(s.x, s.y - 2, rr, rr * 0.45, 0, 0, Math.PI * 2); g.stroke();
    g.globalAlpha = 1;
    shadow(g, s.x, s.y, 10);
    if (found) g.globalAlpha = 0.75;
    g.drawImage(starC, Math.round(s.x - 6), Math.round(s.y - 20 + bob));
    g.globalAlpha = 1;
    if (!found) { const k = Math.floor(time * 6 + s.i) % 4; g.fillStyle = '#fff'; g.fillRect(Math.round(s.x) + [-9, 8, -6, 7][k], Math.round(s.y) - [20, 14, 8, 24][k], 1, 1); g.fillRect(Math.round(s.x) + [8, -8, 6, -7][k], Math.round(s.y) - [22, 10, 20, 12][k], 1, 1); }
    g.restore();
  }

  function drawHug(g) {
    const x = Math.round(deivid.x - 5), y = Math.round(deivid.y);
    const hop = Math.abs(Math.sin(hug.t * 3.2)) * 2.2;
    const jx = x - 5, dx = x + 5;
    shadow(g, x, y, 22);
    g.drawImage(S.personSprite('junior', 3, 0), jx - 8, Math.round(y - 24 - hop));
    g.drawImage(S.personSprite('deivid', 2, 0), dx - 8, Math.round(y - 24 - hop + 0));
    // braços se abraçando
    const ay = Math.round(y - 14 - hop);
    g.fillStyle = '#f6f2e8'; g.fillRect(x - 6, ay, 12, 2);
    g.fillStyle = '#efe4cc'; g.fillRect(x - 4, ay + 2, 11, 2);
    g.fillStyle = S.STYLES.junior.skin; g.fillRect(x + 5, ay, 2, 2);
    g.fillStyle = S.STYLES.deivid.skin; g.fillRect(x - 6, ay + 2, 2, 2);
  }

  /* =========================== LOOP =========================== */
  let last = performance.now();
  function frame(now) {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
    update(dt); render();
    requestAnimationFrame(frame);
  }

  /* =========================== MENU / REINICIAR =========================== */
  function openMenu() { if (mode !== 'play') return; mode = 'menu'; if (window.EXTRAS) EXTRAS.refreshMenu(); $('mLetter').hidden = !state.finished; $('mSound').textContent = 'Som: ' + (A.isEnabled() ? 'ligado' : 'desligado'); $('menu').hidden = false; }
  function closeMenu() { $('menu').hidden = true; mode = 'play'; }
  $('btnMenu').addEventListener('click', openMenu);
  $('btnZoom').addEventListener('click', () => { zoomOut = !zoomOut; $('btnZoom').textContent = zoomOut ? '🔎' : '🗺️'; $('btnZoom').setAttribute('aria-label', zoomOut ? 'Aproximar' : 'Ver o mapa completo'); resize(); cam.x = cam.y = 0; });
  $('mClose').addEventListener('click', closeMenu);
  $('mSound').addEventListener('click', () => { A.setEnabled(!A.isEnabled()); state.sound = A.isEnabled(); save(); $('mSound').textContent = 'Som: ' + (A.isEnabled() ? 'ligado' : 'desligado'); });
  $('mLetter').addEventListener('click', () => { $('menu').hidden = true; mode = 'play'; openLetter(); });
  $('mReset').addEventListener('click', () => { $('confirm').hidden = false; });
  $('cNo').addEventListener('click', () => { $('confirm').hidden = true; });
  $('cYes').addEventListener('click', () => {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ok */ }
    memStore = null; state = defaults(); location.reload();
  });

  /* =========================== INSTALAÇÃO (PWA) =========================== */
  let deferred = null;
  const isStandalone = () => (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function refreshInstallUI() {
    const can = !!deferred && !isStandalone();
    const ios = isIOS() && !isStandalone();
    $('btnInstall').hidden = !can; $('mInstall').hidden = !can;
    $('btnIos').hidden = !ios; $('mIos').hidden = !ios;
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; refreshInstallUI(); });
  window.addEventListener('appinstalled', () => { deferred = null; refreshInstallUI(); toast('Jogo instalado! Procure o ícone na tela inicial.'); });
  async function doInstall() {
    if (!deferred) return; deferred.prompt();
    try { await deferred.userChoice; } catch (e) { /* ok */ }
    deferred = null; refreshInstallUI();
  }
  $('btnInstall').addEventListener('click', doInstall); $('mInstall').addEventListener('click', doInstall);
  const showIos = () => { $('iosModal').hidden = false; };
  $('btnIos').addEventListener('click', showIos); $('mIos').addEventListener('click', () => { $('menu').hidden = true; mode = 'play'; showIos(); });
  $('iosClose').addEventListener('click', () => { $('iosModal').hidden = true; });
  refreshInstallUI();

  /* =========================== TELA INICIAL =========================== */
  function drawTitleArt() {
    const c = $('titleArt'), g = c.getContext('2d');
    const px = window.innerWidth < 520 ? 3 : 4;                     // tamanho do "pixel" na tela
    const W = Math.ceil(window.innerWidth / px), H = Math.ceil(window.innerHeight / px);
    c.width = W; c.height = H; g.imageSmoothingEnabled = false;
    const hz = Math.round(H * 0.56);                                 // linha do horizonte
    const sky = ['#0f1b36', '#14264a', '#1d3557', '#2b4a78', '#41689a'];
    sky.forEach((col, i) => { g.fillStyle = col; g.fillRect(0, Math.floor(i * hz / 5), W, Math.ceil(hz / 5) + 1); });
    const rnd = S.rng(7);
    for (let i = 0; i < W * H / 260; i++) { g.fillStyle = rnd() < .25 ? '#fff3a8' : '#ffffff'; g.globalAlpha = .4 + rnd() * .6; g.fillRect((rnd() * W) | 0, (rnd() * hz * 0.8) | 0, 1, 1); }
    g.globalAlpha = 1;
    // lua
    const mx = Math.round(W * 0.8), my = Math.round(hz * 0.22);
    g.fillStyle = '#f6ecd9'; g.beginPath(); g.arc(mx, my, 7, 0, 7); g.fill(); g.fillStyle = '#14264a'; g.beginPath(); g.arc(mx + 3, my - 2, 6, 0, 7); g.fill();
    // mar
    g.fillStyle = '#2b5f93'; g.fillRect(0, hz, W, H - hz);
    g.fillStyle = '#3c78b0'; for (let y = hz + 3; y < H; y += 5) for (let x = (y * 3) % 9; x < W; x += 11) g.fillRect(x, y, 4, 1);
    // ilha
    const cx = Math.round(W / 2), base = hz + 6;
    const iw = Math.min(W - 8, 150);
    g.fillStyle = '#e0cb94'; g.fillRect(cx - iw / 2, base, iw, 6);
    g.fillStyle = '#6fb855'; g.fillRect(cx - iw / 2 + 8, base - 6, iw - 16, 7);
    g.drawImage(S.get('palma'), cx - iw / 2 + 2, base - 32); g.drawImage(S.get('palma'), cx + iw / 2 - 26, base - 32);
    g.drawImage(S.get('arvore'), cx + iw / 2 - 44, base - 26);
    // farol aceso, com brilho
    const f = S.get('farol', { lit: true }), fx = cx - 16, fy = base - 6 - 76;
    g.save(); g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(cx, fy + 14, 2, cx, fy + 14, 52); gr.addColorStop(0, 'rgba(255,240,170,.55)'); gr.addColorStop(1, 'rgba(255,240,170,0)');
    g.fillStyle = gr; g.fillRect(cx - 60, fy - 40, 120, 120); g.restore();
    g.drawImage(f, fx, fy);
    // os dois, lado a lado em frente ao farol, com um coração dourado entre eles
    g.drawImage(S.personSprite('junior', 3, 0), cx - 21, base - 6 - 20);
    g.drawImage(S.personSprite('deivid', 2, 0), cx + 5, base - 6 - 20);
    g.drawImage(heartGold, cx - 6, base - 6 - 38);
  }
  window.addEventListener('resize', () => { if (!$('title').hidden) { try { drawTitleArt(); } catch (e) { /* ok */ } } });

  /* =========================== INÍCIO =========================== */
  function setup() {
    document.title = C.titulo;
    $('titleKicker').textContent = C.subtitulo; $('titleName').textContent = C.titulo; $('titleHint').textContent = C.dica_inicio;
    load();
    A.setEnabled(false); // só liga após o toque em Começar
    P.x = state.x; P.y = state.y; P.dir = state.dir;
    unstick();
    if (state.lighted) M.farol.variant = { lit: true };
    buildHud();
    $('btnStart').textContent = state.started ? 'Continuar' : 'Começar';
    try { drawTitleArt(); } catch (e) { console.warn(e); }
    cam.x = 0; cam.y = 0;
  }
  function start() {
    A.init(); A.resume();
    A.setEnabled(state.sound !== false);
    document.body.classList.add('leaving');
    setTimeout(() => { $('title').hidden = true; }, 520);
    $('hud').hidden = false; $('btnMenu').hidden = false; $('btnZoom').hidden = false; $('controls').hidden = false;
    state.started = true; save();
    mode = state.uber === 0 ? 'cutscene' : 'play'; time = 0;
    if (state.uber === 1) toast(C.abertura.dirigir, 4500);
    else if (state.uber === 0 && state.intro) setTimeout(() => openPhone(), 400);
    if (state.uber === 2 && state.memos.mudanca && (state.visita === 0 || state.visita === 2)) setTimeout(startVisita, 700);
    if (state.memos.rio && !state.alertaGatos && !(state.quests.cleide || 0)) setTimeout(showAlerta, 900);
    if (!state.intro) {
      const lines = C.abertura.narrador.slice();
      lines.splice(2, 0, document.body.classList.contains('mouse') ? 'Use WASD ou as setas para andar e E (ou Enter) para interagir.' : 'Use o joystick para andar e o botão ♥ para interagir.');
      const go = () => { state.intro = true; save(); setTimeout(() => say('', lines, () => openPhone()), 500); };
      if (/[?&]teste\b/.test(location.search)) go(); else showAbertura(go);
    }
  }
  $('btnStart').addEventListener('click', start);

  // service worker (cache offline)
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(e => console.warn('SW', e)); });
  }

  setup();
  if (window.EXTRAS) EXTRAS.init({
    get state() { return state; }, P, M, POI, S, A, C, cv, deivid, porch, heartSpots, memoSpots, itemSpots, potSpots, poolSpots, npcList,
    say, toast, spawn, save: () => save(), openMemo, openLetter, shadow, drawPerson, boxBlocked,
    getMode: () => mode, setMode: m => { mode = m; }, time: () => time, hugging: () => !!hug, sitting: () => !!sit,
    closeMenu: () => { $('menu').hidden = true; mode = 'play'; },
    view: () => ({ sc, camX: Math.round(cam.x), camY: Math.round(cam.y), vw, vh })
  });
  requestAnimationFrame(frame);

  // ganchos para testes
  window.__ilha = {
    get state() { return state; }, get mode() { return mode; }, P, M, C, QUESTS, remaining, memoCount, heartCount, TOTAL_HEARTS,
    tp(tx, ty) { P.x = tx * TILE; P.y = ty * TILE; cam.x = P.x; cam.y = P.y; }, action, start, save, load,
    giveHint, whereIs, get cand() { return cand; }, questOn, memoAvail, stageReached, guideTarget, poolSpots, boiar, openPhone, arrive, unstick, giveKey, openGate, checkLight, celiane, startVisita, interactables, boxBlocked, memoSpots, itemSpots, heartSpots, potSpots, catSpots, npcList, gelinho, deivid, say, openMemo, openGaleria, closeMemo, openLetter, TILE,
    reload() { load(); }, get hug() { return hug; }, sitting: () => !!sit, get X() { return window.EXTRAS; }
  };
})();
