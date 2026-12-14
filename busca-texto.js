/* Busca em todo o treinamento + texto da aula ao lado do vídeo */
(function () {
  const nz = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const css = document.createElement('style');
  css.textContent = `
.gbusca { position: relative; max-width: 560px; margin: 4px 0 18px }
.gbusca input { width: 100%; padding: 13px 14px 13px 42px; border-radius: 12px; border: 1px solid rgba(255,255,255,.25); background: rgba(255,255,255,.1); color: inherit; font: inherit; font-size: 16px }
.gbusca input::placeholder { color: rgba(255,255,255,.7) }
.gbusca > svg { position: absolute; left: 14px; top: 14px; width: 18px; height: 18px; opacity: .8; pointer-events: none }
.gres { position: absolute; z-index: 30; left: 0; right: 0; top: calc(100% + 6px); background: var(--surface, #fff); color: var(--ink, #0A1530); border: 1px solid var(--line, #DCE3F0); border-radius: 14px; box-shadow: 0 18px 50px rgba(10,21,48,.25); max-height: min(70vh, 520px); overflow: auto; padding: 6px }
.gres[hidden] { display: none }
.gres .it { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 10px 12px; border-radius: 10px }
.gres .it:hover, .gres .it.on { background: var(--bg, #F3F6FC) }
.gres .it button.ab { all: unset; cursor: pointer; display: grid; gap: 3px; min-width: 0 }
.gres .it .s { font-size: 12.5px; font-weight: 700; color: #1250D4 }
.gres .it b { font-size: 15.5px }
.gres .it span.tr { font-size: 13.5px; color: var(--mut, #5A6782); line-height: 1.4 }
.gres mark { background: #FFE58A; color: inherit; border-radius: 3px; padding: 0 1px }
.gres .vd { border: 1px solid var(--line, #DCE3F0); background: transparent; color: inherit; font: inherit; font-size: 13px; font-weight: 700; border-radius: 9px; padding: 7px 10px; cursor: pointer; display: inline-flex; gap: 5px; align-items: center }
.gres .vd svg { width: 13px; height: 13px }
.gres .nada { padding: 14px; font-size: 14.5px; color: var(--mut, #5A6782) }
.cap.achado { outline: 3px solid #FFC83D; outline-offset: 8px; border-radius: 16px; transition: outline-color 1.5s }
.apr-b .txt .ta { grid-column: 1 / -1; display: grid; gap: 8px }
.apr-b .txt .ta-b { justify-self: start; background: rgba(255,255,255,.1); border: 0; color: #fff; font: inherit; font-size: 14px; font-weight: 700; border-radius: 9px; padding: 7px 12px; cursor: pointer; display: inline-flex; gap: 6px; align-items: center }
.apr-b .txt .ta-b svg { width: 16px; height: 16px }
.apr-b .txt .ta ol { margin: 0; padding: 12px 14px 12px 34px; background: rgba(255,255,255,.06); border-radius: 12px; max-height: 26vh; overflow: auto; font-size: clamp(15px, 1.5vw, 18px); line-height: 1.5; display: grid; gap: 6px }
.apr.comtexto .apr-m video { max-height: calc(100vh - 230px - 26vh) }
`;
  document.head.appendChild(css);

  /* índice de busca: título, para que serve e cada passo */
  const IDX = [];
  GUIA.forEach(s => s.caps.forEach((c, i) => IDX.push({ s, c, i, t: nz(c.titulo), v: nz(c.serve), p: c.passos.map(nz) })));
  const marcar = (txt, ws) => {
    let h = esc(txt); const n = nz(txt);
    const faixas = [];
    ws.forEach(w => { let k = n.indexOf(w); while (k >= 0) { faixas.push([k, k + w.length]); k = n.indexOf(w, k + w.length); } });
    if (!faixas.length) return h;
    faixas.sort((a, b) => a[0] - b[0]);
    let out = '', pos = 0;
    faixas.forEach(([a, b]) => { if (a < pos) return; out += esc(txt.slice(pos, a)) + '<mark>' + esc(txt.slice(a, b)) + '</mark>'; pos = b; });
    return out + esc(txt.slice(pos));
  };
  const trecho = (txt, ws) => {
    const n = nz(txt); let k = -1; ws.some(w => (k = n.indexOf(w)) >= 0);
    let a = Math.max(0, k - 50), b = Math.min(txt.length, a + 170);
    return (a > 0 ? '…' : '') + marcar(txt.slice(a, b), ws) + (b < txt.length ? '…' : '');
  };
  function buscar(q) {
    const ws = nz(q).split(/\s+/).filter(w => w.length > 1);
    if (!ws.length) return { ws, r: [] };
    const r = [];
    IDX.forEach(x => {
      const tudo = x.t + ' ' + x.v + ' ' + x.p.join(' ');
      if (!ws.every(w => tudo.includes(w))) return;
      let pts = 0; ws.forEach(w => { if (x.t.includes(w)) pts += 10; if (x.v.includes(w)) pts += 4; x.p.forEach(p => { if (p.includes(w)) pts += 1; }); });
      const pi = x.p.findIndex(p => ws.some(w => p.includes(w)));
      const fonte = ws.some(w => x.t.includes(w) || x.v.includes(w)) ? x.c.serve : (pi >= 0 ? x.c.passos[pi] : x.c.serve);
      r.push({ x, pts, fonte });
    });
    r.sort((a, b) => b.pts - a.pts);
    return { ws, r: r.slice(0, 20) };
  }
  function irPara(x) {
    $('#gr').hidden = true;
    abrir(x.s.id); try { history.replaceState(null, '', '#' + x.c.id); } catch (e) { }
    const el = document.getElementById(x.c.id);
    if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.classList.add('achado'); setTimeout(() => el.classList.remove('achado'), 2600); }
  }

  /* caixa de busca no topo */
  const lead = $('.topo .lead');
  if (lead) {
    const box = document.createElement('div'); box.className = 'gbusca';
    box.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="gb" type="search" autocomplete="off" placeholder="Buscar em todo o treinamento: férias, holerite, ponto, vaga…" aria-label="Buscar em todo o treinamento" aria-controls="gr"><div class="gres" id="gr" hidden role="listbox" aria-label="Resultados da busca"></div>`;
    lead.after(box);
    const inp = $('#gb'), gr = $('#gr'); let atuais = [], sel = -1;
    const pintarRes = () => {
      const { ws, r } = buscar(inp.value); atuais = r; sel = -1;
      if (!inp.value.trim()) { gr.hidden = true; return; }
      gr.hidden = false;
      if (!r.length) { gr.innerHTML = `<p class="nada">Nada encontrado. Tente outra palavra, por exemplo "ponto", "férias" ou "holerite".</p>`; return; }
      gr.innerHTML = r.map(({ x, fonte }, k) => `<div class="it" role="option" data-k="${k}"><button class="ab" type="button" data-k="${k}"><span class="s">${esc(x.s.nome)}</span><b>${marcar(x.c.titulo, ws)}</b><span class="tr">${trecho(fonte, ws)}</span></button>${x.c.video ? `<button class="vd" type="button" data-v="${k}" aria-label="Assistir o vídeo de ${esc(x.c.titulo)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>Vídeo${x.c.dur ? ' ' + esc(x.c.dur) : ''}</button>` : ''}</div>`).join('');
      $$('.ab', gr).forEach(b => b.onclick = () => irPara(atuais[+b.dataset.k].x));
      $$('.vd', gr).forEach(b => b.onclick = () => { const x = atuais[+b.dataset.v].x; gr.hidden = true; apresentar(x.s.id, x.i, 0, true); });
    };
    let tm; inp.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(pintarRes, 120); });
    inp.addEventListener('focus', () => { if (inp.value.trim()) pintarRes(); });
    inp.addEventListener('keydown', e => {
      if (e.key === 'Escape') { gr.hidden = true; return; }
      if (gr.hidden || !atuais.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + atuais.length) % atuais.length; $$('.it', gr).forEach((it, k) => it.classList.toggle('on', k === sel)); const on = $$('.it', gr)[sel]; if (on) on.scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { e.preventDefault(); irPara(atuais[Math.max(0, sel)].x); }
    });
    document.addEventListener('click', e => { if (!box.contains(e.target)) gr.hidden = true; });
  }

  /* a busca da aba Vídeos passa a olhar também o passo a passo */
  const _abrirVideos = abrirVideos;
  abrirVideos = function () {
    _abrirVideos.apply(this, arguments);
    $$('.vcd').forEach(b => { const c = GUIA.find(s => s.id === b.dataset.vs).caps[+b.dataset.vi]; b.dataset.q = (c.titulo + ' ' + c.serve + ' ' + c.passos.join(' ')).toLowerCase(); });
  };

  /* texto da aula embaixo do vídeo, para assistir sem som */
  const CH = 'trein:textoAula';
  const ligado = () => { try { return localStorage.getItem(CH) === '1'; } catch (e) { return false; } };
  const _pintarVideo = pintarVideo;
  pintarVideo = function (s, c) {
    _pintarVideo.apply(this, arguments);
    const tx = $('#a-txt'), on = ligado();
    $('#apr').classList.toggle('comtexto', on);
    const ta = document.createElement('div'); ta.className = 'ta';
    ta.innerHTML = `<button class="ta-b" type="button" aria-expanded="${on}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h4M13 10h4M7 14h7"/></svg>${on ? 'Esconder o texto da aula' : 'Mostrar o texto da aula'}</button>` + (on ? `<ol>${c.passos.map(p => `<li>${esc(p)}</li>`).join('')}</ol>` : '');
    tx.appendChild(ta);
    $('.ta-b', ta).onclick = () => { try { localStorage.setItem(CH, on ? '0' : '1'); } catch (e) { } pintarVideo(s, c); };
  };
  const _fechar = fechar;
  fechar = function () { $('#apr').classList.remove('comtexto'); return _fechar.apply(this, arguments); };
  $('#a-x').onclick = fechar;
  const _modoV = modoV;
  modoV = function (v) { if (!v) $('#apr').classList.remove('comtexto'); return _modoV.apply(this, arguments); };
  $('#m-t').onclick = () => modoV(false); $('#m-v').onclick = () => modoV(true);

  /* link com #tela abre a tela certa, mesmo com a página já aberta */
  window.addEventListener('hashchange', () => {
    const h = location.hash.slice(1); if (!h) return;
    if (h === 'videos') return abrir('videos');
    if (GUIA.some(s => s.id === h)) return abrir(h);
    const x = IDX.find(x => x.c.id === h); if (x) irPara(x);
  });
  /* atualiza a aba Vídeos se ela já estiver aberta */
  if (atual === 'videos') abrirVideos();
})();
