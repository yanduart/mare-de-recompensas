// Este roteiro só roda nas cópias temporárias criadas por previas.py.
(() => {
  'use strict';
  const cena = location.hash.slice(1);
  if (innerWidth === 844) Object.defineProperty(navigator, 'maxTouchPoints', {value:5});
  const $ = id => document.getElementById(id);
  const fila = [];
  let agora = 0;
  let idQuadro = 0;
  window.requestAnimationFrame = f => {
    const id = ++idQuadro;
    fila.push({id,f});
    return id;
  };
  window.cancelAnimationFrame = id => {
    const indice = fila.findIndex(q => q.id === id);
    if (indice !== -1) fila.splice(indice,1);
  };
  const consultar = window.matchMedia.bind(window);
  window.matchMedia = q => q.includes('prefers-reduced-motion') ? {matches:false} : consultar(q);
  Object.defineProperty(performance, 'now', {value: () => agora});
  // As capturas usam um perfil temporário, com som desligado.
  try { localStorage.setItem('mare.som', 'nao'); } catch { /* Perfil sem armazenamento. */ }
  window.addEventListener('error', e => parent.postMessage({erro:e.message}, '*'));

  async function desenhar(ms) {
    agora += ms;
    for (const {f} of fila.splice(0)) f(agora);
    await new Promise(resolve => setTimeout(resolve, 0));
  }

  async function capturar() {
    const cfg = Regras.config;
    const chefe = cfg.inicioChefe;
    // O relógio e o avanço da síntese são controlados para comparar as duas telas.
    Trilha.comporMenu = async atualizar => { await atualizar(1); };
    Trilha.compor = async atualizar => { await atualizar(.5); };
    if (['amanhecer','baia','descida','mergulho'].includes(cena)) {
      await desenhar(0);
      await desenhar(2000);
      for (let i = 0; i < 57; i++) await desenhar(50);
      if (cena === 'baia' || cena === 'descida') {
        $('mergulhar').click();
        const passos = cena === 'baia' ? 10 : 21;
        for (let i = 0; i < passos; i++) await desenhar(50);
      } else if (cena === 'mergulho') {
        $('mergulhar').click();
        const progresso = () => Number($('progresso').getAttribute('aria-valuenow'));
        for (let i = 0; i < 80 && progresso() < 55; i++) await desenhar(50);
        if ($('carregando').hidden || progresso() < 55 || progresso() >= 100)
          throw Error('A barra de carregamento não avançou');
      }
    } else {
      $('pular').click();
      for (let i = 0; $('menu').hidden && i < 12; i++) await desenhar(16);
      if ($('menu').hidden) throw Error('O menu não abriu');
      if (['menu','creditos','noticias','diamante','bloqueado','configuracoes'].includes(cena)) {
        await desenhar(1800);
        if ($('rodape').hidden || !$('creditos').hidden || !$('noticias').hidden)
          throw Error('Estado inicial incorreto do rodapé');
        if (cena === 'creditos') {
          $('assinatura').click();
          window.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape'}));
          if (!$('creditos').hidden) throw Error('Esc não fechou os créditos');
          $('assinatura').click();
          const creditos = $('creditos').getBoundingClientRect();
          if (!creditos.width || creditos.left < 0 || creditos.left > innerWidth*.1 ||
              $('assinatura').getAttribute('aria-expanded') !== 'true')
            throw Error('Créditos fora do canto inferior esquerdo');
        }
        if (cena === 'noticias') {
          const canto = $('correio').parentElement;
          const mouse = tipo => canto.dispatchEvent(new PointerEvent(tipo, {pointerType:'mouse'}));
          mouse('pointerenter');
          mouse('pointerleave');
          if (!$('noticias').hidden) throw Error('Correio não fechou ao retirar o mouse');
          $('correio').click();
          if ($('noticias').hidden) throw Error('Correio não abriu por toque');
          $('mar').dispatchEvent(new PointerEvent('pointerdown', {bubbles:true, pointerType:'touch'}));
          if (!$('noticias').hidden) throw Error('Correio não fechou ao tocar fora');
          $('assinatura').click();
          mouse('pointerenter');
          const carta = $('noticias').getBoundingClientRect();
          const botao = $('correio').getBoundingClientRect();
          const entre = document.elementFromPoint(botao.x + botao.width/2, (carta.bottom+botao.top)/2);
          if (!$('creditos').hidden || !carta.width || carta.right < innerWidth*.9 ||
              carta.right > innerWidth || !canto.contains(entre))
            throw Error('Notícia fora do canto direito ou inacessível pelo mouse');
        }
        if (cena === 'creditos' || cena === 'noticias') {
          const balao = $(cena).getBoundingClientRect();
          const botao = $(cena === 'creditos' ? 'assinatura' : 'correio').getBoundingClientRect();
          const distancia = botao.top - balao.bottom;
          if (botao.bottom < innerHeight*.85 || botao.bottom > innerHeight ||
              balao.top < 0 || distancia < 0 || distancia > 18)
            throw Error(`Balão de ${cena} desalinhado com o botão do rodapé`);
          for (const id of ['iniciar', 'ajuda']) {
            const controle = $(id).getBoundingClientRect();
            if (balao.left < controle.right && balao.right > controle.left &&
                balao.top < controle.bottom && balao.bottom > controle.top)
              throw Error(`${cena} cobre ${id} em ${innerWidth} x ${innerHeight}`);
          }
        }
        if (cena === 'configuracoes') {
          // Dentro da galeria o jogo não pode fechar a janela que o hospeda.
          $('configurar').click();
          $('sair').click();
          $('encerrarJogo').click();
          if ($('despedida').hidden || !$('menu').hidden || fila.length)
            throw Error('O jogo não parou ao sair');
          $('acao').click();
          $('configurar').click();
          $('volume').value = 65;
          $('volume').dispatchEvent(new Event('input'));
          if (!$('janela').open || $('ajustes').hidden || $('nivel').value !== '65%')
            throw Error('Falha no controle de volume');
        }
        if (cena === 'diamante') {
          $('proxima').click();
          const pagina = $('outraFase').querySelector('iframe');
          await new Promise(resolve => pagina.addEventListener('load',resolve,{once:true}));
          $('iniciar').click();
          window.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));
          await desenhar(50);
          if (!$('outraFase').open || !$('placar').hidden || $('menu').hidden ||
              pagina.clientWidth !== innerWidth || pagina.clientHeight !== innerHeight)
            throw Error('A tela da fase 2 não cobriu a fase 1 ou permitiu jogar');
        }
        if (cena === 'bloqueado') {
          const catalogo = $('catalogo').getBoundingClientRect();
          const titulo = $('titulo').getBoundingClientRect();
          if (catalogo.left > innerWidth*.2 || (catalogo.bottom > titulo.top && catalogo.right > titulo.left))
            throw Error('Posição inválida do catálogo');
          $('catalogo').click();
          $('acao').click();
          if ($('janela').open || $('menu').hidden) throw Error('Catálogo não voltou ao menu');
          $('catalogo').click();
          if (!$('janela').open || !$('conquista').classList.contains('bloqueado') ||
              $('totalRecompensas').textContent !== '0/1' || $('cabeca').width !== Final.cabeca.width)
            throw Error('Catálogo inicial incorreto');
        }
      } else {
        const fim = ['derrota','despedida','final','vitoria','trofeu'].includes(cena);
        const duracao = Oceano.percurso(chefe,chefe).relogio;
        const centro = $('mar').width/(2*Oceano.percurso(1,chefe).distancia);
        const alvo = fim ? cfg.segundos-.1 : {
          recife: 2.8, barris: duracao*.21+centro, ruinas: duracao/2, leme: duracao*.695+centro,
          sombra: chefe-7.45, naufragio: chefe-5.1, fuga: chefe-2.5,
          leviata: chefe+3.35, caudada: chefe+4.2
        }[cena];
        if (!(alvo >= 0 && alvo < cfg.segundos)) throw Error('Cena fora do tempo da partida');
        const criar = Regras.nova;
        Regras.nova = (w,h) => {
          const partida = criar(w,h, () => .5);
          if (fim) partida.imune = cfg.segundos;
          let semente = 1;
          for (let i = 0; i < Math.round(alvo*60); i++) {
            if (cena === 'fuga' && i === (chefe-10)*60) {
              partida.sorteio = () => (semente = semente*16807 % 2147483647)/2147483647;
            }
            const entrada = partida.baleia?.alvos.length ? {dy:1} : {};
            Regras.passo(partida, entrada, 1/60);
          }
          if (partida.fim) throw Error('Partida encerrada antes da cena');
          if (fim) {
            partida.imune = 0;
            partida.itens = [];
            if (cena === 'derrota') {
              partida.carga = 0;
              partida.vidas = 1;
              const {x,y} = partida.sub;
              partida.itens.push({tipo:'onda',x,y,base:y,fase:0,aviso:0});
            }
          }
          if (cena === 'fuga' && !partida.itens.some(item => item.fuga))
            throw Error('Fuga ausente');
          if (cena === 'leviata' && !partida.baleia?.alvos.length)
            throw Error('Aviso da cauda ausente');
          if (cena === 'caudada' && !partida.itens.some(item => item.tipo === 'onda'))
            throw Error('Onda ausente');
          return partida;
        };
        $('iniciar').click();
        await desenhar(0);
        if (!$('rodape').hidden) throw Error('Rodapé do menu visível na partida');
        if ($('placar').hidden || $('chefe').hidden === (alvo >= chefe))
          throw Error('Placar ou chefe fora de hora');
        if (fim) {
          await desenhar(120);
          if (cena === 'derrota') {
            if (!$('janela').open || !$('conquista').hidden || $('totalRecompensas').textContent !== '0/1')
              throw Error('Derrota concedeu a recompensa');
          } else {
            if ($('janela').open || $('pularFinal').hidden || $('totalRecompensas').textContent !== '1/1')
              throw Error('Finalização ou recompensa ausentes');
            if (cena === 'despedida') await desenhar(890);
            if (cena === 'final') {
              await desenhar(2710);
              if ($('anuncio').hidden) throw Error('Revelação ausente');
            }
            if (cena === 'vitoria') await desenhar(3800);
            if (cena === 'trofeu') {
              $('pularFinal').click();
              $('voltar').click();
              $('catalogo').click();
              await desenhar(32);
            }
            if (['vitoria','trofeu'].includes(cena) && (!$('janela').open ||
                $('conquista').hidden || $('conquista').classList.contains('bloqueado') ||
                localStorage.getItem('mare.vitoriasLeviata') !== '1'))
              throw Error('Falha no registro da vitória');
          }
        }
      }
    }

    // Guarda o quadro antes de o navegador ajustar o tamanho para exportação.
    const mar = $('mar');
    const imagem = new Image();
    imagem.id = mar.id;
    imagem.style.imageRendering = 'pixelated';
    imagem.onload = () => {
      mar.replaceWith(imagem);
      parent.postMessage({ok:true}, '*');
    };
    imagem.src = mar.toDataURL();
  }

  window.addEventListener('DOMContentLoaded', () => {
    capturar().catch(erro => parent.postMessage({erro:erro.message}, '*'));
  });
})();
