[← Voltar: VALORES.md](VALORES.md) · [Índice](../../PADRONIZACAO_INDEX.md) · [Próximo: DOCUMENTACAO.md
→](DOCUMENTACAO.md)

# Condicionais e Fluxo de Controle — InlineLens

> **Nota sobre exemplos**: os trechos de código abaixo são ilustrativos —
> nomes de tipos, funções e caminhos podem não coincidir exatamente com o
> que existirá no código real, mas a estrutura e a intenção são vinculantes.
> A organização real de pastas está em
> [`fundamentos/ESTRUTURA.md`](../fundamentos/ESTRUTURA.md).

## Sobre Este Documento

Define a **hierarquia obrigatória** para escolha de estruturas condicionais
e de iteração no projeto.

**Objetivo**: reduzir complexidade ciclomática, padronizar decisões de
fluxo e maximizar legibilidade em revisão de código — em especial na
filtragem, no agrupamento e na formatação de diagnósticos, onde um `if` mal
colocado é fácil de não notar a olho nu (a extensão continua "funcionando",
só mostra a mensagem errada, ou nenhuma, em um caso de borda específico).

**Quando consultar**: ao escrever qualquer `if`, `switch`, ternário ou laço
novo, e ao revisar código que ramifica o fluxo.

---

## Regra de Ouro

`if`/`switch` solto é sintoma de modelagem incompleta.

Antes de consultar a hierarquia abaixo, faça a **pergunta zero**:

> **"Esta variação de comportamento merece uma porta/adaptador próprio?"**

Na maioria dos casos em que um `if` parece necessário para escolher "qual
estratégia de atraso aplicar" ou "qual fonte de configuração ler", o que
está acontecendo é que existe uma porta ainda não criada. Extrair essa
responsabilidade para seu próprio arquivo elimina o `if` — a decisão passa
a estar codificada no sistema de tipos (via `interface`), não no fluxo de
execução.

```typescript
// ANTES — if mascarando variação de comportamento por modo de atraso
function aoMudarDiagnosticos(modo: ModoDeAtraso, documentos: readonly string[]): void {
	if (modo === 'debounce') {
		atualizarComDebounce(documentos);
		return;
	}
	if (modo === 'nenhum') {
		atualizarImediatamente(documentos);
		return;
	}
	throw new Error('modo não suportado');
}

// DEPOIS — variação codificada em uma porta explícita, if desaparece do chamador

// src/aplicacao/portas/atraso/EstrategiaDeAtraso.ts
export interface EstrategiaDeAtraso {
	aoMudarDiagnosticos(documentos: readonly string[]): void;
}

// src/adaptadores/atraso/AtrasoComDebounce.ts
export class AtrasoComDebounce implements EstrategiaDeAtraso {
	aoMudarDiagnosticos(documentos: readonly string[]): void { /* ... */ }
}

// src/adaptadores/atraso/SemAtraso.ts
export class SemAtraso implements EstrategiaDeAtraso {
	aoMudarDiagnosticos(documentos: readonly string[]): void { /* ... */ }
}

// src/extensao.ts — composição decide uma única vez, sem if espalhado
const ESTRATEGIA_POR_MODO: Readonly<Record<ModoDeAtraso, () => EstrategiaDeAtraso>> = {
	debounce: () => new AtrasoComDebounce(configuracao.atrasoEmMs),
	nenhum: () => new SemAtraso(),
};
const estrategiaDeAtraso: EstrategiaDeAtraso = ESTRATEGIA_POR_MODO[configuracao.modoDeAtraso]();
```

A escolha de *qual* adaptador construir para um dado modo acontece **uma
única vez**, na composição da extensão (`src/composicao/`, chamada por `src/extensao.ts`), nunca
repetida em cada função que precisa de uma estratégia de atraso.

Se depois da pergunta zero a resposta for "não, não justifica uma porta",
consulte a hierarquia abaixo. `if`/`switch` solto aparece no nível 9 — não
porque seja inválido, mas porque quase nunca é necessário quando a
modelagem é feita corretamente.

---

## Hierarquia de Preferência — 9 Níveis

| # | Técnica | Quando usar |
|---|---|---|
| 1 | **Mapeamento estático** | Chave de união literal → valor fixo. Dado puro, sem lógica |
| 2 | **`switch` exaustivo sobre união literal/discriminada** | Discriminante com todos os casos cobertos pelo compilador |
| 3 | **`interface`** | Variação comportamental por implementação; tende a crescer |
| 4 | **`Map`/registro de runtime** | Chave dinâmica (ex.: identificador de regra); extensível sem recompilar |
| 5 | **Expressão ternária** | Uma condição, dois resultados curtos |
| 6 | **Coalescência nula (`??`) e encadeamento opcional (`?.`)** | Valor padrão para ausência opcional (`null`/`undefined`) |
| 7 | **União `Resultado` + checagem do discriminante** | Propagação de erro entre funções, sem exceção não tipada |
| 8 | **Guard clauses (retorno antecipado)** | Validação de pré-condição no início da função |
| 9 | **`if`/`switch` com bloco** | ⚠ Sinal de alerta. Reavalie os 8 níveis anteriores |

---

## 1. Mapeamento Estático

### Quando usar

- Chave de uma união literal (ou `enum`) → valor fixo que nunca muda em runtime.
- A tabela pode ser lida como dado, não como lógica.
- Adicionar um novo caso significa acrescentar uma entrada, não editar código de fluxo.

```typescript
// CORRETO — dado puro, zero lógica; o tipo Record obriga cobrir todas as chaves
const POSICAO_NA_ORDEM_DE_GRAVIDADE: Readonly<Record<Severidade, number>> = {
	erro: 0,
	aviso: 1,
	informacao: 2,
	dica: 3,
};

// ERRADO — lógica desnecessária onde só cabe dado
function posicaoErrada(severidade: Severidade): number {
	if (severidade === 'erro') return 0;
	if (severidade === 'aviso') return 1;
	if (severidade === 'informacao') return 2;
	return 3; // uma severidade nova cairia aqui em silêncio
}
```

`Record<Chave, Valor>` com a união como chave faz o compilador recusar um
mapa que esqueça uma variante — é a mesma garantia do nível 2, aplicada a
dado em vez de a lógica.

### Variante → função, quando cada variante tem o seu texto

Numa união discriminada em que cada variante precisa de algo próprio (a
mensagem em português de um erro, por exemplo), um `switch` com um `return`
por caso mistura todos os textos num arquivo só: cada mensagem é uma razão
para mudar, e são tantas razões quantas variantes. O mapeamento resolve:
**uma função por variante, cada uma no seu arquivo**, uma **tabela** que liga a
variante à função (sem texto nenhum), e um despachante de uma linha. O tipo da
tabela obriga uma entrada por variante, com a mesma garantia do `switch`
exaustivo.

```typescript
// descreverOpcaoInvalida.ts — uma por variante, cada uma com o seu texto
export function descreverOpcaoInvalida(erro: OpcaoInvalida): string {
	return `A opção "${erro.opcao}" tem um valor inválido; o valor padrão foi usado.`;
}

// DESCRITORES_DE_ERRO_DE_CONFIGURACAO.ts — só o mapa; uma variante sem entrada não compila
export const DESCRITORES_DE_ERRO_DE_CONFIGURACAO: {
	readonly [T in ErroDeConfiguracao['tipo']]: (erro: Extract<ErroDeConfiguracao, { tipo: T }>) => string;
} = {
	configuracaoMalFormada: descreverConfiguracaoMalFormada,
	/* ... uma entrada por variante ... */
	opcaoInvalida: descreverOpcaoInvalida,
};

// descreverErroDeConfiguracao.ts — genérica na variante, para o compilador ligá-la ao descritor
export function descreverErroDeConfiguracao<T extends ErroDeConfiguracao['tipo']>(
	erro: Extract<ErroDeConfiguracao, { tipo: T }> & { tipo: T },
): string {
	return DESCRITORES_DE_ERRO_DE_CONFIGURACAO[erro.tipo](erro);
}
```

A assinatura genérica não é enfeite: sem ela, `TABELA[erro.tipo](erro)` não
compila, porque o TypeScript exige que o argumento caiba em **todas** as
variantes ao mesmo tempo. Quem chama não vê diferença: passa o erro da união
inteira, e `T` é inferido. Isso não precisa de `as`.

---

## 2. `switch` Exaustivo Sobre União Literal/Discriminada

### Quando usar

- Discriminante de união literal ou de união discriminada onde o compilador verifica exaustividade.
- Cada caso exige expressão ou construção própria, não apenas retorno de constante.
- Adicionar uma variante deve quebrar a compilação nos pontos não atualizados.

```typescript
// CORRETO — switch como corpo de função com tipo de retorno explícito, sem default:
// se ModoDeFundo ganhar uma variante, o compilador recusa a função
// ("Function lacks ending return statement")
type ModoDeFundo = 'linha' | 'mensagem' | 'nenhum';

function resolverFundos(modo: ModoDeFundo, cores: CoresDaSeveridade): FundosAplicaveis {
	switch (modo) {
		case 'linha':
			return { linha: cores.linha, mensagem: undefined };
		case 'mensagem':
			return { linha: undefined, mensagem: cores.mensagem };
		case 'nenhum':
			return { linha: undefined, mensagem: undefined };
	}
}

// ERRADO — default esconde o caso novo não tratado
function resolverFundosErrado(modo: ModoDeFundo, cores: CoresDaSeveridade): FundosAplicaveis {
	switch (modo) {
		case 'linha':
			return { linha: cores.linha, mensagem: undefined };
		default:
			return { linha: undefined, mensagem: undefined }; // um modo novo cairia aqui em silêncio
	}
}
```

Para união **discriminada** (variantes com dados distintos), o `switch`
sobre o campo discriminante estreita o tipo em cada `case`:

```typescript
type EstadoDaSessao =
	| { tipo: 'ocioso' }
	| { tipo: 'ativa'; editores: number }
	| { tipo: 'falha'; erro: ErroDeConfiguracao };

function descreverEstado(estado: EstadoDaSessao): string {
	switch (estado.tipo) {
		case 'ocioso':
			return 'aguardando';
		case 'ativa':
			return `${estado.editores} editores`;
		case 'falha':
			return `erro: ${estado.erro.tipo}`;
	}
}
```

> Em TypeScript, a exaustividade só é **cobrada** quando o `switch` é a
> forma de produzir o valor de retorno de uma função com tipo de retorno
> declarado (e `noImplicitReturns` ligado) — como instrução solta, o
> compilador não reclama de um caso faltante. Quando o `switch` é uma
> instrução (efeito colateral, sem retorno), o último ramo é
> `default: garantirExaustivo(valor)`, onde `garantirExaustivo(valor:
> never): never` mora em arquivo próprio e lança um erro de invariante
> diagnosticável. Esse `default` não é um ramo silencioso: ele só compila
> enquanto todos os casos reais estão tratados, e falha na compilação
> quando uma variante nova aparece. A regra `switch-exhaustiveness-check`
> do ESLint reforça os dois casos. Nunca um `default` que devolve um valor
> neutro e engole uma variante futura.

---

## 3. `interface`

### Quando usar

- Cada variante (cada regra de exclusão, cada estratégia) tem lógica própria — não apenas retorno de valor.
- A lista de implementações tende a crescer por adição de arquivo, não por novo `if`/`switch` num arquivo existente.
- Objetivo: extensão por novo arquivo, não por edição de arquivo existente.

```typescript
// CORRETO — variação por implementação; cada regra é uma razão de mudar
// independente, no seu próprio arquivo
// src/dominio/exclusao/RegraDeExclusao.ts
export interface RegraDeExclusao {
	exclui(diagnostico: Diagnostico): boolean;
}

// src/dominio/exclusao/ExclusaoPorFonte.ts
export class ExclusaoPorFonte implements RegraDeExclusao {
	constructor(private readonly fonte: string) {}

	exclui(diagnostico: Diagnostico): boolean {
		return diagnostico.fonte === this.fonte;
	}
}

// src/dominio/exclusao/ExclusaoPorMensagem.ts
export class ExclusaoPorMensagem implements RegraDeExclusao {
	constructor(private readonly trecho: string) {}

	exclui(diagnostico: Diagnostico): boolean {
		return diagnostico.mensagem.toLowerCase().includes(this.trecho);
	}
}

// consumo — testável com regras fake, sem conhecer nenhuma implementação concreta
function filtrarDiagnosticos(
	diagnosticos: readonly Diagnostico[],
	regras: readonly RegraDeExclusao[],
): readonly Diagnostico[] {
	return diagnosticos.filter(diagnostico => !regras.some(regra => regra.exclui(diagnostico)));
}

// ERRADO — função que cresce com if a cada novo tipo de regra
function excluiErrado(diagnostico: Diagnostico, regra: DescricaoDeRegra): boolean {
	if (regra.tipo === 'fonte') return diagnostico.fonte === regra.valor;
	if (regra.tipo === 'mensagem') return diagnostico.mensagem.includes(regra.valor);
	// toda regra nova exige editar esta função
	return false;
}
```

**Por quê**: sem essa centralização, todo lugar do código que precisa
decidir se um diagnóstico é excluído reimplementaria seu próprio
`if`/`switch` por tipo de regra — exatamente a duplicação que a hierarquia
deste documento busca evitar.

---

## 4. `Map`/Registro de Runtime

### Quando usar

- Chave dinâmica (não fixa em tempo de compilação) seleciona ação ou dado.
- A lista de entradas é conhecida em runtime a partir de dados, não enumerada manualmente em cada uso.
- Diferente do nível 1: a chave não é uma união literal fechada consultada por valor fixo, é um identificador (ex.:
  identificador de uma transmutação definida pelo usuário na configuração).

```typescript
// CORRETO — busca por identificador dinâmico, índice construído uma única vez
export class CatalogoDeTransmutacoes {
	private readonly porIdentificador: ReadonlyMap<string, Transmutacao>;

	constructor(transmutacoes: readonly Transmutacao[]) {
		this.porIdentificador = new Map(transmutacoes.map(transmutacao => [transmutacao.identificador, transmutacao]));
	}

	buscarPorIdentificador(identificador: string): Transmutacao | undefined {
		return this.porIdentificador.get(identificador);
	}
}
```

Chave dinâmica usa `Map`, nunca um objeto literal indexado por string
(`{ [chave: string]: T }`): um objeto herda propriedades do protótipo
(`"constructor"`, `"toString"`) e uma chave vinda do usuário pode colidir
com elas.

---

## 5. Expressão Ternária

### Quando usar

- Apenas 1 condição com 2 resultados curtos.
- A expressão continua legível em uma linha.
- Sem efeitos colaterais — apenas atribuição ou retorno.

```typescript
// CORRETO — condição simples, resultado curto
const estiloDaFonte = italico ? 'italic' : 'normal';

// ERRADO — ternário aninhado com 3+ níveis
// use switch exaustivo sobre um tipo de estado dedicado em vez disso
const ruim = a ? (b ? 1 : c ? 2 : 3) : 4;
```

---

## 6. Coalescência Nula (`??`) e Encadeamento Opcional (`?.`)

### Quando usar

- Valor padrão para ausência (`null`/`undefined`) — não envolve propagação de erro tipado.
- Fallback para ausência intencional de leitura/configuração.

```typescript
// CORRETO — ?? só substitui null/undefined; 0 é um valor válido ("sem limite")
const limite = configuracao.maximoDeMensagens ?? LIMITE_PADRAO_DE_MENSAGENS;

// CORRETO — encadeamento opcional com fallback
const codigo = diagnostico.codigo?.valor ?? 'sem código';

// ERRADO — || trata 0, '' e false como ausência
const limiteErrado = configuracao.maximoDeMensagens || LIMITE_PADRAO_DE_MENSAGENS;
// com maximoDeMensagens = 0 (significa "sem limite"), devolve o limite padrão

// ERRADO — if manual para fallback trivial de nulidade
let limiteManual: number;
if (configuracao.maximoDeMensagens !== undefined && configuracao.maximoDeMensagens !== null) {
	limiteManual = configuracao.maximoDeMensagens;
} else {
	limiteManual = LIMITE_PADRAO_DE_MENSAGENS;
}
```

**Regra**: `||` nunca é usado para fornecer valor padrão. Em
configuração, `0`, `''` e `false` são valores legítimos e frequentes — só
`null`/`undefined` significam "ausente". A regra `prefer-nullish-coalescing`
do ESLint reforça isso.

---

## 7. União `Resultado` + Checagem do Discriminante

### Quando usar

- Propagação de erro tipado entre funções de domínio/aplicação.
- Conversão entre tipos de erro no ponto de cruzamento de camada (ex.: erro de adaptador convertido para erro de
  aplicação).

TypeScript não tem exceções checadas nem um operador que propague erro
automaticamente, e `throw` aceita qualquer valor — a assinatura de uma
função não diz que ela pode lançar. A convenção do projeto é que toda
função falível de domínio/aplicação retorna um tipo de resultado explícito
(`Resultado<T, E>`, ou `T | undefined` quando a ausência já é
auto-explicativa, ver [`qualidade/ERROS.md`](../qualidade/ERROS.md)),
consumido por checagem do discriminante no ponto de uso. Exceções (`throw`)
são reservadas para falhas realmente excepcionais na fronteira com a API do
VS Code, nunca como mecanismo corrente de controle de fluxo de domínio.

```typescript
// src/dominio/resultado/Resultado.ts
export type Resultado<T, E> =
	| { readonly tipo: 'sucesso'; readonly valor: T }
	| { readonly tipo: 'falha'; readonly erro: E };

// CORRETO — erro faz parte do tipo de retorno; o compilador força a decisão no consumo
// `tentar` é o único `try/catch` do domínio: converte o erro esperado em falha tipada e relança qualquer outro
function compilarExpressaoDeExclusao(texto: string): Resultado<RegExp, ErroDeConfiguracao> {
	return tentar(
		() => new RegExp(texto, 'iu'),
		SyntaxError,
		() => ({ tipo: 'expressaoRegularInvalida', origem: texto }),
	);
}

// CORRETO — propagação explícita, conversão de erro no ponto de cruzamento
function prepararRegras(textos: readonly string[]): Resultado<readonly RegExp[], ErroDeConfiguracao> {
	const expressoes: RegExp[] = [];
	for (const texto of textos) {
		const compilada = compilarExpressaoDeExclusao(texto);
		if (compilada.tipo === 'falha') {
			return compilada;
		}
		expressoes.push(compilada.valor);
	}
	return { tipo: 'sucesso', valor: expressoes };
}

// ERRADO — exceção genérica usada como controle de fluxo, sem dizer qual etapa falhou
function prepararRegrasErrado(textos: readonly string[]): RegExp[] {
	try {
		return textos.map(texto => new RegExp(texto, 'iu'));
	} catch (erro) {
		throw new Error('erro'); // perde a expressão que falhou e o motivo
	}
}
```

**Regra**: um `catch` só é justificado na fronteira com uma API que
genuinamente lança (leitura de arquivo, escrita de configuração do VS Code,
construtor de `RegExp` com entrada do usuário) e só quando **converte** a
exceção para o `Resultado`/erro tipado esperado pela camada acima. Dentro do
`catch`, o valor capturado é `unknown`: sempre estreitado por checagem de
tipo antes do uso, e relançado quando não é o erro esperado — nunca um
"re-lançamento" vazio que só adiciona uma camada sem informação nova (ver
também [`qualidade/ERROS.md`](../qualidade/ERROS.md)).

---

## 8. Guard Clauses (Retorno Antecipado)

### Quando usar

- Validação de pré-condição no início da função.
- Falha rápida para evitar aninhamento.

```typescript
// CORRETO — guards no topo, fluxo principal sem aninhamento
function montarMensagemDaLinha(diagnosticos: readonly Diagnostico[], modelo: string): string | undefined {
	const [primeiro] = diagnosticos;
	if (primeiro === undefined) return undefined;
	if (modelo === '') return primeiro.mensagem;

	// fluxo principal: sem aninhamento, sem distração
	return aplicarModelo(modelo, construirValoresDoModelo(primeiro, diagnosticos.length));
}
```

---

## 9. `if`/`switch` com Bloco — ⚠ Sinal de Alerta

Se você chegou até aqui, **pare e reavalie**. Antes de escrever `if`/`switch`
solto, responda:

- Existe um mapeamento estático que substitui isso? → nível 1
- Existe um `switch` exaustivo aplicável sobre uma união? → nível 2
- Posso modelar isso como `interface` e polimorfismo? → nível 3
- É chave dinâmica selecionando dado/ação? → nível 4
- É apenas uma atribuição condicional curta? → nível 5
- É fallback de valor opcional (`null`/`undefined`)? → nível 6
- É propagação de erro tipado entre funções? → nível 7
- É validação de pré-condição? → nível 8

Se nenhuma alternativa se aplica e o bloco exige múltiplos efeitos
colaterais sem outra estrutura possível, `if`/`switch` com bloco é
permitido. Mas isso deve ser raro.

```typescript
// Caso genuíno — efeito colateral com múltiplas ações sem alternativa declarativa
if (linhasComProblema > configuracao.maximoDeMensagens && !documentosJaNotificados.has(chave)) {
	documentosJaNotificados.add(chave);
	registrador.info('mensagens limitadas às linhas visíveis', { linhasComProblema });
	notificador.mostrarNaBarraDeStatus(TEXTO_DE_LIMITE_ATINGIDO);
}
```

Se `if`/`switch` aparecer com frequência num arquivo, é sinal de que há
oportunidade de refatoração — **não de estilo, mas de modelagem**.

---

## Árvore de Decisão Rápida

```text
PERGUNTA ZERO
Esta variação (ex.: por estratégia de atraso, por fonte de configuração)
merece uma porta/adaptador próprio?
→ Sim: extraia para novo arquivo/interface — o if desaparece

CONDICIONAIS (se a pergunta zero respondeu não)

Chave literal → valor fixo sem lógica?                   → Mapeamento estático (Record)
Discriminante com exaustividade pelo compilador?          → switch exaustivo sobre união
Cada variante tem lógica própria e cresce?                → interface
Chave dinâmica (ex.: identificador de transmutação)?      → Map/registro de runtime
Uma condição, dois resultados curtos?                      → Ternário
Fallback de valor ausente (null/undefined)?                → ??  (nunca ||)
Propagação de erro entre funções de domínio?               → Resultado + checagem do discriminante
Validação de entrada e falha antecipada?                   → Guard clauses
Efeito colateral sem alternativa — e raramente?            → if/switch com bloco ⚠

ITERAÇÃO (coleções e sequências de caracteres)

Filtrar / projetar / verificar sobre coleção?              → .filter()/.map()/.some()/.every()
Agregar / contar / somar?                                   → .reduce()
Efeito colateral por item (aplicar decoração, registrar)?  → for (const item of colecao)
Efeito assíncrono por item, em sequência?                   → for (const item of colecao) com await
Efeitos assíncronos independentes entre si?                 → await Promise.all(colecao.map(...))
Deslocamento é a própria estrutura do cálculo?              → acesso indexado — exceção estreita, ver I4
```

---

## PARTE 2 — Iteração

### Hierarquia de Preferência

| # | Técnica | Quando usar |
|---|---|---|
| 1 | **Métodos de coleção (`filter`/`map`/`some`/`every`)** | Projeção, filtragem, verificação sobre coleção |
| 2 | **Agregação (`reduce`)** | Cálculo e redução |
| 3 | **`for (const item of colecao)`** | Efeitos colaterais necessários por item (aplicar decoração, registrar evento), com ou sem `await` |
| 4 | **Acesso indexado (`for (let i = 0; ...)`)** | Deslocamento é a própria estrutura do cálculo — exceção estreita, não regra |

### I1. Projeção, Filtragem e Verificação

```typescript
// CORRETO
function diagnosticosDaSeveridade(
	diagnosticos: readonly Diagnostico[],
	severidade: Severidade,
): readonly Diagnostico[] {
	return diagnosticos.filter(diagnostico => diagnostico.severidade === severidade);
}

function possuiErro(diagnosticos: readonly Diagnostico[]): boolean {
	return diagnosticos.some(diagnostico => diagnostico.severidade === 'erro');
}
```

### I2. Agregação

```typescript
// CORRETO
function contarPorSeveridade(diagnosticos: readonly Diagnostico[]): Readonly<Record<Severidade, number>> {
	return diagnosticos.reduce<Record<Severidade, number>>(
		(contagem, diagnostico) => ({ ...contagem, [diagnostico.severidade]: contagem[diagnostico.severidade] + 1 }),
		{ erro: 0, aviso: 0, informacao: 0, dica: 0 },
	);
}
```

### I3. Efeito Colateral por Item

```typescript
// CORRETO — efeito explícito por item, com propagação de erro tipado a cada iteração
async function gravarExclusoes(
	exclusoes: readonly string[],
	repositorio: EscritorDeConfiguracao,
): Promise<Resultado<void, ErroDeConfiguracao>> {
	for (const exclusao of exclusoes) {
		const resultado = await repositorio.adicionarExclusao(exclusao);
		if (resultado.tipo === 'falha') return resultado;
	}
	return { tipo: 'sucesso', valor: undefined };
}

// ERRADO — forEach com callback assíncrono: o forEach não espera as Promises,
// a função retorna antes de qualquer gravação terminar e os erros se perdem
async function gravarExclusoesErrado(exclusoes: readonly string[], repositorio: EscritorDeConfiguracao): Promise<void> {
	exclusoes.forEach(async exclusao => {
		await repositorio.adicionarExclusao(exclusao);
	});
}
```

Para efeitos assíncronos **independentes entre si**, `await Promise.all(...)`
é a forma correta — a sequência de `for ... of` com `await` fica para quando
a ordem ou a interrupção na primeira falha importam.

**Efeito só quando há algo: a lista de zero ou um item.** Agir só numa
condição (avisar o usuário se há erro novo, mostrar a falha de um `Resultado`)
costuma pedir um `if` em volta do efeito. A alternativa é deixar a decisão no
dado: a função que o produz devolve uma **lista** de zero ou um item, e o
efeito percorre a lista. A lista vazia não faz nada.

```typescript
// montarAvisosDeConfiguracao devolve [] sem textos, ou [aviso] com todos juntos
montarAvisosDeConfiguracao(novos).forEach(aviso => {
	notificador.avisar(aviso);
});

// listarErroDoResultado devolve [] no sucesso e [erro] na falha
listarErroDoResultado(resultado).forEach(erro => {
	registradorDeErro.erro('Falha ao excluir o problema', undefined, { tipo: erro.tipo });
	notificadorDeErro.informarErro(descreverErroDeExclusao(erro));
});
```

Vale para reagir a **um** valor opcional ou a **uma** falha. Para decidir entre
dois caminhos de valor, o ternário (nível 5) continua sendo o certo.

### I4. Acesso Indexado — Exceção Estreita

Diferente de código de aplicação genérico (onde índice explícito costuma ser
sinal de que um método de coleção resolveria melhor), alguns cálculos são
**intrinsecamente indexados** — o deslocamento entre posições não é
conveniência, é a própria lógica. O exemplo característico é converter a
posição de um caractere numa linha em coluna visual, onde cada tabulação
ocupa uma largura que depende da posição em que aparece:

```typescript
// CORRETO — o índice participa da estrutura do cálculo, não é substituível por método de coleção
function calcularColunaVisual(texto: string, larguraDaTabulacao: number): number {
	let coluna = 0;
	for (let indice = 0; indice < texto.length; indice++) {
		coluna = texto[indice] === '\t'
			? coluna + larguraDaTabulacao - (coluna % larguraDaTabulacao)
			: coluna + 1;
	}
	return coluna;
}
```

O que continua proibido: usar índice quando a operação é puramente uma
consulta sobre uma coleção de alto nível (ver I1) — a exceção aqui é
estritamente para cálculos em que a posição é parte da matemática, não uma
licença geral para laços indexados em qualquer contexto.

---

## Proibições Absolutas

- **`default` (ou ramo final) que devolve valor neutro em `switch` sobre união de domínio**: impede detecção de casos
  não cobertos. O único `default` permitido é `garantirExaustivo(valor)`, que só compila enquanto todos os casos estão
  tratados (ver nível 2).
- **`switch` como instrução sobre união de domínio sem `garantirExaustivo`**: não força exaustividade; usar como corpo
  de retorno com tipo declarado, ou terminar com a chamada que exige `never`.
- **Ternário aninhado com 3+ níveis**: usar `switch` exaustivo ou um tipo de estado dedicado.
- **`!` (non-null assertion) como substituto de tratamento de nulidade**: usar `??`, `?.` ou guard clause — ver
  [`codigo/TYPESCRIPT.md`](TYPESCRIPT.md).
- **`||` para fornecer valor padrão**: usar `??`; `0`, `''` e `false` são valores legítimos de configuração.
- **`==`/`!=`**: sempre `===`/`!==`.
- **Cadeia de `if` comparando o mesmo discriminante com literais**: usar mapeamento estático (nível 1) ou `switch`
  exaustivo (nível 2).
- **`forEach` com callback `async`**: o laço não espera as Promises; usar `for ... of` com `await` ou `Promise.all`.
- **`for ... in` sobre objeto de dados**: itera chaves herdadas e perde a tipagem; usar `Object.entries`, `Map` ou
  `for ... of`.
- **`catch` que só re-lança sem agregar contexto nem converter para erro tipado**: ver nível 7.
- **`catch` que usa o valor capturado sem estreitar o tipo `unknown`**.
- **`if`/`switch` para decidir qual adaptador usar fora do ponto único de composição**: essa decisão é centralizada uma
  única vez (`src/composicao/`); duplicá-la é a duplicação que este documento existe para eliminar.
- **Acesso indexado fora de cálculo genuinamente posicional quando um método de coleção resolveria com mais clareza**: a
  exceção do I4 não é licença geral.
- **`if`/`switch` por número de versão do editor**: a compatibilidade é pelo `engines.vscode`, não por código (ver
  [`runtime/VSCODE.md`](../runtime/VSCODE.md)). A única exceção é o adaptador de compatibilidade, que escolhe por
  **presença do recurso**, uma única vez na composição.

---

## Checklist de Controle de Fluxo

- [ ] A pergunta zero foi feita antes de qualquer `if`/`switch`?
- [ ] A hierarquia 1 → 9 foi respeitada nesta decisão?
- [ ] Mapeamentos de chave literal → valor usam `Record` estático, sem lógica condicional?
- [ ] `switch` sobre união de domínio devolve o valor numa função de tipo declarado, ou termina em `garantirExaustivo`,
  sem `default` neutro?
- [ ] Polimorfismo (`interface`) aplicado quando variantes têm lógica própria e crescem?
- [ ] A escolha de adaptador concreto passa exclusivamente pelo ponto único de composição?
- [ ] Fallback de valor ausente usa `??`, nunca `||` nem `if` manual?
- [ ] Propagação de erro usa `Resultado` + checagem do discriminante, não exceção genérica como controle de fluxo
  corrente?
- [ ] Todo `catch` estreita o valor `unknown` e converte ou relança, sem engolir?
- [ ] Guard clauses estão no topo da função?
- [ ] `if`/`switch` com bloco ficou restrito a último recurso real?
- [ ] Consulta sobre coleção usa métodos de coleção (`filter`/`map`/`some`/`reduce`), não laço manual com acumulador?
- [ ] Nenhum `forEach` com callback `async`, nenhum `for ... in` sobre dados?
- [ ] Acesso indexado está restrito a cálculo genuinamente posicional, não usado onde um método de coleção resolveria
  melhor?

---

**Próximo:** [Documentação →](DOCUMENTACAO.md)
