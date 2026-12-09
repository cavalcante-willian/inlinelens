[← Voltar: DOCUMENTACAO.md](DOCUMENTACAO.md) · [Índice](../../PADRONIZACAO_INDEX.md) · [Próximo: COMMITS.md
→](../runtime/COMMITS.md)

# TypeScript — InlineLens

> **Nota sobre exemplos**: os trechos de código abaixo são exclusivamente
> ilustrativos. A regra normativa é o texto conceitual. Exemplos demonstram
> como os conceitos poderiam ser aplicados e podem divergir da implementação
> real — isso é esperado e correto.

## Sobre Este Documento

Regras específicas da linguagem TypeScript aplicadas a todo o código do
projeto (`dominio`, `aplicacao`, `adaptadores` e o ponto de composição).
Complementa [`NOMENCLATURA.md`](NOMENCLATURA.md) com restrições concretas sobre como
usar features da linguagem no contexto específico deste projeto: uma
extensão que reage a **eventos assíncronos do editor** (mudança de
diagnósticos, de cursor, de configuração — ver
[`runtime/CONCORRENCIA.md`](../runtime/CONCORRENCIA.md)) e tem uma
**fronteira com a API do VS Code** e com a **configuração escrita pelo
usuário**, as duas únicas superfícies onde o compilador não consegue provar
o formato dos dados e onde um tipo errado só aparece em execução.

---

## Guia Rápido de Decisão

| Situação | Solução |
|---|---|
| Função de domínio pode falhar com causa precisa | `Resultado<T, E>` (ver [`CONDICIONAIS.md`](CONDICIONAIS.md#7-união-resultado--checagem-do-discriminante)) |
| Valor pode estar ausente como estado legítimo | `T \| undefined` |
| Preciso converter/encadear sobre um valor ausente | `?.`/`??` — nunca `!` |
| Quero abortar porque um estado é comprovadamente impossível | `garantirExaustivo()`/`garantirPresente()` com mensagem, só sobre invariante interna, nunca sobre entrada externa |
| Chamar uma API que lança (o construtor de `RegExp`) e converter só o erro esperado | `tentar(operacao, TipoDoErro, converter)`: o único `try/catch` do domínio, que relança qualquer outro erro |
| Dado vindo da configuração do usuário ou da API do VS Code sem tipo garantido | `unknown`, estreitado e convertido na borda — nunca `any`, nunca `as` |
| Porta abstraída para teste | `interface` em `aplicacao/portas/` |
| Implementação concreta de porta | `class` em `adaptadores/` |
| Número com unidade ou invariante que cruza camadas | tipo de marca (*branded type*, ver [`VALORES.md`](VALORES.md)) |
| DTO/objeto de valor imutável | `interface`/`type` com campos `readonly` |
| Variação com dados distintos por caso | união discriminada + `switch` exaustivo |
| Conjunto finito sem dado associado | união de literais de string |
| Funções puras sem estado | função exportada, uma por arquivo — nunca classe estática nem objeto-namespace |
| Comunicação entre eventos do editor e a decoração | funções `async` com `await`; ver [`runtime/CONCORRENCIA.md`](../runtime/CONCORRENCIA.md) |
| Registro de listener/recurso do editor | `Disposable` com dono conhecido — nunca "solto" |
| Logging | porta de log injetada — sem `console.log` direto |

---

## 1. Compilador em Modo Estrito, Sem Afrouxar

### Quando usar

O `tsconfig.json` do projeto liga **todas** estas opções, e nenhum
módulo as desliga localmente:

| Opção | O que impede |
|---|---|
| `strict` | Conjunto base: `noImplicitAny`, `strictNullChecks`, `strictFunctionTypes`, etc. |
| `noUncheckedIndexedAccess` | `lista[0]` e `registro[chave]` têm tipo `T \| undefined` — o acesso por índice deixa de fingir que o elemento sempre existe |
| `exactOptionalPropertyTypes` | `{ campo?: T }` aceita ausência, mas não `undefined` explícito — as duas coisas deixam de ser confundidas |
| `noImplicitReturns` | Caminho de função sem `return` — é o que faz o `switch` exaustivo de [`CONDICIONAIS.md`](CONDICIONAIS.md) falhar a compilação quando surge uma variante nova |
| `noFallthroughCasesInSwitch` | `case` que cai no seguinte sem intenção |
| `noImplicitOverride` | Método que sobrescreve sem declarar `override` |

### Por Quê

Cada uma dessas opções transforma uma classe inteira de bug de execução em
erro de compilação. `noUncheckedIndexedAccess` é a que mais pesa neste
projeto: diagnósticos, linhas e grupos são acessados por índice o tempo
todo, e "essa lista nunca está vazia aqui" é exatamente o tipo de suposição
que quebra em um caso de borda.

```typescript
// CORRETO — o índice devolve T | undefined; a ausência é tratada onde nasce
const [primeiro] = diagnosticos;
if (primeiro === undefined) return undefined;
return primeiro.mensagem;

// ERRADO — só compila com noUncheckedIndexedAccess desligado
return diagnosticos[0].mensagem;
```

---

## 2. `Resultado<T, E>`, Nunca `throw` Fora da Fronteira com o VS Code

### Quando usar

Toda função falível de `dominio`/`aplicacao` retorna um tipo que
representa a falha explicitamente — `Resultado<T, E>` quando há mais de um
caminho de erro possível e distinto, ou `T | undefined` quando a ausência já
é auto-explicativa (seção 3). `throw` é reservado para a fronteira real
com a API do VS Code e com a entrada do usuário (um construtor de `RegExp`
com texto da configuração, a escrita de uma configuração), onde o adaptador
captura e converte para o `Resultado`/erro tipado esperado pela camada
acima.

### Por Quê

TypeScript não tem exceções checadas, e `throw` aceita qualquer valor: nada
na assinatura de uma função avisa que ela pode lançar, e o `catch` recebe
`unknown`. Modelar o erro como parte do tipo de retorno devolve a garantia
que a linguagem não dá: a checagem do discriminante obriga a decisão
explícita em cada ponto de consumo.

```typescript
// CORRETO — erro é parte do tipo de retorno, a checagem do discriminante força o tratamento
function selecionarRegra(identificador: string, catalogo: CatalogoDeRegras): Resultado<Regra, ErroDeCatalogo> {
	const regra = catalogo.buscarPorIdentificador(identificador);
	if (regra === undefined) return { tipo: 'falha', erro: { tipo: 'regraNaoEncontrada', identificador } };
	return { tipo: 'sucesso', valor: regra };
}

// ERRADO — exceção não declarada no tipo, o chamador não sabe que pode falhar sem ler a implementação
function selecionarRegraErrado(identificador: string, catalogo: CatalogoDeRegras): Regra {
	const regra = catalogo.buscarPorIdentificador(identificador);
	if (regra === undefined) {
		throw new Error(`regra não encontrada: ${identificador}`);
	}
	return regra;
}
```

Quando o `throw` é inevitável (invariante interna violada), o valor lançado
é sempre uma instância de `Error` (ou de uma subclasse), nunca uma string ou
um objeto literal — só `Error` carrega pilha de chamadas.

---

## 3. `T | undefined` Só Para Ausência Semântica Real

### Quando usar

`T | undefined` quando ausência é um estado semântico legítimo, não uma
falha. Quando ausência implica uma causa que o chamador precisa distinguir
de outras causas, use `Resultado<T, E>` (seção 2).

**`undefined` é o único valor de ausência dos tipos do projeto.** `null`
aparece apenas nas bordas — JSON da configuração, retorno de uma API que o
use — e é convertido para `undefined` (ou rejeitado) ali mesmo, nunca
atravessa para dentro de `dominio`/`aplicacao`.

### Por Quê

"Este documento não tem diagnósticos agora" é ausência semântica legítima
e frequente (`readonly Diagnostico[]` vazia, ou `undefined`) — não é um
erro. "A expressão regular da regra de exclusão é inválida" é uma falha com
causa específica que a interface precisa distinguir de outras falhas
(`Resultado<RegExp, ErroDeConfiguracao>`). Usar `undefined` para a segunda
mascararia a causa. E ter **dois** valores de ausência (`null` e
`undefined`) obriga cada comparação a lembrar dos dois.

```typescript
// CORRETO — undefined como estado semântico legítimo e esperado
function primeiraMensagem(diagnosticos: readonly Diagnostico[]): string | undefined {
	const [primeiro] = diagnosticos;
	return primeiro?.mensagem;
}

// ERRADO — undefined para sinalizar causas distintas de falha (causa perdida)
function compilarRegraErrado(texto: string): RegExp | undefined {
	// undefined pode significar "texto vazio" ou "expressão inválida" —
	// o chamador não tem como distinguir
}
```

---

## 4. `??` e `?.` Para Propagação de Ausência, Nunca `!`

### Quando usar

`??` para fallback direto; `?.` para encadear acesso só quando o valor
existe. `!` (non-null assertion) nunca é a resposta — ver seção 5.

```typescript
// CORRETO — ?. encadeia o acesso, ?? fornece o valor padrão
const regra = preferencias.ultimaRegra?.regra ?? catalogo.regraPadrao();

// CORRETO — efeito por item sobre valor possivelmente ausente: ?? [] e for...of
for (const mensagem of resultado?.mensagens ?? []) {
	registrador.info(mensagem);
}

// ERRADO — ternário/if manual fazendo o papel de ?. e ??
const regraManual = preferencias.ultimaRegra !== undefined
	? preferencias.ultimaRegra.regra
	: catalogo.regraPadrao();
```

`||` nunca fornece valor padrão — ver [`CONDICIONAIS.md`](CONDICIONAIS.md).

---

## 5. Sem `!`, Sem `any`, Sem `as` — Dado Externo Entra Como `unknown`

### Quando usar

Proibidos em código de produção:

- `!` (non-null assertion) — a suposição de que o valor existe é exatamente o que o compilador existe para verificar.
- `any` — desliga a checagem de tipos para tudo que toca o valor.
- `as Tipo` (asserção de tipo) — afirma ao compilador uma verdade que ninguém verificou. Únicas formas de `as`
  permitidas: `as const` (que não afirma nada, só estreita) e `satisfies` (que verifica sem alterar o tipo).

**Dado cujo formato o compilador não garante** — a configuração do usuário
(JSON livre), o valor devolvido por uma API não tipada, uma mensagem de
fora do processo — entra como `unknown`, e é **estreitado e convertido para
um tipo próprio, uma única vez, na borda**, por uma função de validação
(ver [`qualidade/VALIDACAO.md`](../qualidade/VALIDACAO.md)). Dali em diante
o resto do código só enxerga o tipo já garantido.

### Por Quê

Este é o equivalente, neste projeto, da fronteira com tipos "não garantidos
pelo compilador" de outras linguagens: o usuário pode escrever
qualquer coisa em `settings.json`, e `workspace.getConfiguration().get()`
devolve o que estiver lá com o tipo que quem chama *disse* que era. Um `as`
nesse ponto não valida nada — só faz o erro aparecer longe de onde nasceu,
dentro do cálculo de uma mensagem, sem nenhuma pista da causa.

```typescript
// CORRETO — dado externo entra como unknown; a borda valida e devolve tipo próprio.
// O predicado vive em arquivo próprio, como expressão sem if (guarda de tipo):
// src/dominio/configuracao/mensagem/ehMargemValida.ts
export function ehMargemValida(valor: unknown): valor is number {
	return typeof valor === 'number' && Number.isFinite(valor) && valor >= 0;
}

// src/dominio/configuracao/mensagem/lerMargem.ts — guard clause de uma linha, uma condição
function lerMargem(valorBruto: unknown): Resultado<number, ErroDeConfiguracao> {
	if (!ehMargemValida(valorBruto)) return { tipo: 'falha', erro: { tipo: 'margemInvalida', recebido: valorBruto } };
	return { tipo: 'sucesso', valor: valorBruto };
}

// PROIBIDO — as afirma um formato que ninguém conferiu
const margem = configuracao.get('margem') as number;

// PROIBIDO — ! produz TypeError sem contexto se o valor estiver ausente
const primeiraLinha = linhas.get(chave)!;

// ACEITÁVEL quando genuinamente uma invariante interna comprovada —
// produz mensagem diagnosticável em vez de TypeError opaco
const editorAtivo = garantirPresente(sessao.editorAtivo, 'sessão ativa sempre tem editor ativo');
```

`garantirPresente(valor, mensagem)` (arquivo próprio) lança um `Error` com a
mensagem dada quando o valor é `undefined` — só para invariante interna,
nunca para entrada externa. Lançar numa posição de **expressão** (o ramo de um
ternário) usa `relancarErro(erro): never`, e não um `if` seguido de `throw`.

---

## 6. Igualdade de Objetos É Por Referência

### Quando usar

`===` sobre objetos, arrays, `Map` e instâncias de classe compara
**referência**, não conteúdo. Dois objetos com os mesmos campos são
diferentes. Por isso:

- Objetos da API do VS Code (`Uri`, `Range`, `Position`, `Diagnostic`) **nunca** são comparados com `===`: usar o método
  próprio (`range.isEqual(outro)`, `posicao.isEqual(outra)`) ou comparar a forma textual estável (`uri.toString()`).
- Em testes, comparar estruturas com a asserção de igualdade profunda do runner (ver
  [`qualidade/TESTES.md`](../qualidade/TESTES.md)), nunca `===` num objeto que o código de produção construiu de novo.
- Quando um tipo de domínio precisa ser comparado por conteúdo, a comparação é uma função nomeada, em arquivo próprio —
  nunca `JSON.stringify(a) === JSON.stringify(b)`.

### Por Quê

O VS Code entrega uma instância nova de `Uri` ou `Diagnostic` a cada
evento, mesmo para o mesmo documento: `evento.uri === editor.document.uri`
é falso mesmo quando os dois apontam para o mesmo arquivo. É a armadilha
mais comum em extensões — o código parece correto, e simplesmente nunca
casa.

```typescript
// ERRADO — duas instâncias de Uri para o mesmo documento nunca são ===
if (uriDoEvento === editor.document.uri) { /* nunca executa */ }

// CORRETO — compara a forma textual estável
if (uriDoEvento.toString() === editor.document.uri.toString()) { /* ... */ }
```

Na camada de `dominio`/`aplicacao`, o documento é identificado por uma
`string` já normalizada (não por `Uri`), de modo que a comparação seja `===`
sobre texto — a normalização acontece uma vez, no adaptador.

---

## 7. União de Literais e União Discriminada, Nunca `enum`

### Quando usar

Conjunto finito sem dado associado = união de literais de string
(`type Severidade = 'erro' | 'aviso' | 'informacao' | 'dica'`). Variação com
dados distintos por caso = união discriminada, em que cada variante é uma
`interface` em arquivo próprio com um campo `tipo` literal. `enum` não é
usado.

### Por Quê

- `enum` gera código em tempo de execução e `enum` numérico aceita qualquer número, inclusive valores que não existem.
- Uma união de literais não gera código, serializa como texto legível em logs e na configuração, e funciona com
  `Record<Chave, V>` e `switch` exaustivo (ver [`CONDICIONAIS.md`](CONDICIONAIS.md)).
- Uma união discriminada torna cada combinação de dados válida por construção: não existe forma de criar
  `ExpressaoRegularInvalida` sem `origem`.

A API do VS Code expõe seus próprios `enum` (`DiagnosticSeverity`): esses
valores são **convertidos para o tipo próprio na borda** (adaptador), por um
mapeamento estático, e o resto do código só conhece `Severidade`.

```typescript
// CORRETO — cada variante só existe com os dados que genuinamente tem
// src/dominio/erro/MargemInvalida.ts
export interface MargemInvalida {
	readonly tipo: 'margemInvalida';
	readonly recebido: unknown;
}

// ERRADO — enum com campo opcional que só faz sentido para uma variante
enum ErroDeConfiguracaoErrado {
	MargemInvalida,
	ExpressaoInvalida,
}
interface DetalheErrado {
	readonly erro: ErroDeConfiguracaoErrado;
	readonly origem?: string; // só faz sentido para ExpressaoInvalida — nulidade implícita
}
```

---

## 8. Tipos de Marca Para Valores Com Unidade ou Invariante

Ver [`VALORES.md`](VALORES.md) para a regra completa e o critério de
quando usar um tipo de marca (*branded type*) em vez de um `number`
nomeado. Resumo: tipo de marca quando o valor cruza várias camadas e a
invariante (ex.: um tamanho em pixels nunca negativo, uma linha sempre
inteira e não negativa) precisa ser garantida em todo ponto de entrada,
sem custo em execução — a marca existe só no sistema de tipos.

---

## 9. `interface`s de Porta em `aplicacao/portas/`, Exportação Nomeada

### Quando usar

Interfaces que definem portas (contratos que a aplicação espera de um
adaptador) vivem em `aplicacao/portas/` — `FonteDeDiagnosticos`,
`LeitorDeConfiguracao`, `EscritorDeConfiguracao`, `DesenhistaDeDecoracoes`,
e uma porta de log por nível. Sem prefixo `I` nem sufixo `Porta`
redundante (o nome já é o contrato — `FonteDeDiagnosticos`, não
`IFonteDeDiagnosticos`).

**Toda exportação é nomeada.** `export default` é proibido: o nome do
arquivo é o nome do tipo (ver
[`fundamentos/ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)), e uma
exportação padrão deixa o consumidor escolher outro nome na importação.

### Por Quê

`aplicacao` não pode depender de `adaptadores` diretamente — mas define o
contrato que cada adaptador implementa. Isso permite injetar uma fonte fake
em teste (ver [`qualidade/TESTES.md`](../qualidade/TESTES.md)) sem
precisar do VS Code real numa suíte de CI.

```typescript
// src/aplicacao/portas/diagnosticos/FonteDeDiagnosticos.ts
export interface FonteDeDiagnosticos {
	obter(documento: string): readonly Diagnostico[];
}

// src/adaptadores/vscode/diagnosticos/FonteDeDiagnosticosDoEditor.ts
export class FonteDeDiagnosticosDoEditor implements FonteDeDiagnosticos {
	obter(documento: string): readonly Diagnostico[] { /* ... */ }
}

// teste/fakes/diagnosticos/FonteDeDiagnosticosFake.ts — só em código de teste
export class FonteDeDiagnosticosFake implements FonteDeDiagnosticos {
	constructor(private readonly porDocumento: ReadonlyMap<string, readonly Diagnostico[]>) {}

	obter(documento: string): readonly Diagnostico[] {
		return this.porDocumento.get(documento) ?? [];
	}
}
```

---

## 10. Assincronia Estruturada — Sem Promise Solta, Sem Recurso Solto

### Quando usar

Toda função que realiza trabalho assíncrono é `async` e devolve `Promise<T>`,
sempre aguardada (`await`) ou explicitamente tratada por quem a chamou (ver
[`runtime/CONCORRENCIA.md`](../runtime/CONCORRENCIA.md) para a política
completa de eventos, atrasos e cancelamento). Regras:

- **Nenhuma `Promise` flutuante.** Chamada assíncrona sem `await`, sem retorno e sem tratamento de rejeição é proibida
  (`@typescript-eslint/no-floating-promises`). Quando o resultado realmente não interessa, o descarte é explícito e o
  tratamento de erro acontece ali.
- **Callback de evento não é `async` direto.** Um `async` passado como observador devolve uma `Promise` que ninguém
  aguarda: uma rejeição vira erro não tratado. O observador é uma função síncrona que chama uma função `async` e trata a
  falha na borda (`@typescript-eslint/no-misused-promises`).
- **Todo recurso tem dono.** Todo `Disposable` (listener, tipo de decoração, item de barra de status,
  `setTimeout`/`setInterval`) é registrado em `context.subscriptions` ou guardado por um dono que o libera. Nenhum
  listener "solto" criado e esquecido.
- **Atraso é cancelável.** Todo `setTimeout`/`setInterval` guarda seu identificador e é limpo quando o dono é
  descartado.

### Por Quê

Rejeição não tratada em um observador de evento não derruba a extensão —
fica silenciosa, e a decoração simplesmente deixa de atualizar sem nenhuma
pista de causa. E um `Disposable` esquecido continua escutando eventos de
um documento que já fechou: vazamento que só aparece depois de horas de uso.

```typescript
// CORRETO — observador síncrono; a falha é tratada na borda; o recurso tem dono
export function observarMudancaDeDiagnosticos(
	atualizar: (documentos: readonly string[]) => Promise<void>,
	registrador: RegistradorDeErro,
): Disposable {
	return languages.onDidChangeDiagnostics(evento => {
		atualizar(evento.uris.map(uri => uri.toString())).catch((erro: unknown) => {
			registrador.erro('falha ao atualizar decorações', erro);
		});
	});
}

// ERRADO — async direto no observador: a rejeição nunca é vista por ninguém
languages.onDidChangeDiagnostics(async evento => {
	await atualizar(evento.uris.map(uri => uri.toString()));
});
// ERRADO também — o Disposable devolvido por onDidChangeDiagnostics foi descartado
```

---

## 11. Sem Estado Mutável de Módulo, Sem Classe Estática

### Quando usar

Função pura sem estado é uma **função exportada, uma por arquivo** — não um
método de classe estática, não uma propriedade de um objeto-namespace
(`export const Utilitarios = { ... }`). Estado (cache, contador, última
configuração lida) vive fora do módulo, com dono conhecido, criado na
composição e injetado onde é usado, de uma de duas formas:

- **Estado com um único comportamento**: uma instância de classe
  (`FiltroDeAvisoRepetido`, `EmissorDeGeracao`, `SerializadorDeOperacoes`).
- **Estado que serve a dois ou mais comportamentos** (por exemplo, filtrar e
  esquecer um documento): o estado é um tipo só de dado (`MemoriaDeDecoracoes`,
  um `Map`) e cada comportamento é uma função em arquivo próprio, que recebe a
  memória. Uma classe com dois métodos teria duas razões para mudar.

O estado que uma função atualiza é feito de **coleções mudadas por método**
(`Map`, `Set`: `set`, `add`, `clear`), e não de campos reatribuídos: o ESLint
proíbe atribuir uma propriedade de um parâmetro (`no-param-reassign`), e um
estado que só se muda por método deixa claro, no tipo, o que é o dado
compartilhado. Onde o dado é "zero ou um" (o temporizador de um atraso), é um
`Set` que guarda no máximo um elemento.

Proibido no nível de módulo:

- `let` exportado ou mutado (`export let configuracao`).
- Classe com membros `static` mutáveis, ou `abstract class` usada só como contêiner de estado global.
- `const` de módulo que referencia um objeto/array/`Map` mutável compartilhado (`const cache = new Map()` no topo do
  arquivo).

Permitido: `const` de módulo com valor primitivo ou profundamente imutável
(`as const`, `Object.freeze` tipado como `Readonly`), usado como constante
nomeada em MAIÚSCULAS (ver [`NOMENCLATURA.md`](NOMENCLATURA.md)).

### Por Quê

Um módulo em JavaScript é, por baixo, um singleton — a mesma classe de risco
de reentrância e de ordem de inicialização que uma variável global, só com
sintaxe diferente. É aceitável quando genuinamente não há estado (funções
puras, constantes), inaceitável no momento em que alguém adiciona um `let`
a ele. O estado global também torna a lógica impossível de testar de forma
isolada: um teste deixa lixo para o seguinte.

```typescript
// CORRETO — função pura, uma por arquivo, nenhum estado
// src/dominio/alinhamento/calcularColunaVisual.ts
export function calcularColunaVisual(texto: string, larguraDaTabulacao: number): number { /* ... */ }

// CORRETO — estado com um comportamento: instância com dono conhecido, injetada
export class FiltroDeAvisoRepetido {
	private ultimo: string | undefined;

	filtrar(textos: readonly string[]): readonly string[] { /* ... */ }
}

// CORRETO — estado com dois comportamentos: o dado e uma função por comportamento
// src/aplicacao/atualizacao_decoracoes/MemoriaDeDecoracoes.ts
export type MemoriaDeDecoracoes = Map<Documento, string>;

// src/aplicacao/atualizacao_decoracoes/filtrarDecoracoesRepetidas.ts
export function filtrarDecoracoesRepetidas(
	memoria: MemoriaDeDecoracoes,
	documento: Documento,
	decoracoes: readonly DecoracaoDeLinha[],
): readonly (readonly DecoracaoDeLinha[])[] { /* ... */ }

// src/aplicacao/atualizacao_decoracoes/esquecerDecoracoesDoDocumento.ts
export function esquecerDecoracoesDoDocumento(memoria: MemoriaDeDecoracoes, documento: Documento): void { /* ... */ }

// PROIBIDO — estado mutável compartilhado no nível de módulo, equivalente a uma global
export let configuracao: ConfiguracaoDaExtensao;

// PROIBIDO — classe estática como contêiner de estado global
export abstract class Estado {
	static editorAtivo: string | undefined;
}
```

### Caso de Uso Sem Estado É Função, e o Construtor É Uma Razão a Mais

O construtor faz parte da classe e não sai do arquivo dela, mas cria uma razão
para mudar além do comportamento: a lista de dependências muda por um motivo
(o caso de uso passou a precisar de uma porta nova), os passos por outro. Por
isso um **caso de uso sem estado** (`carregarConfiguracao`,
`atualizarDecoracoes`, `excluirProblema`) é uma **função** que recebe um objeto
de dependências, e esse objeto é uma `interface` em arquivo próprio
(`DependenciasDeCarregarConfiguracao`). Não há classe nem construtor: a
composição liga as portas e entrega a função pronta. A classe fica para onde o
estado é inerente.

Quando uma classe precisa de construtor, ele é **documentado de verdade**: um
`@param` com descrição para cada parâmetro (`nome - descrição`), e nunca o
bloco vazio que o conserto automático do editor insere.

```typescript
// src/aplicacao/configuracao/DependenciasDeCarregarConfiguracao.ts — só a forma do argumento
export interface DependenciasDeCarregarConfiguracao {
	readonly leitor: LeitorDeConfiguracao;
	readonly registradorDeInfo: RegistradorDeInfo;
	readonly registradorDeAviso: RegistradorDeAviso;
	readonly notificador: NotificadorDeAviso;
	readonly filtro: FiltroDeAvisoRepetido;
}

// src/aplicacao/configuracao/carregarConfiguracao.ts — só o que o caso de uso faz
export function carregarConfiguracao(
	dependencias: DependenciasDeCarregarConfiguracao,
): ConfiguracaoCarregada { /* ... */ }
```

---

## 12. Imutabilidade por Padrão — `readonly`, Coleções Somente-Leitura

### Quando usar

`const` é o padrão para toda variável local; `let` só quando a reatribuição
é genuinamente necessária e local ao escopo que a declara. Campos de
interface e de classe são `readonly`. Coleções em assinatura pública são
`readonly T[]`, `ReadonlyMap<K, V>`, `ReadonlySet<T>` e `Readonly<Record<K, V>>`,
nunca `T[]`/`Map`/`Set` mutáveis — mesmo quando a implementação interna usa
uma coleção mutável antes de devolver o resultado. **Parâmetros nunca são
reatribuídos nem mutados** (a regra `no-param-reassign` fica ligada, sem
exceção por arquivo).

```typescript
// CORRETO — interface somente leitura na assinatura pública
export class CatalogoDeRegras {
	constructor(private readonly regras: readonly Regra[]) {}

	paraFonte(fonte: string): readonly Regra[] {
		return this.regras.filter(regra => regra.fonte === fonte);
	}
}

// ERRADO — expõe mutabilidade que o chamador não deveria ter
export class CatalogoDeRegrasErrado {
	constructor(private readonly regras: Regra[]) {}

	todas(): Regra[] {
		return this.regras; // o chamador pode adicionar/remover por fora
	}
}

// ERRADO — muta o parâmetro: quem chamou vê o objeto alterado sem aviso
function normalizarErrado(diagnostico: Diagnostico): void {
	diagnostico.severidade = 'aviso';
}
```

---

## 13. Ordem de Declarações em Arquivo/Classe

Dentro de uma classe: campos (incluindo propriedades de parâmetro do
construtor) → construtor → *getters* → métodos públicos → métodos privados →
membros `static` por último. Dentro de um arquivo: imports → constantes do
módulo → o tipo/função exportado (um só, ver
[`fundamentos/ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)). Consistente em
todo o projeto.

```typescript
export class DesenhistaDeDecoracoesDoEditor implements DesenhistaDeDecoracoes, Descartavel {
	// 1. Campos e propriedades do construtor
	private readonly tiposPorSeveridade = new Map<Severidade, TextEditorDecorationType>();

	// 2. Construtor — documentado, com a descrição de cada parâmetro
	constructor(private readonly criarTipo: (severidade: Severidade) => TextEditorDecorationType) {}

	// 3. Métodos públicos
	desenhar(documento: Documento, decoracoes: readonly DecoracaoDeLinha[]): void { /* ... */ }
	dispose(): void { /* ... */ }

	// 4. Métodos privados
	private tipoDe(severidade: Severidade): TextEditorDecorationType { /* ... */ }

	// 5. Membros static por último
	static readonly NOME_DO_TIPO = 'inlinelens.decoracao';
}
```

---

## 14. Imports Explícitos, de Tipo Separados, Sem Ciclo

- **Sem curinga.** `import * as x` e `export * from` são proibidos — todo import e todo reexport é explícito.
- **Imports de tipo são de tipo.** Valor usado só como tipo é importado com `import type { ... }`
  (`@typescript-eslint/consistent-type-imports`): não gera código em execução e deixa claro que a dependência é só de
  forma.
- **Sem ciclo de importação.** `import/no-cycle` ligado. Dois módulos que se importam mutuamente só funcionam enquanto
  os valores forem lidos tarde — um acoplamento invisível que quebra na primeira refatoração.
- **`vscode` só nos adaptadores e na composição.** `dominio` e `aplicacao` **nunca** importam `vscode`: a regra
  `no-restricted-imports` do ESLint falha o lint se importarem, e esse é o equivalente mecânico da separação por camada
  (ver [`fundamentos/ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)).
- **Alias, nunca `../`.** `@/` aponta para `src/` e `@teste/` para `teste/`; só `./` (mesma pasta) é relativo.
  Importação que sobe de pasta falha o lint (`no-restricted-imports`): o caminho relativo para cima esconde a camada de
  destino e fura a regra de dependência.
- **A ordem dos imports é do Prettier** (`@trivago/prettier-plugin-sort-imports`), não do ESLint: `node:`, pacotes
  (inclusive `vscode`), `@/`, `@teste/` e relativos, um grupo por bloco separado por linha em branco, e os nomes dentro
  de cada import também ordenados. Cada ferramenta cuida só da sua parte; o ESLint não opina sobre ordem.

```typescript
// CORRETO
import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import { agruparDiagnosticosPorLinha } from '@/dominio/diagnostico/agruparDiagnosticosPorLinha';

// ERRADO
import * as dominio from '@/dominio';
import { Diagnostico } from '../diagnostico/Diagnostico';
export * from './Diagnostico';
```

---

## 15. Logging Estruturado, Nunca `console.log`

Ver [`runtime/OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md) — todo
log passa por uma porta de logging injetada (uma por nível), nunca
`console.log`/`console.error` espalhado pelo código de produção
(`no-console` ligado).

```typescript
// CORRETO
registradorDeAviso.aviso('limite de mensagens atingido', { linhasComProblema });

// ERRADO
console.log(`limite atingido: ${linhasComProblema} linhas`);
```

---

## 16. ESLint Sem Supressão em Massa

Exceções a uma regra do ESLint são suprimidas **pontualmente**, na linha
afetada, com o motivo na mesma linha:

```typescript
// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- a API devolve undefined em editor antigo
```

Nunca `/* eslint-disable regra */` no topo de um arquivo, e nunca
desligar uma regra inteira no arquivo de configuração sem decisão
registrada no PR que a desliga, com o motivo no próprio arquivo de configuração.
`// @ts-ignore` é proibido; `// @ts-expect-error` só com o motivo na mesma
linha, e some assim que o erro que ele cobre deixa de existir.

---

## Checklist TypeScript

- [ ] `tsconfig.json` mantém `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitReturns`,
  `noFallthroughCasesInSwitch` e `noImplicitOverride` ligados?
- [ ] Funções de domínio que podem falhar com causa distinta retornam `Resultado<T, E>`?
- [ ] `T | undefined` usado apenas quando ausência é estado semântico (não falha com causa a distinguir)? `null` só nas
  bordas?
- [ ] Propagação de ausência usa `??`/`?.`, nunca `!`, e `||` nunca fornece valor padrão?
- [ ] Nenhum `!`, `any` ou `as` novo em código de produção (exceto `as const`/`satisfies`)?
- [ ] Dado externo (configuração, API sem tipo garantido) entra como `unknown` e é validado uma única vez na borda?
- [ ] Objetos do VS Code (`Uri`, `Range`, `Position`) comparados pelo método próprio ou pela forma textual, nunca com
  `===`?
- [ ] Conjunto finito usa união de literais, variação com dados usa união discriminada — nenhum `enum` novo?
- [ ] Valor com unidade/invariante que cruza camadas usa tipo de marca (ver `VALORES.md`)?
- [ ] Interfaces de porta em `aplicacao/portas/`, sem prefixo `I`, e toda exportação nomeada (sem `export default`)?
- [ ] Nenhuma `Promise` flutuante e nenhum `async` direto como observador de evento?
- [ ] Todo `Disposable`/temporizador novo tem dono que o libera?
- [ ] Nenhum `let` exportado, classe estática ou `const` mutável compartilhado no nível de módulo?
- [ ] Campos `readonly` por padrão, coleções em assinatura pública somente-leitura, nenhum parâmetro mutado?
- [ ] Ordem de declarações respeitada (campos → construtor → getters → públicos → privados → static)?
- [ ] Imports explícitos, de tipo separados, sem ciclo, e `vscode` ausente de `dominio`/`aplicacao`?
- [ ] Logging via porta injetada, nunca `console.log` solto?
- [ ] Nenhuma regra do ESLint suprimida em massa e nenhum `@ts-ignore`?
- [ ] `pnpm run lint` e `pnpm run compilar` limpos?

---

**Próximo:** [Mensagens de Commit →](../runtime/COMMITS.md)
