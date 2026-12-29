// Recorte preto no plano mais distante da gruta, entre a luz e as correntes.
const Vulto = (() => {
  'use strict';
  const mascara = document.createElement('canvas');
  const c = mascara.getContext('2d');
  const {sin,cos,min,PI} = Math;
  const casco = new Path2D(
    'M0 -32Q18 -34 36 -27L46 -31L45 -23L58 -24L55 -16L67 -17L62 -9L71 -7' +
    'Q63 9 46 19Q25 28 0 26Q-25 28 -46 19Q-63 9 -71 -7L-62 -9L-67 -17L-55 -16' +
    'L-58 -24L-45 -23L-46 -31L-36 -27Q-18 -34 0 -32Z');
  const olho = new Path2D('M30 -22L38 -47L44 -47L39 -20Z');
  const braco = new Path2D('M45 -9L87 -18L96 -8L90 0L84 -2L80 3L61 5Z');
  const antebraco = new Path2D('M-6 2Q-14 -9 4 -30L2 -39L13 -36L22 -51L33 -44L29 -27L34 -24L24 -21Q16 6 -6 2Z');
  // A ponta da pinça é recurvada. Os dois dentes ficam em contraluz no vão.
  const garra = new Path2D(
    'M-14 5Q-25 -5 -16 -20L-5 -27L-3 -34L2 -33L4 -41Q4 -53 -15 -66' +
    'Q5 -65 16 -54L19 -59L23 -46L31 -48L30 -36L36 -34L31 -25Q26 3 6 8Z');
  const pinça = new Path2D(
    'M-4 2Q-33 -8 -42 -48Q-26 -31 -18 -31L-13 -37L-10 -27L-5 -32L-1 -23L7 -22L10 -6Z');
  const pernas = [
    'M34 -5L84 -6L118 -25L123 -20L141 13L122 -6L116 -13L88 6L46 10Z',
    'M36 0L84 8L116 3L127 10L140 43L115 15L83 20L40 13Z',
    'M34 7L78 20L100 22L110 30L115 58L98 35L75 32L31 17Z',
    'M23 14L55 29L72 36L77 44L76 60L63 43L49 40L22 23Z'
  ].map(d => new Path2D(d));
  let escala, centro, acima;

  function medir(w,h,topoTitulo) {
    mascara.width = w;
    mascara.height = h;
    acima = w < h*.62;
    // No celular a abertura entre as paredes fica acima do letreiro.
    escala = acima ? min(w/463,topoTitulo/238) : min(w/347,h/224);
    centro = acima ? topoTitulo-32*escala : h*.625;
  }

  function pintar(destino,t,reduzido) {
    const {width:w,height:h} = mascara;
    const fase = (t+2.8)*2*PI/14;
    const aparicao = reduzido ? 1 : .5-.5*cos(fase);
    const forca = reduzido ? 1 : min(1,aparicao*1.5+.16);
    const y = centro+escala*(1-forca)*(acima ? 33 : 49);
    c.clearRect(0,0,w,h);
    c.save();
    c.translate(w/2+escala*3*sin(t*.55),y);
    c.scale(escala,escala);
    c.fillStyle = '#000006';
    for (const lado of [-1,1]) {
      c.save();
      c.scale(lado,1);
      for (let i=0; i<pernas.length; i++) {
        c.save();
        c.translate(40,3);
        c.rotate(.043*sin(t*1.6+i*1.4+lado));
        c.translate(-40,-3);
        c.fill(pernas[i]);
        c.restore();
      }
      c.fill(olho);
      c.beginPath();
      c.arc(41,-46,6.5,0,2*PI);
      c.fill();
      c.fill(braco);
      c.translate(86,-10);
      c.rotate(.095*sin(t*.83+lado)+.15*(1-forca));
      c.fill(antebraco);
      c.translate(23,-44);
      c.rotate(-.17+.09*sin(t*1.06+lado));
      c.fill(garra);
      c.rotate(-.12+.19*sin(t*6*PI/14+lado));
      c.fill(pinça);
      c.restore();
    }
    c.fill(casco);
    c.restore();
    // A opacidade é aplicada à silhueta inteira para esconder as articulações.
    destino.globalAlpha = .08+.82*forca;
    destino.drawImage(mascara,0,0);
    destino.globalAlpha = 1;
  }
  return {medir,pintar};
})();
