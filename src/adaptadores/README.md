# adaptadores

Camada de adaptadores: o que implementa as portas da aplicação e fala com o mundo, que é o editor, o tempo e o sistema.
É a única camada, com a composição, que pode importar `vscode`. **Depende de `dominio` e de `aplicacao`** (implementa as
interfaces que a aplicação declara em `portas/`), e **nunca importa `composicao`**: quem escolhe qual adaptador cada
porta recebe é a composição. A regra é imposta pelo ESLint (`no-restricted-imports`), e não pelo compilador: ver
`docs/padronizacao/fundamentos/ESTRUTURA.md`.

## Propósito

Traduz. Na fronteira, os tipos do editor viram os tipos do domínio, **uma vez**, num ponto conhecido: se o editor mudar
(um campo novo, um valor que passa a vir `undefined`), o ponto de mudança é sempre este pacote, nunca a lógica que não
deveria saber como o editor representa um diagnóstico. Uma resposta da API de formato inesperado é tratada aqui, na
conversão, com um valor seguro definido, e nenhum `unknown` segue para dentro da aplicação.

Hoje a camada tem só o que **não precisa do editor em execução**. Os adaptadores que chamam a API de verdade ainda não
existem (ver "Ainda não existe").

- **`atraso`**: decide quando a atualização acontece depois de os diagnósticos mudarem, que é a única parte com tempo.
  `criarAtrasoComDebounce` recebe a espera e quem atualiza, e devolve dois objetos sobre o **mesmo** estado
  (`AtrasoCriado`): a `estrategia`, a porta `EstrategiaDeAtraso` que a aplicação usa, com um método só, e o
  `descartavel`, que fica com o dono e libera o temporizador. A atualização só acontece depois de um intervalo sem
  eventos novos, entrega de uma vez os documentos de todos os eventos que se acumularam (sem repetição) e cada evento
  recomeça a espera. Com a espera em `0` é a **fusão no mesmo ciclo**: os eventos do mesmo instante viram uma só
  atualização, no ciclo seguinte. O estado (`EstadoDoAtraso`) é só dado, feito de coleções mudadas por método, e cada
  comportamento é uma função (`acumularDocumentosPendentes`, `reiniciarTemporizadorDoAtraso`,
  `entregarDocumentosPendentes`, `cancelarTemporizadorDoAtraso`, `descartarAtraso`). Cancelar **remove** o temporizador,
  de modo que o callback nunca roda depois, sem uma marca de "descartado".
- **`vscode/diagnosticos`**: as conversões puras do que o editor entrega para o domínio. `converterSeveridade` leva o
  valor numérico de `DiagnosticSeverity` (a tabela `SEVERIDADE_POR_VALOR_DO_EDITOR`, de 0 a 3) para a `Severidade`, e um
  valor desconhecido vira `informacao`, em vez de deixar passar um `undefined`. `converterCodigoDoDiagnostico` leva o
  `code` (texto, número ou o objeto `{ value, target }`) para `string | undefined`, com `converterValorDeCodigo` para o
  texto e o número, e qualquer outro formato vira ausência. `normalizarDocumento` leva a `Uri` ao `Documento` pela
  forma textual, porque o mesmo documento chega em objetos que podem ou não ser a mesma referência e nunca se compara
  por `===`. Nenhuma delas importa `vscode` em execução, só em tipo, que é apagado: por isso rodam em Node. O teste da
  severidade fixa os números que a tabela assume, e conferi-los contra o enum real do editor é papel de um teste de
  integração, que ainda não existe.

## Estrutura

Convenção aplicada em toda a camada, registrada em `docs/padronizacao/fundamentos/ESTRUTURA.md`: **um item público por
arquivo**, com o nome do arquivo igual ao do item, e cada arquivo com uma única razão para mudar. Como na aplicação, o
estado que serve a mais de um comportamento é só dado, com uma função por comportamento, e a fábrica devolve um objeto
por papel. A lógica que não depende da API do editor sai do adaptador e vira função própria, testada como unidade pura.

```text
adaptadores/
├── atraso/
│   ├── acumularDocumentosPendentes.ts              # soma os documentos do evento, sem repetição
│   ├── AtrasoCriado.ts                             # a estratégia e o descartável, sobre o mesmo estado
│   ├── cancelarTemporizadorDoAtraso.ts             # remove o temporizador agendado, se houver
│   ├── criarAtrasoComDebounce.ts                   # a fábrica; espera 0 é a fusão no mesmo ciclo
│   ├── criarEstadoDoAtraso.ts                      # o estado de um atraso novo, vazio
│   ├── descartarAtraso.ts                          # cancela o temporizador e esquece os pendentes
│   ├── entregarDocumentosPendentes.ts              # entrega a quem atualiza e esvazia o estado
│   ├── EstadoDoAtraso.ts                           # o temporizador e os documentos pendentes (só dado)
│   └── reiniciarTemporizadorDoAtraso.ts            # cada evento recomeça a espera
├── vscode/
│   └── diagnosticos/
│       ├── converterCodigoDoDiagnostico.ts         # o code (texto, número ou objeto) → string | undefined
│       ├── converterSeveridade.ts                  # o valor do editor → Severidade, com valor seguro
│       ├── converterValorDeCodigo.ts               # texto e número viram texto; o resto é ausência
│       ├── normalizarDocumento.ts                  # Uri → Documento, pela forma textual
│       └── SEVERIDADE_POR_VALOR_DO_EDITOR.ts       # a tabela 0..3 → Severidade
└── README.md
```

## Exemplo de uso

O trecho mostra o contrato do atraso. Quem o escreve de verdade é a `composicao`, que ainda não existe: ela cria o
atraso uma vez, entrega a `estrategia` a quem observa o editor e guarda o `descartavel` para o desativar.

```typescript
const atraso = criarAtrasoComDebounce(configuracao.atraso.atrasoEmMs, documentos => {
	documentos.forEach(documento => {
		atualizarDecoracoes(dependencias, { documento, areaVisivel, carregada });
	});
});

atraso.estrategia.aoMudarDiagnosticos([documentoA]);
atraso.estrategia.aoMudarDiagnosticos([documentoB, documentoA]);
// Depois da espera sem eventos novos, a atualização roda uma vez, com [documentoA, documentoB].

atraso.descartavel.dispose();
// O que estava agendado não roda, e a fila de pendentes está vazia.
```

## Dependências externas

Nenhuma em execução. A camada usa só a biblioteca padrão (`Set`, `Array`) e o `setTimeout` global, que existe tanto no
Node quanto no ambiente web do editor. O `vscode` entra só em **tipo** (`import type`), que o compilador apaga: não há
`require('vscode')` no que existe hoje. Os adaptadores que importarem `vscode` em execução ainda não existem, e a
`@types/vscode` já é dependência de desenvolvimento. Como não há dependência de execução, não há cadeia de licenças a
mapear para o que existe.

## Testes

Vitest, para o que roda em Node. Os testes **não** moram aqui: ficam em `teste/unitario/adaptadores/`, espelhando estes
caminhos, e cada bloco de teste leva TSDoc com o caso e o motivo dele (`docs/padronizacao/qualidade/TESTES.md`). O
tempo é falso (`vi.useFakeTimers`), com o relógio avançando só quando o teste manda. O que importa `vscode` em execução
não se testa com o Vitest, que não tem o módulo: é verificado por teste de integração, dentro do editor.

### Árvore dos testes

```text
teste/unitario/adaptadores/
├── atraso/
│   ├── acumularDocumentosPendentes.teste.ts
│   ├── cancelarTemporizadorDoAtraso.teste.ts
│   ├── criarAtrasoComDebounce.teste.ts
│   ├── criarEstadoDoAtraso.teste.ts
│   ├── descartarAtraso.teste.ts
│   ├── entregarDocumentosPendentes.teste.ts
│   └── reiniciarTemporizadorDoAtraso.teste.ts
└── vscode/
    └── diagnosticos/
        ├── converterCodigoDoDiagnostico.teste.ts
        ├── converterSeveridade.teste.ts
        ├── converterValorDeCodigo.teste.ts
        └── normalizarDocumento.teste.ts
```

### Executar

```bash
pnpm exec vitest run teste/unitario/adaptadores
```

### Cobertura

O gate de **100%** (instruções, ramos, funções e linhas, em `vitest.config.mts`) cobre estas peças, que rodam em Node:
os arquivos de `atraso/` e as cinco peças de `vscode/diagnosticos/`. É uma exceção decidida em 2026-12-09 à regra de
que `adaptadores` não tem gate numérico (`docs/padronizacao/qualidade/TESTES.md`), porque o argumento dessa regra, o de
que a cobertura dentro do editor mede o que foi executado e não o que foi verificado, não vale para o que roda em Node.
A lista é por nome de arquivo: um arquivo puro novo entra nela, e um que importa `vscode` em execução nunca entra.

| Peça | Teste que a cobre |
|---|---|
| `criarAtrasoComDebounce` | `criarAtrasoComDebounce.teste.ts` (atualiza depois da espera, junta os eventos, recomeça a espera, entrega só o que chegou depois, espera `0` funde o mesmo instante, descartar cancela e esquece, dois atrasos independentes) |
| `criarEstadoDoAtraso`, `acumularDocumentosPendentes` | os dois `*.teste.ts` (estado vazio e independente; soma, sem repetir, e aceita evento vazio) |
| `cancelarTemporizadorDoAtraso`, `descartarAtraso` | os dois `*.teste.ts` (o callback nunca roda, o estado esvazia, inofensivo sem nada agendado) |
| `entregarDocumentosPendentes`, `reiniciarTemporizadorDoAtraso` | os dois `*.teste.ts` (entrega em cópia, esvazia antes de chamar, mantém o que chega durante a atualização, recomeça a contagem, um só temporizador) |
| `converterSeveridade`, `SEVERIDADE_POR_VALOR_DO_EDITOR` | `converterSeveridade.teste.ts` (os quatro valores, o desconhecido vira `informacao`, a tabela tem exatamente as quatro entradas) |
| `converterValorDeCodigo`, `converterCodigoDoDiagnostico` | os dois `*.teste.ts` (texto, número e objeto `{ value, target }`; qualquer outro formato é ausência, e o objeto aninhado não é descido) |
| `normalizarDocumento` | `normalizarDocumento.teste.ts` (a forma textual é o documento, dois objetos iguais dão o mesmo, vazio é `DocumentoInvalido`) |

Peças sem teste próprio, cobertas junto de quem as torna observáveis (são só tipos):

| Peça sem teste próprio | Coberta junto de | Por quê |
|---|---|---|
| `EstadoDoAtraso`, `AtrasoCriado` | `criarAtrasoComDebounce` e as funções do atraso | interfaces; o estado é exercitado por cada função, e o par por quem a fábrica devolve |

### Ainda não existe

Registrado para quem mexer na camada não achar que foi esquecido:

- **Todo adaptador que importa `vscode` em execução**: `FonteDeDiagnosticosDoEditor`, o leitor e o escritor de
  configuração (o escritor é o único `catch` que converte a rejeição do editor em `ConfiguracaoRecusadaPeloEditor`),
  `DesenhistaDeDecoracoesDoEditor` (dono dos tipos de decoração do editor), a notificação, o log em canal de saída e
  `protegerCallbackDoEditor`. Dependem da infraestrutura de integração (`teste/integracao/`), que também não existe.
- **`converterDiagnostico`**, que junta severidade, código, fonte, mensagem e as duas linhas num `Diagnostico`,
  devolvendo `Resultado` por causa de `lerLinha`: entra com `FonteDeDiagnosticosDoEditor`, onde se decide o que fazer
  com o diagnóstico cuja linha é inválida.
- **O `throttle` da rolagem** e a regra "problema corrigido some na hora, problema novo espera o atraso": o atraso trata
  todos os eventos igual, e separar os dois é decisão do caso de uso de atualização.
- **Comandos, observadores de evento, gutter, hover, barra de status e `CodeLens`**: fatias futuras.

## Evolução

| PR | Mudança no contrato desta camada |
|---|---|
| `#3` | Cria a camada, só com o que roda em Node: `atraso` (`criarAtrasoComDebounce`) e as conversões puras de `vscode/diagnosticos`. Nenhuma outra camada depende dela ainda. |
