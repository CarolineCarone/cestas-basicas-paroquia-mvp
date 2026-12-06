const test = require("node:test");
const assert = require("node:assert/strict");

const {
  validarMorador,
  validarSenha,
  criarEstadoInicial,
  consultarDisponibilidade,
  emitirSenha
} = require("../src/mvp-logic.js");

test("valida codigos corretos de morador e senha", () => {
  assert.equal(validarMorador("MOR 014"), true);
  assert.equal(validarSenha("SEN 108"), true);
  assert.equal(validarMorador("123"), false);
  assert.equal(validarSenha("ABC"), false);
});

test("emite senha valida e atualiza o saldo do lote 2026 12", () => {
  const inicial = criarEstadoInicial("2026 12", 10);
  const resultado = emitirSenha(inicial, {
    codigoMorador: "MOR 014",
    codigoSenha: "SEN 108"
  });

  assert.equal(resultado.ok, true);
  assert.equal(resultado.comprovante.codigoMorador, "MOR 014");
  assert.equal(resultado.comprovante.codigoSenha, "SEN 108");

  const resumo = consultarDisponibilidade(resultado.estado);
  assert.equal(resumo.cestasDisponiveis, 9);
  assert.equal(resumo.totalSenhasEmitidas, 1);
});

test("bloqueia segunda emissao para o mesmo morador no mesmo lote", () => {
  const estadoInicial = criarEstadoInicial("2026 12", 10);
  const primeira = emitirSenha(estadoInicial, {
    codigoMorador: "MOR 014",
    codigoSenha: "SEN 108"
  });
  const segunda = emitirSenha(primeira.estado, {
    codigoMorador: "MOR 014",
    codigoSenha: "SEN 109"
  });

  assert.equal(segunda.ok, false);
  assert.equal(segunda.estado.cestasDisponiveis, 9);
});
