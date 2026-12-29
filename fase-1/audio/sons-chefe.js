// Efeitos do Leviatã. Todos passam pela mesma saída para silenciar na pausa.
const SonsChefe = (() => {
  let saida, espuma;

  function parar() {
    if (!saida) return;
    saida.gain.setTargetAtTime(0, saida.context.currentTime, 0.008);
    saida = null;
  }

  function tocar(c, tipo, destino = c.destination) {
    if (!saida) {
      saida = c.createGain();
      saida.connect(destino);
    }
    const agora = c.currentTime;
    function envelope(fonte, inicio, ataque, duracao, volume) {
      const amp = c.createGain();
      amp.gain.setValueAtTime(0, inicio);
      amp.gain.linearRampToValueAtTime(volume, inicio + ataque);
      amp.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
      fonte.connect(amp).connect(saida);
    }

    function voz(onda, atraso, notas, ataque, volume, duracao) {
      const inicio = agora + atraso;
      const osc = c.createOscillator();
      osc.type = onda;
      osc.frequency.setValueAtTime(notas[0], inicio);
      for (let i = 1; i < notas.length; i++) {
        osc.frequency.exponentialRampToValueAtTime(notas[i], inicio + duracao * i / (notas.length - 1));
      }
      envelope(osc, inicio, ataque, duracao, volume);
      osc.start(inicio);
      osc.stop(inicio + duracao);
    }

    function agua(atraso, grave, agudo, duracao, volume) {
      if (!espuma) {
        espuma = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
        const valores = espuma.getChannelData(0);
        for (let i = 0; i < valores.length; i++) valores[i] = Math.random() * 2 - 1;
      }
      const inicio = agora + atraso;
      const ruido = c.createBufferSource();
      ruido.buffer = espuma;
      const filtro = c.createBiquadFilter();
      filtro.type = 'bandpass';
      filtro.frequency.setValueAtTime(grave, inicio);
      filtro.frequency.exponentialRampToValueAtTime(agudo, inicio + duracao);
      ruido.connect(filtro);
      envelope(filtro, inicio, 0.036, duracao, volume);
      ruido.start(inicio);
      ruido.stop(inicio + duracao);
    }

    if (tipo === 'rugido') {
      // Duas vozes graves desafinadas e um chamado agudo que desce em eco.
      voz('triangle', 0, [55, 118, 90, 47, 32], 0.34, 0.18, 2.25);
      voz('triangle', 0.04, [64, 122, 93, 50, 36], 0.28, 0.095, 1.85);
      voz('sine', 0.17, [150, 290, 263, 135, 76], 0.25, 0.09, 1.88);
      voz('sine', 0.54, [150, 280, 249, 134, 73], 0.3, 0.043, 1.92);
      agua(0, 115, 490, 1.6, 0.21);
    } else if (tipo === 'preparo') {
      voz('sine', 0, [154, 210, 340], 0.36, 0.075, 0.94);
      voz('triangle', 0.12, [91, 101, 139], 0.28, 0.08, 0.82);
      agua(0, 260, 2900, 0.95, 0.10);
    } else if (tipo === 'cauda') {
      voz('triangle', 0.07, [162, 53, 34], 0.02, 0.16, 0.5);
      agua(0.07, 2100, 140, 0.76, 0.27);
      agua(0.16, 750, 110, 1.16, 0.15);
      voz('sine', 0.14, [320, 165, 92], 0.03, 0.055, 0.41);
    } else if (tipo === 'mergulho') {
      voz('triangle', 0, [89,134,62,29], .19, .12, 1.55);
      agua(.26, 2400, 110, 1.58, .25);
      agua(.58, 290, 930, 1.24, .12);
    } else if (tipo === 'vitoria') {
      [294, 440, 587, 740, 880].forEach((freq, i) => {
        voz('sine', i * 0.088, [freq, freq], 0.012, 0.07, 0.74);
      });
    }
  }

  return { tocar, parar };
})();
