// Altere estes valores para criar uma partida diferente.
const Regras = (() => {
  const config = {
    segundos: 120,
    inicioChefe: 60,
    vidas: 3,
    valorMoeda: 10,
    moedasPorEscudo: 5,
    imunidade: 1.8,
    velocidade: 175,
    primeiraEspada: 8,
    avisoEspada: 0.9,
    velocidadeEspada: 2.1
  };

  const perfis = {
    onda:        { ritmo: 1,   oscilacao: 0,  raioX: 25, raioY: 30 },
    moeda:       { ritmo: 3.5, oscilacao: 3,  raioX: 24, raioY: 19 },
    aguaViva:    { ritmo: 2.1, oscilacao: 14, raioX: 23, raioY: 18 },
    peixeEspada: { ritmo: 6,   oscilacao: 0,  raioX: 35, raioY: 15 }
  };
  // O peixe mais rápido percebe o perigo antes das águas-vivas.
  const fugaEspada = 4.9, fugaAguas = 3.7;

  function nova(largura, altura, sorteio = Math.random) {
    const jogo = {
      largura, altura, sorteio,
      tempo: config.segundos, pontos: 0, vidas: config.vidas,
      carga: 0, imune: 0, proxima: 1, onda: 0, fim: null,
      proximoEspada: config.primeiraEspada,
      baleia: null,
      sub: { x: largura * 0.2, y: altura * 0.5, vx: 0, vy: 0, lado: 1 },
      itens: []
    };
    const inicio = largura * 0.43;
    criarOnda(jogo, inicio);
    criarOnda(jogo, Math.max(inicio + 130, largura * 0.76));
    return jogo;
  }

  const limitar = (v, min, max) => Math.max(min, Math.min(max, v));

  function redimensionar(j, largura, altura) {
    const sx = largura / j.largura;
    const sy = altura / j.altura;
    j.sub.x *= sx;
    j.sub.y *= sy;
    for (const i of j.itens) {
      i.x = i.aviso > 0 ? largura + 24 : i.x * sx;
      i.y *= sy;
      i.base *= sy;
    }
    j.largura = largura;
    j.altura = altura;
    if (j.baleia) {
      const b = j.baleia;
      b.alvos = b.alvos.map(y => limitar(y * sy, 64, altura - 38));
      posicionarBaleia(j);
    }
  }

  function posicionarBaleia(j) {
    const b = j.baleia;
    b.largura = limitar(j.largura * 0.47, 150, 350);
    const entrada = Math.max(0, 1 - b.idade / 1.7) ** 2;
    const recuo = 6 * Math.sin(b.idade * 1.8) - 10 * Math.exp(-5 * b.impacto);
    b.x = j.largura - b.largura / 2 - 13 + b.largura * entrada + recuo;
    b.y = j.altura * (0.52 + 0.105 * Math.sin(1.32 * b.idade));
    b.frente = b.x - b.largura * 0.47;
    j.sub.x = Math.min(j.sub.x, b.frente - 26);
  }

  // A mira é travada uma única vez. A baleia não persegue quem saiu da faixa.
  function prepararGolpe(j) {
    const b = j.baleia;
    const y = j.sub.y;
    const direcao = y < j.altura / 2 ? 1 : -1;
    b.alvos = [y];
    if (b.idade >= 40 || (b.idade >= 20 && b.golpes % 2)) {
      b.alvos.push(y + 96 * direcao);
      const oposto = y - 96 * direcao;
      if (b.idade >= 45 && b.golpes % 2 && oposto >= 64 && oposto <= j.altura - 38) {
        b.alvos.push(oposto);
      }
    }
    b.aviso = 1.35 - 0.4 * (1 - b.folego);
    b.disparo = b.idade + b.aviso;
  }

  function enfrentar(j, idade, eventos) {
    if (!j.baleia) {
      // As moedas que ainda estão à vista continuam valendo durante a entrada.
      j.itens = j.itens.filter(item => item.tipo === 'moeda');
      j.baleia = { alvos: [], golpes: 0, proximo: 2.3, ultimo: -10, moeda: 1.7 };
      eventos.push({ tipo: 'rugido' });
    }
    const b = j.baleia;
    b.idade = idade;
    b.folego = j.tempo / (config.segundos - config.inicioChefe);
    b.impacto = idade - b.ultimo;
    posicionarBaleia(j);

    if (idade >= b.proximo && !b.alvos.length && j.tempo > 2.3) {
      prepararGolpe(j);
      eventos.push({ tipo: 'preparo' });
    }
    b.carga = b.alvos.length ? limitar(1 - (b.disparo - idade) / b.aviso, 0, 1) : 0;
    if (b.alvos.length && idade >= b.disparo) {
      b.golpes++;
      b.ultimo = idade;
      b.impacto = b.carga = 0;
      for (const y of b.alvos) {
        j.itens.push({ tipo: 'onda', x: b.frente, y, base: y, fase: 0, aviso: 0.16 });
      }
      eventos.push({ tipo: 'cauda' });
      b.alvos = [];
      b.proximo = idade + 1.24 + 1.26 * b.folego;
    }
    // Moedas na metade do jogador permitem recuperar o escudo no confronto.
    if (idade >= b.moeda && j.tempo > 1.5) {
      const y = 82 + j.sorteio() * (j.altura - 147);
      for (let k = 0; k < 2; k++) {
        j.itens.push({ tipo: 'moeda', x: b.frente - 12 + 23 * k, y, base: y, fase: k });
      }
      b.moeda = idade + 2.9;
    }
  }

  // Cada onda tem uma trilha de moedas e pelo menos uma passagem segura.
  function criarOnda(j, x = j.largura + 24) {
    const primeira = j.onda === 0;
    const topo = 79;
    const fundo = j.altura - 55;
    const faixa = fundo - topo;
    const y = primeira ? j.sub.y : topo + j.sorteio() * faixa;
    const curva = y > j.altura / 2 ? -1 : 1;
    const moedas = primeira ? 3 : 2 + Math.floor(j.sorteio() * 3);
    for (let k = 0; k < moedas; k++) {
      const base = y + curva * Math.sin(Math.PI * k / (moedas - 1)) * 12;
      j.itens.push({ tipo: 'moeda', x: x + k * 24, y: base, base, fase: k * 0.6 });
    }

    const perigos = 1 + Number(j.onda >= 4) + Number(j.onda >= 13);
    const alturas = [y];
    for (let k = 0; k < perigos; k++) {
      for (let tentativa = 0; tentativa < 20; tentativa++) {
        const base = topo + j.sorteio() * faixa;
        if (alturas.some(h => Math.abs(h - base) < 59)) continue;
        alturas.push(base);
        j.itens.push({ tipo: 'aguaViva', x: x + 28 + j.sorteio() * 55,
          y: base, base, fase: j.sorteio() * Math.PI * 2 });
        break;
      }
    }
    j.onda++;
  }

  function mover(j, entrada, dt) {
    const p = j.sub;
    let dx = entrada.dx || 0;
    let dy = entrada.dy || 0;
    if (entrada.alvo) {
      dx = (entrada.alvo.x - p.x) / 22;
      dy = (entrada.alvo.y - p.y) / 22;
    }
    const escala = config.velocidade / Math.max(1, Math.hypot(dx, dy));
    const resposta = 1 - Math.exp(-16 * dt);
    p.vx += (dx * escala - p.vx) * resposta;
    p.vy += (dy * escala - p.vy) * resposta;
    if (Math.abs(p.vx) > 18) p.lado = Math.sign(p.vx);
    p.x = limitar(p.x + p.vx * dt, 24, j.largura - 24);
    p.y = limitar(p.y + p.vy * dt, 64, j.altura - (j.baleia ? 46 : 33));
  }

  function gerarOndas(j, progresso, velocidade, dt, falta) {
    if (falta <= fugaAguas) return;
    j.proxima -= dt;
    if (j.proxima <= 0) {
      criarOnda(j);
      j.proxima = Math.max(121 / velocidade, 2.05 - progresso * 0.75);
    }

    // A mira fica fixa desde o aviso para dar tempo de desviar.
    j.proximoEspada -= dt;
    if (j.proximoEspada <= 1e-8 && falta > fugaEspada + config.avisoEspada + .4) {
      const y = j.sub.y;
      j.itens.push({ tipo: 'peixeEspada', x: j.largura + 24, y, base: y,
        fase: 0, aviso: config.avisoEspada });
      j.proximoEspada = 7 - progresso * 2.5;
    }
  }

  function fugir(j, item, falta, velocidade, dt) {
    const espada = item.tipo === 'peixeEspada';
    // A reação se propaga da direita para a esquerda, com uma pequena
    // diferença entre animais da mesma fileira. A posição inicial é contínua.
    const atraso = .66 * limitar(1 - item.x / j.largura, 0, 1) + .32 * item.base / j.altura;
    if (!item.fuga && falta > (espada ? fugaEspada : fugaAguas - atraso)) return false;
    const u = item.fuga = Math.min(1, (item.fuga || 0) + dt / (espada ? 1.55 : 2.55));
    const impulso = Math.min(1, u * 3);
    item.x -= dt * (velocidade * (espada ? config.velocidadeEspada : 1)
      + j.largura * impulso * (espada ? .78 : .19));
    item.base -= dt * impulso * (espada ? 58 : 52 + 48 * u);
    item.fase += dt * perfis[item.tipo].ritmo * (1 + impulso);
    item.y = item.base + Math.sin(item.fase) * perfis[item.tipo].oscilacao;
    item.remover = u >= 1 || item.y < -28;
    return true;
  }

  // A interface usa os eventos para tocar sons e desenhar partículas.
  function passo(j, entrada, dt) {
    if (j.fim) return [];
    const eventos = [];
    j.tempo = j.tempo - dt < 1e-8 ? 0 : j.tempo - dt;
    j.imune = Math.max(0, j.imune - dt);
    mover(j, entrada, dt);

    const progresso = 1 - j.tempo / config.segundos;
    const velocidade = Math.min(94, j.largura * 0.21) * (1 + progresso * 0.78);
    const idade = config.segundos - j.tempo - config.inicioChefe;
    if (idade >= -1e-8) enfrentar(j, Math.max(0, idade), eventos);
    else gerarOndas(j, progresso, velocidade, dt, -idade);

    for (const item of j.itens) {
      if (item.aviso > 0) {
        item.aviso = Math.max(0, item.aviso - dt);
        continue;
      }
      // Quem já se afastou para o fundo não causa dano nem consome escudo.
      if (idade < 0 && item.tipo !== 'moeda' && fugir(j, item, -idade, velocidade, dt)) continue;
      const perfil = perfis[item.tipo];
      const fator = item.tipo === 'peixeEspada' ? config.velocidadeEspada : 1;
      let deslocamento = velocidade * fator;
      if (item.tipo === 'onda') deslocamento = j.largura * (0.55 + 0.19 * (1 - j.baleia.folego));
      if (j.baleia && item.tipo === 'moeda') deslocamento = Math.min(j.largura * 0.17, 108);
      item.x -= deslocamento * dt;
      item.fase += dt * perfil.ritmo;
      item.y = item.base + Math.sin(item.fase) * perfil.oscilacao;

      const dx = (item.x - j.sub.x) / perfil.raioX;
      const dy = (item.y - j.sub.y) / perfil.raioY;
      const atingiu = item.tipo === 'onda'
        ? Math.abs(dx) <= 1 && Math.abs(dy) <= 1
        : dx * dx + dy * dy <= 1;
      if (!atingiu) continue;

      if (item.tipo === 'moeda') {
        j.pontos += config.valorMoeda;
        const ativou = j.carga === config.moedasPorEscudo - 1;
        j.carga = Math.min(config.moedasPorEscudo, j.carga + 1);
        eventos.push({ tipo: ativou ? 'escudo' : 'moeda', x: item.x, y: item.y });
      } else {
        if (j.imune > 0) continue;
        const protegido = j.carga === config.moedasPorEscudo;
        if (protegido) j.carga = 0;
        else j.vidas--;
        j.imune = config.imunidade;
        eventos.push({ tipo: protegido ? 'bloqueio' : 'dano', x: item.x, y: item.y });
      }
      item.remover = true;
      if (j.vidas === 0) break;
    }
    j.itens = j.itens.filter(i => !i.remover && i.x > -28);
    if (j.vidas === 0) j.fim = 'vidas';
    else if (j.tempo === 0) j.fim = 'tempo';
    return eventos;
  }

  return { config, nova, passo, redimensionar };
})();

if (typeof module !== 'undefined') module.exports = Regras;
