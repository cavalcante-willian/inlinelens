[← Voltar: ESTRUTURA.md](../fundamentos/ESTRUTURA.md) · [Índice](../../PADRONIZACAO_INDEX.md) · [Próximo: VALORES.md
→](VALORES.md)

# Nomenclatura e Convenções — InlineLens

> **Nota sobre exemplos**: os nomes de arquivos, pastas, comandos e
> opções de configuração abaixo são ilustrativos — a regra normativa é a
> convenção, não o nome exato exibido. A organização real de pastas está em
> [`fundamentos/ESTRUTURA.md`](../fundamentos/ESTRUTURA.md).

## Sobre Este Documento

Define as convenções de nomenclatura em TypeScript, o glossário fechado de
termos mantidos em inglês e os verbos padrão para funções de cada camada.
Em caso de conflito, o [glossário fechado](#glossário-fechado--termos-mantidos-em-inglês)
é a referência final.

**Quando consultar**: ao nomear qualquer tipo, função, variável, arquivo,
pasta, comando ou opção de configuração novo.

---

## Case por Categoria (TypeScript)

| Categoria | Convenção | Exemplo |
|---|---|---|
| Classe, interface, tipo (`type`), união | `PascalCase` | `FiltroDeAvisoRepetido`, `ErroDeConfiguracao` |
| Função, método, propriedade, variável local, parâmetro | `camelCase` | `montarMensagemInline`, `larguraDaTabulacao` |
| Constante de módulo (valor primitivo ou profundamente imutável) | `SCREAMING_SNAKE_CASE` | `LINHAS_DE_FOLGA_NO_VIEWPORT` |
| Valor literal de discriminante em união | `camelCase` | `'expressaoRegularInvalida'` |
| Parâmetro de tipo genérico | letra única maiúscula, só para tipos genéricos | `Resultado<T, E>` |
| Pasta | `snake_case` tudo minúsculo | `atualizacao_decoracoes` |
| Arquivo que declara um **tipo** público | igual ao tipo, `PascalCase` | `ResultadoDaVarredura.ts` |
| Arquivo que declara uma **função** pública | igual à função, `camelCase` | `calcularColunaVisual.ts` |
| Arquivo de teste | nome do arquivo testado + `.teste.ts`, em `teste/` espelhando o caminho de `src/` | `teste/unitario/dominio/alinhamento/calcularColunaVisual.teste.ts` |
| Camada (pasta de primeiro nível em `src/`) | substantivo em minúsculas, sem hífen | `dominio`, `aplicacao`, `adaptadores`, `composicao` |
| Identificador de comando da extensão | prefixo da extensão + verbo em `camelCase` | `inlinelens.alternar` |
| Chave de opção de configuração | prefixo da extensão + substantivo em `camelCase` | `inlinelens.maximoDeMensagens` |

### Regras Transversais

- **Identificadores sem acento nem cedilha.** Todo identificador (tipo, função, variável, arquivo, pasta, valor de
  discriminante, chave de configuração) usa apenas ASCII: `informacao`, `aplicacao`, `expressaoRegularInvalida` — nunca
  `informação`, `aplicação`. Comentários, TSDoc, mensagens de erro, texto mostrado ao usuário e commits mantêm a
  acentuação correta.
- **Siglas são palavras comuns.** `urlDoDocumento`, `ExpressaoRegular`, `Uri` — nunca `URLDoDocumento` nem
  `EXPRESSAOREGULAR`.
- **Nenhuma abreviação** fora do glossário: `diagnostico`, não `diag`; `configuracao`, não `cfg`; `indice`, não `i` (nem
  em laço — ver [`CONDICIONAIS.md`](CONDICIONAIS.md)).
- **Sem prefixo ou sufixo de tipo.** Nada de `I` em interface (`IFonteDeDiagnosticos`), `Interface`, `Impl`, `Tipo`,
  `Enum`, `_` para "privado" (usa-se o modificador `private`) ou notação húngara.
- **Plural para coleção, singular para elemento.** `diagnosticos` é a lista, `diagnostico` é um item.
- **Nome de arquivo = nome do item público** (ver [`fundamentos/ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)). Não há
  `index.ts`: a documentação de uma camada é o `README.md` dela (ver [`DOCUMENTACAO.md`](DOCUMENTACAO.md)).
- **Unidade no nome quando o tipo não a carrega** — `atrasoEmMs`, `larguraEmPx`; ver [`VALORES.md`](VALORES.md).

---

## Glossário Fechado — Termos Mantidos em Inglês

Decidido uma vez aqui, nunca caso a caso. Fora desta lista, tudo é
traduzido.

| Termo | Uso |
|---|---|
| `Disposable`, `Promise`, `Uri`, `Range`, `Position`, `CodeLens`, `TextEditor` e demais nomes de API do VS Code, do TypeScript e da biblioteca padrão | nomes de API não são traduzidos |
| `vscode` | o módulo da API do editor, importado só pelos adaptadores (ver [`TYPESCRIPT.md`](TYPESCRIPT.md)) |
| `debounce` | técnica de espera por silêncio antes de agir (ver [`runtime/CONCORRENCIA.md`](../runtime/CONCORRENCIA.md)); sem tradução curta consolidada |
| `throttle` | técnica de limitar a frequência de execução; mesmo motivo |
| `hover` | a dica que o editor mostra ao passar o ponteiro sobre um trecho; termo da própria interface do editor |
| `gutter` | a margem lateral do editor onde ficam os ícones; termo da própria interface do editor |
| `lint`, `linter` | a ferramenta e a categoria de ferramenta de análise estática |
| `fake` | dublê de teste que implementa uma porta (sufixo `Fake`, ver abaixo) |

Termos que **parecem** técnicos mas têm tradução natural e portanto **são
traduzidos**:

| Inglês | Português usado |
|---|---|
| `callback` | não usado — preferir "retorno" ou "observador", conforme o caso |
| `listener` | observador |
| `handler` | manipulador (ou nome específico do papel) |
| `diagnostic` | diagnóstico |
| `severity` | severidade |
| `viewport` | área visível |
| `status bar` | barra de status |
| `inline message` | mensagem inline (a palavra "inline" fica: é o nome do produto) |
| `template` | modelo |
| `fallback` | valor padrão / alternativa |
| `merge conflict` | conflito de mesclagem |
| `setting` | opção de configuração |

---

## Verbos Padrão por Camada

| Camada | Verbo/padrão | Exemplo |
|---|---|---|
| Domínio — cálculo puro | `calcular`, `medir` | `calcularColunaVisual` |
| Domínio — transformação | `converter`, `normalizar`, `mapear` | `converterSeveridade`, `normalizarDocumento` |
| Domínio — seleção e organização | `filtrar`, `selecionar`, `agrupar`, `ordenar`, `achar` | `agruparDiagnosticosPorLinha`, `acharPrimeiraTransmutacaoQueCasa` |
| Domínio — comparação e casamento | `comparar`, `casar` | `compararPorGravidade`, `casarAlvoDaTransmutacao` |
| Domínio — criação de valor | `criar`, `construir` | `criarExclusaoPorFonte`, `construirValoresDoModelo` |
| Domínio — texto | `aplicar`, `substituir`, `remover`, `truncar` | `aplicarModelo`, `substituirVariaveis`, `removerVariaveisAusentes`, `truncarMensagem` |
| Domínio — fronteira com API que lança | `tentar`, `compilar`, `relancar` | `tentar`, `compilarExpressaoDeExclusao`, `relancarErro` |
| Domínio — formatação e montagem | `montar`, `formatar` | `montarMensagemInline`, `montarRegrasDeExclusao` |
| Domínio — decisão | `decidir`, `corresponder` | `decidirSeExclui`, `corresponderARegra` |
| Domínio — leitura de dado externo | `ler` (devolve `Resultado`; ver [`qualidade/VALIDACAO.md`](../qualidade/VALIDACAO.md)) | `lerMargem` |
| Aplicação — caso de uso (sem estado, uma função) | verbo no infinitivo + objeto, em `camelCase` | `atualizarDecoracoes`, `carregarConfiguracao`, `excluirProblema`, `limparDecoracoes` |
| Aplicação — filtro com memória | `filtrar` + o que se suprime, e `esquecer` + o documento, funções separadas | `filtrarDecoracoesRepetidas`, `esquecerDecoracoesDoDocumento` |
| Aplicação — efeito sobre as portas de log e de aviso | `registrar` (log) e `avisar` (usuário) + o assunto | `registrarErrosDeConfiguracao`, `avisarErrosDeConfiguracao` |
| Aplicação — texto de um erro para o usuário | `descrever` + o nome da variante do erro, uma função por variante | `descreverOpcaoInvalida`, `descreverErroDeConfiguracao` (o despachante) |
| Aplicação — lista de zero ou um item | `listar`, `montar` + `s` no plural do item | `listarErroDoResultado`, `montarAvisosDeConfiguracao` |
| Adaptador — implementação de porta | mesmo verbo da porta que implementa | porta `FonteDeDiagnosticos.obter()` → adaptador `FonteDeDiagnosticosDoEditor.obter()` |
| Ciclo de vida | `iniciar`, `descartar` | `desenhista.descartar()` |
| Registro de observador | `observar` + o que se observa; devolve `Disposable` | `observarMudancaDeDiagnosticos` |
| Validação | `validar` (verifica e devolve `Resultado`) | `validarModeloDeMensagem` |
| Garantia de invariante interna | `garantir` | `garantirExaustivo`, `garantirPresente` |
| Predicado (devolve `boolean`) | `eh`, `possui`, `deve`, `pode` + complemento | `ehMargemValida`, `possuiErro`, `deveExcluir` |

---

## Sufixos/Prefixos Semânticos

| Sufixo | Significado |
|---|---|
| `Erro` (prefixo do nome da união) | união de erros de um domínio de falha (`ErroDeConfiguracao`) |
| *(sem sufixo)* na variante de erro | cada variante é nomeada pela causa (`ExpressaoRegularInvalida`), sem repetir `Erro` |
| `Resultado` | tipo de retorno que representa sucesso ou falha tipada (`Resultado<T, E>`) |
| `Estado` (prefixo) | tipo de estado observado por quem decora (`EstadoDaLinha`) |
| `Dependencias` (prefixo) | interface, em arquivo próprio, com as portas e memórias de que um caso de uso precisa (`DependenciasDeCarregarConfiguracao`) |
| `Memoria` (prefixo) | tipo só de dado (um `Map`) que guarda o estado de dois comportamentos, criado pela composição (`MemoriaDeDecoracoes`) |
| `Pedido` (prefixo) | os dados de uma chamada a um caso de uso (`PedidoDeAtualizacao`) |
| `DESCRITORES_DE_` (prefixo de constante) | tabela variante do erro → função que o descreve (`DESCRITORES_DE_ERRO_DE_CONFIGURACAO`) |
| `Fake` | dublê de teste que implementa uma porta, só em código de teste |
| `DoEditor`, `DoVscode` e similares | complemento que diz **qual** tecnologia o adaptador usa, escolhido pelo papel (`FonteDeDiagnosticosDoEditor`), nunca `Impl` |

Nomes de interface de porta **não** levam o prefixo `I` nem o sufixo
`Interface`/`Porta`: `FonteDeDiagnosticos`, não `IFonteDeDiagnosticos` nem
`FonteDeDiagnosticosPorta`. A pasta `portas/` já diz o que o arquivo é.

---

## Nomes em Texto Dirigido ao Usuário e ao Desenvolvedor

- **Mensagens de erro, de log e de commit**: em português, com acentuação correta.
- **Identificadores de comando e de configuração** (os que o usuário vê em `settings.json` e na paleta de comandos)
  seguem a mesma regra de identificadores: ASCII, em português, `camelCase`, com o prefixo da extensão.
- **Rótulos mostrados na interface** (título de comando, descrição de opção) são texto: português com acentuação.

---

**Próximo:** [Valores, Tipos e Temporalidade →](VALORES.md)
