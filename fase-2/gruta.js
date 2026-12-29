// Tela independente da Maré de Diamante.
(() => {
  'use strict';
  const tela = document.getElementById('gruta');
  const selo = document.getElementById('selo');
  const fundo = document.createElement('canvas');
  const abismo = document.createElement('canvas');
  const c = fundo.getContext('2d');
  const vista = tela.getContext('2d', {alpha:false});
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
  const {round, sin, PI, min, max} = Math;
  let w, h, s, estreito, semente, particulas, luzes, quadro;
  function sorteio() {
    semente = semente * 16807 % 2147483647;
    return semente / 2147483647;
  }

  function silhueta(cor, pontos) {
    c.fillStyle = cor;
    c.beginPath();
    for (const [x,y] of pontos) c.lineTo(round(x),round(y));
    c.closePath();
    c.fill();
  }

  function luz(ctx,x,y,r,cor) {
    const g = ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,cor);
    g.addColorStop(1,'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }

  function agua() {
    const g = c.createLinearGradient(0,0,0,h);
    for (const [p,cor] of [[0,'#103956'],[.18,'#0b284c'],[.46,'#0a1940'],[.8,'#101439'],[1,'#03081f']])
      g.addColorStop(p,cor);
    c.fillStyle = g;
    c.fillRect(0,0,w,h);
    luz(c,w/2,0,s*.87,'#167fc588');
    const rasgo = c.createLinearGradient(0,0,0,h*.69);
    rasgo.addColorStop(0,'#5cefff22');
    rasgo.addColorStop(1,'#20b5ff00');
    for (let i=0; i<24; i++) {
      const x = (sorteio()-.5)*w*.7, l = 1+sorteio()*s*.047;
      silhueta(rasgo,[[w/2+x,0],[w/2+x+l,0],[w/2+x*1.8+l*2,h*.69],[w/2+x*1.8,h*.69]]);
    }
    for (let i=0; i<280; i++) {
      c.fillStyle = i%3 ? '#45bcf32e' : '#98eaff40';
      c.fillRect(round(w*(.17+sorteio()*.66)),round(sorteio()**3*h*.055),1+round(sorteio()*s*.065),1);
    }
    // Picos distantes na água escura.
    for (let j=0; j<3; j++) {
      const linha = [[0,h]];
      for (let x=0; x<w+s*.08; x+=s*(.016+sorteio()*.054)) {
        const y=h*(.86+j*.11-.36*Math.abs(x/w-.5)-.12*sorteio());
        linha.push([x,y],[x+s*.015,y-1],[x+s*.04,y+s*.06]);
      }
      silhueta(['#0a1131','#070e2b','#040922'][j],[...linha,[w,h]]);
    }
  }

  function corrente(lado) {
    const caixa = selo.getBoundingClientRect();
    const centro = (caixa.top + caixa.height*.59) * h/tela.clientHeight;
    const passo = max(7,round(s*.043));
    const curva = v => centro+s*(.091*sin(v*PI)-.158*v);
    for (let i=0; i*passo<w*.51; i++) {
      const u=i*passo*2/w;
      c.save();
      c.translate(w/2+lado*i*passo,curva(u));
      c.rotate(lado*Math.atan((curva(u+.01)-curva(u-.01))/(w*.01)));
      const r = passo*(i%2 ? .15 : .37);
      for (const [cor,dy,largura] of [['#02051b',.08,.48],['#253e6c',0,.26],['#56769d',-.12,.095]]) {
        c.lineWidth = max(1,passo*largura);
        c.strokeStyle = cor;
        c.beginPath();
        c.roundRect(-passo*.78,dy*passo-r,passo*1.56,r*2,r);
        c.stroke();
      }
      c.restore();
    }
  }

  function teto() {
    for (let i=0; i<3; i++) {
      const pedras = [[0,0]];
      for (let x=0; x<w+s*.1; x+=s*(.04+.08*sorteio())) {
        const d = Math.abs(x/w-.5)*2;
        const y = h*(.38*d**2-.013-i*.044)+s*(sorteio()-.55)*.09;
        pedras.push([x,y],[x+s*.024,y+2],[x+s*.04,y+s*sorteio()*.13*d],[x+s*.052,y-1]);
      }
      silhueta(['#0d1c3c','#060e27','#03071b'][i],[...pedras,[w,0]]);
    }
  }

  function cristal(x,y,tam,angulo,violeta) {
    const tons = violeta
      ? ['#100e44','#332688','#693ec5','#b78cff','#f4c5ff']
      : ['#041445','#06388d','#0774c3','#20d7f5','#c7ffff'];
    c.save();
    c.translate(x,y);
    c.rotate(angulo);
    const b = tam*(.12+sorteio()*.075);
    const ponta = [0,-tam], esq=[-b,-tam*.71], dir=[b,-tam*.76], meio=[-b*.25,-tam*.61];
    const v = c.getTransform().transformPoint({x:0,y:-tam});
    luzes.push([v.x,v.y,violeta]);
    luz(c,0,-tam*.86,tam*.82,violeta?'#9f51ff61':'#009fff65');
    silhueta(tons[0],[ponta,dir,[b*.88,0],[-b*.92,0],esq]);
    silhueta(tons[1],[meio,dir,[b*.83,-tam*.06],[0,-tam*.27]]);
    silhueta(tons[2],[meio,esq,[-b*.91,-tam*.07],[-b*.45,-tam*.16]]);
    silhueta(tons[2],[meio,dir,[b*.58,-tam*.34]]);
    silhueta(tons[3],[ponta,esq,meio]);
    silhueta(tons[2],[ponta,dir,meio]);
    silhueta(tons[4],[ponta,esq,[-b*.44,-tam*.74]]);
    silhueta(tons[3],[meio,[-b*.56,-tam*.28],[-b*.42,-tam*.64]]);
    silhueta(tons[3],[ponta,dir,[b*.79,-tam*.73]]);
    c.restore();
  }

  function rochedo(x,y,l,a,longe) {
    const tons = longe ? ['#050a22','#0a1232','#101e46','#153061']
      : ['#010319','#070b25','#0d1741','#154883'];
    const k = l*(.26+sorteio()*.45);
    silhueta(tons[0],[[x,y],[x+k,y-2],[x+l,y+a*.2],[x+l*.96,y+a*.46],
      [x+l*.78,y+a*.68],[x+l*.66,y+a],[x,y+a]]);
    silhueta(tons[1],[[x,y],[x+k,y-2],[x+k*.7,y+a*.72],[x,y+a]]);
    silhueta(tons[2],[[x,y],[x+k,y-2],[x+l,y+a*.2],[x+l*.74,y+a*.24],[x+l*.35,y+2]]);
    silhueta(tons[3],[[x+k,y-2],[x+l,y+a*.2],[x+l*.78,y+a*.16],[x+k*.84,y]]);
    silhueta(tons[1],[[x+l,y+a*.2],[x+l*.96,y+a*.46],[x+l*.78,y+a*.68],[x+l*.89,y+a*.41]]);
    silhueta(tons[2],[[x+l,y+a*.2],[x+l*.96,y+a*.46],[x+l*.93,y+a*.43]]);
  }

  function margem(lado) {
    c.save();
    if (lado<0) { c.translate(w,0); c.scale(-1,1); }
    const largura = estreito ? w*.23 : w*.16;
    for (let j=0; j<3; j++) {
      for (let y=0; y<h; y+=h*.062) {
        const d = Math.abs(y/h-.47);
        const l = largura*(.57+d*d*3.2+sorteio()*.38-j*.29);
        rochedo(-3,y-3,l,h*.18,j===0);
      }
    }
    for (let i=0; i<3; i++) {
      const x = largura*(.47+i*.52);
      const y = h*(.81+i*.081+(lado>0?.03:0));
      const tam = s*(.225-.048*i)*(lado<0 ? 1.15 : .94);
      for (let j=0; j<5; j++) {
        const a = j*.32-.42;
        cristal(x+j*tam*.035,y,tam*(.69+sorteio()*.44)*(1-.42*Math.abs(a)),a,j%3===0);
      }
      rochedo(0,y-4,x+tam*.42,h*.38,false);
    }
    for (let i=0; i<13; i++) {
      const x = w*.41*sorteio();
      const y = h*(.89+.32*x/w+.038*sorteio());
      rochedo(x-s*.14,y,s*(.14+sorteio()*.1),h*.17,false);
    }
    c.restore();
  }

  function pintar(agora) {
    const t = reduzir.matches ? 0 : agora/1000;
    vista.drawImage(abismo,0,0);
    Vulto.pintar(vista,t,reduzir.matches);
    vista.drawImage(fundo,0,0);
    for (const [x,y,violeta] of luzes) {
      vista.globalAlpha = .48+.27*sin(t*1.6+x);
      luz(vista,x,y,s*.067,violeta?'#a864ffae':'#34e5ffad');
    }
    for (const [x,y,v,i] of particulas) {
      const py = round(h-((y+t*v)%h)), px=round(x+3*sin(t*.7+i));
      vista.globalAlpha = .36+.26*sin(t*1.4+i*5);
      vista.fillStyle = i%4 ? '#76e8ff' : '#b6acff';
      vista.fillRect(px,py,1,1);
      if (i%13===0) {
        vista.fillRect(px-1,py,3,1);
        vista.fillRect(px,py-1,1,3);
      }
    }
    vista.globalAlpha = 1;
    if (!reduzir.matches) quadro=requestAnimationFrame(pintar);
  }

  function montar() {
    cancelAnimationFrame(quadro);
    semente=971;
    luzes=[];
    const pixel = max(1,round(min(innerWidth,innerHeight)/280));
    w = tela.width = fundo.width = round(innerWidth/pixel);
    h = tela.height = fundo.height = round(innerHeight/pixel);
    if (!w || !h) return;
    s = min(w,h);
    estreito = w<h;
    agua();
    teto();
    luz(c,w/2,h*.56,s*.42,'#195cbb72');
    const topoTitulo = document.querySelector('.numero').getBoundingClientRect().top*h/innerHeight;
    Vulto.medir(w,h,topoTitulo);
    luz(c,w/2,w<h*.62 ? topoTitulo*.8 : h*.44,s*.56,'#28639c52');
    abismo.width=w;
    abismo.height=h;
    abismo.getContext('2d').drawImage(fundo,0,0);
    c.clearRect(0,0,w,h);
    for (const lado of [-1,1]) corrente(lado);
    for (const lado of [-1,1]) margem(lado);
    particulas = Array.from({length:140},(_,i)=>[sorteio()*w,sorteio()*h,2+sorteio()*7,i]);
    pintar(performance.now());
  }
  function voltar(e) {
    if (window.parent === window) return;
    e.preventDefault();
    window.parent.postMessage('mare:voltar','*');
  }
  // No jogo o áudio usa a mesma saída do menu. A página avulsa é independente.
  const ouvir = document.getElementById('ouvir');
  if (window.parent === window && window.AudioContext) {
    let audio, saida, parar;
    function atualizarSom() {
      ouvir.textContent = audio?.state === 'running' && parar ? 'Silenciar' : 'Ouvir';
    }
    function ligarSom() {
      if (!audio) {
        audio = new AudioContext();
        saida = SaidaAudio.criar(audio);
        audio.addEventListener('statechange',atualizarSom);
      }
      SaidaAudio.retomar(audio, atualizarSom);
      parar ??= AmbienteGruta.tocar(audio,saida.entrada,performance.now()/1000);
      atualizarSom();
    }
    SaidaAudio.escutar(e => {
      if (parar && e?.target !== ouvir) SaidaAudio.retomar(audio, atualizarSom);
    });
    ouvir.hidden = false;
    ouvir.onclick = () => {
      if (!parar || audio.state !== 'running') return ligarSom();
      parar();
      parar = null;
      atualizarSom();
    };
    ligarSom();
  }
  document.getElementById('voltar').addEventListener('click',voltar);
  window.addEventListener('keydown',e=>{
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if (e.key === 'ArrowLeft' || e.key === 'Escape') {
      e.preventDefault();
      document.getElementById('voltar').click();
    }
    if (e.key.toLowerCase() === 'm') {
      if (window.parent === window) ouvir.click();
      else window.parent.postMessage('mare:som','*');
    }
  });
  window.addEventListener('resize',montar);
  reduzir.addEventListener('change',montar);
  montar();
  if (window === window.top) Tela.iniciar();
})();
