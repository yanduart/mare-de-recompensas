// O casco fica ancorado. A corrente, a luz e o vulto usam o relógio da partida.
const Naufragio = (() => {
  'use strict';
  const { sin, round, min } = Math;
  const largura = 288, altura = 214, topo = 26;
  const vigias = [[61,163],[85,166],[109,166],[164,160],[188,157],[213,152],[237,146]];
  const janelas = [[211,107],[234,101],[257,95]];
  const passagens = [1.3, 15.6, 29.2, 47.8];
  const sombra = '#100f31', casco = '#251943', borda = '#65528b';
  const musgo = '#165361', luz = '#42909b';

  function criarBandeira(tela) {
    const pano = tela(76,32);
    const c = pano.getContext('2d');
    // Os recortes atravessam o tecido, inclusive quando a ponta dobra.
    const forma = new Path2D('M76 0H2L6 6L1 9L17 11L5 13L8 15L0 20L3 24L12 23L5 26L1 32L15 30L19 26L18 31H76Z');
    c.fillStyle = '#701c43';
    c.fill(forma);
    c.clip(forma);
    c.fillStyle = '#9c2851';
    c.fillRect(0,1,76,24);
    c.fillStyle = '#d84a5d';
    c.fillRect(0,1,76,4);
    c.fillStyle = '#ffc17e';
    c.fillRect(0,2,76,1);
    c.fillRect(0,28,76,1);
    c.fillStyle = '#55183b';
    c.fill(new Path2D('M0 14L41 17L0 21ZM76 4L56 11L76 8ZM76 25L57 23L76 20Z'));
    c.clearRect(11,17,4,2);
    c.clearRect(15,16,2,1);
    // Caveira e ossos bordados. A estampa acompanha as dobras.
    c.translate(43,15);
    for (const lado of [-1,1]) {
      c.fillStyle = '#ffd59c';
      for (let i = -14; i <= 14; i++) c.fillRect(i,round(lado*i*.57)-1,1,3);
      for (const ponta of [-1,1]) {
        c.fillRect(ponta*14-2,8*lado*ponta-1,5,3);
        c.fillRect(ponta*14-1,8*lado*ponta-2,3,5);
      }
    }
    c.fillStyle = '#461637';
    c.fillRect(-9,-6,18,12);
    c.fillRect(-6,4,12,6);
    c.fillStyle = '#fff0c5';
    c.fillRect(-5,-9,10,17);
    c.fillRect(-7,-7,14,11);
    c.fillStyle = '#3a1434';
    c.fillRect(-6,-4,5,5);
    c.fillRect(1,-4,5,5);
    c.fillRect(-1,1,2,3);
    for (let x = -3; x <= 3; x+=3) c.fillRect(x,6,1,3);
    return { pano, onda:tela(pano.width,topo+32) };
  }

  // Os estais sustentam o topo inclinado do mastro. A bandeira se prende
  // às duas voltas da adriça e ondula livremente à esquerda.
  function criarMastro(tela) {
    const mastro = tela(128,topo+58);
    const c = mastro.getContext('2d');
    c.translate(-43,topo+6);
    c.lineWidth = 1;
    c.strokeStyle = '#211736';
    c.stroke(new Path2D('M45 48Q82 24 101 -15Q122 10 166 21M104 13Q126 28 158 23'));
    c.strokeStyle = '#493455';
    c.stroke(new Path2D('M103 -15Q110 18 111 38M105 -15Q114 14 113 38'));

    // A inclinação continua a madeira do mastro principal por baixo das velas.
    c.transform(1,0,.15,1,-2,0);
    const bloco = (cor,x,y,w,h) => {
      c.fillStyle = cor;
      c.fillRect(x,y,w,h);
    };
    bloco(sombra,103,-19,4,37);
    bloco('#66405a',104,-18,2,34);
    bloco('#a16157',104,-11,1,22);
    bloco('#e39b6d',104,-10,1,6);
    bloco('#cb805c',104,3,1,6);
    for (const y of [-16,12]) {
      bloco(sombra,101,y-1,7,5);
      bloco('#8b4b47',102,y,5,3);
      bloco('#e29454',102,y,5,1);
      bloco('#ffc87c',102,y+1,2,1);
      bloco('#c17045',104,y+2,3,1);
    }
    // Terminal de bronze e reflexo do sol na aresta.
    bloco(sombra,103,-25,4,7);
    bloco(sombra,101,-23,8,4);
    bloco('#b05b46',102,-22,6,3);
    bloco('#ed9e4e',103,-23,4,3);
    bloco('#ffdc86',104,-24,2,4);
    bloco('#fff0b0',103,-22,2,1);
    bloco('#855057',104,-18,2,1);
    return mastro;
  }

  function criar(tela) {
    const navio = tela(largura, altura + 160);
    const c = navio.getContext('2d');
    function forma(cor, pontos) {
      c.fillStyle = cor;
      c.beginPath();
      for (const [x,y] of pontos) c.lineTo(x,y);
      c.closePath();
      c.fill();
    }
    function linha(cor, grossura, ...pontos) {
      c.strokeStyle = cor;
      c.lineWidth = grossura;
      c.beginPath();
      for (const [x,y] of pontos) c.lineTo(x+.5,y+.5);
      c.stroke();
    }
    function cabo(a, b, folga) {
      c.beginPath();
      c.moveTo(...a);
      c.quadraticCurveTo((a[0]+b[0])/2, (a[1]+b[1])/2+folga, ...b);
      c.lineWidth = 1;
      c.strokeStyle = '#191737';
      c.stroke();
    }
    function limo(x, y, n) {
      for (let i = 0; i < n; i++) {
        const h = round(2 + 4*(1 + sin(x*.1 + i*1.3)) + 2*sin(i*4));
        c.fillStyle = musgo;
        c.fillRect(x+i,y,1,h);
        c.fillStyle = luz;
        c.fillRect(x+i,y-1,1,1 + i%3);
      }
    }

    // O mastro da proa se partiu. As vergas ainda sustentam pedaços de lona.
    cabo([7,119], [107,21], 28);
    cabo([28,137], [107,27], 31);
    cabo([107,12], [191,51], 31);
    cabo([107,16], [191,42], 18);
    cabo([191,40], [253,104], 18);
    cabo([110,40], [182,122], 12);
    for (const [x,y,u,v] of [[39,146,8,118],[75,152,42,90],[127,146,105,10],[211,129,191,39]]) {
      linha(sombra, 7, [x,y], [u,v]);
      linha('#574675', 2, [x-2,y-2], [u-2,v]);
      linha('#967099', 1, [x-3,y], [u-3,v]);
    }
    // Vela principal rasgada e costuras nos panos.
    forma('#3b386b', [[58,54],[158,30],[150,51],[152,72],[158,87],[146,84],
      [144,76],[140,95],[124,92],[119,85],[114,104],[108,91],[105,98],[96,97],
      [88,115],[87,94],[79,105],[77,96],[63,113],[66,94],[53,104],[54,89],[44,86],[47,67]]);
    forma('#605684', [[59,54],[155,31],[149,46],[145,54],[149,78],[125,83],
      [112,80],[101,88],[87,83],[71,93],[70,85],[48,90],[46,80],[49,65]]);
    forma('#757099', [[59,55],[145,35],[116,49],[81,61],[52,80],[48,77],[51,64]]);
    forma('#9983ab', [[56,60],[69,53],[114,43],[70,57],[52,73]]);
    forma('#504677', [[75,68],[74,87],[68,97],[72,83]]);
    forma('#473965', [[125,58],[129,81],[140,91],[130,88],[124,78]]);
    forma('#9080a5', [[152,36],[143,56],[147,72],[139,56]]);
    for (let i = 0; i < 4; i++) {
      const x = 69+i*22, y = 52-i*5;
      linha('#494673', 1, [x,y],[x-7,y+20],[x-4,y+40]);
    }
    forma('#252044', [[65,78],[75,70],[70,77],[66,86]]);
    forma('#252044', [[131,50],[143,46],[138,49],[133,58]]);
    // O emblema bordado é uma cauda sobre duas ondas.
    forma('#342c58', [[83,63],[94,61],[103,66],[111,56],[123,52],[118,63],
      [109,68],[107,76],[101,77],[98,71],[88,70]]);
    linha('#413a64',2,[90,81],[96,78],[103,80],[110,75],[117,76]);
    forma('#454575', [[161,67],[227,55],[214,72],[215,83],[219,91],[209,87],
      [201,105],[195,96],[189,103],[188,92],[176,108],[176,101],[163,110],[166,92],[155,99],[154,85]]);
    forma('#69618e', [[162,67],[221,56],[210,72],[212,82],[186,88],[159,98],[160,77]]);
    forma('#9685ab', [[164,68],[215,57],[194,66],[161,76]]);
    forma('#514470', [[198,64],[191,76],[190,96],[187,79]]);
    forma('#30284f', [[173,80],[188,73],[183,81],[176,82]]);
    for (const [x,y,u,v] of [[46,54,167,27],[153,67,234,51],[51,112,111,94],[107,122,154,113]]) {
      linha(sombra,4,[x,y],[u,v]);
      linha('#89719a',1,[x,y-2],[u,v-2]);
    }
    for (let i = 0; i < 3; i++) {
      cabo([104+i*3,29], [123+i*11,145], 9);
      cabo([188+i*3,59], [197+i*8,131], 5);
    }
    for (let i = 0; i < 13; i++) {
      const y = 46 + 7*i;
      linha('#201939',1,[107+i*1.2,y],[115+i*2.5,y-1]);
    }
    cabo([53,111],[64,148],13);
    cabo([166,27],[203,120],26);
    cabo([234,51],[239,112],17);
    limo(46,54,10);
    limo(156,28,9);
    limo(213,55,12);

    // Castelo de popa, janelas, tábuas e costelas do casco rompido.
    forma(sombra, [[195,98],[268,76],[272,111],[249,134],[199,138]]);
    forma('#443053', [[198,94],[229,73],[268,75],[268,107],[201,126]]);
    forma('#272044', [[198,94],[229,76],[268,75],[240,83]]);
    linha('#8e7090',2,[195,94],[229,73],[268,74]);
    conves(194,94,272,73);
    linha('#c19187',1,[195,94],[234,84],[267,75]);
    const vidros = new Path2D();
    for (const [x,y] of janelas) {
      const janela = new Path2D();
      janela.moveTo(x-8,y+11);
      janela.lineTo(x-8,y-4);
      janela.arc(x,y-4,8,Math.PI,2*Math.PI);
      janela.lineTo(x+8,y+9);
      janela.closePath();
      vidros.addPath(janela);
      for (const [cor,n] of [[sombra,6],['#a47775',3],['#342641',1]]) {
        c.strokeStyle = cor;
        c.lineWidth = n;
        c.stroke(janela);
      }
      c.fillStyle = '#0a102a';
      c.fill(janela);
      linha('#dab68e',1,[x-8,y],[x-8,y-5],[x-6,y-9],[x-2,y-12]);
      linha('#1d1635',3,[x-11,y-9],[x-11,y+13]);
      linha('#806184',1,[x-12,y-10],[x-12,y+11]);
      for (const dy of [-11,8]) {
        c.fillStyle = '#b78779';
        c.fillRect(x-13,y+dy,4,2);
      }
    }
    conves(196,124,273,105);
    limo(195,93,9);
    limo(262,75,8);
    function conves(x,y,u,v) {
      linha(sombra,5,[x,y],[u,v]);
      linha('#8380a0',1,[x,y-2],[u,v-2]);
    }
    for (let i = 0; i < 12; i++) {
      const x = 52 + i*13, y = 145 - round((x-88)**2/840);
      if (i === 6 || i === 7) continue;
      linha(sombra,3,[x,y],[x-2,y-13]);
      linha(borda,1,[x-1,y],[x-3,y-13]);
      if (i !== 5) conves(x-2,y-12,x+10,y-12-round((x-88)/31));
    }
    const perfil = [[15,124],[44,133],[50,140],[90,145],[127,144],[135,155],
      [139,144],[155,141],[188,135],[206,122],[250,112],[273,106],[260,146],
      [241,172],[211,194],[150,204],[76,205],[46,184],[27,152]];
    forma(sombra, perfil);
    forma(casco, [[23,131],[65,148],[113,150],[172,144],[244,120],[264,114],
      [256,145],[234,165],[191,183],[133,193],[86,194],[48,178]]);
    for (let i = 0; i < 8; i++) {
      const y = 135+i*7;
      const x = 24+i*4;
      linha(i%3 ? '#3a2955' : '#463663', 2, [x,y],[60+i*2,y+11],[107,y+14],
        [165,y+9],[217-i*2,y-1],[262-i*4,y-20]);
    }
    linha('#78608d',3,...perfil.slice(0,12));
    linha('#9284a0',1,[22,128],[60,143],[100,146],[126,145]);
    linha('#85719c',2,[150,143],[193,135],[211,125],[265,111]);
    linha('#101532',4,[35,155],[61,174],[116,180],[191,170],[249,152]);
    linha('#4b4672',1,[36,156],[61,176],[116,182],[191,172],[246,155]);
    for (const [x,y] of vigias) {
      for (const [r,cor] of [[8,sombra],[6.5,'#825d74'],[5,'#0a102d']]) {
        c.fillStyle = cor;
        c.beginPath();
        c.arc(x,y,r,0,Math.PI*2);
        c.fill();
      }
      linha('#ba9293',1,[x-6,y-1],[x-4,y-5],[x,y-6]);
      c.fillStyle = '#efb888';
      c.fillRect(x+4,y-4,1,1);
      c.fillRect(x-4,y+4,1,1);
    }
    forma(sombra, [[126,143],[137,152],[153,141],[142,165],[150,168],[139,175],
      [148,188],[120,197],[128,174],[119,169],[133,162]]);
    linha('#685880',1,[126,144],[134,161],[120,169],[130,174],[124,188]);
    for (let i = 0; i < 5; i++) {
      const x = 74+11*i;
      linha('#151735',3,[x,181],[x+4,199]);
    }
    for (const p of [[36,132,11],[76,143,15],[155,141,12],[224,117,16],[62,174,18]]) limo(...p);
    // Âncora presa à corrente, à frente da proa.
    cabo([38,145],[23,177],15);
    linha('#11152d',3,[22,173],[27,195]);
    linha('#131934',3,[16,180],[32,177]);
    linha('#0c1830',4,[13,188],[17,194],[27,196],[36,190],[38,184]);
    linha('#587494',1,[13,188],[18,193],[26,195],[36,188]);
    // A base se prolonga abaixo da linha do casco para cobrir o fundo em retrato.
    forma('#0c1331', [[0,207],[76,199],[239,192],[288,206],[288,380],[0,380]]);
    for (let i = 0; i < 34; i++) {
      const x = i*9-6, y = 197 + sin(i*2.6)*6 - 15*sin(i*.18)**6;
      const a = 10+6*sin(i*1.3);
      forma(i%2 ? '#101731' : '#17193a',[[x-a,y+13],[x-a*.6,y],[x,y-3],[x+a,y+1],[x+a*2,229+i%5*10],[x-18,310+i%5*14]]);
      linha('#285976',1,[x-a*.6,y],[x,y-3],[x+a*.6,y]);
    }
    return { navio, vidros, mastro: criarMastro(tela), bandeira: criarBandeira(tela), camada: tela(largura, navio.height+topo) };
  }

  function suave(x) {
    x = Math.max(0, min(1, x));
    return x*x*(3-2*x);
  }

  // A luz vem da superfície. O mesmo plano inclinado que revela o desenho
  // acende as vigias em sequência, da proa à popa.
  const inclinacao = .36;
  function faixa(c, frente, raio) {
    const dx = 2*raio / (1 + inclinacao**2);
    const x = frente-raio;
    return c.createLinearGradient(x,0,x+dx,dx*inclinacao);
  }

  function revelar(c, camada, frente, progresso) {
    const m = camada.getContext('2d');
    // A máscara só altera os pixels do navio. O piloto e os perigos ficam livres.
    m.save();
    m.globalCompositeOperation = 'source-atop';
    const nevoa = faixa(m,frente+inclinacao*topo,76);
    nevoa.addColorStop(0,'#447e9a00');
    nevoa.addColorStop(.40,'#54b4d74d');
    nevoa.addColorStop(.63,'#17355cd9');
    nevoa.addColorStop(1,'#102244');
    m.fillStyle = nevoa;
    m.fillRect(0,0,largura,camada.height);
    m.restore();
    c.globalAlpha = suave(progresso/.73);
    c.drawImage(camada,0,-topo);

    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = .52*Math.sin(Math.PI*progresso)**2;
    const luz = faixa(c,frente,69);
    luz.addColorStop(0,'#438deb00');
    luz.addColorStop(.38,'#46bad14d');
    luz.addColorStop(.52,'#85ebff94');
    luz.addColorStop(.62,'#57addb54');
    luz.addColorStop(1,'#4397ce00');
    c.fillStyle = luz;
    const limite = Math.max(c.canvas.width,c.canvas.height);
    c.fillRect(-limite,-limite,3*limite,3*limite);
    c.restore();
  }

  function corrente(m,{pano,onda},t) {
    // Pinte as tiras lado a lado antes de inclinar o pano inteiro. Assim
    // a inclinação não abre frestas transparentes no bordado da caveira.
    const tecido = onda.getContext('2d');
    tecido.clearRect(0,0,onda.width,onda.height);
    tecido.imageSmoothingEnabled = false;
    for (let i = 0; i < pano.width; i++) {
      const u = i/pano.width, fase = i*.107-t*3.6;
      const y = round(-16 + u*(5 + 8*sin(fase) + 2*sin(2*fase-.7)));
      const h = round(31 + 3*u*sin(fase+1.4));
      const x = pano.width-1-i;
      tecido.drawImage(pano,x,0,1,pano.height,x,y+topo,1,h);
    }
    tecido.save();
    tecido.globalCompositeOperation = 'source-atop';
    tecido.fillStyle = '#1b103a';
    for (let i = 0; i < pano.width; i++) {
      tecido.globalAlpha = .18+.17*sin(i*.107-t*3.6+1);
      tecido.fillRect(pano.width-1-i,0,1,onda.height);
    }
    tecido.restore();
    m.save();
    m.imageSmoothingEnabled = false;
    m.transform(1,0,.15,1,-1,6);
    m.drawImage(onda,27,-topo);
    m.restore();
    // O reflexo percorre o tecido e a madeira, sem iluminar a água no entorno.
    m.save();
    m.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 4; i++) {
      const x = 34 + 93*i + 32*sin(t*.87+i*1.3);
      const reflexo = faixa(m,x,29+14*sin(t+i));
      reflexo.addColorStop(0,'#48ccff00');
      reflexo.addColorStop(.42,'#78e8ff27');
      reflexo.addColorStop(.55,'#94ffff12');
      reflexo.addColorStop(1,'#48ccff00');
      m.fillStyle = reflexo;
      m.fillRect(0,0,largura,altura);
    }
    m.restore();
  }

  // Afunda a luz por instantes, sem trocar de intensidade a cada quadro.
  function lampiao(t,i) {
    const u = (t+i*3.21) % (7.8 + i*.59);
    const falha = suave(u/.17) * suave((.62-u)/.24);
    return (.74+.1*sin(t*2+i)+.06*sin(t*4.3+i*5)) * (1-.91*falha);
  }

  function vulto(c,idade) {
    const indice = passagens.findIndex(inicio => idade >= inicio && idade < inicio+6.5);
    if (indice < 0) return;
    const s = idade - passagens[indice];
    const lado = indice%2 ? -1 : 1;
    // O vulto passa atrás dos pilares, para na janela e vira o rosto.
    const dx = lado*38*(suave(s/1.9) + suave((s-4.6)/1.9) - 1);
    const olhar = suave((s-1.55)/.5)*suave((4.96-s)/.44);
    c.save();
    c.translate(round(234+dx),round(100-dx*.26+sin(s*5)*.8));
    c.fillStyle = '#080a1b';
    c.beginPath();
    c.moveTo(-13,16);
    c.lineTo(-10,6);
    c.lineTo(-6,3);
    c.lineTo(-7,-3);
    c.quadraticCurveTo(-6,-11,0,-10);
    c.quadraticCurveTo(7,-9,7,-3);
    c.lineTo(6,3);
    c.lineTo(11,6);
    c.lineTo(14,16);
    c.fill();
    c.globalAlpha = olhar;
    c.fillStyle = '#d5f8df';
    c.fillRect(-3,-8,6,10);
    c.fillRect(-5,-6,10,6);
    c.fillRect(-3,3,6,1);
    c.fillStyle = '#e3f4d9';
    c.fillRect(-3,-8,6,2);
    c.fillRect(-5,-6,2,4);
    c.fillStyle = '#0b132c';
    c.fillRect(-4,-4,3,3);
    c.fillRect(1,-4,3,3);
    c.fillRect(-1,0,2,2);
    c.fillStyle = '#93ccc3';
    c.fillRect(-1,5,2,8);
    for (let i = 0; i < 3; i++) {
      c.fillRect(-5,6+i*2,4-i,1);
      c.fillRect(1+i,6+i*2,4-i,1);
    }
    c.restore();
  }

  function cabine(m,vidros,t,idade) {
    const intensidades = janelas.map((_,i) => lampiao(t,i));
    m.save();
    m.globalCompositeOperation = 'lighter';
    for (const [i,[x,y]] of janelas.entries()) {
      m.globalAlpha = intensidades[i]*.6;
      Arte.brilho(m,x,y,25,'#00a6b6');
    }
    m.restore();
    m.save();
    m.clip(vidros);
    for (const [i,[x,y]] of janelas.entries()) {
      m.fillStyle = '#08142e';
      m.fillRect(x-9,y-13,18,26);
      m.globalAlpha = intensidades[i];
      const luz = m.createLinearGradient(0,y-12,0,y+11);
      luz.addColorStop(0,'#117499');
      luz.addColorStop(.36,'#32d9dc');
      luz.addColorStop(.76,'#9fffe4');
      luz.addColorStop(1,'#309db0');
      m.fillStyle = luz;
      m.fillRect(x-9,y-13,18,26);
      m.globalAlpha = 1;
    }
    vulto(m,idade);
    for (const [x,y] of janelas) {
      m.fillStyle = '#101330aa';
      m.fillRect(x-8,y-9,16,1);
      m.fillRect(x-1,y-12,2,3);
      m.fillStyle = '#acfff948';
      m.fillRect(x-7,y-5,1,14);
      m.fillRect(x+6,y-5,1,14);
    }
    m.restore();
  }

  function pintar(c, imagem, progresso, reduzido, t, idade) {
    const { width: w, height: h } = c.canvas;
    const retrato = w < h;
    const escala = min(w*(retrato ? .86 : .53)/largura, h*.99/largura);
    const x = w*(retrato ? .434 : .281) - largura*escala/2;
    const y = h*(retrato ? .865 : .93) - altura*escala;
    const frente = -90 + 600*progresso;
    c.save();
    c.translate(round(x), round(y));
    c.scale(escala, escala);
    const m = imagem.camada.getContext('2d');
    m.clearRect(0,0,largura,imagem.camada.height);
    m.save();
    m.translate(0,topo);
    m.drawImage(imagem.navio,0,0);
    m.drawImage(imagem.mastro,44,-topo);
    corrente(m,imagem.bandeira,t);
    cabine(m,imagem.vidros,t,idade);
    m.restore();
    if (!reduzido && progresso < 1) {
      revelar(c,imagem.camada,frente,progresso);
    } else {
      c.globalAlpha = progresso;
      c.drawImage(imagem.camada,0,-topo);
    }
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < vigias.length; i++) {
      const [px,py] = vigias[i];
      const luz = reduzido ? progresso : suave((frente-px-inclinacao*py-20)/70);
      const intensidade = lampiao(t,i+3);
      c.globalAlpha = luz*((i === 2 || i === 5) ? .32 : 1)*intensidade;
      Arte.brilho(c,px,py,17,'#22afbd');
      c.fillStyle = '#4ac5c0';
      c.fillRect(px-3,py-2,6,4);
      c.fillRect(px-2,py-3,4,6);
      c.fillStyle = '#a7fff9';
      c.fillRect(px-2,py-2,2,2);
    }
    if (!reduzido) {
      // Pequenas bolsas de ar escapam pelas tábuas partidas e pela âncora.
      for (let i = 0; i < 18; i++) {
        const u = (t*.23+i*.371)%1;
        const px = (i%3 ? 134 : 25) + sin(i*13+t*3)*3 - 17*u;
        const py = 169 - u*(90+i*3);
        c.globalAlpha = progresso*.68*sin(Math.PI*u);
        Oceano.bolha(c,px,py,1+u*(i%4));
      }
    }
    c.restore();
  }
  return { criar, pintar };
})();
