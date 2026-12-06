(function () {
  const logic =
    typeof require === "function"
      ? require("./mvp-logic.js")
      : window.MvpLogic;

  let estadoAtual = logic
    ? logic.criarEstadoInicial("2026 12", 50)
    : {
        lote: "2026 12",
        totalCestas: 50,
        cestasDisponiveis: 50,
        senhasEmitidas: [],
        ultimoComprovante: null,
        alerta: null
      };

  function showScreen(num) {
    const target = Number(num);
    for (let i = 1; i <= 3; i++) {
      const screen = document.getElementById("screen-" + i);
      const tab = document.getElementById("tab-t" + i);
      const isTarget = i === target;
      if (screen) {
        screen.style.display = isTarget ? "block" : "none";
        screen.classList.toggle("active", isTarget);
      }
      if (tab) {
        tab.setAttribute("aria-pressed", isTarget ? "true" : "false");
      }
    }
    if (typeof history !== "undefined" && history.replaceState) {
      history.replaceState(null, "", "#tela" + target);
    }
    if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
      window.scrollTo(0, 0);
    }
  }

  function atualizarResumoNaTela() {
    if (typeof document === "undefined" || !logic) {
      return;
    }

    const resumo = logic.consultarDisponibilidade(estadoAtual);
    const saldoEl = document.getElementById("saldo-cestas");
    const loteEl = document.getElementById("lote-atual");
    const comprovanteEl = document.getElementById("comprovante-resumo");
    const alertaEl = document.getElementById("alerta-acessibilidade");

    if (saldoEl) {
      saldoEl.textContent =
        resumo.cestasDisponiveis + " de " + resumo.totalCestas + " disponiveis";
    }
    if (loteEl) {
      loteEl.textContent = resumo.lote;
    }
    if (comprovanteEl) {
      if (estadoAtual.ultimoComprovante) {
        comprovanteEl.textContent =
          "Morador: " +
          estadoAtual.ultimoComprovante.codigoMorador +
          " | Senha: " +
          estadoAtual.ultimoComprovante.codigoSenha +
          " | Status: " +
          estadoAtual.ultimoComprovante.status;
      } else {
        comprovanteEl.textContent = "Nenhuma senha emitida neste lote ainda.";
      }
    }
    if (alertaEl) {
      if (estadoAtual.alerta) {
        alertaEl.textContent =
          estadoAtual.alerta.titulo + ": " + estadoAtual.alerta.mensagem;
      } else {
        alertaEl.textContent =
          "Aviso de acessibilidade: confirmacao exibida com texto claro e alto contraste.";
      }
    }
  }

  function processarEmissaoSenha(codigoMorador, codigoSenha) {
    if (!logic) {
      return { ok: false, mensagem: "Logica indisponivel." };
    }
    const resultado = logic.emitirSenha(estadoAtual, {
      codigoMorador,
      codigoSenha
    });
    estadoAtual = resultado.estado;
    atualizarResumoNaTela();
    return resultado;
  }

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", function () {
      const hash = window.location.hash;
      if (hash === "#tela2") showScreen(2);
      else if (hash === "#tela3") showScreen(3);
      else showScreen(1);

      atualizarResumoNaTela();

      const form = document.getElementById("form-senha");
      if (form) {
        form.addEventListener("submit", function (event) {
          event.preventDefault();
          const moradorInput = document.getElementById("codigo-morador");
          const senhaInput = document.getElementById("codigo-senha");
          const resposta = processarEmissaoSenha(
            moradorInput ? moradorInput.value : "",
            senhaInput ? senhaInput.value : ""
          );
          if (resposta.ok) {
            showScreen(3);
          }
        });
      }
    });
  }

  if (typeof window !== "undefined") {
    window.showScreen = showScreen;
    window.processarEmissaoSenha = processarEmissaoSenha;
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      showScreen,
      atualizarResumoNaTela,
      processarEmissaoSenha
    };
  }
})();
