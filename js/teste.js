/* MODO TESTE (só para o Deivid): abra o jogo com ?teste no final do endereço.
   Usa um save separado, então NÃO mexe no progresso de verdade do Júnior.
   Exemplo: https://SEU-USUARIO.github.io/ilha-dos-bes/?teste */
(function () {
  'use strict';
  if (!/[?&]teste\b/.test(location.search)) return;
  const KEY = 'ilha-dos-bes-teste';
  const $ = id => document.getElementById(id);

  function ready(fn) { if (window.__ilha) fn(); else setTimeout(() => ready(fn), 50); }

  ready(function () {
    const I = window.__ilha, C = I.C, N = C.lembrancas.length;
    document.body.classList.add('modo-teste');

    /* monta o estado: as n primeiras lembranças (e suas missões) concluídas */
    function prepare(n, opt) {
      opt = opt || {};
      const s = I.state;
      s.memos = {}; s.hearts = {}; s.items = {}; s.quests = {}; s.rewards = {}; s.pots = {}; s.pools = {}; s.cats = {};
      s.lighted = false; s.chave = 0; s.avisou = false; s.finished = false; s.visita = 0;
      s.uber = n === 0 ? 0 : 2; s.intro = n > 0; s.started = n > 0;
      for (let i = 0; i < Math.min(n, N); i++) {
        const l = C.lembrancas[i]; s.memos[l.id] = true;
        if (l.missao) {
          s.quests[l.missao] = 2; s.rewards[l.missao] = true;
          const q = I.QUESTS[l.missao]; q.ids.forEach(id => { s[q.store][id] = true; });
        }
      }
      if (n > 5) s.visita = 3;
      if (n > 5 || opt.visitaFeita) { s.rewards.visita = true; }
      if (opt.hearts) I.heartSpots.forEach(h => { s.hearts[h.id] = true; });
      return s;
    }
    function place(tx, ty) { I.state.x = tx * I.TILE; I.state.y = ty * I.TILE; }
    function nearNpc(id) { const n = I.npcList.find(x => x.id === id) || (id === 'gelinho' ? I.gelinho : null); if (n) place(n.x / I.TILE, n.y / I.TILE + 1.4); }
    function finish() { I.save(); location.reload(); }

    function stage(i) {
      const s = prepare(i);
      const l = C.lembrancas[i];
      if (i === 0) { I.state.x = I.M.POI.start[0] * I.TILE; I.state.y = I.M.POI.start[1] * I.TILE; }
      else if (l.missao === 'cleide') place(20.5, 21.6);
      else if (l.missao) nearNpc(l.missao);
      else { const sp = I.memoSpots[i]; place(sp.x / I.TILE, sp.y / I.TILE + 1.4); }
      void s; finish();
    }
    function visita() { prepare(6); I.state.visita = 0; delete I.state.rewards.visita; place(I.M.POI.start[0], I.M.POI.start[1] + 1); finish(); }
    function tudoPronto() { prepare(N, { hearts: true, visitaFeita: true }); nearNpc('albano'); finish(); }
    function comChave() { prepare(N, { hearts: true, visitaFeita: true }); I.state.chave = 1; I.state.avisou = true; place(24, 11.6); finish(); }
    function farolAceso() { prepare(N, { hearts: true, visitaFeita: true }); I.state.lighted = true; I.state.chave = 2; I.state.avisou = true; place(24, 8.6); finish(); }
    function modoLivre() { prepare(N, { hearts: true, visitaFeita: true }); I.state.lighted = true; I.state.chave = 2; I.state.avisou = true; I.state.finished = true; I.state.cats = { niko: true, gato: true }; place(20.5, 21.6); finish(); }
    function reiniciar() { try { localStorage.removeItem(KEY); } catch (e) { /* ok */ } location.reload(); }

    /* painel */
    const btn = document.createElement('button');
    btn.id = 'btnTeste'; btn.textContent = '🛠 TESTE'; btn.setAttribute('aria-label', 'Painel de teste');
    const panel = document.createElement('div'); panel.id = 'painelTeste'; panel.hidden = true;
    const card = document.createElement('div'); card.className = 'card';
    card.innerHTML = '<h3>Modo teste</h3><p class="album-info">Progresso separado do jogo de verdade. Cada botão prepara a ilha e recarrega.</p>';
    const group = (titulo, items) => {
      const h = document.createElement('p'); h.className = 'teste-h'; h.textContent = titulo; card.appendChild(h);
      items.forEach(([label, fn]) => { const b = document.createElement('button'); b.className = 'btn alt'; b.textContent = label; b.addEventListener('click', fn); card.appendChild(b); });
    };
    group('Ir direto para uma etapa', C.lembrancas.map((l, i) => [(i + 1) + '. ' + l.titulo, () => stage(i)]));
    group('Etapas especiais', [['Visita obrigatória à casa da Celiane', visita]]);
    group('Reta final', [
      ['Tudo pronto → falar com o Seu Albano', tudoPronto],
      ['Com a chave → abrir o portão', comChave],
      ['Farol aceso → abraço e carta', farolAceso],
      ['Final concluído → modo livre (pós-final)', modoLivre]
    ]);
    group('Outros', [['Reiniciar o teste do zero', reiniciar]]);
    const fechar = document.createElement('button'); fechar.className = 'btn'; fechar.textContent = 'Fechar'; fechar.addEventListener('click', () => { panel.hidden = true; });
    card.appendChild(fechar); panel.appendChild(card);
    panel.className = 'overlay';
    document.body.appendChild(panel); document.body.appendChild(btn);
    btn.addEventListener('click', () => { panel.hidden = false; });

    /* entra direto no jogo se já houver progresso de teste */
    setTimeout(() => { const b = $('btnStart'); if (b && !$('title').hidden && I.state.started) b.click(); }, 350);
  });
})();
