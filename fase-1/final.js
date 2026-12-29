// Final da fase 1. A mesma recompensa aparece no mar, no resultado e no catálogo.
const Final = (() => {
  'use strict';
  const {sin,cos,PI,min,max,round} = Math;
  const revelacao = 2.1, duracao = 3.7;
  function suave(x) {
    x = min(1,max(0,x));
    return x*x*(3-2*x);
  }

  function criarCabeca() {
    const tela = document.createElement('canvas');
    tela.width = tela.height = 96;
    const c = tela.getContext('2d');
    const tinta = '#1b113b';
    function disco(r,cor,dy=0) {
      c.fillStyle = cor;
      c.beginPath();
      c.arc(50,46+dy,r,0,2*PI);
      c.fill();
    }
    function forma(d,cor,borda=0) {
      const p = new Path2D(d);
      c.fillStyle = cor;
      c.fill(p);
      if (borda) {
        c.strokeStyle = tinta;
        c.lineWidth = borda;
        c.stroke(p);
      }
    }

    // Aro de ouro com rebites, sobre esmalte azul.
    disco(44,tinta,2);
    disco(42,'#af511c',2);
    disco(42,'#fff5a4');
    disco(41,'#ffc126',1);
    disco(37,'#b25225');
    disco(35,tinta,1);
    disco(33,'#0d3961',1);
    for (let i=0; i<12; i++) {
      const a = i*PI/6;
      const x = round(49+cos(a)*39), y = round(45+sin(a)*39);
      c.fillStyle = '#ad4a1d';
      c.fillRect(x,y,3,3);
      c.fillStyle = '#ffffcd';
      c.fillRect(x,y,2,2);
    }

    // Recorta a cabeça do próprio chefe. O focinho e as cristas passam do aro.
    c.save();
    const recorte = 'M0 6H70L78 12Q91 32 82 56Q76 75 52 79H0Z';
    c.clip(new Path2D(recorte));
    c.drawImage(Baleia.quadro(0),0,0);
    c.restore();
    forma('M79 22Q91 49 75 66L64 74Q87 55 79 22Z',tinta);
    // Pequena joia na base.
    forma('M30 81L43 83L50 77L57 83L70 81L63 87L57 88L50 94L43 88L37 87Z','#ffad1c',2);
    forma('M34 82L45 84L50 79L55 84L66 82L56 86L50 82L44 86Z','#fff89e');
    forma('M50 80L56 85L50 91L44 85Z','#31eafa',1.5);
    forma('M50 81L54 85H46Z','#edffff');
    forma('M54 85L50 90V85Z','#0b7deb');
    Arte.estrela(c,20,17,4);
    Arte.estrela(c,89,32,3);
    Arte.estrela(c,80,75,2);
    return tela;
  }
  const cabeca = criarCabeca();

  function desenhar(c,b,s) {
    const {width:w,height:h} = c.canvas;
    const cx=w/2, cy=h*.44, tamanho=min(w,h);
    const afundar = suave((s-.42)/1.64);
    const recuo = sin(PI*min(1,s/.93));
    const x = b.x + b.largura*(.046*recuo-.23*afundar);
    const y = b.y - b.largura*.12*recuo + (h-b.y+b.largura*.27)*afundar;
    const escala = b.largura/160*(1-.43*afundar);
    c.save();
    c.fillStyle = '#061134';
    c.globalAlpha = .56*suave(s/2);
    c.fillRect(0,0,w,h);
    // Um último impulso da cauda, uma onda e a descida ao fundo.
    if (s < 2.1) {
      c.globalAlpha = 1-suave((s-1.1)/.95);
      const indice = Math.floor((b.idade+min(s,.9))*22)%32;
      Arte.brilho(c,x,y,b.largura*.73,'#ef3a76aa');
      Arte.exibir(c,Baleia.quadro(indice),x,y,escala,1,.14*recuo-.97*afundar);
      for (let k=0; k<3; k++) {
        const u = (s-.26-k*.14)/1.1;
        if (u<=0 || u>=1) continue;
        c.globalAlpha = (1-u)*.81;
        c.strokeStyle = k===1 ? '#fff1ae' : '#67faff';
        c.lineWidth = 3-2*u;
        c.beginPath();
        c.ellipse(b.x,b.y,1+b.largura*u,1+b.largura*.61*u,0,0,2*PI);
        c.stroke();
      }
      c.lineWidth = 1;
      for (let i=0; i<64; i++) {
        const u = (s-i%11*.07)/1.35;
        if (u<=0 || u>=1) continue;
        c.globalAlpha = sin(PI*u);
        Oceano.bolha(c,b.x+b.largura*.45*sin(i*3.7)+6*cos(i+u*11),
          b.y+sin(i*21)*29+i%11*5-u*(86+i*2), 1+(i%6)*(1-u));
      }
    }
    // As partículas douradas se juntam no centro para revelar a cabeça do Leviatã.
    c.globalCompositeOperation = 'lighter';
    for (let i=0; i<96; i++) {
      const u = (s-.38-i%17*.034)/(revelacao-.38-i%17*.027);
      if (u<=0 || u>=1) continue;
      const a = i*2.4, curva=sin(u*PI), v=suave(u);
      const px = cx+(b.x-cx+cos(a)*b.largura*.33)*(1-v)+cos(a)*curva*tamanho*.37;
      const py = cy+(b.y-cy+sin(a)*22)*(1-v)+curva*tamanho*(.35*sin(a)-.13);
      c.globalAlpha = min(1,u*6);
      c.fillStyle = i%4 ? '#ffc13a' : '#55f8ff';
      c.fillRect(round(px),round(py),2+i%3,2+i%3);
      if (i%7===0) Arte.estrela(c,px,py,3);
    }
    const revelar = suave((s-revelacao+.48)/.53);
    c.globalAlpha = revelar;
    Arte.brilho(c,cx,cy,tamanho*.54,'#ff9f40ce');
    if (s >= revelacao) {
      const u = s-revelacao, abrir=suave(u/.36);
      c.translate(cx,cy);
      for (let i=0; i<16; i++) {
        const a = i*PI/8+.29*u;
        const r = tamanho*abrir*(.33+.11*sin(i*4+u*2));
        c.globalAlpha = .15*abrir;
        c.fillStyle = '#ffcf57';
        c.beginPath();
        c.moveTo(0,0);
        c.lineTo(r*cos(a),r*sin(a));
        c.lineTo(r*cos(a+.16),r*sin(a+.16));
        c.fill();
        c.globalAlpha = abrir;
        Arte.estrela(c,cos(a)*r*.88,sin(a)*r*.88,round(2+1.6*sin(i+6*u)));
      }
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1;
      Arte.exibir(c,cabeca,0,0,tamanho*.44/cabeca.width*abrir*(1+.16*sin(10*u)*Math.exp(-3*u)));
    }
    c.restore();
  }
  return { desenhar, cabeca, duracao, revelacao };
})();
