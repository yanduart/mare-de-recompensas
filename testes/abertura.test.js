'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { Script } = require('node:vm');

// O Chrome confere os pixels em testar.py. Aqui o relógio do navegador é
// controlado para repetir um engasgo durante o mergulho e a espera pela música.
const arquivo = require.resolve('../fase-1/abertura/abertura.js');
const abertura = new Script(readFileSync(arquivo, 'utf8') + '\nAbertura;', { filename: arquivo });
const vazio = () => {};

async function simular(width, height, lenta) {
  const fila = [];
  const requestAnimationFrame = f => fila.push(f);
  const topo = height * .78;
  const canvas = { width, height, getBoundingClientRect: () => ({ top: 0, height }) };
  let nivel, primeiroRespingo;
  const sons = [], contato = {};
  const ctx = new Proxy({ canvas, createLinearGradient: () => ({ addColorStop: vazio }),
    drawImage(imagem,sx,sy,sw,sh,x,y,w,h) {
      // A faixa do reflexo recebe cinco pixels extras de sobreposição.
      if (sy > 0 && h) nivel = y+h-5;
    },
    ellipse() { primeiroRespingo ??= agora; } },
    { get: (obj, nome) => obj[nome] ?? vazio });
  let agora = 0, progresso = 0, pronta = false, revelada = false;
  let pose, anterior, chegada;
  const mare = new Set(), flutuacao = [], recife = new Set();
  const elementos = {
    abertura: { dataset: {} }, mergulhar: { style: {} }, pular: { style: {} },
    carregando: { style: {}, hidden: true }, porcentagem: {},
    progresso: {
      getBoundingClientRect: () => ({ top: topo }), firstElementChild: { style: {} },
      setAttribute(nome, valor) {
        if (nome !== 'aria-valuenow') return;
        const n = Number(valor);
        assert.ok(n >= progresso && n <= 100, 'a barra retrocedeu ou ultrapassou 100%');
        assert.ok(n - progresso <= 6, 'salto na barra de carregamento');
        assert.ok(n < 100 || pronta, 'a barra concluiu antes de a música ficar pronta');
        progresso = n;
      }
    }
  };
  const cena = abertura.runInNewContext({
    requestAnimationFrame, clearTimeout, setTimeout: (f, ms) => setTimeout(f, ms).unref(),
    window: { addEventListener: vazio, removeEventListener: vazio },
    document: { getElementById: id => elementos[id], createElement: () => ({ getContext: () => ctx }) },
    SolGLSL: { criar: () => null },
    Amanhecer: { pintar(c, gl, t) { if (!elementos.carregando.hidden) mare.add(t); } },
    Oceano: { bolha: vazio, pintar(c, t) { if (progresso > 10 && !pronta) recife.add(t); } },
    Arte: { subs: [0,1,2,3], brilho: vazio,
      exibir(c, figura, x, y, zoom, lado, angulo) { pose = { x, y, zoom, angulo }; } }
  });
  cena.iniciar(ctx, {
    montar: vazio, revelarEm: 2000,
    som(tipo) { sons.push({tipo,agora}); return true; },
    revelar() {
      assert.ok(agora >= 2000 && pose && !revelada, 'abertura revelada cedo, sem casco ou em duplicidade');
      revelada = true;
    },
    async musica(avancar) {
      await avancar(.25);
      if (lenta) {
        const inicio = agora;
        while (agora - inicio < 2100) await new Promise(requestAnimationFrame);
      }
      await avancar(1);
      pronta = true;
    },
    concluir(t, sub) { chegada = sub; }
  });

  const intervalos = [8,16,24,12,33,40,16];
  let atrasoNaDescida = false;
  for (let i = 0; !chegada && agora < 14000; i++) {
    // Force também um quadro longo quando o casco começa a inclinar.
    const inclinando = !atrasoNaDescida && anterior?.angulo > .18;
    if (inclinando) atrasoNaDescida = true;
    agora += inclinando || i % 37 === 0 ? 165 : intervalos[i % intervalos.length];
    pose = undefined;
    for (const f of fila.splice(0)) f(agora);
    await new Promise(setImmediate);
    if (agora < 2000) continue;
    assert.ok(revelada && pose, 'quadro visível sem o submarino');
    if (!lenta && elementos.carregando.hidden) elementos.mergulhar.onclick();
    if (nivel !== undefined) {
      const eixo = pose.y + 3.5*pose.zoom*Math.cos(pose.angulo);
      for (const [tipo,distancia] of [['onda',24],['imersao',-23]]) {
        const cruzou = eixo+distancia*pose.zoom*Math.sin(pose.angulo) >= nivel;
        if (cruzou) contato[tipo] ??= agora;
      }
    }
    if (anterior) {
      const passo = Math.hypot((pose.x-anterior.x)/width, (pose.y-anterior.y)/height);
      assert.ok(passo < .04, `salto de ${(passo*100).toFixed(2)}% na trajetória em ${agora} ms`);
      assert.ok(Math.abs(pose.angulo-anterior.angulo) < .17, 'mudança brusca de inclinação');
    }
    if (progresso > 10 && !pronta) flutuacao.push(pose.y);
    anterior = pose;
  }
  assert.ok(atrasoNaDescida, 'o casco não inclinou durante o mergulho');
  assert.ok(primeiroRespingo);
  for (const tipo of ['onda','imersao'])
    assert.deepEqual(sons.filter(s => s.tipo === tipo).map(s => s.agora), [contato[tipo]], 'som fora de hora ou duplicado');
  assert.deepEqual(sons.slice(0,3).map(s => s.tipo), ['onda','imersao','sonar']);
  assert.equal(sons[0].agora, primeiroRespingo, 'o som e o respingo ocorreram em quadros diferentes');
  assert.ok(sons[1].agora > primeiroRespingo, 'as bolhas surgiram antes da imersão');
  assert.ok(mare.size > 10, 'a baía parou de avançar na descida');
  if (lenta) {
    assert.ok(recife.size > 20, 'o fundo parou de avançar durante a espera');
    assert.ok(Math.max(...flutuacao)-Math.min(...flutuacao) > 1, 'o submarino congelou na barra');
  }
  assert.equal(progresso, 100);
  assert.ok(chegada, 'o mergulho não terminou');
  assert.equal(chegada.x, anterior.x);
  assert.equal(chegada.y, anterior.y);
}

test('mergulho manual em paisagem sem saltos sob quadros irregulares', () => simular(640,360,false));
test('mergulho automático em retrato mantém a flutuação na carga lenta', () => simular(320,693,true));
