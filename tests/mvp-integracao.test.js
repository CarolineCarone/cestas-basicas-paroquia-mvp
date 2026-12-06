const test = require("node:test");
const assert = require("node:assert/strict");

const {
  criarEstadoInicial,
  consultarDisponibilidade,
  emitirSenha
} = require("../src/mvp-logic.js");

test("fluxo integrado de consulta, emissao de senha e resumo agregado", () => {
  let estado = criarEstadoInicial("2026 12", 20);
  const consultaInicial = consultarDisponibilidade(estado);
  assert.equal(consultaInicial.cestasDisponiveis, 20);

  const emissao = emitirSenha(estado, {
    codigoMorador: "MOR 014",
    codigoSenha: "SEN 108"
  });
  assert.equal(emissao.ok, true);
  estado = emissao.estado;

  const consultaAposEmissao = consultarDisponibilidade(estado);
  assert.equal(consultaAposEmissao.cestasDisponiveis, 19);
  assert.equal(consultaAposEmissao.totalSenhasEmitidas, 1);

  assert.equal(estado.ultimoComprovante.lote, "2026 12");
  assert.equal(estado.ultimoComprovante.status, "Senha confirmada para retirada");
  assert.equal("nome" in consultaAposEmissao, false);
  assert.equal("cpf" in consultaAposEmissao, false);
  assert.equal("endereco" in consultaAposEmissao, false);
});
