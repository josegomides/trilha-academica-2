// Tela 6 — Detalhe da tarefa: iniciar, registrar entrega e concluir

const btnIniciar      = document.querySelector('#btn-iniciar');
const btnConcluir     = document.querySelector('#btn-concluir');
const btnRegistrar    = document.querySelector('#btn-registrar-entrega');
const msgTarefa       = document.querySelector('#msg-tarefa');
const inputLink       = document.querySelector('#link-entrega');
const inputComentario = document.querySelector('#comentario-entrega');

function mostrarTarefa(dados, trabalho, tarefa, usuario) {
  const responsavel = buscarPorId(dados.usuarios, tarefa.responsavelId);
  const ehResponsavel = tarefa.responsavelId === usuario.id;
  const cor = situacao(tarefa);

  document.querySelector('#titulo-tarefa').textContent = tarefa.titulo;
  document.querySelector('#responsavel-tarefa').textContent = responsavel.nome;
  document.querySelector('#descricao-tarefa').textContent = tarefa.descricao;
  document.querySelector('#status-tarefa').textContent = TEXTO_STATUS[tarefa.status];

  // Cor do semáforo e da etiqueta: deixa ligada só a classe da situação atual
  const semaforo = document.querySelector('#semaforo-tarefa');
  const etiqueta = document.querySelector('#prazo-tarefa');
  etiqueta.textContent = textoPrazo(tarefa);

  ['no-prazo', 'vence-breve', 'atrasada', 'concluida'].forEach(nome => {
    semaforo.classList.toggle(nome, nome === cor);
    etiqueta.classList.toggle(nome, nome === cor);
  });

  // Só o responsável inicia, entrega e conclui (o histórico mostra quem fez)
  ativarBotao(btnIniciar, ehResponsavel && tarefa.status === 'a-fazer');
  ativarBotao(btnConcluir, ehResponsavel && tarefa.status !== 'concluida');
  ativarBotao(btnRegistrar, ehResponsavel && tarefa.status !== 'concluida');

  // Editar: responsável ou líder, enquanto o trabalho não foi finalizado
  const podeEditar = (ehResponsavel || trabalho.liderId === usuario.id) && !trabalho.finalizado;
  document.querySelector('#btn-editar-tarefa').classList.toggle('oculto', !podeEditar);

  if (!ehResponsavel && tarefa.status !== 'concluida') {
    mostrarMensagem(msgTarefa, `Somente ${responsavel.nome} pode iniciar, entregar e concluir esta tarefa. Para testar, troque o usuário em "Usando como".`, 'erro');
  }

  // Entregas registradas
  document.querySelector('#lista-entregas').innerHTML = tarefa.entregas.length === 0
    ? '<li class="pequeno">Nenhuma entrega registrada ainda.</li>'
    : tarefa.entregas.map(entrega => `
        <li class="cartao">
          <a href="${seguro(entrega.link)}" target="_blank">${seguro(entrega.link)}</a>
          <p>${seguro(entrega.comentario)}</p>
          <span class="pequeno">Por ${seguro(buscarPorId(dados.usuarios, entrega.usuarioId).nome)} em ${formatarData(entrega.data)} às ${entrega.hora}</span>
        </li>`).join('');

  // Histórico só desta tarefa
  const acoes = dados.historico.filter(acao => acao.tarefaId === tarefa.id);
  document.querySelector('#historico-tarefa').innerHTML = htmlHistorico(dados, acoes, false);
}

prepararPaginaDoTrabalho((dados, usuario, trabalho) => {
  const tarefa = buscarPorId(dados.tarefas, lerId(CHAVE_TAREFA));

  if (!tarefa || tarefa.trabalhoId !== trabalho.id) {
    mostrarAviso('Escolha uma tarefa no quadro do trabalho.', 'painel-trabalho.html', 'Ir para o painel');
    return;
  }

  // Salva, registra no histórico e atualiza a tela
  function salvarEAtualizar(tipo, descricao, mensagem) {
    registrar(dados, trabalho.id, tarefa.id, usuario.id, tipo, descricao);
    salvarDados(dados);
    mostrarTarefa(dados, trabalho, tarefa, usuario);
    mostrarMensagem(msgTarefa, mensagem, 'sucesso');
  }

  mostrarTarefa(dados, trabalho, tarefa, usuario);

  document.querySelector('#btn-editar-tarefa').addEventListener('click', () => {
    localStorage.setItem(CHAVE_EDITANDO_TAREFA, tarefa.id);
  });

  btnIniciar.addEventListener('click', () => {
    tarefa.status = 'em-andamento';
    salvarEAtualizar('iniciou', `iniciou a tarefa "${tarefa.titulo}".`, 'Tarefa iniciada.');
  });

  btnConcluir.addEventListener('click', () => {
    if (tarefa.entregas.length === 0) {
      mostrarMensagem(msgTarefa, 'Registre a entrega (link do arquivo) antes de concluir a tarefa.', 'erro');
      return;
    }

    tarefa.status = 'concluida';
    tarefa.dataConclusao = hoje();
    const comAtraso = estaAtrasada(tarefa) ? ' com atraso' : '';
    salvarEAtualizar('concluiu', `concluiu a tarefa "${tarefa.titulo}"${comAtraso}.`, 'Tarefa concluída!');
  });

  document.querySelector('#form-entrega').addEventListener('submit', evento => {
    evento.preventDefault();  // fica na mesma página

    const link = inputLink.value.trim();
    const linkOk = (link.indexOf('https://') === 0 || link.indexOf('http://') === 0) && !link.includes('"') && !link.includes(' ');

    if (!validarCampo(inputLink, linkOk, 'Cole um link completo, começando com https://')) {
      return;
    }

    tarefa.entregas.push({
      link: link,
      comentario: inputComentario.value.trim(),
      usuarioId: usuario.id,
      data: hoje(),
      hora: agora(),
    });

    inputLink.value = '';
    inputComentario.value = '';
    salvarEAtualizar('entregou', `registrou uma entrega na tarefa "${tarefa.titulo}".`, 'Entrega registrada. Agora você já pode concluir a tarefa.');
  });
});
