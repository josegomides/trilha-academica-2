// =========================================================
// comum.js — funções usadas por todas as telas
// =========================================================

// Nomes usados no localStorage
const CHAVE_DADOS             = 'trilha-dados';
const CHAVE_USUARIO           = 'trilha-usuario';
const CHAVE_TRABALHO          = 'trilha-trabalho';
const CHAVE_TAREFA            = 'trilha-tarefa';
const CHAVE_EDITANDO_TRABALHO = 'trilha-editando-trabalho';
const CHAVE_EDITANDO_TAREFA   = 'trilha-editando-tarefa';

const TEXTO_STATUS = {
  'a-fazer': 'A fazer',
  'em-andamento': 'Em andamento',
  'concluida': 'Concluída',
};


// ---------- 1. Dados (fetch + localStorage — Aula 14) ----------

function salvarDados(dados) {
  localStorage.setItem(CHAVE_DADOS, JSON.stringify(dados));
}

// Lê o dados.json e entrega os dados para a função aoCarregar
function buscarDadosDeExemplo(aoCarregar) {
  fetch('dados.json')
    .then(resposta => resposta.json())
    .then(dados => {
      salvarDados(dados);
      aoCarregar(dados);
    })
    .catch(() => {
      mostrarAviso('Não foi possível carregar os dados. Abra o projeto com o Live Server.', 'index.html', 'Tentar novamente');
    });
}

// Usa os dados salvos no navegador; na primeira visita, lê o dados.json
function carregarDados(aoCarregar) {
  const salvos = localStorage.getItem(CHAVE_DADOS);

  if (salvos) {
    aoCarregar(JSON.parse(salvos));
  } else {
    buscarDadosDeExemplo(aoCarregar);
  }
}

// Como nada é apagado no sistema, o próximo id é o tamanho da lista + 1
function novoId(lista) {
  return lista.length + 1;
}

// Procura um item pelo id em qualquer lista (usuarios, trabalhos, tarefas...)
function buscarPorId(lista, id) {
  return lista.find(item => item.id === id);
}

// O localStorage guarda texto; Number() volta para número ("" vira 0)
function lerId(chave) {
  return Number(localStorage.getItem(chave));
}

function tarefasDoTrabalho(dados, trabalhoId) {
  return dados.tarefas.filter(tarefa => tarefa.trabalhoId === trabalhoId);
}


// ---------- 2. Datas e semáforo ----------
// Única parte que usa o objeto Date (exceção combinada, fora das aulas).
// As datas ficam salvas como texto "AAAA-MM-DD", igual ao <input type="date">.

function hoje() {
  const data = new Date();
  const mes = `${data.getMonth() + 1}`.padStart(2, '0');
  const dia = `${data.getDate()}`.padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

function agora() {
  return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

// "2026-12-14" → "14/12/2026"
function formatarData(texto) {
  return new Date(`${texto}T00:00`).toLocaleDateString('pt-BR');
}

// Dias que faltam até a data (negativo = já passou)
function diasAte(texto) {
  const umDia = 1000 * 60 * 60 * 24;
  const diferenca = new Date(`${texto}T00:00`) - new Date(`${hoje()}T00:00`);
  return Number((diferenca / umDia).toFixed(0));
}

// Cor do semáforo: concluída (cinza), atrasada (vermelho), vence-breve (amarelo) ou no-prazo (verde)
function situacao(tarefa) {
  if (tarefa.status === 'concluida') return 'concluida';

  const dias = diasAte(tarefa.prazo);
  if (dias < 0) return 'atrasada';
  if (dias <= 3) return 'vence-breve';
  return 'no-prazo';
}

// Contagem regressiva da tarefa
function textoPrazo(tarefa) {
  if (tarefa.status === 'concluida') {
    return `Concluída em ${formatarData(tarefa.dataConclusao)}`;
  }

  const dias = diasAte(tarefa.prazo);
  let texto = `Vence em ${dias} dias`;

  if (dias < 0) texto = `Atrasada há ${-dias} dia(s)`;
  if (dias === 0) texto = 'Vence hoje';
  if (dias === 1) texto = 'Vence amanhã';

  return `${texto} (${formatarData(tarefa.prazo)})`;
}

// Atrasada = entregue depois do prazo, ou ainda aberta com o prazo vencido
// (textos "AAAA-MM-DD" podem ser comparados com < e >)
function estaAtrasada(tarefa) {
  if (tarefa.status === 'concluida') {
    return tarefa.dataConclusao > tarefa.prazo;
  }
  return tarefa.prazo < hoje();
}

function calcularProgresso(dados, trabalhoId) {
  const tarefas = tarefasDoTrabalho(dados, trabalhoId);
  const concluidas = tarefas.filter(tarefa => tarefa.status === 'concluida').length;
  let porcentagem = 0;

  if (tarefas.length > 0) {
    porcentagem = Number((concluidas / tarefas.length * 100).toFixed(0));
  }

  return { total: tarefas.length, concluidas: concluidas, porcentagem: porcentagem };
}


// ---------- 3. Histórico (só acrescenta; nunca apaga) ----------

function registrar(dados, trabalhoId, tarefaId, usuarioId, tipo, descricao) {
  dados.historico.unshift({
    id: novoId(dados.historico),
    trabalhoId: trabalhoId,
    tarefaId: tarefaId,
    usuarioId: usuarioId,
    tipo: tipo,
    descricao: descricao,
    data: hoje(),
    hora: agora(),
  });
}

const ICONE_DA_ACAO = {
  criou: 'mais', editou: 'lapis', iniciou: 'play', transferiu: 'transferir',
  entregou: 'enviar', concluiu: 'check', membro: 'grupo-mais', finalizou: 'check',
};

// HTML de uma lista de ações (comIcone: círculo com ícone ou só bolinha)
function htmlHistorico(dados, acoes, comIcone) {
  if (acoes.length === 0) {
    return '<li class="pequeno">Nenhuma ação encontrada.</li>';
  }

  return acoes.map((acao, indice) => {
    const nome = buscarPorId(dados.usuarios, acao.usuarioId).nome;
    const ultimo = indice === acoes.length - 1;

    return `
      <li>
        <span class="marcador">
          ${comIcone
            ? `<span class="marcador-icone acao-${acao.tipo}">${icone(ICONE_DA_ACAO[acao.tipo] + '-branco', 18)}</span>`
            : `<span class="marcador-ponto acao-${acao.tipo}"></span>`}
          ${ultimo ? '' : '<span class="marcador-trilho"></span>'}
        </span>
        <p class="evento">
          <strong>${seguro(nome)}</strong> ${seguro(acao.descricao)}
          <span class="pequeno">${formatarData(acao.data)} às ${acao.hora}</span>
        </p>
      </li>`;
  }).join('');
}


// ---------- 4. Página ----------

// Protege textos digitados pelo usuário antes de usar no innerHTML (Aula 12):
// o textContent transforma "<" em "&lt;", e o innerHTML devolve o texto protegido.
function seguro(texto) {
  const caixa = document.createElement('div');
  caixa.textContent = texto;
  return caixa.innerHTML;
}

function icone(nome, tamanho) {
  return `<img src="img/icone-${nome}.svg" alt="" width="${tamanho}" height="${tamanho}">`;
}

// classList.toggle(classe, condição): coloca a classe se a condição for true
// e tira se for false

// Liga ou desliga um botão
function ativarBotao(botao, ativo) {
  botao.disabled = !ativo;
  botao.classList.toggle('desabilitado', !ativo);
}

// Troca todo o conteúdo da página por um aviso com link
function mostrarAviso(texto, link, textoLink) {
  document.querySelector('#conteudo').innerHTML = `
    <p class="aviso">${texto}</p>
    <a href="${link}" class="botao botao-primario">${textoLink}</a>`;
}

// Mostra uma mensagem de sucesso ou erro num parágrafo
function mostrarMensagem(paragrafo, texto, tipo) {
  paragrafo.textContent = texto;
  paragrafo.classList.remove('oculto');
  paragrafo.classList.toggle('mensagem-sucesso', tipo === 'sucesso');
  paragrafo.classList.toggle('mensagem-erro', tipo === 'erro');
}

// Mostra ou limpa o erro de um campo (ideia do validarCampo da Aula 13)
function validarCampo(campo, condicao, textoErro) {
  const mensagem = document.querySelector(`#erro-${campo.id}`);
  campo.classList.toggle('erro', !condicao);
  mensagem.textContent = condicao ? '' : textoErro;
  return condicao;
}


// ---------- 5. Início de cada tela ----------

// Carrega os dados, confere o usuário e chama aoCarregar(dados, usuario)
function prepararPagina(aoCarregar) {
  carregarDados(dados => {
    const usuario = buscarPorId(dados.usuarios, lerId(CHAVE_USUARIO));

    if (!usuario) {
      mostrarAviso('Escolha um usuário para continuar.', 'index.html', 'Escolher usuário');
      return;
    }

    document.querySelector('#nome-usuario-atual').textContent = usuario.nome;
    aoCarregar(dados, usuario);
  });
}

// Igual, mas também exige um trabalho escolhido do qual o usuário é membro
function prepararPaginaDoTrabalho(aoCarregar) {
  prepararPagina((dados, usuario) => {
    const trabalho = buscarPorId(dados.trabalhos, lerId(CHAVE_TRABALHO));

    if (!trabalho || !trabalho.membros.includes(usuario.id)) {
      mostrarAviso('Escolha um dos seus trabalhos para continuar.', 'meus-trabalhos.html', 'Ir para Meus trabalhos');
      return;
    }

    aoCarregar(dados, usuario, trabalho);
  });
}
