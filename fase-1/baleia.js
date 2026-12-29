// Leviatã. O nado e a caudada usam poses diferentes da mesma baleia.
const Baleia = (() => {
  const quadros = [];
  const tinta = '#100d2e';

  function criarQuadro(indice) {
    const tela = document.createElement('canvas');
    tela.width = 160;
    tela.height = 104;
    const c = tela.getContext('2d');
    const golpe = indice >= 32;
    const fase = 2 * Math.PI * indice / 32;
    const cauda = golpe ? 24 + (indice - 32) * 2 : 46 + Math.round(16 * Math.sin(fase));
    const dorso = golpe ? 41 + 0.4 * (cauda - 46) : 43 + Math.round(7 * Math.sin(fase + 0.8));

    function pintar(caminho, cor, borda = 0) {
      const forma = new Path2D(caminho);
      c.fillStyle = cor;
      c.fill(forma);
      if (borda) {
        c.strokeStyle = tinta;
        c.lineWidth = borda;
        c.lineJoin = 'round';
        c.stroke(forma);
      }
      return forma;
    }
    function ponto(x, y, w, h, cor) {
      c.fillStyle = cor;
      c.fillRect(x, y, w, h);
    }
    function curva(comando, cor) {
      c.strokeStyle = cor;
      c.lineWidth = 1.2;
      c.stroke(new Path2D(comando));
    }

    // Nadadeira do lado oposto e barbatana dorsal.
    pintar('M46 67 Q43 82 24 86 Q27 79 31 67Z', '#281849', 2);
    pintar('M73 31 Q88 21 96 24 Q91 27 94 37Z', '#713784', 2);

    // Cristas serrilhadas e cicatrizes luminosas.
    for (const [x, y, h] of [[43, 21, 10], [55, 23, 13], [69, 28, 15], [85, 34, 19], [99, 40, 11]]) {
      pintar('M' + (x - 6) + ' ' + y + ' l12 -' + h + ' -1 ' + (h + 7) + 'Z', '#5e215a', 2);
      pintar('M' + (x - 4) + ' ' + y + ' l9 -' + (h - 3) + ' -3 9Z', '#ff4d69');
    }

    // A onda chega à ponta da cauda depois de passar pelo dorso.
    c.save();
    c.translate(133, cauda);
    c.rotate(golpe ? (cauda - 46) * 0.016 : Math.cos(fase) * 0.28);
    pintar('M-5 5 Q-16 -5 -15 -22 Q-3 -22 2 -7 Q12 -17 25 -12 Q20 2 1 5Z', '#4b2967', 2);
    pintar('M-14 -21 Q-3 -19 1 -6 Q-8 -10 -14 -21 M3 -6 Q11 -14 23 -12 L19 -9 Q12 -9 3 -6', '#ff5b61');
    pintar('M-6 1 Q2 0 18 -4 Q12 3 0 4Z', '#34163e');
    c.restore();

    const tronco = 'M4 55 Q2 32 24 23 Q53 10 84 30 ' +
      'C105 ' + (dorso - 8) + ' 116 ' + (cauda + 4) + ' 131 ' + (cauda - 3) +
      ' L136 ' + (cauda + 3) + ' C119 ' + (cauda + 18) + ' 105 ' + dorso +
      ' 84 63 Q65 82 31 77 Q9 73 4 55Z';
    const corpo = pintar(tronco, '#372263');
    c.save();
    c.clip(corpo);
    pintar('M0 13 H110 L129 46 Q98 35 74 49 Q31 69 0 48Z', '#474297');
    pintar('M-2 43 Q35 12 84 31 L82 7 H0Z', '#776ad4');
    pintar('M2 65 Q32 78 68 60 Q105 43 129 49 L122 85 H8Z', '#201348');
    pintar('M4 55 Q16 65 45 57 Q78 49 95 55 Q98 80 27 83 L1 71Z', '#8774af');
    pintar('M5 57 Q25 67 45 59 Q36 72 11 68Z', '#c89bcc');
    pintar('M12 72 Q63 81 88 53 L100 80 L15 91Z','#50387f');
    for (let i = 0; i < 8; i++) {
      const x = 11 + i * 6;
      const y = 62 - Math.abs(3 - i);
      curva('M' + x + ' ' + y + ' q1 12 14 21', '#362457');
    }
    pintar('M4 52 Q22 55 47 50 Q35 69 13 65 Q7 61 4 52Z', '#3a102b', 1.5);
    pintar('M14 62 Q28 58 38 58 Q28 66 14 62Z', '#ed3d60');
    for (const [x,y,h] of [[7,54,5],[12,54,8],[18,54,5],[24,54,6],[30,53,4],[36,52,4]]) {
      pintar('M' + x + ' ' + y + ' l5 0 -3 ' + h + 'Z', '#fff2cd');
    }
    c.restore();
    c.lineWidth = 2;
    c.strokeStyle = tinta;
    c.stroke(corpo);

    // Reflexos, pintas claras e olho.
    pintar('M14 34 Q26 19 51 21 Q26 24 14 34Z', '#bcabff');
    for (const [x, y, r] of [[11,40,2],[16,37,1],[20,37,2],[26,33,1],[55,27,2],
        [63,30,1],[69,31,2],[78,38,1],[84,36,2],[89,40,1],[93,39,1],[98,42,1]]) {
      ponto(x, y, 2 * r, r, '#9982f5');
    }
    // Olho em brasa, sobrancelha e três riscos na lateral.
    pintar('M29 34 L40 39 L55 30 L48 44 Q35 51 29 34Z', tinta, 1.5);
    pintar('M33 38 L41 41 L51 34 Q43 51 33 38Z', '#ff293f');
    pintar('M36 40 L41 42 L47 39 Q42 47 36 40Z', '#ffe063');
    ponto(39, 41, 3, 2, '#fffbea');
    pintar('M26 30 L39 36 L54 26 L40 41Z', '#150e32');
    for (let i = 0; i < 3; i++) {
      const x = 55 + i * 8;
      pintar('M' + x + ' 47 l6 -12 1 6 -2 5 -1 6Z', '#131434');
      curva('M' + (x + 1) + ' 48 l5 -10', '#ff526a');
    }

    // Nadadeira peitoral longa com borda clara.
    c.save();
    c.translate(59, 54);
    c.rotate(0.19 * Math.sin(fase + 1.4));
    pintar('M0 0 Q13 0 25 11 Q35 20 40 32 Q21 33 7 17 Q1 12 0 0Z', '#261746', 2);
    pintar('M1 1 Q25 6 36 28 Q15 23 1 1Z', '#523785');
    pintar('M3 9 Q14 23 38 30 Q15 30 3 9Z', '#fa486a');
    ponto(16, 12, 3, 1, '#ff8667');
    ponto(22, 15, 2, 2, '#ff8667');
    ponto(26, 20, 3, 1, '#ff8667');
    c.restore();
    return tela;
  }

  function aviso(c, b, y) {
    const x = Math.round(b.frente);
    y = Math.round(y);
    const r = 30;
    c.fillStyle = '#fb254433';
    c.fillRect(0, y - r, x, r * 2);
    c.fillStyle = '#ff606a';
    for (const lado of [-1, 1]) {
      c.fillRect(0, y + r * lado, x, 1);
      for (let k = 0; k < x; k += 12) c.fillRect(k, y + (r - 2) * lado, 7, 1);
    }
    c.fillStyle = '#ffab7cb8';
    for (let i = x - 37 - Math.floor(b.carga * 64) % 32; i > 0; i -= 32) {
      for (let k = -4; k <= 4; k++) c.fillRect(i + Math.abs(k), y + k, 3, 1);
    }
    Arte.brilho(c, x - 10, y, 23, '#ff1c43');
    c.fillStyle = '#660f34';
    c.fillRect(x - 18, y - 11, 16, 22);
    c.fillStyle = '#ffe69e';
    c.fillRect(x - 12, y - 8, 4, 10);
    c.fillRect(x - 12, y + 4, 4, 4);
  }

  function onda(c, item) {
    if (item.aviso > 0) return;
    c.save();
    c.translate(Math.round(item.x), Math.round(item.y));
    Arte.brilho(c, 0, 0, 48, '#fc297de0');
    c.fillStyle = '#ff7244c0';
    for (let i = 0; i < 11; i++) {
      const d = (i * 11 + item.fase * 80) % 39;
      c.fillRect(7 + Math.round(d), Math.round(Math.sin(i * 5) * 24), 3 + i % 6, 1);
    }
    const crescente = new Path2D('M12 -31 Q-34 0 12 31 L5 18 L13 20 L1 4 L7 8 L3 -6 L11 -12 L5 -15Z');
    c.lineWidth = 3;
    c.strokeStyle = '#ff2558';
    c.stroke(crescente);
    c.fillStyle = '#ffad45';
    c.fill(crescente);
    c.fillStyle = '#fff6c6';
    c.fill(new Path2D('M8 -28 Q-28 0 8 28 Q-17 0 8 -28'));
    c.restore();
  }

  function quadro(indice) {
    return quadros[indice] ??= criarQuadro(indice);
  }

  function desenhar(c, b) {
    for (const y of b.alvos) aviso(c, b, y);
    const escala = b.largura / 160;
    // A cauda se ergue na preparação, golpeia a água e volta ao nado.
    let indice = Math.floor(b.idade * 22) % 32;
    const normal = 46 + 16 * Math.sin(indice * Math.PI / 16);
    const batida = Math.min(1, b.impacto / 0.15);
    const volta = Math.max(0, 1 - Math.max(0, b.impacto - 0.15) / 0.48);
    let cauda = normal;
    if (b.carga > 0) cauda += (24 - normal) * b.carga;
    else if (volta > 0) cauda += (24 + 52 * batida - normal) * volta;
    if (b.carga || volta) indice = 32 + Math.round((cauda - 24) / 2);
    const sprite = quadro(indice);
    const x = b.x + 53 * escala;
    const y = b.y + (cauda - 52) * escala;
    const forca = Math.max(b.carga, volta);
    Arte.brilho(c, b.x, b.y, b.largura * 0.72, '#e22f7199');
    if (forca) Arte.brilho(c, x, y, 13 + 54 * forca, '#ff3436');
    Arte.exibir(c, sprite, b.x, b.y, escala, 1, -0.055 * b.carga + 0.06 * volta);
    Arte.brilho(c, b.x - 40 * escala, b.y - 11 * escala, 10 + 18 * forca, '#ff353756');
    for (let i = 0; i < 12; i++) {
      const u = (b.idade * 0.72 + i / 12) % 1;
      Oceano.bolha(c, x + u * Math.sin(i * 3.7) * 39, y - u * 64, (i % 3 + 1) * escala * (1 - u));
    }
    if (b.carga > 0) {
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4 + b.idade * 4;
        const r = 8 + (1 - b.carga) * (24 + 4 * i);
        Arte.estrela(c, x + Math.cos(a) * r, y + Math.sin(a) * r, i % 3 + 1);
      }
    }
    if (b.impacto < 0.6) {
      c.save();
      c.globalAlpha = 1 - b.impacto / 0.6;
      c.strokeStyle = '#ffdb8b';
      c.lineWidth = 2;
      for (const raio of [74, 116]) {
        c.beginPath();
        c.arc(x, y, 6 + raio * b.impacto, 0, Math.PI * 2);
        c.stroke();
      }
      c.fillStyle = '#ffbd6a';
      for (let i = 0; i < 30; i++) {
        const r = (36 + i * 5) * b.impacto;
        c.fillRect(Math.round(x + Math.sin(i * 5) * r), Math.round(y + Math.cos(i * 5) * r), 3, 2);
      }
      c.restore();
    }
  }
  return { desenhar, onda, quadro };
})();
