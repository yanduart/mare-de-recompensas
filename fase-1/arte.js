// Os sprites são desenhados em uma grade pequena e ampliados sem suavização.
const Arte = (() => {
  const tinta = '#071d42';
  function figura(w, h, pintar) {
    const tela = document.createElement('canvas');
    tela.width = w;
    tela.height = h;
    const ctx = tela.getContext('2d');
    function bloco(x, y, l, a, cor) {
      ctx.fillStyle = cor;
      ctx.fillRect(x, y, l, a);
    }
    function oval(x, y, rx, ry, cor) {
      for (let k = -ry; k <= ry; k++) {
        const r = Math.round(rx * Math.sqrt(1 - (k / (ry + 0.2)) ** 2));
        bloco(x - r, y + k, 2 * r + 1, 1, cor);
      }
    }
    pintar(bloco, oval, ctx);
    return tela;
  }

  function submarino(helice) {
    return figura(49, 32, (b, o) => {
      const sol = '#ffce32', luz = '#fff290', ouro = '#f99716', fogo = '#e55b1d';
      // Periscópio, estabilizador e propulsor.
      b(21, 1, 5, 9, tinta);
      b(22, 0, 8, 5, tinta);
      b(22, 2, 3, 6, '#ef4d3c');
      b(23, 1, 6, 3, '#ff7050');
      b(22, 4, 3, 2, '#fff6cd');
      b(28, 0, 3, 5, tinta);
      b(29, 1, 1, 3, '#61e6fa');
      b(17, 7, 14, 5, tinta);
      b(19, 6, 10, 3, tinta);
      b(19, 7, 9, 2, sol);
      b(18, 8, 12, 2, ouro);
      for (let i = 0; i < 6; i++) {
        b(7 + i, 9 + i, 6 + i, 18 - 2 * i, tinta);
        b(8 + i, 10 + i, 4 + i, 16 - 2 * i, i < 3 ? '#ff5a3c' : '#bd3043');
      }
      b(8, 10, 4, 1, '#ffb052');
      b(3, 15, 12, 6, tinta);
      b(4, 16, 8, 3, '#526c8c');
      b(5, 16, 6, 1, '#95dbe1');
      o(3, 18, 2, helice, tinta);
      o(3, 18, 1, helice - 1, '#bcede3');
      o(3, 18, 3, 2, tinta);
      o(3, 18, 2, 1, ouro);
      // Casco em camadas com reflexo na parte superior.
      o(27, 19, 18, 12, tinta);
      o(27, 19, 17, 11, fogo);
      o(27, 18, 17, 10, ouro);
      o(27, 17, 16, 9, sol);
      o(27, 14, 14, 5, '#ffdc43');
      b(18, 10, 11, 2, luz);
      b(15, 12, 4, 1, luz);
      b(13, 14, 2, 2, '#fffcc8');
      b(20, 28, 12, 1, '#be4726');
      for (const x of [16, 20, 24, 28, 32, 36]) b(x, 26, 1, 1, '#a84924');
      for (const x of [15, 18]) {
        b(x, 18, 2, 5, '#da6815');
        b(x, 18, 1, 4, '#623b36');
      }
      b(42, 16, 5, 7, tinta);
      b(43, 17, 4, 5, '#c8672d');
      b(45, 16, 4, 7, tinta);
      b(46, 17, 2, 5, '#fffbd2');
      // Vigia.
      o(32, 18, 9, 9, tinta);
      o(32, 18, 8, 8, '#497394');
      o(32, 17, 8, 7, '#c2f5e8');
      o(32, 18, 7, 7, tinta);
      o(32, 18, 6, 6, '#1267bb');
      o(32, 17, 6, 5, '#21bded');
      o(32, 16, 5, 4, '#4be9f6');
      b(28, 15, 2, 2, '#f7fff4');
      b(30, 14, 2, 1, '#f7fff4');
      b(30, 18, 2, 3, tinta);
      b(35, 18, 2, 3, tinta);
      b(32, 21, 2, 1, tinta);
      b(27, 21, 2, 1, '#ff9b99');
      b(37, 21, 1, 1, '#ff9b99');
      b(31, 25, 3, 1, '#559fc9');
    });
  }

  function aguaViva(quadro) {
    return figura(29, 31, (b, o, ctx) => {
      const borda = '#281651';
      for (let i = -2; i <= 2; i++) {
        const fim = 27 + i % 2 + (i === 0 ? 2 : -1);
        for (let k = fim; k >= 13; k--) {
          const x = 14 + i * 5 + Math.round(1.55 * Math.sin(k * 0.54 + i + quadro * Math.PI / 4));
          b(x - 2, k, 5, 1, borda);
          b(x - 1, k, 3, 1, k > fim - 3 ? '#ff97db' : '#b45aff');
          b(x - 1, k, 1, 1, '#ff9af1');
        }
      }
      const y = 13 + Math.round(Math.cos(quadro * Math.PI / 4));
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, 29, y + 5);
      ctx.clip();
      o(14, y, 13, 12, borda);
      o(14, y, 12, 11, '#7937c8');
      o(14, y - 2, 12, 9, '#cf52fa');
      o(14, y - 4, 10, 7, '#fa77ec');
      o(13, y - 6, 8, 4, '#ff9fe4');
      ctx.restore();
      for (let i = 0; i < 5; i++) {
        const x = 4 + i * 5;
        o(x, y + 4, 4, 3, borda);
        o(x, y + 4, 3, 2, '#b44cec');
        b(x - 1, y + 5, 3, 1, '#ed7dfa');
      }
      b(3, y + 1, 23, 3, '#cb51f8');
      b(7, y - 6, 3, 2, '#fff3fa');
      b(9, y - 8, 4, 2, '#fff3fa');
      b(18, y - 6, 2, 2, '#ffe1f5');
      b(21, y - 4, 2, 2, '#ffa3fb');
      for (const x of [7, 16]) {
        b(x, y - 1, 3, 4, borda);
        b(x, y - 1, 1, 1, '#fff');
      }
      b(4, y + 2, 2, 1, '#ff87b8');
      b(20, y + 2, 2, 1, '#ff87b8');
      b(12, y + 2, 2, 1, borda);
    });
  }

  function peixeEspada(quadro) {
    return figura(49, 23, (b, o) => {
      const rubi = '#b82f4b', coral = '#ff593b', ouro = '#ffb632', luz = '#fff3bf';
      const cauda = [0, -2, 0, 2][quadro];
      for (let i = 0; i < 13; i++) {
        const centro = 11 + Math.round(cauda * i / 12);
        const ponta = Math.floor(i * 0.68);
        const recorte = Math.max(0, 2 * (i - 8));
        for (let d = -ponta - 1; d <= ponta + 1; d++) {
          const r = Math.abs(d);
          if (r < recorte - 1) continue;
          const borda = i === 12 || r > ponta || r < recorte;
          b(36 + i, centro + d, 1, 1, borda ? tinta : i > 8 ? ouro : coral);
        }
      }
      for (let i = 0; i < 8; i++) {
        b(28 - i, i, i + 6, 1, tinta);
        if (i > 0) b(29 - i, i, i + 4, 1, i < 4 ? ouro : coral);
        b(22 + i, 15 + i, 8 - i, 1, tinta);
        if (i < 6) b(23 + i, 15 + i, 6 - i, 1, rubi);
      }
      o(25, 11, 14, 7, tinta);
      o(25, 11, 13, 6, rubi);
      o(25, 10, 12, 5, coral);
      o(22, 8, 7, 3, '#ff8540');
      b(19, 6, 6, 1, '#ffda73');
      o(23, 14, 9, 2, luz);
      b(14, 13, 16, 1, '#fff');
      b(15, 12, 6, 1, tinta);
      b(0, 10, 15, 3, tinta);
      b(7, 9, 8, 1, tinta);
      b(3, 11, 11, 1, '#b9eaff');
      b(9, 10, 6, 1, '#fff');
      o(20, 10, 3, 3, tinta);
      o(20, 10, 2, 2, '#fff');
      b(18, 9, 3, 3, tinta);
      b(18, 9, 1, 1, '#fff');
      b(16, 8, 4, 1, tinta);
      b(20, 7, 3, 1, tinta);
      for (const x of [28, 32]) {
        b(x, 7, 2, 3, rubi);
        b(x - 1, 10, 2, 2, rubi);
      }
      b(25, 12, 8, 2, tinta);
      b(26, 13, 6, 2, ouro);
      b(28, 15, 4, 1, tinta);
    });
  }

  const moeda = figura(17, 17, (b, o) => {
    o(8, 8, 8, 8, '#773814');
    o(8, 8, 7, 7, '#ffad11');
    o(8, 7, 7, 6, '#fff16a');
    o(8, 8, 5, 5, '#d9680d');
    o(8, 9, 5, 4, '#ffb413');
    for (let k = -4; k <= 4; k++) {
      const r = Math.floor((4 - Math.abs(k)) * 0.72);
      b(8 - r, 8 + k, 1 + r * 2, 1, k < 1 ? '#ffffae' : '#ffe550');
    }
    b(3, 3, 4, 2, '#fffcd4');
    b(2, 5, 2, 2, '#fffcd4');
    b(6, 14, 6, 1, '#f58711');
  });

  const coracao = figura(13, 12, (b, o, ctx) => {
    for (const [y, x] of [2, 1, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6].entries()) {
      b(x, y, 13 - x * 2, 1, tinta);
      if (y > 0 && y < 11) b(x + 1, y, 11 - x * 2, 1, y > 6 ? '#e22b4f' : '#ff5260');
    }
    ctx.clearRect(5, 0, 3, 1);
    b(5, 1, 3, 1, tinta);
    b(6, 2, 1, 1, tinta);
    b(2, 3, 2, 2, '#ffd7bc');
  });

  // Letras próprias para o letreiro de abertura.
  const letras = {
    M: ['1100011','1110111','1111111','1101011','1100011','1100011','1100011'],
    A: ['011110','110011','110011','111111','110011','110011','110011'],
    R: ['111110','110011','110011','111110','111100','110110','110011'],
    E: ['11111','11000','11000','11110','11000','11000','11111'],
    D: ['111110','110011','110011','110011','110011','110011','111110'],
    O: ['011110','110011','110011','110011','110011','110011','011110'],
    C: ['011110','110011','110000','110000','110000','110011','011110'],
    P: ['111110','110011','110011','111110','110000','110000','110000'],
    N: ['1100011','1110011','1111011','1101111','1100111','1100011','1100011'],
    S: ['011111','110000','110000','011110','000011','000011','111110'],
    ' ': ['00']
  };

  letras.É = letras.E;
  function titulo(canvas) {
    const ctx = canvas.getContext('2d');
    function linha(texto, size, y, cores) {
      const largura = [...texto].reduce((s, l) => s + letras[l][0].length + 1, -1) * size;
      let x = Math.round((canvas.width - largura) / 2);
      const base = new Path2D();
      for (const letra of texto) {
        letras[letra].forEach((fila, j) => {
          for (let i = 0; i < fila.length; i++) {
            if (fila[i] === '1') base.rect(x + i * size, y + j * size, size, size);
          }
        });
        if (letra === 'É') {
          base.rect(x + 2 * size, y - 1.5 * size, size * 2, size);
          base.rect(x + 3 * size, y - 2 * size, size * 2, size);
        }
        x += (letras[letra][0].length + 1) * size;
      }
      ctx.save();
      ctx.translate(0, size * 0.75);
      ctx.strokeStyle = '#09224b';
      ctx.lineWidth = size * 1.05;
      ctx.stroke(base);
      ctx.fillStyle = '#09224b';
      ctx.fill(base);
      ctx.restore();
      ctx.strokeStyle = '#09224b';
      ctx.lineWidth = size;
      ctx.stroke(base);
      for (let k = 0; k < 3; k++) {
        ctx.save();
        ctx.translate(0, size * (2 - k) * 0.25);
        ctx.fillStyle = cores[k];
        ctx.fill(base);
        ctx.restore();
      }
      ctx.save();
      ctx.clip(base);
      ctx.fillStyle = cores[3];
      ctx.fillRect(0, y + 3.5 * size, canvas.width, size * 4);
      ctx.fillStyle = cores[4];
      ctx.fillRect(0, y, canvas.width, size * 0.35);
      ctx.restore();
    }
    linha('MARÉ DE', 9, 24, ['#1675ad', '#76daef', '#fffef0', '#ccf6ff', '#ffffff']);
    ctx.save();
    ctx.scale(1,1.45);
    linha('RECOMPENSAS', 8, 70, ['#b74516', '#f08111', '#ffe545', '#ffbf1c', '#fffca7']);
    ctx.restore();
  }

  const espadas = [0, 1, 2, 3].map(peixeEspada);
  const subs = [8, 5, 2, 5].map(submarino);
  const aguas = Array.from({ length: 8 }, (_, k) => aguaViva(k));

  function exibir(c, sprite, x, y, zoom = 1, lado = 1, giro = 0) {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    c.scale(lado * zoom, zoom);
    c.rotate(giro);
    c.drawImage(sprite, -Math.floor(sprite.width / 2), -Math.floor(sprite.height / 2));
    c.restore();
  }

  function brilho(c, x, y, raio, cor) {
    const grad = c.createRadialGradient(x, y, 0, x, y, raio);
    grad.addColorStop(0, cor);
    grad.addColorStop(1, 'transparent');
    c.fillStyle = grad;
    c.fillRect(x - raio, y - raio, 2 * raio, 2 * raio);
  }

  function estrela(c, x, y, r) {
    c.fillStyle = '#ffffdc';
    x = Math.round(x);
    y = Math.round(y);
    c.fillRect(x - r, y, 2 * r + 1, 1);
    c.fillRect(x, y - r, 1, 2 * r + 1);
    if (r > 2) c.fillRect(x - 1, y - 1, 3, 3);
  }

  function tesouro(c, x, y, tempo, zoom = 1) {
    brilho(c, x, y, 18 * zoom, '#ffdc4455');
    exibir(c, moeda, x, y, zoom);
    if (Math.sin(tempo * 3) > 0.2) estrela(c, x - 5 * zoom, y - 5 * zoom, 3);
  }
  return { titulo, subs, aguas, espadas, moeda, coracao, exibir, brilho, estrela, tesouro };
})();
