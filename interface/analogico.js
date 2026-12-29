// O raio do controle define a velocidade. Depois de atingir a borda,
// o dedo pode continuar fora do círculo sem perder a direção.
const Analogico = (() => {
  'use strict';
  const vetor = {dx:0, dy:0};
  let base, botao, ponteiro, x, y, raio;

  function mover(e) {
    if (e.pointerId !== ponteiro) return;
    const dx = e.clientX - x, dy = e.clientY - y;
    const distancia = Math.hypot(dx, dy);
    const folga = raio * .15;
    const forca = Math.min(1, Math.max(0, (distancia - folga) / (raio - folga)));
    const escala = forca / (distancia || 1);
    vetor.dx = dx * escala;
    vetor.dy = dy * escala;
    botao.style.transform = `translate(${vetor.dx * raio}px, ${vetor.dy * raio}px)`;
  }

  function soltar() {
    if (ponteiro == null) return;
    const id = ponteiro;
    ponteiro = null;
    if (base.hasPointerCapture(id)) base.releasePointerCapture(id);
    vetor.dx = vetor.dy = 0;
    botao.style.transform = '';
    base.classList.remove('emUso');
  }

  function iniciar() {
    if (base) return;
    base = document.createElement('div');
    base.id = 'analogico';
    base.hidden = true;
    base.setAttribute('role', 'group');
    base.setAttribute('aria-label', 'Analógico de movimento. Arraste para guiar o submarino.');
    base.innerHTML = `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path fill="#021936" fill-opacity=".86" stroke="#0a2348" stroke-width="2"
          d="M22 2h20v3h7v4h6v6h4v7h3v20h-3v7h-4v6h-6v4h-7v3H22v-3h-7v-4H9v-6H5v-7H2V22h3v-7h4V9h6V5h7z"/>
        <path fill="none" stroke="#57caee" stroke-width="2"
          d="M23 4h18v3h7v4h5v5h4v7h3v18h-3v7h-4v5h-5v4h-7v3H23v-3h-7v-4h-5v-5H7v-7H4V23h3v-7h4v-5h5V7h7z"/>
        <path fill="#d9faff" d="M27 13h2v-2h2V9h2v2h2v2h2v2H27zM27 49h10v2h-2v2h-2v2h-2v-2h-2v-2h-2zM13 27h2v10h-2v-2h-2v-2H9v-2h2v-2h2zM49 27h2v2h2v2h2v2h-2v2h-2v2h-2z"/>
      </svg>
      <svg viewBox="0 0 26 26" aria-hidden="true">
        <path fill="#041b3f" d="M7 0h12v3h4v4h3v12h-3v4h-4v3H7v-3H3v-4H0V7h3V3h4z"/>
        <path fill="#eb7c12" d="M8 2h10v3h3v3h3v10h-3v3h-3v3H8v-3H5v-3H2V8h3V5h3z"/>
        <path fill="#ffca2b" d="M8 2h10v3h3v3h3v7h-3v3h-3v2H8v-2H5v-3H2V8h3V5h3z"/>
        <path fill="#fff5a1" d="M8 3h10v2h-7v3H8v3H5V7h3z"/>
      </svg>`;
    botao = base.lastElementChild;
    document.getElementById('jogo').append(base);
    base.onpointerdown = e => {
      if (base.hidden || ponteiro != null || !e.isPrimary || e.button !== 0) return;
      const area = base.getBoundingClientRect();
      if (!area.width) return;
      base.setPointerCapture(e.pointerId);
      ponteiro = e.pointerId;
      x = area.left + area.width / 2;
      y = area.top + area.height / 2;
      raio = area.width * .26;
      base.classList.add('emUso');
      mover(e);
    };
    base.onpointermove = mover;
    base.onpointerup = base.onpointercancel = base.onlostpointercapture = e => {
      if (e.pointerId === ponteiro) soltar();
    };
    window.addEventListener('resize', soltar);
  }

  function ativar(jogando) {
    if (!jogando) soltar();
    base.hidden = !jogando || !(navigator.maxTouchPoints || matchMedia('(pointer:coarse)').matches);
  }

  return { iniciar, ativar, soltar, direcao: () => ponteiro == null ? null : vetor };
})();
