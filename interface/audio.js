// Mesma saída para o jogo, a gruta avulsa e as gravações de demonstração.
const SaidaAudio = (() => {
  'use strict';
  // Aumente os sinais baixos sem cortar os picos quando os efeitos se somam.
  // Até 0,60 o ganho é linear. Acima disso a curva se aproxima de 0,96.
  const curva = Float32Array.from({length:4097}, (_,i) => {
    const x = (i/2048 - 1) * 3.2;
    const excesso = Math.abs(x) - .60;
    return excesso <= 0 ? x : Math.sign(x) * (.60 + .36*Math.tanh(excesso/.36));
  });

  function criar(ctx, nivel = 1) {
    const entrada = ctx.createWaveShaper();
    entrada.curve = curva;
    // A barra de volume atua depois do limitador, inclusive no modo mudo.
    const volume = ctx.createGain();
    volume.gain.value = nivel;
    entrada.connect(volume).connect(ctx.destination);
    return { entrada, nivel: volume.gain };
  }

  function retomar(ctx, atualizar) {
    if (ctx && (ctx.state === 'suspended' || ctx.state === 'interrupted'))
      ctx.resume().catch(atualizar);
  }

  // O gesto que gira o aparelho ou começa a partida também libera o áudio.
  // No celular a ativação pode chegar só ao levantar o dedo.
  function escutar(ativar) {
    for (const tipo of ['pointerdown','pointerup','touchend','click','keydown'])
      window.addEventListener(tipo, ativar, {capture:true,passive:true});
    window.addEventListener('pageshow', ativar);
    window.addEventListener('focus', ativar);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) ativar();
    });
  }
  return { criar, retomar, escutar };
})();
