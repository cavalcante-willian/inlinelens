[← Voltar: CONDICIONAIS.md](CONDICIONAIS.md) · [Índice](../../PADRONIZACAO_INDEX.md) · [Próximo: TYPESCRIPT.md
→](TYPESCRIPT.md)

# Documentação de Código — InlineLens

> **Nota sobre exemplos**: os trechos de código abaixo são ilustrativos — a
> regra normativa é o texto conceitual, não os nomes ou estruturas
> exibidos. Os nomes de scripts (`documentar`, `lint`) são provisórios até
> serem definidos em [`qualidade/BUILD.md`](../qualidade/BUILD.md).

## Sobre Este Documento

Define o **escopo, formato e profundidade** da documentação de código
exigida no InlineLens, via **TSDoc** (comentários `/** */` seguindo a
sintaxe TSDoc, único sistema de documentação do projeto — um único pacote
TypeScript, uma única extensão).

**Objetivo**: que qualquer leitor — colaborador novo, revisor, futuro eu —
entenda **o que** o elemento faz e **por que** existe, sem precisar abrir a
implementação.

**Quando consultar**: ao criar ou alterar qualquer item exportado, e ao
revisar código novo.

---

## Princípio

A documentação é **parte do contrato**, não um anexo opcional:

- Item público sem TSDoc = revisão rejeita.
- Função pública sem descrição de retorno, de cada caso de ausência/erro
  possível e de quem é dono de qualquer recurso do editor envolvido
  (`TextEditorDecorationType`, listeners, `Disposable`) = revisão rejeita.
- Decisão não óbvia (por que um limiar numérico específico, workaround de
  comportamento de uma versão da API do VS Code) sem explicação = revisão
  pede ajuste.
- Comentário que só parafraseia o nome do item = revisão pede remoção.

Um nome bem escolhido já diz **o quê**. Comentário e TSDoc existem para o
que o nome não consegue carregar: uma invariante escondida, uma decisão
numérica, um workaround.

```typescript
// PROIBIDO — só repete o nome da função
/** Agrupa diagnósticos por linha. */
export function agruparDiagnosticosPorLinha(diagnosticos: readonly Diagnostico[]): GrupoPorLinha

// CORRETO — carrega uma invariante que o nome não expressa
/**
 * Agrupa os diagnósticos pela linha em que cada um começa.
 *
 * Dentro de cada linha os diagnósticos saem ordenados do mais grave para o
 * menos grave — quem consome só desenha o primeiro de cada grupo, então a
 * ordem faz parte do contrato, não é detalhe de implementação.
 */
export function agruparDiagnosticosPorLinha(diagnosticos: readonly Diagnostico[]): GrupoPorLinha
```

---

## Ferramentas — TSDoc, TypeDoc e ESLint

Nenhuma ferramenta além de TSDoc/TypeDoc e dos plugins de ESLint
descritos abaixo é necessária.

| Ferramenta | Papel |
|---|---|
| **TSDoc** | Sintaxe dos comentários (`@param nome - descrição`, `@returns`, `@throws`, `@remarks`, `@example`, `{@link}`) |
| **TypeDoc** | Gera a documentação HTML a partir dos comentários |
| **`eslint-plugin-tsdoc`** | Rejeita comentário com sintaxe TSDoc inválida |
| **`eslint-plugin-jsdoc`** | Exige comentário em item exportado e valida `@param`/`@returns` contra a assinatura |

**Rodar localmente:**

```bash
# gera a documentação HTML (TypeDoc; falha em link inválido)
pnpm run documentar

# lint de documentação (ESLint com as regras de comentário ausente e de
# sintaxe TSDoc habilitadas, conforme configuração do projeto)
pnpm run lint
```

> Um item público sem TSDoc é tratado como falha de lint em CI (ver
> [`qualidade/CICD.md`](../qualidade/CICD.md)).

As tags seguem o nome padrão do TSDoc (em inglês — são sintaxe, não texto);
**o conteúdo** de todo comentário é em português.

---

## Árvore de Decisão: Documentar?

```text
Estou criando ou alterando um item
│
├─ É exportado (`export`) ou é membro público de uma classe exportada?
│   ├─ Não ──> É `private`/`#campo`/não exportado com regra de negócio,
│   │          invariante ou decisão não óbvia?
│   │           ├─ Não ──> sem doc — nome claro basta
│   │           └─ Sim ──> comentário inline ou TSDoc curto, explicando o porquê
│   │
│   └─ Sim ──> É propriedade/getter trivial sem regra (`readonly identificador: string`)?
│               ├─ Sim ──> sem doc — o nome é o contrato
│               └─ Não ──> TSDoc completo obrigatório, incluindo posse de
│                          recurso do editor (`Disposable`, tipo de decoração) se aplicável
```

---

## Escopo Obrigatório

| Elemento | Obrigatório |
|---|---|
| Tipos e funções exportados de `dominio`/`aplicacao` | **SIM** |
| Cada variante de um tipo de erro (`Erro*`) | **SIM** — descreve quando ocorre e o que o chamador deve fazer |
| `interface` de porta (`aplicacao/portas/`) | **SIM**, com ênfase em qual contrato cada adaptador concreto precisa cumprir |
| Implementação de porta em `adaptadores` que acessa a API do VS Code (decorações, configuração, eventos do editor) | **SIM**, documentando o comportamento esperado da API e o que fazer se a chamada falhar — ver [`runtime/VSCODE.md`](../runtime/VSCODE.md) |
| Opção de configuração exposta ao usuário (propriedade do tipo de configuração) | **SIM**, com o valor padrão, o efeito observável e a interação com outras opções |
| `README.md` de cada camada (`dominio`, `aplicacao`, `adaptadores`, `composicao`) | **SIM** — nasce com a camada e muda no mesmo PR que muda o contrato ou as subpastas dela. As subpastas **não** têm README: a camada as descreve |
| Funções/métodos privados com regra ou invariante não óbvia | **SIM** |
| Propriedade privada que guarda dependência central injetada | **SIM** |
| Tipo de estado (união discriminada) consumido pela camada de decoração | **SIM** — cada variante descreve quando o estado entra nela |
| Constante ou variável óbvia pelo nome | opcional |
| Propriedade/getter trivial sem regra | opcional |
| Variáveis locais | proibido — use bom nome em vez de comentário |

---

## Formato Padrão

### Doc de Camada (`README.md`)

O projeto não usa barril (`index.ts`), então não há onde pôr um
`@packageDocumentation`: cada camada (`dominio`, `aplicacao`, `adaptadores`,
`composicao`) documenta a si mesma por um `README.md` na raiz da pasta dela.
As subpastas **não** têm README próprio: são dezenas de arquivos pequenos que
envelheceriam cada um por seu lado, e a camada inteira cabe num só lugar.

O README diz o que a camada é, de quem ela **não** depende, e **descreve cada
subpasta** com o que mora nela e as decisões que importam. Tem estas seções,
nesta ordem:

1. **Introdução** — o que a camada é e de quem não depende.
2. **Propósito** — um item por subpasta, citada pelo nome entre crases.
3. **Estrutura** — a convenção aplicada na camada e a saída **real** de `tree`
   da camada, com um comentário por arquivo.
4. **Exemplo de uso** — um trecho que mostra a camada funcionando.
5. **Dependências externas** — o que a camada importa de fora, e a cadeia de
   licenças quando há dependência de execução.
6. **Testes** — a árvore de testes correspondente (saída real de `tree`), como
   executar, a cobertura exigida e o inventário de peça para teste, inclusive
   as peças cobertas só por quem as consome.
7. **Evolução** — uma linha por PR que mudou o contrato da camada.

```markdown
# dominio

O que a extensão **é**, sem saber como é mostrada nem de onde vêm os dados. É
TypeScript puro: não importa `vscode`, nem módulos do Node, nem nenhuma outra
camada (`aplicacao`, `adaptadores`, `composicao`).

## Propósito

- **`diagnostico`**: o tipo do diagnóstico e o agrupamento por linha.
- **`invariante`**: as garantias sobre estados que o código considera impossíveis.
- **`valor`**: os tipos de marca e a `Linha`, de base zero.

## Estrutura

(a convenção da camada, e a saída de `tree`)

## Exemplo de uso · Dependências externas · Testes · Evolução
```

O modelo completo é o README de `src/dominio/`.

Os READMEs são **documentos vivos**: descrevem o que a camada *é agora*, e não o
que era quando nasceu. Todo PR que cria ou remove uma subpasta, muda o contrato
de um item público ou muda de quem a camada pode depender, atualiza o README da
camada no mesmo PR. README que contradiz o código é bug de documentação, com a
prioridade de um bug. O verificador `docs` (ver
[`qualidade/BUILD.md`](../qualidade/BUILD.md)) falha se uma camada não tiver
README ou se o README não citar uma subpasta que existe.

### `interface` de Porta

A primeira frase começa com o nome do tipo. Descreve o **contrato e o
papel** — não cada método (eles têm TSDoc próprio).

```typescript
/**
 * Contrato implementado por cada fonte concreta de diagnósticos do editor.
 *
 * A camada de aplicação depende apenas desta porta, nunca de uma
 * implementação concreta — permite injetar uma fonte fake em teste. Ver
 * [CONDICIONAIS.md](CONDICIONAIS.md).
 */
export interface FonteDeDiagnosticos {
	/**
	 * Devolve os diagnósticos atuais do documento identificado por `uri`.
	 *
	 * A lista reflete o estado no momento da chamada: o chamador não deve
	 * guardá-la, e sim consultar de novo quando um evento de mudança chegar.
	 *
	 * @param uri - identificador do documento
	 * @returns os diagnósticos do documento; lista vazia quando não há nenhum
	 */
	obter(uri: string): readonly Diagnostico[];
}
```

### Classe e Construtor

A classe descreve **propósito e invariantes**. O construtor descreve o
contrato de criação — o que cada dependência representa e quem é dona
dela — com um `@param nome - descrição` para cada parâmetro. Um construtor
com o bloco vazio, ou com `@param` sem descrição, não é documentação (o
conserto automático do editor o insere, e ele deve ser preenchido).

```typescript
/**
 * Mostra as decorações de um documento no editor, com um tipo de decoração
 * por severidade.
 *
 * É dono dos tipos de decoração do editor e os libera no `dispose()`. Não
 * decide o que desenhar — recebe a lista pronta. Criado uma única vez pela
 * composição, nunca instanciado ad-hoc por um chamador individual.
 */
export class DesenhistaDeDecoracoesDoEditor implements DesenhistaDeDecoracoes, Descartavel {
	/**
	 * Cria o desenhista com a fábrica dos tipos de decoração.
	 *
	 * @param criarTipo - cria o tipo de decoração de uma severidade, uma vez; o desenhista o possui e o libera
	 */
	constructor(private readonly criarTipo: (severidade: Severidade) => TextEditorDecorationType) {}
}
```

Um caso de uso sem estado não é classe: é uma função, e quem documenta o
contrato de criação é a interface das dependências
(`DependenciasDeCarregarConfiguracao`), com um comentário por campo.

### Função/Método

Começa com o verbo/nome da função. Descreve comportamento, pré-condições
e, principalmente, os casos de ausência/erro e a posse de qualquer recurso
envolvido.

```typescript
/**
 * Monta o texto da mensagem inline de uma linha a partir do modelo
 * configurado.
 *
 * Variáveis ausentes no diagnóstico (fonte, código) são removidas junto
 * com a pontuação que as cerca — o modelo `[$codigo] $mensagem` vira só
 * `$mensagem` quando não há código.
 *
 * @param modelo - modelo com as variáveis `$mensagem`, `$fonte`, `$codigo`
 * @param diagnostico - diagnóstico exibido na linha
 * @param quantidadeNaLinha - total de diagnósticos da linha, para `$quantidade`
 * @returns o texto pronto; `undefined` se o diagnóstico não tem mensagem
 */
export function montarMensagemInline(
	modelo: string,
	diagnostico: Diagnostico,
	quantidadeNaLinha: number,
): string | undefined {
	// ...
}
```

Função que devolve `Resultado` documenta cada variante de falha possível:

```typescript
/**
 * Compila o texto de uma regra de exclusão por expressão regular.
 *
 * A expressão é sempre compilada sem diferenciar maiúsculas de minúsculas e
 * com suporte a Unicode.
 *
 * @param texto - expressão regular escrita pelo usuário na configuração
 * @returns a expressão compilada, ou {@link ExpressaoRegularInvalida} quando o
 *   texto não é uma expressão regular válida — o chamador deve avisar o
 *   usuário e ignorar apenas essa regra, nunca abortar a atualização inteira
 */
export function compilarExpressaoDeExclusao(texto: string): Resultado<RegExp, ErroDeConfiguracao> {
	// ...
}
```

Função que **lança** documenta com `@throws` — só existe na fronteira com a
API do VS Code (ver [`qualidade/ERROS.md`](../qualidade/ERROS.md)):

```typescript
/**
 * Grava uma exclusão nas configurações globais do usuário.
 *
 * @param exclusao - fonte e código no formato `fonte(codigo)`
 * @throws `Error` se o VS Code recusar a escrita da configuração
 *   (arquivo de configurações somente leitura ou inválido)
 */
export async function gravarExclusao(exclusao: string): Promise<void> {
	// ...
}
```

### Variante de Tipo de Erro

Cada variante é uma `interface` em arquivo próprio (um tipo público por
arquivo) e descreve **quando ocorre** e **o que o chamador deve fazer**. A
união que as agrega é documentada em seu próprio arquivo.

```typescript
// src/dominio/erro/ExpressaoRegularInvalida.ts
/**
 * O texto de uma regra de exclusão não é uma expressão regular válida. O
 * chamador deve avisar o usuário indicando a regra e ignorar só ela — o
 * restante da configuração continua valendo.
 */
export interface ExpressaoRegularInvalida {
	readonly tipo: 'expressaoRegularInvalida';
	/** Texto original da regra, exatamente como o usuário escreveu. */
	readonly origem: string;
}

// src/dominio/erro/ErroDeConfiguracao.ts
/**
 * Erros possíveis ao interpretar a configuração do usuário.
 */
export type ErroDeConfiguracao = ExpressaoRegularInvalida | ModeloDeMensagemInvalido;
```

### Opção de Configuração

```typescript
export interface ConfiguracaoDaExtensao {
	/**
	 * Número máximo de linhas com mensagem inline por arquivo. Acima dele,
	 * apenas as linhas visíveis (mais uma folga) recebem mensagem.
	 *
	 * `0` desativa o limite. Valor padrão: `1000`.
	 */
	readonly maximoDeMensagens: number;
}
```

### Tipo de Estado (união discriminada)

```typescript
/**
 * Estado de uma linha com problema, observado pela camada de decoração.
 *
 * Cada variante corresponde a exatamente um desenho possível — nenhuma
 * lógica de decoração decide o que mostrar fora deste tipo.
 */
export type EstadoDaLinha = LinhaSemProblema | LinhaComMensagem | LinhaSomenteComIcone;
```

### Propriedade Privada com Dependência Central

Propriedades normalmente não são documentadas. Exceção: quando a
propriedade guarda uma dependência injetada cujo papel não é óbvio pelo
tipo.

```typescript
export class SelecionarRegrasAtivas {
	constructor(
		/**
		 * Dependência central deste caso de uso: fonte única de leitura da
		 * configuração do usuário. Injetada na composição em `extensao.ts`,
		 * nunca acessada como estado global.
		 */
		private readonly leitor: LeitorDeConfiguracao,
	) {}
}
```

### Implementação de Porta Que Toca a API do VS Code

Documentação do comportamento esperado da API é **obrigatória** aqui — é o
ponto onde o adaptador toca um sistema fora do controle direto do projeto
(ver [`runtime/VSCODE.md`](../runtime/VSCODE.md)).

```typescript
/**
 * Implementa {@link DesenhistaDeDecoracoes} sobre `TextEditor.setDecorations`.
 *
 * **Comportamento conhecido da API:** cada chamada a `setDecorations`
 * *substitui* o conjunto inteiro de decorações daquele tipo no editor —
 * não acrescenta. Passar uma lista vazia é a forma de remover. Esta classe
 * sempre envia o conjunto completo, nunca um delta.
 *
 * Os `TextEditorDecorationType` criados aqui são recursos do editor: esta
 * classe é dona deles e os libera em {@link DesenhistaDeDecoracoesDoEditor.descartar},
 * porque o VS Code não os libera sozinho.
 */
export class DesenhistaDeDecoracoesDoEditor implements DesenhistaDeDecoracoes {
	// ...
}
```

### Exemplos em TSDoc — Ilustrativos, Não Executados

TSDoc/TypeDoc não executa o que está em `@example` — o exemplo é só
ilustrativo e pode ficar desatualizado em silêncio. Quando o comportamento
exemplificado importa o suficiente para ser verificado, ele vira um teste
real (ver [`qualidade/TESTES.md`](../qualidade/TESTES.md)), citado no
comentário por caminho e nome do teste — nunca um bloco de código solto
como única garantia.

```typescript
/**
 * Calcula a coluna visual de um caractere, expandindo tabulações.
 *
 * Comportamento verificado em `calcularColunaVisual.teste.ts`
 * ("expande a tabulação até o próximo múltiplo da largura").
 *
 * @example
 * ```typescript
 * calcularColunaVisual('\tfoo', 4); // 7
 * ```
 */
export function calcularColunaVisual(texto: string, larguraDaTabulacao: number): number {
	// ...
}
```

---

## O Que **Não** Documentar

| Situação | Correto |
|---|---|
| Propriedade/getter trivial que só expõe o campo (`readonly fonte: string`) | Sem comentário — o nome é o contrato |
| Variável local com nome descritivo | Sem comentário — use bom nome |
| Função/método privado que faz exatamente o que o nome diz | Sem comentário — o nome basta |
| Comentário que repete o nome do identificador | Reescrever ou remover |
| Estrutura de controle óbvia acima de um `if`/`switch` autoexplicativo | Remover — ver [`CONDICIONAIS.md`](CONDICIONAIS.md) |
| Tipo já dito pelo TypeScript (`@param {string} nome`) | Remover o tipo da tag — a assinatura já o declara |

---

## O Que Nunca Vira Comentário

- Referência ao histórico ("adicionado para corrigir o bug #4", "antes isso vivia em outro arquivo") — isso é conteúdo
  de commit/PR, não de código; apodrece conforme o código evolui.
- Explicação de sintaxe da própria linguagem ("incrementa `i` em 1").
- Comentário de bloco de várias linhas explicando uma função inteira quando quebrar a função em partes menores e bem
  nomeadas resolveria melhor.
- Código comentado ("desativado por enquanto") — o histórico do controle de versão guarda o que saiu.

---

## Comentários Inline

Use `//` para explicar uma linha específica cujo raciocínio não é óbvio a
partir do código — nunca para narrar o óbvio.

```typescript
// CORRETO — documenta uma decisão numérica não óbvia
// Linhas mantidas de cada lado da área visível: rolagens curtas permanecem
// dentro das mensagens já desenhadas, sem redesenhar a cada linha rolada.
const LINHAS_DE_FOLGA_NO_VIEWPORT = 100;

// ERRADO — narra o óbvio
// Verifica se a lista está vazia
if (diagnosticos.length === 0) return undefined;
```

> `TODO`/`FIXME` são tolerados como marcador temporário — devem referenciar
> uma issue e ser removidos antes do merge: `// TODO(#12): suportar mensagens em várias linhas`.

---

## Decisão no Documento, Não no Comentário

Uma decisão que afeta múltiplos arquivos ou é uma escolha de arquitetura
(por que a filtragem fica no domínio e não no adaptador, por que a
configuração é lida uma única vez na composição) vai no documento de padronização que detém o assunto (por exemplo,
[`fundamentos/ESTRUTURA.md`](../fundamentos/ESTRUTURA.md) para camadas ou
[`runtime/VSCODE.md`](../runtime/VSCODE.md) para a API do editor), com o
motivo, nunca repetida como comentário em cada arquivo afetado — comentário
inline referencia a decisão por nome/link quando relevante, não a reexplica.

---

## Formato dos Arquivos Markdown

Todo `.md` do repositório (documentos de padronização, `README.md` de camada, o `README.md` da raiz) segue a mesma
regra, imposta pelo `markdownlint-cli2` (`.markdownlint-cli2.yaml`, regra MD013), no pre-commit e na trilha
`markdownlint` do CI:

- **Até 120 colunas** na prosa, nos itens de lista, nas citações, nos títulos e nos blocos de código — a mesma
  largura do `printWidth` do Prettier, e a que cabe numa tela de celular sem rolagem lateral. A linha que passa quebra
  na palavra; a continuação de um item de lista alinha ao texto do item (dois ou três espaços), a de uma citação
  repete o `>`.
- **Exceções, e só estas:** a **tabela** (Markdown não quebra linha dentro de célula; quando uma coluna fica larga
  demais para ler, o conteúdo vira lista) e a linha sem espaço nenhum, como uma URL longa.
- **O dono é o markdownlint, não o Prettier.** O Prettier não formata `.md` (`*.md` está no `.prettierignore`): com a
  prosa quebrada em coluna fixa, ele realinharia todas as tabelas com espaços e as deixaria bem mais largas. O
  `.editorconfig` também não limita `.md`, porque o `editorconfig-checker` não distingue tabela de prosa.
- **Regra nova de Markdown entra no `.markdownlint-cli2.yaml`**, com a justificativa no comentário de cada regra
  desligada, e nunca como convenção de revisão.

---

## Anti-Padrões

| Anti-padrão | Correto |
|---|---|
| Item exportado sem TSDoc | Adicionar — primeira frase começa pelo nome do item |
| Comentário igual ao nome | Descrever comportamento, casos de ausência/erro e posse de recurso, não traduzir o nome |
| TSDoc em inglês | Reescrever em português (termos técnicos sem tradução ficam como estão — ver [`NOMENCLATURA.md`](NOMENCLATURA.md)) |
| Comentário que narra o óbvio | Remover |
| Função que devolve `undefined`/erro tipado sem descrever os casos possíveis | Documentar cada caso de ausência/variante de erro possível |
| Implementação de porta sobre a API do VS Code sem nota do comportamento esperado | Adicionar nota explicando o comportamento documentado da API e o que fazer se ele falhar |
| TSDoc desatualizado (descreve comportamento antigo) | Atualizar ou remover — doc que mente é pior que ausência de doc |
| `@param {tipo} nome` com o tipo repetido na tag | Usar `@param nome - descrição`, sem o tipo |
| `TODO` sem issue associada | Criar issue antes do PR ou remover o `TODO` |
| `README.md` de camada ausente ou desatualizado | Criar na mesma mudança que cria a camada; atualizar no mesmo PR que muda o contrato ou as subpastas |

---

## Resumo Visual

| Elemento | Documentação |
|---|---|
| `README.md` de camada | OBRIGATÓRIO, vivo |
| Tipos e funções exportados de `dominio`/`aplicacao` | OBRIGATÓRIA |
| `interface` de porta | OBRIGATÓRIA |
| Classes públicas e construtores | OBRIGATÓRIA |
| Cada variante de tipo de erro | OBRIGATÓRIA |
| Opção de configuração do usuário | OBRIGATÓRIA, com valor padrão e efeito |
| Implementação de porta sobre a API do VS Code | OBRIGATÓRIA, com nota do comportamento esperado da API |
| Tipo de estado (união discriminada) | OBRIGATÓRIA, cada variante explicando quando o estado entra nela |
| Função/método privado com regra ou invariante | OBRIGATÓRIA |
| Propriedade com dependência injetada central | OBRIGATÓRIA |
| `describe`, `it`, `it.each` e declaração de topo de teste | OBRIGATÓRIA, simples, com o motivo do caso |
| Exemplo em `@example` com teste correspondente citado | RECOMENDADA para funções públicas puras |
| Constantes/variáveis óbvias pelo nome | OPCIONAL |
| Propriedades/getters triviais sem regra | OPCIONAL |
| Variáveis locais | PROIBIDA — use bom nome |
| Comentário que narra o óbvio | PROIBIDO |
| `TODO`/`FIXME` sem issue | PROIBIDO no merge |

---

## Checklist de Autor

- [ ] Toda camada tem `README.md`, e o da camada que mudei lista as subpastas e descreve o estado atual?
- [ ] Todos os itens exportados têm TSDoc iniciando pelo nome do item?
- [ ] Funções/métodos públicos descrevem comportamento e casos de ausência/erro?
- [ ] Cada variante de tipo de erro descreve quando ocorre e o que o chamador deve fazer?
- [ ] Toda implementação de porta sobre a API do VS Code documenta o comportamento esperado e o risco de falha?
- [ ] Toda opção de configuração nova documenta valor padrão e efeito?
- [ ] Comentários estão em português técnico, objetivos e sem ambiguidade?
- [ ] Nenhum comentário é redundante com o nome do elemento?
- [ ] Nenhum `TODO`/`FIXME` sem issue associada?
- [ ] Os `.md` que mudei passam no `markdownlint-cli2` (120 colunas, tabelas à parte)?
- [ ] `pnpm run lint` passa (o ESLint exige TSDoc em todo item exportado) e `pnpm run documentar` também (o TypeDoc
  confere links e exportações)?

## Checklist de Review

- [ ] O TSDoc permite usar o item sem abrir a implementação?
- [ ] Os casos de ausência/erro estão descritos e coerentes com as variantes reais dos tipos de erro?
- [ ] Toda implementação de porta sobre a API do VS Code documenta o comportamento esperado sem ambiguidade?
- [ ] Alguma decisão não óbvia (limiar numérico, workaround de comportamento de API) ficou sem explicação?
- [ ] A documentação está coerente com [`NOMENCLATURA.md`](NOMENCLATURA.md) e
  [`qualidade/ERROS.md`](../qualidade/ERROS.md)?
- [ ] Algum exemplo citado em `@example` ficou desalinhado com a mudança, ou perdeu o teste que o verifica?

---

**Próximo:** [TypeScript →](TYPESCRIPT.md)
