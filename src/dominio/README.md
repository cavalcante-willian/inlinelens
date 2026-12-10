# dominio

Camada de domínio: o que a extensão **é**, sem saber como é mostrada nem de onde vêm os dados. É TypeScript puro: os
tipos de valor, os erros tipados, o modo de representar o que pode falhar, as regras de mensagem, de alinhamento, de
exclusão, de transmutação e de visibilidade, e a leitura da configuração do usuário. **Não depende de nenhuma outra
camada do projeto** (`aplicacao`, `adaptadores`, `composicao`), nem de `vscode`, nem de módulos do Node. Quem usa o
domínio depende dele, e nunca o contrário. A regra é imposta pelo ESLint (`no-restricted-imports`), e não pelo
compilador: ver `docs/padronizacao/fundamentos/ESTRUTURA.md`.

## Propósito

Dá ao resto da extensão as coisas que ela não pode inventar sozinha: uma maneira de dizer que uma operação falhou
**sem lançar exceção**, uma maneira de dizer **por que** falhou, o **diagnóstico** e a **linha** em que ele começa (de
base zero, sem confusão com a que o usuário lê), o **texto** da mensagem montado a partir de um modelo, a **coluna**
em que ela se alinha, as **regras** que escondem ou transformam um diagnóstico, e a **configuração** já validada. Nenhum
código de negócio usa `any`, `!`, `as` nem `enum`; nenhuma regra devolve `null` para dizer "não achei" (é `undefined`);
e nenhuma configuração inválida desliga a extensão: a opção ruim volta ao padrão e o erro vem junto, para o usuário ser
avisado.

- **`invariante`**: as garantias sobre estados que o código considera impossíveis. `garantirExaustivo` fecha um
  `switch` sobre uma união (lança `Caso não tratado` se um valor escapar), `garantirPresente` estreita um valor que
  nunca deveria faltar (lança `Invariante violada` para `undefined`), e `relancarErro` relança um erro como
  **expressão**, para caber num ternário no lugar de um `if` seguido de `throw`. Servem só para defeito do próprio
  código: dado que vem de fora nunca passa por aqui, é validado na borda e vira `Resultado`.
- **`resultado`**: o resultado de uma operação que pode falhar, como dado. `Resultado<T, E>` é uma união discriminada
  por `tipo`: `sucesso` carrega o `valor`, `falha` carrega o `erro`. `tentar` é o **único `try/catch` do domínio**: roda
  uma operação que lança (o construtor de `RegExp`, por exemplo), converte o erro **do tipo esperado** em falha tipada e
  relança qualquer outro, para um defeito não ser mascarado como erro de configuração. `listarErroDoResultado` devolve
  o erro numa lista de zero ou um item, para reagir só à falha sem um `if`, e `listarValorDoResultado` faz o mesmo com
  o valor, para reagir só ao sucesso.
- **`erro`**: um tipo por causa, cada um num arquivo, com o valor recebido para o aviso mostrar o que o usuário
  escreveu: `ExpressaoRegularInvalida`, `MargemInvalida`, `IdiomaInvalido`, `ExclusaoSemFonte`, `LinhaInvalida`,
  `OpcaoInvalida` (diz qual opção) e `ConfiguracaoMalFormada`. `ErroDeConfiguracao` é a união deles, o que a leitura
  da configuração devolve. `CatalogoDeTraducaoIndisponivel` não é erro de configuração: diz que o catálogo de uma
  fonte não pôde ser usado, com o motivo `naoLido` ou `invalido`.
  Para gravar a configuração e excluir um problema há `ConfiguracaoRecusadaPeloEditor` (a gravação foi recusada, com o
  motivo que o editor deu), `DiagnosticoNaoExcluivel` (o problema não dá uma regra, e não leva o diagnóstico, que pode
  ter código do usuário), `SemEditorAtivo` e `SemProblemaNaLinha` (não haver o que excluir: sem editor de texto ativo,
  ou a linha do cursor sem problema; situações esperadas, e não defeitos) e `DocumentoInvalido`. `ErroDeEscrita` e
  `ErroDeExclusao` são as uniões desses.
- **`valor`**: `Marca`, o tipo de marca que impede trocar valores de mesma forma e significados diferentes, a `Linha`,
  um inteiro maior ou igual a zero, e o `Documento`, a identidade de um documento como texto normalizado (não vazio).
  `ehLinhaValida` e `ehDocumentoValido` conferem, `lerLinha` e `lerDocumento` fabricam a partir de um dado cru (o
  **único** ponto que o faz) e `converterLinhaParaExibicao` é a **única** conversão para a base um, o número que o
  usuário lê.
- **`diagnostico`**: o `Diagnostico` do domínio, e não o do editor: linha inicial e final, `Severidade`, mensagem, e
  fonte e código opcionais. `POSICAO_NA_ORDEM_DE_GRAVIDADE` e `compararPorGravidade` dão a ordem (erro, aviso,
  informação, dica), e `agruparDiagnosticosPorLinha` devolve um `GrupoPorLinha` por linha inicial, na ordem crescente,
  cada grupo ordenado por gravidade de forma estável, sem alterar a lista recebida. `acharDiagnosticoMaisGrave` devolve
  o primeiro do grupo (que já vem ordenado), e trata o grupo vazio como defeito.
- **`mensagem`**: o texto da mensagem inline. `montarMensagemInline` aplica o modelo a um diagnóstico (`undefined` se
  ele não tem mensagem). Por baixo, `construirValoresDoModelo` reúne os `ValoresDoModelo` (linhas em base um),
  `removerVariaveisAusentes` tira `$fonte`, `$codigo` e `$quantidade` sem valor junto da pontuação em volta,
  `substituirVariaveis` troca as demais numa só passada, por função, e `aplicarModelo` compõe as duas **nessa ordem**:
  só se remove o que o usuário escreveu no modelo, e nunca um texto igual que venha dentro de uma mensagem. A
  substituição não interpreta `$&`, `$'` nem `$$` e não expande de novo uma variável escrita na mensagem.
  `truncarMensagem` corta em reticências contando pontos de código (um emoji conta um, e nunca é partido).
  `casarExpressaoComMensagem` aplica uma expressão do usuário só ao começo da mensagem, até
  `LIMITE_DE_TEXTO_PARA_EXPRESSAO`, para limitar o custo de uma expressão com retrocesso catastrófico.
- **`alinhamento`**: onde a mensagem fica na tela. `calcularColunaVisual` mede o texto expandindo a tabulação até o
  próximo múltiplo da largura (cada unidade UTF-16 é uma célula). `calcularMargemPorColunaDeInicio` e
  `calcularMargemPorColunaDeFim` calculam a margem de cada estratégia e devolvem `undefined` quando ela está desligada;
  `calcularMargemDeAlinhamento` escolhe (a de início antes da de fim) e nunca devolve menos que a margem mínima.
  `ParametrosDeAlinhamento` agrupa as medidas.
- **`exclusao`**: as regras que escondem diagnósticos. `RegraDeExclusao` é a interface (`exclui`); as regras são
  `ExclusaoPorFonte` (a fonte inteira), `ExclusaoPorFonteECodigo` (só aquele código da fonte, e nunca um diagnóstico sem
  código), `ExclusaoPorMensagem` (um trecho de texto, sem diferenciar maiúsculas) e `ExclusaoPorExpressao`. Cada uma tem
  o seu leitor do texto da configuração (`lerExclusaoPorFonte`, `lerExclusaoPorMensagem`, `lerExclusaoPorExpressao`, com
  `criarExclusaoPorFonte` escolhendo entre as duas regras de fonte e `compilarExpressaoDeExclusao` compilando a
  expressão uma única vez). `montarRegrasDeExclusao` junta tudo: uma regra por texto válido, e a **inválida é ignorada
  sozinha**, com o erro dela, sem derrubar as outras. `removerDiagnosticosExcluidos` tira os que **qualquer** regra
  exclui, na mesma ordem. `montarTextoDeExclusao` é o caminho inverso de `lerExclusaoPorFonte`: monta `fonte` ou
  `fonte(codigo)` de um diagnóstico e só devolve o texto se lê-lo de volta dá uma regra que de fato exclui aquele
  diagnóstico (uma fonte com parênteses no nome, ou com espaços nas bordas, é recusada em vez de virar uma regra que
  exclui outra coisa).
- **`traducao`**: traduz a mensagem de um diagnóstico com os modelos de uma fonte, como os do TypeScript. Um modelo é
  um texto com argumentos numerados (`'{0}' expected.`), e o catálogo (`CatalogoDeTraducao`, um `Map` por código do
  diagnóstico, porque o código vem do editor e pode ser qualquer texto) guarda, por código, o modelo original e o
  traduzido, já compilados (`compilarModelo`). `traduzirMensagem` traduz **linha por linha**: `traduzirLinha` tenta o
  modelo do código do diagnóstico e, se ele não serve, procura em todo o catálogo, porque as linhas de continuação de
  uma mensagem encadeada têm outros códigos que o editor não informa; a busca só vale com **um único** modelo que
  traduza a linha, e o recuo da linha é mantido. O que nenhum modelo traduz fica como veio, então uma mensagem pode
  sair meio traduzida, mas nunca com tradução errada. O casamento (`casarComModelo`) **não usa expressão regular**: busca
  os trechos fixos do modelo na ordem, em tempo linear, porque uma expressão regular com vários grupos preguiçosos
  levaria tempo polinomial num texto longo que não casa. `preencherModelo` copia os valores sem interpretar `$&`, e uma
  linha acima de `LIMITE_DE_TEXTO_PARA_TRADUCAO` fica como veio. O catálogo vem de dois arquivos, os modelos originais
  e os traduzidos: `montarCatalogoDeTraducao` valida as duas tabelas (`lerTabelaDeModelos`, que recusa a tabela inteira
  se um valor não é texto) e cruza os pares (`compilarCatalogo`), deixando de fora o código sem tradução e a tradução
  sem original. `CatalogosDeTraducao` guarda os catálogos em uso por fonte, e `traduzirDiagnostico` escolhe o da fonte
  do diagnóstico e troca só a mensagem; um diagnóstico sem fonte ou de uma fonte sem catálogo volta como o mesmo
  objeto. `PASTA_DO_CATALOGO_POR_FONTE` liga a fonte `ts` à pasta `typescript` dos catálogos distribuídos.
- **`visibilidade`**: quem recebe texto quando há problemas demais. `AreaVisivel` é o trecho que o usuário vê,
  `estaNaAreaVisivel` diz se uma linha está nele contando uma folga (`FOLGA_DA_AREA_VISIVEL`, de 30 linhas), e
  `selecionarGruposComMensagem` devolve todas as linhas enquanto elas cabem no teto de mensagens (`0` é sem limite) e,
  acima dele, só as da área visível, as demais mantendo o realce sem texto.
- **`transmutacao`**: as regras que mudam a severidade ou o estilo de um diagnóstico. `Transmutacao` tem um
  `AlvoDaTransmutacao` (fonte, código, trecho da mensagem e expressão: todos os critérios presentes precisam casar, e um
  critério que o diagnóstico não tem nunca casa). `casarAlvoDaTransmutacao` decide, `acharPrimeiraTransmutacaoQueCasa`
  escolhe a primeira da lista, na ordem da configuração, e `CatalogoDeTransmutacoes` indexa por identificador (um
  `Map`, porque o nome vem do usuário e `constructor` não pode existir sem ser definido).
- **`configuracao`**: o tipo `ConfiguracaoDaExtensao` (grupos `mensagem`, `exclusao` e `atraso`, cada um numa subpasta
  com o seu tipo e o seu leitor), o valor padrão de toda opção (`CONFIGURACAO_PADRAO`) e a leitura do que o usuário
  escreveu. `lerConfiguracaoDaExtensao` recebe `unknown` e devolve **sempre** uma `LeituraDaConfiguracao`: a
  configuração utilizável mais os erros. Opção ausente vale o padrão sem aviso; opção inválida vale o padrão e devolve
  o erro; valor que nem é um objeto vira a configuração padrão completa mais `ConfiguracaoMalFormada`. Por baixo,
  `criarLeitorDeOpcoes` fixa o grupo e lê cada opção por `(chave, leitor, padrao)` (montando o nome `grupo.chave` do
  erro), e os leitores primitivos são `lerTextoNaoVazio`, `lerInteiroAPartirDe` (o mínimo é argumento: `0` quer dizer
  "sem limite" numa opção de limite), `lerListaDeTextos`, `lerMargem` (só o formato de uma medida de CSS, que é
  repassada ao editor sem conta) e `lerIdioma` (só os idiomas de `IDIOMAS_DA_MENSAGEM`: `pt-br`, o padrão, e
  `original`; a mesma lista valida a opção e monta o texto do aviso).

## Estrutura

Convenção aplicada em toda a camada, registrada em `docs/padronizacao/fundamentos/ESTRUTURA.md`: **um item público por
arquivo** (um tipo, uma função ou uma constante), com o nome do arquivo igual ao do item. A razão de mudar é cirúrgica,
e o motivo é de equipe: se duas coisas moram no mesmo arquivo, duas pessoas mexendo ao mesmo tempo disputam o mesmo
estado dele; com cada coisa no seu arquivo, o pior que acontece é aparecerem arquivos novos ao sincronizar, sem afetar a
tarefa em curso. Não há `index.ts`, barril nem `export default`. As subpastas **não têm README**: a camada as descreve
aqui.

Outras regras da camada, verificadas pelo ESLint: sem `if` quando uma alternativa mais declarativa existe (ternário,
`??`, mapa, interface; ver `docs/padronizacao/codigo/CONDICIONAIS.md`), sem laço onde um método de coleção resolve, sem
estado mutável de módulo (por isso as expressões regulares são literais dentro das funções), coleções somente leitura na
assinatura, e `../` proibido nos imports (`@/` para `src/`, `./` para a mesma pasta).

Saída real de `tree` (regenerar e colar aqui a cada PR que mudar a árvore, ver
`docs/padronizacao/codigo/DOCUMENTACAO.md`, "Doc de Camada"):

```text
dominio
├── alinhamento/
│   ├── calcularColunaVisual.ts              # a coluna visual do fim de um texto, com a tabulação expandida
│   ├── calcularMargemDeAlinhamento.ts       # escolhe a estratégia (início antes de fim) e aplica a margem mínima
│   ├── calcularMargemPorColunaDeFim.ts      # a margem que faz a mensagem terminar numa coluna
│   ├── calcularMargemPorColunaDeInicio.ts   # a margem que faz a mensagem começar numa coluna
│   └── ParametrosDeAlinhamento.ts           # as medidas da linha e da mensagem, em células de tela
├── configuracao/
│   ├── atraso/
│   │   ├── ConfiguracaoDeAtraso.ts          # o atraso antes de mostrar um problema novo
│   │   └── lerConfiguracaoDeAtraso.ts       # ler o grupo atraso
│   ├── exclusao/
│   │   ├── ConfiguracaoDeExclusao.ts        # as quatro listas de exclusão, como texto
│   │   └── lerConfiguracaoDeExclusao.ts     # ler o grupo exclusao
│   ├── mensagem/
│   │   ├── ConfiguracaoDeMensagem.ts        # modelo, máximos, margem e idioma da mensagem
│   │   ├── ehIdiomaDaMensagem.ts            # o texto é um dos idiomas aceitos
│   │   ├── ehMargemValida.ts                # o formato de uma medida de CSS aceita
│   │   ├── IdiomaDaMensagem.ts              # um dos idiomas aceitos
│   │   ├── IDIOMAS_DA_MENSAGEM.ts           # a lista dos idiomas aceitos
│   │   ├── lerConfiguracaoDeMensagem.ts     # ler o grupo mensagem
│   │   ├── lerIdioma.ts                     # ler o idioma de um dado cru
│   │   └── lerMargem.ts                     # ler a margem de um dado cru
│   ├── aplicarPadraoNaFalha.ts              # a falha vira o padrão, e o erro vem junto
│   ├── ConfiguracaoDaExtensao.ts            # toda a configuração, já validada
│   ├── CONFIGURACAO_PADRAO.ts               # o valor padrão de toda opção
│   ├── criarLeitorDeOpcoes.ts               # fixa o grupo e lê cada opção por chave
│   ├── ehRegistro.ts                        # diz se um valor desconhecido é um objeto comum
│   ├── LeitorDeOpcoes.ts                    # o tipo da função que lê as opções de um grupo
│   ├── LeituraDaConfiguracao.ts             # a configuração utilizável mais os erros
│   ├── lerConfiguracaoDaExtensao.ts         # ler a configuração inteira, sem nunca falhar
│   ├── lerGrupo.ts                          # ler o objeto de um grupo; ausente é vazio
│   ├── lerInteiroAPartirDe.ts               # ler um inteiro a partir de um mínimo
│   ├── lerListaDeTextos.ts                  # ler uma lista só de textos
│   ├── lerOpcaoOuPadrao.ts                  # ler uma opção opcional: ausente é o padrão
│   ├── lerTextoNaoVazio.ts                  # ler um texto com conteúdo
│   ├── Registro.ts                          # um objeto vindo de fora, de valores unknown
│   └── ValorComErros.ts                     # um valor utilizável junto dos erros para obtê-lo
├── diagnostico/
│   ├── acharDiagnosticoMaisGrave.ts         # o primeiro do grupo, que já vem ordenado por gravidade
│   ├── agruparDiagnosticosPorLinha.ts       # um grupo por linha inicial, ordenado por gravidade
│   ├── compararPorGravidade.ts              # o erro antes do aviso, o aviso antes da informação...
│   ├── Diagnostico.ts                       # o diagnóstico do domínio, não o do editor
│   ├── GrupoPorLinha.ts                     # os diagnósticos de uma mesma linha
│   ├── POSICAO_NA_ORDEM_DE_GRAVIDADE.ts     # a posição de cada severidade na ordem
│   └── Severidade.ts                        # erro, aviso, informação ou dica
├── erro/
│   ├── CatalogoDeTraducaoIndisponivel.ts    # o catálogo de uma fonte não foi lido ou não tem o formato
│   ├── ConfiguracaoMalFormada.ts            # a configuração inteira não é um objeto
│   ├── ConfiguracaoRecusadaPeloEditor.ts    # o editor recusou gravar a configuração
│   ├── DiagnosticoNaoExcluivel.ts           # o problema não dá uma regra de exclusão
│   ├── DocumentoInvalido.ts                 # o valor não identifica um documento
│   ├── ErroDeConfiguracao.ts                # a união de todos os erros de configuração
│   ├── ErroDeEscrita.ts                     # a união dos erros de gravar a configuração
│   ├── ErroDeExclusao.ts                    # a união dos erros de excluir um problema
│   ├── ExclusaoSemFonte.ts                  # o texto não tem o nome da fonte
│   ├── ExpressaoRegularInvalida.ts          # o texto não compila como expressão regular
│   ├── IdiomaInvalido.ts                    # o valor não é um idioma aceito
│   ├── LinhaInvalida.ts                     # o valor não é uma linha
│   ├── MargemInvalida.ts                    # o valor não é uma medida de margem aceita
│   ├── SemEditorAtivo.ts                    # não há editor de texto ativo para o que o usuário pediu
│   ├── SemProblemaNaLinha.ts                # a linha do cursor não mostra nenhum problema
│   └── OpcaoInvalida.ts                     # uma opção com valor inválido; diz qual
├── exclusao/
│   ├── compilarExpressaoDeExclusao.ts       # compilar a expressão uma vez, com as opções iu
│   ├── criarExclusaoPorFonte.ts             # escolhe entre fonte inteira e fonte e código
│   ├── ExclusaoPorExpressao.ts              # exclui a mensagem que casa com a expressão
│   ├── ExclusaoPorFonteECodigo.ts           # exclui só um código de uma fonte
│   ├── ExclusaoPorFonte.ts                  # exclui todo diagnóstico de uma fonte
│   ├── ExclusaoPorMensagem.ts               # exclui a mensagem que contém o trecho
│   ├── lerExclusaoPorExpressao.ts           # ler a exclusão por expressão
│   ├── lerExclusaoPorFonte.ts               # ler fonte ou fonte(codigo)
│   ├── lerExclusaoPorMensagem.ts            # ler a exclusão por trecho; vazio é recusado
│   ├── montarRegrasDeExclusao.ts            # as regras válidas e os erros das ignoradas
│   ├── montarTextoDeExclusao.ts             # o texto da regra que exclui um diagnóstico, conferido
│   ├── RegraDeExclusao.ts                   # a interface: decide se um diagnóstico é escondido
│   └── removerDiagnosticosExcluidos.ts      # tira os que alguma regra exclui, na mesma ordem
├── invariante/
│   ├── garantirExaustivo.ts                 # fecha um switch: um valor fora da união lança
│   ├── garantirPresente.ts                  # estreita um valor que nunca deveria faltar
│   └── relancarErro.ts                      # relança um erro como expressão
├── mensagem/
│   ├── aplicarModelo.ts                     # remove as ausentes e depois substitui, nessa ordem
│   ├── casarExpressaoComMensagem.ts         # aplica a expressão só ao começo da mensagem
│   ├── construirValoresDoModelo.ts          # os valores do modelo a partir de um diagnóstico
│   ├── LIMITE_DE_TEXTO_PARA_EXPRESSAO.ts    # o trecho máximo ao qual a expressão é aplicada
│   ├── montarMensagemInline.ts              # a mensagem inline de uma linha
│   ├── removerVariaveisAusentes.ts          # tira as variáveis sem valor e a pontuação
│   ├── substituirVariaveis.ts               # troca as variáveis numa só passada
│   ├── truncarMensagem.ts                   # corta em reticências por pontos de código
│   └── ValoresDoModelo.ts                   # os valores que um modelo pode usar
├── resultado/
│   ├── listarErroDoResultado.ts             # o erro numa lista de zero ou um item, para reagir só à falha
│   ├── listarValorDoResultado.ts            # o valor numa lista de zero ou um item, para reagir só ao sucesso
│   ├── Resultado.ts                         # sucesso ou falha, como dado
│   └── tentar.ts                            # o único try/catch: erro esperado vira falha
├── traducao/
│   ├── acharProximaParte.ts                 # onde o próximo trecho fixo do modelo começa no texto
│   ├── associarArgumentos.ts                # o valor de cada argumento, pelo número dele no modelo
│   ├── avancarNaBusca.ts                    # um passo da busca dos argumentos no texto
│   ├── CatalogoDeTraducao.ts                # os modelos de uma fonte numa língua, por código (um Map)
│   ├── CatalogosDeTraducao.ts               # os catálogos em uso, por fonte
│   ├── casarComModelo.ts                    # os argumentos que um texto tem num modelo, ou a ausência
│   ├── compilarCatalogo.ts                  # cruza os originais com os traduzidos e compila cada par
│   ├── compilarModelo.ts                    # o par de modelos, nos trechos fixos e nos argumentos
│   ├── ehEntradaDeTexto.ts                  # o par chave e valor tem um texto como valor
│   ├── lerArgumentosDoTexto.ts              # a busca dos trechos fixos, sem expressão regular
│   ├── lerTabelaDeModelos.ts                # um objeto de textos por código, ou a recusa da tabela inteira
│   ├── LIMITE_DE_TEXTO_PARA_TRADUCAO.ts     # a linha maior que isto fica como veio
│   ├── ModeloCompilado.ts                   # os trechos fixos, a ordem dos argumentos e o modelo traduzido
│   ├── montarCatalogoDeTraducao.ts          # o catálogo a partir dos dois arquivos, ou o motivo de não servir
│   ├── PASTA_DO_CATALOGO_POR_FONTE.ts       # a pasta de catalogos/ de cada fonte
│   ├── percorrerTrechosDoModelo.ts          # os trechos do meio do modelo, um a um, capturando os argumentos
│   ├── preencherModelo.ts                   # os argumentos no modelo traduzido, sem interpretar o valor
│   ├── ProgressoDaBusca.ts                  # onde a busca está e o que já leu
│   ├── reunirEntradasDeTexto.ts             # as entradas num mapa, se todas têm texto
│   ├── substituirArgumentos.ts              # troca cada {n} pelo valor, com uma função
│   ├── traduzirComModelo.ts                 # lê pelo modelo original e preenche o traduzido
│   ├── traduzirDiagnostico.ts               # traduz a mensagem com o catálogo da fonte do diagnóstico
│   ├── traduzirLinha.ts                     # pelo código e, senão, pela busca única; mantém o recuo
│   └── traduzirMensagem.ts                  # a mensagem inteira, linha por linha
├── transmutacao/
│   ├── acharPrimeiraTransmutacaoQueCasa.ts  # a primeira, na ordem da configuração
│   ├── AlvoDaTransmutacao.ts                # os critérios que o diagnóstico precisa cumprir
│   ├── casarAlvoDaTransmutacao.ts           # todos os critérios presentes precisam casar
│   ├── CatalogoDeTransmutacoes.ts           # índice por identificador
│   └── Transmutacao.ts                      # se casa com o alvo, muda severidade ou estilo
├── valor/
│   ├── converterLinhaParaExibicao.ts        # a única conversão para a base um
│   ├── Documento.ts                         # a identidade de um documento, como texto normalizado
│   ├── ehDocumentoValido.ts                 # um texto que não é vazio
│   ├── ehLinhaValida.ts                     # inteiro maior ou igual a zero
│   ├── lerDocumento.ts                      # o único ponto que fabrica um Documento
│   ├── lerLinha.ts                          # o único ponto que fabrica uma Linha
│   ├── Linha.ts                             # o número da linha, de base zero
│   └── Marca.ts                             # o tipo de marca, para valores de mesma forma
├── visibilidade/
│   ├── AreaVisivel.ts                       # o trecho do documento que o usuário vê
│   ├── estaNaAreaVisivel.ts                 # a linha está na área visível, com a folga
│   ├── FOLGA_DA_AREA_VISIVEL.ts             # as linhas de folga acima e abaixo da área visível
│   └── selecionarGruposComMensagem.ts       # quem recebe texto quando o teto de mensagens é ultrapassado
└── README.md
```

## Exemplo de uso

```typescript
const leitura = lerConfiguracaoDaExtensao({ mensagem: { modelo: '[$codigo] $mensagem', margem: 'larga' } });
// leitura.erros: [{ tipo: 'margemInvalida', recebido: 'larga' }]. A margem voltou ao padrão ('4ch'), e o modelo valeu.

const diagnostico: Diagnostico = {
	linhaInicial: linha,
	linhaFinal: linha,
	severidade: 'aviso',
	mensagem: 'variável não usada',
};
const texto = montarMensagemInline(leitura.configuracao.mensagem.modelo, diagnostico, 1);
// 'variável não usada': sem código, a variável e os colchetes em volta dela foram removidos.
```

Para uma configuração que nem é um objeto (`lerConfiguracaoDaExtensao(null)`), o mesmo código devolve a configuração
padrão completa e um erro `configuracaoMalFormada`, sem lançar exceção.

## Dependências externas

Nenhuma. O domínio usa só a biblioteca padrão do ECMAScript (`Map`, `RegExp`, `Array`, `Number`), incluindo
`Map.groupBy` e `Array.prototype.toSorted`, que o `lib` `ES2024` do TypeScript declara e que o editor mínimo e o Node
das `engines` já têm. Não depende de nenhuma outra camada do projeto nem de qualquer API do editor ou de rede: isso vive
nos adaptadores. Como não há dependência de execução, não há cadeia de licenças a mapear para esta camada.

## Testes

Vitest, sem dependência além das de desenvolvimento do projeto. Os testes **não** moram aqui: ficam em
`teste/unitario/dominio/`, espelhando estes caminhos, rodam no Node sem o editor, e cada bloco de teste leva TSDoc com o
caso e o motivo dele (`docs/padronizacao/qualidade/TESTES.md`). As fábricas de dado de teste ficam em
`teste/fixtures/` (`construirDiagnostico`, `construirGrupoPorLinha`, `documentoDe`, `linhaDe`).

### Árvore dos testes

Cada `X.teste.ts` testa o `X.ts` de mesmo nome e de mesmo caminho em `src/dominio/`. Saída real de `tree` (regenerar a
cada PR que mudar a árvore):

```text
teste
├── fixtures/
│   ├── diagnostico/
│   │   ├── construirDiagnostico.ts                        # fabrica um Diagnostico válido, sobrescrito no que importa
│   │   └── construirGrupoPorLinha.ts                      # fabrica um GrupoPorLinha na linha informada
│   └── valor/
│       ├── documentoDe.ts                                 # fabrica um Documento por lerDocumento (como em produção)
│       └── linhaDe.ts                                     # fabrica uma Linha pelo caminho de produção (lerLinha)
└── unitario/
    └── dominio/
        ├── alinhamento/
        │   ├── calcularColunaVisual.teste.ts
        │   ├── calcularMargemDeAlinhamento.teste.ts
        │   ├── calcularMargemPorColunaDeFim.teste.ts
        │   └── calcularMargemPorColunaDeInicio.teste.ts
        ├── configuracao/
        │   ├── atraso/
        │   │   └── lerConfiguracaoDeAtraso.teste.ts
        │   ├── exclusao/
        │   │   └── lerConfiguracaoDeExclusao.teste.ts
        │   ├── mensagem/
        │   │   ├── ehMargemValida.teste.ts
        │   │   ├── lerConfiguracaoDeMensagem.teste.ts
        │   │   ├── lerIdioma.teste.ts
        │   │   └── lerMargem.teste.ts
        │   ├── aplicarPadraoNaFalha.teste.ts
        │   ├── criarLeitorDeOpcoes.teste.ts
        │   ├── ehRegistro.teste.ts
        │   ├── lerConfiguracaoDaExtensao.teste.ts
        │   ├── lerGrupo.teste.ts
        │   ├── lerInteiroAPartirDe.teste.ts
        │   ├── lerListaDeTextos.teste.ts
        │   ├── lerOpcaoOuPadrao.teste.ts
        │   └── lerTextoNaoVazio.teste.ts
        ├── diagnostico/
        │   ├── acharDiagnosticoMaisGrave.teste.ts
        │   ├── agruparDiagnosticosPorLinha.teste.ts
        │   └── compararPorGravidade.teste.ts
        ├── exclusao/
        │   ├── compilarExpressaoDeExclusao.teste.ts
        │   ├── criarExclusaoPorFonte.teste.ts
        │   ├── ExclusaoPorExpressao.teste.ts
        │   ├── ExclusaoPorFonteECodigo.teste.ts
        │   ├── ExclusaoPorFonte.teste.ts
        │   ├── ExclusaoPorMensagem.teste.ts
        │   ├── lerExclusaoPorExpressao.teste.ts
        │   ├── lerExclusaoPorFonte.teste.ts
        │   ├── lerExclusaoPorMensagem.teste.ts
        │   ├── montarRegrasDeExclusao.teste.ts
        │   ├── montarTextoDeExclusao.teste.ts
        │   └── removerDiagnosticosExcluidos.teste.ts
        ├── invariante/
        │   ├── garantirExaustivo.teste.ts
        │   ├── garantirPresente.teste.ts
        │   └── relancarErro.teste.ts
        ├── mensagem/
        │   ├── aplicarModelo.teste.ts
        │   ├── casarExpressaoComMensagem.teste.ts
        │   ├── construirValoresDoModelo.teste.ts
        │   ├── montarMensagemInline.teste.ts
        │   ├── removerVariaveisAusentes.teste.ts
        │   ├── substituirVariaveis.teste.ts
        │   └── truncarMensagem.teste.ts
        ├── resultado/
        │   ├── listarErroDoResultado.teste.ts
        │   ├── listarValorDoResultado.teste.ts
        │   ├── Resultado.teste.ts
        │   └── tentar.teste.ts
        ├── traducao/
        │   ├── acharProximaParte.teste.ts
        │   ├── casarComModelo.teste.ts
        │   ├── compilarCatalogo.teste.ts
        │   ├── compilarModelo.teste.ts
        │   ├── ehEntradaDeTexto.teste.ts
        │   ├── lerTabelaDeModelos.teste.ts
        │   ├── montarCatalogoDeTraducao.teste.ts
        │   ├── preencherModelo.teste.ts
        │   ├── reunirEntradasDeTexto.teste.ts
        │   ├── traduzirComModelo.teste.ts
        │   ├── traduzirDiagnostico.teste.ts
        │   ├── traduzirLinha.teste.ts
        │   └── traduzirMensagem.teste.ts
        ├── transmutacao/
        │   ├── acharPrimeiraTransmutacaoQueCasa.teste.ts
        │   ├── casarAlvoDaTransmutacao.teste.ts
        │   └── CatalogoDeTransmutacoes.teste.ts
        ├── valor/
        │   ├── converterLinhaParaExibicao.teste.ts
        │   ├── ehDocumentoValido.teste.ts
        │   ├── ehLinhaValida.teste.ts
        │   ├── lerDocumento.teste.ts
        │   └── lerLinha.teste.ts
        └── visibilidade/
            ├── estaNaAreaVisivel.teste.ts
            └── selecionarGruposComMensagem.teste.ts
```

### Executar

```bash
pnpm exec vitest run teste/unitario/dominio
```

### Cobertura

O gate é de **100%** de instruções, ramos, funções e linhas em `src/dominio` (`vitest.config.mts`), medido por
`pnpm run testar:cobertura`. Além do gate, cada peça tem o teste que falharia sem ela; a tabela abaixo é o inventário, e
deve ser atualizada a cada PR que mudar a árvore.

| Peça | Teste que a cobre |
|---|---|
| `garantirExaustivo`, `garantirPresente`, `relancarErro` | os três `*.teste.ts` de mesmo nome (`garantirPresente` aceita valor "falso" e só recusa `undefined`) |
| `Resultado` | `Resultado.teste.ts` (o discriminante `tipo` estreita para o valor ou para o erro) |
| `listarErroDoResultado` | `listarErroDoResultado.teste.ts` (o erro numa lista na falha, e a lista vazia no sucesso) |
| `listarValorDoResultado` | `listarValorDoResultado.teste.ts` (o valor numa lista no sucesso, inclusive o valor ausente, e a lista vazia na falha) |
| `tentar` | `tentar.teste.ts` (sucesso, erro esperado e de subclasse convertidos, erro inesperado relançado) |
| `ehLinhaValida`, `lerLinha`, `converterLinhaParaExibicao` | os três `*.teste.ts` de mesmo nome |
| `ehDocumentoValido`, `lerDocumento` | os dois `*.teste.ts` de mesmo nome (só texto não vazio é um documento) |
| `agruparDiagnosticosPorLinha`, `compararPorGravidade` | os dois `*.teste.ts` de mesmo nome (ordem de linhas, gravidade, estabilidade, entrada intacta) |
| `acharDiagnosticoMaisGrave` | `acharDiagnosticoMaisGrave.teste.ts` (o primeiro do grupo, sem reordenar, e o grupo vazio lança invariante violada) |
| `aplicarModelo`, `removerVariaveisAusentes`, `substituirVariaveis` | os três `*.teste.ts` (pontuação em volta, `$&` e companhia, sem reexpansão, ordem das duas etapas) |
| `construirValoresDoModelo`, `montarMensagemInline`, `truncarMensagem` | os três `*.teste.ts` (linhas em base um, emoji nunca partido ao meio) |
| `casarExpressaoComMensagem` | `casarExpressaoComMensagem.teste.ts` (casamento e corte no limite de texto) |
| `calcularColunaVisual`, `calcularMargemPorColunaDeInicio`, `calcularMargemPorColunaDeFim`, `calcularMargemDeAlinhamento` | os quatro `*.teste.ts` (tabulação, `undefined` com o alinhamento desligado, prioridade do início, margem mínima como piso) |
| `ExclusaoPorFonte`, `ExclusaoPorFonteECodigo`, `ExclusaoPorMensagem`, `ExclusaoPorExpressao` | os quatro `*.teste.ts` de mesmo nome |
| `lerExclusaoPorFonte`, `criarExclusaoPorFonte`, `lerExclusaoPorMensagem`, `lerExclusaoPorExpressao`, `compilarExpressaoDeExclusao` | os cinco `*.teste.ts` de mesmo nome (espaços, código vazio, trecho vazio, expressão inválida, erro que não é de sintaxe sobe) |
| `montarRegrasDeExclusao` | `montarRegrasDeExclusao.teste.ts` (uma regra por texto válido, a inválida ignorada sozinha) |
| `removerDiagnosticosExcluidos` | `removerDiagnosticosExcluidos.teste.ts` (qualquer regra basta, ordem mantida, lista recebida intacta) |
| `montarTextoDeExclusao` | `montarTextoDeExclusao.teste.ts` (fonte, fonte e código, código com parênteses, e a fonte sem nome ou que a regra não excluiria é recusada) |
| `estaNaAreaVisivel`, `selecionarGruposComMensagem` | os dois `*.teste.ts` (bordas da área, a folga, teto inclusivo, `0` é sem limite, ordem mantida) |
| `casarAlvoDaTransmutacao`, `acharPrimeiraTransmutacaoQueCasa`, `CatalogoDeTransmutacoes` | os três `*.teste.ts` de mesmo nome (critério ausente não casa, ordem da lista, `constructor` inexistente) |
| `ehRegistro`, `aplicarPadraoNaFalha`, `lerOpcaoOuPadrao`, `lerGrupo`, `criarLeitorDeOpcoes` | os cinco `*.teste.ts` de mesmo nome (ausente é o padrão sem erro, `null` é valor definido) |
| `lerTextoNaoVazio`, `lerInteiroAPartirDe`, `lerListaDeTextos` | os três `*.teste.ts` de mesmo nome |
| `ehMargemValida`, `lerMargem`, `lerConfiguracaoDeMensagem` | os três `*.teste.ts` em `configuracao/mensagem/` (inclui a medida que tenta levar outra regra de CSS) |
| `lerIdioma`, `ehIdiomaDaMensagem` | `lerIdioma.teste.ts` (cada idioma da lista, e a diferença de maiúscula, o espaço, o número e `undefined` como recusa com o valor recebido) |
| `lerConfiguracaoDeExclusao`, `lerConfiguracaoDeAtraso` | os dois `*.teste.ts` em `configuracao/exclusao/` e `configuracao/atraso/` |
| `compilarModelo`, `acharProximaParte`, `preencherModelo`, `substituirArgumentos` | os três `*.teste.ts` de mesmo nome (`substituirArgumentos` é exercitada por `preencherModelo`) (os trechos fixos e a ordem dos argumentos, o trecho que não pode deixar o argumento vazio, os valores copiados sem interpretar `$&`, e o modelo que pede um argumento sem valor) |
| `casarComModelo`, `lerArgumentosDoTexto`, `avancarNaBusca`, `percorrerTrechosDoModelo`, `associarArgumentos` | `casarComModelo.teste.ts` (texto fixo, um e vários argumentos, fora de ordem, argumento que contém o trecho seguinte, caracteres especiais literais, cada falha de começo, fim, tamanho e trecho do meio, e um texto longo que não casa terminando na hora) |
| `traduzirComModelo` | `traduzirComModelo.teste.ts` (traduz, traduz fora de ordem, não casa e modelo traduzido que pede um argumento inexistente) |
| `traduzirLinha`, `LIMITE_DE_TEXTO_PARA_TRADUCAO` | `traduzirLinha.teste.ts` (pelo código, recuo mantido, pela busca nas linhas de continuação, código ausente ou desconhecido, `constructor` e `__proto__`, ambíguo sem o código e decidido por ele, e linha acima do limite) |
| `traduzirMensagem` | `traduzirMensagem.teste.ts` (uma linha, mensagem encadeada com recuo, a linha desconhecida mantida, mensagem sem tradução igual, vazia e com linhas vazias) |
| `ehEntradaDeTexto`, `reunirEntradasDeTexto`, `lerTabelaDeModelos` | os três `*.teste.ts` de mesmo nome (texto vazio é texto; um valor que não é texto recusa a tabela inteira; o que não é objeto não é tabela) |
| `compilarCatalogo`, `montarCatalogoDeTraducao` | os dois `*.teste.ts` de mesmo nome (só entram os códigos com original e tradução; tabela malformada dá `invalido`; o catálogo montado traduz) |
| `traduzirDiagnostico` | `traduzirDiagnostico.teste.ts` (só a mensagem muda, o diagnóstico recebido não é alterado, e fonte sem catálogo, sem fonte e sem nenhum catálogo devolvem o mesmo objeto) |
| `lerConfiguracaoDaExtensao` | `lerConfiguracaoDaExtensao.teste.ts` (objeto vazio, valor que não é objeto, opção inválida que não derruba as demais) |

Peças sem teste próprio, cobertas junto de quem as torna observáveis (são só tipos ou dados):

| Peça sem teste próprio | Coberta junto de | Por quê |
|---|---|---|
| `Marca`, `Linha`, `Documento` | `ehLinhaValida`, `lerLinha`, `lerDocumento` e as fábricas `linhaDe` e `documentoDe` | só existem como tipo; o único caminho até eles é a leitura |
| `ModeloCompilado`, `CatalogoDeTraducao`, `ProgressoDaBusca` | `compilarModelo`, `traduzirLinha` e `lerArgumentosDoTexto` | só tipos; cada um é exercitado por quem o constrói ou o consome |
| `CatalogosDeTraducao`, `CatalogoDeTraducaoIndisponivel` | `traduzirDiagnostico` e `montarCatalogoDeTraducao` | só tipos, exercitados por quem os consome e por quem os devolve |
| `IdiomaDaMensagem`, `IDIOMAS_DA_MENSAGEM`, `IdiomaInvalido` | `lerIdioma` e `ehIdiomaDaMensagem` | um tipo, uma lista e um erro, exercitados pela leitura do idioma |
| `PASTA_DO_CATALOGO_POR_FONTE` | `carregarCatalogosDeTraducao` (na `aplicacao`) | um dado, com um só consumidor |
| `AreaVisivel`, `FOLGA_DA_AREA_VISIVEL` | `estaNaAreaVisivel`, `selecionarGruposComMensagem` | um tipo e uma constante, com um só consumidor |
| `Diagnostico`, `Severidade`, `GrupoPorLinha`, `POSICAO_NA_ORDEM_DE_GRAVIDADE` | `agruparDiagnosticosPorLinha`, `compararPorGravidade` | tipos e um dado, exercitados pela ordenação |
| Os tipos de `erro/`, `ErroDeConfiguracao`, `ErroDeEscrita` e `ErroDeExclusao` | os testes dos leitores e dos casos de uso que os devolvem | cada um confere o erro tipado que produz |
| `ValoresDoModelo`, `LIMITE_DE_TEXTO_PARA_EXPRESSAO` | `substituirVariaveis`, `casarExpressaoComMensagem` | o tipo e o limite têm um só consumidor |
| `ParametrosDeAlinhamento`, `RegraDeExclusao`, `AlvoDaTransmutacao`, `Transmutacao` | `calcularMargemDeAlinhamento`, as regras de exclusão e `casarAlvoDaTransmutacao` | tipos de contrato |
| `ConfiguracaoDaExtensao`, `ConfiguracaoDeMensagem`, `ConfiguracaoDeExclusao`, `ConfiguracaoDeAtraso`, `CONFIGURACAO_PADRAO`, `LeituraDaConfiguracao`, `LeitorDeOpcoes`, `Registro`, `ValorComErros` | os leitores de configuração | tipos e o dado padrão, comparados nos testes de cada leitor |

Ainda não existe o teste de coerência entre `CONFIGURACAO_PADRAO` e o manifesto (`package.json`), que garante as mesmas
chaves e os mesmos valores padrão: depende de o manifesto declarar as opções (`docs/padronizacao/qualidade/TESTES.md`).

## Evolução

| PR | Mudança no contrato desta camada |
|---|---|
| `#1` | Cria a camada: `invariante`, `resultado`, `erro`, `valor`, `diagnostico`, `mensagem`, `alinhamento`, `exclusao`, `transmutacao` e `configuracao`, com os grupos `mensagem`, `exclusao` e `atraso`. Nenhuma outra camada depende dela ainda. |
| `#2` | Acrescenta o que a camada `aplicacao` consome: `visibilidade` (`AreaVisivel`, `estaNaAreaVisivel`, `selecionarGruposComMensagem`); `Documento`, `ehDocumentoValido` e `lerDocumento` em `valor`; `ConfiguracaoRecusadaPeloEditor`, `DiagnosticoNaoExcluivel`, `DocumentoInvalido`, `ErroDeEscrita` e `ErroDeExclusao` em `erro`; `removerDiagnosticosExcluidos` e `montarTextoDeExclusao` em `exclusao`; `acharDiagnosticoMaisGrave` em `diagnostico`; e `listarErroDoResultado` em `resultado`. Só acrescenta: nenhum item existente mudou de assinatura. |
| `#18` | Acrescenta `SemEditorAtivo` e `SemProblemaNaLinha` em `erro`, que entram na união `ErroDeExclusao`, e `listarValorDoResultado` em `resultado`. Quem trata `ErroDeExclusao` por variante passa a precisar descrever as duas novas. |
| `#21` | Acrescenta `traducao`: o tradutor de mensagens por modelos (`traduzirMensagem`, `traduzirLinha`, `traduzirComModelo`, `casarComModelo`, `preencherModelo` e `compilarModelo`), com `CatalogoDeTraducao` e `ModeloCompilado`. Só acrescenta: nada existente mudou, e nada o usa ainda. |
| `#22` | Reestrutura, sem mudar comportamento, três funções de `traducao` que embutiam uma chamada longa num ternário: `casarComModelo`, `lerArgumentosDoTexto` e `preencherModelo` passam a delegar a `associarArgumentos`, `percorrerTrechosDoModelo` e `substituirArgumentos`. |
| `#23` | Acrescenta o idioma da mensagem: `IdiomaDaMensagem`, `IDIOMAS_DA_MENSAGEM`, `lerIdioma` e `IdiomaInvalido`, que entra na união `ErroDeConfiguracao`; `ConfiguracaoDeMensagem` ganha o campo `idioma`, e `CONFIGURACAO_PADRAO.mensagem.idioma` vale `pt-br`. Acrescenta em `traducao` a montagem do catálogo (`montarCatalogoDeTraducao`, com `CatalogoDeTraducaoIndisponivel`) e a tradução por fonte (`CatalogosDeTraducao`, `traduzirDiagnostico`, `PASTA_DO_CATALOGO_POR_FONTE`). Quem monta um `ConfiguracaoDeMensagem` à mão passa a precisar de `idioma`, e quem trata `ErroDeConfiguracao` por variante precisa descrever `idiomaInvalido`. |
