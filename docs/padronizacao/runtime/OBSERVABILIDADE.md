[← Voltar: COMMITS.md](COMMITS.md) · [Índice](../../PADRONIZACAO_INDEX.md) · [Próximo: CONCORRENCIA.md
→](CONCORRENCIA.md)

# Observabilidade — InlineLens

> **Nota sobre exemplos**: os trechos abaixo são ilustrativos — a regra
> normativa é o texto conceitual, não os nomes exatos de tipos e métodos.

## Sobre Este Documento

Define a política de logging estruturado e o que **não** é coletado. A
extensão não tem telemetria própria (ver
[`qualidade/SEGURANCA.md`](../qualidade/SEGURANCA.md)), então
observabilidade aqui significa exclusivamente **logging local**: útil para
depurar durante o desenvolvimento e para o relatório de problema que o
próprio usuário decida anexar a uma issue.

**Quando consultar**: ao adicionar qualquer log novo, ou ao decidir se uma
informação de diagnóstico deveria ser logada.

---

## Interface de Logging

Todo log passa por uma porta injetada em `aplicacao/portas/log/`,
implementada por um adaptador que escreve no **canal de saída** do editor.
Nunca `console.log`/`console.error` espalhado pelo código de produção
(`no-console` ligado — ver [`codigo/TYPESCRIPT.md`](../codigo/TYPESCRIPT.md)).

Uma porta por nível (`RegistradorDeInfo`, `RegistradorDeAviso`,
`RegistradorDeErro`), não uma única interface `Registrador` com os três
métodos — cada nível é uma razão de mudar independente das outras (ver
[`fundamentos/ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)):

```typescript
// src/aplicacao/portas/log/ContextoDeLog.ts
/** Metadados de um registro: só valores primitivos, nunca texto de diagnóstico. */
export type ContextoDeLog = Readonly<Record<string, string | number | boolean | undefined>>;

// src/aplicacao/portas/log/RegistradorDeAviso.ts
export interface RegistradorDeAviso {
	aviso(mensagem: string, contexto?: ContextoDeLog): void;
}

// src/aplicacao/portas/log/RegistradorDeErro.ts
export interface RegistradorDeErro {
	erro(mensagem: string, causa?: unknown, contexto?: ContextoDeLog): void;
}
```

Um caso de uso injeta só a porta do nível que de fato precisa — nunca um
`Registrador` genérico "porque pode precisar de outro nível depois".

```typescript
// CORRETO
registradorDeAviso.aviso('opção ignorada', { opcao: 'margem', motivo: erro.tipo });

// ERRADO
console.log(`margem inválida: ${valorBruto}`);
```

**O tipo do contexto é a primeira barreira de privacidade**: aceita só
`string`, `number`, `boolean` e `undefined`, não um objeto qualquer. Passar
um `Diagnostico` ou um documento inteiro "para ajudar a depurar" não compila
— e a regra de conteúdo abaixo cobre o que o tipo sozinho não consegue (uma
`string` com a mensagem do problema).

### Adaptador

Os três registradores (`criarRegistradorDeInfo`, `criarRegistradorDeAviso`
e `criarRegistradorDeErro`, um por porta e cada um em arquivo próprio)
escrevem sobre um **canal de saída do tipo log** do editor
(`window.createOutputChannel` com a opção de log), que a composição cria e
libera. A linha é a mensagem seguida dos metadados em pares `chave=valor`,
com o texto entre aspas, e a causa de um erro vai numa chamada à parte, para
o canal escrever a pilha. Esse tipo de canal tem níveis, e o **nível é controlado pelo próprio
editor** pelo usuário, sem recompilar — o equivalente de ligar e desligar
logs de alto volume sem tocar no código. O canal é um recurso do editor, com
dono e liberação (ver [`codigo/TYPESCRIPT.md`](../codigo/TYPESCRIPT.md)).

Um comando da extensão abre o canal, para que o usuário copie o conteúdo ao
relatar um problema.

---

## O Que Pode e o Que Nunca Vai Para o Log

| Pode | Nunca |
|---|---|
| Contagens (linhas com problema, opções ignoradas) | Texto da mensagem de um diagnóstico |
| Nome de opção de configuração e a variante do erro (`tipo`) | Conteúdo de documento ou trecho de código |
| Duração de uma operação (em milissegundos, `performance.now()`) | Caminho completo ou identificador de documento do usuário |
| Identificador de comando executado | Valor bruto digitado pelo usuário em uma opção (pode conter caminho ou texto livre) |
| A **causa** de uma falha inesperada (objeto `Error`, com pilha) | Segredo, token, variável de ambiente |

O texto de um diagnóstico pode conter trechos de código do usuário,
inclusive segredos — por isso nunca é registrado, nem mesmo "só em
depuração" (ver [`qualidade/SEGURANCA.md`](../qualidade/SEGURANCA.md)). O
log carrega **metadados**; para explicar uma falha basta o nome da opção e a
variante do erro, não o valor que a causou.

---

## Nível de Log por Situação

| Situação | Nível |
|---|---|
| Evento de alta frequência sem mudança (cursor na mesma linha, rolagem, diagnóstico idêntico) | **não loga** — é o caso mais comum em uso normal; registrar a cada evento inundaria o canal e custaria desempenho (ver [`qualidade/PERFORMANCE.md`](../qualidade/PERFORMANCE.md)) |
| Ativação, desativação e recarga de configuração | `info` |
| Limite de mensagens atingido em um documento (uma vez por documento) | `info`, com a contagem de linhas |
| Opção de configuração inválida ignorada | `aviso`, uma linha por opção, com o nome da opção e a variante do erro |
| Regra de exclusão ignorada por ser inválida | `aviso` |
| Comando que falhou com erro tipado (ex.: escrita da configuração recusada) | `erro`, com a variante tipada |
| Falha inesperada capturada em `protegerCallbackDoEditor` | `erro`, **com a causa original** — nunca engolida (ver [`qualidade/ERROS.md`](../qualidade/ERROS.md)) |

O mesmo erro de configuração aparece no log por opção, a cada recarga, e na
notificação visível uma vez por conjunto de erros (ver
[`qualidade/ERROS.md`](../qualidade/ERROS.md)): o log é o registro completo,
a notificação é o aviso ao usuário.

---

## Sem Telemetria Própria

Nenhum log é enviado para fora do dispositivo. Não há SDK de analytics,
relatório remoto de falhas, nem qualquer coleta de uso — consistente com a
extensão não fazer nenhuma requisição de rede (ver
[`qualidade/SEGURANCA.md`](../qualidade/SEGURANCA.md)). O canal de saída é
efêmero: não é gravado pela extensão em arquivo próprio. Se telemetria
opt-in for considerada no futuro, é uma decisão nova, registrada neste documento e em `qualidade/SEGURANCA.md`, nunca
uma adição silenciosa.

---

## Checklist de Observabilidade

- [ ] O log novo passa por uma porta de nível (`RegistradorDeInfo`/`Aviso`/`Erro`), nunca `console.*`?
- [ ] O caso de uso injeta só a porta do nível que usa?
- [ ] O contexto tem só valores primitivos de metadado (contagem, nome de opção, variante)?
- [ ] Nenhum texto de diagnóstico, conteúdo de documento, caminho ou valor bruto do usuário no log?
- [ ] Evento de alta frequência sem mudança **não** é registrado?
- [ ] Falha inesperada registra a causa original (`Error`), não a engole?
- [ ] O nível escolhido segue a tabela de situações?

---

**Próximo:** [Concorrência →](CONCORRENCIA.md)
