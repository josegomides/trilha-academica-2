// Tela 3 — Criar ou editar trabalho

const form            = document.querySelector('#form-trabalho');
const inputNome       = document.querySelector('#nome-trabalho');
const inputDisciplina = document.querySelector('#disciplina');
const inputProfessor  = document.querySelector('#professor');
const inputDescricao  = document.querySelector('#descricao-trabalho');
const inputInterno    = document.querySelector('#prazo-interno');
const inputFinal      = document.querySelector('#prazo-final');
const listaMembros    = document.querySelector('#lista-membros');

// Um checkbox por usuário; o líder fica marcado e travado
function mostrarMembros(dados, marcados, liderId) {
  listaMembros.innerHTML = dados.usuarios.map(usuario => `
    <li>
      <label class="linha">
        <input type="checkbox" value="${usuario.id}"
          ${marcados.includes(usuario.id) ? 'checked' : ''}
          ${usuario.id === liderId ? 'disabled' : ''}>
        ${seguro(usuario.nome)} (${usuario.id === liderId ? 'líder — ' : ''}${seguro(usuario.curso)})
      </label>
    </li>`).join('');

  document.querySelectorAll('#lista-membros input').forEach(caixa => {
    caixa.addEventListener('change', atualizarContador);
  });
  atualizarContador();
}

// Ids dos usuários marcados
function membrosMarcados() {
  const ids = [];
  document.querySelectorAll('#lista-membros input').forEach(caixa => {
    if (caixa.checked) ids.push(Number(caixa.value));
  });
  return ids;
}

function atualizarContador() {
  document.querySelector('#contador-membros').textContent = `Membros selecionados: ${membrosMarcados().length}`;
}

prepararPagina((dados, usuario) => {
  // Se veio do botão "Editar trabalho", há um id guardado
  const editado = buscarPorId(dados.trabalhos, lerId(CHAVE_EDITANDO_TRABALHO));

  if (editado && editado.liderId !== usuario.id) {
    mostrarAviso('Somente o líder pode editar o trabalho.', 'painel-trabalho.html', 'Voltar ao painel');
    return;
  }

  if (editado) {
    document.querySelector('#titulo-formulario').textContent = 'Editar trabalho';
    document.querySelector('#btn-cancelar').href = 'painel-trabalho.html';
    inputNome.value       = editado.nome;
    inputDisciplina.value = editado.disciplina;
    inputProfessor.value  = editado.professor;
    inputDescricao.value  = editado.descricao;
    inputInterno.value    = editado.prazoInterno;
    inputFinal.value      = editado.prazoFinal;
    mostrarMembros(dados, editado.membros, editado.liderId);
  } else {
    mostrarMembros(dados, [usuario.id], usuario.id);
  }

  form.addEventListener('submit', evento => {
    const membros = membrosMarcados();

    // Quem já tem tarefa no trabalho não pode ser desmarcado
    let saiuComTarefa = false;
    if (editado) {
      saiuComTarefa = tarefasDoTrabalho(dados, editado.id)
        .filter(tarefa => !membros.includes(tarefa.responsavelId)).length > 0;
    }

    // Datas "AAAA-MM-DD" podem ser comparadas com < e >
    const validacoes = [
      validarCampo(inputNome, inputNome.value.trim().length >= 3, 'Digite um nome com pelo menos 3 letras.'),
      validarCampo(inputDisciplina, inputDisciplina.value.trim() !== '', 'Informe a disciplina.'),
      validarCampo(inputProfessor, inputProfessor.value.trim() !== '', 'Informe o professor.'),
      validarCampo(inputFinal, inputFinal.value !== '' && (editado !== undefined || inputFinal.value >= hoje()), 'Informe um prazo final que não esteja no passado.'),
      validarCampo(inputInterno, inputInterno.value !== '' && inputInterno.value < inputFinal.value, 'O prazo interno deve ser anterior ao prazo final.'),
    ];

    let erroMembros = '';
    if (membros.length < 2) erroMembros = 'Selecione pelo menos 2 membros.';
    if (saiuComTarefa) erroMembros = 'Quem tem tarefas neste trabalho não pode ser removido.';
    document.querySelector('#erro-membros').textContent = erroMembros;

    if (validacoes.includes(false) || erroMembros !== '') {
      evento.preventDefault();
      return;
    }

    // Objeto com os dados do formulário
    const valores = {
      nome: inputNome.value.trim(),
      disciplina: inputDisciplina.value.trim(),
      professor: inputProfessor.value.trim(),
      descricao: inputDescricao.value.trim(),
      prazoInterno: inputInterno.value,
      prazoFinal: inputFinal.value,
      membros: membros,
    };

    let trabalho = editado;

    if (editado) {
      // Quem entrou ou saiu do trabalho vai para o histórico
      membros.filter(id => !editado.membros.includes(id)).forEach(id => {
        registrar(dados, editado.id, null, usuario.id, 'membro', `adicionou ${buscarPorId(dados.usuarios, id).nome} ao trabalho.`);
      });
      editado.membros.filter(id => !membros.includes(id)).forEach(id => {
        registrar(dados, editado.id, null, usuario.id, 'membro', `removeu ${buscarPorId(dados.usuarios, id).nome} do trabalho.`);
      });
      registrar(dados, editado.id, null, usuario.id, 'editou', 'editou os dados do trabalho.');
      trabalho = { ...editado, ...valores };   // spread: junta o objeto antigo com os valores novos
      dados.trabalhos[dados.trabalhos.indexOf(editado)] = trabalho;
    } else {
      trabalho = { id: novoId(dados.trabalhos), ...valores, liderId: usuario.id, finalizado: false };
      dados.trabalhos.push(trabalho);
      registrar(dados, trabalho.id, null, usuario.id, 'criou', `criou o trabalho "${trabalho.nome}".`);
      membros.filter(id => id !== usuario.id).forEach(id => {
        registrar(dados, trabalho.id, null, usuario.id, 'membro', `adicionou ${buscarPorId(dados.usuarios, id).nome} ao trabalho.`);
      });
    }

    salvarDados(dados);
    localStorage.setItem(CHAVE_TRABALHO, trabalho.id);
    localStorage.setItem(CHAVE_EDITANDO_TRABALHO, '');
    // segue para painel-trabalho.html
  });
});
