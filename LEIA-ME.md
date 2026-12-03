# Trilha Acadêmica

Sistema web para organizar trabalhos em grupo (HTML + CSS + JavaScript).

## Como abrir

Abra a pasta no VS Code e clique em **Go Live** (extensão Live Server).
O sistema carrega os dados iniciais do arquivo `dados.json` com `fetch`, e o
navegador só permite isso quando a página é aberta por um servidor local.

Depois do primeiro acesso, tudo o que você criar ou alterar fica salvo no
`localStorage` do navegador. Para voltar aos dados de exemplo, use o botão
**Restaurar dados de exemplo** na tela inicial.

## Arquivos

| Arquivo | O que faz |
|---|---|
| `index.html` + `js/index.js` | Escolher ou cadastrar usuário |
| `meus-trabalhos.html` + `js/meus-trabalhos.js` | Lista dos trabalhos do usuário |
| `criar-trabalho.html` + `js/criar-trabalho.js` | Criar ou editar um trabalho |
| `painel-trabalho.html` + `js/painel-trabalho.js` | Quadro de tarefas e semáforo de prazos |
| `criar-tarefa.html` + `js/criar-tarefa.js` | Criar, editar ou transferir uma tarefa |
| `detalhe-tarefa.html` + `js/detalhe-tarefa.js` | Iniciar, entregar e concluir a tarefa |
| `historico.html` + `js/historico.js` | Histórico de ações (não pode ser apagado) |
| `avaliacao.html` + `js/avaliacao.js` | Avaliação entre pares anônima |
| `relatorio.html` + `js/relatorio.js` | Relatório de participação |
| `js/comum.js` | Funções usadas por todas as telas |
| `dados.json` | Dados de exemplo |

## Regras do sistema

- **Semáforo:** verde = no prazo; amarelo = vence em até 3 dias; vermelho = atrasada; cinza = concluída.
- Só o **responsável** inicia, registra entrega e conclui a tarefa. Para concluir, é preciso registrar uma entrega.
- Só o **líder** edita os dados do trabalho e o finaliza, e só quando todas as tarefas estiverem concluídas.
- A **avaliação entre pares** só é liberada depois que o trabalho é finalizado. Ela não entra no histórico, para manter o anonimato.
- Para testar como outro integrante, troque o usuário em **Usando como**.

## Como o código está organizado

- **CSS:** classes de uso geral (`.linha`, `.entre`, `.cartao`, `.caixa-cinza`, `.pequeno`)
  reaproveitadas em todas as telas. As cores do semáforo ficam em variáveis
  dentro das classes `.no-prazo`, `.vence-breve`, `.atrasada` e `.concluida`: a mesma
  classe pinta a bolinha e a etiqueta.
- **JavaScript:** as listas são montadas com `map` + template literal + `join('')`,
  como no AP14. Textos digitados pelo usuário passam pela função `seguro()`
  (no `comum.js`) antes de entrar no `innerHTML`, seguindo o aviso da Aula 12.

## Conteúdo usado

Tudo vem das Aulas 12, 13 e 14 e das atividades AP12/AP13/AP14. A única
exceção é o objeto `Date`, usado só na seção 3 do `js/comum.js` para calcular
quantos dias faltam até cada prazo.
