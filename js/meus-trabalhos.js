// Tela 2 — Meus trabalhos

// "Novo trabalho" abre o formulário vazio
document.querySelector('#btn-novo-trabalho').addEventListener('click', () => {
  localStorage.setItem(CHAVE_EDITANDO_TRABALHO, '');
});

// Etiqueta de prazo do trabalho: texto + cor
function etiquetaDoTrabalho(trabalho) {
  if (trabalho.finalizado) {
    return '<span class="etiqueta concluida">Finalizado</span>';
  }

  const dias = diasAte(trabalho.prazoFinal);
  let cor = 'no-prazo';
  let texto = `Faltam ${dias} dias`;

  if (dias <= 3) cor = 'vence-breve';
  if (dias === 0) texto = 'Entrega hoje';
  if (dias < 0) {
    cor = 'atrasada';
    texto = 'Prazo encerrado';
  }

  return `<span class="etiqueta ${cor}">${texto}</span>`;
}

function htmlTrabalho(dados, trabalho) {
  const progresso = calcularProgresso(dados, trabalho.id);
  const atrasadas = tarefasDoTrabalho(dados, trabalho.id)
    .filter(tarefa => tarefa.status !== 'concluida' && estaAtrasada(tarefa)).length;

  return `
    <li class="cartao cartao-trabalho">
      <span class="icone-trabalho">${icone('documento-azul', 26)}</span>
      <div class="conteudo-trabalho">
        <div class="entre">
          <h2><a href="painel-trabalho.html">${seguro(trabalho.nome)}</a></h2>
          <div class="etiquetas">
            ${atrasadas > 0 ? `<span class="etiqueta atrasada">${icone('alerta-vermelho', 16)} ${atrasadas} tarefa(s) atrasada(s)</span>` : ''}
            ${etiquetaDoTrabalho(trabalho)}
          </div>
        </div>
        <p><strong>Disciplina:</strong> ${seguro(trabalho.disciplina)}</p>
        <p class="linha">${icone('calendario-cinza', 16)} Prazo final: ${formatarData(trabalho.prazoFinal)}</p>
        <div class="progresso linha">
          <div class="barra"><span class="barra-preenchida"></span></div>
          <span class="pequeno"><strong>${progresso.porcentagem}%</strong> (${progresso.concluidas} de ${progresso.total} tarefas)</span>
        </div>
      </div>
    </li>`;
}

prepararPagina((dados, usuario) => {
  const meus = dados.trabalhos.filter(trabalho => trabalho.membros.includes(usuario.id));

  document.querySelector('#lista-trabalhos').innerHTML = meus.map(trabalho => htmlTrabalho(dados, trabalho)).join('');
  document.querySelector('#sem-trabalhos').classList.toggle('oculto', meus.length > 0);

  // A largura de cada barra vem da porcentagem (style — Aula 12)
  document.querySelectorAll('#lista-trabalhos .barra-preenchida').forEach((barra, i) => {
    barra.style.width = `${calcularProgresso(dados, meus[i].id).porcentagem}%`;
  });

  // Ao abrir um trabalho, guarda qual foi escolhido
  document.querySelectorAll('#lista-trabalhos h2 a').forEach((link, i) => {
    link.addEventListener('click', () => localStorage.setItem(CHAVE_TRABALHO, meus[i].id));
  });
});
