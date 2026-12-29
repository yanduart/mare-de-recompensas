// O relógio da abertura é independente do cronômetro da partida.
const Abertura = (() => {
  'use strict';
  const { sin, cos, round, min, max, PI } = Math;
  const $ = id => document.getElementById(id);
  const misturar = (a, b, u) => a + (b-a)*u;
  function suave(inicio, fim, t) {
    const u = min(1, max(0, (t-inicio)/(fim-inicio)));
    return u*u*(3-2*u);
  }

  const duracaoSol = 3.8, duracaoDescida = 1.9;
  const inicioSonar = duracaoDescida - .42;
  const velocidadeSonar = .49, aneis = 3;

  // O casco afunda primeiro. Depois a câmera acompanha o mergulho e alcança
  // o submarino quando ele nivela a proa, logo acima da barra.
  function posicao(w, h, t, fase, s, topo) {
    const inicial = min(2.15, w/206, h/185);
    const final = min(2, w/225, h/181);
    const chega = suave(.52, duracaoDescida, s);
    const inclina = suave(0, .72, s)*(1-suave(.72, 1.84, s));
    const balanco = 2*sin(t*3.8);
    // Preserve a velocidade horizontal da travessia no instante do mergulho.
    // A curva termina com velocidade zero no centro da barra.
    const impulso = (.16/duracaoSol)*s*(1-min(1,s/duracaoDescida))**2;
    const x = misturar(.26 + .16*fase, .5, suave(0, duracaoDescida, s));
    const y = misturar(h*(.665 + .161*suave(0, .84, s)), topo-16*final-5, chega);
    return {
      x: w*(x+impulso),
      y: y + balanco,
      zoom: misturar(inicial, final, chega)*(1-.13*inclina),
      angulo: .78*inclina + .045*sin(t*3) - .055*sin(PI*suave(1.26,duracaoDescida,s)),
      linha: round(h*.665 + 9*inicial + balanco*(1-suave(0,.45,s)))
    };
  }

  function viagemDaCamera(s) {
    return suave(.29, duracaoDescida, s);
  }

  // A luz da baía atravessa a superfície. Nas laterais a sombra das
  // ilhas continua sob a água e no centro o reflexo dourado se espalha.
  function luzDaBaia(c,t,viagem,crista,onda) {
    const { width:w, height:h } = c.canvas;
    const forca = 1-suave(.19,1,viagem);
    const cor = c.createLinearGradient(0,0,0,h*.79);
    cor.addColorStop(0,'#392455fc');
    cor.addColorStop(.08,'#463067f9');
    cor.addColorStop(.26,'#282564e9');
    cor.addColorStop(.55,'#082760b0');
    cor.addColorStop(1,'#07317200');
    c.globalAlpha = forca;
    c.fillStyle = cor;
    c.fillRect(0,0,w,h);
    c.globalCompositeOperation = 'lighter';
    const raio = min(w*.222, h*.174);
    Arte.brilho(c,w/2,0,raio*2.8,'#f34426d6');
    Arte.brilho(c,w/2,0,raio*1.13,'#ffb326f5');
    const luz = c.createLinearGradient(0,0,0,h*.55);
    luz.addColorStop(0,'#ff914751');
    luz.addColorStop(1,'#ffa84800');
    c.fillStyle = luz;
    for (let i=-7; i<=7; i++) {
      const x = w*.5+raio*(i*.14+.09*sin(i+t*2));
      const dx = h*(i*.053+.03*sin(i*9-t*1.7));
      c.beginPath();
      c.moveTo(x,0);
      c.lineTo(x+raio*.08,0);
      c.lineTo(x+dx+raio*.42,h*.55);
      c.lineTo(x+dx,h*.55);
      c.fill();
    }
    // A mesma curva recorta a água e guia a espuma e os brilhos.
    for (let x=0; x<w; x+=4) {
      const a = Math.exp(-Math.abs(x-w/2)/raio);
      const y = onda(x)+round(4*crista);
      c.globalAlpha = crista*(.22+.68*a);
      c.fillStyle = a > .35 ? '#ffdc88' : '#e286ac';
      c.fillRect(x,y,4,1+round(1+sin(x*.16+t*4)));
      const reflexo = sin(x*.21-t*4)+sin(x*.06+t*3);
      if (reflexo > .2) c.fillRect(x,y+round(5+3*reflexo),6,1);
    }
  }

  function paisagem(c, ceu, t, s, sub, viagem, nivel) {
    const { width: w, height: h } = c.canvas;
    const deslocamento = sub.linha - nivel;
    if (viagem === 1) {
      Oceano.pintar(c, t, false);
      return;
    }

    // De perto a superfície passa a ser vista de perfil. Encurte só o
    // reflexo entre a costa e o casco, sem achatar as ilhas ou o farol.
    const horizonte = round(h*.53);
    const larguraMar = sub.linha-horizonte;
    const visivel = round(larguraMar*(1-.78*suave(.29,1.28,s)));
    const costa = nivel-visivel;
    c.drawImage(ceu,0,0,w,horizonte,0,costa-horizonte,w,horizonte);
    c.drawImage(ceu,0,horizonte,w,larguraMar+5,0,costa,w,visivel+5);
    const crista = suave(0, .32, s)*(1-suave(.61, 1, viagem));
    const onda = x => round(crista*(2*sin(x*.061+t*4)+sin(x*.17-t*5)));
    c.save();
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x <= w; x += 4) {
      const y = nivel + onda(x);
      c.lineTo(x, y);
      c.lineTo(x+4, y);
    }
    c.lineTo(w, h);
    c.closePath();
    c.clip();
    c.translate(0, max(0, nivel-round(4*crista)));
    Oceano.pintar(c, t, false);
    luzDaBaia(c,t,viagem,crista,onda);
    c.globalAlpha = .64*crista;
    for (let i = 0; i < 55; i++) {
      const x = (i*79.7 + 8*sin(2*t+i)) % w;
      const y = (i*43.3 - deslocamento*.76 - (t*27)%h + 2*h) % h;
      Oceano.bolha(c, x, y, i%8 === 0 ? 5 : 1+i%3);
    }
    c.restore();
  }

  function sonar(c, tempo, sub, intensidade) {
    const { x, y, zoom } = sub;
    const r = zoom*31;
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = intensidade;
    Arte.brilho(c, x, y, r*1.6, '#29e4ff9e');
    for (let i = 0; i < aneis; i++) {
      const u = (i/aneis + tempo*velocidadeSonar) % 1;
      c.globalAlpha = intensidade*.68*(1-u);
      c.strokeStyle = '#93faff';
      c.beginPath();
      c.arc(x, y, r*(.53 + .85*u), 0, 2*PI);
      c.stroke();
    }
    c.restore();
  }

  function farol(c, sub, t, forca) {
    if (!forca) return;
    // A lanterna fica no bico do sprite, 24 pixels à direita do centro.
    c.save();
    c.translate(round(sub.x),round(sub.y));
    c.rotate(sub.angulo);
    c.scale(sub.zoom,sub.zoom);
    c.translate(24,3.5);
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = forca;
    const feixe = c.createLinearGradient(0,0,58,0);
    feixe.addColorStop(0,'#ffe89892');
    feixe.addColorStop(.32,'#76efff37');
    feixe.addColorStop(1,'#56dcff00');
    c.fillStyle = feixe;
    c.beginPath();
    c.moveTo(0,-2);
    c.lineTo(58,-15);
    c.lineTo(58,15);
    c.lineTo(0,2);
    c.fill();
    Arte.brilho(c,0,0,9,'#ffe985c9');
    // Plâncton iluminado pela lanterna enquanto o casco flutua.
    c.fillStyle = '#f5ffdf';
    for (let i=0; i<12; i++) {
      const u = (i*.618+t*.24)%1;
      c.globalAlpha = forca*.68*sin(PI*u);
      c.fillRect(round(54*(1-u)),round((1-u)*(9*sin(7*i+t)-3*u)),1,1);
    }
    c.restore();
  }

  // O impacto permanece no ponto de entrada, mesmo depois que o casco avança.
  function respingos(c,x,y,zoom,tempo) {
    if (tempo < 0 || tempo >= .64) return;
    const u = tempo/.64;
    c.save();
    c.translate(round(x),round(y));
    c.globalAlpha = 1-suave(.05,1,u);
    c.lineWidth = max(1,zoom*.8);
    for (let i=0; i<2; i++) {
      const r = zoom*(7+u*(39-i*16));
      c.strokeStyle = i ? '#ffd07c' : '#fff6c1';
      c.beginPath();
      c.ellipse(0,0,r,r*.095,0,0,2*PI);
      c.stroke();
    }
    for (let i=0; i<32; i++) {
      const v = tempo/(.29+(i*11%17)*.019);
      if (v>1) continue;
      const dx = (i%2 ? -1 : 1)*(2+v*(9+i*17%28));
      const dy = -4*v*(1-v)*(4+i*7%16);
      c.fillStyle = i%3 ? '#fff8d5' : '#ffbe70';
      c.fillRect(round(dx*zoom),round(dy*zoom),round(zoom*(2.2-v)),round(zoom));
    }
    c.restore();
  }

  function submarino(c, ceu, t, s, sub, nivel = sub.linha, fase, topo, impacto) {
    const { width: w, height: h } = c.canvas;
    const { x, y, zoom, angulo, linha } = sub;
    const desdeImpacto = impacto ? s-impacto.tempo : 0;
    const espuma = s >= duracaoDescida ? 0 : 1-suave(0, .19, desdeImpacto);
    c.save();
    // Nascer na posição anterior da hélice faz a esteira acompanhar a curva
    // do casco sem encolher de repente quando a câmera para sobre a barra.
    const fundo = suave(.02, .38, s);
    const rastro = suave(.04,.48,s)*(1-suave(1.5,2.62,s));
    for (let i = 0; i < 24; i++) {
      if (!espuma && !rastro && i%3) continue;
      const u = (i/24 + t*.73) % 1;
      const atraso = min(s,u*.85*rastro);
      const origem = atraso ? posicao(w,h,t-atraso,fase,s-atraso,topo) : sub;
      const anterior = atraso ? origem.linha*(1-viagemDaCamera(s-atraso)) : nivel;
      const giro = origem.angulo*rastro;
      const distancia = (23+(45-25*rastro)*u)*origem.zoom;
      const px = origem.x - distancia*cos(giro) + rastro*u*14*sin(i*39 + t*3);
      const py = origem.y + nivel-anterior - distancia*sin(giro)
        + origem.zoom*(3 + 3*sin(i/3+t*3) - fundo*11*u*u);
      if (py > nivel+4 && (i%3 === 0 || rastro > 0)) {
        c.globalAlpha = fundo*suave(4, 16, py-nivel)*(i%3 === 0 ? 1 : rastro)*(1-rastro*suave(.72,1,u));
        Oceano.bolha(c, px, py, (2.7 - u*1.5)*zoom);
      }
      if (espuma) {
        c.globalAlpha = espuma;
        c.fillStyle = i%2 ? '#ffd798' : '#ff9581';
        c.fillRect(round(px), round(py), round(12*(1-u)), 1);
      }
    }
    c.globalAlpha = 1;
    Arte.exibir(c, Arte.subs[Math.floor(t*14)%4], x, y, zoom, 1, angulo);
    if (espuma) {
      // A reflexão esconde o fundo do casco até ele cruzar a superfície.
      c.globalAlpha = espuma;
      c.beginPath();
      c.rect(0, linha, w, h-linha);
      c.clip();
      c.drawImage(ceu, 0, 0, w, h);
    }
    c.restore();
    if (espuma) {
      c.save();
      c.globalAlpha = espuma;
      for (let i = 0; i < 24; i++) {
        const px = x + (i*2 - 25)*zoom;
        const py = nivel + sin(t*4 + i*.7);
        c.fillStyle = i%4 ? '#fff4bc' : '#ffb565';
        c.fillRect(round(px), round(py), round(zoom*2.7), 2);
      }
      c.restore();
    }
    if (impacto) respingos(c,impacto.x*w,nivel,zoom,desdeImpacto);
  }

  function iniciar(ctx, opcoes) {
    const agendar = opcoes.agendar ?? requestAnimationFrame;
    const proximoQuadro = () => new Promise(agendar);
    const raiz = $('abertura'), botao = $('mergulhar'), pular = $('pular');
    const carregando = $('carregando'), barra = $('progresso');
    const reduzido = opcoes.reduzido;
    const duracao = reduzido ? .65 : duracaoSol;
    let gl, ultimo, idade = 0, fase = 0, descida;
    let rapido = false, carregandoAudio = false, pronto = false;
    let impacto, submerso = false, ultimoPulso = -1;
    let alvo = .1, exibido = 0, valorAnterior = -1, completo = 0;
    let topo, larguraBarra;
    // Monte o recife antes de começar a contar o tempo do sol.
    opcoes.montar();
    const ceu = document.createElement('canvas');
    ceu.width = 0;
    const fundo = ceu.getContext('2d', {alpha:false});
    try { gl = SolGLSL.criar(); }
    catch (erro) { console.warn('O céu usará Canvas 2D.', erro); }
    raiz.dataset.motor = gl ? 'WebGL2' : 'Canvas 2D';

    function medirBarra() {
      const tela = ctx.canvas.getBoundingClientRect();
      const area = barra.getBoundingClientRect();
      const escala = ctx.canvas.height/tela.height;
      topo = (area.top-tela.top)*escala;
      larguraBarra = area.width*escala;
    }

    function progresso(n) {
      // A faixa acompanha a fração real entre duas trocas do texto.
      barra.firstElementChild.style.transform = 'scaleX(' + n + ')';
      const valor = Math.floor(n*100);
      if (valor === valorAnterior) return;
      valorAnterior = valor;
      barra.setAttribute('aria-valuenow', valor);
      $('porcentagem').textContent = valor + '%';
    }

    function brilhoDaBarra(t, visivel) {
      if (!larguraBarra || !visivel || !exibido) return;
      const x = round(ctx.canvas.width/2 + (exibido-.5)*larguraBarra);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = visivel;
      Arte.brilho(ctx,x,topo,14,'#ffc036c0');
      ctx.fillStyle = '#fff8ad';
      for (let i=0; i<7; i++) {
        const u = (i/7+t*1.7)%1;
        ctx.globalAlpha = visivel*(1-u);
        ctx.fillRect(x-round((6+i*2)*u),round(topo-2-u*(5+i%3*4)),2,2);
      }
      ctx.restore();
    }

    async function carregar() {
      carregandoAudio = true;
      const limite = setTimeout(finalizarCarga, 8000);
      function finalizarCarga() {
        clearTimeout(limite);
        pronto = true;
        alvo = 1;
      }
      try {
        await proximoQuadro();
        let lote = 0;
        await opcoes.musica(parte => {
          if (pronto) return;
          alvo = .1 + parte*.85;
          if (!(rapido || reduzido) || ++lote % 6 === 0) return proximoQuadro();
        });
      } catch (erro) {
        console.warn('O jogo continuará sem a trilha.', erro);
      } finally { finalizarCarga(); }
    }

    function mergulhar(pedidoRapido = false) {
      if (pedidoRapido) {
        rapido = true;
        opcoes.som('parar');
        pular.hidden = true;
      }
      if (descida === undefined) {
        descida = 0;
        raiz.dataset.fase = 'carregando';
        botao.disabled = true;
        carregando.hidden = false;
        carregando.style.opacity = '0';
        medirBarra();
        window.addEventListener('resize', medirBarra);
      }
      if (rapido || reduzido) {
        descida = duracaoDescida;
        if (!carregandoAudio) carregar();
      }
    }

    function teclado(e) {
      if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
      if (!['Escape','Enter',' '].includes(e.key)) return;
      e.preventDefault();
      if (ultimo === undefined && e.key !== 'Escape') return;
      mergulhar(e.key === 'Escape' || e.target === pular);
    }
    botao.onclick = () => mergulhar();
    pular.onclick = () => mergulhar(true);
    window.addEventListener('keydown', teclado);

    function concluir(t, sub) {
      window.removeEventListener('keydown', teclado);
      window.removeEventListener('resize', medirBarra);
      botao.onclick = pular.onclick = null;
      if (!rapido) opcoes.som('menu');
      raiz.dataset.fase = 'menu';
      raiz.hidden = true;
      opcoes.concluir(t, rapido || reduzido ? null : sub);
      gl?.liberar();
    }

    function quadro(agora) {
      if (!rapido && agora < opcoes.revelarEm) return agendar(quadro);
      let chegada;
      // Uma aba suspensa ou um quadro lento não pode pular o mergulho.
      const primeiro = ultimo === undefined;
      const dt = min(.05, max(0, (agora-(ultimo ?? agora))/1000));
      ultimo = agora;
      const { width: w, height: h } = ctx.canvas;
      idade += dt;
      const t = reduzido ? 2.6 : idade;
      if (descida === undefined || descida < duracaoDescida) {
        const sol = reduzido ? 1 : min(1, idade/duracao);
        // O ponto onde o piloto mergulhou fica fixo. A baía continua viva
        // até que a última faixa do céu saia da tela, inclusive após resize.
        if (descida === undefined) fase = sol;
        if (ceu.width !== w || ceu.height !== h) {
          ceu.width = w;
          ceu.height = h;
          fundo.imageSmoothingEnabled = false;
        }
        Amanhecer.pintar(fundo, gl, t, sol);
        if (primeiro && descida === undefined && !reduzido && window.createImageBitmap) {
          // Preparar o recorte e a luz sob a água antes do clique. A captura
          // força a composição mesmo que o céu cubra tudo no mesmo quadro.
          const sub = posicao(w, h, t, fase, .5, h);
          paisagem(ctx, ceu, t, .5, sub, .08, round(sub.linha*.92));
          createImageBitmap(ctx.canvas).then(imagem => imagem.close(), () => {});
        }
        if (descida === undefined && idade >= duracao) mergulhar();
      }

      if (descida === undefined) {
        ctx.drawImage(ceu, 0, 0);
        submarino(ctx, ceu, t, 0, posicao(w, h, t, fase, 0, h));
      } else {
        const curto = rapido || reduzido;
        descida += curto ? 0 : dt;
        const s = descida;
        const sub = posicao(w, h, t, fase, s, topo);
        const sonarT = s-inicioSonar;
        const saida = suave(.24, .56, completo);
        const visivel = suave(1.32, duracaoDescida, s)*(1-saida);
        botao.style.opacity = 1-suave(0, .24, s);
        carregando.style.opacity = visivel;
        pular.style.opacity = 1-saida;
        const viagem = viagemDaCamera(s);
        const nivel = round(sub.linha*(1-viagem));
        // A proa e a hélice atravessam a água em quadros diferentes.
        // O mesmo cálculo governa a espuma, o som e a luz da lanterna.
        if (!curto && !submerso) {
          const eixo = sub.y + 3.5*sub.zoom*cos(sub.angulo);
          const passo = sub.zoom*sin(sub.angulo);
          if (!impacto && eixo + 24*passo >= nivel) {
            const x = sub.x + sub.zoom*(24*cos(sub.angulo)-3.5*sin(sub.angulo));
            impacto = {tempo:s,x:x/w};
            opcoes.som('onda');
          }
          if (impacto && eixo - 23*passo >= nivel) {
            submerso = true;
            opcoes.som('imersao');
          }
        }
        paisagem(ctx, ceu, t, s, sub, viagem, nivel);
        if (!curto && impacto) farol(ctx,sub,t,suave(.3,1.1,s-impacto.tempo)*(1-saida));
        if (!curto && sonarT >= 0) sonar(ctx, sonarT, sub, visivel);
        submarino(ctx, ceu, t, s, sub, nivel, fase, topo, impacto);

        if (!curto) {
          const pulso = Math.floor(sonarT * velocidadeSonar * aneis);
          if (!pronto && pulso > ultimoPulso) {
            ultimoPulso = pulso;
            if (pulso % aneis === 0) opcoes.som('sonar');
            if (pulso % aneis === 1) opcoes.som('bolhas');
          }
        }

        // A carga acompanha o trabalho real e só atinge 100% após o áudio.
        if (s >= duracaoDescida && !carregandoAudio) carregar();
        exibido = curto ? alvo : min(alvo, exibido + dt*.68);
        progresso(exibido);
        if (!curto) brilhoDaBarra(t,visivel);
        if (exibido === 1) {
          completo += dt;
          if (curto || saida === 1) chegada = sub;
        }
      }
      if (primeiro) opcoes.revelar();
      if (chegada) return concluir(t, chegada);
      agendar(quadro);
    }
    agendar(quadro);
  }
  return { iniciar };
})();
