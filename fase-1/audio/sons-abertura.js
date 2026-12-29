// A água, as bolhas e o sonar usam o mesmo relógio de áudio que a música.
const SonsAbertura = (() => {
  'use strict';
  let saida;

  function parar() {
    if (!saida) return;
    saida.gain.setTargetAtTime(0, saida.context.currentTime, .006);
    saida = null;
  }

  function tocar(c, tipo, inicio = c.currentTime, destino = c.destination) {
    if (!saida) {
      saida = c.createGain();
      saida.connect(destino);
    }

    function envolver(fonte, t, ataque, duracao, volume, lado, cauda) {
      const nivel = c.createGain();
      nivel.gain.setValueAtTime(0, t);
      nivel.gain.linearRampToValueAtTime(volume, t + ataque);
      if (cauda) {
        for (const [atraso,ganho] of cauda)
          nivel.gain.exponentialRampToValueAtTime(ganho,t+atraso);
      }
      nivel.gain.exponentialRampToValueAtTime(.0001, t + duracao);
      fonte.connect(nivel);
      if (lado && c.createStereoPanner) {
        const posicao = c.createStereoPanner();
        posicao.pan.value = lado;
        nivel.connect(posicao).connect(saida);
      } else nivel.connect(saida);
    }

    function tom(atraso, de, ate, duracao, volume, lado = 0) {
      const t = inicio + atraso;
      const voz = c.createOscillator();
      voz.frequency.setValueAtTime(de, t);
      voz.frequency.exponentialRampToValueAtTime(ate, t + duracao * .6);
      envolver(voz, t, .008, duracao, volume, lado);
      voz.start(t);
      voz.stop(t + duracao);
    }

    if (tipo === 'onda') {
      // A espuma perde agudos conforme a câmera cruza a superfície.
      const espuma = c.createBuffer(1, Math.ceil(c.sampleRate * 1.65), c.sampleRate);
      const dados = espuma.getChannelData(0);
      for (let i = 0; i < dados.length; i++) dados[i] = Math.random()*2 - 1;
      const agua = c.createBufferSource();
      agua.buffer = espuma;
      const filtro = c.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.setValueAtTime(4200, inicio);
      filtro.frequency.exponentialRampToValueAtTime(2450, inicio + .16);
      filtro.frequency.exponentialRampToValueAtTime(620, inicio + .44);
      filtro.frequency.exponentialRampToValueAtTime(215, inicio + 1.35);
      agua.connect(filtro);
      // Mantém a espuma audível depois do impacto. O grave cai antes do sonar.
      envolver(filtro, inicio, .035, 1.63, .27, 0, [
        [.085,.19],[.14,.25],[.27,.12],[.4,.14],[.57,.078],[.78,.09],[1.19,.045]
      ]);
      agua.start(inicio);
      tom(0, 168, 48, .65, .082);
    } else if (tipo === 'imersao') {
      // A hélice solta duas rajadas irregulares. As bolhas maiores soam mais graves.
      for (const bolha of [
        [0,354,780,.18,.082,-.56], [.068,581,1140,.12,.064,.24],
        [.105,228,555,.26,.098,-.19], [.176,440,970,.16,.069,.49],
        [.213,710,1450,.09,.043,-.38], [.30,301,766,.21,.080,.28],
        [.384,513,1050,.14,.049,-.62], [.42,386,925,.13,.051,.51],
        [.55,215,481,.23,.070,.19], [.61,332,790,.18,.063,-.45],
        [.69,619,1320,.12,.043,.62], [.724,826,1560,.10,.030,.16],
        [.83,422,995,.15,.045,-.52], [.95,584,1230,.12,.028,.32]
      ]) tom(...bolha);
    } else if (tipo === 'sonar') {
      // Pulso, reflexo à distância e bolhas acompanhando o rastro.
      tom(0, 748, 739.99, .7, .047);
      tom(.19, 742, 739.99, .54, .016, .55);
      tom(.29, 320, 690, .15, .025, -.62);
      tom(.42, 505, 1080, .12, .021, -.33);
      tom(.56, 380, 860, .16, .017, .25);
    } else if (tipo === 'bolhas') {
      tom(.09, 272, 551, .22, .023, .42);
      tom(.21, 460, 944, .12, .014, .61);
      tom(.53, 344, 783, .19, .018, -.23);
      tom(.74, 601, 1124, .12, .011, -.52);
    } else if (tipo === 'menu') {
      // Ré e lá ressoam brevemente sobre o acorde inicial de Enseada.
      tom(0, 587.33, 587.33, .4, .036, -.25);
      tom(.074, 880, 880, .42, .027, .25);
    }
  }

  function abrirEspaco(trilha, inicio) {
    const nivel = trilha.gain;
    nivel.setValueAtTime(1, inicio);
    nivel.linearRampToValueAtTime(.37, inicio+.045);
    nivel.setValueAtTime(.37, inicio+.95);
    nivel.linearRampToValueAtTime(1, inicio+1.82);
  }
  return { tocar, parar, abrirEspaco };
})();
