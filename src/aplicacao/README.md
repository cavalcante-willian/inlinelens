# aplicacao

Camada de aplicação: o que a extensão **faz**, os casos de uso, sem saber como o editor os mostra nem de onde vêm os
dados. É TypeScript puro e **só depende do `dominio`**: define as interfaces das portas por onde fala com o mundo (os
diagnósticos, a configuração, o desenho, o log, as notificações, o atraso) e deixa a implementação delas para os
`adaptadores`. **Não importa `vscode`, nem módulos do Node, nem `adaptadores`, nem `composicao`.** A regra é imposta
pelo ESLint (`no-restricted-imports`), e não pelo compilador: ver `docs/padronizacao/fundamentos/ESTRUTURA.md`.

## Propósito

Decide **quando** agir e **o quê** dizer, e nunca **como**: quando carregar a configuração, quando redesenhar um
documento, quando avisar o usuário e com que texto, o que registrar no log. O como (mostrar uma notificação, pintar uma
decoração, escrever no `settings.json`) é de quem implementa a porta. Cada caso de uso devolve o que fez como dado
(`Resultado`, lista) e nunca deixa uma exceção atravessar: o erro esperado é tipado, e o inesperado é defeito.

- **`portas`**: as interfaces, uma por assunto e uma por nível quando o nível importa, como manda o princípio de uma
  razão para mudar. `FonteDeDiagnosticos` (consulta por documento, nunca o projeto inteiro), `LeitorDeConfiguracao`
  (entrega `unknown`; quem valida é o domínio) e `EscritorDeConfiguracao` (devolve `Resultado<void, ErroDeEscrita>`),
  `DesenhistaDeDecoracoes` (cada chamada **substitui** o conjunto do documento) com `DecoracaoDeLinha` (só linha,
  severidade, texto e margem, e o texto é **omitido**, e não esvaziado), `EstrategiaDeAtraso`, `NotificadorDeAviso` e
  `NotificadorDeErro`, e `RegistradorDeInfo`, `RegistradorDeAviso` e `RegistradorDeErro` com `ContextoDeLog` (só
  valores primitivos: a primeira barreira de privacidade, porque nunca vai para o log o texto de um diagnóstico, o
  conteúdo de um documento nem um valor digitado pelo usuário).
- **`concorrencia`**: o que o código de uma única linha de execução precisa para não se atrapalhar.
  `EmissorDeGeracao` abre uma geração e **cancela o sinal da anterior**, de modo que o resultado obsoleto de um `await`
  é descartado em vez de aplicado; quem confere só conhece o `SinalDeCancelamento`. `SerializadorDeOperacoes` executa
  operações assíncronas **uma de cada vez**, na ordem de chegada, e a falha de uma pertence a quem a enfileirou (a fila
  segue). `cederOProcesso` devolve a linha de execução ao editor entre fatias de trabalho. `Descartavel` é a interface
  própria de um recurso que se libera (`dispose`), no lugar do `Disposable` do editor.
- **`configuracao`**: `carregarConfiguracao` lê pela porta, valida com `lerConfiguracaoDaExtensao`, monta as regras de
  exclusão e dá conta dos erros: **uma linha de aviso no log por erro** (`registrarErrosDeConfiguracao`, só a variante
  e o nome da opção, em `montarContextoDoErroDeConfiguracao`), **um só aviso visível por carga** com todos os problemas
  (`avisarErrosDeConfiguracao`, que passa pelo `FiltroDeAvisoRepetido`: o mesmo conjunto de erros não reaparece se
  nada mudou, e volta a aparecer depois de uma carga sem erros) e um registro `info` da carga, só com contagens. Nunca
  falha: opção inválida vale o padrão. O texto de cada erro tem uma função própria em `erro/`
  (`descreverOpcaoInvalida` e as demais), uma tabela variante → função (`DESCRITORES_DE_ERRO_DE_CONFIGURACAO`) e o
  despachante `descreverErroDeConfiguracao`.
- **`atualizacao_decoracoes`**: `atualizarDecoracoes` lê os diagnósticos de um documento, tira os que as regras de
  exclusão escondem, agrupa por linha, escolhe as linhas que recebem texto (`selecionarGruposComMensagem`, do domínio),
  monta uma decoração por linha (`montarTextoDaLinha`, `montarDecoracaoDaLinha`, `montarDecoracoesDoDocumento`) e
  entrega ao desenhista **só se o resultado difere do que o documento já tem** (`filtrarDecoracoesRepetidas`). Quando
  o último problema some, a lista vazia chega ao desenhista para limpar a tela. `limparDecoracoes` apaga as decorações
  de um documento e faz a memória lembrá-lo como vazio, para a próxima atualização redesenhar. O limite de mensagens
  atingido vai ao log **uma vez**, na transição (`filtrarAvisoDeLimite`, `registrarLimiteDeMensagens`), só com a
  contagem de linhas. Quem guarda o estado é a `MemoriaDeDecoracoes` e a `MemoriaDoLimiteDeMensagens` (só dado), com
  uma função para esquecer o documento ao fechá-lo (`esquecerDecoracoesDoDocumento`, `esquecerLimiteDoDocumento`). A
  mensagem do diagnóstico mais grave é traduzida com o catálogo da fonte dele (`traduzirDiagnostico`, do domínio) **na
  montagem do texto**, depois de a exclusão decidir sobre o diagnóstico original e antes do modelo e do corte no máximo
  de caracteres; os catálogos chegam por `DependenciasDeAtualizarDecoracoes.catalogos`, e um mapa vazio deixa a mensagem
  como a fonte a publicou.
- **`traducao`**: `carregarCatalogosDeTraducao` pede, pela porta `FonteDeCatalogosDeTraducao`, o catálogo de cada fonte
  de `PASTA_DO_CATALOGO_POR_FONTE` no idioma escolhido e devolve os que foram carregados, por fonte. Com o idioma
  `original` nada é pedido. Um catálogo indisponível não derruba os outros nem a extensão: a fonte fica fora do mapa e
  o log recebe um aviso com a fonte, o idioma e o motivo; o que foi carregado vai ao log com a contagem de modelos
  (`registrarCarregamentoDoCatalogo`), e nenhum registro leva texto do arquivo.
- **`exclusao_problemas`**: `excluirProblema` grava a regra que esconde um problema e, se não conseguir, dá conta da
  falha ao usuário, que foi quem pediu. `adicionarExclusaoDoProblema` é o núcleo: monta o texto da regra
  (`montarTextoDeExclusao`, do domínio) e a entrega ao escritor **pela fila** de escritas, de modo que duas exclusões
  seguidas não se intercalam e uma não perde a outra. A falha é registrada no log só com a variante e mostrada ao
  usuário em português (`descreverErroDeExclusao`, com uma função por erro em `erro/`); o motivo que o editor deu na
  recusa não vai nem para o log nem para a mensagem. `excluirProblemaDaLinha` é o que o usuário aciona sem apontar um
  problema: `localizarProblemaDoCursor` lê o cursor pela porta `LeitorDoCursor`, consulta os diagnósticos do documento
  dele e `escolherProblemaDaLinha` devolve o mais grave que as regras não escondem, que é o que a linha mostra. Não
  haver editor de texto ativo (`SemEditorAtivo`) e a linha não mostrar problema (`SemProblemaNaLinha`) são erros
  tipados, descritos como os outros e mostrados ao usuário, mas **não vão ao log**: não são falha da extensão. O
  caso de uso reage ao erro e ao valor percorrendo `listarErroDoResultado` e `listarValorDoResultado`, sem `if`.

## Estrutura

Convenção aplicada em toda a camada, registrada em `docs/padronizacao/fundamentos/ESTRUTURA.md`: **um item público por
arquivo**, com o nome do arquivo igual ao do item, e cada arquivo com uma única razão para mudar. Além disso, o que
esta camada acrescenta:

- **Caso de uso sem estado é função**, que recebe um objeto de dependências (`Dependencias...`, interface em arquivo
  próprio, separada do que o caso de uso faz). Não há classe nem construtor: a composição liga as portas e entrega a
  função pronta.
- **Classe só onde há estado com um único comportamento**: `FiltroDeAvisoRepetido`, `EmissorDeGeracao`,
  `SerializadorDeOperacoes`. Quando o estado serve a **dois** comportamentos (filtrar e esquecer), ele vira um tipo
  `Map` só de dado (`Memoria...`), criado e possuído pela composição, e cada comportamento é uma função em arquivo
  próprio que recebe a memória.
- **Reação a uma falha é uma lista de zero ou um item**, e não um `if`: `listarErroDoResultado` (do domínio),
  `montarAvisosDeConfiguracao` e os `filtrar...` devolvem uma lista que quem chama percorre.
- **Uma tabela por união de erro**: um arquivo por variante com o texto dela, uma tabela `variante → função` cujo tipo
  obriga a ter uma entrada por variante, e um despachante genérico na variante, para o compilador ligar o erro ao
  descritor sem conversão de tipo.
- **Imports**: sempre pelo alias `@/` (ou `./` na mesma pasta); `../` é proibido.

```text
aplicacao/
├── atualizacao_decoracoes/
│   ├── atualizarDecoracoes.ts                      # caso de uso: lê, exclui, agrupa e desenha só o que mudou
│   ├── DependenciasDeAtualizarDecoracoes.ts        # a fonte, o desenhista, as memórias, o log e os catálogos
│   ├── DependenciasDeLimparDecoracoes.ts           # o desenhista e a memória de que limpar precisa
│   ├── esquecerDecoracoesDoDocumento.ts            # libera a memória do documento que fecha
│   ├── esquecerLimiteDoDocumento.ts                # libera a memória do limite do documento que fecha
│   ├── filtrarAvisoDeLimite.ts                     # deixa passar o aviso só na transição para o limite
│   ├── filtrarDecoracoesRepetidas.ts               # deixa passar as decorações só se mudaram
│   ├── limparDecoracoes.ts                         # caso de uso: apaga as decorações de um documento
│   ├── MemoriaDeDecoracoes.ts                      # o que cada documento já recebeu (só dado)
│   ├── MemoriaDoLimiteDeMensagens.ts               # quais documentos já atingiram o limite (só dado)
│   ├── montarDecoracaoDaLinha.ts                   # o realce na severidade do mais grave, e o texto com a margem
│   ├── montarDecoracoesDoDocumento.ts              # uma decoração por linha com problema
│   ├── montarTextoDaLinha.ts                       # o modelo aplicado ao mais grave, cortado no máximo
│   ├── PedidoDeAtualizacao.ts                      # o documento, a área visível e a configuração vigente
│   └── registrarLimiteDeMensagens.ts               # registra em info o limite atingido, uma vez
├── concorrencia/
│   ├── cederOProcesso.ts                           # devolve a linha de execução ao editor entre fatias
│   ├── Descartavel.ts                              # um recurso que precisa ser liberado (dispose)
│   ├── EmissorDeGeracao.ts                         # abrir uma geração cancela o sinal da anterior
│   ├── SerializadorDeOperacoes.ts                  # uma operação por vez, na ordem de chegada
│   └── SinalDeCancelamento.ts                      # o aviso de que o trabalho não vale mais
├── configuracao/
│   ├── erro/
│   │   ├── descreverConfiguracaoMalFormada.ts      # o texto desse erro, em português
│   │   ├── descreverExclusaoSemFonte.ts            # o texto desse erro, em português
│   │   ├── descreverExpressaoRegularInvalida.ts    # o texto desse erro, em português
│   │   ├── descreverIdiomaInvalido.ts              # o texto desse erro, em português
│   │   ├── descreverLinhaInvalida.ts               # o texto desse erro, em português
│   │   ├── descreverMargemInvalida.ts              # o texto desse erro, em português
│   │   ├── descreverOpcaoInvalida.ts               # o texto desse erro, em português
│   │   └── DESCRITORES_DE_ERRO_DE_CONFIGURACAO.ts  # variante do erro → função que a descreve
│   ├── avisarErrosDeConfiguracao.ts                # um só aviso por carga, sem repetir o conjunto
│   ├── carregarConfiguracao.ts                     # caso de uso: lê, valida, monta as regras e dá conta dos erros
│   ├── ConfiguracaoCarregada.ts                    # a configuração validada e as regras de exclusão montadas
│   ├── DependenciasDeCarregarConfiguracao.ts       # as portas e o filtro de que a carga precisa
│   ├── descreverErroDeConfiguracao.ts              # escolhe o texto pela variante do erro
│   ├── FiltroDeAvisoRepetido.ts                    # suprime o conjunto de erros igual ao anterior
│   ├── montarAvisosDeConfiguracao.ts               # lista de zero ou um aviso, com todos os textos
│   ├── montarContextoDoErroDeConfiguracao.ts       # só a variante e o nome da opção, para o log
│   └── registrarErrosDeConfiguracao.ts             # uma linha de aviso no log por erro
├── exclusao_problemas/
│   ├── erro/
│   │   ├── descreverConfiguracaoRecusada.ts        # o texto do erro de gravação recusada
│   │   ├── descreverDiagnosticoNaoExcluivel.ts     # o texto do erro de problema sem regra
│   │   ├── descreverSemEditorAtivo.ts              # o texto do erro de não haver editor de texto ativo
│   │   ├── descreverSemProblemaNaLinha.ts          # o texto do erro de a linha do cursor não mostrar problema
│   │   └── DESCRITORES_DE_ERRO_DE_EXCLUSAO.ts      # variante do erro → função que a descreve
│   ├── adicionarExclusaoDoProblema.ts              # monta a regra e a grava pela fila de escritas
│   ├── DependenciasDaGravacaoDeExclusao.ts         # o escritor e a fila de escritas
│   ├── DependenciasDeExcluirProblema.ts            # a gravação, mais o log e a notificação de erro
│   ├── DependenciasDeExcluirProblemaDaLinha.ts     # o que excluir um problema usa, mais o que o localiza
│   ├── DependenciasDeLocalizarProblemaDoCursor.ts  # o cursor, a fonte de diagnósticos e as regras vigentes
│   ├── descreverErroDeExclusao.ts                  # escolhe o texto pela variante do erro
│   ├── escolherProblemaDaLinha.ts                  # o mais grave da linha que as regras não escondem
│   ├── excluirProblema.ts                          # caso de uso: grava e, na falha, registra e avisa
│   ├── excluirProblemaDaLinha.ts                   # caso de uso: localiza o problema da linha do cursor e o exclui
│   └── localizarProblemaDoCursor.ts                # lê o cursor e escolhe o problema da linha, ou o motivo de não haver
├── portas/
│   ├── atraso/
│   │   └── EstrategiaDeAtraso.ts                   # decide quando atualizar depois de os diagnósticos mudarem
│   ├── configuracao/
│   │   ├── EscritorDeConfiguracao.ts               # grava a exclusão por fonte, devolvendo Resultado
│   │   └── LeitorDeConfiguracao.ts                 # lê a configuração crua, como unknown
│   ├── decoracao/
│   │   ├── DecoracaoDeLinha.ts                     # o que desenhar numa linha: realce e texto
│   │   └── DesenhistaDeDecoracoes.ts               # substitui as decorações de um documento
│   ├── diagnosticos/
│   │   └── FonteDeDiagnosticos.ts                  # os diagnósticos de um documento
│   ├── editor/
│   │   ├── LeitorDoCursor.ts                       # onde o cursor está, ou nenhum editor ativo
│   │   └── PosicaoDoCursor.ts                      # o documento e a linha do cursor
│   ├── log/
│   │   ├── ContextoDeLog.ts                        # os metadados de um registro, só primitivos
│   │   ├── RegistradorDeAviso.ts                   # registra o que foi contornado
│   │   ├── RegistradorDeErro.ts                    # registra uma falha, com a causa
│   │   └── RegistradorDeInfo.ts                    # registra o que acontece de normal
│   ├── notificacao/
│   │   ├── NotificadorDeAviso.ts                   # mostra um aviso ao usuário
│   │   └── NotificadorDeErro.ts                    # mostra que uma ação pedida não foi feita
│   └── traducao/
│       └── FonteDeCatalogosDeTraducao.ts           # o catálogo de uma fonte e de um idioma, ou o motivo de faltar
├── traducao/
│   ├── carregarCatalogosDeTraducao.ts              # caso de uso: o catálogo de cada fonte no idioma escolhido
│   ├── DependenciasDeCarregarCatalogosDeTraducao.ts # a porta dos catálogos e onde registrar
│   ├── registrarCarregamentoDoCatalogo.ts          # o log de cada catálogo: carregado ou indisponível
│   └── RegistradoresDoCatalogo.ts                  # onde registrar a informação e o aviso
└── README.md
```

## Exemplo de uso

O trecho mostra o contrato dos casos de uso. Quem o escreve de verdade é a `composicao`, que ainda não existe: ela cria
as memórias e os filtros uma vez, é dona deles e liga as portas aos adaptadores.

```typescript
const memoria: MemoriaDeDecoracoes = new Map();
const memoriaDoLimite: MemoriaDoLimiteDeMensagens = new Map();
const catalogos = await carregarCatalogosDeTraducao(
	{ fonte: fonteDeCatalogos, registradorDeInfo, registradorDeAviso },
	'pt-br',
);
// catalogos: um catálogo por fonte carregada; vazio com o idioma 'original' ou se nenhum pôde ser carregado.

const carregada = carregarConfiguracao({
	leitor,
	registradorDeInfo,
	registradorDeAviso,
	notificador,
	filtro: new FiltroDeAvisoRepetido(),
});
// carregada.configuracao: a configuração validada. Opção inválida vale o padrão, o log recebe uma linha por erro e o
// usuário recebe um só aviso, que não se repete se o conjunto de erros for o mesmo da carga anterior.

atualizarDecoracoes(
	{ fonte, desenhista, memoria, registradorDeInfo, memoriaDoLimite, catalogos },
	{ documento, areaVisivel, carregada },
);
// O desenhista recebe uma decoração por linha com problema. Chamar de novo com os mesmos diagnósticos não gera
// chamada; quando o último problema some, ele recebe a lista vazia.

esquecerDecoracoesDoDocumento(memoria, documento);
// Ao fechar o documento, a memória dele é liberada.
```

## Dependências externas

Nenhuma. A camada usa só a biblioteca padrão do ECMAScript (`Map`, `Set`, `Promise`, `Array`, `JSON`) e o `setTimeout`
global, que existe tanto no Node quanto no ambiente web do editor, e depende apenas do `dominio`. Não importa `vscode`
nem módulo do Node, e nada de rede: isso vive nos adaptadores. Como não há dependência de execução, não há cadeia de
licenças a mapear para esta camada.

## Testes

Vitest, sem dependência além das de desenvolvimento do projeto. Os testes **não** moram aqui: ficam em
`teste/unitario/aplicacao/`, espelhando estes caminhos, rodam no Node sem o editor, e cada bloco de teste leva TSDoc com
o caso e o motivo dele (`docs/padronizacao/qualidade/TESTES.md`). As portas são substituídas por `vi.fn` tipados pela
própria interface, de modo que o teste confere só o que a aplicação pede a elas. As fábricas de dado de teste ficam em
`teste/fixtures/` (`construirDiagnostico`, `construirGrupoPorLinha`, `documentoDe`, `linhaDe`).

### Árvore dos testes

```text
teste/unitario/aplicacao/
├── atualizacao_decoracoes/
│   ├── atualizarDecoracoes.teste.ts
│   ├── esquecerDecoracoesDoDocumento.teste.ts
│   ├── esquecerLimiteDoDocumento.teste.ts
│   ├── filtrarAvisoDeLimite.teste.ts
│   ├── filtrarDecoracoesRepetidas.teste.ts
│   ├── limparDecoracoes.teste.ts
│   ├── montarDecoracaoDaLinha.teste.ts
│   ├── montarDecoracoesDoDocumento.teste.ts
│   ├── montarTextoDaLinha.teste.ts
│   └── registrarLimiteDeMensagens.teste.ts
├── concorrencia/
│   ├── cederOProcesso.teste.ts
│   ├── EmissorDeGeracao.teste.ts
│   └── SerializadorDeOperacoes.teste.ts
├── configuracao/
│   ├── erro/
│   │   ├── descreverConfiguracaoMalFormada.teste.ts
│   │   ├── descreverExclusaoSemFonte.teste.ts
│   │   ├── descreverExpressaoRegularInvalida.teste.ts
│   │   ├── descreverIdiomaInvalido.teste.ts
│   │   ├── descreverLinhaInvalida.teste.ts
│   │   ├── descreverMargemInvalida.teste.ts
│   │   └── descreverOpcaoInvalida.teste.ts
│   ├── avisarErrosDeConfiguracao.teste.ts
│   ├── carregarConfiguracao.teste.ts
│   ├── descreverErroDeConfiguracao.teste.ts
│   ├── FiltroDeAvisoRepetido.teste.ts
│   ├── montarAvisosDeConfiguracao.teste.ts
│   ├── montarContextoDoErroDeConfiguracao.teste.ts
│   └── registrarErrosDeConfiguracao.teste.ts
├── exclusao_problemas/
│   ├── erro/
│   │   ├── descreverConfiguracaoRecusada.teste.ts
│   │   ├── descreverDiagnosticoNaoExcluivel.teste.ts
│   │   ├── descreverSemEditorAtivo.teste.ts
│   │   └── descreverSemProblemaNaLinha.teste.ts
│   ├── adicionarExclusaoDoProblema.teste.ts
│   ├── descreverErroDeExclusao.teste.ts
│   ├── escolherProblemaDaLinha.teste.ts
│   ├── excluirProblema.teste.ts
│   ├── excluirProblemaDaLinha.teste.ts
│   └── localizarProblemaDoCursor.teste.ts
└── traducao/
    ├── carregarCatalogosDeTraducao.teste.ts
    └── registrarCarregamentoDoCatalogo.teste.ts
```

### Executar

```bash
pnpm exec vitest run teste/unitario/aplicacao
```

### Cobertura

O gate é de **100%** de instruções, ramos, funções e linhas em `src/aplicacao` (`vitest.config.mts`), medido por
`pnpm run testar:cobertura`. Além do gate, cada peça tem o teste que falharia sem ela; a tabela abaixo é o inventário, e
deve ser atualizada a cada PR que mudar a árvore.

| Peça | Teste que a cobre |
|---|---|
| `EmissorDeGeracao` | `EmissorDeGeracao.teste.ts` (a geração nova não nasce cancelada, abrir outra cancela **todas** as anteriores, dois emissores independentes) |
| `SerializadorDeOperacoes` | `SerializadorDeOperacoes.teste.ts` (a segunda só começa depois da primeira, na ordem, e a falha de uma não para a fila) |
| `cederOProcesso` | `cederOProcesso.teste.ts` (relógio falso: só resolve quando o ciclo avança, e depois do que já estava agendado) |
| `carregarConfiguracao` | `carregarConfiguracao.teste.ts` (padrão sem erro, opção inválida ignorada, exclusão inválida só some ela, não objeto vira o padrão, log toda carga e aviso uma vez) |
| `avisarErrosDeConfiguracao`, `FiltroDeAvisoRepetido`, `montarAvisosDeConfiguracao` | os três `*.teste.ts` (um aviso por carga, conjunto igual suprimido, o mesmo erro volta a avisar depois de uma carga sem erros) |
| `montarContextoDoErroDeConfiguracao`, `registrarErrosDeConfiguracao` | os dois `*.teste.ts` (só variante e nome da opção; nunca o texto escrito pelo usuário) |
| `descreverErroDeConfiguracao` e as sete funções de `configuracao/erro/` | os oito `*.teste.ts` (o despachante só escolhe; o texto é conferido em cada função, e o valor recebido de uma opção inválida nunca aparece) |
| `atualizarDecoracoes` | `atualizarDecoracoes.teste.ts` (uma decoração por linha, o mais grave da linha, excluído nunca desenhado, texto só na área visível acima do teto, sem chamada repetida, lista vazia limpa, limite registrado uma vez) |
| `limparDecoracoes` | `limparDecoracoes.teste.ts` (só desenha se havia decorações, e a próxima atualização redesenha) |
| `filtrarDecoracoesRepetidas`, `esquecerDecoracoesDoDocumento` | os dois `*.teste.ts` (memória por documento, documento novo conta como vazio, esquecer não afeta os demais) |
| `filtrarAvisoDeLimite`, `esquecerLimiteDoDocumento`, `registrarLimiteDeMensagens` | os três `*.teste.ts` (avisa na transição, não repete, avisa de novo ao sair e voltar; o documento nunca vai ao log) |
| `montarTextoDaLinha`, `montarDecoracaoDaLinha`, `montarDecoracoesDoDocumento` | os três `*.teste.ts` (modelo, corte no máximo, `texto` e `margem` omitidos sem texto, a margem da configuração e não uma fixa, ordem dos grupos, e a tradução antes do modelo e do corte, com a fonte sem catálogo mantida) |
| `carregarCatalogosDeTraducao`, `registrarCarregamentoDoCatalogo` | os dois `*.teste.ts` em `traducao/` (idioma original não pede nada, catálogo carregado vai ao mapa e ao log com a contagem, indisponível fica fora do mapa e vai ao log só com fonte, idioma e motivo) |
| `adicionarExclusaoDoProblema` | `adicionarExclusaoDoProblema.teste.ts` (grava a regra, devolve a recusa do editor, nada gravado sem fonte, e a segunda exclusão só grava depois da primeira) |
| `excluirProblema`, `descreverErroDeExclusao` e as quatro funções de `exclusao_problemas/erro/` | os `*.teste.ts` de mesmo nome (sem aviso no sucesso, log só com a variante, o motivo do editor nunca vai ao log nem ao usuário, e cada variante entregue à função que a descreve) |
| `escolherProblemaDaLinha` | `escolherProblemaDaLinha.teste.ts` (o mais grave em qualquer ordem, só a linha pedida, o escondido por regra ignorado, e `semProblemaNaLinha` sem problema ou com todos escondidos) |
| `localizarProblemaDoCursor` | `localizarProblemaDoCursor.teste.ts` (o problema da linha consultando só o documento do cursor, `semEditorAtivo` sem consultar a fonte, e `semProblemaNaLinha`) |
| `excluirProblemaDaLinha` | `excluirProblemaDaLinha.teste.ts` (grava a regra do problema da linha, o mais grave com vários, avisa sem gravar nem registrar log sem editor ou sem problema, e deixa a falha da exclusão a cargo de `excluirProblema`) |

Peças sem teste próprio, cobertas junto de quem as torna observáveis (são só tipos, interfaces ou dados):

| Peça sem teste próprio | Coberta junto de | Por quê |
|---|---|---|
| Todas as interfaces de `portas/` e `ContextoDeLog` | os testes dos casos de uso, que as substituem por `vi.fn` | contratos sem código executável |
| `Descartavel`, `SinalDeCancelamento` | `EmissorDeGeracao` | interfaces; o emissor devolve o `SinalDeCancelamento` |
| `Dependencias...` e `PedidoDeAtualizacao`, `ConfiguracaoCarregada` | os testes dos casos de uso que as recebem | só descrevem a forma do argumento ou do retorno |
| `MemoriaDeDecoracoes`, `MemoriaDoLimiteDeMensagens` | os testes de `filtrar...` e `esquecer...` | tipos `Map` só de dado |
| `DESCRITORES_DE_ERRO_DE_CONFIGURACAO`, `DESCRITORES_DE_ERRO_DE_EXCLUSAO` | `descreverErroDeConfiguracao`, `descreverErroDeExclusao` | tabelas de dados, exercitadas pelo despachante; o tipo obriga uma entrada por variante |

### Ainda não existe

Registrado para quem mexer na camada não achar que foi esquecido:

- **Nenhum consumidor da camada**: `composicao` e `adaptadores` ainda não existem. Até lá, `cederOProcesso`,
  `EmissorDeGeracao`, `Descartavel` e `SinalDeCancelamento` não têm quem os use fora dos testes, e o `esquecer...` ao
  fechar um documento não tem quem o chame.
- **Transmutações** (severidade e estilo): `atualizarDecoracoes` não as aplica, porque o grupo de configuração delas
  ainda não existe no domínio. Quando existir, a severidade entra antes de agrupar e ordenar, e `DecoracaoDeLinha`
  ganha o campo que o adaptador usa para escolher o tipo de decoração.
- **Alinhamento das mensagens numa coluna**: `montarDecoracaoDaLinha` preenche `margem` com a distância fixa entre o
  fim da linha e a mensagem (`mensagem.margem`), mas o grupo de alinhamento ainda não está na configuração, então a
  margem não é calculada para alinhar as mensagens de várias linhas na mesma coluna.
- **Navegação entre problemas, gutter, hover, barra de status e `CodeLens`**: fatias futuras.

## Evolução

| PR | Mudança no contrato desta camada |
|---|---|
| `#2` | Cria a camada: `portas`, `concorrencia`, `configuracao`, `atualizacao_decoracoes` e `exclusao_problemas`. Nenhuma outra camada depende dela ainda. |
| `#18` | Excluir o problema da linha do cursor: a porta `LeitorDoCursor` (com `PosicaoDoCursor`), `excluirProblemaDaLinha`, `localizarProblemaDoCursor` e `escolherProblemaDaLinha`. `ErroDeExclusao` ganha as variantes `semEditorAtivo` e `semProblemaNaLinha`, com a função que descreve cada uma. |
| `#20` | Correção: `montarDecoracaoDaLinha` passa a preencher `margem` com `mensagem.margem` quando a linha recebe texto. Antes a decoração nunca levava a margem, e a opção não tinha efeito. |
| `#23` | Tradução da mensagem: `DependenciasDeAtualizarDecoracoes` ganha o campo obrigatório `catalogos`, e `montarTextoDaLinha`, `montarDecoracaoDaLinha` e `montarDecoracoesDoDocumento` passam a receber os catálogos como último argumento. Acrescenta a porta `FonteDeCatalogosDeTraducao`, o caso de uso `carregarCatalogosDeTraducao` e `descreverIdiomaInvalido`, registrada em `DESCRITORES_DE_ERRO_DE_CONFIGURACAO`. |
