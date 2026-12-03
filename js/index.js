// Tela 1 — Escolher ou cadastrar usuário

const listaUsuarios = document.querySelector('#lista-usuarios');
const form          = document.querySelector('#form-novo-usuario');
const inputNome     = document.querySelector('#nome');
const inputEmail    = document.querySelector('#email');
const selectCurso   = document.querySelector('#curso');

let dados = null;

function mostrarUsuarios() {
  const idAtual = lerId(CHAVE_USUARIO);

  listaUsuarios.innerHTML = dados.usuarios.map(usuario => `
    <li>
      <a href="meus-trabalhos.html" class="cartao cartao-usuario linha ${usuario.id === idAtual ? 'ativo' : ''}">
        <span class="avatar">${icone('pessoa-azul', 22)}</span>
        <span>
          <strong>${seguro(usuario.nome)}</strong>
          <span class="pequeno">${seguro(usuario.curso)}</span>
        </span>
      </a>
    </li>`).join('');

  // O link de posição i é do usuário de posição i: guarda quem vai usar o sistema
  document.querySelectorAll('#lista-usuarios a').forEach((link, i) => {
    link.addEventListener('click', () => localStorage.setItem(CHAVE_USUARIO, dados.usuarios[i].id));
  });
}

form.addEventListener('submit', evento => {
  const nome  = inputNome.value.trim();
  const email = inputEmail.value.trim().toLowerCase();
  const emailRepetido = dados.usuarios.find(usuario => usuario.email === email);

  const nomeOk  = validarCampo(inputNome, nome.length >= 3, 'Digite o nome com pelo menos 3 letras.');
  const emailOk = validarCampo(inputEmail, email.includes('@') && !emailRepetido,
    emailRepetido ? 'Este e-mail já está cadastrado.' : 'Digite um e-mail válido.');
  const cursoOk = validarCampo(selectCurso, selectCurso.value !== '', 'Selecione o curso.');

  if (!nomeOk || !emailOk || !cursoOk) {
    evento.preventDefault();  // fica na página para corrigir
    return;
  }

  const novo = { id: novoId(dados.usuarios), nome: nome, email: email, curso: selectCurso.value };
  dados.usuarios.push(novo);
  salvarDados(dados);
  localStorage.setItem(CHAVE_USUARIO, novo.id);
  // sem preventDefault: o formulário segue para meus-trabalhos.html
});

document.querySelector('#btn-restaurar').addEventListener('click', () => {
  buscarDadosDeExemplo(dadosNovos => {
    dados = dadosNovos;
    mostrarUsuarios();
    mostrarMensagem(document.querySelector('#msg-restaurar'), 'Dados de exemplo restaurados.', 'sucesso');
  });
});

carregarDados(dadosCarregados => {
  dados = dadosCarregados;
  mostrarUsuarios();
});
