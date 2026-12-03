// Tela 9 — Relatório de participação

const CHAVES = ['participacao', 'qualidade', 'pontualidade', 'comunicacao'];

// Média de um critério (ou "—" se ninguém avaliou ainda)
function media(recebidas, chave) {
  if (recebidas.length === 0) return '—';

  let soma = 0;
  recebidas.forEach(avaliacao => soma += avaliacao.notas[chave]);
  return (soma / recebidas.length).toFixed(1);
}

prepararPaginaDoTrabalho((dados, usuario, trabalho) => {
  const tarefas = tarefasDoTrabalho(dados, trabalho.id);
  const avaliacoes = dados.avaliacoes.filter(avaliacao => avaliacao.trabalhoId === trabalho.id);

  // Resumo
  document.querySelector('#rel-dados').innerHTML = `
    <p><strong>Trabalho:</strong> ${seguro(trabalho.nome)}</p>
    <p><strong>Disciplina:</strong> ${seguro(trabalho.disciplina)}</p>
    <p><strong>Professor:</strong> ${seguro(trabalho.professor)}</p>`;
  document.querySelector('#rel-prazos').innerHTML = `
    <p>Prazo interno: ${formatarData(trabalho.prazoInterno)}</p>
    <p>Prazo final: ${formatarData(trabalho.prazoFinal)}</p>`;
  document.querySelector('#rel-membros').textContent = trabalho.membros.length;

  // Uma linha da tabela por membro
  document.querySelector('#tabela-participacao').innerHTML = trabalho.membros.map(id => {
    const minhas = tarefas.filter(tarefa => tarefa.responsavelId === id);
    const concluidas = minhas.filter(tarefa => tarefa.status === 'concluida');
    const recebidas = avaliacoes.filter(avaliacao => avaliacao.avaliadoId === id);

    const valores = [
      minhas.length,
      concluidas.length,
      concluidas.filter(tarefa => tarefa.dataConclusao <= tarefa.prazo).length,
      minhas.filter(estaAtrasada).length,
      ...CHAVES.map(chave => media(recebidas, chave)),   // spread: as 4 médias entram no array
    ];

    return `
      <tr>
        <th scope="row">${seguro(buscarPorId(dados.usuarios, id).nome)}</th>
        ${valores.map(valor => `<td>${valor}</td>`).join('')}
      </tr>`;
  }).join('');

  document.querySelector('#nota-relatorio').textContent = trabalho.finalizado
    ? 'Atrasadas = tarefas entregues depois do prazo ou ainda abertas com o prazo vencido.'
    : 'As médias aparecem depois que o líder finalizar o trabalho e os membros fizerem a avaliação.';

  // Comentários sem o nome de quem escreveu
  const comentarios = avaliacoes.filter(avaliacao => avaliacao.pontoForte !== '');
  document.querySelector('#lista-comentarios').innerHTML = comentarios.length === 0
    ? '<li>Nenhum comentário recebido ainda.</li>'
    : comentarios.map(avaliacao => `<li>"${seguro(avaliacao.pontoForte)}"</li>`).join('');

  // window.print não foi visto em aula: o botão mostra a dica do atalho
  document.querySelector('#btn-imprimir').addEventListener('click', () => {
    document.querySelector('#dica-impressao').classList.toggle('oculto');
  });
});
