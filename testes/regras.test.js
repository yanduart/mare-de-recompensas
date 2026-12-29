const test = require('node:test');
const assert = require('node:assert/strict');
const { nova, passo, config, redimensionar } = require('../fase-1/regras.js');

function tocar(j, tipo) {
  const { x, y } = j.sub;
  j.itens.push({ tipo, x, y, base: y, fase: 0 });
  return passo(j, {}, 1 / 60);
}

test('a primeira trilha ensina a coletar sem precisar mover o submarino', () => {
  const j = nova(640, 360, () => 0);
  for (let n = 0; n < 149; n++) passo(j, {}, 1 / 60);
  assert.equal(j.pontos, config.valorMoeda * 3);
  assert.equal(j.vidas, config.vidas);
});

test('cinco moedas dão um escudo que absorve um ataque', () => {
  const j = nova(640, 360);
  for (let i = 1; i < config.moedasPorEscudo; i++) tocar(j, 'moeda');
  assert.equal(tocar(j, 'moeda')[0].tipo, 'escudo');
  assert.equal(tocar(j, 'aguaViva')[0].tipo, 'bloqueio');
  assert.equal(j.vidas, config.vidas);
  assert.equal(j.carga, 0);
  tocar(j, 'aguaViva');
  assert.equal(j.vidas, config.vidas);
});

test('sem escudo, perder a última vida encerra a partida', () => {
  const j = nova(640, 360);
  for (let i = 0; i < config.vidas; i++) {
    j.imune = 0;
    tocar(j, 'aguaViva');
  }
  assert.equal(j.fim, 'vidas');
  assert.deepEqual(tocar(j, 'moeda'), []);
  assert.equal(j.pontos, 0);
});

test('a partida termina no tempo limite e o reinício zera a pontuação', () => {
  const j = nova(640, 360, () => 0.5);
  j.imune = config.segundos + 1;
  avancar(j, config.segundos);
  assert.equal(j.fim, 'tempo');
  assert.equal(j.tempo, 0);
  assert.equal(nova(640, 360).pontos, 0);
});

test('o submarino fica em tela após mudar a orientação ou segurar uma seta', () => {
  const j = nova(640, 360);
  redimensionar(j, 320, 720);
  assert.equal(j.sub.x, 64);
  for (let i = 0; i < 180; i++) passo(j, { dx: -1, dy: -1 }, 1 / 60);
  assert.ok(j.sub.x > 0 && j.sub.y > 0);
  passo(j, { alvo: {x: 290, y: 705} }, 0.1);
  assert.ok(j.sub.vx > 0 && j.sub.vy > 0);
});

test('a partida começa com dois minutos', () => {
  assert.equal(nova(640, 360).tempo, 120);
});

test('o peixe-espada avisa, fixa a mira e cruza a tela mais rápido que a água-viva', () => {
  const j = nova(640, 360, () => 0.5);
  const buscar = () => j.itens.find(i => i.tipo === 'peixeEspada');
  for (let n = 0; n < 479; n++) passo(j, {}, 1 / 60);
  assert.equal(buscar(), undefined);
  passo(j, {}, 1 / 60);
  const peixe = buscar();
  assert.ok(peixe.aviso > 0);
  assert.equal(peixe.y, j.sub.y);
  redimensionar(j, 320, 720);
  assert.equal(peixe.x, j.largura + 24);
  const alvo = peixe.y;
  const posicao = peixe.x;
  for (let n = 0; n < 48; n++) passo(j, { dy: 1 }, 1 / 60);
  assert.equal(peixe.x, posicao);
  assert.notEqual(j.sub.y, alvo);
  for (let n = 0; n < 12; n++) passo(j, {}, 1 / 60);
  assert.equal(peixe.aviso, 0);
  assert.ok(peixe.x < posicao);
  assert.equal(peixe.y, alvo);
  const x = peixe.x;
  const agua = { ...peixe, tipo: 'aguaViva' };
  j.itens.push(agua);
  passo(j, {}, 1 / 60);
  assert.ok(x - peixe.x > 2 * (x - agua.x));
});

test('o peixe-espada respeita o escudo e a imunidade', () => {
  const j = nova(640, 360);
  j.carga = config.moedasPorEscudo;
  assert.equal(tocar(j, 'peixeEspada')[0].tipo, 'bloqueio');
  assert.equal(j.carga, 0);
  assert.deepEqual(tocar(j, 'peixeEspada'), []);
  assert.equal(j.vidas, config.vidas);
  j.imune = 0;
  assert.equal(tocar(j, 'peixeEspada')[0].tipo, 'dano');
  assert.equal(j.vidas, config.vidas - 1);
});

function avancar(j, segundos) {
  for (let i = 0; i < Math.round(segundos * 60); i++) passo(j, {}, 1 / 60);
}

function confronto(w = 640, h = 360) {
  const j = nova(w, h, () => 0.5);
  // Ao pular o primeiro minuto não leve as duas fileiras do tutorial.
  j.itens = [];
  j.tempo = config.segundos - config.inicioChefe;
  passo(j, {}, 0);
  return j;
}

test('o peixe foge primeiro e as águas-vivas se afastam sem dar dano nem gastar escudo', () => {
  const j = nova(640, 360);
  j.tempo = config.segundos - config.inicioChefe + 5;
  j.proximoEspada = 0;
  const animal = (tipo, x) => ({tipo, x, y: 234, base: 234, fase: 0});
  const peixe = animal('peixeEspada',620);
  const perto = animal('aguaViva',485);
  const longe = animal('aguaViva',325);
  j.itens = [peixe, perto, longe];
  j.proxima = 10;
  avancar(j,.4);
  assert.ok(peixe.fuga > 0 && peixe.y < 234);
  assert.ok(!perto.fuga && !longe.fuga && j.itens.length === 3);
  avancar(j,1.6);
  assert.ok(perto.fuga > 0 && !longe.fuga);
  const y = perto.y;
  j.carga = config.moedasPorEscudo;
  j.sub.x = perto.x;
  j.sub.y = perto.y;
  assert.deepEqual(passo(j,{},1/60), []);
  assert.equal(j.carga, config.moedasPorEscudo);
  avancar(j,.55);
  assert.ok(longe.fuga > 0 && perto.fuga > longe.fuga && perto.y < y);
  redimensionar(j,320,690);
  avancar(j,2.3);
  assert.equal(j.baleia,null);
  assert.equal(j.itens.length,0);
  assert.equal(j.vidas,config.vidas);
});

test('as moedas visíveis continuam acessíveis quando o Leviatã chega', () => {
  const j = nova(640, 360);
  j.tempo = config.segundos - config.inicioChefe + .1;
  j.itens = [{tipo:'moeda', x:j.sub.x+42, y:j.sub.y, base:j.sub.y, fase:0}];
  avancar(j,.1);
  assert.ok(j.baleia && j.itens.length === 1);
  avancar(j,.2);
  assert.equal(j.pontos, config.valorMoeda);
});

test('aos 60 segundos a baleia entra uma vez e ocupa a direita até o fim', () => {
  const j = nova(640, 360, () => 0.5);
  j.imune = 121;
  avancar(j, 59);
  assert.equal(j.baleia, null);
  let entradas = 0;
  for (let i = 0; i < 61 * 60; i++) {
    for (const evento of passo(j, {}, 1 / 60)) {
      if (evento.tipo === 'rugido') entradas++;
    }
    if (i === 59) assert.ok(j.baleia && Math.abs(j.tempo - 60) < 1e-6);
    if (i > 200) {
      assert.ok(j.baleia.x > j.largura / 2 && j.baleia.x < j.largura);
      assert.ok(j.itens.every(o => ['moeda', 'onda'].includes(o.tipo)));
    }
  }
  assert.equal(entradas, 1);
  assert.ok(j.baleia.golpes >= 15);
  assert.equal(j.baleia.folego, 0);
  assert.equal(j.fim, 'tempo');
  assert.equal(nova(320, 690).baleia, null);
});

test('o aviso trava a mira, dá tempo de desviar e precede a caudada', () => {
  const j = confronto();
  avancar(j, 2.4);
  const alvo = j.baleia.alvos[0];
  assert.equal(alvo, j.sub.y);
  for (let n = 0; n < 38; n++) passo(j, { dy: 1 }, 1 / 60);
  assert.equal(j.baleia.alvos[0], alvo);
  assert.ok(!j.itens.some(o => o.tipo === 'onda'));
  avancar(j, 0.8);
  assert.equal(j.baleia.golpes, 1);
  assert.equal(j.itens.find(o => o.tipo === 'onda').y, alvo);
  avancar(j, 1.1);
  assert.equal(j.vidas, config.vidas);
});

test('uma onda tira uma vida, mas o escudo e a imunidade protegem', () => {
  const j = confronto();
  j.carga = config.moedasPorEscudo;
  assert.equal(tocar(j, 'onda')[0].tipo, 'bloqueio');
  assert.equal(j.carga, 0);
  assert.deepEqual(tocar(j, 'onda'), []);
  assert.equal(j.vidas, config.vidas);
  j.imune = 0;
  assert.equal(tocar(j, 'onda')[0].tipo, 'dano');
  assert.equal(j.vidas, config.vidas - 1);
});

test('ficar na linha de ataque é perigoso e há espaço para desviar no celular', () => {
  const j = confronto();
  avancar(j, 2.5);
  redimensionar(j, 320, 690);
  assert.equal(j.baleia.alvos[0], j.sub.y);
  assert.ok(j.baleia.frente > 130);
  avancar(j, 2.5);
  assert.equal(j.vidas, 2);
  for (let i = 0; i < 80; i++) passo(j, { dx: 1 }, 1 / 60);
  assert.ok(j.sub.x + 24 < j.baleia.frente);
});

test('o último trecho aumenta o número de ondas e mantém rotas de fuga', () => {
  const j = confronto(320, 360);
  j.imune = 70;
  let maximo = 0;
  for (let n = 0; n < 3600; n++) {
    const eventos = passo(j, {}, 1 / 60);
    if (!eventos.some(e => e.tipo === 'preparo')) continue;
    const alvos = j.baleia.alvos;
    maximo = Math.max(maximo, alvos.length);
    let livre = false;
    for (let y = 64; y <= 314; y++) {
      if (alvos.every(a => Math.abs(y - a) > 32)) livre = true;
    }
    assert.ok(livre);
  }
  assert.equal(maximo, 3);
});
