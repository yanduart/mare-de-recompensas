(async () => {
  'use strict';
  const $ = id => document.getElementById(id);
  const mar = $('mar');
  const ctx = mar.getContext('2d', { alpha: false });
  const cfg = Regras.config;
  const teclas = new Set();
  const particulas = [];
  const janela = $('janela');
  const confirmarSaida = $('confirmarSaida');
  const siteOficial = location.hostname === 'yanduart.github.io' && window === window.top;
  const projeto = 'https://github.com/yanduart/mare-de-recompensas';
  let retornoAoProjeto;
  if (siteOficial) {
    $('avisoSaida').textContent = 'Seu progresso fica salvo. Se a aba não fechar nem voltar, abriremos a página do jogo no GitHub.';
    $('despedida').textContent = 'Saindo do jogo…';
  }
  let estado = 'abertura';
  let oceanoPronto = false;
  let jogo, alvo, audio, volumeGeral, volumeTrilha, ponteiro;
  let t = 0, anterior = 0, chegada, inicioGruta;
  let largura, altura, retrato, centro;
  const painel = { pontos:-1, vidas:-1, carga:-1, segundos:-1 };
  const vidas = $('vidas'), barras = $('barras'), tempo = $('tempo');
  const barraChefe = $('chefe'), avisoChefe = $('entradaChefe'), folego = $('folego');
  let faixa, faixaMenu, tocando, pararTrilha;
  let tempoFinal = 0;
  const previa = location.search === '?previa';
  const outraFase = $('outraFase');
  // Monte a gruta com o endereço definido. Navegar um iframe já aberto
  // acrescentaria entradas ao histórico e impediria fechar a janela pelo menu.
  const pagina = outraFase.querySelector('iframe');
  pagina.remove();
  pagina.src = pagina.dataset.src;

  let {recorde, vitoriasLeviata:vitorias, som, volume} = await Progresso.abrir();
  function salvar(adiar = false) {
    Progresso.salvar({recorde, vitoriasLeviata:vitorias, som, volume}, adiar);
  }
  Progresso.configurar(dados => {
    ({recorde, vitoriasLeviata:vitorias, som, volume} = dados);
    $('melhor').textContent = recorde;
    $('totalRecompensas').textContent = vitorias ? '1/1' : '0/1';
    if (volumeGeral) volumeGeral.gain.value = som ? volume/100 : 0;
    sincronizarMusica();
  });
  Analogico.iniciar();
  $('cabeca').getContext('2d').drawImage(Final.cabeca,0,0);
  $('totalRecompensas').textContent = vitorias ? '1/1' : '0/1';

  function mostrarRecompensa(resultado) {
    $('conquista').classList.toggle('bloqueado', !vitorias);
    $('situacaoRecompensa').textContent = !vitorias ? 'Bloqueada' :
      resultado && vitorias === 1 ? 'Recompensa desbloqueada!' : 'Conquistada';
    $('detalheRecompensa').textContent = vitorias
      ? (vitorias === 1 ? '1 vitória' : vitorias + ' vitórias') + ' contra o Leviatã'
      : 'Sobreviva ao Leviatã até o relógio chegar a 0:00.';
  }

  $('melhor').textContent = recorde;

  function noMenu() {
    return estado === 'menu' || estado === 'ajuda' || estado === 'catalogo' ||
      (estado === 'configuracoes' && !jogo);
  }

  function atualizarBotaoSom() {
    const botao = $('som');
    const pendente = som && noMenu() &&
      Boolean(faixaMenu) && audio?.state === 'suspended';
    botao.classList.toggle('pendente', pendente);
    botao.setAttribute('aria-pressed', som && !pendente);
    const rotulo = pendente ? 'Ouvir música' : 'Música e efeitos';
    botao.setAttribute('aria-label', rotulo);
    botao.title = rotulo + ' (M)';
    const nivel = som ? volume : 0;
    $('volume').value = nivel;
    $('volume').setAttribute('aria-valuetext', nivel + '%');
    $('volume').style.setProperty('--nivel', nivel + '%');
    $('nivel').value = nivel + '%';
    $('alternarSom').setAttribute('aria-pressed', som);
    $('diminuir').disabled = nivel === 0;
    $('aumentar').disabled = nivel === 100;
  }

  // Uma única saída controla música, água, sonar, coleta e ataques do chefe.
  function prepararAudio() {
    if (audio || !window.AudioContext) return;
    audio = new AudioContext();
    volumeGeral = audio.createGain();
    volumeGeral.gain.value = som ? volume/100 : 0;
    volumeGeral.connect(audio.destination);
    volumeTrilha = audio.createGain();
    volumeTrilha.connect(volumeGeral);
    audio.addEventListener('statechange', atualizarBotaoSom);
  }

  function ativarAudio() {
    prepararAudio();
    if (audio?.state === 'suspended') audio.resume().catch(atualizarBotaoSom);
  }

  function sincronizarMusica() {
    const menu = noMenu() || (estado === 'abertura' && !$('jogo').classList.contains('preparando'));
    const tema = !som || !window.AudioContext || Tela.bloqueada() ? null : outraFase.open ? AmbienteGruta :
      menu ? faixaMenu : estado === 'jogando' ? faixa : null;
    // O diálogo de ajuda pertence ao menu. Abrir e fechar preserva o compasso.
    if (tema !== tocando) {
      pararTrilha?.();
      pararTrilha = null;
      tocando = tema;
      if (tema) {
        ativarAudio();
        pararTrilha = tema === AmbienteGruta
          ? AmbienteGruta.tocar(audio, volumeGeral, (performance.now()-inicioGruta)/1000)
          : Trilha.tocar(audio, tema, menu ? 0 : cfg.segundos - jogo.tempo, menu, volumeTrilha);
      }
    }
    atualizarBotaoSom();
  }

  async function prepararTema() {
    if (!window.AudioContext) return;
    try {
      faixaMenu = await Trilha.comporMenu(() => new Promise(Relogio.pedir));
      sincronizarMusica();
    } catch (erro) {
      console.warn('Não foi possível preparar a música do menu.', erro);
    }
  }

  // A síntese de Enseada começa durante a tela preta, em pequenos lotes.
  const temaPronto = new Promise(Relogio.pedir).then(prepararTema);
  async function prepararMusica(avancar) {
    if (!window.AudioContext) return;
    await temaPronto;
    await avancar(.2);
    if (!window.OfflineAudioContext) return;
    faixa = await Trilha.compor(p => avancar(.2 + .8*p));
    sincronizarMusica();
  }

  // A abertura pode terminar sozinha. Alguns navegadores aguardam um gesto
  // para liberar o áudio, inclusive quando o jogador usa Pular ou Esc.
  function liberarSom(e) {
    if (!som || !window.AudioContext || audio?.state === 'running') return;
    if (e.target.closest?.('#som, #alternarSom') || e.key?.toLowerCase() === 'm') return;
    if (estado === 'abertura' || noMenu()) ativarAudio();
  }
  window.addEventListener('click', liberarSom, true);
  window.addEventListener('keydown', liberarSom, true);

  function somAbertura(tipo) {
    if (tipo === 'parar') {
      if (volumeTrilha) {
        volumeTrilha.gain.cancelScheduledValues(audio.currentTime);
        volumeTrilha.gain.setTargetAtTime(1,audio.currentTime,.02);
      }
      return SonsAbertura.parar();
    }
    if (!som || !window.AudioContext) return false;
    if (!audio) ativarAudio();
    if (audio.state !== 'running') return false;
    const inicio = audio.currentTime;
    if (tipo === 'onda') SonsAbertura.abrirEspaco(volumeTrilha, inicio);
    SonsAbertura.tocar(audio, tipo, inicio, volumeGeral);
    return true;
  }

  // Efeitos curtos de flutuação, coleta e choque.
  function efeito(tipo) {
    if (!som || !window.AudioContext) return;
    ativarAudio();
    if (['rugido', 'preparo', 'cauda', 'mergulho', 'vitoria'].includes(tipo)) {
      SonsChefe.tocar(audio, tipo, volumeGeral);
      return;
    }
    const [inicio, fim, duracao] = {
      inicio: [270, 610, 0.14], moeda: [920, 1500, 0.09], escudo: [410, 1640, 0.32],
      dano: [170, 40, 0.28], bloqueio: [780, 160, 0.2], fim: [440, 165, 0.35]
    }[tipo];
    const onda = audio.createOscillator();
    const ganho = audio.createGain();
    const agora = audio.currentTime;
    onda.type = tipo === 'dano' ? 'triangle' : 'sine';
    onda.frequency.setValueAtTime(inicio, agora);
    onda.frequency.exponentialRampToValueAtTime(fim, agora + duracao);
    ganho.gain.setValueAtTime(0.001, agora);
    ganho.gain.linearRampToValueAtTime(0.085, agora + 0.012);
    ganho.gain.exponentialRampToValueAtTime(0.001, agora + duracao);
    onda.connect(ganho).connect(volumeGeral);
    onda.start(agora);
    onda.stop(agora + duracao);
  }

  Arte.titulo($('titulo'));
  $('ouro').getContext('2d').drawImage(Arte.moeda, 0, 0);
  function duracaoPorExtenso(total) {
    const minutos = Math.floor(total / 60);
    const segundos = total % 60;
    const partes = [];
    if (minutos) partes.push(minutos === 1 ? '1 minuto' : minutos + ' minutos');
    if (segundos) partes.push(segundos === 1 ? '1 segundo' : segundos + ' segundos');
    return partes.join(' e ');
  }
  $('duracao').textContent = duracaoPorExtenso(cfg.segundos);
  $('intervalo').textContent = duracaoPorExtenso(cfg.inicioChefe);
  $('totalVidas').textContent = cfg.vidas + ' vidas';
  $('valor').textContent = cfg.valorMoeda + ' pontos';
  $('meta').textContent = cfg.moedasPorEscudo + ' moedas';
  for (let i = 0; i < cfg.vidas; i++) {
    const vida = Arte.coracao.cloneNode();
    vida.getContext('2d').drawImage(Arte.coracao, 0, 0);
    $('vidas').append(vida);
  }
  for (let i = 0; i < cfg.moedasPorEscudo; i++) $('barras').append(document.createElement('i'));

  function mostrarPlacar() {
    const segundos = Math.ceil(jogo.tempo - 1e-8);
    const chefe = jogo.baleia;
    const anunciar = chefe && chefe.idade < 2.3;
    if (barraChefe.hidden === !!chefe) barraChefe.hidden = !chefe;
    if (avisoChefe.hidden === !!anunciar) avisoChefe.hidden = !anunciar;
    if (chefe) {
      folego.firstElementChild.style.transform = 'scaleX(' + chefe.folego + ')';
      if (anunciar) avisoChefe.style.opacity = Math.min(1, (2.3 - chefe.idade) * 2);
    }
    if (segundos !== painel.segundos) {
      painel.segundos = segundos;
      tempo.textContent = Math.floor(segundos / 60) + ':' + String(segundos % 60).padStart(2, '0');
      tempo.classList.toggle('urgente', segundos <= 10);
      if (chefe) folego.setAttribute('aria-valuenow', Math.round(100 * chefe.folego));
    }
    if (painel.pontos !== jogo.pontos) {
      painel.pontos = jogo.pontos;
      $('pontos').textContent = jogo.pontos;
    }
    if (painel.vidas !== jogo.vidas) {
      painel.vidas = jogo.vidas;
      vidas.setAttribute('aria-label', jogo.vidas + ' vidas');
      [...vidas.children].forEach((v, i) => v.style.opacity = i < jogo.vidas ? 1 : 0.25);
    }
    if (painel.carga !== jogo.carga) {
      painel.carga = jogo.carga;
      [...barras.children].forEach((v, i) => v.classList.toggle('acesa', i < jogo.carga));
    }
  }

  function montarOceano() {
    Oceano.montar(largura, altura);
    oceanoPronto = true;
  }

  function ajustar() {
    // Preserve as posições da partida enquanto o jogador vira o aparelho.
    if (jogo && Tela.bloqueada()) return;
    const w = mar.clientWidth, h = mar.clientHeight;
    if (!w || !h) return;
    const escala = Math.min(w / 320, h / 360);
    const novaLargura = Math.round(w / escala), novaAltura = Math.round(h / escala);
    retrato = w <= h;
    if (novaLargura === largura && novaAltura === altura) return medirMenu();
    largura = mar.width = novaLargura;
    altura = mar.height = novaAltura;
    ctx.imageSmoothingEnabled = false;
    if (oceanoPronto) montarOceano();
    if (jogo) Regras.redimensionar(jogo, largura, altura);
    alvo = null;
    medirMenu();
    if (janela.open && estado !== 'saiu') Relogio.pedir(quadro);
  }

  function medirMenu() {
    if (!$('menu').hidden) {
      const logo = $('titulo').getBoundingClientRect();
      const texto = $('seletor').getBoundingClientRect();
      centro = (logo.bottom + texto.top) * altura / (2 * mar.clientHeight);
    }
  }

  Arte.exibir($('gema').getContext('2d'), Arte.moeda, 10, 9);

  const rodape = $('rodape');
  const correio = $('correio');
  const botoesRodape = [$('assinatura'), correio];
  let balaoAberto = null, porMouse = false;

  function mostrarBalao(botao = null, temporario = false) {
    balaoAberto = botao;
    porMouse = temporario;
    for (const alvo of botoesRodape) {
      const aberto = alvo === botao;
      alvo.setAttribute('aria-expanded', aberto);
      $(alvo.getAttribute('aria-controls')).hidden = !aberto;
    }
  }
  // Passar o mouse mostra a carta até sair do canto. Um clique mantém a carta aberta.
  correio.parentElement.onpointerenter = e => {
    if (e.pointerType === 'mouse' && balaoAberto !== correio) mostrarBalao(correio, true);
  };
  correio.parentElement.onpointerleave = () => {
    if (porMouse) mostrarBalao();
  };
  for (const botao of botoesRodape) {
    botao.onclick = () => mostrarBalao(balaoAberto === botao && !porMouse ? null : botao);
  }
  function fecharForaDoCanto(e) {
    if (balaoAberto && !balaoAberto.parentElement.contains(e.target)) mostrarBalao();
  }
  document.addEventListener('pointerdown', fecharForaDoCanto);
  document.addEventListener('focusin', fecharForaDoCanto);

  // A próxima fase tem sua própria página. Mantém o menu e o progresso na volta.
  const proxima = $('proxima');
  // Após um arraste e uma rotação, alguns toques terminam sem gerar click.
  // Só avance se o dedo for solto sobre a seta. O diálogo impede a abertura dupla.
  proxima.onpointerup = e => {
    if (e.pointerType === 'touch' && e.isPrimary &&
        proxima.contains(document.elementFromPoint(e.clientX, e.clientY))) proxima.click();
  };
  proxima.onclick = () => {
    if (estado !== 'menu' || outraFase.open) return;
    mostrarBalao();
    inicioGruta = performance.now();
    outraFase.showModal();
    outraFase.append(pagina);
    sincronizarMusica();
  };
  pagina.onload = () => {
    if (outraFase.open) pagina.focus();
  };
  window.addEventListener('message', e => {
    if (e.source !== pagina.contentWindow || !outraFase.open) return;
    if (e.data === 'mare:voltar') outraFase.close();
    else if (e.data === 'mare:som') $('alternarSom').click();
  });
  outraFase.onclose = () => {
    if (outraFase.open) return;
    pagina.remove();
    anterior = performance.now();
    Relogio.pedir(quadro);
    proxima.focus({preventScroll:true});
    sincronizarMusica();
  };

  function mudar(novo) {
    const reabrindo = estado === 'saiu';
    estado = novo;
    if (reabrindo) {
      clearTimeout(retornoAoProjeto);
      Tela.definirEncerrado(false);
    }
    Analogico.ativar(novo === 'jogando');
    if (novo === 'jogando') SonsAbertura.parar();
    else SonsChefe.parar();
    sincronizarMusica();
    if (novo === 'jogando' || novo === 'menu' || novo === 'finalizando') {
      anterior = performance.now();
      Relogio.pedir(quadro);
    }
    soltarControles();
    const principal = noMenu();
    const ajustes = novo === 'configuracoes' || novo === 'pausa';
    const saiu = novo === 'saiu';
    const finalizando = novo === 'finalizando';
    const venceu = novo === 'fim' && jogo?.fim === 'tempo' && !!jogo.baleia;
    $('pularFinal').hidden = !finalizando;
    $('anuncio').hidden = true;
    $('placar').hidden = $('tempo').hidden = $('pausa').hidden = principal || finalizando || venceu || saiu;
    $('configurar').hidden = finalizando || saiu;
    document.querySelector('header').hidden = saiu;
    $('menu').hidden = $('recorde').hidden = !principal;
    rodape.hidden = novo !== 'menu';
    if (balaoAberto) mostrarBalao();
    if (principal || finalizando || venceu || saiu) {
      $('chefe').hidden = $('entradaChefe').hidden = true;
      if (principal) medirMenu();
    }
    if (janela.open) janela.close();
    if (novo === 'menu' || novo === 'jogando' || finalizando) {
      document.activeElement.blur();
      return;
    }
    const [titulo, acao] = {
      ajuda: ['Como jogar', 'JOGAR'],
      catalogo: ['Catálogo de recompensas', 'VOLTAR'],
      configuracoes: ['Configurações', jogo ? 'CONTINUAR' : 'VOLTAR'],
      pausa: ['Jogo pausado', 'CONTINUAR'],
      saiu: ['Até a próxima!', 'VOLTAR AO MENU'],
      fim: [jogo?.fim === 'tempo' ? 'Vitória!' : 'Fim de jogo', 'JOGAR DE NOVO']
    }[novo];
    $('chamada').textContent = titulo;
    $('conquista').hidden = !venceu && novo !== 'catalogo';
    if (!$('conquista').hidden) mostrarRecompensa(venceu);
    $('acao').textContent = acao;
    $('voltar').hidden = novo === 'catalogo' || saiu || (ajustes && !jogo);
    $('ajustes').hidden = !ajustes;
    $('gerir').hidden = $('sair').hidden = novo !== 'configuracoes' || !!jogo;
    $('despedida').hidden = !saiu;
    $('instrucoes').hidden = novo !== 'ajuda';
    $('resultado').hidden = novo !== 'fim';
    janela.showModal();
  }

  function iniciar() {
    if (estado === 'abertura' || outraFase.open) return;
    tempoFinal = 0;
    chegada = null;
    $('jogo').style.removeProperty('--entrada');
    jogo = Regras.nova(largura, altura);
    particulas.length = 0;
    mostrarPlacar();
    mudar('jogando');
    efeito('inicio');
  }

  function encerrar() {
    const bateu = jogo.pontos > recorde;
    if (bateu) {
      recorde = jogo.pontos;
      $('melhor').textContent = recorde;
    }
    $('resultado').textContent = jogo.pontos + ' pontos\n' + (bateu ? 'Novo recorde!' : 'Recorde de ' + recorde + ' pontos');
    if (jogo.fim === 'tempo' && jogo.baleia) {
      // Registrar antes da animação permite pular ou fechar sem perder a recompensa.
      vitorias++;
      salvar();
      $('totalRecompensas').textContent = '1/1';
      tempoFinal = 0;
      if (!movimentoReduzido.matches) {
        mudar('finalizando');
        efeito('mergulho');
        return;
      }
    } else if (bateu) salvar();
    mudar('fim');
    efeito(jogo.fim === 'tempo' ? 'vitoria' : 'fim');
  }

  function pularFinal() {
    if (estado !== 'finalizando') return;
    mudar('fim');
    if (tempoFinal < Final.revelacao) efeito('vitoria');
  }

  function voltar() {
    const origem = estado === 'catalogo' ? 'catalogo' : estado === 'configuracoes' ? 'configurar' : null;
    jogo = null;
    mudar('menu');
    if (origem) $(origem).focus({preventScroll:true});
  }
  function pausar() {
    if (estado === 'jogando') mudar('pausa');
    else if (estado === 'pausa' || (estado === 'configuracoes' && jogo)) mudar('jogando');
  }
  function fecharJanela() {
    if (!$('ajustes').hidden && jogo) pausar();
    else voltar();
  }
  $('iniciar').onclick = iniciar;
  $('ajuda').onclick = () => mudar('ajuda');
  $('catalogo').onclick = () => mudar('catalogo');
  $('configurar').onclick = () => {
    if (estado === 'menu' || estado === 'jogando') mudar('configuracoes');
  };
  $('pularFinal').onclick = pularFinal;
  $('voltar').onclick = voltar;
  $('acao').onclick = () => {
    if (estado === 'ajuda' || estado === 'fim') iniciar();
    else fecharJanela();
  };
  $('pausa').onclick = pausar;
  janela.oncancel = e => {
    e.preventDefault();
    fecharJanela();
  };
  $('sair').onclick = () => {
    if (estado !== 'configuracoes' || jogo) return;
    confirmarSaida.showModal();
  };
  $('cancelarSaida').onclick = () => confirmarSaida.close();
  $('encerrarJogo').onclick = async () => {
    if (!confirmarSaida.open || jogo) return;
    confirmarSaida.close();
    SonsAbertura.parar();
    mudar('saiu');
    Relogio.cancelar(quadro);
    if (audio) {
      audio.removeEventListener('statechange', atualizarBotaoSom);
      audio.close().catch(() => {});
      audio = volumeGeral = volumeTrilha = null;
    }
    Tela.definirEncerrado(true);
    await Progresso.encerrar();
    if (estado !== 'saiu' || window !== window.top) return;
    // O atalho e as janelas abertas por script podem fechar. Em uma aba
    // que já navegou, devolva o jogador à página de onde ele veio.
    try {
      if (window.opener || history.length <= 1) window.close();
      if (!window.closed && history.length > 1) history.back();
    } catch { /* Um navegador incorporado pode impedir as duas ações. */ }
    // Algumas abas ignoram close() sem lançar erro. A saída alternativa
    // vale só no site. O HTML portátil e o atalho continuam offline.
    if (siteOficial && !window.closed) {
      retornoAoProjeto = setTimeout(() => {
        if (estado === 'saiu') location.replace(projeto);
      }, 1200);
    }
  };
  window.addEventListener('pagehide', () => clearTimeout(retornoAoProjeto));
  window.addEventListener('pageshow', e => {
    if (e.persisted && estado === 'saiu') voltar();
  });

  function ajustarVolume(valor, adiar = false) {
    const nivel = Math.max(0, Math.min(100, valor));
    som = nivel > 0;
    if (som) {
      volume = nivel;
      ativarAudio();
    }
    if (volumeGeral) volumeGeral.gain.setTargetAtTime(nivel/100, audio.currentTime, .012);
    if (!som) {
      SonsAbertura.parar();
      SonsChefe.parar();
    }
    salvar(adiar);
    sincronizarMusica();
  }
  function testarVolume() {
    if (som && estado !== 'abertura' && !tocando) efeito('moeda');
  }
  $('volume').oninput = e => ajustarVolume(e.target.valueAsNumber, true);
  $('volume').onchange = () => { Progresso.gravar(); testarVolume(); };
  for (const [id, passo] of [['diminuir',-10], ['aumentar',10]]) {
    $(id).onclick = () => {
      ajustarVolume((som ? volume : 0) + passo);
      testarVolume();
    };
  }
  $('alternarSom').onclick = () => {
    ajustarVolume(som ? 0 : volume);
    testarVolume();
  };
  $('som').onclick = () => {
    if ($('som').classList.contains('pendente')) ativarAudio();
    else $('alternarSom').click();
  };

  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (confirmarSaida.open || $('dadosJogo').open || estado === 'saiu') return;
    if (outraFase.open) {
      if (k === 'arrowleft' || k === 'escape') outraFase.close();
      return;
    }
    if (estado === 'abertura') {
      if (k === 'm' && !e.repeat) $('som').click();
      return;
    }
    if (k.startsWith('arrow') || ['w','a','s','d'].includes(k)) {
      if (estado === 'menu' && k === 'arrowright' && !e.repeat) {
        e.preventDefault();
        proxima.click();
      }
      if (estado === 'jogando') {
        e.preventDefault();
        teclas.add(k);
        alvo = null;
      }
      return;
    }
    if (e.repeat) return;
    if (estado === 'finalizando' && ['escape','enter',' '].includes(k)) {
      e.preventDefault();
      pularFinal();
    } else if (k === 'escape' && balaoAberto) {
      e.preventDefault();
      mostrarBalao();
    } else if (k === 'p') pausar();
    else if (k === 'escape' && estado === 'jogando') {
      e.preventDefault();
      pausar();
    } else if (k === 'm') $('som').click();
    else if (k === 'f' && !$('tela').hidden) $('tela').click();
    else if (estado === 'menu' && (k === ' ' || k === 'enter') && e.target.tagName !== 'BUTTON') {
      e.preventDefault();
      iniciar();
    }
  });
  window.addEventListener('keyup', e => teclas.delete(e.key.toLowerCase()));
  // Ao trocar de janela, o navegador pode não entregar o evento de soltar a tecla.
  function soltarControles() {
    teclas.clear();
    Analogico.soltar();
    if (ponteiro != null && mar.hasPointerCapture(ponteiro)) mar.releasePointerCapture(ponteiro);
    alvo = ponteiro = null;
  }
  window.addEventListener('blur', soltarControles);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) soltarControles();
    else if (estado !== 'abertura' && estado !== 'saiu') Relogio.pedir(quadro);
  });
  function apontar(e) {
    if (ponteiro !== e.pointerId) return;
    const r = mar.getBoundingClientRect();
    alvo = { x: (e.clientX - r.left) * largura / r.width,
      y: (e.clientY - r.top) * altura / r.height };
  }
  mar.onpointerdown = e => {
    if (estado !== 'jogando' || !e.isPrimary || e.button !== 0) return;
    ponteiro = e.pointerId;
    mar.setPointerCapture(ponteiro);
    apontar(e);
  };
  mar.onpointermove = apontar;
  mar.onlostpointercapture = e => {
    if (e.pointerId === ponteiro) ponteiro = alvo = null;
  };

  function desenharSub(x, y, zoom, lado, inclinacao) {
    for (let k = 0; k < 8; k++) {
      const u = (t * 0.73 + k / 8) % 1;
      const bx = x - lado * (23 + 45 * u) * zoom;
      const by = y + zoom * (3 + 3 * Math.sin(k + t * 3) - 11 * u * u);
      Oceano.bolha(ctx, bx, by, (2.7 - u * 1.5) * zoom);
    }
    const sub = Arte.subs[Math.floor(t * 14) % 4];
    Arte.exibir(ctx, sub, x, y, zoom, lado, inclinacao);
  }

  function desenharMenu() {
    const w = largura, h = altura;
    const y = retrato ? centro : h * 0.445;
    const x = retrato ? w * 0.21 : Math.max(46, w * 0.24 - 29);
    const zoom = retrato ? 1.42 : Math.min(2.45, w / 262);
    const py = y + Math.sin(t * 2) * 4;
    const angulo = -0.1 + Math.sin(t * 1.8) * 0.04;
    ctx.save();
    if (chegada) {
      // O mesmo casco sai da barra e flutua para a esquerda do título.
      const u = Math.min(1, (t - chegada.inicio) / 1.05);
      const a = u*u*(3 - 2*u);
      const arco = Math.sin(Math.PI * a);
      desenharSub(chegada.x*w*(1-a) + x*a, chegada.y*h*(1-a) + py*a - 14*arco,
        chegada.zoom*(1-a) + zoom*a, 1, chegada.angulo*(1-a) + angulo*a - .26*arco);
      const opacidade = Math.max(0, (a - .44) / .56);
      ctx.globalAlpha = opacidade;
      $('jogo').style.setProperty('--entrada', opacidade);
      if (u === 1) {
        chegada = null;
        $('jogo').style.removeProperty('--entrada');
      }
    } else desenharSub(x, py, zoom, 1, angulo);
    if (!retrato && w >= 480) {
      const peixe = Arte.espadas[Math.floor(t * 8) % Arte.espadas.length];
      Arte.exibir(ctx, peixe, x + 8 * Math.sin(t * 1.4), h * 0.69 + 3 * Math.sin(t * 2), zoom * 0.66);
    }
    const jy = y + 6 * Math.sin(t * 2.5 + 1.7);
    Arte.brilho(ctx, w - x, jy, 42 * zoom, '#fc76ff40');
    Arte.exibir(ctx, Arte.aguas[Math.floor(t * 7) % 8], w - x, jy, zoom * 1.08);
    for (let i = -1; i <= 1; i++) {
      if (retrato) {
        Arte.tesouro(ctx, w * 0.5 + i * 28, y + i * i * 8 - 4 + 2 * Math.sin(t * 3 + i), t + i, 1);
      } else {
        const mx = w - x + i * 16 * zoom;
        const my = h * 0.68 - (i + 1) * (i + 1) * 6 + 2 * Math.sin(t * 2 + i);
        Arte.tesouro(ctx, mx, my, t + i, zoom * 0.59);
      }
    }
    if (!retrato) {
      for (let i = 0; i < 2; i++) {
        Arte.tesouro(ctx, x - (1 - i) * 19 * zoom, h * 0.22 + i * 9 + 3 * Math.sin(t * 2 + i), t - i, zoom * 0.53);
      }
      for (let i = 0; i < 4; i++) {
        const lado = i % 2 === 0 ? 1 : -1;
        const px = w / 2 + Math.min(116, w * 0.28) * lado;
        Arte.estrela(ctx, px, i < 2 ? h * 0.27 : h * 0.43, Math.round(3 + 1.6 * Math.sin(3 * t + i * 2)));
      }
    }
    ctx.restore();
  }

  function animar(evento) {
    efeito(evento.tipo);
    if (evento.x === undefined) return;
    const cor = { moeda: '#ffdf45', escudo: '#83fffc', dano: '#ff6f77', bloqueio: '#53eaff' }[evento.tipo];
    for (let i = 0; i < 12; i++) {
      const a = Math.PI * 2 * i / 12;
      const v = 24 + Math.random() * 40;
      particulas.push({ ...evento, cor, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 0.4 });
    }
  }

  function desenharEspada(item) {
    const x = Math.round(item.x);
    const y = Math.round(item.y);
    if (item.aviso > 0) {
      // A linha e o losango marcam a altura da investida antes de o peixe entrar.
      const borda = largura - 18;
      const pulso = Math.sin(15 * item.aviso);
      ctx.fillStyle = '#ffdb7880';
      for (let px = borda - 25; px > 0; px -= 14) ctx.fillRect(px, y, 6, 1);
      Arte.brilho(ctx, borda, y, 22 + 3 * pulso, '#ff6828c0');
      for (let k = -12; k <= 12; k++) {
        const r = 12 - Math.abs(k);
        ctx.fillStyle = '#471938';
        ctx.fillRect(borda - r, y + k, 2 * r + 1, 1);
        if (r >= 2) {
          ctx.fillStyle = pulso > 0 ? '#ffe16a' : '#ffa02c';
          ctx.fillRect(borda - r + 2, y + k, 2 * r - 3, 1);
        }
      }
      ctx.fillStyle = '#53132c';
      ctx.fillRect(borda - 1, y - 6, 3, 7);
      ctx.fillRect(borda - 1, y + 3, 3, 3);
      return;
    }
    // Um rastro curto descabeca o peixe rápido das águas-vivas.
    for (let i = 0; i < 3; i++) {
      const u = (item.fase * 0.8 + i * 0.4) % 1;
      ctx.fillStyle = '#a9faff99';
      ctx.fillRect(x + 22 + Math.round(10 * u), y - 5 + i * 5, 6 + 3 * i, 1);
    }
    const indice = Math.floor(item.fase * 2) % Arte.espadas.length;
    Arte.exibir(ctx, Arte.espadas[indice], x, y);
  }

  function desenharFuga(item) {
    const u = item.fuga, espada = item.tipo === 'peixeEspada';
    const impulso = Math.min(1, u * 3);
    const escala = 1 - .64 * u;
    const quadros = espada ? Arte.espadas : Arte.aguas;
    const indice = Math.floor(item.fase * (espada ? 2 : 3)) % quadros.length;
    ctx.save();
    ctx.translate(Math.round(item.x), Math.round(item.y));
    ctx.globalAlpha = (1 - u*u) * (1 - .23 * impulso);
    if (!movimentoReduzido.matches) {
      ctx.rotate(impulso * (espada ? .18 : -1.15 + u * .4));
      for (let k = 0; k < 7; k++) {
        const v = (u * 4 + k / 7) % 1;
        const r = (15 + v * 46) * escala;
        const d = Math.sin(k * 4 + u * 14) * (3 + 5 * v);
        Oceano.bolha(ctx, espada ? r : d, espada ? d : r, (1 - v) * 2.6 * impulso);
      }
    }
    Arte.exibir(ctx, quadros[indice], 0, 0, escala);
    ctx.restore();
  }

  function desenharPartida() {
    const venceu = jogo.fim === 'tempo' && jogo.baleia;
    if (jogo.baleia && !venceu) Baleia.desenhar(ctx, jogo.baleia);
    if (venceu) ctx.globalAlpha = estado === 'fim' ? 0 : Math.max(0,1-tempoFinal*3);
    for (const item of jogo.itens) {
      if (venceu && !ctx.globalAlpha) break;
      if (item.fuga) desenharFuga(item);
      else if (item.tipo === 'moeda') Arte.tesouro(ctx, item.x, item.y, item.fase);
      else if (item.tipo === 'peixeEspada') desenharEspada(item);
      else if (item.tipo === 'onda') Baleia.onda(ctx, item);
      else {
        const indice = Math.floor(item.fase * 3) % 8;
        Arte.brilho(ctx, item.x, item.y, 25, '#e34aff45');
        Arte.exibir(ctx, Arte.aguas[indice], item.x, item.y);
      }
    }
    ctx.globalAlpha = 1;
    const p = jogo.sub;
    if (jogo.carga === cfg.moedasPorEscudo) {
      ctx.fillStyle = '#8ef6ff27';
      ctx.strokeStyle = '#9cffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 27 + Math.sin(t * 6), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      Arte.estrela(ctx, p.x + 18, p.y - 20, 3);
    }
    ctx.globalAlpha = !venceu && jogo.imune > 0 && Math.sin(t * 24) < 0 ? 0.4 : 1;
    desenharSub(p.x, p.y, 1, p.lado, p.vy * 0.0014);
    ctx.globalAlpha = 1;
    for (const q of particulas) {
      ctx.fillStyle = q.cor;
      const r = Math.ceil(q.vida * 8);
      ctx.fillRect(Math.round(q.x), Math.round(q.y), r, r);
    }
    if (estado === 'finalizando') Final.desenhar(ctx,jogo.baleia,tempoFinal);
  }

  function entradaAtual() {
    const apertou = (a, b) => Number(teclas.has(a) || teclas.has(b));
    return Analogico.direcao() ?? { alvo,
      dx: apertou('arrowright', 'd') - apertou('arrowleft', 'a'),
      dy: apertou('arrowdown', 's') - apertou('arrowup', 'w')
    };
  }

  function atualizar(entrada, dt) {
    for (const evento of Regras.passo(jogo, entrada, dt)) animar(evento);
    for (let i = particulas.length - 1; i >= 0; i--) {
      const q = particulas[i];
      q.vida -= dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      if (q.vida <= 0) particulas.splice(i, 1);
    }
    if (jogo.fim) encerrar();
  }

  const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');

  function quadro(agora) {
    // O tempo real define a duração. Passos curtos evitam perder colisões.
    if (estado === 'saiu' || outraFase.open || Tela.bloqueada()) return;
    if (document.hidden && estado !== 'jogando' && estado !== 'finalizando') return;
    // Uma janela estática só precisa do último quadro e de ajustes ao redimensionar.
    if (!janela.open) Relogio.pedir(quadro);
    const dt = Math.max(0, (agora - anterior) / 1000);
    anterior = Math.max(anterior, agora);
    if (estado === 'finalizando') {
      const antes = tempoFinal;
      tempoFinal += dt;
      if (tempoFinal >= Final.duracao || movimentoReduzido.matches) pularFinal();
      else if (antes < Final.revelacao && tempoFinal >= Final.revelacao) {
        $('anuncio').hidden = false;
        efeito('vitoria');
      }
    }
    if (!janela.open) t += chegada ? Math.min(.05, dt) : dt;
    if (estado === 'jogando') {
      const entrada = entradaAtual();
      let restante = dt;
      while (estado === 'jogando' && restante > 0) {
        const passo = Math.min(restante, 1 / 60);
        atualizar(entrada, passo);
        restante -= passo;
      }
      if (estado === 'jogando' || (estado === 'fim' && !jogo.baleia)) mostrarPlacar();
    }
    if (document.hidden) return;
    Oceano.pintar(ctx, t, jogo, movimentoReduzido.matches);
    if (jogo) {
      ctx.save();
      desenharPartida();
      ctx.restore();
    } else desenharMenu();
  }

  window.addEventListener('resize', ajustar);
  ajustar();
  // Abrir a saída de áudio pode demorar. O gesto de mergulhar só precisa
  // retomar o contexto se o navegador aguardar interação.
  if (som) {
    try { prepararAudio(); }
    catch (erro) { console.warn('O áudio ainda não está disponível.', erro); }
  }
  Abertura.iniciar(ctx, {
    agendar: Relogio.pedir,
    revelarEm: previa ? 0 : 2000,
    revelar() {
      $('jogo').classList.remove('preparando');
      Tela.iniciar(bloqueada => {
        if (bloqueada) {
          soltarControles();
          Relogio.cancelar(quadro);
          SonsChefe.parar();
        } else if (estado !== 'abertura') {
          ajustar();
          // Desconte a espera pela rotação sem desfazer uma pausa manual.
          anterior = performance.now();
          Relogio.pedir(quadro);
        }
        sincronizarMusica();
      });
      sincronizarMusica();
    },
    reduzido: movimentoReduzido.matches,
    montar: montarOceano,
    musica: prepararMusica,
    som: somAbertura,
    concluir(tempo, sub) {
      t = tempo;
      if (sub) chegada = { ...sub, inicio: t, x: sub.x/largura, y: sub.y/altura };
      mudar('menu');
      quadro(anterior);
    }
  });
  if (location.hash === '#menu') $('pular').click();
})();
