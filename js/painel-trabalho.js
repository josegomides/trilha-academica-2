// Tela 4 — Painel do trabalho (quadro de tarefas)

const checkSoMinhas = document.querySelector('#so-minhas');
const formFinalizar = document.querySelector('#form-finalizar');
const btnFinalizar  = document.querySelector('#btn-finalizar');
const COLUNAS = ['a-fazer', 'em-andamento', 'concluida'];

// "em 5 dias (14/12/2026)"
function textoPrazoTrabalho(data) {
  const dias = diasAte(data);
  let texto = `em ${dias} dias`;
  if (dias === 0) texto = 'vence hoje';
  if (dias < 0) texto = 'encerrado';
  return `${texto} (${formatarData(data)})`;
}

function htmlTarefa(dados, tarefa) {
  const cor = situacao(tarefa);
  return `
    <article class="cartao">
      <h3 class="linha">
        <span class="semaforo ${cor}"></span>
        <a href="detalhe-tarefa.html">${seguro(tarefa.titulo)}</a>
      </h3>
      <p class="pequeno linha">${icone('pessoa-cinza', 16)} ${seguro(buscarPorId(dados.usuarios, tarefa.responsavelId).nome)}</p>
      <p class="pequeno linha ${cor === 'atrasada' ? 'texto-atrasado' : ''}">${icone('calendario-cinza', 16)} ${textoPrazo(tarefa)}</p>
    </article>`;
}

function mostrarQuadro(dados, trabalho, usuario) {
  let tarefas = tarefasDoTrabalho(dados, trabalho.id);

  if (checkSoMinhas.checked) {
    tarefas = tarefas.filter(tarefa => tarefa.responsavelId === usuario.id);
  }

  COLUNAS.forEach(status => {
    const daColuna = tarefas.filter(tarefa => tarefa.status === status);
    const lista = document.querySelector(`#lista-${status}`);

    document.querySelector(`#qtd-${status}`).textContent = daColuna.length;
    lista.innerHTML = daColuna.length > 0
      ? daColuna.map(tarefa => htmlTarefa(dados, tarefa)).join('')
      : '<p class="pequeno">Nenhuma tarefa.</p>';

    // Ao abrir uma tarefa, guarda o id dela
    lista.querySelectorAll('h3 a').forEach((link, i) => {
      link.addEventListener('click', () => localStorage.setItem(CHAVE_TAREFA, daColuna[i].id));
    });
  });
}

prepararPaginaDoTrabalho((dados, usuario, trabalho) => {
  const progresso = calcularProgresso(dados, trabalho.id);
  const lider = buscarPorId(dados.usuarios, trabalho.liderId);

  document.querySelector('#nome-trabalho').textContent = trabalho.nome;
  document.querySelector('#info-trabalho').textContent = `Disciplina: ${trabalho.disciplina} · Líder: ${lider.nome}`;
  document.querySelector('#texto-prazo-interno').textContent = textoPrazoTrabalho(trabalho.prazoInterno);
  document.querySelector('#texto-prazo-final').textContent = textoPrazoTrabalho(trabalho.prazoFinal);
  document.querySelector('#texto-progresso').textContent = `${progresso.porcentagem}% (${progresso.concluidas} de ${progresso.total} tarefas)`;
  document.querySelector('#barra-progresso').style.width = `${progresso.porcentagem}%`;

  mostrarQuadro(dados, trabalho, usuario);
  checkSoMinhas.addEventListener('change', () => mostrarQuadro(dados, trabalho, usuario));

  // Só o líder edita e finaliza
  const ehLider = trabalho.liderId === usuario.id;
  document.querySelector('#btn-editar-trabalho').classList.toggle('oculto', !ehLider);
  formFinalizar.classList.toggle('oculto', !ehLider);

  if (trabalho.finalizado) {
    document.querySelector('#btn-nova-tarefa').classList.add('oculto');
    btnFinalizar.textContent = 'Trabalho finalizado';
    ativarBotao(btnFinalizar, false);
  }

  document.querySelector('#btn-nova-tarefa').addEventListener('click', () => {
    localStorage.setItem(CHAVE_EDITANDO_TAREFA, '');
  });
  document.querySelector('#btn-editar-trabalho').addEventListener('click', () => {
    localStorage.setItem(CHAVE_EDITANDO_TRABALHO, trabalho.id);
  });

  // Finalizar só quando todas as tarefas estiverem concluídas
  formFinalizar.addEventListener('submit', evento => {
    const abertas = tarefasDoTrabalho(dados, trabalho.id).filter(tarefa => tarefa.status !== 'concluida').length;

    if (abertas > 0) {
      evento.preventDefault();
      mostrarMensagem(document.querySelector('#msg-painel'), `Ainda há ${abertas} tarefa(s) sem concluir. Conclua todas antes de finalizar o trabalho.`, 'erro');
      return;
    }

    trabalho.finalizado = true;
    registrar(dados, trabalho.id, null, usuario.id, 'finalizou', 'finalizou o trabalho.');
    salvarDados(dados);
    // segue para avaliacao.html
  });
});
