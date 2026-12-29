// Construção ao longe e objetos apoiados no fundo do mesmo recife.
const Paisagens = (() => {
  'use strict';
  const { sin, max, round, PI } = Math;

  function forma(c, cor, ...pontos) {
    c.beginPath();
    for (let i = 0; i < pontos.length; i+=2) c.lineTo(pontos[i],pontos[i+1]);
    c.fillStyle = cor;
    c.fill();
  }

  function ruinas(tela) {
    const imagem = tela(640,360);
    const c = imagem.getContext('2d');
    c.translate(320,0);
    function bloco(x,y,w,h) {
      c.fillStyle = '#0c3358';
      c.fillRect(x,y,w,h);
      c.fillStyle = '#246087';
      c.fillRect(x+2,y+1,w-6,h-4);
      c.fillStyle = '#5194a1';
      c.fillRect(x+1,y,w-5,2);
      c.fillStyle = '#173e61';
      c.fillRect(x+w-10,y+3,3,h-5);
    }
    function coluna(x,y,giro) {
      c.save();
      c.translate(x,y);
      c.rotate(giro);
      for (let i=0; i<7; i++) {
        bloco(-15,10+i*31,30,31);
        c.fillStyle = '#123d65';
        for (let j=-9; j<5; j+=6) c.fillRect(j,14+i*31,2,24);
      }
      bloco(-23,0,46,10);
      bloco(-19,9,38,6);
      for (let i=-22; i<21; i++) {
        const n = round(3+sin(i*7)*2 + 13*max(0,sin(i*.35))**4);
        c.fillStyle = '#0f585e';
        c.fillRect(i,0,1,n);
        c.fillStyle = '#459f89';
        c.fillRect(i,-2,1,4);
      }
      c.restore();
    }
    coluna(-221,193,-.15);
    coluna(-158,231,.21);
    coluna(196,176,.12);
    coluna(253,258,-.18);
    // Névoa sobre as colunas de trás. A pedra continua opaca aos peixes.
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = '#07588d70';
    c.fillRect(-320,0,640,360);
    c.globalCompositeOperation = 'source-over';
    Arte.brilho(c,0,209,153,'#2adeeb99');
    for (let i=0; i<13; i++) {
      c.save();
      c.translate(0,194);
      c.rotate((i-6)*PI/13);
      const r = i === 6 ? 111 : 99 + round(3*sin(8*i));
      forma(c,'#0e3355',-12,-r,12,-r,8,-64,-8,-64);
      forma(c,i%2 ? '#246287' : '#337799',-11,-r+1,10,-r+1,6,-71,-8,-71);
      forma(c,'#67a6a9',-11,-r,10,-r,9,-r+4,-10,-r+3);
      if (i===6) {
        forma(c,'#183452',0,-105,8,-91,0,-73,-8,-91);
        forma(c,'#4fd1cb',0,-101,5,-91,0,-79,-5,-91);
      }
      c.restore();
    }
    coluna(-82,190,.03);
    coluna(82,190,-.02);
    for (let i=0; i<12; i++) bloco(-194+i*33,323+round(9*sin(i)),32,34);
    for (let i=0; i<5; i++) bloco(-89+i*36,303,35,19);
    return imagem;
  }

  function objetos(c, w, viagem, base) {
    function peca(fracao, giro, tamanho, desenhar) {
      const x = round(w+viagem*fracao);
      c.save();
      c.translate(x,round(base(x))+2);
      c.fillStyle = '#081d49bb';
      c.beginPath();
      c.ellipse(0,0,30*tamanho,4,0,0,PI*2);
      c.fill();
      c.scale(tamanho,tamanho);
      c.rotate(giro);
      desenhar();
      c.restore();
    }
    function pintar(cor, caminho, borda = 0) {
      const p = new Path2D(caminho);
      if (borda) {
        c.lineWidth = borda;
        c.strokeStyle = '#0c2146';
        c.stroke(p);
      }
      c.fillStyle = cor;
      c.fill(p);
    }
    function concha() {
      for (let i=-3; i<=3; i++) {
        c.save();
        c.rotate(i*.38);
        pintar(i%2 ? '#a3578b' : '#dd8399','M-2 0L-5 -19Q0 -28 5 -19L2 0Z',2);
        pintar('#ffc6a9','M-4 -19Q0 -25 4 -19L0 -20Z');
        c.restore();
      }
      c.fillStyle = '#702f69';
      c.fillRect(-7,-4,14,5);
    }
    function barril() {
      pintar('#572f4a','M-13 0Q-20 -18 -13 -36H13Q20 -18 13 0Z',4);
      pintar('#ac5f4e','M-12 0Q-19 -18 -12 -36H6V0Z');
      pintar('#cd8864','M-9 0Q-15 -19 -9 -35H-6Q-11 -19 -6 0Z');
      c.fillStyle = '#653447';
      c.fillRect(-2,-34,2,34);
      for (const y of [-32,-12]) {
        c.fillStyle = '#12294b';
        c.fillRect(-16,y,32,7);
        c.fillStyle = '#508199';
        c.fillRect(-15,y+1,24,4);
        c.fillStyle = '#87cad0';
        c.fillRect(-12,y+1,8,2);
      }
      pintar('#412442','M-13 -36Q0 -44 13 -36Q0 -30 -13 -36Z',2);
    }
    function ancora() {
      pintar('#53648a','M-3 -48H3V-8Q14 -11 19 -22L14 -23L25 -30L26 -15L22 -18Q18 -6 0 0Q-18 -6 -22 -18L-26 -15L-25 -30L-14 -23L-19 -22Q-14 -11 -3 -8Z',4);
      c.strokeStyle = '#6489a4';
      c.lineWidth = 4;
      c.beginPath();
      c.arc(0,-52,6,0,2*PI);
      c.stroke();
      c.fillStyle = '#a7c2ba';
      c.fillRect(-3,-46,2,35);
      c.fillStyle = '#243655';
      c.fillRect(-17,-41,34,7);
      c.fillStyle = '#7194a2';
      c.fillRect(-16,-40,32,3);
    }
    function vaso() {
      pintar('#a95f53','M-5 1Q-26 -23 -9 -29L-6 -31V-39H6V-31L9 -29Q26 -23 5 1Z',3);
      pintar('#69395a','M3 0Q15 -19 5 -30Q26 -24 6 0Z');
      c.strokeStyle = '#b87668';
      c.lineWidth = 3;
      c.stroke(new Path2D('M-7 -34Q-26 -36 -13 -19M7 -34Q26 -36 13 -19'));
      c.fillStyle = '#e6aa73';
      c.fillRect(-9,-40,18,3);
      c.fillRect(-13,-24,26,3);
      c.fillRect(-13,-17,26,2);
      c.fillRect(-10,-20,4,2);
    }
    function leme() {
      c.translate(0,-23);
      c.fillStyle = '#92564d';
      for (let i=0; i<8; i++) {
        c.rotate(PI/4);
        c.fillRect(-2,-30,4,31);
        c.fillRect(-3,-28,6,5);
      }
      for (const [r,cor,n] of [[21,'#2c2344',8],[21,'#bc765d',4],[5,'#774159',7],[4,'#d79d6b',4]]) {
        c.beginPath();
        c.arc(0,0,r,0,2*PI);
        c.strokeStyle = cor;
        c.lineWidth = n;
        c.stroke();
      }
    }
    peca(.094,-.16,1.16,concha);
    peca(.11,.32,.64,concha);
    peca(.21,-.22,1.15,barril);
    peca(.229,.29,.76,barril);
    peca(.355,.42,1.13,ancora);
    peca(.405,-.17,.82,concha);
    peca(.506,-.36,1.2,vaso);
    peca(.526,.22,.79,vaso);
    peca(.668,-.11,.7,barril);
    peca(.695,.24,1.2,leme);
    peca(.74,.24,.65,concha);
    peca(.859,-.51,.94,ancora);
    peca(.89,.34,1.14,barril);
  }
  return { ruinas, objetos };
})();
