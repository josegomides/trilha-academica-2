// Tela 8 — Avaliação entre pares (anônima)

const form          = document.querySelector('#form-avaliacao');
const msgAvaliacao  = document.querySelector('#msg-avaliacao');
const erroNotas     = document.querySelector('#erro-notas');
const inputPonto    = document.querySelector('#ponto-forte');

const CRITERIOS = [
  { chave: 'participacao', nome: 'Participação' },
  { chave: 'qualidade',    nome: 'Qualidade' },
  { chave: 'pontualidade', nome: 'Pontualidade' },
  { chave: 'comunicacao',  nome: 'Comunicação' },
];

// Posição no array = nota (posição 0 = ainda sem nota)
const SIGNIFICADO = ['Sem nota', 'Muito fraco', 'Fraco', 'Regular', 'Bom', 'Excelente'];

let notas = {};          // ex.: { participacao: 4, qualidade: 5, ... }
let colegaId = 0;        // colega que está sendo avaliado

// Cria as 5 estrelas de cada critério, todas vazias
function mostrarCriterios() {
  notas = { participacao: 0, qualidade: 0, pontualidade: 0, comunicacao: 0 };

  document.querySelector('#lista-criterios').innerHTML = CRITERIOS.map(criterio => `
    <fieldset class="criterio">
      <legend>${criterio.nome}</legend>
      <div class="linha">
        ${[1, 2, 3, 4, 5].map(nota =>
          `<button type="button" class="estrela" title="${nota} — ${SIGNIFICADO[nota]}">★</button>`
        ).join('')}
        <span class="pequeno">Sem nota</span>
      </div>
    </fieldset>`).join('');

  // Eventos das estrelas de cada critério
  document.querySelectorAll('.criterio').forEach((grupo, i) => {
    const chave = CRITERIOS[i].chave;
    const estrelas = grupo.querySelectorAll('.estrela');
    const texto = grupo.querySelector('span');

    // Pinta as estrelas até a nota n
    function pintar(n) {
      estrelas.forEach((estrela, posicao) => estrela.classList.toggle('preenchida', posicao < n));
    }

    estrelas.forEach((estrela, posicao) => {
      const nota = posicao + 1;

      estrela.addEventListener('click', () => {
        notas[chave] = nota;
        texto.textContent = `${nota} de 5 — ${SIGNIFICADO[nota]}`;
        erroNotas.textContent = '';
        pintar(nota);
      });
      estrela.addEventListener('mouseover', () => pintar(nota));          // prévia
      estrela.addEventListener('mouseout', () => pintar(notas[chave]));   // volta à nota escolhida
    });
  });
}

prepararPaginaDoTrabalho((dados, usuario, trabalho) => {
  const avaliacoes = dados.avaliacoes.filter(avaliacao => avaliacao.trabalhoId === trabalho.id);
  const colegas = trabalho.membros.filter(id => id !== usuario.id);

  // true se "quem" já avaliou "colega"
  function jaAvaliou(quem, colega) {
    return avaliacoes.find(a => a.avaliadorId === quem && a.avaliadoId === colega) !== undefined;
  }

  // "N de M membros já avaliaram": quem avaliou todos os colegas
  function mostrarStatus() {
    const total = trabalho.membros.length;
    const terminaram = trabalho.membros.filter(membro =>
      avaliacoes.filter(a => a.avaliadorId === membro).length === total - 1
    ).length;

    document.querySelector('#texto-status-avaliacao').textContent = `${terminaram} de ${total} membros já avaliaram`;
    document.querySelector('#barra-avaliacao').style.width = `${terminaram / total * 100}%`;
  }

  // Lista de colegas; o primeiro ainda não avaliado fica escolhido
  function mostrarColegas() {
    colegaId = colegas.find(id => !jaAvaliou(usuario.id, id));

    document.querySelector('#lista-colegas').innerHTML = colegas.map(id => `
      <li>
        <label class="cartao cartao-membro linha ${jaAvaliou(usuario.id, id) ? 'avaliado' : ''}">
          <input type="radio" name="colega" value="${id}"
            ${id === colegaId ? 'checked' : ''} ${jaAvaliou(usuario.id, id) ? 'disabled' : ''}>
          ${icone('pessoa-tinta', 22)} ${seguro(buscarPorId(dados.usuarios, id).nome)}
          ${jaAvaliou(usuario.id, id) ? '<span class="pequeno">✓ Avaliado</span>' : ''}
        </label>
      </li>`).join('');

    document.querySelectorAll('#lista-colegas input').forEach((radio, i) => {
      radio.addEventListener('change', () => escolher(colegas[i]));
    });

    if (colegaId) escolher(colegaId);
  }

  // Destaca o colega escolhido e mostra o nome no título
  function escolher(id) {
    colegaId = id;
    document.querySelector('#titulo-avaliar').textContent = `Avaliar: ${buscarPorId(dados.usuarios, id).nome}`;
    document.querySelectorAll('.cartao-membro').forEach((cartao, i) => {
      cartao.classList.toggle('selecionado', colegas[i] === id);
    });
  }

  function encerrarSeTerminou() {
    if (!colegaId) {
      form.classList.add('oculto');
      mostrarMensagem(msgAvaliacao, 'Pronto! Você já avaliou todos os colegas deste trabalho.', 'sucesso');
    }
  }

  mostrarStatus();

  // Regra: só depois que o líder finaliza o trabalho
  if (!trabalho.finalizado) {
    form.classList.add('oculto');
    return;
  }

  const aviso = document.querySelector('#aviso-avaliacao');
  aviso.textContent = 'Trabalho finalizado: a avaliação entre pares está liberada.';
  aviso.classList.add('aviso-sucesso');

  mostrarColegas();
  mostrarCriterios();
  encerrarSeTerminou();

  form.addEventListener('submit', evento => {
    evento.preventDefault();  // fica na mesma página

    // Object.values transforma as notas em array (Aula 14)
    if (Object.values(notas).includes(0)) {
      erroNotas.textContent = 'Dê uma nota de 1 a 5 em todos os critérios.';
      return;
    }

    const nome = buscarPorId(dados.usuarios, colegaId).nome;
    const nova = {
      id: novoId(dados.avaliacoes),
      trabalhoId: trabalho.id,
      avaliadorId: usuario.id,   // guardado só para impedir avaliação repetida
      avaliadoId: colegaId,
      notas: { ...notas },       // cópia do objeto (spread — Aula 14)
      pontoForte: inputPonto.value.trim(),
    };

    dados.avaliacoes.push(nova);
    avaliacoes.push(nova);
    salvarDados(dados);   // sem registro no histórico, para manter o anonimato

    inputPonto.value = '';
    mostrarStatus();
    mostrarColegas();
    mostrarCriterios();
    mostrarMensagem(msgAvaliacao, `Avaliação de ${nome} enviada.`, 'sucesso');
    encerrarSeTerminou();
  });
});
