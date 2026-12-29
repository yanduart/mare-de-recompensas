// Três temas originais em Web Audio. Enseada toca no menu, Correnteza abre a partida.
// Abismo começa na amostra exata do segundo 60, sem carregar outro arquivo.
const Trilha = (() => {
  const bpm = 128;
  const pulso = 60 / bpm;
  const taxa = 32000;

  // Cada grupo traz a nota do baixo e as três vozes do acompanhamento.
  const acordes = [
    [38, 54, 59, 64], [40, 55, 59, 62], [42, 57, 61, 64], [45, 55, 59, 62],
    [38, 54, 59, 64], [37, 52, 57, 59], [35, 54, 57, 62], [31, 54, 59, 62],
    [40, 55, 59, 62], [45, 55, 59, 61], [42, 57, 61, 64], [35, 54, 57, 62],
    [31, 54, 59, 62], [33, 52, 55, 61], [35, 54, 57, 62], [45, 55, 59, 64],
    [38, 54, 59, 64], [37, 52, 57, 59], [35, 54, 57, 62], [31, 54, 59, 62],
    [40, 55, 59, 62], [45, 55, 59, 61], [42, 57, 61, 64], [35, 54, 57, 62],
    [31, 54, 59, 62], [40, 55, 59, 62], [42, 57, 61, 64], [35, 54, 57, 62],
    [31, 54, 59, 62], [45, 55, 59, 61], [38, 54, 57, 64], [38, 54, 59, 62],
  ];

  // Oito colcheias por compasso. Zero deixa um espaço entre as notas.
  const melodia = [
    [0, 0, 0, 0, 0, 69, 74, 0], [0, 76, 0, 71, 0, 0, 0, 0],
    [0, 0, 69, 73, 76, 0, 0, 0], [79, 0, 76, 74, 0, 0, 69, 71],
    [78, 0, 0, 76, 74, 0, 69, 0], [71, 73, 0, 69, 0, 64, 0, 0],
    [66, 0, 71, 0, 74, 78, 0, 76], [0, 74, 71, 0, 0, 0, 69, 0],
    [67, 0, 0, 71, 76, 0, 74, 0], [73, 0, 71, 0, 69, 0, 64, 67],
    [69, 0, 73, 76, 0, 0, 78, 0], [74, 0, 0, 71, 0, 0, 0, 0],
    [0, 71, 74, 0, 0, 78, 0, 0], [0, 69, 73, 0, 0, 76, 0, 0],
    [0, 66, 71, 0, 74, 0, 69, 0], [71, 0, 0, 0, 0, 64, 69, 73],
    [78, 0, 0, 76, 74, 0, 81, 0], [76, 73, 0, 69, 0, 71, 0, 0],
    [66, 0, 71, 0, 74, 78, 0, 81], [0, 79, 78, 0, 0, 74, 71, 0],
    [67, 0, 0, 71, 76, 0, 79, 0], [76, 0, 73, 0, 69, 0, 71, 73],
    [76, 0, 73, 69, 0, 0, 66, 0], [71, 0, 0, 74, 0, 0, 78, 0],
    [79, 0, 78, 74, 0, 71, 0, 0], [76, 0, 74, 71, 0, 67, 0, 0],
    [69, 0, 0, 73, 76, 0, 78, 0], [81, 0, 0, 78, 74, 0, 71, 0],
    [0, 67, 71, 74, 0, 78, 0, 76], [73, 0, 69, 0, 71, 73, 76, 0],
    [78, 0, 0, 76, 0, 74, 69, 0], [74, 0, 0, 0, 0, 0, 0, 0]
  ];

  // Um mesmo sintetizador para os temas do menu e da partida.
  function sintetizador(amostras, pulso, circular = false) {
    const L = amostras.getChannelData(0);
    const R = amostras.getChannelData(1);
    const tamanho = 4096;
    function timbre(harmonicos) {
      const ciclo = new Float32Array(tamanho);
      let pico = 0;
      for (let k = 0; k < tamanho; k++) {
        const angulo = 2 * Math.PI * k / tamanho;
        for (let i = 1; i < harmonicos.length; i++) {
          ciclo[k] += harmonicos[i] * Math.sin(i * angulo);
        }
        pico = Math.max(pico, Math.abs(ciclo[k]));
      }
      return ciclo.map(x => x / pico);
    }
    const vidro = timbre([0, 1, 0.16, 0.07, 0.13, 0.025, 0.04]);
    const madeira = timbre([0, 1, 0.23, 0.07, 0.01]);
    const grave = timbre([0, 1, 0.34, 0.15, 0.05]);
    const esquerda = -0.38, direita = 0.38, solo = -0.08;
    const atraso = Math.round(taxa * pulso * 0.75);

    function nota(inicio, midi, tempo, volume, onda, pan = 0, ataque = 0.008, bumbo = false) {
      const primeiro = Math.round(inicio * taxa);
      const duracao = Math.round(tempo * taxa);
      const total = circular ? duracao : Math.min(duracao, L.length - primeiro);
      const subida = Math.round(ataque * taxa);
      const queda = (0.0001 / volume) ** (1 / (total - subida));
      const l = Math.cos((pan + 1) * Math.PI / 4);
      const r = Math.sin((pan + 1) * Math.PI / 4);
      const freq = bumbo ? 119 : 440 * 2 ** ((midi - 69) / 12);
      let passo = freq * tamanho / taxa;
      const deslize = (48 / 119) ** (1 / (taxa * 0.085));
      let fase = 0, ganho = 0;
      for (let k = 0; k < total; k++) {
        ganho = k <= subida ? volume * k / subida : ganho * queda;
        // No menu, as notas que atravessam o último compasso caem no começo do ciclo.
        const i = primeiro + k < L.length ? primeiro + k : primeiro + k - L.length;
        const som = onda[Math.floor(fase)] * ganho;
        L[i] += som * l;
        R[i] += som * r;
        if (pan === solo && (circular || i + atraso < L.length)) {
          const eco = (i + atraso) % L.length;
          L[eco] += som * 0.07;
          R[eco] += som * 0.16;
        }
        fase += passo;
        if (fase >= tamanho) fase -= tamanho;
        if (bumbo && k < 0.085 * taxa) passo *= deslize;
      }
    }

    function batida(inicio, forte) {
      nota(inicio, 47, 0.24, forte ? 0.082 : 0.052, madeira, 0, 0.008, true);
    }

    return { timbre, nota, batida, vidro, madeira, grave, esquerda, direita, solo };
  }

  // Enseada. Dezesseis compassos em 4/4, com colcheias levemente atrasadas.
  async function comporMenu(avancar) {
    const pulso = 60 / 96;
    // Cada linha traz baixo, três vozes do teclado e a frase dos sinos.
    const frases = [
      [38,54,61,64, [78,0,0,74,0,69,71,0]],
      [35,54,57,62, [73,0,0,0,71,0,0,66]],
      [40,55,59,66, [0,67,71,0,76,0,74,0]],
      [33,55,61,66, [0,73,0,69,0,0,0,0]],
      [42,52,57,61, [76,0,73,0,0,69,0,68]],
      [35,54,57,62, [71,0,74,0,78,0,76,0]],
      [31,54,59,62, [0,74,0,71,0,69,67,0]],
      [33,55,59,64, [69,0,0,0,0,0,73,76]],
      [31,54,59,62, [81,0,0,78,0,74,0,71]],
      [42,54,57,64, [0,69,0,73,76,0,0,0]],
      [40,55,59,62, [74,0,71,0,0,67,69,0]],
      [33,55,61,64, [0,73,76,0,0,0,0,0]],
      [35,54,57,62, [78,0,0,74,0,69,71,0]],
      [42,52,57,61, [73,0,0,69,0,68,66,0]],
      [31,54,59,62, [0,67,71,0,74,0,76,0]],
      [33,55,61,66, [0,69,0,0,0,0,0,76]]
    ];
    const amostras = new AudioBuffer({
      numberOfChannels: 2, length: Math.round(taxa * 4 * pulso * frases.length), sampleRate: taxa
    });
    const { timbre, nota, madeira, grave, esquerda, direita, solo } = sintetizador(amostras, pulso, true);
    const piano = timbre([0,1,.30,.09,.04,.015]);
    const sino = timbre([0,1,.06,.04,.21,.015,.023,.05]);
    for (const [i,[baixo,a,b,d,frase]] of frases.entries()) {
      const quando = k => (4*i + k/2 + (k%2)*.055)*pulso;
      nota(quando(0), baixo, 1.8, .058, grave, 0, .04);
      nota(quando(5), baixo+12, .85, .032, madeira, 0, .022);
      for (const [k, tom] of [a,b,d].entries()) {
        nota(quando(0) + k*.036, tom, 3.6, .023, piano, esquerda, .082);
        nota(quando(2 + 2*k), tom+12, 1.28, .017, madeira, direita, .012);
      }
      frase.forEach((tom, k) => {
        if (!tom) return;
        nota(quando(k), tom, frase[k+1] ? .71 : 1.65, k%2 ? .043 : .054, sino, solo, .016);
      });
      if (i >= 4 && i < 12) {
        for (const k of [3,6]) nota(quando(k), 81, .095, .012, madeira, direita, .003);
      }
      if (avancar && i%2 === 1) await avancar((i+1)/frases.length);
    }
    return amostras;
  }

  async function compor(avancar) {
    const compassosChefe = 36;
    const total = acordes.length + compassosChefe;
    const troca = acordes.length * 4 * pulso;
    const compassoChefe = 4 * 60 / 144;
    const duracao = troca + compassosChefe * compassoChefe;
    const c = new OfflineAudioContext(2, Math.round(taxa * duracao), taxa);
    const saida = c.createGain();
    saida.gain.setValueAtTime(1, troca - 0.32);
    saida.gain.linearRampToValueAtTime(0.04, troca - 0.01);
    saida.gain.linearRampToValueAtTime(1, troca + 0.02);
    saida.gain.setValueAtTime(1, duracao - 0.9);
    saida.gain.linearRampToValueAtTime(0, duracao - 0.02);
    saida.connect(c.destination);

    // Cada timbre ocupa um ciclo pequeno. Misturamos só os trechos que
    // contêm som, em vez de manter milhares de osciladores em silêncio.
    const amostras = c.createBuffer(2, c.length, taxa);
    const { timbre, nota, batida, vidro, madeira, grave, esquerda, direita, solo } = sintetizador(amostras, pulso);

    for (const [i, [baixo, a, b, d]] of acordes.entries()) {
      const inicio = i * 4 * pulso;
      const calmo = i < 4 || (i >= 12 && i < 16);
      const fim = i === acordes.length - 1;
      const colcheia = k => inicio + pulso * (k / 2 + (k % 2 ? 0.044 : 0));

      nota(inicio, baixo, fim ? 1.7 : 0.72, 0.073, grave);
      if (!fim) {
        nota(colcheia(4), baixo + 12, 0.49, 0.048, grave);
        if (!calmo) nota(colcheia(7), baixo + 7, 0.25, 0.032, grave);
      }
      [a, b, d].forEach((tom, k) => {
        nota(inicio + k * 0.028, tom, 1.55, 0.018, madeira, esquerda, 0.05);
        if (!fim) nota(colcheia(3 + k * 2), tom + 12, 0.48, 0.018, vidro, direita);
      });
      melodia[i].forEach((tom, k) => {
        if (!tom) return;
        const tempo = fim ? 1.58 : melodia[i][k + 1] ? 0.4 : 0.83;
        nota(colcheia(k), tom, tempo, 0.083, vidro, solo);
      });
      if (!calmo && !fim) {
        batida(inicio, true);
        batida(colcheia(4), false);
        for (const k of [2, 6]) {
          nota(colcheia(k), 79, 0.072, 0.027, madeira, direita, 0.002);
          nota(colcheia(k) + 0.009, 86, 0.047, 0.02, vidro, esquerda, 0.001);
        }
      }
      if (avancar) await avancar((i + 1) / total);
    }
    // Abismo. Baixo pulsante em ré menor, percussão e duas vozes em resposta.
    const baixoChefe = timbre([0, 1, 0.46, 0.42, 0.16, 0.15, 0.06, 0.04]);
    const metal = timbre([0, 1, 0.11, 0.36, 0.07, 0.16, 0.02, 0.1]);
    const bases = [
      [38, 53, 57], [38, 53, 60], [34, 53, 62], [33, 52, 61],
      [31, 50, 58], [34, 53, 62], [36, 52, 55], [33, 55, 61]
    ];
    const chamada = [
      [62, 0, 69, 0, 65, 64, 0, 62], [0, 57, 60, 62, 0, 65, 0, 0],
      [58, 0, 65, 0, 70, 0, 69, 65], [64, 0, 61, 0, 0, 57, 60, 61],
      [62, 0, 67, 70, 0, 69, 67, 0], [65, 0, 0, 62, 58, 0, 60, 62],
      [67, 0, 64, 0, 60, 64, 67, 0], [69, 0, 0, 67, 64, 61, 0, 57]
    ];
    const passo = compassoChefe / 8;
    for (let i = 0; i < compassosChefe; i++) {
      const inicio = troca + i * compassoChefe;
      const indice = i === compassosChefe - 1 ? 0 : i % 8;
      const [baixo, a, b] = bases[indice];
      const forte = i >= 24;
      const final = i === compassosChefe - 1;
      for (const tom of [a, b]) nota(inicio, tom, 1.6, 0.037, metal, esquerda, 0.052);
      for (let k = 0; k < 8; k++) {
        const quando = inicio + k * passo;
        if (final && k > 0) break;
        const acento = k === 0 || k === 3 || k === 6;
        nota(quando, baixo + (acento ? 0 : 12), final ? 1.4 : 0.34,
          acento ? 0.089 : 0.048, baixoChefe);
        if (k === 0 || k === 4 || (forte && k === 3)) batida(quando, true);
        if (k === 2 || k === 6) {
          nota(quando, 50, 0.18, 0.062, metal, direita);
          nota(quando + 0.015, 74, 0.085, 0.023, vidro, esquerda);
        }
        const tom = chamada[indice][k];
        if (tom && i >= 2) {
          const oitava = i >= 8 && i < 16 || forte ? 12 : 0;
          nota(quando, tom + oitava, final ? 1.5 : 0.49, 0.067, metal, solo);
          if (forte) nota(quando, tom, 0.38, 0.028, vidro, direita);
        }
        if ((forte || i % 4 === 3) && k % 2 === 1) {
          nota(quando + passo / 2, b + 12, 0.16, 0.025, vidro, direita);
        }
      }
      if (avancar) await avancar((acordes.length + i + 1) / total);
    }
    const mistura = c.createBufferSource();
    mistura.buffer = amostras;
    mistura.connect(saida);
    mistura.start();
    return c.startRendering();
  }

  function tocar(contexto, faixa, posicao, menu = false, destino = contexto.destination) {
    const fonte = contexto.createBufferSource();
    const ganho = contexto.createGain();
    fonte.buffer = faixa;
    fonte.loop = true;
    fonte.connect(ganho).connect(destino);
    ganho.gain.setValueAtTime(0, contexto.currentTime);
    // O tema do menu tem menos energia que os temas da partida.
    ganho.gain.linearRampToValueAtTime(menu ? 1.44 : 1.23, contexto.currentTime + (menu ? 0.4 : 0.05));
    fonte.start(0, posicao % faixa.duration);
    return () => {
      const agora = contexto.currentTime;
      const nivel = ganho.gain.value;
      ganho.gain.cancelScheduledValues(agora);
      ganho.gain.setValueAtTime(nivel, agora);
      ganho.gain.setTargetAtTime(0, agora, menu ? 0.045 : 0.008);
      fonte.stop(agora + (menu ? 0.24 : 0.05));
    };
  }
  return { compor, comporMenu, tocar };
})();
