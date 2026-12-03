// Tela 7 — Histórico do trabalho (só leitura: nada é apagado ou alterado)

const filtroMembro = document.querySelector('#filtro-membro');
const filtroAcao   = document.querySelector('#filtro-acao');

prepararPaginaDoTrabalho((dados, usuario, trabalho) => {
  document.querySelector('#nome-trabalho').textContent = trabalho.nome;

  // Opções do filtro "Membro"
  filtroMembro.innerHTML += trabalho.membros.map(id =>
    `<option value="${id}">${seguro(buscarPorId(dados.usuarios, id).nome)}</option>`
  ).join('');

  function mostrarHistorico() {
    const membro = Number(filtroMembro.value);  // 0 = todos
    const tipo = filtroAcao.value;              // "todas" ou um tipo de ação

    // Filtros encadeados (Aula 13)
    const acoes = dados.historico
      .filter(acao => acao.trabalhoId === trabalho.id)
      .filter(acao => membro === 0 || acao.usuarioId === membro)
      .filter(acao => tipo === 'todas' || acao.tipo === tipo);

    document.querySelector('#contador-historico').textContent = `${acoes.length} ação(ões) registrada(s)`;
    document.querySelector('#lista-historico').innerHTML = htmlHistorico(dados, acoes, true);
  }

  mostrarHistorico();
  filtroMembro.addEventListener('change', mostrarHistorico);
  filtroAcao.addEventListener('change', mostrarHistorico);
});
