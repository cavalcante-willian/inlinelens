[← Voltar: VSCODE.md](../runtime/VSCODE.md) · [Índice](../../PADRONIZACAO_INDEX.md) · [Próximo: ERROS.md →](ERROS.md)

# Testes — InlineLens

> **Nota sobre exemplos**: os trechos de código abaixo são ilustrativos —
> nomes de tipos e funções podem não coincidir exatamente com o que existirá
> no código real. Os nomes de scripts (`testar`, `testar:integracao`) são
> provisórios até serem definidos em [`BUILD.md`](BUILD.md).

## Sobre Este Documento

Define onde a cobertura de teste é prioridade máxima (o teste é o
contrato do comportamento), como testar
cada camada e o que cada nível de teste consegue — e não consegue — provar.
A localização dos arquivos está em
[`fundamentos/ESTRUTURA.md`](../fundamentos/ESTRUTURA.md): tudo vive em
`teste/`, ao lado de `src/`.

**Quando consultar**: ao escrever testes para qualquer mudança, e ao
decidir se uma mudança precisa de teste antes de ser aceita.

---

## Prioridade de Cobertura

1. **Seleção, ordenação e agrupamento de diagnósticos** — `dominio`. É o que
   decide *qual* problema aparece em cada linha. Um erro aqui não quebra
   nada visivelmente: a extensão mostra o aviso quando devia mostrar o erro,
   ou esconde um problema real. Testado com diagnósticos sintéticos,
   incluindo vários na mesma linha, severidades iguais e transmutadas.
2. **Formatação da mensagem inline** — `dominio`. Substituição de variáveis
   do modelo, remoção de variáveis ausentes junto com a pontuação que as
   cerca, truncamento, troca de quebras de linha. Casos de borda
   obrigatórios: mensagem contendo `$&`, `$'` e `$$` (sequências que
   `String.replace` interpreta), modelo vazio, diagnóstico sem fonte nem
   código.
3. **Alinhamento e coluna visual** — `dominio`. Tabulações, caracteres fora
   do plano básico (emoji, que ocupam duas unidades UTF-16), linha vazia e
   linha mais longa que a coluna de alinhamento.
4. **Regras de exclusão e transmutação** — `dominio`. Cada tipo de regra e a
   combinação entre elas; expressão regular inválida devolve falha tipada em
   vez de lançar; fonte ou código ausente no diagnóstico não faz o filtro
   passar por engano.
5. **Leitura e validação da configuração** — `dominio`. Toda função `ler...`
   é testada contra o que o usuário pode escrever de errado: tipo trocado,
   número negativo, texto onde se espera lista, `0` onde `0` é válido (e
   não "ausente").
6. **Coerência entre o manifesto e os tipos** — ver seção própria abaixo.
7. **Casos de uso de aplicação** — `aplicacao`. Testados com fakes das portas
   (`FonteDeDiagnosticosFake` alimentando diagnósticos pré-definidos), sem
   precisar do editor.
8. **Adaptadores** — `adaptadores`. Só testes de integração, dentro do editor
   real; a lógica que não depende da API do editor é extraída para fora do
   adaptador (função em `dominio` ou em arquivo próprio) e testada como
   unidade pura.
9. **Fluxo completo no editor** — `teste/integracao/`. Ativação da extensão,
   comandos registrados, recarga ao mudar a configuração, descarte de todos
   os recursos ao desativar.

---

## Ferramentas

| Nível | Ferramenta | Onde roda |
|---|---|---|
| `dominio`, `aplicacao` (unitário) | Vitest, com o provedor de cobertura V8 | Node puro — **sem o editor** |
| `adaptadores` e fluxo completo (integração) | `@vscode/test-cli`/`@vscode/test-electron` com Mocha | Dentro de uma instância real do editor |

**Por que dois executores, e nunca misturados.** O módulo `vscode` só existe
dentro do editor: um teste que o importe não roda em Node puro. Isso não é
um incômodo, é a razão de a arquitetura de camadas existir — como `dominio` e
`aplicacao` nunca importam `vscode` (ver `fundamentos/ESTRUTURA.md`), os
testes que cobrem a lógica do produto rodam em milissegundos, sem janela, sem
editor, sem rede. Os testes de integração rodam em outro executor
(o do próprio editor de teste), em `teste/integracao/`, isolados dos
unitários: nenhum arquivo é executado pelos dois.

**Nunca simular o módulo `vscode`.** Substituir a API do editor por um
dublê escrito à mão (`vi.mock('vscode')`) prova apenas que o dublê se comporta
como o autor do teste imagina — e o que importa em um adaptador é justamente
o comportamento real da API, que o autor não controla (ver
[`runtime/VSCODE.md`](../runtime/VSCODE.md)). O que toca a API é testado
contra a API de verdade, em `teste/integracao/`.

Teste de integração roda em uma instância do editor com diretório de dados
próprio (`.vscode-test/`, ignorado pelo controle de versão), sem as extensões
instaladas do desenvolvedor — uma alteração de configuração feita pelo teste
nunca vaza para o editor real de quem desenvolve. Em Linux sem tela, exige um
servidor gráfico virtual (ver [`CICD.md`](CICD.md)).

---

## Como Escrever um Teste

- **Nome em português, descrevendo o comportamento**, não o método:
  `it('expande a tabulação até o próximo múltiplo da largura')`, não
  `it('testa calcularColunaVisual')`. O `describe` leva o nome do item
  testado.
- **TSDoc em todo bloco de teste, e não só no topo.** O código de teste também é lido e mantido por outras pessoas, por
  muito tempo, e um arquivo grande com um único comentário no topo não ajuda quem chega ao meio dele. Levam TSDoc o
  `describe` (o que o arquivo ou o grupo verifica), cada `it` e `it.each` (o comportamento e **por que aquele caso
  existe**: a regra que protege, o defeito que evita, o limite que testa) e cada declaração de topo do arquivo
  (constante de apoio, função auxiliar, tipo). Não basta repetir o título do teste com outras palavras. `@param` e
  `@returns` não são exigidos. O ESLint exige a presença (`jsdoc/require-jsdoc`).
- **Casos em tabela, não em laço.** Vários exemplos do mesmo comportamento
  usam `it.each` com uma lista de objetos — é o mapeamento estático de
  [`CONDICIONAIS.md`](../codigo/CONDICIONAIS.md) aplicado a teste. Um teste
  não contém `if`, `switch` nem laço: se precisa de lógica para decidir o
  que verificar, são dois testes.
- **Dublês de porta, não simulações de módulo.** Dublê de teste é um objeto
  que implementa a porta, nunca uma substituição de módulo do próprio projeto
  (`vi.mock`). Para conferir só **o que a aplicação pede** a uma porta, o
  dublê é um `vi.fn` tipado pela própria interface, no próprio teste
  (`vi.fn<RegistradorDeInfo['info']>()`, entregue num objeto literal
  `{ info }`): se a porta mudar de assinatura, o teste deixa de compilar. Um
  fake com comportamento (`FonteDeDiagnosticosFake`, em `teste/fakes/`) só
  nasce quando dois testes precisam da mesma implementação.
- **O caso de uso é uma função: o teste monta o objeto de dependências.** Uma
  função `preparar` no topo do arquivo cria as portas espiãs e as memórias
  (`new Map()`, uma por teste, sem lixo do teste anterior) e devolve o que o
  caso precisa. Estado compartilhado entre dois comportamentos se testa pelo
  dado: o teste de `esquecer...` confere a memória, e o de `filtrar...` confere
  a lista devolvida.
- **Tempo é falso, e controlado.** Atraso e `debounce` são testados com
  temporizadores falsos do executor (avanço explícito do relógio), nunca com
  espera real (`await new Promise(r => setTimeout(r, 500))`) — esperar de
  verdade torna a suíte lenta e instável.
- **Uma verificação por comportamento.** Várias asserções são aceitáveis
  quando descrevem o mesmo resultado; dois comportamentos distintos são dois
  testes.
- **`as` só para fabricar entrada inválida de propósito** (ex.:
  `'invalida' as never`, para exercitar o ramo defensivo de
  `garantirExaustivo`) — nunca para fazer um tipo compilar. É a única
  exceção, em arquivo de teste, à proibição de `as` em
  [`TYPESCRIPT.md`](../codigo/TYPESCRIPT.md).
- **Teste ignorado não existe.** `it.skip`, `it.todo` e `xit` não entram no
  merge; um teste quebrado é corrigido ou removido deliberadamente, com
  justificativa no commit que o remove (ver [`CICD.md`](CICD.md)).

```typescript
// teste/unitario/dominio/alinhamento/calcularColunaVisual.teste.ts
import { describe, expect, it } from 'vitest';

import { calcularColunaVisual } from '@/dominio/alinhamento/calcularColunaVisual';

/** Verifica a coluna visual de um texto: tabulação expandida até o próximo múltiplo da largura. */
describe('calcularColunaVisual', () => {
	/**
	 * A tabulação não ocupa uma célula: avança até o próximo múltiplo da largura, então ocupa de uma a `largura`
	 * células conforme a coluna em que cai.
	 */
	it.each([
		{ texto: 'foo', largura: 4, esperado: 3 },
		{ texto: '\tfoo', largura: 4, esperado: 7 },
		{ texto: 'a\tb', largura: 4, esperado: 5 },
	])(
		'expande a tabulação até o próximo múltiplo da largura: "$texto" com largura $largura ocupa $esperado colunas',
		({ texto, largura, esperado }) => {
			expect(calcularColunaVisual(texto, largura)).toBe(esperado);
		},
	);
});
```

```typescript
// teste/unitario/aplicacao/atualizacao_decoracoes/atualizarDecoracoes.teste.ts
/** Verifica `atualizarDecoracoes`: respeita as regras de exclusão e só desenha quando algo mudou. */
describe('atualizarDecoracoes', () => {
	/** O diagnóstico que uma regra de exclusão esconde nunca chega a ser desenhado. */
	it('não desenha o diagnóstico que uma regra de exclusão esconde', () => {
		const { atualizar, desenhar } = preparar(() => [construirDiagnostico({ fonte: 'eslint' })]);

		atualizar(carregar(0, [new ExclusaoPorFonte('eslint')]));

		expect(desenhar).not.toHaveBeenCalled();
	});

	/** Atualizar de novo com os mesmos diagnósticos não gera chamada: o editor já tem o que precisa. */
	it('não redesenha quando os diagnósticos não mudaram', () => {
		const { atualizar, desenhar } = preparar(() => [construirDiagnostico({ mensagem: 'sem uso' })]);

		atualizar();
		atualizar();

		expect(desenhar).toHaveBeenCalledTimes(1);
	});
});
```

---

## Limite de Cobertura

`dominio` e `aplicacao`, e as partes puras de `adaptadores` (ver abaixo), têm
um gate de cobertura obrigatório via Vitest (provedor V8), ligado ao `./push`
e ao CI, com limite mínimo de **100%** em **linhas, ramos, funções e
instruções**:

```typescript
// vitest.config.mts — ilustrativo
coverage: {
	provider: 'v8',
	include: ['src/dominio/**', 'src/aplicacao/**'],
	thresholds: { lines: 100, branches: 100, functions: 100, statements: 100 },
},
```

Diferente de `adaptadores` (que toca a API do editor e só é exercitado por
integração — ver prioridade acima), `dominio` e `aplicacao` são TypeScript
puro: toda linha é alcançável por teste de unidade em Node, sem exceção
estrutural que justifique uma margem abaixo de 100% — inclusive o ramo de
falha de cada função `ler...` (ver [`codigo/VALORES.md`](../codigo/VALORES.md)).
Uma linha não coberta aqui é sinal de código morto ou de um caso de erro não
testado, nunca de uma limitação genuína da plataforma.

`adaptadores` não tem gate numérico para o que importa `vscode` em execução:
a cobertura de código dentro do editor mede o que foi *executado*, não o que
foi *verificado*, e um número ali incentivaria testes que passam por uma linha
sem provar nada sobre ela.

**A exceção, decidida em 2026-12-09:** as peças de `adaptadores` que rodam em
Node, sem o editor, entram no gate de 100%. É o que não importa `vscode` em
execução (`import type` é apagado): os atrasos de `adaptadores/atraso/` e as
conversões puras da fronteira de `adaptadores/vscode/diagnosticos/` (sete
arquivos, incluindo `converterDiagnostico` e `listarDiagnosticosConvertidos`,
que recebem o diagnóstico por estrutura e não por classe), mais
`vscode/configuracao/acrescentarRegraNaListaDeExclusao` e
`vscode/configuracao/descreverCausaDaRecusa`,
`vscode/configuracao/lerFontesGravadasPeloUsuario`,
`vscode/cursor/lerPosicaoDoCursor`, as sete de
`vscode/decoracao` (que recebem o editor e o intervalo por estrutura), as duas
de `vscode/notificacao` (que recebem a janela por estrutura), as oito de
`vscode/log` (que recebem o canal por estrutura),
`vscode/eventos/listarDocumentosDoEvento`,
`vscode/fronteira/protegerCallbackDoEditor`,
`vscode/visibilidade/reunirAreaVisivel` e as duas peças puras de
`composicao/` (`atualizarDocumentosVisiveis`, `criarReiniciavel`,
`juntarDescartaveis`, `reagirAEditoresVisiveis` e
`reagirAoFechamentoDoDocumento`). O
argumento acima não vale para elas, porque o teste roda em Node e prova o
comportamento, e sem o gate uma peça pura perderia cobertura sem ninguém
notar. A lista está em `vitest.config.mts`, por nome de arquivo: um arquivo
puro novo de adaptador entra nela, e um que importa `vscode` em execução nunca
entra.

**Nunca comentários de exclusão de cobertura** (`/* v8 ignore */` e
semelhantes). Se uma linha parece "não cobrível", é código morto (remover) ou
um ramo que precisa de um teste que o provoque.

Revisar esse número é uma decisão nova, registrada aqui — nunca um ajuste
silencioso na configuração para fazer um PR específico passar.

---

## Dados de Teste, Não o Editor Real em Teste Unitário

Teste unitário nunca depende do editor — usa diagnósticos sintéticos
fabricados por um construtor em `teste/fixtures/`, com valores padrão
válidos e só os campos relevantes ao teste sobrescritos:

```typescript
// teste/fixtures/diagnostico/construirDiagnostico.ts
export function construirDiagnostico(sobrescritas: Partial<Diagnostico> = {}): Diagnostico {
	return {
		linhaInicial: linhaDe(0), // `Linha` fabricada pelo caminho de produção (lerLinha), sem `as`
		linhaFinal: linhaDe(0),
		severidade: 'erro',
		mensagem: 'mensagem',
		...sobrescritas,
	};
}
```

Documentos de exemplo para alinhamento e formatação são **texto escrito no
próprio teste**, com os casos de borda explícitos (tabulação, emoji, linha
vazia, linha só com espaços). Isso torna a suíte determinística e executável
em CI sem dependência externa.

---

## Coerência Entre o Manifesto e os Tipos

As opções de configuração existem em dois lugares (ver
[`fundamentos/ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)): o manifesto
(`package.json`) e os tipos de `dominio/configuracao/`. O domínio exporta
`CONFIGURACAO_PADRAO` (um objeto do tipo `ConfiguracaoDaExtensao`), o que
dá ao teste uma representação **em tempo de execução** das chaves e dos
valores padrão — os tipos sozinhos não existem em execução.

O teste `teste/unitario/coerencia/CoerenciaDoManifesto.teste.ts` verifica,
lendo `package.json`:

- toda opção declarada no manifesto existe em `CONFIGURACAO_PADRAO`, e o
  contrário;
- o valor padrão do manifesto é igual ao de `CONFIGURACAO_PADRAO`;
- `lerConfiguracaoDaExtensao` aceita os valores padrão do manifesto sem
  nenhum erro na lista devolvida (os padrões são, eles mesmos, entradas válidas);
- o `type` declarado combina com o padrão, e toda opção tem descrição;
- cada opção com `minimum` é aceita no mínimo e recusada logo abaixo, **pelo
  domínio**: o limite do manifesto e o do `ler...` são o mesmo;
- as opções que `restrictedConfigurations` restringe em espaço de trabalho não
  confiável são exatamente as de expressão regular e de padrão de arquivo, e
  todas existem no manifesto.

Esse é o teste que falha quando alguém acrescenta uma opção a um lado e
esquece o outro. As peças de apoio, que leem o manifesto e achatam ou
aninham a configuração, ficam em `teste/fixtures/manifesto/`. Confirmado por
mutação: trocar um padrão, ou o nome de uma chave, só no manifesto faz o teste
falhar.

---

## Coerência dos Catálogos de Tradução

Os catálogos de `catalogos/{fonte}/` (hoje `typescript/original.json` e
`typescript/pt-br.json`) são **gerados** a partir das tabelas do compilador
instalado, e `teste/unitario/coerencia/CatalogoDeTraducaoDoTypescript.teste.ts`
os confere. O teste usa `toMatchFileSnapshot` do Vitest, e por isso é ao mesmo
tempo o gerador e o verificador:

- `pnpm run gerar:traducao` roda o teste com `--update` e **escreve** os
  arquivos; é o que se faz ao atualizar o `typescript`;
- sem `--update` (a CI, o `pnpm test`), o teste **falha** quando um arquivo
  difere do que o compilador instalado produz, e a mensagem mostra a linha que
  divergiu. Confirmado por mutação: estragar uma entrada de `pt-br.json` faz o
  teste falhar, e o gerador a restaura;
- toda tradução tem o modelo em inglês correspondente, e quase todo modelo do
  compilador tem tradução;
- com o código do diagnóstico, o tradutor traduz **cada** modelo do compilador
  exatamente como a tabela oficial, com argumentos de amostra (2127 de 2127);
- sem o código, a busca só pelo texto **nunca** traduz errado: ou acha a
  tradução do modelo certo, ou deixa o texto como veio. Acha a tradução da
  grande maioria (mais de 95%), e o resto é o ambíguo;
- duas mensagens encadeadas reais de tipos incompatíveis saem traduzidas em
  todas as linhas, e um nome com `$&` é copiado como está.

As peças que leem o compilador (`lerModelosOriginaisDoTypescript`,
`lerModelosTraduzidosDoTypescript`, `serializarModelos`) ficam em
`teste/fixtures/traducao/`. Os arquivos gerados ficam fora do Prettier e do
`editorconfig-checker` (as mensagens passam de 120 colunas) e levam
`linguist-generated`.

---

## O Que a Integração Cobre — e o Que Não Consegue

O que `teste/integracao/` verifica, dentro do editor real:

- a extensão ativa sem erro e registra os comandos declarados no manifesto;
- cada comando, ao ser executado, produz o efeito observável (ex.: o comando
  de navegação move a seleção para o diagnóstico seguinte);
- mudar a configuração dispara a recarga, e o adaptador de configuração lê o
  valor novo;
- ao desativar, todo `Disposable` registrado é descartado (nenhum observador
  continua vivo).

O que **não** é possível verificar por integração: **o que foi desenhado
no editor.** A API do editor aceita decorações (`setDecorations`), mas não as
devolve para leitura — não existe como perguntar "que texto aparece no fim
desta linha". Por isso a correção do que *deveria* ser desenhado é provada na
fronteira da porta, com `DesenhistaDeDecoracoesFake` (teste unitário de
`aplicacao`), e a integração prova só que a ligação entre as peças existe e
não lança. O desenho em si, na tela, só se confirma olhando — um item do
checklist manual de PR (ver [`runtime/COMMITS.md`](../runtime/COMMITS.md)),
nunca um teste que finge verificá-lo.

---

## Testes de Caracterização da API

Uma categoria à parte dentro de `teste/integracao/suite/api/`: **não testam
o código do produto** — fixam o que o **editor faz**. Cada teste leva o nome
de uma linha do catálogo de [`runtime/VSCODE.md`](../runtime/VSCODE.md), e a
linha só muda de status na mesma mudança que o acrescenta.

- Rodam em uma **extensão mínima** (`teste/integracao/extensao_minima/`), sem
  nenhum código do produto, na versão mínima e na estável do editor.
- Publicam **diagnósticos sintéticos** por conta própria
  (`languages.createDiagnosticCollection`) — não dependem de servidor de
  linguagem.
- **Afirmam só o contratual** (o que a documentação da API promete, ou o que
  o produto precisa que seja verdade). O que é **observado mas não contratual**
  (ex.: se duas referências de `Uri` são idênticas, algo que mudou entre
  versões) é só **registrado** por `registrarObservacao`, para comparar
  versões — nunca afirmado, para um teste não congelar um acidente.
- O que a API **não deixa observar** (as decorações aplicadas, o estilo
  gerado no renderizador) não tem teste: fica como "Documentado" ou "A
  confirmar" no catálogo, nunca como um teste que finge verificar.
- O executor recebe a versão do editor como argumento (`1.142.0`, `stable`) e,
  se a versão pedida for exata, o próprio teste confere que rodou nela.

---

## Checklist de Testes

- [ ] Toda mudança em `dominio`/`aplicacao` tem teste unitário em `teste/unitario/`, no caminho que espelha `src/`?
- [ ] Casos de borda do assunto cobertos (tabulação, emoji, `$&`, regex inválida, `0` válido, lista vazia)?
- [ ] Nenhum `vi.mock('vscode')` nem substituição de módulo do próprio projeto — só fakes de porta?
- [ ] Atraso/`debounce` testados com relógio falso, nunca com espera real?
- [ ] Cada `describe`, `it`, `it.each` e declaração de topo do teste tem TSDoc com o caso e o motivo dele?
- [ ] Nenhum `it.skip`, `it.todo` ou comentário de exclusão de cobertura?
- [ ] Cobertura de `dominio` e `aplicacao` em 100% (linhas, ramos, funções, instruções)?
- [ ] Opção de configuração nova está no manifesto **e** em `CONFIGURACAO_PADRAO` com o mesmo valor?
- [ ] Lógica extraída de adaptador para função pura testável sempre que não depende da API do editor?
- [ ] O que depende do comportamento real da API do editor está em `teste/integracao/`?
- [ ] Comportamento novo descoberto da API virou teste de caracterização e linha do catálogo na mesma mudança?
- [ ] O teste de caracterização afirma só o contratual e apenas **registra** o que é não contratual?

---

**Próximo:** [Erros →](ERROS.md)
