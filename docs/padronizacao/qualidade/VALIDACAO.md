[← Voltar: ERROS.md](ERROS.md) · [Índice](../../PADRONIZACAO_INDEX.md) · [Próximo: SEGURANCA.md →](SEGURANCA.md)

# Validação — InlineLens

> **Nota sobre exemplos**: os trechos de código abaixo são ilustrativos —
> nomes de tipos e funções podem não coincidir exatamente com o que existirá
> no código real, mas a estrutura e a intenção são vinculantes.

## Sobre Este Documento

Define onde a validação de entrada externa centraliza, em cada camada, e a
diferença entre validação de borda e validação de estado (a regra de
validar uma vez, na borda, e confiar no tipo daí em diante).

**Quando consultar**: ao introduzir qualquer ponto novo de entrada de dado
externo ao domínio, ou ao escrever uma função `ler...`.

---

## Pontos de Entrada Externa

| Origem | Onde chega como `unknown` | Onde valida | O quê |
|---|---|---|---|
| Configuração do usuário (`settings.json`) | `adaptadores/vscode/configuracao/` — o adaptador só **lê o valor bruto** e o entrega | `dominio/configuracao/` (`lerConfiguracaoDaExtensao` e uma função `ler...` por grupo/opção) | Tipo, faixa de valores, lista de itens, expressão regular compilável, `0` e `''` como valores válidos (não "ausentes") |
| Argumentos de comando (vêm de `keybindings.json`, escritos à mão) | `adaptadores/vscode/comandos/` | `aplicacao/navegacao_problemas/` (`lerArgumentosDeNavegacao`) | Cada campo é de um conjunto fechado de valores; campo desconhecido ou inválido é devolvido como erro, nunca descartado em silêncio |
| Argumentos de um link de comando (botões do hover): o editor serializa o argumento em JSON e o devolve ao clicar | `adaptadores/vscode/hover/` | função `ler...` do assunto do botão | O objeto que volta **não é** o que foi enviado — chega como JSON, sem métodos e sem garantia de formato |
| Diagnóstico entregue por outra extensão ou servidor de linguagem | `adaptadores/vscode/diagnosticos/` | **normalização** no próprio adaptador (ver "Validação ≠ Normalização") | Severidade para o tipo próprio, código (texto, número ou objeto) para `string \| undefined`, fonte ausente, mensagem sempre texto |
| Texto gravado pela própria extensão e relido (exclusão no formato `fonte(codigo)`) | `adaptadores/vscode/configuracao/` | `dominio/exclusao/` (`lerExclusaoPorFonte`) | Formato `fonte` ou `fonte(codigo)`; fonte vazia é erro, não exclusão que casa com tudo |

Validação nunca é espalhada inline dentro das funções de cálculo do
domínio (`agruparDiagnosticosPorLinha`, `calcularColunaVisual`) — essas
funções assumem que já receberam dados bem formados, porque a validação já
aconteceu na borda. Em especial, **nenhum caso de uso, adaptador ou
componente confere `typeof` sobre um valor vindo de fora**: quem faz isso é
uma função `ler...` do domínio, que devolve um tipo já garantido.

---

## Validação de Borda vs. Validação de Estado

- **Validação de borda**: dado que vem de fora do domínio (configuração,
  argumento de comando, link do hover) é validado uma vez, no ponto de
  entrada, e convertido em um tipo que já carrega a garantia (ex.: `Linha`
  só existe depois de confirmado que o número é inteiro e não negativo;
  `ConfiguracaoDaExtensao` só existe depois de toda opção ser lida).
- **Validação de estado**: invariante interna do domínio (ex.: "uma `Linha`
  nunca é negativa") é garantida pelo próprio tipo — um tipo de marca só
  nasce de uma função `ler...` (ver [`codigo/VALORES.md`](../codigo/VALORES.md))
  — e não por uma função de validação externa chamada manualmente em cada
  uso. Uma invariante violada **dentro** do código (não vinda de entrada
  externa) é um defeito, e usa `garantir...`, que lança um `Error`
  diagnosticável (ver [`codigo/TYPESCRIPT.md`](../codigo/TYPESCRIPT.md)).

```typescript
// Validação de borda — o dado entra como unknown e sai como tipo próprio
// src/dominio/exclusao/lerExclusaoPorFonte.ts
export function lerExclusaoPorFonte(texto: string): Resultado<RegraDeExclusao, ExclusaoSemFonte> {
	const grupos = /^(?<fonte>[^()]+?)(?:\((?<codigo>.+)\))?$/u.exec(texto.trim())?.groups;
	const fonte = grupos?.['fonte']?.trim();
	return fonte === undefined
		? { tipo: 'falha', erro: { tipo: 'exclusaoSemFonte', origem: texto } }
		: { tipo: 'sucesso', valor: criarExclusaoPorFonte(fonte, grupos?.['codigo']?.trim()) };
}
```

```typescript
// Validação de estado — a garantia está no tipo, não numa checagem repetida
// src/dominio/alinhamento/calcularColunaVisual.ts
export function calcularColunaVisual(texto: string, larguraDaTabulacao: number): number {
	// larguraDaTabulacao já passou por uma função `ler...` na borda: aqui não se revalida
	// ...
}
```

---

## Como Escrever uma Função `ler...`

1. **Assinatura**: `(bruto: unknown) => Resultado<T, ErroDeConfiguracao>` (ou o tipo de erro do assunto). Nunca lança.
2. **Predicado como expressão**: o teste de formato vive em uma guarda de tipo `eh...` (`valor is T`), em arquivo
   próprio, sem `if` (ver [`codigo/CONDICIONAIS.md`](../codigo/CONDICIONAIS.md)). A função `ler...` tem uma guard clause
   de uma linha por condição.
3. **O erro explica**: a variante de erro carrega o valor recebido (`recebido: unknown`) ou o texto original (`origem`),
   para que o aviso ao usuário diga *o que* estava errado, não só *que* estava.
4. **Compor, não repetir**: o leitor de um grupo chama os leitores das opções; o leitor da configuração inteira chama os
   dos grupos.
5. **Um arquivo por leitor** (ver [`fundamentos/ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)).

### Configuração Inválida Nunca Desliga a Extensão

Uma opção errada no `settings.json` é a falha mais provável do projeto —
e não pode derrubar tudo. A regra é: **a opção inválida é ignorada, o valor
padrão é usado no lugar dela, e o erro é devolvido junto** para quem
consome avisar o usuário (ver [`ERROS.md`](ERROS.md) e
[`runtime/OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md)). As demais
opções valem normalmente.

Por isso `lerConfiguracaoDaExtensao` não devolve `Resultado`: sempre produz
uma configuração utilizável, mais a lista dos erros encontrados.

```typescript
// src/dominio/configuracao/LeituraDaConfiguracao.ts
export interface LeituraDaConfiguracao {
	readonly configuracao: ConfiguracaoDaExtensao;
	readonly erros: readonly ErroDeConfiguracao[];
}

// src/dominio/configuracao/aplicarPadraoNaFalha.ts
export function aplicarPadraoNaFalha<T, E>(leitura: Resultado<T, E>, padrao: T): ValorComErros<T, E> {
	return leitura.tipo === 'sucesso'
		? { valor: leitura.valor, erros: [] }
		: { valor: padrao, erros: [leitura.erro] };
}

// src/dominio/configuracao/mensagem/lerConfiguracaoDeMensagem.ts (trecho)
const margem = aplicarPadraoNaFalha(lerMargem(bruta.margem), CONFIGURACAO_PADRAO.mensagem.margem);
// margem.valor entra na configuração; margem.erros se soma à lista devolvida
```

Se o valor bruto da configuração inteira nem é um objeto, o resultado é a
configuração padrão completa mais um erro — a extensão continua funcionando.

---

## Validação ≠ Normalização

Nem toda conversão na borda é validação. **Validar** pode rejeitar o dado
(devolve `Resultado` com falha). **Normalizar** sempre produz um valor — não
há o que rejeitar:

| | Validação | Normalização |
|---|---|---|
| Exemplo | `lerMargem(unknown)` — pode ser inválida | `converterSeveridade(DiagnosticSeverity)` — todo valor tem destino |
| Retorno | `Resultado<T, E>` | `T` direto |
| Falha | Erro tipado | Não existe; um caso novo não tratado é erro de compilação (`switch`/`Record` exaustivo) |

Um diagnóstico recebido do editor não é "inválido": é convertido para o
formato próprio (`Diagnostico`), com código numérico virando texto e fonte
ausente virando `undefined`. Limitar o tamanho de uma mensagem ou trocar suas
quebras de linha **não é validação** — é formatação, e vive em `dominio/mensagem/`.

---

## Anti-Padrões

| Anti-padrão | Correto |
|---|---|
| `typeof x === 'number'` dentro de um caso de uso ou adaptador | Uma função `ler...` no domínio devolve o tipo já garantido |
| `configuracao.get('margem') as number` | `unknown` na borda, `ler...` valida (ver [`codigo/TYPESCRIPT.md`](../codigo/TYPESCRIPT.md)) |
| Opção inválida ignorada **sem** avisar | Devolver o erro junto com o padrão; quem consome avisa o usuário |
| Opção inválida que derruba a configuração inteira | Padrão só para a opção ruim; o resto continua valendo |
| Validar o mesmo valor de novo dentro de cada função de cálculo | Validar uma vez na borda; o tipo carrega a garantia |
| Tratar `0`, `''` ou `false` como "ausente" (`if (!valor)`, `\|\|`) | Comparar com `undefined` explicitamente; `0` é valor válido (ver [`codigo/CONDICIONAIS.md`](../codigo/CONDICIONAIS.md)) |
| Confiar que o argumento de um link de comando chega com o formato que foi enviado | Tratar como `unknown` e validar |

---

## Checklist de Validação

- [ ] Todo dado novo vindo de fora (configuração, argumento de comando, link do hover) entra como `unknown`?
- [ ] Existe uma função `ler...` em arquivo próprio que o converte para um tipo já garantido?
- [ ] O predicado de formato é uma guarda de tipo `eh...` sem `if`, e o `ler...` usa guard clauses de uma linha?
- [ ] A variante de erro carrega o valor recebido ou o texto original?
- [ ] Opção inválida cai no valor padrão **e** devolve o erro (nunca ignorada em silêncio, nunca derruba as outras)?
- [ ] Nenhuma função de cálculo do domínio revalida o que a borda já validou?
- [ ] `0`, `''` e `false` não são tratados como ausentes?
- [ ] Conversões que sempre têm destino (severidade, código do diagnóstico) são normalização exaustiva, não validação?
- [ ] O teste do `ler...` cobre cada ramo de falha (ver [`TESTES.md`](TESTES.md))?

---

**Próximo:** [Segurança →](SEGURANCA.md)
