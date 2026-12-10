[Índice](../../PADRONIZACAO_INDEX.md) · [Próximo: NOMENCLATURA.md →](../codigo/NOMENCLATURA.md)

# Organização Estrutural — InlineLens

> **Nota sobre exemplos**: os trechos de código e as árvores de diretório
> abaixo são ilustrativos — a regra normativa é o texto conceitual, não
> os nomes exatos de arquivo/tipo exibidos.

## Sobre Este Documento

Define a árvore de diretórios do projeto, a regra de dependência entre
camadas e onde cada tipo de arquivo deve
morar. Nenhuma estrutura aqui é "a forma como aconteceu" — cada pasta
existe para impor a direção de dependência decidida, não só para organizar
por gosto.

**Quando consultar:**

- Ao criar um arquivo novo e não saber em qual camada/pasta ele deveria morar
- Ao revisar um PR que adiciona uma dependência nova entre camadas
- Ao propor mover um tipo de um lugar para outro
- Ao adicionar uma opção de configuração nova
- Ao decidir onde um fake/fixture de teste deve viver

---

## Visão Geral da Árvore na Raiz

```text
inlinelens/
├── package.json               # manifesto da extensão e scripts (ver qualidade/BUILD.md)
├── pnpm-lock.yaml             # versões travadas
├── tsconfig.base.json         # opções estritas compartilhadas (ver codigo/TYPESCRIPT.md)
├── tsconfig.json              # src/ e teste/unitario/ — editor, lint e verificação de tipos
├── tsconfig.build.json        # só `src/`, sem tipos do Node — o que é empacotado
├── eslint.config.mjs          # regras de camada, segurança, código e documentação
├── vitest.config.mts          # testes unitários e gate de cobertura
├── webpack.config.js          # empacotamento dos dois destinos (computador e web)
├── typedoc.json               # documentação gerada a partir do TSDoc
├── .editorconfig, .ecrc       # indentação, fim de linha e a verificação dele
├── .prettierrc.json, .prettierignore
├── .markdownlint-cli2.yaml    # regras de Markdown da documentação
├── .gitignore, .gitattributes
├── .nvmrc                     # versão do Node (a mesma do desenvolvimento e do CI)
├── .envrc                     # direnv: PATH do projeto
├── .vscodeignore              # lista de permissão do que vai no pacote distribuído
├── .vscode/                   # configuração compartilhada do editor (versionada)
├── .github/                   # CODEOWNERS, actionlint e workflows do CI
│   └── workflows/             #   ci, release, taggear e os fluxos reutilizáveis (_*.yml)
├── src/
│   ├── dominio/               # DOMÍNIO — TypeScript puro, sem `vscode` (`README.md` na camada)
│   ├── aplicacao/             # APLICAÇÃO — casos de uso e portas (`README.md` na camada)
│   ├── adaptadores/           # ADAPTADORES — implementam as portas, falam com o editor (`README.md` na camada)
│   ├── composicao/            # COMPOSIÇÃO — fábricas que ligam portas a adaptadores (`README.md` na camada)
│   └── extensao.ts            # PONTO DE ENTRADA — `activate`, só chama a composição
├── teste/                     # TODOS os testes, fakes e fixtures — ao lado de `src/`, nunca dentro dela
├── img/                       # recursos estáticos distribuídos (ícones da gutter)
├── catalogos/                 # catálogos de tradução distribuídos, um por fonte; gerados — ver qualidade/TESTES.md
├── docs/                      # esta documentação de padronização
│   └── padronizacao/
│       ├── fundamentos/
│       ├── codigo/
│       ├── runtime/
│       └── qualidade/
├── tools/                     # ferramentaria de desenvolvimento — nunca distribuída
│   ├── hooks/                 #   binário de git hooks (Rust; ver o README da pasta)
│   ├── bin/                   #   wrappers de `git`/`gh` ativados por direnv
│   ├── runner/                #   contêiner do runner do CI (Dockerfile, compose; ver o README da pasta)
│   └── compatibilidade/       #   radar de compatibilidade com o editor (ver runtime/VSCODE.md)
│       └── superficie-usada.json #  membros da API usados — versionado; o estado do radar fica no runner
├── LICENSE                    # GPL-3.0-or-later
└── README.md
```

`activate` é o único identificador em inglês do ponto de entrada: o editor
exige esse nome exato na exportação do módulo (nome de API — ver
[`NOMENCLATURA.md`](../codigo/NOMENCLATURA.md)). A extensão não exporta
`deactivate` enquanto não tiver nada a fazer ao desativar: o que ela monta
fica em `contexto.subscriptions`, que o editor libera.

`tools/`, `docs/` e `teste/` não entram no pacote distribuído (ver
`.vscodeignore` em [`qualidade/BUILD.md`](../qualidade/BUILD.md)).

---

## Camadas

Uma pasta por responsabilidade de camada, dentro de **um único pacote**. A
direção de dependência é imposta pelo lint (ver "Regra de dependência"
abaixo), não por boa vontade.

```text
src/dominio/                                # DOMÍNIO — TypeScript puro, zero dependência de `vscode`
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

src/aplicacao/                          # APLICAÇÃO — TypeScript puro, depende só de `dominio`; o README.md descreve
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
│   ├── montarDecoracaoDaLinha.ts                   # o realce na severidade do mais grave, e o texto
│   ├── montarDecoracoesDoDocumento.ts              # uma decoração por linha com problema
│   ├── montarTextoDaLinha.ts                       # o modelo aplicado ao mais grave, cortado no máximo
│   ├── PedidoDeAtualizacao.ts                      # o documento, a área visível e a configuração vigente
│   └── registrarLimiteDeMensagens.ts               # registra em info o limite atingido, uma vez
├── navegacao_problemas/                            # (ainda não existe) ciclo ordenado, argumentos de keybindings.json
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
├── concorrencia/                                   # ver runtime/CONCORRENCIA.md
│   ├── cederOProcesso.ts                           # devolve a linha de execução ao editor entre fatias
│   ├── Descartavel.ts                              # um recurso que precisa ser liberado (dispose), sem `vscode`
│   ├── EmissorDeGeracao.ts                         # abrir uma geração cancela o sinal da anterior
│   ├── SerializadorDeOperacoes.ts                  # uma operação por vez, na ordem de chegada
│   └── SinalDeCancelamento.ts                      # o aviso de que o trabalho não vale mais
├── traducao/
│   ├── carregarCatalogosDeTraducao.ts              # caso de uso: o catálogo de cada fonte no idioma escolhido
│   ├── DependenciasDeCarregarCatalogosDeTraducao.ts # a porta dos catálogos e onde registrar
│   ├── registrarCarregamentoDoCatalogo.ts          # o log de cada catálogo: carregado ou indisponível
│   └── RegistradoresDoCatalogo.ts                  # onde registrar a informação e o aviso
└── portas/                                         # um subpacote por assunto, nunca um arquivo solto por porta
    ├── atraso/
    │   └── EstrategiaDeAtraso.ts                   # decide quando atualizar depois de os diagnósticos mudarem
    ├── configuracao/                               # leitura e escrita são portas separadas
    │   ├── EscritorDeConfiguracao.ts               # grava a exclusão por fonte, devolvendo Resultado
    │   └── LeitorDeConfiguracao.ts                 # lê a configuração crua, como unknown
    ├── decoracao/
    │   ├── DecoracaoDeLinha.ts                     # o que desenhar numa linha: realce e texto
    │   └── DesenhistaDeDecoracoes.ts               # substitui as decorações de um documento
    ├── diagnosticos/
    │   └── FonteDeDiagnosticos.ts                  # os diagnósticos de um documento
    ├── editor/
    │   ├── LeitorDoCursor.ts                       # onde o cursor está, ou nenhum editor ativo
    │   └── PosicaoDoCursor.ts                      # o documento e a linha do cursor
    ├── log/                                        # uma porta por nível (ver runtime/OBSERVABILIDADE.md)
    │   ├── ContextoDeLog.ts                        # os metadados de um registro, só primitivos
    │   ├── RegistradorDeAviso.ts                   # registra o que foi contornado
    │   ├── RegistradorDeErro.ts                    # registra uma falha, com a causa
    │   └── RegistradorDeInfo.ts                    # registra o que acontece de normal
    ├── notificacao/                                # uma porta por nível (ver qualidade/ERROS.md)
    │   ├── NotificadorDeAviso.ts                   # mostra um aviso ao usuário
    │   └── NotificadorDeErro.ts                    # mostra que uma ação pedida não foi feita
    └── traducao/
        └── FonteDeCatalogosDeTraducao.ts           # o catálogo de uma fonte e de um idioma, ou o motivo de faltar

src/adaptadores/                        # ADAPTADORES — implementam as portas; o README.md descreve cada pasta
├── atraso/                             #   adaptadores que não precisam de `vscode`
│   ├── acumularDocumentosPendentes.ts              # soma os documentos do evento, sem repetição
│   ├── AtrasoCriado.ts                             # a estratégia e o descartável, sobre o mesmo estado
│   ├── cancelarTemporizadorDoAtraso.ts             # remove o temporizador agendado, se houver
│   ├── criarAtrasoComDebounce.ts                   # a fábrica; espera 0 é a fusão no mesmo ciclo
│   ├── criarEstadoDoAtraso.ts                      # o estado de um atraso novo, vazio
│   ├── descartarAtraso.ts                          # cancela o temporizador e esquece os pendentes
│   ├── entregarDocumentosPendentes.ts              # entrega a quem atualiza e esvazia o estado
│   ├── EstadoDoAtraso.ts                           # o temporizador e os documentos pendentes (só dado)
│   └── reiniciarTemporizadorDoAtraso.ts            # cada evento recomeça a espera
└── vscode/                             #   tudo que importa `vscode` mora aqui
    ├── decoracao/
    │   ├── agruparDecoracoesPorSeveridade.ts       # um grupo por severidade; as quatro sempre, vazias limpam o tipo
    │   ├── aplicarDecoracoesNoEditor.ts            # uma chamada de setDecorations por severidade, sempre as quatro
    │   ├── criarDesenhistaDeDecoracoesDoEditor.ts  # implementa DesenhistaDeDecoracoes; dono dos tipos de decoração
    │   ├── criarIntervaloDaLinha.ts                # o intervalo vazio no começo da linha, do editor
    │   ├── criarTipoDeDecoracao.ts                 # o tipo de uma severidade: linha inteira e mensagem, cores do tema
    │   ├── criarTiposDeDecoracao.ts                # os quatro tipos, um por severidade
    │   ├── DesenhistaCriado.ts                     # o desenhista e o descartável que libera os tipos
    │   ├── editoresDoDocumento.ts                  # os editores visíveis de um documento, pela forma textual
    │   ├── EditorDeDecoracoes.ts                   # só o setDecorations de um editor, por estrutura
    │   ├── IDS_DE_COR_DO_TEMA.ts                   # as cores do tema de cada severidade (provisório)
    │   ├── montarOpcaoDeDecoracao.ts               # o intervalo e, só com mensagem, as opções de instância
    │   ├── montarOpcoesDoGrupo.ts                  # uma opção por decoração, na ordem de entrada
    │   ├── montarRenderOptionsDaMensagem.ts        # o texto e, só quando existe, a margem
    │   ├── OpcaoDeDecoracao.ts                     # o formato de uma decoração, com o intervalo como parâmetro
    │   ├── RenderOptionsDaMensagem.ts              # o formato das opções de instância da mensagem
    │   └── SEVERIDADES_DESENHADAS.ts               # as quatro severidades, da mais grave para a menos grave
    ├── configuracao/
    │   ├── acrescentarRegraNaListaDeExclusao.ts    # a lista atual + a regra → a lista nova; valor inválido recusa
    │   ├── criarEscritorDeConfiguracaoDoEditor.ts  # implementa EscritorDeConfiguracao; orquestra os três passos
    │   ├── criarLeitorDeConfiguracaoDoEditor.ts    # implementa LeitorDeConfiguracao; lê a seção por get, como unknown
    │   ├── descreverCausaDaRecusa.ts               # a causa da rejeição do editor, em texto, para o log
    │   ├── gravarListaDeExclusaoNoEditor.ts        # grava no escopo do usuário; rejeição vira ErroDeEscrita
    │   └── lerFontesGravadasPeloUsuario.ts         # o globalValue de exclusao.fontes, sem a mescla dos escopos
    ├── diagnosticos/
    │   ├── converterCodigoDoDiagnostico.ts         # o code (texto, número ou objeto) → string | undefined
    │   ├── converterDiagnostico.ts                 # o diagnóstico do editor → Diagnostico; linha inválida recusa
    │   ├── converterSeveridade.ts                  # o valor do editor → Severidade, com valor seguro
    │   ├── converterValorDeCodigo.ts               # texto e número viram texto; o resto é ausência
    │   ├── criarFonteDeDiagnosticosDoEditor.ts     # implementa FonteDeDiagnosticos; chama getDiagnostics
    │   ├── DiagnosticoDoEditor.ts                  # só os campos lidos do diagnóstico, por estrutura
    │   ├── listarDiagnosticosConvertidos.ts        # converte a lista; descarta e avisa o de linha inválida
    │   ├── normalizarDocumento.ts                  # Uri → Documento, pela forma textual
    │   └── SEVERIDADE_POR_VALOR_DO_EDITOR.ts       # a tabela 0..3 → Severidade
    ├── comandos/                                   # um arquivo por comando registrado
    │   ├── DependenciasDoComandoExcluirProblema.ts # o que executar e a porta de erro
    │   ├── ID_DO_COMANDO_EXCLUIR_PROBLEMA.ts       # `inlinelens.excluirProblema`, o mesmo do manifesto
    │   └── registrarComandoExcluirProblema.ts      # registra o comando; a falha vai ao log de erro
    ├── cursor/
    │   ├── criarLeitorDoCursorDoEditor.ts          # implementa LeitorDoCursor sobre o editor ativo
    │   ├── EditorComCursor.ts                      # o endereço e a linha do cursor, por estrutura
    │   └── lerPosicaoDoCursor.ts                   # editor → documento e linha, ou a ausência
    ├── eventos/                                    # um arquivo por observador de evento do editor
    │   ├── DependenciasDoObservadorDeConfiguracao.ts  # a seção, o que fazer ao mudar e a porta de erro
    │   ├── DependenciasDoObservadorDeDiagnosticos.ts  # a estratégia e as portas de aviso e de erro
    │   ├── DependenciasDoObservadorDeEditoresVisiveis.ts  # o que fazer ao mudar e a porta de erro
    │   ├── DependenciasDoObservadorDeFechamento.ts  # o que fazer com o documento fechado e as portas
    │   ├── DependenciasDoObservadorDeRolagem.ts    # a estratégia e as portas de aviso e de erro
    │   ├── listarDocumentosDoEvento.ts             # endereços do evento → Documento; descarta e avisa o vazio
    │   ├── observarFechamentoDeDocumento.ts        # escuta o fechamento e entrega o documento fechado
    │   ├── observarMudancaDeConfiguracao.ts        # escuta o evento e avisa quando a seção da extensão muda
    │   ├── observarMudancaDeDiagnosticos.ts        # escuta o evento e avisa a estratégia
    │   ├── observarMudancaDeEditoresVisiveis.ts    # escuta o conjunto de editores visíveis e avisa que mudou
    │   └── observarRolagemDoEditor.ts              # escuta a rolagem e avisa a estratégia do documento rolado
    ├── fronteira/
    │   └── protegerCallbackDoEditor.ts             # único catch que não converte para variante — ver ERROS.md
    ├── log/
    │   ├── CanalDeAviso.ts                         # só o warn do canal, por estrutura
    │   ├── CanalDeErro.ts                          # só o error do canal, por estrutura
    │   ├── CanalDeInfo.ts                          # só o info do canal, por estrutura
    │   ├── criarRegistradorDeAviso.ts              # implementa RegistradorDeAviso; a linha vai ao warn
    │   ├── criarRegistradorDeErro.ts               # implementa RegistradorDeErro; a linha e, depois, a causa
    │   ├── criarRegistradorDeInfo.ts               # implementa RegistradorDeInfo; a linha vai ao info
    │   ├── formatarContextoDeLog.ts                # os metadados em pares chave=valor, sem os ausentes
    │   ├── formatarValorDoContexto.ts              # o texto entre aspas, como JSON; número e booleano crus
    │   ├── listarCausaDaFalha.ts                   # a causa numa lista de zero ou um item
    │   ├── montarLinhaDeLog.ts                     # a mensagem e, quando há, os metadados
    │   └── normalizarCausaDaFalha.ts               # o Error como está; qualquer outro valor em texto
    ├── notificacao/
    │   ├── criarNotificadorDeAviso.ts              # implementa NotificadorDeAviso; showWarningMessage, sem esperar
    │   ├── criarNotificadorDeErro.ts               # implementa NotificadorDeErro; showErrorMessage, sem esperar
    │   ├── JanelaDeAvisos.ts                       # só o showWarningMessage da janela, por estrutura
    │   └── JanelaDeErros.ts                        # só o showErrorMessage da janela, por estrutura
    ├── traducao/
    │   ├── criarFonteDeCatalogosDoEditor.ts        # implementa FonteDeCatalogosDeTraducao; lê os dois arquivos
    │   ├── decodificarArquivoLido.ts               # o JSON de um arquivo que foi lido, ou nada
    │   ├── decodificarJson.ts                      # o JSON de um texto UTF-8, ou undefined se não é JSON
    │   ├── lerArquivoDoCatalogo.ts                 # lê um arquivo de catalogos/; FileSystemError vira naoLido
    │   └── montarCatalogoDosArquivos.ts            # o catálogo dos dois arquivos, ou o motivo de não servir
    ├── visibilidade/
    │   ├── EditorComAreaVisivel.ts                 # só os visibleRanges do editor, por estrutura
    │   ├── lerAreaVisivelDoDocumento.ts            # a área visível de um documento, dos editores visíveis dele
    │   ├── listarDocumentosVisiveis.ts             # os documentos dos editores visíveis agora
    │   └── reunirAreaVisivel.ts                    # a menor área contínua que contém o que os editores mostram
    └── (o restante, abaixo, ainda não existe)

# O que falta de adaptadores, como esboço:
src/adaptadores/vscode/
│   ├── decoracao/                           #   existe (acima); falta a pasta tema/, com as cores próprias e o estilo
│   ├── gutter/                              # ícones na margem lateral
│   ├── barra_de_status/
│   ├── hover/                               # dica ao passar o ponteiro
│   ├── code_lens/
│   ├── comandos/                            #   existe (acima) com o de excluir; faltam os outros, um arquivo cada
│   │   └── registrarComandoAlternar.ts
│   └── (o log já existe, acima)

src/composicao/                         # COMPOSIÇÃO — escolhe, uma única vez, qual adaptador cada porta recebe
├── atualizarDocumentosVisiveis.ts          # atualiza só os documentos que têm área visível
├── carregarCatalogosDaExtensao.ts          # liga a carga dos catálogos à primeira atualização e ao log
├── carregarCatalogosEmSegundoPlano.ts      # carrega sem bloquear, preenche o mapa e avisa que concluiu
├── carregarCatalogosSemFalhar.ts           # a falha inesperada da carga vira nenhum catálogo e um registro
├── carregarConfiguracaoDaExtensao.ts       # o leitor da seção e o aviso pela janela; o filtro vem de fora
├── criarAtrasoDaExtensao.ts                # o atraso, que atualiza os visíveis e protege a falha
├── criarDecoracaoDaExtensao.ts             # fonte, desenhista e as duas memórias
├── criarLogDaExtensao.ts                   # o canal de log e um registrador por nível
├── DecoracaoCriada.ts                      # as dependências da atualização e o descartável do desenho
├── DependenciasDeAtualizarDocumentos.ts    # o caso de uso, a configuração vigente e a leitura da área
├── DependenciasDeCarregarCatalogosDaExtensao.ts  # a configuração, o mapa, a fonte, o atraso e o log
├── DependenciasDeReagirAEditoresVisiveis.ts  # a memória, a estratégia e a leitura dos visíveis
├── DependenciasDeReagirAoFechamento.ts     # as duas memórias de que o documento fechado é esquecido
├── criarReiniciavel.ts                     # monta um recurso e o monta de novo, liberando o anterior antes
├── juntarDescartaveis.ts                   # um descartável que libera vários, do último para o primeiro
├── LogCriado.ts                            # os registradores e o descartável do canal
├── montarAtualizacao.ts                    # o que depende da configuração: desenho, atraso e observadores
├── montarExtensao.ts                       # o log, o filtro, a fila e a fonte dos catálogos; remonta ao mudar a configuração
├── observarEditorDaExtensao.ts             # liga cada evento do editor à reação da extensão
├── reagirAEditoresVisiveis.ts              # esquece o que foi desenhado e pede a atualização dos visíveis
├── reagirAoFechamentoDoDocumento.ts        # esquece o documento fechado nas duas memórias
├── registrarComandosDaExtensao.ts          # registra os comandos, com o que cada um usa
├── PedidoDeCargaEmSegundoPlano.ts          # como carregar, onde guardar e o que fazer depois
├── preencherCatalogos.ts                   # copia os catálogos carregados para o mapa em uso
├── ReiniciavelCriado.ts                    # o reinício e o descartável de um recurso remontável
├── NOME_DA_SECAO_DE_CONFIGURACAO.ts        # `inlinelens`
└── NOME_DO_CANAL_DE_LOG.ts                 # `InlineLens`

src/extensao.ts                         # PONTO DE ENTRADA — `activate` monta e registra em `subscriptions`
```

### Regra de dependência

```text
dominio                      ← não importa nenhuma outra camada, nem `vscode`
aplicacao                    ← importa só `dominio` (define as interfaces de porta, não as implementa)
adaptadores                  ← importa `dominio` e `aplicacao` (implementa as portas); só aqui existe `vscode`
composicao + extensao.ts     ← importa tudo (único lugar que conhece todas as camadas ao mesmo tempo)
```

`aplicacao` nunca importa `adaptadores` — só as interfaces que ela mesma
declara em `portas/`; é `composicao` que escolhe qual adaptador concreto
injetar. Essa é a aplicação prática do princípio de inversão de dependência
que sustenta a decisão de Clean Architecture.

**Como a regra é imposta.** Diferente de uma divisão em módulos de build
(onde o import simplesmente não existe no classpath), aqui as camadas
compartilham o mesmo compilador — o `tsc` aceita um import indevido. O
bloqueio é do **lint**, e por isso o lint é gate obrigatório do `./push` e
do CI (ver [`qualidade/CICD.md`](../qualidade/CICD.md)):

O mecanismo é a regra `no-restricted-imports` do ESLint, configurada **por
camada** em `eslint.config.mjs`, e não uma regra de zonas: os imports do projeto
usam o alias `@/...` (`src/`) e `@teste/...` (`teste/`), e comparar o texto do
import dispensa um resolvedor de caminhos para a regra de camada. O alias é
obrigatório: `../` é proibido (`no-restricted-imports`, em todo bloco), e só
`./` é relativo. O alias vale no `tsc` (`paths`), no Vitest e no webpack
(`alias`); nos testes de integração, que rodam como JavaScript compilado sem
empacotador, o `tsc-alias` reescreve os caminhos depois da compilação. Cada camada recebe a lista **completa** do que
não pode importar (uma configuração por camada substitui a anterior, não se
soma):

| Camada | Não pode importar |
|---|---|
| `dominio` | `vscode`, `aplicacao`, `adaptadores`, `composicao` |
| `aplicacao` | `vscode`, `adaptadores`, `composicao` |
| `adaptadores` | `composicao` |
| `composicao` e `extensao.ts` | (nada além do que vale para todas, abaixo) |
| **todas** de `src/` | `teste/`, qualquer módulo exclusivo do Node (`node:*`, `fs`, `path`, `child_process`, `http`...) |

Os ciclos entre arquivos são pegos por `import-x/no-cycle`, que depende de o
`import-x` conhecer o analisador de TypeScript e as extensões `.ts`
(`importX.flatConfigs.typescript.settings`) — sem isso a regra fica ligada e não
enxerga nada, como se verificou ao testá-la com um ciclo de propósito.

Se `src/dominio/diagnostico/agruparDiagnosticosPorLinha.ts` tentar
`import { Uri } from 'vscode'`, o lint falha — o domínio só conhece o
`Diagnostico` próprio, e quem traduz o tipo do editor para ele é o adaptador.
O teste de uma camada obedece à regra de dependência dessa camada: um
teste de `dominio` não importa `aplicacao` nem `vscode`. A exceção são os
testes de `teste/integracao/`, que rodam dentro do editor.

---

## Configuração — Especificação Única, Organizada por Grupo

A extensão tem muitas opções. Elas existem em **dois lugares que precisam
concordar**: o manifesto (`package.json`, onde o editor lê nome, tipo,
valor padrão e descrição) e o tipo TypeScript que o código consome. Dois
textos descrevendo a mesma coisa só ficam iguais por disciplina — então a
regra é a mesma de qualquer especificação única com implementação
organizada: cada grupo de opções tem **um arquivo próprio no domínio**, um
único tipo agrega todos, e um teste garante que o manifesto e os tipos
declaram exatamente as mesmas chaves e os mesmos valores padrão (os tipos
não existem em execução; `CONFIGURACAO_PADRAO` é o que dá ao teste algo para
comparar).

```text
src/dominio/configuracao/
├── atraso/
│   ├── ConfiguracaoDeAtraso.ts       # o atraso antes de mostrar um problema novo
│   └── lerConfiguracaoDeAtraso.ts    # ler o grupo atraso
├── exclusao/
│   ├── ConfiguracaoDeExclusao.ts     # as quatro listas de exclusão, como texto
│   └── lerConfiguracaoDeExclusao.ts  # ler o grupo exclusao
├── mensagem/
│   ├── ConfiguracaoDeMensagem.ts     # modelo, máximos, margem e idioma da mensagem
│   ├── ehIdiomaDaMensagem.ts         # o texto é um dos idiomas aceitos
│   ├── ehMargemValida.ts             # o formato de uma medida de CSS aceita
│   ├── IdiomaDaMensagem.ts           # um dos idiomas aceitos
│   ├── IDIOMAS_DA_MENSAGEM.ts        # a lista dos idiomas aceitos
│   ├── lerConfiguracaoDeMensagem.ts  # ler o grupo mensagem
│   ├── lerIdioma.ts                  # ler o idioma de um dado cru
│   └── lerMargem.ts                  # ler a margem de um dado cru
├── aplicarPadraoNaFalha.ts           # a falha vira o padrão, e o erro vem junto
├── ConfiguracaoDaExtensao.ts         # toda a configuração, já validada
├── CONFIGURACAO_PADRAO.ts            # o valor padrão de toda opção
├── criarLeitorDeOpcoes.ts            # fixa o grupo e lê cada opção por chave
├── ehRegistro.ts                     # diz se um valor desconhecido é um objeto comum
├── LeitorDeOpcoes.ts                 # o tipo da função que lê as opções de um grupo
├── LeituraDaConfiguracao.ts          # a configuração utilizável mais os erros
├── lerConfiguracaoDaExtensao.ts      # ler a configuração inteira, sem nunca falhar
├── lerGrupo.ts                       # ler o objeto de um grupo; ausente é vazio
├── lerInteiroAPartirDe.ts            # ler um inteiro a partir de um mínimo
├── lerListaDeTextos.ts               # ler uma lista só de textos
├── lerOpcaoOuPadrao.ts               # ler uma opção opcional: ausente é o padrão
├── lerTextoNaoVazio.ts               # ler um texto com conteúdo
├── Registro.ts                       # um objeto vindo de fora, de valores unknown
├── ValorComErros.ts                  # um valor utilizável junto dos erros para obtê-lo
├── alinhamento/                      # (ainda não existe)
├── gutter/                           # (ainda não existe)
├── barra_de_status/                  # (ainda não existe)
└── code_lens/                        # (ainda não existe)
```

Cada arquivo de grupo declara um único tipo (uma interface) — não viola a
regra de "um tipo público por arquivo". A regra que importa aqui é outra:
**um assunto por pasta**, nunca todas as opções de todos os recursos num
único arquivo monolítico — o motivo de mudar (acrescentar uma opção da
barra de status) nunca é o mesmo motivo de mudar opções de exclusão.

Qualquer opção nova é acrescentada ao grupo correspondente **e** ao
manifesto na mesma mudança, com valor padrão idêntico, e o teste de
coerência (ver [`qualidade/TESTES.md`](../qualidade/TESTES.md)) falha se
uma das duas pontas for esquecida.

`ConfiguracaoDaExtensao` é o único tipo que a aplicação consome — nenhum
caso de uso lê `workspace.getConfiguration` (isso é do adaptador
`LeitorDeConfiguracaoDoEditor`), da mesma forma que nenhum consumidor de uma
API deveria conhecer o formato bruto por baixo da função de leitura. O que o
usuário escreve em `settings.json` entra como `unknown` e é validado uma
única vez (ver [`qualidade/VALIDACAO.md`](../qualidade/VALIDACAO.md)).

---

## Onde Vivem Testes, Fakes e Fixtures

Todo teste vive em `teste/`, na raiz do projeto, **ao lado de `src/` — nunca
dentro dela**. Isso vale para teste unitário, fake, fixture e teste de
integração.

```text
teste/
├── unitario/                            # espelha a árvore de src/ — um arquivo de teste por arquivo testado
│   ├── dominio/                         #   um subdiretório por pasta de src/dominio/, com o mesmo caminho
│   │   ├── alinhamento/
│   │   │   └── calcularColunaVisual.teste.ts
│   │   ├── configuracao/                #   inclui atraso/, exclusao/ e mensagem/
│   │   ├── diagnostico/
│   │   ├── exclusao/
│   │   ├── invariante/
│   │   ├── mensagem/
│   │   ├── resultado/
│   │   ├── transmutacao/
│   │   ├── valor/
│   │   └── visibilidade/
│   ├── aplicacao/                       #   um subdiretório por pasta de src/aplicacao/, com `erro/` onde houver
│   │   ├── atualizacao_decoracoes/
│   │   │   └── atualizarDecoracoes.teste.ts
│   │   ├── concorrencia/
│   │   ├── configuracao/
│   │   └── exclusao_problemas/
│   └── adaptadores/
├── fakes/                               # implementações de porta usadas APENAS em teste — mesmos subpacotes de portas/
│   ├── diagnosticos/
│   │   └── FonteDeDiagnosticosFake.ts   #   devolve diagnósticos de um mapa em memória, sem editor
│   ├── configuracao/
│   │   └── RepositorioDeConfiguracaoFake.ts # implementa leitor e escritor com um objeto em memória
│   └── decoracao/
│       └── DesenhistaDeDecoracoesFake.ts    # registra o que foi pedido para desenhar
├── fixtures/                            # construtores de dado de teste
│   ├── diagnostico/
│   │   ├── construirDiagnostico.ts      #   Diagnostico válido com valores padrão sobrescrevíveis
│   │   └── construirGrupoPorLinha.ts    #   GrupoPorLinha na linha informada
│   ├── manifesto/                       #   lê o package.json para o teste de coerência com CONFIGURACAO_PADRAO
│   │   ├── achatarConfiguracao.ts       #     grupos aninhados → chaves com ponto
│   │   ├── aninharConfiguracao.ts       #     chaves de dois níveis → grupos aninhados
│   │   ├── lerConfiguracoesRestritasDoManifesto.ts  # as opções restritas em espaço não confiável
│   │   ├── lerManifesto.ts              #     o package.json, como objeto
│   │   ├── lerOpcaoDoManifesto.ts       #     uma opção de contributes.configuration
│   │   ├── lerOpcoesDoManifesto.ts      #     todas as opções declaradas
│   │   └── OpcaoDoManifesto.ts          #     chave, tipo, padrão, mínimo e descrição
│   └── valor/
│       ├── documentoDe.ts               #   Documento fabricado pelo mesmo caminho de produção (lerDocumento)
│       └── linhaDe.ts                   #   Linha fabricada pelo mesmo caminho do código de produção (lerLinha)
├── desempenho/                          # benchmarks sob demanda com entradas sintéticas grandes — não são gate de merge
└── integracao/                          # rodam dentro do editor real, contra a API de verdade
    ├── espaco_de_trabalho/              #   arquivos de exemplo: a.txt, b.txt, emoji.txt, nb.ipynb
    ├── extensao_minima/                 #   extensão sem código: carrega o executor e registra as opções `caracterizacao.*`
    ├── suite/
    │   ├── adaptadores/                 #   cada adaptador que importa `vscode`, verificado contra o editor
    │   │   ├── DesenhistaDeDecoracoesDoEditor.teste.ts  # acha os editores do documento; o editor aceita o que é enviado
    │   │   ├── EscritorDeConfiguracaoDoEditor.teste.ts  # grava no escopo do usuário; relê; não sobrescreve; rejeição
    │   │   ├── FonteDeDiagnosticosDoEditor.teste.ts    # o diagnóstico publicado chega convertido; ida e volta da Uri
    │   │   ├── LeitorDeConfiguracaoDoEditor.teste.ts   # o editor entrega, o domínio valida; inválida cai no padrão
    │   │   ├── NotificadoresNoEditor.teste.ts          # com o window de verdade, as chamadas voltam na hora
    │   │   ├── criarLeitorDoCursorDoEditor.teste.ts    # lê o documento e a linha do cursor; sem editor, a ausência
    │   │   ├── observarFechamentoDeDocumento.teste.ts  # entrega o documento fechado; falha registrada; descartar para
    │   │   ├── observarMudancaDeConfiguracao.teste.ts  # avisa só da seção observada; falha registrada; descartar para
    │   │   ├── observarMudancaDeEditoresVisiveis.teste.ts  # avisa ao aparecer e ao sumir um editor; falha registrada
    │   │   ├── observarRolagemDoEditor.teste.ts        # rolar avisa a estratégia com o documento; falha registrada
    │   │   ├── registrarComandoExcluirProblema.teste.ts  # registra e executa o comando; falha registrada; descartar remove
    │   │   ├── RegistradoresNoCanalDeSaida.teste.ts    # as três portas num canal de verdade, lido do arquivo dele
    │   │   └── observarMudancaDeDiagnosticos.teste.ts  # o evento chega à estratégia; falha registrada; descartar para
    │   ├── api/                         #   testes de caracterização: um arquivo por linha do catálogo de runtime/VSCODE.md
    │   │   ├── AmbienteDoEditor.teste.ts          # confere que o executor subiu a versão pedida
    │   │   ├── ArgumentoDeLinkDeComando.teste.ts  # o argumento do link clicado chega como objeto novo
    │   │   ├── CanalDeLog.teste.ts                # canal tipo log: arquivo, níveis, pilha só como argumento principal
    │   │   ├── CodigoDoDiagnostico.teste.ts       # Diagnostic.code: texto, número, objeto ou nenhum
    │   │   ├── ColunaDoEditor.teste.ts            # viewColumn: primeira coluna, ou undefined na diferença
    │   │   ├── FechamentoDeDocumento.teste.ts     # fecha o aberto por vscode.open; não fecha o de openTextDocument
    │   │   ├── ComandosEmbutidos.teste.ts         # os comandos embutidos usados existem
    │   │   ├── Configuracao.teste.ts              # get da seção: grupos aninhados, padrões; gravação não registrada rejeita
    │   │   ├── Decoracoes.teste.ts                # sem leitura de decorações; tipo liberado não lança
    │   │   ├── DoisProvedoresNaMesmaUri.teste.ts  # clear e dispose de um provedor disparam evento
    │   │   ├── Notebook.teste.ts                  # células: esquema da Uri, editores visíveis, eventos
    │   │   ├── PosicaoEmUtf16.teste.ts            # Position.character conta unidades UTF-16
    │   │   ├── SeveridadeDoDiagnostico.teste.ts   # os números de DiagnosticSeverity
    │   │   └── UriDoEvento.teste.ts               # a Uri do evento: forma textual, referência não contratual
    │   └── indice.ts                    #   entrada chamada pelo editor (`run`): monta o Mocha com os testes
    ├── suporte/                         #   funções auxiliares, uma por arquivo
    │   ├── abrirDocumentoDoEspaco.ts           # abre um arquivo de exemplo no editor
    │   ├── caminhoDoEspacoDeTrabalho.ts        # a pasta de exemplo, entregue pelo executor no ambiente
    │   ├── EscutaDeDiagnosticos.ts             # os eventos recebidos e o ouvinte a descartar
    │   ├── documentoDoEditor.ts                # o Documento de uma Uri, pelo caminho do produto
    │   ├── enderecoDoEspaco.ts                 # a Uri de um arquivo de exemplo
    │   ├── escutarDiagnosticos.ts              # começa a registrar os eventos de diagnósticos
    │   ├── gravarConfiguracaoDoUsuario.ts      # grava uma opção no escopo do usuário isolado do teste
    │   ├── lerLinhasDoLogDoCanal.ts            # as linhas que um canal de log gravou, lidas do arquivo dele
    │   ├── listarArquivosComNome.ts            # os arquivos de uma pasta, em qualquer profundidade, por trecho do nome
    │   ├── OPCOES_DA_EXTENSAO_MINIMA.ts        # as opções que o manifesto da extensão mínima registra
    │   ├── executarMocha.ts                    # roda o Mocha e rejeita se algum teste falhou
    │   ├── executarTestesNoEditor.ts           # sobe o editor na versão pedida e roda a suíte dentro dele
    │   ├── fecharTodosOsEditores.ts            # deixa o editor limpo para o cenário seguinte
    │   ├── lerVersaoMinimaDoEditor.ts          # a engines.vscode do package.json
    │   ├── listarArquivosDeTeste.ts            # os .teste.js compilados de uma pasta
    │   ├── montarArgumentosDoEditor.ts         # dados e extensões isolados, sem sandbox nem GPU
    │   ├── pausar.ts                           # espera o editor tratar os eventos
    │   ├── registrarObservacao.ts              # registra o que é observado mas não contratual
    │   ├── restaurarConfiguracaoDoUsuario.ts   # remove as opções gravadas, para o cenário seguinte começar do padrão
    │   └── resolverExecutavelDoEditor.ts       # o editor da imagem (mínima) ou o baixado para o cache
    ├── executar.ts                      #   ponto de entrada: `pnpm run testar:integracao 1.142.0` (ou `stable`)
    └── tsconfig.json                    #   CommonJS, com a raiz do repositório como rootDir, para importar de `src/`
```

- **Teste unitário**: o caminho em `teste/unitario/` espelha o de `src/`, e o
  nome é o do arquivo testado com o sufixo `.teste.ts`
  (`src/dominio/alinhamento/calcularColunaVisual.ts` ↔
  `teste/unitario/dominio/alinhamento/calcularColunaVisual.teste.ts`). O
  teste de um arquivo se localiza sem procurar.
- **Fake de porta**: em `teste/fakes/{assunto}/`, com os mesmos subpacotes de
  `src/aplicacao/portas/`. Nunca usado em código de produção. Um teste que só
  precisa conferir o que a aplicação pede a uma porta usa um dublê `vi.fn`
  tipado pela própria interface, no próprio teste (ver
  [`qualidade/TESTES.md`](../qualidade/TESTES.md)); o fake em `teste/fakes/`
  só nasce quando dois testes precisam da mesma implementação com
  comportamento.
- **Construtor de dado de teste**: em `teste/fixtures/{assunto}/`.
- **Benchmark de desempenho**: em `teste/desempenho/`, executado sob demanda
  (ver [`qualidade/PERFORMANCE.md`](../qualidade/PERFORMANCE.md)).
- **Teste de integração**: em `teste/integracao/`. Sobe uma instância real do
  editor com a extensão carregada e é a única parte de `teste/` que importa
  `vscode`.

**Por que fora de `src/`:**

1. **Empacotamento sem exceção a manter.** Tudo em `src/` é código de
   produção — o `tsconfig` de build inclui `src/**` e nada mais. Teste, fake e
   fixture nunca são alcançados, sem lista de exclusão para ficar
   desatualizada.
2. **Direção única de dependência.** `teste/` importa de `src/`; `src/` nunca
   importa de `teste/`. A regra é mecânica (zona de `import/no-restricted-paths`
   acima), e como os testes não moram dentro das camadas, não há como um
   fake ser importado por engano pela composição real.
3. **Integração é um programa à parte.** Esses testes iniciam o editor,
   carregam a extensão e abrem documentos — não são compilados junto do
   código de produção.

Os runners, a configuração de cobertura e o que cada nível testa estão em
[`qualidade/TESTES.md`](../qualidade/TESTES.md).

---

## Princípios de Organização

A árvore de diretórios das seções acima define *onde* cada camada mora.
Esta seção define, dentro de cada pasta, *como* um arquivo deve ser
organizado — porque a disciplina de "um tipo por arquivo" só tem valor se
for seguida sem exceção silenciosa.

### 1. Responsabilidade Única por Arquivo, Levada ao Extremo

**Regra absoluta**: nome do arquivo = nome do item público (ver
[`NOMENCLATURA.md`](../codigo/NOMENCLATURA.md)). Um arquivo tem uma e
unicamente uma razão para mudar — não um "objetivo final comum", uma razão
específica. Dois itens que mudam por motivos diferentes nunca compartilham
arquivo, mesmo que um exista só "para servir" o outro.

```text
CORRETO
Severidade.ts             -> type Severidade
Diagnostico.ts            -> interface Diagnostico

ERRADO
Tipos.ts                  -> type Severidade
                              interface Diagnostico   (PROIBIDO — motivo de mudança diferente)
```

**"Não é exportado/é auxiliar, fica no mesmo arquivo" está proibido como
justificativa de coabitação.** Um tipo não exportado não é licença para
empilhar um segundo tipo com identidade e campos próprios no mesmo arquivo
— cada um já é uma razão de mudança distinta, mesmo pequeno, mesmo sem reuso
aparente.

```typescript
// ERRADO — tipo auxiliar empilhado no mesmo arquivo "porque não é exportado"
// src/dominio/diagnostico/agruparDiagnosticosPorLinha.ts
interface EstadoDoAgrupamento { // segunda razão de mudar, escondida como "auxiliar"
	readonly linhasVistas: number;
	readonly concluido: boolean;
}

export function agruparDiagnosticosPorLinha(/* ... */): GrupoPorLinha { /* ... */ }
```

```typescript
// CORRETO — extraído para arquivo próprio
// src/dominio/diagnostico/EstadoDoAgrupamento.ts
/** @internal */
export interface EstadoDoAgrupamento {
	readonly linhasVistas: number;
	readonly concluido: boolean;
}

// src/dominio/diagnostico/agruparDiagnosticosPorLinha.ts
// consome EstadoDoAgrupamento.ts, não o declara
export function agruparDiagnosticosPorLinha(/* ... */): GrupoPorLinha { /* ... */ }
```

**Viés padrão: extrair para arquivo próprio.** Na dúvida entre deixar um
tipo junto de outro "porque não é exportado" e extraí-lo, a escolha correta
na maioria dos casos é extraí-lo — marcado `@internal` quando não deve fazer
parte da superfície pública — mesmo sem um segundo consumidor visível no
momento da criação. Exceções genuínas: uma função anônima usada inline e
descartada (ex.: o comparador passado a `.sort((a, b) => ...)`) e um tipo
literal anônimo na assinatura que só agrupa argumentos, sem nome próprio e
sem reuso — não um tipo com identidade e campos próprios.

### 2. Anti-Padrão Crítico: Misturar Responsabilidades

**Nunca** defina tipos de domínio, casos de uso ou validadores dentro de
arquivos de adaptador, de composição ou do ponto de entrada (`extensao.ts`).

```typescript
// ERRADO — tipo de domínio e caso de uso definidos dentro do ponto de entrada
// src/extensao.ts
interface ConfiguracaoDaSessao { /* ... */ }                  // isso é domínio, não composição
function iniciarAtualizacao(cfg: ConfiguracaoDaSessao) { /* ... */ } // isso é aplicação

export function activate(contexto: ExtensionContext): void { /* ... */ }
```

```typescript
// CORRETO — cada responsabilidade em sua camada
// src/dominio/configuracao/ConfiguracaoDaExtensao.ts
// src/aplicacao/atualizacao_decoracoes/atualizarDecoracoes.ts
// src/extensao.ts — apenas ativa: chama a composição e registra os recursos em `contexto.subscriptions`
```

A mesma regra vale para os registros de **comandos** e de **observadores de
evento**: cada um é um arquivo em `adaptadores/vscode/comandos/` ou
`adaptadores/vscode/eventos/`, que apenas conecta o evento ao caso de uso da
aplicação — nunca implementa ele mesmo a filtragem de diagnósticos ou o
cálculo de alinhamento.

**Classe fina, lógica em função própria.** "Servir a um objetivo final
comum" (ex.: "todo esse conjunto de funções gerencia a barra de status") **não
é critério suficiente** para manter várias operações no mesmo arquivo, mesmo
quando nenhuma delas reimplementa lógica de domínio. Um arquivo com múltiplas
operações — ainda que coesas em torno de um mesmo propósito — é mais difícil
de cobrir com teste unitário isolado, mais difícil de manter a longo prazo, e
abre precedente para crescer sob o pretexto "serve à mesma causa" até se
tornar um arquivo de centenas de linhas onde boa parte do conteúdo não
deveria estar ali. Essa é a origem estrutural da dificuldade de manutenção
na maioria dos projetos legados — não o que o programa faz, mas a
desorganização acumulada.

TypeScript não tem métodos de extensão, então a regra se aplica assim: uma
classe existe para **guardar estado e recursos com dono conhecido**; o
método público é fino — lê ou atualiza esse estado e **delega** a lógica a
uma função em arquivo próprio, nomeada pela operação, que recebe o estado
como parâmetro. O que a linguagem exige que seja membro (o construtor,
`dispose()`) fica na classe. Um caso de uso **sem estado** (`carregarConfiguracao`)
nem chega a ser classe: é uma função que recebe o objeto de dependências, e o
estado que serve a dois comportamentos (filtrar e esquecer) é só dado
(`Memoria...`) com uma função por comportamento (ver
[`TYPESCRIPT.md`](../codigo/TYPESCRIPT.md), §11).

```typescript
// src/adaptadores/vscode/barra_de_status/atualizarTextoDaBarraDeStatus.ts
export function atualizarTextoDaBarraDeStatus(item: StatusBarItem, mensagem: string | undefined): void { /* ... */ }

// src/adaptadores/vscode/barra_de_status/BarraDeStatusDeMensagem.ts
export class BarraDeStatusDeMensagem implements Disposable {
	constructor(private readonly item: StatusBarItem) {}

	atualizar(mensagem: string | undefined): void {
		atualizarTextoDaBarraDeStatus(this.item, mensagem);
	}

	dispose(): void {
		this.item.dispose();
	}
}
```

Mesmo um auxiliar usado por uma única função, sem nenhum outro consumidor
vislumbrado, vai para seu próprio arquivo (nomeado pelo auxiliar) em vez de
ficar não exportado dentro do arquivo que o chama — um teste contra esse
nome de arquivo cobre exatamente aquela unidade, e qualquer erro relatado
contra esse nome de função aponta direto para o arquivo certo, sem a camada
extra de "onde dentro de qual arquivo maior isso está escondido".

### 3. Anti-Padrão: Tipo Declarado Dentro do Corpo de uma Função

Um tipo com identidade e campos próprios (`interface`, `type`, `class`)
**nunca** é declarado dentro do corpo de uma função/método, mesmo como
"resultado interno" de um único caso de uso — é a mesma violação do item 1,
só escondida um nível mais profundo.

```typescript
// ERRADO — tipo com identidade própria declarado dentro da função
function agrupar(diagnosticos: readonly Diagnostico[]): GrupoPorLinha {
	interface Parcial { readonly linha: Linha; readonly itens: Diagnostico[] } // tipo solto dentro da função = proibido
	// ...
}
```

```typescript
// CORRETO — tipo em arquivo próprio
// src/dominio/diagnostico/Parcial.ts
/** @internal */
export interface Parcial { readonly linha: Linha; readonly itens: readonly Diagnostico[] }

// agrupar consome Parcial.ts, não o declara
```

O equivalente permitido é uma função anônima usada inline e descartada
imediatamente — ex.: o comparador passado a `.sort((a, b) => ...)`.

### 4. Profundidade Hierárquica É Preferível à Pasta Plana

O critério para criar uma subpasta não é quantidade de arquivos — é
**homogeneidade semântica**. Uma pasta só deve crescer uma subpasta nova
quando os arquivos que entrariam ali deixarem de compartilhar o mesmo
motivo de existir com os arquivos já presentes, não porque a pasta "está
grande". A configuração (seção acima) é o exemplo mais concreto disso no
projeto: uma pasta por grupo de opções, não porque há "muitos arquivos",
mas porque uma mudança nas opções de exclusão nunca tem o mesmo motivo que
uma mudança nas opções da barra de status.

```text
// ERRADO — responsabilidades distintas misturadas na raiz da pasta
dominio/mensagem/
├── montarMensagemInline.ts
├── truncarMensagem.ts
└── criarCorDoTema.ts          ← responsabilidade de adaptador, não de mensagem

// CORRETO — hierarquia semântica clara
dominio/mensagem/
├── montarMensagemInline.ts
└── truncarMensagem.ts
// criarCorDoTema pertence a adaptadores/vscode/decoracao/tema/, nem deveria estar no domínio
```

### 5. Cada Item em Seu Lugar

```text
1 Arquivo = 1 Responsabilidade = 1 Item Público (um tipo, uma função ou uma constante de dado)

Tipo ou função de domínio         -> src/dominio/{assunto}/
Grupo de opções de configuração   -> src/dominio/configuracao/{grupo}/
Erro de domínio                   -> src/dominio/erro/
Caso de uso                       -> src/aplicacao/{fluxo}/
Porta (interface)                 -> src/aplicacao/portas/{assunto}/
Implementação de porta            -> src/adaptadores/{tecnologia ou assunto}/
Fábrica de composição             -> src/composicao/
Ponto de entrada                  -> src/extensao.ts
Teste unitário                    -> teste/unitario/{camada}/..., espelhando src/, sufixo .teste.ts
Fake de porta (só teste)          -> teste/fakes/{assunto}/
Construtor de dado de teste       -> teste/fixtures/{assunto}/
Teste de integração               -> teste/integracao/
Recurso estático distribuído      -> img/
Catálogo de tradução (gerado)     -> catalogos/{fonte}/
Documentação de padronização      -> docs/padronizacao/
```

---

## Documentação

```text
docs/
├── PADRONIZACAO_INDEX.md
└── padronizacao/
    ├── fundamentos/      # ESTRUTURA (este documento)
    ├── codigo/           # NOMENCLATURA, VALORES, CONDICIONAIS, DOCUMENTACAO, TYPESCRIPT
    ├── runtime/          # COMMITS, OBSERVABILIDADE, CONCORRENCIA, VSCODE
    └── qualidade/        # TESTES, ERROS, VALIDACAO, SEGURANCA, PERFORMANCE, BUILD, CICD
```

Cada documento vive exatamente em uma dessas pastas, sem duplicação de
conteúdo: quando dois documentos tocam o mesmo assunto, um detalha a regra e o
outro aponta para ele. Não há registro separado de decisões: a escolha e o
motivo ficam **no documento que detém o assunto**, e a mudança dela é um PR que
altera esse documento.

Fora de `docs/`, cada camada de `src/` tem o seu `README.md`, e só ela: as
subpastas não têm README, a camada as descreve. Ele é **vivo**: nasce com a
camada e muda no mesmo PR que muda o contrato ou as subpastas dela, e o
verificador `docs` falha se faltar (ver
[`DOCUMENTACAO.md`](../codigo/DOCUMENTACAO.md#doc-de-camada-readmemd)). Não há
`index.ts` nem `@packageDocumentation`: o README cumpre o papel de doc de módulo
sem criar barril.

---

**Próximo:** [Nomenclatura e Convenções →](../codigo/NOMENCLATURA.md)
