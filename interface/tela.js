// Tela cheia e orientação compartilhadas pelo jogo e pela gruta aberta separadamente.
const Tela = (() => {
  'use strict';
  const toque = matchMedia('(pointer:coarse)');
  const retrato = matchMedia('(orientation:portrait)');
  const opcoes = document.getElementById('tela');
  let aviso, encerrado = false, aoGirar;

  function orientar() {
    if (!aviso) return;
    const bloquear = bloqueada();
    if (aviso.open === bloquear) return;
    if (bloquear) aviso.showModal();
    else aviso.close();
    aoGirar(bloquear);
  }

  function definirEncerrado(sair) {
    // Sair da tela cheia pode devolver o celular à vertical.
    encerrado = sair;
    orientar();
    if (sair && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }

  function bloqueada() {
    return Boolean(aviso && !encerrado && toque.matches && retrato.matches);
  }

  async function horizontal() {
    try {
      if (!document.fullscreenElement && document.fullscreenEnabled)
        await document.documentElement.requestFullscreen({navigationUI:'hide'});
    } catch { /* Ainda pode ser possível girar pelo sistema. */ }
    try {
      if (toque.matches) await screen.orientation?.lock?.('landscape');
    } catch { /* A instrução também funciona sem a API de orientação. */ }
  }

  if (opcoes) {
    opcoes.hidden = !document.fullscreenEnabled;
    opcoes.onclick = () => document.fullscreenElement
      ? document.exitFullscreen().catch(() => {})
      : horizontal();
  }
  document.addEventListener('fullscreenchange', () => {
    opcoes?.setAttribute('aria-pressed', Boolean(document.fullscreenElement));
    if (!document.fullscreenElement) screen.orientation?.unlock?.();
  });

  function iniciar(aoMudar = () => {}) {
    if (!toque.matches || document.body.classList.contains('previa') || aviso) return;
    aoGirar = aoMudar;
    aviso = document.createElement('dialog');
    aviso.id = 'girarTela';
    aviso.setAttribute('closedby', 'none');
    aviso.setAttribute('aria-labelledby','instruirGiro');
    aviso.innerHTML = `
      <svg width="92" height="80" viewBox="0 0 46 40" aria-hidden="true">
        <path fill="#ffce38" d="M5 23V13h3v-3h3V7h4V5h9V1l8 6-8 6V9h-8v2h-4v3H9v9z"/>
        <rect x="12" y="17" width="32" height="20" rx="3" fill="#73e4ff"/>
        <path fill="#0a386d" d="M15 20h23v14H15zm25 5h2v4h-2z"/>
        <path fill="#2c97ce" d="M15 28h6v2h6v-2h5v-2h6v8H15z"/>
        <path fill="#ffe16c" d="M22 26h2v-2h4v2h3v4h-9z"/>
      </svg>
      <h2 id="instruirGiro">Vire o aparelho</h2>
      <p>O jogo funciona na horizontal. Vire a tela de lado para continuar.</p>
      <button id="horizontal">Jogar na horizontal</button>`;
    document.body.append(aviso);
    const girar = aviso.querySelector('#horizontal');
    girar.hidden = !screen.orientation?.lock;
    girar.onclick = async () => {
      await horizontal();
      if (retrato.matches) aviso.querySelector('p').textContent =
        'Ative a rotação automática e vire o aparelho de lado.';
    };
    // Esc e o gesto de voltar não devem liberar a partida em retrato.
    aviso.addEventListener('cancel', e => e.preventDefault());
    toque.addEventListener('change', orientar);
    aviso.addEventListener('keydown', e => {
      if (e.key === 'Escape') e.preventDefault();
      e.stopPropagation();
    });
    // Reponha o aviso em navegadores que ignoram closedby.
    aviso.addEventListener('close', orientar);
    retrato.addEventListener('change', orientar);
    orientar();
    // A tela cheia exige uma interação do jogador.
    function tentar(e) {
      if (!e.isTrusted || retrato.matches || !e.target.closest('#mergulhar,#pular,#iniciar,#ouvir')) return;
      document.removeEventListener('click', tentar, true);
      horizontal();
    }
    document.addEventListener('click', tentar, true);
  }
  return { iniciar, bloqueada, definirEncerrado };
})();
