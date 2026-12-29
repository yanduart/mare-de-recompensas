// O relevo e os sprites ficam em camadas reutilizáveis, independentes da partida.
const Oceano = (() => {
  'use strict';
  let fundo, recife, bolhas, colinas, plantas, folhas, navio, abismo, feixe, ruinas, viagem, passagem;
  const sen = Math.sin;
  const inteiro = Math.round;

  function tela(w, h) {
    if (typeof OffscreenCanvas !== 'undefined') {
      const imagem = new OffscreenCanvas(w, h);
      if (imagem.getContext('2d')) return imagem;
    }
    const imagem = document.createElement('canvas');
    imagem.width = w;
    imagem.height = h;
    return imagem;
  }

  function montar(w, h) {
    let semente = 732;
    function sorte() {
      semente = semente * 16807 % 2147483647;
      return semente / 2147483647;
    }
    fundo = tela(w,h);
    let c = fundo.getContext('2d');
    function b(x, y, l, a, cor) {
      c.fillStyle = cor;
      c.fillRect(inteiro(x), inteiro(y), inteiro(l), inteiro(a));
    }
    const agua = c.createLinearGradient(0, 0, 0, h);
    agua.addColorStop(0, '#33e5d8');
    agua.addColorStop(0.12, '#14bad3');
    agua.addColorStop(0.38, '#077fb9');
    agua.addColorStop(0.68, '#094999');
    agua.addColorStop(1, '#071f56');
    b(0, 0, w, h, agua);

    // Raios entre as ondulações da superfície.
    const luz = c.createLinearGradient(0, 0, 0, h * 0.72);
    luz.addColorStop(0, '#bcfff82d');
    luz.addColorStop(1, '#8bfdfa00');
    for (let i = 0; i < w / 18; i++) {
      const x = sorte() * (w + 80);
      const largura = 2 + sorte() ** 3 * 40;
      const angulo = (x / w - 0.75) * 0.48 - 0.18;
      for (let y = 0; y < h * 0.72; y += 2) {
        b(x + y * angulo, y, largura * (1 + y / h), 2, luz);
      }
    }
    for (let i = 0; i < w * 1.4; i++) {
      const x = sorte() * w;
      const y = sorte() ** 2 * 28;
      b(x, y, 2 + sorte() * (32 - y), 1 + sorte() * 2,
        sorte() < 0.32 ? '#0a9bbc27' : '#b8fff637');
    }

    function alga(x, y, altura, cor, luz) {
      const curva = 1 + sorte() * 4;
      const d = sorte() < 0.5 ? 1 : -1;
      for (let i = 0; i < altura; i++) {
        const a = x + d * sen(i / 11) * curva;
        const r = Math.max(1, inteiro(altura / 16 * (1 - i / altura)));
        b(a - r, y - i, r * 2, 1, cor);
        b(a - r, y - i, 1, 1, luz);
        if (i % 7 === 1 && i + 7 < altura) {
          const lado = (i % 2 === 0 ? -1 : 1);
          for (let k = 0; k < 8; k++) {
            b(a + lado * (r + k - 1), y - i - k * 1.15, 2, k < 6 ? 4 : 2, cor);
            b(a + lado * (r + k - 1), y - i - k * 1.15, 1, 1, luz);
          }
        }
      }
    }

    function coral(x, y, a, cor, reflexo, n = 3, dir = 0) {
      a = inteiro(a);
      const r = n + 1;
      for (let k = 0; k <= a; k++) {
        const px = x + dir * Math.min(k, inteiro(a * 0.65));
        b(px - r, y - k, r * 2 + 1, 2, cor);
        b(px - r, y - k, 1, 1, reflexo);
        if (k === inteiro(a * 0.6) && n > 0) {
          coral(px, y - k, a * (0.6 + sorte() * 0.38), cor, reflexo, n - 1, dir === 0 ? 1 : -dir);
        }
        if (k === inteiro(a) && n > 0) {
          coral(px, y - k, a * (0.72 + sorte() * 0.24), cor, reflexo, n - 1, dir === 0 ? -1 : dir);
        }
        if (k === inteiro(a)) b(px - r + 1, y - k - 1, r * 2 - 1, 1, reflexo);
      }
    }

    function rocha(x, y, raio) {
      const a = inteiro(raio * 0.76);
      const r = inteiro(raio);
      for (let k = -a; k <= a; k++) {
        const l = inteiro((1 - (k / a) ** 2) ** 0.36 * r);
        const cor = k < -a * 0.74 ? '#1562a1' : (k < -a * 0.38 ? '#143e80' : '#0a2155');
        b(x - l - 2, y + k, 2 * l + 4, 2, '#051a42');
        b(x - l, y + k, 2 * l, 1, cor);
        if (k < -a * 0.2) b(x - l, y + k, 3, 1, '#1a74a5');
      }
      b(x - r * 0.45, y - a * 0.88, r * 0.68, 1, '#45b8c9');
      for (let k = 0; k < r / 3; k++) {
        b(x + (sorte() - 0.5) * r, y + (sorte() - 0.4) * a, 2 + sorte() * 3, 2, '#081f50');
      }
    }
    function esponja(x, y, a, r) {
      b(x - r, y - a, r * 2, a, '#6323a6');
      b(x - r + 1, y - a, r, a, '#9e48df');
      b(x - r + 2, y - a, 1, a, '#de73f8');
      b(x - r - 1, y - a, r * 2 + 2, 4, '#d169fa');
      b(x - r, y - a - 1, r * 2, 1, '#ffa3fa');
      b(x - r + 1, y - a, r * 2 - 2, 2, '#4f238a');
    }

    // A faixa cobre toda a viagem, com margem para o jardim do menu.
    const chefe = Regras.config.inicioChefe;
    const fim = percurso(chefe,chefe);
    viagem = fim.distancia;
    passagem = fim.relogio*.5;
    const faixa = Math.ceil(viagem) + w + 220;
    const base = x => h - 17 + 4*sen(10*Math.PI*x/faixa) + 3*sen(22*Math.PI*x/faixa);
    recife = tela(faixa, h);
    c = recife.getContext('2d');
    for (let x = 0; x < faixa; x++) {
      const y = base(x);
      b(x, y, 1, 28, '#1373a4');
      b(x, y + 3, 1, 28, '#10528b');
      b(x, y + 9, 1, 28, '#0e3b77');
      if (sorte() < 0.46) b(x, y + sorte() * 20, 1 + sorte() * 4, 1, '#2b89ac');
    }
    plantas = [];
    function jardim(x, raio, alto, tipo) {
      // As bordas opostas compartilham a mesma formação de rocha.
      const s = semente;
      for (const origem of [x, x+faixa, x-faixa]) {
        if (origem + raio+70 < 0 || origem - raio-70 > faixa) continue;
        semente = s;
        const nivel = p => base(origem+p) + 7 - alto*Math.max(0,1-Math.abs(p/raio))**2;
        const cores = [['#d53877','#ff9182'],['#ff764a','#ffcf68'],['#7e42bc','#f78ced']];
        for (let i = -raio; i < raio; i += 13 + sorte()*13) {
          const a = 32 + (1-Math.abs(i/raio))*(40 + 56*sorte());
          if (origem === x) plantas.push({
            x: (inteiro(x+i) + faixa) % faixa, y: inteiro(nivel(i)), altura: inteiro(a),
            fase: i*2 + x, tipo: (inteiro(i)+1000) % 3
          });
        }
        coral(origem+raio*.27, nivel(raio*.27)+5, 20+tipo*3, ...cores[tipo]);
        coral(origem-raio*.52, nivel(-raio*.52)+4, 16, ...cores[(tipo+1)%3]);
        for (let i = -raio; i <= raio; i += 13 + sorte()*11) {
          rocha(origem+i, nivel(i)+7, 11 + 11*sorte() + alto*.24*(1-Math.abs(i/raio)));
        }
        for (let k = 0; k < 5; k++) {
          const i = -raio*.23 + k*6;
          esponja(origem+i, nivel(i)+9, 23 + sorte()*27, inteiro(3 + sorte()*2));
        }
        for (let i = -raio; i <= raio; i += 14) rocha(origem+i, nivel(i)+16, 10 + sorte()*13);
        coral(origem-12,h+1,17+tipo*2,'#eb4866','#ffb96d');
      }
    }
    const margem = Math.min(175, w*.33);
    jardim(0, margem, 42, 0);
    jardim(w, margem, 44, 1);
    for (const [p,raio,alto,tipo] of [[.16,74,17,2],[.28,94,32,0],[.46,64,15,1],
      [.59,123,29,2],[.79,80,22,2],[.985,115,36,0]]) {
      jardim(w+viagem*p,raio,alto,tipo);
    }
    for (let x = 55; x < faixa-35; x += 75+sorte()*82) {
      rocha(x,base(x)+10,8+12*sorte());
      plantas.push({x:inteiro(x),y:inteiro(base(x)+2),altura:inteiro(31+sorte()*38),fase:x,tipo:2});
    }
    Paisagens.objetos(c,w,viagem,base);

    // Rochas distantes com um relevo periódico, em duas profundidades.
    colinas = [0,1].map(indice => {
      const pedra = tela(faixa,h);
      c = pedra.getContext('2d');
      const cor = indice ? '#072e68' : '#075292';
      for (let x = 0; x < faixa; x+=3) {
        const a = 2*Math.PI*x/faixa;
        const y = h*(.78 + indice*.1 + .066*sen(a*5+indice*3) + .048*sen(a*8+indice))
          + 7*sen(34*a) + 3*sen(83*a) + sorte()*3;
        b(x,y,3,h-y+2,cor);
        if (sorte() < .13) alga(x,y+4,11+sorte()*24,cor,cor);
        if (sorte() < .036) coral(x,y+5,7+sorte()*9,cor,cor,2);
      }
      return pedra;
    });

    abismo = tela(w,h);
    c = abismo.getContext('2d');
    const noite = c.createLinearGradient(0,0,0,h);
    noite.addColorStop(0,'#0d1c44');
    noite.addColorStop(.34,'#144777');
    noite.addColorStop(.69,'#30225a');
    noite.addColorStop(1,'#0b0b27');
    b(0,0,w,h,noite);
    c.globalCompositeOperation = 'lighter';
    Arte.brilho(c,w*.36,h*.23,Math.min(w*.77,h*.78),'#117f9bd4');
    Arte.brilho(c,w*.8,h*.52,h*.65,'#83136b94');
    Arte.brilho(c,w*.68,h*.73,h*.36,'#95287369');
    c.globalCompositeOperation = 'source-over';
    // As cristas distantes ficam na névoa. As paredes mais próximas
    // enquadram a luz e deixam o centro livre para o casco e a baleia.
    for (let k = 0; k < 3; k++) {
      const pedra = ['#1e215956','#151844b5','#0d1131'][k];
      const face = ['#34537b4a','#29446f79','#192655'][k];
      const borda = ['#50769448','#425e9075','#275073'][k];
      for (let x = -16; x < w+24; x += 12 + sorte()*22) {
        const lado = x < w*.5 ? 1 : -1;
        const margem = Math.abs(2*x/w-1)**5;
        const a = h*(.39-k*.115+sorte()**2*.22+margem*.31);
        const r = 7+sorte()*18, corte = (.24-sorte()*.35)*lado;
        const topo = h-a;
        for (let j = 0; j < a; j+=2) {
          const u = j/a;
          const dx = r*(.55 + 1.55*u*u + .12*sen(j*.17+x)) + sorte()*2;
          const px = x+j*corte+sen(j*.051)*3;
          b(px-dx,topo+j,dx*2+1,2,pedra);
          const l = dx*(.34 + .16*sen(u*9+x));
          b(lado > 0 ? px+dx-l : px-dx,topo+j,l,2,j < 4 ? borda : face);
        }
        if (k && sorte() < .55) {
          coral(x,topo+4,5+sorte()*9,pedra,borda,2);
          alga(x+lado*5,topo+6,10+sorte()*22,pedra,face);
        }
      }
    }
    feixe ??= criarFeixe();
    ruinas ??= Paisagens.ruinas(tela);
    navio ??= Naufragio.criar(tela);
    folhas ??= criarFolhas();

    bolhas = Array.from({length: inteiro(w / 5)}, () => ({
      x: sorte() * w, y: sorte() * h, r: sorte() ** 4 * 3.5, v: 4 + sorte() * 14
    }));
  }

  // Faixas de luz de larguras diferentes com bordas suaves, feitas uma vez.
  function criarFeixe() {
    const imagem = tela(96,180);
    const c = imagem.getContext('2d');
    const luz = c.createLinearGradient(0,0,96,0);
    for (const [p,a] of [[0,0],[.16,.22],[.24,.16],[.28,.7],[.31,.38],
      [.38,.49],[.45,.08],[.58,.23],[.61,.69],[.8,.17],[1,0]]) {
      luz.addColorStop(p, 'rgba(91,218,255,'+a+')');
    }
    c.fillStyle = luz;
    c.fillRect(0,0,96,180);
    c.globalCompositeOperation = 'destination-in';
    const queda = c.createLinearGradient(0,0,0,180);
    queda.addColorStop(0,'#fff');
    queda.addColorStop(.45,'#ffffff84');
    queda.addColorStop(1,'#ffffff00');
    c.fillStyle = queda;
    c.fillRect(0,0,96,180);
    return imagem;
  }

  // Um atlas pequeno guarda o ciclo completo de três tipos de alga. A base
  // de cada haste fica fixa e a amplitude aumenta até a ponta das folhas.
  const quadros = 32, larguraAlga = 56, alturaAlga = 84;
  function criarFolhas() {
    const atlas = tela(larguraAlga * quadros, alturaAlga * 3);
    const c = atlas.getContext('2d');
    const paleta = [['#044e63','#039281','#44e4ae'],['#073e67','#0e818e','#38bac2'],
      ['#09546c','#10a688','#81e093']];
    for (let tipo = 0; tipo < 3; tipo++) {
      const [sombra,cor,brilho] = paleta[tipo];
      for (let k = 0; k < quadros; k++) {
        const fase = 2*Math.PI*k/quadros;
        const x = k*larguraAlga+28, y = (tipo+1)*alturaAlga-1;
        // Fitinhas laterais curvam em fases diferentes, mesmo dentro de uma touceira.
        if (tipo !== 1) {
          for (const lado of [-1,1]) {
            const alta = lado < 0 ? 53 : 65;
            for (let i = 0; i < alta; i++) {
              const u = i/alta;
              const dx = lado*(3+9*u) + u*(8*sen(fase-i*.083+lado)-3);
              const px = x + inteiro(dx), r = inteiro(3*sen(Math.PI*u)**.6);
              c.fillStyle = sombra;
              c.fillRect(px-r-1,y-i,2*r+2,1);
              c.fillStyle = cor;
              c.fillRect(px-r,y-i,1+r,1);
              if (i%12 < 9) {
                c.fillStyle = brilho;
                c.fillRect(px-r,y-i,1,1);
              }
            }
          }
        }
        const caule = i => inteiro(x + (i/80)*(12*sen(fase-i*.052)-4) + 3*sen(i*.13));
        for (let i = 0; i < 80; i++) {
          const px = caule(i), r = inteiro(4 - i*.042);
          c.fillStyle = sombra;
          c.fillRect(px-r,y-i,2*r+1,1);
          c.fillStyle = cor;
          c.fillRect(px-r,y-i,r+1,1);
          if (i%9 !== 4 || i > 72) continue;
          const lado = i%2 ? 1 : -1;
          const tamanho = 18-i*.12;
          for (let j = 0; j < tamanho; j++) {
            const u = j/tamanho;
            const l = inteiro((tipo===1 ? 3 : 4)*sen(u*Math.PI));
            const a = inteiro(px+lado*j*.72+u*u*3*sen(fase-i*.052));
            const h = y-i-inteiro(j*(.5+u*.51+.17*sen(fase+i*.05)));
            c.fillStyle = cor;
            c.fillRect(a-l,h,1+2*l,2);
            c.fillStyle = brilho;
            c.fillRect(a-l,h,1,1);
          }
        }
      }
    }
    return atlas;
  }

  function ondular(c, t, desvio, noite) {
    const { width: w } = c.canvas;
    const periodo = recife.width;
    for (const p of plantas) {
      const x = (p.x - desvio + periodo) % periodo;
      const fase = p.fase + t*(1.48+p.tipo*.27);
      const indice = Math.floor(fase * quadros / (2*Math.PI)) & (quadros-1);
      const altura = inteiro(p.altura*(1-.36*noite));
      const raio = inteiro(altura/3);
      for (let pos = x-periodo; pos < w+raio; pos += periodo) {
        if (pos<-raio) continue;
        c.drawImage(folhas, indice*larguraAlga, p.tipo*alturaAlga, larguraAlga, alturaAlga,
          pos-raio, p.y-altura, raio*2, altura);
      }
    }
  }

  function bolha(c, x, y, r) {
    x = inteiro(x);
    y = inteiro(y);
    r = inteiro(r);
    c.fillStyle = '#c1fffe88';
    if (r < 2) {
      c.fillRect(x, y, r + 1, 1);
      return;
    }
    c.fillStyle = '#77ebff22';
    c.strokeStyle = '#8efafa75';
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = '#f4fffccb';
    c.fillRect(x - r + 1, y - r + 1, 2, 1);
  }

  // Arraia distante. A ondulação percorre as nadadeiras da frente até a ponta.
  function arraia(c, x, y, t, escala) {
    c.save();
    c.translate(inteiro(x),inteiro(y));
    c.scale(escala,escala);
    c.fillStyle = '#073c7285';
    c.beginPath();
    c.moveTo(23,-1);
    c.quadraticCurveTo(20,-3,19,-5);
    c.lineTo(21,-9);
    c.lineTo(16,-7);
    const esquerda = -19 - 12*sen(t*2.45-.46);
    const direita = 19 + 12*sen(t*2.45+.46);
    c.bezierCurveTo(6,-13,-5,esquerda-6,-26,esquerda);
    c.quadraticCurveTo(-12,esquerda*.28,-17,-1);
    c.quadraticCurveTo(-40,3+sen(t)*7,-64,4+sen(t+2)*5);
    c.quadraticCurveTo(-39,5+sen(t)*7,-17,2);
    c.quadraticCurveTo(-14,direita*.32,-27,direita);
    c.bezierCurveTo(-5,direita+6,5,10,16,7);
    c.lineTo(22,9);
    c.lineTo(19,5);
    c.lineTo(23,2);
    c.closePath();
    c.fill();
    c.restore();
  }

  function cardumes(c, t, camera, fuga, passagem, alturaArco) {
    const { width: w, height: h } = c.canvas;
    // Uma volta leva a arraia ao vão quando a construção passa pelo centro.
    const faixa = w+180;
    const curso = passagem ? t*faixa/passagem+w*.5+70 : t*18+w*.51;
    const travessia = curso%faixa - 70 + fuga*fuga*w*3;
    const u = passagem ? Math.max(0,1-Math.abs(t-passagem)/9) : 0;
    const nivel = h*(.297+.045*sen(.39*t));
    const altura = nivel + (alturaArco-nivel)*u*u*(3-2*u) - h*fuga*.27;
    arraia(c,travessia,altura,t,.85);
    arraia(c,travessia-57,altura+21+sen(t)*4,t+1,.46);
    c.fillStyle = '#00407a78';
    for (let cardume = 0; cardume < 4; cardume++) {
      const lado = cardume % 2 === 0 ? 1 : -1;
      const x = (w * (0.19 + cardume * 0.26) + t*(8+cardume) + (w+110) - (lado*camera*.32)%(w+110)) % (w+110)
        - 50 + fuga*fuga*(w+180)*2.2;
      const y = h * [0.24, 0.67, 0.58, 0.25][cardume] - h*fuga*.28;
      for (let i = 0; i < 7; i++) {
        const px = inteiro(x - i * 10);
        const py = inteiro(y + sen(i * 12.9 + cardume) * 13 + 2 * sen(t * 2 + i));
        c.save();
        c.translate(lado > 0 ? px : w - px, py);
        c.scale(lado, 1);
        c.fillRect(-3, -1, 7, 3);
        c.fillRect(-2, -2, 4, 1);
        c.fillRect(-2, 2, 4, 1);
        c.fillRect(-4, 0, 1, 1);
        c.fillRect(-6, -1, 1 + inteiro(.5+.5*sen(t*11+i)), 3);
        c.restore();
      }
    }
  }

  function repetir(c, imagem, camera) {
    const dx = (inteiro(camera) % imagem.width + imagem.width) % imagem.width;
    c.drawImage(imagem, -dx, 0);
    if (dx) c.drawImage(imagem, imagem.width-dx, 0);
  }

  // O cenário usa apenas o tempo de jogo. A velocidade cai de 44 a zero
  // seguindo uma curva suave nos últimos 12 segundos antes da luta.
  function percurso(tempo, chefe) {
    const duracao = Math.min(12,chefe);
    const agora = Math.min(tempo, chefe);
    const u = duracao ? Math.max(0, 1 - (chefe-agora)/duracao) : 1;
    const v = Math.max(0, Math.min(1, (u-.12)/.84));
    // Integral de 1 - smoothstep(u). Só a câmera desacelera.
    const relogio = agora - duracao*u*u*u*(1-u/2);
    return {
      relogio,
      distancia: 44*relogio,
      abismo: u*u*(3-2*u),
      navio: v*v*(3-2*v)
    };
  }

  function iluminar(c, t, profundidade, distancia) {
    const { width: w, height: h } = c.canvas;
    c.save();
    c.globalCompositeOperation = 'lighter';
    const gradiente = c.createLinearGradient(0,0,0,h*.83);
    const tom = [183-70*profundidade, 248-60*profundidade, 255-20*profundidade];
    gradiente.addColorStop(0, 'rgba(' + tom.map(inteiro).join(',') + ',.2)');
    gradiente.addColorStop(1,'#3881af00');
    c.fillStyle = gradiente;
    for (let i = 0; profundidade < 1 && i < w/39+5; i++) {
      const alcance = w+196;
      const x = (i*47+24+alcance - distancia*.06%alcance) % alcance - 12;
      const rumo = h*(.16 + .07*sen(t*.57 + i*1.3));
      const largura = 4 + 18*(.5+.5*sen(i*21.38));
      c.globalAlpha = (.32+.24*sen(t*.93+i*7.6)) * (1-profundidade);
      c.beginPath();
      c.moveTo(x,0);
      c.lineTo(x+largura,0);
      c.lineTo(x-rumo+largura*1.8,h*.85);
      c.lineTo(x-rumo,h*.85);
      c.fill();
    }
    if (profundidade > 0) {
      for (let i = 0; i < w/64+3; i++) {
        const x = i*64-40 + 13*sen(t*.46+i*2.5);
        const inclinacao = (x/w-.55)*.37 - .17 + .055*sen(t*.69+i);
        c.save();
        c.transform(1,0,inclinacao,1,x,0);
        c.globalAlpha = profundidade*(.34+.17*sen(t*.93+i*4.1));
        const raio = 58+34*sen(i*7.4+t*.34);
        c.drawImage(feixe,-raio,0,raio*2,h*(.69+.17*sen(i*7.3)));
        c.restore();
      }
    }
    c.restore();
  }

  function corrente(c, t, noite, idade) {
    const {width:w, height:h} = c.canvas;
    // O primeiro cardume foge da direita. Os demais nadam ao longe.
    c.fillStyle = '#071636';
    for (let k = 0; k < 3; k++) {
      const fuga = k === 0;
      const origem = fuga ? w+30 - (idade+4.4)*(w+210)/4.1
        : w+22 - (t*(12+6*k)+w*k*.61)%(w+178);
      if (origem < -145 || origem > w+18) continue;
      c.globalAlpha = noite*(fuga ? .64 : .37);
      for (let i = 0; i < 14; i++) {
        const x = inteiro(origem + i*9 + 6*sen(i*32.5+t));
        const y = inteiro(h*(.19+.063*k) + (7+i)*sen(i*2.4+k) + 5*sen(t*1.7-i*.3)
          + (fuga ? (x/w-.5)*h*.27 : 0));
        const r = (i%3 === 0 || fuga) ? 4 : 2;
        c.fillRect(x-r,y,2*r,2);
        c.fillRect(x-1,y-1,r,1);
        c.fillRect(x+r,y-1,1+inteiro(1+sen(t*9+i)),4);
      }
    }
    c.globalAlpha = 1;
  }

  function pintar(c, t, jogo, reduzido = false) {
    const { segundos, inicioChefe } = Regras.config;
    const tempo = jogo ? segundos-jogo.tempo : 0;
    const caminho = percurso(jogo?.baleia ? inicioChefe : tempo, inicioChefe);
    const camera = reduzido ? 0 : caminho.distancia;
    // A corrente segue o tempo da partida, inclusive com a câmera parada.
    // Pausar congela a água e as aparições no mesmo quadro.
    if (jogo) t = tempo;
    if (reduzido) t = 0;
    const idade = reduzido ? 0 : tempo - inicioChefe;
    const { width: w, height: h } = c.canvas;
    const noite = caminho.abismo;
    c.save();
    if (noite < 1) c.drawImage(fundo, 0, 0);
    if (noite > 0) {
      c.globalAlpha = noite;
      c.drawImage(abismo,0,0);
    }
    if (noite < 1) {
      c.globalAlpha = 1-noite;
      c.fillStyle = '#bcfff87a';
      for (let i = 0; i < w / 3; i++) {
        const x = (27*i+9*sen(i+t*1.8)+w-(camera*.15)%w)%w;
        const y = 10 + 6*sen(t*1.4+i) + 3*sen(x*.08-t*2.7);
        c.fillRect(inteiro(x), inteiro(y), 4 + i%17, 1+i%2);
      }
    }
    const escala = Math.min(h/360,1.32);
    const falta = viagem*.5 - caminho.distancia;
    // Os animais distantes ficam atrás das pedras, dos pilares e do navio.
    c.globalAlpha = Math.max(0,1-noite*1.55);
    if (c.globalAlpha) {
      cardumes(c,t,camera,reduzido ? 0 : noite,jogo && !reduzido ? passagem : 0,h-177*escala);
    }
    c.globalAlpha = .84 - .72*noite;
    repetir(c,colinas[0],camera*.18);
    c.globalAlpha = .86 - .67*noite;
    repetir(c,colinas[1],camera*.44);
    // Um único arco cruza a cena pela metade da viagem, atrás dos corais.
    const xArco = w/2 - 320*escala + (reduzido ? 0 : falta*.74);
    if (jogo && noite < 1 && xArco < w && xArco+640*escala > 0) {
      c.globalAlpha = (1-noite)*(reduzido ? Math.max(0,1-Math.abs(falta)/425) : 1);
      c.drawImage(ruinas,inteiro(xArco),inteiro(h-360*escala),640*escala,360*escala);
    }
    c.globalAlpha = 1;
    iluminar(c,t,noite,camera);
    if (noite > 0) corrente(c,t,noite,idade);
    if (caminho.navio > 0) Naufragio.pintar(c,navio,caminho.navio,reduzido,t,idade);
    const desvio = (inteiro(camera)%recife.width + recife.width) % recife.width;
    c.globalAlpha = jogo ? .86 - .50*noite : 1;
    ondular(c,t,desvio,noite);
    c.globalAlpha = jogo ? .74 - .50*noite : 1;
    repetir(c,recife,desvio);
    for (const q of bolhas) {
      const dx = camera*(.33+q.r*.14);
      const x = (q.x + (5+noite*6)*sen(t+q.y)+2*w-dx%w) % w;
      const y = h - (q.y + t*q.v) % h;
      c.globalAlpha = 1 - noite*(.43+.27*sen(q.x+t*1.6));
      if (noite && q.r > 2.7) {
        c.globalAlpha *= noite;
        Arte.brilho(c,x,y,6,'#48d8e482');
        c.globalAlpha = 1 - noite*.42;
      }
      bolha(c,x,y,q.r*(1-.42*noite));
    }
    c.restore();
  }
  return { montar, pintar, bolha, percurso };
})();

if (typeof module !== 'undefined') module.exports = Oceano;
