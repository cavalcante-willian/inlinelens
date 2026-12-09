[← Voltar: OBSERVABILIDADE.md](OBSERVABILIDADE.md) · [Índice](../../PADRONIZACAO_INDEX.md) · [Próximo: VSCODE.md
→](VSCODE.md)

# Concorrência — InlineLens

> **Nota sobre exemplos**: os trechos abaixo são ilustrativos — a regra
> normativa é o texto conceitual, não os nomes exatos de tipos e métodos.

## Sobre Este Documento

Descreve, de forma vinculante, como a extensão lida com **eventos que
chegam em momentos imprevisíveis** e com **operações assíncronas que podem
terminar fora de ordem** — toda forma de agendamento (atraso, limitação de
frequência, fila) e todo recurso com ciclo de vida. Nenhuma concorrência
nova é introduzida sem primeiro ser descrita aqui (concorrência
explícita: nada assíncrono sem dono nem ciclo de vida conhecidos).

**Quando consultar**: antes de criar um temporizador, um observador de
evento, uma fila, ou qualquer função `async` que altere estado depois de um
`await`.

---

## O Modelo: Uma Linha de Execução, Muitas Interrupções

O código da extensão roda em **uma única linha de execução**, compartilhada
com todas as outras extensões (ver [`qualidade/PERFORMANCE.md`](../qualidade/PERFORMANCE.md)).
Não existe paralelismo de dados: dois trechos de código **nunca executam ao
mesmo tempo**. O que existe é **intercalação** — o código roda até um
`await` (ou até o fim de um callback), cede, e o editor entrega o próximo
evento ou retoma outra operação.

Isso elimina o travamento de dados (não há exclusão mútua a fazer), mas
traz três riscos reais, e cada regra deste documento existe para um deles:

| Risco | Exemplo | Regra |
|---|---|---|
| **Resultado obsoleto** | Uma leitura demorada termina depois de o documento já ter mudado | "Depois de Todo `await`, o Mundo Pode Ter Mudado" |
| **Leitura-modificação-escrita intercalada** | Dois comandos de exclusão seguidos leem a mesma lista; o segundo grava por cima do primeiro | "Escritas na Configuração São Serializadas" |
| **Recurso que sobrevive ao dono** | Um temporizador dispara depois de a extensão ser desativada | "Todo Recurso Tem Dono e Descarte" |

Como boa parte do trabalho do pipeline é **síncrona** (ler diagnósticos →
agrupar → formatar → entregar ao desenhista), uma atualização de um editor
nunca é interrompida no meio. A assincronia está nas **bordas**: comandos que
escrevem configuração, abrem documentos ou leem arquivos, e o
**agendamento** dos eventos (quando atualizar).

---

## Pipeline de Atualização — Estágios

```text
editor (evento: diagnósticos, cursor, área visível, configuração)
  -> [observador, síncrono, protegido por `protegerCallbackDoEditor`]
  -> [agendamento: fusão no mesmo ciclo | debounce | throttle]   ← EstrategiaDeAtraso
  -> [caso de uso atualizarDecoracoes, síncrono]
        ler diagnósticos -> filtrar/agrupar -> formatar mensagem
  -> [DesenhistaDeDecoracoes, síncrono do ponto de vista da extensão]
```

- **Observador**: só traduz o evento do editor (`Uri` → `string`) e chama o
  agendamento. Não calcula nada, não faz `await` — qualquer falha é tratada
  por `protegerCallbackDoEditor` (ver [`qualidade/ERROS.md`](../qualidade/ERROS.md)).
- **Agendamento**: decide **quando**. É a única parte com tempo — as demais
  são funções que executam e retornam.
- **Caso de uso e desenho**: síncronos e curtos (ver orçamento em
  [`PERFORMANCE.md`](../qualidade/PERFORMANCE.md)); nada neles cede o
  processo, salvo o fatiamento descrito adiante.

### Formas de Agendamento

| Forma | Quando | Detalhe |
|---|---|---|
| **Fusão no mesmo ciclo** | Padrão, sem atraso configurado | Eventos de diagnóstico que chegam no mesmo instante acumulam seus documentos e disparam **uma** atualização no ciclo seguinte (`setTimeout` de 0 ms) |
| **`debounce`** | Atraso configurado | Cada evento reinicia a espera; atualiza só depois de um intervalo sem novos eventos. Problema **corrigido** não espera (ver `PERFORMANCE.md`) |
| **`throttle`** | Rolagem | No máximo uma execução por janela, com execução imediata na primeira vez e uma final ao fim (`leading` + `trailing`) |

Cada forma é uma implementação de `EstrategiaDeAtraso` (ver
[`codigo/CONDICIONAIS.md`](../codigo/CONDICIONAIS.md)); a escolha acontece uma
única vez, na composição. A fusão no mesmo ciclo é o `debounce` com espera `0`:
o temporizador de 0 ms dispara no ciclo seguinte, e os eventos que chegam no
mesmo instante já se acumularam, então as duas não precisam de implementações
separadas.

Um atraso tem estado (o temporizador e os documentos pendentes) e dois
comportamentos (decidir quando atualizar e liberar o temporizador). Uma classe
com os dois métodos teria duas razões para mudar, então o estado é só dado, uma
função cuida de cada comportamento, e a fábrica devolve dois objetos sobre o
mesmo estado, cada um com um método só: a `estrategia`, que a aplicação usa, e o
`descartavel`, que fica com o dono. O estado é feito de coleções mudadas por
método (`add`, `clear`), e não de campos reatribuídos, porque uma função não
reatribui o que recebe por parâmetro (`no-param-reassign`).

```typescript
// src/adaptadores/atraso/EstadoDoAtraso.ts — só dado
export interface EstadoDoAtraso {
	readonly temporizadores: Set<ReturnType<typeof setTimeout>>; // zero ou um
	readonly pendentes: Set<Documento>;
}

// src/adaptadores/atraso/cancelarTemporizadorDoAtraso.ts — cancelar REMOVE o temporizador
export function cancelarTemporizadorDoAtraso(estado: EstadoDoAtraso): void {
	estado.temporizadores.forEach(temporizador => {
		clearTimeout(temporizador);
	});
	estado.temporizadores.clear();
}

// src/adaptadores/atraso/criarAtrasoComDebounce.ts — dois objetos, um método cada, sobre o mesmo estado
export function criarAtrasoComDebounce(
	esperaEmMs: number,
	aoAtualizar: (documentos: readonly Documento[]) => void,
): AtrasoCriado {
	const estado = criarEstadoDoAtraso();
	return {
		estrategia: {
			aoMudarDiagnosticos: documentos => {
				acumularDocumentosPendentes(estado, documentos);
				reiniciarTemporizadorDoAtraso(estado, esperaEmMs, aoAtualizar);
			},
		},
		descartavel: { dispose: () => { descartarAtraso(estado); } },
	};
}
```

---

## Todo Recurso Tem Dono e Descarte

| Recurso | Dono | Descarte |
|---|---|---|
| Observador de evento do editor | A composição, que o registra em `context.subscriptions` | Pelo editor, ao desativar |
| Tipo de decoração do editor | `DesenhistaDeDecoracoesDoEditor` | `dispose()` da própria classe, que limpa as decorações antes de liberar o tipo |
| Temporizador (`debounce`, fusão, `throttle`) | A estratégia de atraso que o criou | `dispose()` limpa o temporizador **e** as filas pendentes |
| Memória por documento (o que já foi desenhado, o limite já avisado) | A composição, que cria o `Map` (`Memoria...`) e o entrega a quem filtra e a quem esquece | a função `esquecer...` ao fechar o documento; esvaziada no `dispose()` |
| Canal de saída, item de barra de status | O adaptador que o criou | `dispose()` do adaptador |

Regras:

- **Nada de recurso solto.** Todo `Disposable` criado é registrado em
  `context.subscriptions` ou guardado por um dono que o libera (ver
  [`codigo/TYPESCRIPT.md`](../codigo/TYPESCRIPT.md)). As classes que não
  importam `vscode` implementam a interface própria `Descartavel` (um
  `dispose(): void`), estruturalmente compatível com o `Disposable` do editor.
- **Descartar cancela, não "marca como descartado".** Um callback agendado
  não confere uma flag `descartado` ao disparar; o `dispose()` **remove** o
  temporizador, de modo que o callback nunca roda depois.
- **Ordem de descarte** (declarada pelo dono, nunca deixada ao acaso):
  observadores de evento primeiro (param de chegar eventos novos), depois
  temporizadores e filas, e por último os tipos de decoração e o canal de saída.
- **Recarga de configuração** descarta e recria tudo na mesma ordem — é o
  único momento em que o conjunto de recursos é reconstruído.

---

## Depois de Todo `await`, o Mundo Pode Ter Mudado

Entre o início e o fim de uma operação `async`, o editor entrega outros
eventos: o documento pode ter mudado, fechado, a configuração pode ter sido
recarregada, a extensão pode ter sido desativada. Uma operação assíncrona
**nunca aplica um resultado sem conferir se ele ainda vale**.

O padrão é uma **geração**: o dono abre uma nova a cada evento que invalida
trabalho em andamento (mudança de configuração, desativação), e abrir uma
geração **cancela o sinal da anterior**. Um resultado obsoleto é exatamente
um trabalho cancelado, então quem confere só conhece o `SinalDeCancelamento`
(o mesmo que o fatiamento consulta, adiante) e nunca o emissor: o emissor tem
uma só responsabilidade, abrir gerações, e a conferência é do sinal. Um único
emissor com os dois papéis (abrir e conferir) teria duas razões para mudar.

```typescript
// src/aplicacao/concorrencia/EmissorDeGeracao.ts
export class EmissorDeGeracao {
	private readonly estado = { vigente: 0 };

	abrir(): SinalDeCancelamento {
		const estado = this.estado;
		estado.vigente += 1;
		const minha = estado.vigente;
		return {
			get cancelado(): boolean {
				return minha !== estado.vigente;
			},
		};
	}
}

// uso — abre a geração antes do await e confere o sinal depois
const sinal = this.emissor.abrir();
const arquivos = await this.buscarArquivosDeLinter(glob);
if (sinal.cancelado) return; // resultado obsoleto: descartado
this.exibir(arquivos);
```

Para trabalho ligado a **um documento**, a conferência é pela **versão** do
documento e pela existência dele (um documento fechado não recebe
resultado). O resultado obsoleto é descartado **em silêncio no fluxo, mas
registrado em `info` quando a operação foi disparada por comando do
usuário** — o usuário pediu algo, e "não aconteceu porque o contexto mudou"
é informação.

---

## Escritas na Configuração São Serializadas

Operação do tipo **ler → modificar → gravar** sobre o mesmo valor (acrescentar
uma exclusão à lista de exclusões) tem um defeito clássico de intercalação:
dois comandos em sequência rápida leem a **mesma** lista antiga, e o segundo
grava por cima do primeiro — uma exclusão se perde, sem erro nenhum.

Toda escrita assíncrona na configuração passa por um `SerializadorDeOperacoes`
**por alvo de escrita**, que executa uma de cada vez, na ordem de chegada, e
**relê o valor atual dentro da operação**, nunca antes dela. A fila é uma
dependência do caso de uso que grava (`adicionarExclusaoDoProblema`), criada e
possuída pela composição, e a falha de uma operação pertence a quem a
enfileirou: a fila apenas segue para a próxima.

```typescript
// src/aplicacao/concorrencia/SerializadorDeOperacoes.ts
export class SerializadorDeOperacoes {
	private fila: Promise<void> = Promise.resolve();

	executar<T>(operacao: () => Promise<T>): Promise<T> {
		const proxima = this.fila.then(() => operacao());
		// a falha pertence a quem chamou (via `proxima`); a fila só segue adiante
		this.fila = proxima.then(() => undefined, () => undefined);
		return proxima;
	}
}
```

---

## Cancelamento Cooperativo e Fatiamento

JavaScript não permite interromper uma função em execução, então
cancelamento é **cooperativo**: quem executa trabalho longo **consulta** um
sinal entre as etapas. A camada de aplicação não conhece o
`CancellationToken` do editor — recebe um `SinalDeCancelamento` (uma
interface própria com um campo somente leitura `cancelado`), que o adaptador
preenche a partir do token.

Trabalho que precise percorrer uma coleção **grande** é **fatiado**: processa
um bloco, confere o orçamento de tempo (`performance.now()`, ver
[`codigo/VALORES.md`](../codigo/VALORES.md)), e **cede o processo** antes do
próximo bloco, para que o editor trate eventos pendentes:

```typescript
// src/aplicacao/concorrencia/cederOProcesso.ts
export function cederOProcesso(): Promise<void> {
	return new Promise(resolver => setTimeout(resolver, 0));
}

// uso — checa o sinal a cada fatia, nunca só no início
for (const bloco of dividirEmBlocos(diagnosticos, TAMANHO_DO_BLOCO)) {
	if (sinal.cancelado) return;
	processar(bloco);
	await cederOProcesso();
}
```

A regra não exige fatiar tudo — só o que passa do orçamento de
[`PERFORMANCE.md`](../qualidade/PERFORMANCE.md). Fatiar o que cabe no
orçamento só acrescenta latência.

---

## Sem Estado Compartilhado Fora do Dono

Nenhum dado é compartilhado entre estágios do pipeline ou entre operações
por **variável de módulo mutável** — a comunicação é por argumentos, retorno e
portas explícitas, consistente com a proibição de estado global mutável (ver
[`codigo/TYPESCRIPT.md`](../codigo/TYPESCRIPT.md)). O estado que genuinamente
precisa persistir entre eventos (a última linha ativa, o conjunto de
documentos pendentes, um cache por versão) vive em **uma instância, com dono
conhecido**, criada na composição.

---

## Como Testar

- **Tempo é falso.** `debounce`, `throttle` e a fusão no mesmo ciclo são
  testados com temporizadores falsos do executor, avançando o relógio
  explicitamente (ver [`qualidade/TESTES.md`](../qualidade/TESTES.md)).
- **Ordem inversa é testada de propósito.** Para a regra do resultado
  obsoleto, o teste usa um dublê cuja operação **só termina quando o teste
  manda** — dispara duas operações e resolve a segunda antes da primeira,
  verificando que o resultado antigo é descartado.
- **Descarte é testado.** Depois de `dispose()`, avançar o relógio **não**
  dispara o callback, e a fila pendente está vazia.

---

## Checklist de Concorrência

- [ ] Todo agendamento novo é uma implementação de `EstrategiaDeAtraso`, escolhida na composição?
- [ ] O observador de evento só traduz e agenda — sem cálculo, sem `await`?
- [ ] Todo temporizador tem dono, e o `dispose()` o **remove** (não depende de flag)?
- [ ] Todo recurso novo está em `context.subscriptions` ou tem dono que o libera, na ordem de descarte declarada?
- [ ] Toda função `async` que altera estado depois de um `await` confere se o resultado ainda vale (geração ou versão)?
- [ ] Toda escrita assíncrona na configuração passa pelo serializador e relê o valor dentro da operação?
- [ ] Trabalho acima do orçamento é fatiado e consulta o sinal de cancelamento entre as fatias?
- [ ] Nenhum estado mutável de módulo compartilhado entre estágios?
- [ ] Há teste com relógio falso e teste de operação resolvida fora de ordem?

---

**Próximo:** [VS Code →](VSCODE.md)
