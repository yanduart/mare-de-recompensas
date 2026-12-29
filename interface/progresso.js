// O atalho abre uma sessão local do jogo. A página avulsa também aceita um arquivo exportado.
const Progresso = (() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const previa = location.search === '?previa';
  const sessao = location.protocol === 'file:' && /^\?save=(\d{1,5})\.([a-f0-9]{48})$/.exec(location.search);
  const url = sessao && 'http://127.0.0.1:' + sessao[1] + '/' + sessao[2];
  const inicial = {versao:1, recorde:0, vitoriasLeviata:0, som:true, volume:100};
  let dados, pendente, escrevendo, temporizador, reativar, erro = false;

  function validar(d) {
    const pontos = n => Number.isSafeInteger(n) && n >= 0;
    if (!d || d.versao !== 1 || !pontos(d.recorde) || !pontos(d.vitoriasLeviata) ||
        !Number.isInteger(d.volume) || d.volume < 1 || d.volume > 100 || typeof d.som !== 'boolean' ||
        Object.keys(d).length !== Object.keys(inicial).length) throw Error('Arquivo de progresso inválido.');
    return d;
  }

  function doNavegador() {
    const d = {...inicial};
    if (previa) return {...d, som:false};
    try {
      for (const k of ['recorde','vitoriasLeviata','volume']) {
        const n = Number(localStorage.getItem('mare.' + k));
        if (Number.isSafeInteger(n) && n >= 0 && (k !== 'volume' || (n >= 1 && n <= 100))) d[k] = n;
      }
      d.som = localStorage.getItem('mare.som') !== 'nao';
    } catch { /* Ainda é possível importar um arquivo. */ }
    return d;
  }

  function situacao(falha) {
    erro = falha;
    $('gerir').classList.toggle('erro',falha);
    $('localDados').textContent = falha
      ? 'Não foi possível salvar. Exporte uma cópia antes de sair.'
      : url ? 'Salvo na pasta do jogo em dados/progresso.json.'
      : 'Salvo neste navegador. Exporte uma cópia para guardar no aparelho.';
  }

  async function acessar(opcoes = {}) {
    const controle = new AbortController();
    const limite = setTimeout(() => controle.abort(), 2500);
    try {
      const resposta = await fetch(url, {signal:controle.signal, cache:'no-store', ...opcoes});
      if (!resposta.ok) throw Error('Gravação local indisponível');
      return await resposta.json();
    } finally { clearTimeout(limite); }
  }

  function gravar() {
    clearTimeout(temporizador);
    if (!pendente || escrevendo) return escrevendo;
    escrevendo = enviarPendentes();
    return escrevendo;
  }

  async function enviarPendentes() {
    try {
      while (pendente) {
        const corpo = pendente;
        await acessar({method:'POST', body:corpo, keepalive:true});
        if (pendente === corpo) pendente = null;
      }
      situacao(false);
    } catch { situacao(true); }
    finally { escrevendo = null; }
  }

  function salvar(novos, adiar = false) {
    if (previa) return;
    dados = {versao:1, ...novos};
    if (!url) {
      try {
        for (const [k,v] of Object.entries(novos)) {
          if (k === 'versao') continue;
          const valor = k === 'som' ? (v ? 'sim' : 'nao') : String(v);
          if (localStorage.getItem('mare.'+k) !== valor) localStorage.setItem('mare.'+k, valor);
        }
        if (erro) situacao(false);
      } catch { situacao(true); }
      return;
    }
    pendente = JSON.stringify(dados);
    clearTimeout(temporizador);
    if (adiar) temporizador = setTimeout(gravar, 220);
    else gravar();
  }

  async function abrir() {
    situacao(false);
    if (!url) return dados = doNavegador();
    addEventListener('pagehide', () => {
      clearTimeout(reativar);
      if (pendente) navigator.sendBeacon(url, pendente);
      navigator.sendBeacon(url+'/fechar', '');
    });
    setInterval(() => {
      if (pendente) gravar();
      else acessar().catch(() => situacao(true));
    }, 60000);
    try {
      const salvos = await acessar();
      if (Object.keys(salvos).length) return dados = validar(salvos);
      // Migração única do perfil utilizado antes de existir o arquivo interno.
      salvar(doNavegador());
    } catch {
      dados = {...inicial};
      situacao(true);
    }
    return dados;
  }

  async function encerrar() {
    if (!url) return;
    clearTimeout(reativar);
    await gravar();
    // Ao fechar a última janela, o Chrome pode sair antes de entregar o pagehide.
    const controle = new AbortController();
    const limite = setTimeout(() => controle.abort(), 800);
    try {
      await fetch(url + '/fechar', {method:'POST', body:'', keepalive:true, signal:controle.signal});
    } catch { /* O pagehide ainda pode avisar o iniciador. */ }
    finally { clearTimeout(limite); }
    // Se o navegador recusar o fechamento, mantenha o save da janela viva.
    // Um GET cancela o encerramento do iniciador dentro dos dois segundos de tolerância.
    reativar = setTimeout(() => acessar().catch(() => situacao(true)), 350);
  }

  function configurar(aplicar) {
    const janela = $('dadosJogo');
    const resumo = () => {
      $('resumoDados').textContent = 'Recorde ' + dados.recorde + ' · Leviatã vencido ' +
        dados.vitoriasLeviata + (dados.vitoriasLeviata === 1 ? ' vez' : ' vezes');
    };
    $('gerir').onclick = () => {
      resumo();
      $('avisoDados').hidden = true;
      janela.showModal();
    };
    $('fecharDados').onclick = () => janela.close();
    $('exportar').onclick = () => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([JSON.stringify(dados,null,2)], {type:'application/json'}));
      link.download = 'mare-de-recompensas.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 15000);
    };
    $('importar').onclick = () => $('arquivo').click();
    $('arquivo').onchange = async e => {
      const arquivo = e.target.files[0];
      if (!arquivo) return;
      e.target.value = '';
      const aviso = $('avisoDados');
      try {
        if (arquivo.size > 2048) throw Error();
        const d = validar(JSON.parse(await arquivo.text()));
        d.recorde = Math.max(dados.recorde, d.recorde);
        d.vitoriasLeviata = Math.max(dados.vitoriasLeviata, d.vitoriasLeviata);
        aplicar(d);
        salvar(d);
        resumo();
        aviso.textContent = 'Importado. Mantivemos os maiores resultados.';
      } catch { aviso.textContent = 'Escolha um arquivo de progresso válido do jogo.'; }
      aviso.hidden = false;
    };
  }
  return {abrir, configurar, salvar, gravar, encerrar};
})();
