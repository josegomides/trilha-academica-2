// Tela 5 — Criar, editar ou transferir tarefa

const form              = document.querySelector('#form-tarefa');
const inputTitulo       = document.querySelector('#titulo-tarefa');
const inputDescricao    = document.querySelector('#descricao-tarefa');
const selectResponsavel = document.querySelector('#responsavel');
const inputPrazo        = document.querySelector('#prazo-tarefa');

prepararPaginaDoTrabalho((dados, usuario, trabalho) => {
  if (trabalho.finalizado) {
    mostrarAviso('Este trabalho já foi finalizado. Não é possível criar ou editar tarefas.', 'painel-trabalho.html', 'Voltar ao painel');
    return;
  }

  // Opções do select: só os membros do trabalho
  selectResponsavel.innerHTML += trabalho.membros.map(id =>
    `<option value="${id}">${seguro(buscarPorId(dados.usuarios, id).nome)}</option>`
  ).join('');

  inputPrazo.max = trabalho.prazoFinal;  // o calendário já bloqueia datas depois do prazo final
  document.querySelector('#aviso-prazo').textContent =
    `O prazo da tarefa não pode ultrapassar o prazo final do trabalho (${formatarData(trabalho.prazoFinal)}).`;

  // Se veio do botão "Editar" da tarefa, há um id guardado
  const editada = buscarPorId(dados.tarefas, lerId(CHAVE_EDITANDO_TAREFA));

  if (editada) {
    document.querySelector('#titulo-formulario').textContent = 'Editar tarefa';
    document.querySelector('#btn-cancelar').href = 'detalhe-tarefa.html';
    form.action = 'detalhe-tarefa.html';
    inputTitulo.value       = editada.titulo;
    inputDescricao.value    = editada.descricao;
    selectResponsavel.value = editada.responsavelId;
    inputPrazo.value        = editada.prazo;
  }

  form.addEventListener('submit', evento => {
    const titulo        = inputTitulo.value.trim();
    const descricao     = inputDescricao.value.trim();
    const responsavelId = Number(selectResponsavel.value);
    const prazo         = inputPrazo.value;

    let erroPrazo = '';
    if (prazo === '') erroPrazo = 'Informe o prazo.';
    else if (prazo > trabalho.prazoFinal) erroPrazo = `Não pode passar de ${formatarData(trabalho.prazoFinal)}.`;
    else if (!editada && prazo < hoje()) erroPrazo = 'O prazo não pode estar no passado.';

    const validacoes = [
      validarCampo(inputTitulo, titulo.length >= 3, 'Digite um título com pelo menos 3 letras.'),
      validarCampo(inputDescricao, descricao.length >= 10, 'Descreva a tarefa (mínimo de 10 caracteres).'),
      validarCampo(selectResponsavel, responsavelId > 0, 'Escolha o responsável.'),
      validarCampo(inputPrazo, erroPrazo === '', erroPrazo),
    ];

    if (validacoes.includes(false)) {
      evento.preventDefault();
      return;
    }

    const nomeResponsavel = buscarPorId(dados.usuarios, responsavelId).nome;

    if (editada) {
      // Trocar o responsável é uma transferência; mudar o resto é edição
      if (editada.responsavelId !== responsavelId) {
        registrar(dados, trabalho.id, editada.id, usuario.id, 'transferiu', `transferiu a tarefa "${titulo}" para ${nomeResponsavel}.`);
      }
      if (editada.titulo !== titulo || editada.descricao !== descricao || editada.prazo !== prazo) {
        registrar(dados, trabalho.id, editada.id, usuario.id, 'editou', `editou a tarefa "${titulo}".`);
      }
      editada.titulo = titulo;
      editada.descricao = descricao;
      editada.responsavelId = responsavelId;
      editada.prazo = prazo;
    } else {
      const nova = {
        id: novoId(dados.tarefas),
        trabalhoId: trabalho.id,
        titulo: titulo,
        descricao: descricao,
        responsavelId: responsavelId,
        prazo: prazo,
        status: 'a-fazer',
        dataConclusao: null,
        entregas: [],
      };
      dados.tarefas.push(nova);
      registrar(dados, trabalho.id, nova.id, usuario.id, 'criou', `criou a tarefa "${titulo}" para ${nomeResponsavel}.`);
    }

    salvarDados(dados);
    localStorage.setItem(CHAVE_EDITANDO_TAREFA, '');
    // segue para o painel (ou para o detalhe, se estava editando)
  });
});
