[← Voltar: NOMENCLATURA.md](NOMENCLATURA.md) · [Índice](../../PADRONIZACAO_INDEX.md) · [Próximo: CONDICIONAIS.md
→](CONDICIONAIS.md)

# Valores, Tipos e Temporalidade — InlineLens

> **Nota sobre exemplos**: os trechos de código abaixo são ilustrativos —
> nomes de tipos e funções podem não coincidir exatamente com o que existirá
> no código real, mas a estrutura e a intenção são vinculantes.

## Sobre Este Documento

Define as unidades do domínio, como representá-las em tipos para que a
confusão de unidade seja um erro de compilação sempre que possível, e a
política de relógio/tempo usada para medir atraso e latência.

**Por que um documento só sobre valores**: em TypeScript, quase toda
grandeza é um `number` ou uma `string` — e o compilador não distingue uma
linha de uma coluna, um índice que começa em zero de um número mostrado ao
usuário que começa em um, milissegundos de pixels. Em uma extensão que
posiciona texto no editor, trocar uma dessas unidades não quebra nada de
forma visível: a mensagem simplesmente aparece uma linha acima, ou desalinhada.

**Quando consultar**: ao introduzir qualquer valor numérico ou de medida
novo no domínio (linha, coluna, atraso, tamanho, contagem).

---

## Unidades do Domínio

| Grandeza | Unidade canônica | Tipo TypeScript | Observação |
|---|---|---|---|
| Linha de um documento | Índice **base zero** (a primeira linha é `0`) | `Linha` (tipo de marca sobre `number` inteiro ≥ 0) | É a unidade do editor. Soma-se `1` apenas para **exibir** (ver abaixo) |
| Posição em uma linha | Índice base zero, em unidades de código UTF-16 | `number` inteiro ≥ 0 | É a unidade de `Position.character` — um caractere fora do plano básico (emoji) ocupa 2 |
| Coluna visual | Número de células na tela, com tabulações expandidas | `number` inteiro ≥ 0 | Difere da posição quando a linha tem tabulação (ver `calcularColunaVisual`) |
| Severidade | Valor literal de string | `Severidade` (`'erro' \| 'aviso' \| 'informacao' \| 'dica'`) | O número da API do editor existe só no adaptador (ver [`TYPESCRIPT.md`](TYPESCRIPT.md)) |
| Duração configurada (atraso) | Milissegundos | `number` | Sempre `...EmMs` no nome |
| Duração medida (latência) | Milissegundos, com fração | `number` | Medida com relógio monotônico — ver "Relógio" abaixo |
| Contagem | Inteiro ≥ 0 | `number` | Nunca fracionária |
| Medida de CSS vinda do usuário (margem, tamanho de fonte) | Texto com unidade (`4ch`, `12px`, `0.3em`) | `string` validada na borda | Opaca para o domínio: é repassada ao editor, nunca somada nem comparada |

Nenhuma função de domínio recebe um `number`/`string` "solto" quando o
contexto permite ambiguidade de unidade sem um nome de parâmetro explícito
— o nome do parâmetro sempre carrega a unidade (`atrasoEmMs`, nunca só
`atraso`).

```typescript
// ERRADO — unidade implícita, fácil de inverter por engano na chamada
function esperar(valor: number): Promise<void>

// CORRETO — unidade explícita no nome do parâmetro
function esperar(atrasoEmMs: number): Promise<void>
```

---

## Linha: Base Zero por Dentro, Base Um Só na Tela

O editor numera linhas a partir de **zero**; a pessoa que lê o texto
espera ver a primeira linha como **um**. Os dois números convivem no código
e a confusão entre eles é o erro de unidade mais provável do projeto: a
variáveis do modelo de mensagem `$linhaInicial` e `$linhaFinal` mostram o número da linha, e
alguém, em algum momento, soma ou esquece de somar `1`.

Regra: **todo valor de linha dentro do código é base zero**. A conversão
para base um acontece em **um único lugar**, uma função nomeada que só
produz texto para exibição:

```typescript
// src/dominio/valor/converterLinhaParaExibicao.ts
/**
 * Converte uma linha (base zero) no número mostrado ao usuário (base um).
 * É o único ponto do código autorizado a somar 1 a uma linha.
 */
export function converterLinhaParaExibicao(linha: Linha): number {
	return linha + 1;
}
```

Nenhum outro lugar faz `linha + 1` ou `linha - 1`. O tipo de marca `Linha`
(próxima seção) faz o compilador recusar um `number` qualquer onde se espera
uma linha, e o resultado de `converterLinhaParaExibicao` é um `number`
comum — não pode voltar a ser passado como `Linha`.

---

## Relógio

Medições de atraso e latência (ver
[`qualidade/PERFORMANCE.md`](../qualidade/PERFORMANCE.md)) usam
`performance.now()` (relógio monotônico), nunca `Date.now()` — o segundo
acompanha o relógio do sistema, que pode ser ajustado para trás ou para a
frente (sincronização de rede, mudança de fuso/horário de verão), o que
corromperia qualquer cálculo de duração entre dois pontos.

```typescript
// ERRADO para medir duração — sensível a ajuste de relógio do sistema
const inicio = Date.now();

// CORRETO — monotônico, seguro para medir intervalos
const inicio = performance.now();
```

`Date.now()` (ou `new Date()`) é aceitável apenas para timestamps exibidos
ao usuário ou gravados como metadado (não para medir duração entre dois
eventos). Esperar um intervalo usa `setTimeout`/`setInterval` com o
identificador guardado e limpo (ver
[`runtime/CONCORRENCIA.md`](../runtime/CONCORRENCIA.md)) — o relógio não é
consultado em laço para "ver se já passou o tempo".

---

## Tipos de Valor do Domínio

Tipos primitivos (`number`, `string`) são aceitáveis como parâmetro/retorno
*apenas* quando o nome já carrega a unidade de forma inequívoca (ver seção
acima). Quando um valor carrega uma invariante que vale a pena proteger em
tempo de compilação (ex.: uma linha sempre inteira e não negativa, e nunca
confundida com uma coluna), use um **tipo de marca** (*branded type*): um
tipo estruturalmente igual a `number`, mas que o compilador trata como
distinto.

```typescript
// src/dominio/valor/Marca.ts
declare const simboloDaMarca: unique symbol;

/** Distingue, só no sistema de tipos, um valor de outros do mesmo tipo base. */
export type Marca<T, Nome extends string> = T & { readonly [simboloDaMarca]: Nome };

// src/dominio/valor/Linha.ts
/** Índice de linha de um documento, base zero: inteiro, não negativo. */
export type Linha = Marca<number, 'linha'>;

// src/dominio/valor/ehLinhaValida.ts
export function ehLinhaValida(valor: unknown): valor is Linha {
	return typeof valor === 'number' && Number.isInteger(valor) && valor >= 0;
}

// src/dominio/valor/lerLinha.ts — único ponto que fabrica uma Linha a partir de dado cru
export function lerLinha(valorBruto: unknown): Resultado<Linha, ErroDeConfiguracao> {
	if (!ehLinhaValida(valorBruto)) return { tipo: 'falha', erro: { tipo: 'linhaInvalida', recebido: valorBruto } };
	return { tipo: 'sucesso', valor: valorBruto };
}
```

O tipo de marca **não existe em execução** (não há alocação nem objeto
extra) — só no compilador. Por isso a invariante é garantida **na
fabricação**: um valor de marca só nasce de uma função `ler...`, e todo
dado vindo de fora (a API do editor, a configuração) passa por ela uma
única vez, na borda (ver [`qualidade/VALIDACAO.md`](../qualidade/VALIDACAO.md)).

Aritmética sobre um valor de marca devolve `number` comum — de propósito:
`linha + 1` não é mais uma linha válida garantida, e quem precisa de uma
nova `Linha` a fabrica de novo por `lerLinha`.

**Quando usar tipo de marca vs. `number` nomeado**: tipo de marca quando o
valor cruza várias camadas e a invariante (ou a confusão com outra unidade)
precisa ser garantida em todo ponto de entrada; `number` com nome de
parâmetro explícito quando o valor é local a uma função e a unidade já está
clara pelo contexto imediato.

---

**Próximo:** [Estruturas Condicionais →](CONDICIONAIS.md)
