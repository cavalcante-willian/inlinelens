[← Voltar: TESTES.md](TESTES.md) · [Índice](../../PADRONIZACAO_INDEX.md) · [Próximo: VALIDACAO.md →](VALIDACAO.md)

# Erros — InlineLens

> **Nota sobre exemplos**: os trechos abaixo são ilustrativos — nomes de
> variantes, de textos e de portas podem não coincidir exatamente com o que
> existirá no código real, mas a estrutura e a intenção são vinculantes.

## Sobre Este Documento

Define a hierarquia de erro tipada por domínio de falha, quando usar
`undefined` em vez de um tipo de erro, **como cada erro chega ao usuário**
e o único lugar onde uma captura genérica é permitida (a regra de nunca
usar código mágico nem silêncio no lugar de um erro tipado).

**Quando consultar**: ao introduzir qualquer função falível nova, e ao decidir
como mostrar uma falha ao usuário.

---

## Três Tipos de Falha, Três Tratamentos

| Tipo | O que é | Representação | Exemplo |
|---|---|---|---|
| **Ausência esperada** | Um resultado normal e frequente que não é falha | `T \| undefined` | Documento sem diagnósticos; opção opcional não preenchida |
| **Falha esperada** | Acontece em uso normal por causa de entrada ou ambiente, tem causa identificável | `Resultado<T, E>` com união de erro | Expressão regular inválida na configuração; escrita da configuração recusada pelo editor |
| **Defeito** | Violação de uma invariante interna — um bug, não uma entrada | `Error` lançado por `garantir...` | Caso de uma união que "nunca deveria acontecer"; valor ausente que a lógica garante existir |

Nunca um valor sentinela (`-1`, `''`, `0` significando "erro") representando
ausência ou falha — ver [`codigo/TYPESCRIPT.md`](../codigo/TYPESCRIPT.md).

Um erro tipado é **dado, não exceção**: um objeto `{ tipo: '...', ... }`
dentro de um `Resultado`, sem pilha de chamadas. `Error` existe só para o
terceiro tipo (defeito) e para a fronteira com a API do editor (ver "Fronteira
Com a API do Editor").

---

## Hierarquia de Erro

Uma união de erro **por domínio de falha** (não uma única `ErroGenerico` com
um campo `tipo: string` solto): o compilador deve conseguir forçar o
tratamento exaustivo de cada variante onde o erro é consumido (ver
[`codigo/CONDICIONAIS.md`](../codigo/CONDICIONAIS.md)). Cada variante é uma
`interface` em arquivo próprio, nomeada pela causa (ver
[`codigo/DOCUMENTACAO.md`](../codigo/DOCUMENTACAO.md)):

```typescript
// src/dominio/erro/ExpressaoRegularInvalida.ts
export interface ExpressaoRegularInvalida {
	readonly tipo: 'expressaoRegularInvalida';
	readonly origem: string; // texto exatamente como o usuário escreveu
}

// src/dominio/erro/MargemInvalida.ts
export interface MargemInvalida {
	readonly tipo: 'margemInvalida';
	readonly recebido: unknown;
}

// src/dominio/erro/ErroDeConfiguracao.ts
export type ErroDeConfiguracao = ExpressaoRegularInvalida | MargemInvalida | ExclusaoSemFonte | LinhaInvalida;

// src/dominio/erro/ErroDeCatalogo.ts
export type ErroDeCatalogo = RegraNaoEncontrada;

// src/dominio/erro/ErroDeEscrita.ts
export type ErroDeEscrita = ConfiguracaoRecusadaPeloEditor | TextoInseguroParaInsercao;
```

Os domínios de falha seguem as fronteiras reais: **configuração** (ler),
**catálogo** (buscar regra por identificador), **escrita** (gravar
configuração, inserir comentário no documento).

### Cada Variante Tem uma Reação Esperada

Diferente de uma falha sem remédio, aqui cada variante pede uma ação
diferente — por isso o tipo carrega a causa:

| Variante | Reação esperada |
|---|---|
| `expressaoRegularInvalida` | Avisar mostrando a regra; ignorar **só ela**, as demais continuam valendo |
| `margemInvalida`, `idiomaInvalido` (e demais opções fora de faixa) | Avisar; usar o valor padrão **apenas** dessa opção |
| `exclusaoSemFonte` | Avisar; ignorar a exclusão |
| `regraNaoEncontrada` | Mensagem orientando a configurar o caminho dos arquivos de linter, com atalho para a opção |
| `configuracaoRecusadaPeloEditor` | Mensagem de erro visível — a ação que o usuário pediu **não** foi feita |
| `textoInseguroParaInsercao` | Recusar a edição, sem escrever nada no documento (ver [`SEGURANCA.md`](SEGURANCA.md)) |

---

## Como o Erro Chega ao Usuário

Três canais, escolhidos pela origem da falha — nunca "mostrar tudo, sempre":

| Origem | Canal | Regra |
|---|---|---|
| Configuração lida (recarga ou ativação) | **Um** aviso visível por recarga, listando as opções ignoradas, com atalho para abrir as configurações; mais uma linha de log por opção | O mesmo conjunto de erros não reaparece em recargas seguintes se nada mudou — repetir o aviso a cada salvamento da configuração irrita sem informar |
| Comando acionado pelo usuário que falhou | Mensagem **de erro** visível explicando o que não foi feito | O usuário pediu algo; ele precisa saber que não aconteceu |
| Atualização automática de decorações (evento do editor) | **Somente log** de erro, nunca notificação | Um evento falhando a cada tecla geraria uma enxurrada; a extensão continua funcionando e o problema fica no log |

As mensagens visíveis ao usuário são **texto em português**, acentuado,
dizem **o que** aconteceu e **o que fazer**, e nunca expõem pilha de chamadas
nem identificador interno. Quem transforma um erro em texto é uma função pura
com `switch` exaustivo — acrescentar uma variante sem texto quebra a
compilação:

```typescript
// src/aplicacao/configuracao/descreverErroDeConfiguracao.ts
export function descreverErroDeConfiguracao(erro: ErroDeConfiguracao): string {
	switch (erro.tipo) {
		case 'expressaoRegularInvalida':
			return `A expressão regular "${erro.origem}" é inválida e foi ignorada.`;
		case 'margemInvalida':
			return 'A margem configurada é inválida; o valor padrão foi usado.';
		case 'exclusaoSemFonte':
			return 'Uma regra de exclusão não indica a fonte do problema e foi ignorada.';
		case 'linhaInvalida':
			return 'Um número de linha configurado é inválido e foi ignorado.';
	}
}
```

A mensagem visível passa pela porta `NotificadorDeAviso`/`NotificadorDeErro`
(em `aplicacao/portas/notificacao/`), uma por nível como as de log —
`aplicacao` decide **quando** e **o quê**; o adaptador decide **como** o
editor mostra (ver [`fundamentos/ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)).

---

## Fronteira Com a API do Editor

Algumas chamadas ao editor genuinamente lançam ou rejeitam (escrita de
configuração, abertura de documento, leitura de arquivo). A regra de
[`codigo/CONDICIONAIS.md`](../codigo/CONDICIONAIS.md) vale: o `catch` fica no
**adaptador**, estreita o valor capturado (`unknown`) e **converte** para a
variante tipada esperada — nunca deixa a exceção atravessar para
`aplicacao`:

```typescript
// src/adaptadores/vscode/configuracao/EscritorDeConfiguracaoDoEditor.ts
async adicionarExclusao(exclusao: string): Promise<Resultado<void, ErroDeEscrita>> {
	try {
		await this.configuracao.update('excluirPorFonte', [...atuais, exclusao], ConfigurationTarget.Global);
		return { tipo: 'sucesso', valor: undefined };
	} catch (erro: unknown) {
		return { tipo: 'falha', erro: { tipo: 'configuracaoRecusadaPeloEditor', motivo: descreverCausa(erro) } };
	}
}
```

---

## Sem Captura Genérica — Com Uma Única Exceção

```typescript
// ERRADO — a causa é perdida e a falha vira um estado inventado
try {
	await atualizarDecoracoes(documento);
} catch {
	estado = { tipo: 'ocioso' }; // engoliu o erro: ninguém saberá por que não atualizou
}

// CORRETO — a função de aplicação já devolve o erro tipado; o consumidor decide pela variante
const resultado = await excluirProblema(diagnostico);
if (resultado.tipo === 'falha') notificadorDeErro.erro(descreverErroDeEscrita(resultado.erro));
```

**A única exceção** é a **fronteira de callback do editor**: toda função que
o editor chama (observador de evento, comando registrado, provedor) é
envolvida por `protegerCallbackDoEditor`, em `adaptadores/vscode/fronteira/`.
É o último ponto antes de uma rejeição virar "erro não tratado" sem nenhuma
pista de causa. Esse é o **único** `catch` que não converte para uma variante
conhecida — porque aqui, por definição, a falha é um defeito não previsto:

- registra com `RegistradorDeErro`, **com a causa original** (nunca engole);
- para **comando**: mostra uma mensagem de erro genérica ("Falha inesperada em
  _comando_; veja o canal de saída") — o usuário pediu algo e precisa saber;
- para **evento**: só registra, sem notificar (ver tabela de canais);
- **nunca** transforma a falha num estado "normal" para a extensão seguir como
  se nada tivesse ocorrido.

```typescript
// src/adaptadores/vscode/fronteira/protegerCallbackDoEditor.ts
export function protegerCallbackDoEditor<A extends unknown[]>(
	operacao: (...argumentos: A) => Promise<void> | void,
	aoFalhar: (causa: unknown) => void,
): (...argumentos: A) => void {
	return (...argumentos) => {
		Promise.resolve()
			.then(() => operacao(...argumentos))
			.catch(aoFalhar);
	};
}
```

Fora dessa função, `catch` vazio, `catch` que só relança sem acrescentar
contexto e `catch` que usa o valor sem estreitar `unknown` são proibidos (ver
[`codigo/CONDICIONAIS.md`](../codigo/CONDICIONAIS.md)).

---

## Anti-Padrões

| Anti-padrão | Correto |
|---|---|
| `throw new Error(...)` para uma entrada inválida do usuário | `Resultado` com variante tipada (é falha esperada, não defeito) |
| `Resultado` devolvido para uma invariante interna violada | `garantir...` — é defeito, não falha de uso |
| Erro como `string` solta ou `{ erro: true }` | Variante de união com `tipo` e os dados da causa |
| Notificação visível a cada evento do editor que falha | Só log; notificação é para o que o usuário pediu ou para a configuração |
| Mensagem ao usuário com pilha de chamadas ou jargão interno | Texto em português: o que aconteceu e o que fazer |
| Variante de erro sem texto correspondente | `switch` exaustivo em `descrever...` falha a compilação |
| `catch` que devolve um valor "neutro" e segue | Converter para variante, ou registrar e propagar |
| Mesmo aviso de configuração repetido a cada recarga sem mudança | Um aviso por conjunto de erros |

---

## Checklist de Erros

- [ ] A falha foi classificada: ausência esperada, falha esperada ou defeito?
- [ ] Falha esperada usa `Resultado` com uma variante de união própria, em arquivo próprio?
- [ ] Defeito usa `garantir...`, nunca `Resultado`?
- [ ] Cada variante nova tem texto em `descrever...` e reação definida (tabela acima)?
- [ ] O canal está certo: configuração → um aviso por recarga; comando → mensagem de erro; evento → só log?
- [ ] Todo `catch` está num adaptador, estreita `unknown` e converte para variante?
- [ ] Todo callback que o editor chama passa por `protegerCallbackDoEditor`?
- [ ] Nenhuma exceção atravessa para `aplicacao`/`dominio`?
- [ ] Nenhuma mensagem ao usuário expõe pilha ou identificador interno?

---

**Próximo:** [Validação →](VALIDACAO.md)
