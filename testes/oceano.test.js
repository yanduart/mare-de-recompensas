'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { percurso } = require('../fase-1/cenario/oceano.js');
const { config } = require('../fase-1/regras.js');

test('o cenário muda nos 12 segundos anteriores ao Leviatã', () => {
  const alvo = config.inicioChefe;
  const inicio = percurso(alvo-12, alvo);
  const meio = percurso(alvo-6, alvo);
  const chefe = percurso(alvo, alvo);
  assert.equal(inicio.abismo, 0);
  assert.equal(inicio.navio, 0);
  assert.equal(meio.abismo, .5);
  assert.ok(meio.navio > 0 && meio.navio < 1);
  assert.equal(chefe.abismo, 1);
  assert.equal(chefe.navio, 1);
  assert.equal(percurso(config.segundos, alvo).navio, 1);
});

test('a câmera desacelera sem saltos e permanece no naufrágio durante a luta', () => {
  for (const alvo of [10, 60, 90]) {
    let antes = percurso(0, alvo);
    let velocidade = 44/60;
    for (let i = 1; i <= 60*alvo; i++) {
      const agora = percurso(i/60, alvo);
      const passo = agora.distancia - antes.distancia;
      assert.ok(passo > 0 && passo <= velocidade + 1e-8);
      velocidade = passo;
      assert.ok(agora.abismo >= antes.abismo && agora.navio >= antes.navio);
      antes = agora;
    }
    assert.equal(antes.navio, 1);
    assert.ok(velocidade < .001);
    for (const segundos of [.01, 1, 5, 30, 60]) {
      assert.deepEqual(percurso(alvo + segundos, alvo), antes);
    }
  }
});

test('a silhueta do navio aparece depois que a água começa a escurecer', () => {
  const alvo = config.inicioChefe;
  assert.ok(percurso(alvo-11, alvo).abismo > 0);
  assert.equal(percurso(alvo-11, alvo).navio, 0);
  assert.ok(percurso(alvo-8, alvo).navio > 0);
  assert.equal(percurso(alvo-.4, alvo).navio, 1);
});

test('reiniciar a partida devolve o recife e a posição inicial', () => {
  const inicio = percurso(0, config.inicioChefe);
  percurso(config.segundos, config.inicioChefe);
  assert.deepEqual(percurso(0, config.inicioChefe), inicio);
  assert.equal(inicio.distancia, 0);
  assert.equal(inicio.abismo, 0);
});
