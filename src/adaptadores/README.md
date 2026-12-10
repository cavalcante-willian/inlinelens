# adaptadores

Camada de adaptadores: o que implementa as portas da aplicação e fala com o mundo, que é o editor, o tempo e o sistema.
É a única camada, com a composição, que pode importar `vscode`. **Depende de `dominio` e de `aplicacao`** (implementa as
interfaces que a aplicação declara em `portas/`), e **nunca importa `composicao`**: quem escolhe qual adaptador cada
porta recebe é a composição. A regra é imposta pelo ESLint (`no-restricted-imports`), e não pelo compilador: ver
`docs/padronizacao/fundamentos/ESTRUTURA.md`.

## Propósito

Traduz. Na fronteira, os tipos do editor viram os tipos do domínio, **uma vez**, num ponto conhecido: se o editor mudar
(um campo novo, um valor que passa a vir `undefined`), o ponto de mudança é sempre este pacote, nunca a lógica que não
deveria saber como o editor representa um diagnóstico. Uma resposta da API de formato inesperado é tratada aqui, na
conversão, com um valor seguro definido, e nenhum `unknown` segue para dentro da aplicação.

A camada tem o que **não precisa do editor em execução** (o atraso e as conversões puras, verificados em Node) e, desde
a infraestrutura de integração, o primeiro adaptador que chama a API de verdade, a fonte de diagnósticos, verificado
dentro do editor. Os demais ainda não existem (ver "Ainda não existe").

- **`atraso`**: decide quando a atualização acontece depois de os diagnósticos mudarem, que é a única parte com tempo.
  `criarAtrasoComDebounce` recebe a espera e quem atualiza, e devolve dois objetos sobre o **mesmo** estado
  (`AtrasoCriado`): a `estrategia`, a porta `EstrategiaDeAtraso` que a aplicação usa, com um método só, e o
  `descartavel`, que fica com o dono e libera o temporizador. A atualização só acontece depois de um intervalo sem
  eventos novos, entrega de uma vez os documentos de todos os eventos que se acumularam (sem repetição) e cada evento
  recomeça a espera. Com a espera em `0` é a **fusão no mesmo ciclo**: os eventos do mesmo instante viram uma só
  atualização, no ciclo seguinte. O estado (`EstadoDoAtraso`) é só dado, feito de coleções mudadas por método, e cada
  comportamento é uma função (`acumularDocumentosPendentes`, `reiniciarTemporizadorDoAtraso`,
  `entregarDocumentosPendentes`, `cancelarTemporizadorDoAtraso`, `descartarAtraso`). Cancelar **remove** o temporizador,
  de modo que o callback nunca roda depois, sem uma marca de "descartado".
- **`vscode/diagnosticos`**: as conversões puras do que o editor entrega para o domínio. `converterSeveridade` leva o
  valor numérico de `DiagnosticSeverity` (a tabela `SEVERIDADE_POR_VALOR_DO_EDITOR`, de 0 a 3) para a `Severidade`, e um
  valor desconhecido vira `informacao`, em vez de deixar passar um `undefined`. `converterCodigoDoDiagnostico` leva o
  `code` (texto, número ou o objeto `{ value, target }`) para `string | undefined`, com `converterValorDeCodigo` para o
  texto e o número, e qualquer outro formato vira ausência. `normalizarDocumento` leva a `Uri` ao `Documento` pela
  forma textual, porque o mesmo documento chega em objetos que podem ou não ser a mesma referência e nunca se compara
  por `===`. Nenhuma delas importa `vscode` em execução, só em tipo, que é apagado: por isso rodam em Node. O teste da
  severidade fixa os números que a tabela assume, e conferi-los contra o enum real do editor é papel do teste de
  integração `SeveridadeDoDiagnostico`.
- **`criarFonteDeDiagnosticosDoEditor`**: a implementação de `FonteDeDiagnosticos`, o único ponto que chama
  `languages.getDiagnostics`. Como não tem estado, é uma função que devolve a porta, e não uma classe. A porta recebe o
  `Documento` (a forma textual da `Uri`), e a fonte o devolve ao editor com `Uri.parse`. A conversão de cada
  diagnóstico é `converterDiagnostico`, que lê a severidade e o código como normalização e as duas linhas como
  validação (`lerLinha`): uma linha inválida recusa o diagnóstico inteiro. `listarDiagnosticosConvertidos` converte a
  lista de um documento e **descarta** o diagnóstico recusado, com um aviso que leva só a variante do erro, nunca a
  mensagem do problema, e sem derrubar os outros. O parâmetro dessas conversões é `DiagnosticoDoEditor`, uma interface
  por estrutura com só os campos usados, que o `Diagnostic` do editor satisfaz sem conversão: é o que deixa as duas
  rodarem em Node. Só `criarFonteDeDiagnosticosDoEditor` importa `vscode` em execução.
- **`observarMudancaDeDiagnosticos`** (em `vscode/eventos/`): escuta `onDidChangeDiagnostics` e avisa a
  `EstrategiaDeAtraso` dos documentos afetados. Só traduz o evento: `listarDocumentosDoEvento` leva cada endereço do
  evento a `normalizarDocumento` e descarta, com um aviso só com a variante, o que não tem identidade; o callback passa
  por `protegerCallbackDoEditor`. Recebe as dependências (`DependenciasDoObservadorDeDiagnosticos`: a estratégia e as
  portas de aviso e de erro) e devolve um `Descartavel`.
- **`observarMudancaDeConfiguracao`** (em `vscode/eventos/`): escuta `onDidChangeConfiguration` e chama `aoMudar` só
  quando a mudança atinge a seção observada (`affectsConfiguration`): o editor avisa de toda mudança de configuração,
  de qualquer extensão. `aoMudar` não recebe argumento, porque quem reage lê a configuração de novo. O callback passa
  por `protegerCallbackDoEditor`: uma falha de quem reage vai ao log de erro e o observador continua ativo. Recebe as
  dependências (`DependenciasDoObservadorDeConfiguracao`: a seção, o `aoMudar` e a porta de erro) e devolve um
  `Descartavel`. Importa `vscode` em execução, então fica fora do gate e é provado no editor.
- **`observarRolagemDoEditor`**, **`observarMudancaDeEditoresVisiveis`** e **`observarFechamentoDeDocumento`** (em
  `vscode/eventos/`): três observadores, cada um com as suas dependências em arquivo próprio, que só traduzem o evento
  e passam por `protegerCallbackDoEditor`. O primeiro escuta `onDidChangeTextEditorVisibleRanges` e avisa a
  `EstrategiaDeAtraso` do documento rolado (a mesma dos diagnósticos, que funde a rolagem contínua). O segundo escuta
  `onDidChangeVisibleTextEditors` e chama `aoMudar` sem argumento: um editor que aparece, some ou é dividido começa sem
  decorações, e o que fazer com isso é de quem reage. O terceiro escuta `onDidCloseTextDocument` e entrega a `aoFechar`
  o documento na forma textual (`listarDocumentosDoEvento`). Um documento aberto por `workspace.openTextDocument` **não
  fecha** quando os editores dele fecham (catálogo em `runtime/VSCODE.md`), então para a extensão ele segue aberto.
  Importam `vscode` em execução, ficam fora do gate e são provados no editor.
- **`protegerCallbackDoEditor`** (em `vscode/fronteira/`): o único `catch` que **não** converte a falha numa variante,
  porque, nesse ponto, ela é um defeito. Envolve o que o editor chama: a operação roda na hora, e o que ela lança ou
  rejeita chega a `aoFalhar` com a causa original, sem atravessar para o editor e sem virar um estado "normal". No
  observador, `aoFalhar` registra a causa em nível de erro e **não notifica o usuário**, porque evento só vai ao log.
  Não importa `vscode`.
- **`criarLeitorDeConfiguracaoDoEditor`** (em `vscode/configuracao/`): a implementação de `LeitorDeConfiguracao`, o
  único ponto que lê a configuração. Recebe o nome da seção (`inlinelens`) e, a cada `ler()`, pede a subárvore ao editor
  com `workspace.getConfiguration().get(secao)`, já resolvida entre os escopos e com os padrões do manifesto, e a
  devolve como `unknown`: quem valida é o domínio, e uma opção inválida cai no padrão só ela. Não repassa o objeto de
  `getConfiguration(secao)`, que mistura as opções com os métodos `has`, `get`, `update` e `inspect`. Não guarda a
  leitura anterior, para enxergar o que o usuário acabou de mudar. Uma seção sem nenhuma opção registrada é `undefined`,
  e o domínio a trata como configuração mal formada, com o padrão.
- **`criarEscritorDeConfiguracaoDoEditor`** (em `vscode/configuracao/`): a implementação de `EscritorDeConfiguracao`,
  o único ponto que grava a configuração. Só orquestra, na ordem, e cada passo é uma função própria:
  `lerFontesGravadasPeloUsuario` relê a lista **do escopo do usuário** (`globalValue` de `inspect`, e não o valor
  resolvido, que copiaria para o usuário o que veio do espaço de trabalho), `acrescentarRegraNaListaDeExclusao` decide a
  lista nova e `gravarListaDeExclusaoNoEditor` grava e converte a rejeição do editor em
  `ConfiguracaoRecusadaPeloEditor`, sem um `try/catch`, porque a promessa da gravação trata os dois desfechos. Um valor
  atual que não é uma lista de textos **recusa** a operação em vez de ser sobrescrito, e a causa da rejeição vai em
  texto (`descreverCausaDaRecusa`), para o log.
- **`criarDesenhistaDeDecoracoesDoEditor`** (em `vscode/decoracao/`): a implementação de `DesenhistaDeDecoracoes`, e
  **dono dos quatro tipos de decoração**, um por severidade, criados uma vez (o editor não os libera sozinho). Devolve
  um `DesenhistaCriado`: o `desenhista`, que a aplicação usa, e o `descartavel`, que libera os tipos. Como
  `setDecorations` é do editor, e não do documento, cada `desenhar` percorre os editores visíveis do documento
  (`editoresDoDocumento`, pela forma textual do endereço, e não por referência), e em cada um
  `aplicarDecoracoesNoEditor` faz uma chamada por severidade, **sempre as quatro**: a lista vazia é o que limpa o que
  o tipo mostrava. O que não varia de problema para problema (a linha inteira realçada e a cor da mensagem) fica no
  tipo, criado uma vez; as opções de instância só levam o texto e a margem, e são **omitidas**, e não esvaziadas,
  quando não há mensagem, porque o editor cria um estilo para cada combinação distinta. As peças que não dependem da
  classe do editor recebem o intervalo e o editor por estrutura, e rodam em Node. Um documento sem editor visível não
  recebe nada.
- **`criarNotificadorDeAviso` e `criarNotificadorDeErro`** (em `vscode/notificacao/`): as implementações de
  `NotificadorDeAviso` e de `NotificadorDeErro`, uma por porta, cada uma em arquivo próprio: a primeira mostra o texto
  como uma mensagem de aviso, e a segunda como uma mensagem de erro. O texto chega pronto, em português, de quem decidiu
  notificar, e é mostrado como veio. A promessa que o editor devolve só se resolve quando o usuário dispensa a
  mensagem, então **não é esperada**: notificar não bloqueia quem notifica. Cada uma recebe a janela por estrutura, só
  com o método do seu nível (`JanelaDeAvisos` e `JanelaDeErros`, uma por arquivo): o `window` do editor as satisfaz sem
  conversão, e é a composição quem o entrega. Rodam em Node com uma janela falsa. A mensagem não leva atalho nem ação:
  só informa.
- **`criarLeitorDoCursorDoEditor`** (em `vscode/cursor/`): a implementação de `LeitorDoCursor` sobre o editor de texto
  ativo. Lê a cada chamada e não guarda nada: o editor ativo e o cursor mudam o tempo todo. Sem editor ativo, a leitura
  é a ausência. A conversão é de `lerPosicaoDoCursor`, que recebe o editor por estrutura (`EditorComCursor`) e roda em
  Node: o documento passa por `normalizarDocumento`, a linha por `lerLinha`, e se um dos dois não é válido o resultado é
  a ausência. O cursor é a extremidade ativa da seleção.
- **`registrarComandoExcluirProblema`** (em `vscode/comandos/`): registra `inlinelens.excluirProblema`, cujo
  identificador está em `ID_DO_COMANDO_EXCLUIR_PROBLEMA` e é o mesmo que o manifesto declara (um teste confere). Só liga
  o comando ao `aoExecutar` das dependências (`DependenciasDoComandoExcluirProblema`): o que excluir e o que mostrar ao
  usuário são do caso de uso. Ignora os argumentos com que o editor o chama, e o que executa passa por
  `protegerCallbackDoEditor`, então uma falha inesperada vai ao log de erro, com a causa, e o comando continua
  registrado. Devolve o `Descartavel` que cancela o registro.
- **`criarRegistradorDeInfo`, `criarRegistradorDeAviso` e `criarRegistradorDeErro`** (em `vscode/log/`): as
  implementações das três portas de log, uma por nível e cada uma em arquivo próprio, sobre um **canal de saída do tipo
  log** do editor (`createOutputChannel` com `{ log: true }`), que a composição cria e libera. O nível mínimo que o
  usuário vê é do próprio canal, controlado pelo editor: o registrador sempre escreve. Cada um recebe só o método do
  seu nível, por estrutura (`CanalDeInfo`, `CanalDeAviso` e `CanalDeErro`), e rodam em Node com um canal falso. A linha
  é a mensagem seguida dos metadados em pares `chave=valor` (`montarLinhaDeLog` e `formatarContextoDeLog`): o texto
  vai entre aspas, como JSON, para uma quebra de linha num metadado não forjar uma linha de log, e o valor `undefined`
  é omitido. O de erro escreve a linha e, quando há causa, **uma segunda chamada só com ela**
  (`listarCausaDaFalha` e `normalizarCausaDaFalha`): o canal só escreve a pilha de um `Error` quando ele é o argumento
  principal, e como argumento extra mostra só a mensagem. A causa nunca é engolida.
- **`lerAreaVisivelDoDocumento`** (em `vscode/visibilidade/`): lê do editor o trecho que o usuário vê de um documento,
  o `AreaVisivel` que o pedido de atualização carrega. Não implementa porta: o pedido é montado por quem chama o caso
  de uso, e a leitura é uma função, sem estado. Reúne os `visibleRanges` de todos os editores visíveis do documento
  (`reunirAreaVisivel`) na menor área contínua, da menor linha de início à maior de fim: numa divisão ou com trechos
  dobrados, um trecho a mais custa pouco, e um a menos deixaria um editor sem mensagem. As linhas passam por
  `lerLinha`. Um documento sem editor visível, ou com uma linha inválida, não tem área (`undefined`), e quem chama
  não tem o que desenhar. `reunirAreaVisivel` recebe os editores por estrutura (`EditorComAreaVisivel`) e roda em Node.
  `listarDocumentosVisiveis`, na mesma pasta, lista os documentos dos editores visíveis (reaproveita
  `listarDocumentosDoEvento`, com o mesmo registro de endereço descartado): é com ela que a primeira atualização,
  na ativação, sabe o que atualizar, já que os diagnósticos que o editor já tinha não geram evento.
- **`criarFonteDeCatalogosDoEditor`** (em `vscode/traducao/`): a implementação de `FonteDeCatalogosDeTraducao`. Recebe a
  pasta da extensão e lê, com `workspace.fs`, os dois arquivos de `catalogos/<pasta>/`, o dos modelos originais e o do
  idioma, em paralelo (`lerArquivoDoCatalogo`). Só a falha do sistema de arquivos do editor (`FileSystemError`) vira o
  motivo `naoLido`; qualquer outra rejeição é relançada, para um defeito não ser mascarado. O que roda em Node é puro e
  tem teste: `decodificarJson` lê o UTF-8 e devolve `undefined` quando o texto não é JSON, `decodificarArquivoLido`
  decodifica só um arquivo que foi lido, e `montarCatalogoDosArquivos` devolve o motivo do primeiro arquivo não lido, ou
  entrega os dois conteúdos a `montarCatalogoDeTraducao`, que recusa o que não é um catálogo com o motivo `invalido`.

## Estrutura

Convenção aplicada em toda a camada, registrada em `docs/padronizacao/fundamentos/ESTRUTURA.md`: **um item público por
arquivo**, com o nome do arquivo igual ao do item, e cada arquivo com uma única razão para mudar. Como na aplicação, o
estado que serve a mais de um comportamento é só dado, com uma função por comportamento, e a fábrica devolve um objeto
por papel. A lógica que não depende da API do editor sai do adaptador e vira função própria, testada como unidade pura.

```text
adaptadores/
├── atraso/
│   ├── acumularDocumentosPendentes.ts              # soma os documentos do evento, sem repetição
│   ├── AtrasoCriado.ts                             # a estratégia e o descartável, sobre o mesmo estado
│   ├── cancelarTemporizadorDoAtraso.ts             # remove o temporizador agendado, se houver
│   ├── criarAtrasoComDebounce.ts                   # a fábrica; espera 0 é a fusão no mesmo ciclo
│   ├── criarEstadoDoAtraso.ts                      # o estado de um atraso novo, vazio
│   ├── descartarAtraso.ts                          # cancela o temporizador e esquece os pendentes
│   ├── entregarDocumentosPendentes.ts              # entrega a quem atualiza e esvazia o estado
│   ├── EstadoDoAtraso.ts                           # o temporizador e os documentos pendentes (só dado)
│   └── reiniciarTemporizadorDoAtraso.ts            # cada evento recomeça a espera
├── vscode/
│   ├── comandos/
│   │   ├── DependenciasDoComandoExcluirProblema.ts  # o que executar e a porta de erro
│   │   ├── ID_DO_COMANDO_EXCLUIR_PROBLEMA.ts       # `inlinelens.excluirProblema`, o mesmo do manifesto
│   │   └── registrarComandoExcluirProblema.ts      # registra o comando; a falha vai ao log de erro
│   ├── cursor/
│   │   ├── criarLeitorDoCursorDoEditor.ts          # implementa LeitorDoCursor sobre o editor ativo
│   │   ├── EditorComCursor.ts                      # o endereço e a linha do cursor, por estrutura
│   │   └── lerPosicaoDoCursor.ts                   # editor → documento e linha, ou a ausência
│   ├── decoracao/
│   │   ├── agruparDecoracoesPorSeveridade.ts       # um grupo por severidade; as quatro sempre, vazias limpam o tipo
│   │   ├── aplicarDecoracoesNoEditor.ts            # uma chamada de setDecorations por severidade, sempre as quatro
│   │   ├── criarDesenhistaDeDecoracoesDoEditor.ts  # implementa DesenhistaDeDecoracoes; dono dos tipos de decoração
│   │   ├── criarIntervaloDaLinha.ts                # o intervalo vazio no começo da linha, do editor
│   │   ├── criarTipoDeDecoracao.ts                 # o tipo de uma severidade: linha inteira e mensagem, cores do tema
│   │   ├── criarTiposDeDecoracao.ts                # os quatro tipos, um por severidade
│   │   ├── DesenhistaCriado.ts                     # o desenhista e o descartável que libera os tipos
│   │   ├── editoresDoDocumento.ts                  # os editores visíveis de um documento, pela forma textual
│   │   ├── EditorDeDecoracoes.ts                   # só o setDecorations de um editor, por estrutura
│   │   ├── IDS_DE_COR_DO_TEMA.ts                   # as cores do tema de cada severidade (provisório)
│   │   ├── montarOpcaoDeDecoracao.ts               # o intervalo e, só com mensagem, as opções de instância
│   │   ├── montarOpcoesDoGrupo.ts                  # uma opção por decoração, na ordem de entrada
│   │   ├── montarRenderOptionsDaMensagem.ts        # o texto e, só quando existe, a margem
│   │   ├── OpcaoDeDecoracao.ts                     # o formato de uma decoração, com o intervalo como parâmetro
│   │   ├── RenderOptionsDaMensagem.ts              # o formato das opções de instância da mensagem
│   │   └── SEVERIDADES_DESENHADAS.ts               # as quatro severidades, da mais grave para a menos grave
│   ├── configuracao/
│   │   ├── acrescentarRegraNaListaDeExclusao.ts    # a lista atual + a regra → a lista nova; valor inválido recusa
│   │   ├── criarEscritorDeConfiguracaoDoEditor.ts  # implementa EscritorDeConfiguracao; orquestra os três passos
│   │   ├── criarLeitorDeConfiguracaoDoEditor.ts    # implementa LeitorDeConfiguracao; lê a seção por get, como unknown
│   │   ├── descreverCausaDaRecusa.ts               # a causa da rejeição do editor, em texto, para o log
│   │   ├── gravarListaDeExclusaoNoEditor.ts        # grava no escopo do usuário; rejeição vira ErroDeEscrita
│   │   └── lerFontesGravadasPeloUsuario.ts         # o globalValue de exclusao.fontes, sem a mescla dos escopos
│   └── diagnosticos/
│       ├── converterCodigoDoDiagnostico.ts         # o code (texto, número ou objeto) → string | undefined
│       ├── converterDiagnostico.ts                 # o diagnóstico do editor → Diagnostico; linha inválida recusa
│       ├── converterSeveridade.ts                  # o valor do editor → Severidade, com valor seguro
│       ├── converterValorDeCodigo.ts               # texto e número viram texto; o resto é ausência
│       ├── criarFonteDeDiagnosticosDoEditor.ts     # implementa FonteDeDiagnosticos; chama getDiagnostics
│       ├── DiagnosticoDoEditor.ts                  # só os campos lidos do diagnóstico, por estrutura
│       ├── listarDiagnosticosConvertidos.ts        # converte a lista; descarta e avisa o de linha inválida
│       ├── normalizarDocumento.ts                  # Uri → Documento, pela forma textual
│       └── SEVERIDADE_POR_VALOR_DO_EDITOR.ts       # a tabela 0..3 → Severidade
│   ├── eventos/
│   │   ├── DependenciasDoObservadorDeConfiguracao.ts  # a seção, o que fazer ao mudar e a porta de erro
│   │   ├── DependenciasDoObservadorDeDiagnosticos.ts  # a estratégia e as portas de aviso e de erro
│   │   ├── DependenciasDoObservadorDeEditoresVisiveis.ts  # o que fazer ao mudar e a porta de erro
│   │   ├── DependenciasDoObservadorDeFechamento.ts  # o que fazer com o documento fechado e as portas
│   │   ├── DependenciasDoObservadorDeRolagem.ts    # a estratégia e as portas de aviso e de erro
│   │   ├── listarDocumentosDoEvento.ts             # endereços do evento → Documento; descarta e avisa o vazio
│   │   ├── observarFechamentoDeDocumento.ts        # escuta o fechamento e entrega o documento fechado
│   │   ├── observarMudancaDeConfiguracao.ts        # escuta o evento e avisa quando a seção da extensão muda
│   │   ├── observarMudancaDeDiagnosticos.ts        # escuta o evento e avisa a estratégia; devolve o Descartavel
│   │   ├── observarMudancaDeEditoresVisiveis.ts    # escuta o conjunto de editores visíveis e avisa que mudou
│   │   └── observarRolagemDoEditor.ts              # escuta a rolagem e avisa a estratégia do documento rolado
│   ├── fronteira/
│   │   └── protegerCallbackDoEditor.ts             # a falha inesperada vai a aoFalhar, com a causa
│   ├── log/
│   │   ├── CanalDeAviso.ts                         # só o warn do canal, por estrutura
│   │   ├── CanalDeErro.ts                          # só o error do canal, por estrutura
│   │   ├── CanalDeInfo.ts                          # só o info do canal, por estrutura
│   │   ├── criarRegistradorDeAviso.ts              # implementa RegistradorDeAviso; a linha vai ao warn
│   │   ├── criarRegistradorDeErro.ts               # implementa RegistradorDeErro; a linha e, depois, a causa
│   │   ├── criarRegistradorDeInfo.ts               # implementa RegistradorDeInfo; a linha vai ao info
│   │   ├── formatarContextoDeLog.ts                # os metadados em pares chave=valor, sem os ausentes
│   │   ├── formatarValorDoContexto.ts              # o texto entre aspas, como JSON; número e booleano crus
│   │   ├── listarCausaDaFalha.ts                   # a causa numa lista de zero ou um item
│   │   ├── montarLinhaDeLog.ts                     # a mensagem e, quando há, os metadados
│   │   └── normalizarCausaDaFalha.ts               # o Error como está; qualquer outro valor em texto
│   ├── notificacao/
│       ├── criarNotificadorDeAviso.ts              # implementa NotificadorDeAviso; showWarningMessage, sem esperar
│       ├── criarNotificadorDeErro.ts               # implementa NotificadorDeErro; showErrorMessage, sem esperar
│       ├── JanelaDeAvisos.ts                       # só o showWarningMessage da janela, por estrutura
│       └── JanelaDeErros.ts                        # só o showErrorMessage da janela, por estrutura
│   ├── traducao/
│   │   ├── criarFonteDeCatalogosDoEditor.ts        # implementa FonteDeCatalogosDeTraducao; lê os dois arquivos
│   │   ├── decodificarArquivoLido.ts               # o JSON de um arquivo que foi lido, ou nada
│   │   ├── decodificarJson.ts                      # o JSON de um texto UTF-8, ou undefined se não é JSON
│   │   ├── lerArquivoDoCatalogo.ts                 # lê um arquivo de catalogos/; FileSystemError vira naoLido
│   │   └── montarCatalogoDosArquivos.ts            # o catálogo dos dois arquivos, ou o motivo de não servir
│   └── visibilidade/
│       ├── EditorComAreaVisivel.ts                 # só os visibleRanges do editor, por estrutura
│       ├── lerAreaVisivelDoDocumento.ts            # a área visível de um documento, dos editores visíveis dele
│       ├── listarDocumentosVisiveis.ts             # os documentos dos editores visíveis agora
│       └── reunirAreaVisivel.ts                    # a menor área contínua que contém o que os editores mostram
└── README.md
```

## Exemplo de uso

O trecho mostra o contrato do atraso. Quem o escreve de verdade é a `composicao`, que ainda não existe: ela cria o
atraso uma vez, entrega a `estrategia` a quem observa o editor e guarda o `descartavel` para o desativar.

```typescript
const atraso = criarAtrasoComDebounce(configuracao.atraso.atrasoEmMs, documentos => {
	documentos.forEach(documento => {
		atualizarDecoracoes(dependencias, { documento, areaVisivel, carregada });
	});
});

atraso.estrategia.aoMudarDiagnosticos([documentoA]);
atraso.estrategia.aoMudarDiagnosticos([documentoB, documentoA]);
// Depois da espera sem eventos novos, a atualização roda uma vez, com [documentoA, documentoB].

atraso.descartavel.dispose();
// O que estava agendado não roda, e a fila de pendentes está vazia.
```

## Dependências externas

Nenhuma em execução. A camada usa só a biblioteca padrão (`Set`, `Array`) e o `setTimeout` global, que existe tanto no
Node quanto no ambiente web do editor. O `vscode` entra só em **tipo** (`import type`), que o compilador apaga: não há
`require('vscode')` no que existe hoje. Os adaptadores que importarem `vscode` em execução ainda não existem, e a
`@types/vscode` já é dependência de desenvolvimento. Como não há dependência de execução, não há cadeia de licenças a
mapear para o que existe.

## Testes

Vitest, para o que roda em Node. Os testes **não** moram aqui: ficam em `teste/unitario/adaptadores/`, espelhando estes
caminhos, e cada bloco de teste leva TSDoc com o caso e o motivo dele (`docs/padronizacao/qualidade/TESTES.md`). O
tempo é falso (`vi.useFakeTimers`), com o relógio avançando só quando o teste manda. O que importa `vscode` em execução
não se testa com o Vitest, que não tem o módulo: é verificado por teste de integração, dentro do editor.

### Árvore dos testes

```text
teste/unitario/adaptadores/
├── atraso/
│   ├── acumularDocumentosPendentes.teste.ts
│   ├── cancelarTemporizadorDoAtraso.teste.ts
│   ├── criarAtrasoComDebounce.teste.ts
│   ├── criarEstadoDoAtraso.teste.ts
│   ├── descartarAtraso.teste.ts
│   ├── entregarDocumentosPendentes.teste.ts
│   └── reiniciarTemporizadorDoAtraso.teste.ts
└── vscode/
    ├── cursor/
    │   └── lerPosicaoDoCursor.teste.ts
    └── diagnosticos/
        ├── converterCodigoDoDiagnostico.teste.ts
        ├── converterDiagnostico.teste.ts
        ├── converterSeveridade.teste.ts
        ├── converterValorDeCodigo.teste.ts
        ├── listarDiagnosticosConvertidos.teste.ts
        └── normalizarDocumento.teste.ts
```

Também em `teste/unitario/adaptadores/vscode/`: `decoracao/` (`agruparDecoracoesPorSeveridade`,
`aplicarDecoracoesNoEditor`, `IDS_DE_COR_DO_TEMA`, `montarOpcaoDeDecoracao`, `montarOpcoesDoGrupo` e
`montarRenderOptionsDaMensagem`), `configuracao/acrescentarRegraNaListaDeExclusao.teste.ts`,
`configuracao/descreverCausaDaRecusa.teste.ts`, `configuracao/lerFontesGravadasPeloUsuario.teste.ts`,
`eventos/listarDocumentosDoEvento.teste.ts`, `fronteira/protegerCallbackDoEditor.teste.ts` e
`notificacao/criarNotificadorDeAviso.teste.ts`, `notificacao/criarNotificadorDeErro.teste.ts`, as oito de `log/`, uma
por peça pura, `traducao/decodificarJson.teste.ts`, `traducao/decodificarArquivoLido.teste.ts` e
`traducao/montarCatalogoDosArquivos.teste.ts`, e `visibilidade/reunirAreaVisivel.teste.ts`. A leitura dos arquivos reais
é conferida dentro do editor, em `teste/integracao/suite/adaptadores/FonteDeCatalogosDoEditor.teste.ts`: o catálogo do
TypeScript em português traduz uma mensagem, e uma fonte ou um idioma sem arquivo dão `naoLido`.

### Executar

```bash
pnpm exec vitest run teste/unitario/adaptadores
```

### Cobertura

O gate de **100%** (instruções, ramos, funções e linhas, em `vitest.config.mts`) cobre estas peças, que rodam em Node:
os arquivos de `atraso/`, as sete peças puras de `vscode/diagnosticos/`, as três de `vscode/configuracao/`, a de
`vscode/cursor/`, as sete de `vscode/decoracao/`, as oito de `vscode/log/`, as duas de `vscode/notificacao/`, as três
de `vscode/traducao/`, a de `vscode/visibilidade/` e as duas de `vscode/eventos/` e `vscode/fronteira/`. É uma exceção
decidida em 2026-12-09 à regra de que `adaptadores` não tem gate numérico (`docs/padronizacao/qualidade/TESTES.md`),
porque o argumento dessa regra, o de que a cobertura dentro do editor mede o que foi executado e não o que foi
verificado, não vale para o que roda em Node. A lista é por nome de arquivo: um arquivo puro novo entra nela, e um que
importa `vscode` em execução nunca entra.

| Peça | Teste que a cobre |
|---|---|
| `criarAtrasoComDebounce` | `criarAtrasoComDebounce.teste.ts` (atualiza depois da espera, junta os eventos, recomeça a espera, entrega só o que chegou depois, espera `0` funde o mesmo instante, descartar cancela e esquece, dois atrasos independentes) |
| `criarEstadoDoAtraso`, `acumularDocumentosPendentes` | os dois `*.teste.ts` (estado vazio e independente; soma, sem repetir, e aceita evento vazio) |
| `cancelarTemporizadorDoAtraso`, `descartarAtraso` | os dois `*.teste.ts` (o callback nunca roda, o estado esvazia, inofensivo sem nada agendado) |
| `entregarDocumentosPendentes`, `reiniciarTemporizadorDoAtraso` | os dois `*.teste.ts` (entrega em cópia, esvazia antes de chamar, mantém o que chega durante a atualização, recomeça a contagem, um só temporizador) |
| `converterSeveridade`, `SEVERIDADE_POR_VALOR_DO_EDITOR` | `converterSeveridade.teste.ts` (os quatro valores, o desconhecido vira `informacao`, a tabela tem exatamente as quatro entradas) |
| `converterValorDeCodigo`, `converterCodigoDoDiagnostico` | os dois `*.teste.ts` (texto, número e objeto `{ value, target }`; qualquer outro formato é ausência, e o objeto aninhado não é descido) |
| `normalizarDocumento` | `normalizarDocumento.teste.ts` (a forma textual é o documento, dois objetos iguais dão o mesmo, vazio é `DocumentoInvalido`) |
| `converterDiagnostico` | `converterDiagnostico.teste.ts` (o mínimo sem fonte nem código, fonte e código quando existem, várias linhas, código desconhecido é ausência, linha inicial ou final inválida recusa com o valor recebido) |
| `listarDiagnosticosConvertidos` | `listarDiagnosticosConvertidos.teste.ts` (lista vazia, ordem de entrada, descarta o inválido e mantém os outros, um aviso por descarte só com a variante) |
| `listarDocumentosDoEvento` | `listarDocumentosDoEvento.teste.ts` (evento vazio, ordem do evento, descarta o endereço vazio e mantém os outros, um aviso por descarte só com a variante) |
| `acrescentarRegraNaListaDeExclusao` | `acrescentarRegraNaListaDeExclusao.teste.ts` (lista ausente, lista atual com a regra no fim, lista vazia, a recebida não é alterada, e o valor que não é lista de textos recusa) |
| `descreverCausaDaRecusa` | `descreverCausaDaRecusa.teste.ts` (a mensagem de um `Error`, o próprio texto, e qualquer outro valor em texto) |
| `lerFontesGravadasPeloUsuario` | `lerFontesGravadasPeloUsuario.teste.ts` (pede `exclusao.fontes`, devolve só o `globalValue`, ignora os outros escopos, devolve o valor como o usuário o deixou, e `undefined` sem valor ou sem a opção) |
| `formatarValorDoContexto`, `formatarContextoDeLog`, `montarLinhaDeLog` | os três `*.teste.ts` (o texto entre aspas e escapado, número e booleano crus, pares na ordem do contexto, o ausente omitido, o zero e o texto vazio mantidos, e a linha só com a mensagem quando não há metadado) |
| `normalizarCausaDaFalha`, `listarCausaDaFalha` | os dois `*.teste.ts` (o `Error` volta o mesmo objeto, qualquer outro valor vira texto, e a lista é vazia sem causa, inclusive com o zero e o texto vazio contando como causa) |
| `criarRegistradorDeInfo`, `criarRegistradorDeAviso`, `criarRegistradorDeErro` | os três `*.teste.ts` (uma linha por registro no nível da porta, a mensagem e os metadados em pares, e no de erro a causa em chamada separada, `Error` ou texto, sem entrar na linha) |
| `criarNotificadorDeAviso`, `criarNotificadorDeErro` | os dois `*.teste.ts` (o texto chega à janela como veio, uma mensagem por chamada, e a chamada não lança mesmo com a promessa do editor sem se resolver) |
| `agruparDecoracoesPorSeveridade`, `montarRenderOptionsDaMensagem` | os dois `*.teste.ts` (as quatro severidades sempre, vazias quando sem decoração, ordem de entrada mantida; o texto sempre e a margem só quando existe, com `toStrictEqual`, que distingue campo ausente de `undefined`) |
| `montarOpcaoDeDecoracao`, `montarOpcoesDoGrupo` | os dois `*.teste.ts` (`renderOptions` omitido sem texto, mesmo com margem; só o texto, ou texto e margem; o intervalo recebido, sem cópia; uma opção por decoração, na ordem, com o intervalo da própria linha) |
| `aplicarDecoracoesNoEditor` | `aplicarDecoracoesNoEditor.teste.ts` (as quatro chamadas na ordem da mais grave para a menos grave, a lista vazia limpa, cada tipo só recebe a sua severidade, nada passa de uma aplicação para a seguinte) |
| `SEVERIDADES_DESENHADAS`, `IDS_DE_COR_DO_TEMA` | `IDS_DE_COR_DO_TEMA.teste.ts` (as quatro severidades na ordem, uma entrada por severidade, cor de texto própria e não vazia, só a `dica` sem cor de realce) |
| `protegerCallbackDoEditor` | `protegerCallbackDoEditor.teste.ts` (roda na hora com os argumentos, sucesso não aciona `aoFalhar`, o que lança e a rejeição assíncrona chegam com a causa, sem lançar) |
| `lerPosicaoDoCursor` | `lerPosicaoDoCursor.teste.ts` (o documento e a linha do cursor, a primeira linha, e a ausência quando o endereço não tem forma textual ou a linha é negativa ou fracionária) |
| `reunirAreaVisivel` | `reunirAreaVisivel.teste.ts` (um trecho, trechos dobrados, vários editores em qualquer ordem, sem editor ou sem trecho é ausência de área, e linha negativa ou fracionária também) |

Peças sem teste próprio, cobertas junto de quem as torna observáveis (são só tipos):

| Peça sem teste próprio | Coberta junto de | Por quê |
|---|---|---|
| `EstadoDoAtraso`, `AtrasoCriado` | `criarAtrasoComDebounce` e as funções do atraso | interfaces; o estado é exercitado por cada função, e o par por quem a fábrica devolve |
| `JanelaDeAvisos`, `JanelaDeErros` | `criarNotificadorDeAviso` e `criarNotificadorDeErro` | interfaces; cada janela é exercitada pelo notificador do seu nível |
| `CanalDeInfo`, `CanalDeAviso`, `CanalDeErro` | `criarRegistradorDeInfo`, `criarRegistradorDeAviso` e `criarRegistradorDeErro` | interfaces; cada canal é exercitado pelo registrador do seu nível |
| `EditorComAreaVisivel` | `reunirAreaVisivel` | interface; o editor falso dos testes a satisfaz |
| `EditorComCursor` | `lerPosicaoDoCursor` | interface; o editor falso dos testes a satisfaz |
| `RenderOptionsDaMensagem`, `OpcaoDeDecoracao`, `EditorDeDecoracoes` | `montarRenderOptionsDaMensagem`, `montarOpcaoDeDecoracao` e `aplicarDecoracoesNoEditor` | interfaces; cada formato é exercitado por quem o monta ou o consome |

### Ainda não existe

Registrado para quem mexer na camada não achar que foi esquecido:

- **O comando que abre o canal de log**, para o usuário copiar o conteúdo ao relatar um problema, que o
  `OBSERVABILIDADE.md` prevê: é um comando da extensão, e os comandos ainda não existem.
- **Um atalho nas mensagens**: a porta de aviso admite "um atalho para abrir as configurações", e hoje a mensagem só
  informa. Um atalho precisa de uma ação, e uma ação que falha precisa de um registro, o que pede uma dependência a
  mais.
- **O desenho de verdade, visto**: o editor não oferece leitura das decorações, então nenhum teste vê o que aparece na
  tela. As cores (`IDS_DE_COR_DO_TEMA`) são identificadores de cor do próprio tema, provisórios, e a verificação visual
  manual ainda não foi feita. As cores próprias da extensão entram com o manifesto, e a escolha do usuário com o
  arquivo de estilo.
- **Outros comandos do manifesto** (`contributes.commands`): hoje só `inlinelens.excluirProblema` está declarado e
  registrado. O comando de abrir o canal de log e os de alternar, de navegar entre problemas e de copiar não existem.
- **O argumento do comando de excluir**: o comando ignora os argumentos com que é chamado e age sobre a linha do
  cursor. O botão de excluir no hover, que chamaria o comando com um problema, não existe.
- **O `throttle` da rolagem** e a regra "problema corrigido some na hora, problema novo espera o atraso": o atraso trata
  todos os eventos igual, e separar os dois é decisão do caso de uso de atualização.
- **Comandos, observadores de evento, gutter, hover, barra de status e `CodeLens`**: fatias futuras.

## Evolução

| PR | Mudança no contrato desta camada |
|---|---|
| `#3` | Cria a camada, só com o que roda em Node: `atraso` (`criarAtrasoComDebounce`) e as conversões puras de `vscode/diagnosticos`. Nenhuma outra camada depende dela ainda. |
| `#5` | Primeiro adaptador que chama a API do editor: `criarFonteDeDiagnosticosDoEditor`, com `converterDiagnostico` e `listarDiagnosticosConvertidos`. |
| `#6` | O observador de mudança de diagnósticos (`observarMudancaDeDiagnosticos`) e a fronteira de callback do editor (`protegerCallbackDoEditor`). |
| `#7` | O leitor de configuração (`criarLeitorDeConfiguracaoDoEditor`). |
| `#8` | O escritor de configuração (`criarEscritorDeConfiguracaoDoEditor`), que grava no escopo do usuário e converte a rejeição do editor em `ConfiguracaoRecusadaPeloEditor`. |
| `#9` | O desenhista de decorações (`criarDesenhistaDeDecoracoesDoEditor`), dono dos quatro tipos de decoração. |
| `#10` | Os notificadores de aviso e de erro (`criarNotificadorDeAviso` e `criarNotificadorDeErro`). |
| `#11` | Os registradores de log de informação, aviso e erro, sobre um canal de saída do tipo log. Com ele, toda porta de `aplicacao` tem um adaptador. |
| `#12` | Sem mudança de código nesta camada: o manifesto passa a registrar a seção `inlinelens` que o leitor e o escritor de configuração usam. |
| `#13` | A leitura da área visível de um documento (`lerAreaVisivelDoDocumento` e `reunirAreaVisivel`), que o pedido de atualização das decorações carrega. |
| `#14` | A lista dos documentos dos editores visíveis (`listarDocumentosVisiveis`), para a primeira atualização na ativação. |
| `#16` | O observador de mudança de configuração (`observarMudancaDeConfiguracao`), para recarregar a extensão quando a seção dela muda. |
| `#17` | Os observadores de rolagem, de mudança dos editores visíveis e de fechamento de documento (`observarRolagemDoEditor`, `observarMudancaDeEditoresVisiveis` e `observarFechamentoDeDocumento`). |
| `#19` | O leitor do cursor (`criarLeitorDoCursorDoEditor`, com `lerPosicaoDoCursor`) e o registro do comando de excluir o problema (`registrarComandoExcluirProblema`, com o identificador do comando). |
| `#24` | O leitor dos catálogos de tradução (`criarFonteDeCatalogosDoEditor`, com `lerArquivoDoCatalogo`, `decodificarJson`, `decodificarArquivoLido` e `montarCatalogoDosArquivos`), que implementa `FonteDeCatalogosDeTraducao`. |
