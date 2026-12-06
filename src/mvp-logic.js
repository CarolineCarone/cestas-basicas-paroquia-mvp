function normalizarCodigo(codigo) {
  return String(codigo || "").trim().toUpperCase();
}

function validarMorador(codigoMorador) {
  const normalizado = normalizarCodigo(codigoMorador);
  return /^MOR\s*\d{3}$/.test(normalizado);
}

function validarSenha(codigoSenha) {
  const normalizado = normalizarCodigo(codigoSenha);
  return /^SEN\s*\d{3}$/.test(normalizado);
}

function criarEstadoInicial(lote = "2026 12", totalCestas = 50) {
  return {
    lote,
    totalCestas,
    cestasDisponiveis: totalCestas,
    senhasEmitidas: [],
    ultimoComprovante: null,
    alerta: null
  };
}

function consultarDisponibilidade(estado) {
  return {
    lote: estado.lote,
    totalCestas: estado.totalCestas,
    cestasDisponiveis: estado.cestasDisponiveis,
    totalSenhasEmitidas: estado.senhasEmitidas.length
  };
}

function emitirSenha(estado, { codigoMorador, codigoSenha }) {
  const morador = normalizarCodigo(codigoMorador).replace(/\s+/, " ");
  const senha = normalizarCodigo(codigoSenha).replace(/\s+/, " ");

  if (!validarMorador(morador)) {
    return {
      ok: false,
      estado,
      mensagem: "Codigo do morador invalido. Use o formato MOR 014."
    };
  }

  if (!validarSenha(senha)) {
    return {
      ok: false,
      estado,
      mensagem: "Codigo da senha invalido. Use o formato SEN 108."
    };
  }

  if (estado.cestasDisponiveis <= 0) {
    return {
      ok: false,
      estado,
      mensagem: "Nao ha cestas disponiveis no lote atual."
    };
  }

  const jaPossuiSenhaNoLote = estado.senhasEmitidas.some(
    (item) => item.lote === estado.lote && item.codigoMorador === morador
  );

  if (jaPossuiSenhaNoLote) {
    return {
      ok: false,
      estado,
      mensagem: "Este morador ja possui senha registrada neste lote."
    };
  }

  const senhaDuplicada = estado.senhasEmitidas.some(
    (item) => item.lote === estado.lote && item.codigoSenha === senha
  );

  if (senhaDuplicada) {
    return {
      ok: false,
      estado,
      mensagem: "Esta senha ja foi utilizada neste lote."
    };
  }

  const novasSenhas = [
    ...estado.senhasEmitidas,
    {
      lote: estado.lote,
      codigoMorador: morador,
      codigoSenha: senha
    }
  ];

  const novoSaldo = estado.cestasDisponiveis - 1;
  const comprovante = {
    lote: estado.lote,
    codigoMorador: morador,
    codigoSenha: senha,
    status: "Senha confirmada para retirada"
  };

  const novoEstado = {
    ...estado,
    cestasDisponiveis: novoSaldo,
    senhasEmitidas: novasSenhas,
    ultimoComprovante: comprovante,
    alerta: {
      tipo: "sucesso",
      titulo: "Comprovante gerado",
      mensagem: "Senha " + senha + " emitida para o cadastro " + morador + "."
    }
  };

  return {
    ok: true,
    estado: novoEstado,
    comprovante
  };
}

module.exports = {
  normalizarCodigo,
  validarMorador,
  validarSenha,
  criarEstadoInicial,
  consultarDisponibilidade,
  emitirSenha
};
