// A prévia usa o próprio jogo, sem som ou alterações no recorde do jogador.
(() => {
  'use strict';
  if (location.search !== '?previa') return;
  document.title = 'Prévia • Maré de Recompensas';
  window.AudioContext = undefined;
  const $ = id => document.getElementById(id);
  const trechos = { recife: 15, ruinas: 23, leme: 41, fuga: 52, leviata: 60,
    final: Regras.config.segundos-1 };
  const titulos = { baia:'Mergulho', recife:'Recife', ruinas:'Arco', leme:'Leme',
    fuga:'Fuga', leviata:'Leviatã', final:'Final' };
  document.body.classList.add('previa');
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label','Assistir a uma cena');
  for (const [nome,titulo] of Object.entries(titulos)) {
    const botao = document.createElement('button');
    botao.dataset.cena = nome;
    botao.textContent = titulo;
    nav.append(botao);
  }
  const jogar = document.createElement('a');
  jogar.href = 'index.html';
  jogar.textContent = 'Jogar';
  nav.append(jogar);
  document.body.append(nav);
  let cena = location.hash.slice(1);
  if (!Object.hasOwn(trechos,cena)) cena = 'baia';
  window.addEventListener('DOMContentLoaded', () => {
    const {nova, passo, config} = Regras;
    const tempo = j => config.segundos-j.tempo;
    let partida;
    Regras.nova = (w,h) => {
      const j = nova(w,h,()=>.5);
      let semente = 1;
      const alvo = trechos[cena];
      if (cena === 'final') j.imune = config.segundos;
      for (let i=0; i<alvo*60; i++) {
        if (i === 50*60) j.sorteio = () => (semente=semente*16807%2147483647)/2147483647;
        passo(j,{},1/60);
      }
      if (cena === 'final') {
        j.imune = 0;
        j.itens = [];
      }
      return partida = j;
    };
    Regras.passo = (j,entrada,dt) => passo(j,j.baleia?.alvos.length ? {dy:1} : {},dt);
    function abrir(nome) {
      cena = nome;
      for (const botao of document.querySelectorAll('[data-cena]')) {
        botao.setAttribute('aria-pressed',botao.dataset.cena === nome);
      }
      if (nome === 'baia') {
        location.hash = 'baia';
        location.reload();
      } else if (!$('abertura').hidden) $('pular').click();
      else $('iniciar').click();
    }
    for (const botao of document.querySelectorAll('[data-cena]')) {
      botao.onclick = () => abrir(botao.dataset.cena);
    }
    function acompanhar() {
      if (!$('menu').hidden) abrir(cena === 'baia' ? 'recife' : cena);
      if (partida) {
        const t = tempo(partida);
        if (cena === 'recife' && t >= 20) abrir('ruinas');
        if (cena === 'ruinas' && t >= 31) abrir('leme');
        if (cena === 'leme' && t >= 46) abrir('fuga');
        if (cena !== 'final' && (t >= 68 || partida.fim)) abrir('final');
      }
      requestAnimationFrame(acompanhar);
    }
    if (cena !== 'baia') abrir(cena);
    else nav.firstElementChild.setAttribute('aria-pressed','true');
    requestAnimationFrame(acompanhar);
  });
})();
