[← Voltar: CONCORRENCIA.md](CONCORRENCIA.md) · [Índice](../../PADRONIZACAO_INDEX.md) · [Próximo: TESTES.md
→](../qualidade/TESTES.md)

# Particularidades da Plataforma VS Code — InlineLens

> **Nota sobre exemplos**: os trechos abaixo são ilustrativos — a regra
> normativa é o texto conceitual, não os nomes exatos de classe/API
> citados, que podem mudar entre versões do editor.

## Sobre Este Documento

A extensão usa **só API pública e documentada** do editor: nenhuma API
proposta, nenhum acesso a objeto interno. Ainda assim, a plataforma tem
comportamento que **não está óbvio na assinatura** de um método e que só se
descobre usando — e a extensão roda em ambientes que variam (computador,
navegador, máquina remota) e em versões do editor que mudam.

Este documento formaliza como o projeto se protege dessa variação: o que é
arriscado e por quê, as mitigações estruturais, e um **catálogo vivo** do
comportamento da API que já foi descoberto, para que uma investigação futura
não comece do zero.

**Quando consultar:**

- Ao usar uma API do editor pela primeira vez, ou de um jeito novo
- Ao investigar um comportamento que só acontece em um ambiente ou versão
- Ao propor subir a versão mínima do editor
- Antes de adotar uma API recém-lançada

---

## O Problema, em Termos Concretos

Três fontes de risco real:

1. **Ambiente de execução.** O código roda no processo **compartilhado com
   todas as outras extensões** (ver
   [`CONCORRENCIA.md`](CONCORRENCIA.md) e
   [`qualidade/PERFORMANCE.md`](../qualidade/PERFORMANCE.md)). Pode rodar no
   computador do usuário, no navegador (sem as APIs do Node) ou em uma máquina
   remota, onde parte do editor fica de um lado e a extensão do outro — o
   manifesto declara onde ela pode executar. E existe o modo de **espaço de
   trabalho não confiável**, em que parte da configuração não deve ser
   obedecida (ver [`qualidade/SEGURANCA.md`](../qualidade/SEGURANCA.md)).
2. **Comportamento de API não óbvio.** O que o método faz além do que o nome
   promete: `setDecorations` **substitui** o conjunto inteiro em vez de
   acrescentar; um tipo de decoração criado **não é liberado sozinho**; cada
   combinação distinta de opções de instância cria um estilo no
   renderizador; o evento de diagnóstico entrega instâncias **novas** de
   `Uri` a cada vez; o campo `code` de um diagnóstico pode ser texto, número
   ou objeto. Nenhuma dessas coisas é um defeito — mas todas viram defeito se
   o código assumir o contrário.
3. **Evolução da API e do editor.** A versão mínima suportada, os tipos que
   a descrevem, comandos internos do editor cujo identificador **não tem
   garantia de estabilidade**, e APIs novas que surgem e tentam o projeto a
   subir o mínimo.

Nenhuma dessas é instabilidade de uma API privada — mas todas têm
comportamento que só se confirma **testando no editor real**, nunca
assumindo pela documentação isolada.

---

## Mitigação 1 — Compatibilidade Pelo Mínimo, Não Por Código

A extensão **não mantém código para versões antigas do editor**. Quem resolve
a compatibilidade é o próprio editor, com a loja de extensões: cada versão da
extensão declara em `engines.vscode` a versão mínima do editor com a qual
funciona, e o editor instala a **versão mais recente da extensão compatível
com ele**. Conferido no código do editor (1.142.0): o cliente filtra cada
versão candidata da extensão pelo campo `engine` contra a versão do produto
(`isEngineValid`) e pede à galeria a extensão compatível
(`getCompatibleExtension`, com `compatible: true` e a `productVersion`).

Consequências, todas deliberadas:

- **Subir o mínimo é o mecanismo de compatibilidade.** Para usar uma API nova,
  ou quando uma API usada **mudou de forma**, `engines.vscode` sobe para a
  versão que trouxe a API (ou a forma nova). Editores novos recebem a
  extensão nova; editores anteriores continuam com a versão anterior, que
  funciona com a forma anterior. Nenhum código serve às duas formas.
- **As versões anteriores permanecem publicadas**, na loja de extensões e como
  releases no repositório — nunca são despublicadas: o editor precisa delas
  para servir a compatível, e são também o registro histórico do projeto.
- **`engines.vscode` diz a verdade**: nunca promete uma versão que não foi
  testada, e **nunca é menor que o do lançamento anterior**. O valor depende
  do tipo de lançamento:
  - **por impacto** (uma versão do editor exigiu mudança): o **mínimo
    técnico**, isto é, a versão que trouxe a API ou a forma nova de que a
    extensão passa a depender;
  - **cumulativo** (o prazo de 3 meses venceu): a **versão estável atual** do
    editor;
  - **de segurança**: mantém o mínimo do lançamento anterior.
- **`@types/vscode` acompanha esse mínimo**: a maior versão de tipos
  **publicada** que não passe dele (os tipos não existem para toda versão do
  editor; ver [`qualidade/BUILD.md`](../qualidade/BUILD.md#alvo-de-plataforma)).
- **Nenhuma verificação de versão do editor no código** (`if (versão < ...)`) —
  proibida (ver [`codigo/CONDICIONAIS.md`](../codigo/CONDICIONAIS.md)).

**O que o mecanismo não resolve:**

- `engines` é **só um mínimo**, não há máximo: não dá para impedir que uma
  versão da extensão rode em um editor **novo** que a quebra. Entre o
  lançamento do editor e a nossa correção, quem já o tem fica com a extensão
  quebrada até atualizar. É o que o radar reduz: detecta em até um dia.
- **Sem backport, inclusive de segurança.** A linha anterior não recebe
  correções nem recursos: quem está num editor abaixo do mínimo permanece com
  o que a sua versão da extensão já tem, e recebe a correção ao atualizar o
  editor. Manter o editor atualizado é responsabilidade de quem o usa — não há
  motivo técnico para ficar atrás, e a extensão não carrega código para
  compensar isso.
- Quem **desliga a atualização automática** das extensões permanece na versão
  que tinha.

### Escopo

O alvo é o **VS Code oficial, na versão estável**. Forks e derivados do editor
não são alvo: não são testados, e defeito específico deles não é corrigido.

### Período de cobertura

Substitui a ideia de "janela de suporte" por código: é o período em que uma
versão da extensão **promete ser testada e corrigida** para o editor. Vai do
**mínimo daquele lançamento** em diante, e termina no lançamento seguinte —
que, havendo correções pendentes, acontece em no máximo 3 meses, levando o
mínimo à estável da época. Na prática, o período coberto por uma versão da
extensão é o seu tempo de vida, e nunca passa de cerca de 3 meses de versões
do editor.

A integração roda no **mínimo do lançamento** e na **estável mais recente**.
Quem está abaixo do mínimo recebe a versão anterior da extensão; nada é
testado nem corrigido para ela.

### Cadência de correções

Os lançamentos **acompanham o editor**: uma correção entra no próximo
lançamento que já acontece por motivo de uma versão do editor (uma `impacto`
do radar, ou o mínimo que precisa subir). Defeitos e pendências em geral
seguem a mesma lógica — não motivam lançamento por conta própria.

**Mas há um prazo máximo.** Uma versão do editor que exija lançamento pode
demorar mais que o período de cobertura (a maioria das versões não toca no que
a extensão usa), e defeitos não esperam indefinidamente. Havendo correções
pendentes, o intervalo desde o último lançamento **não passa de 3 meses**: ao
fim dele, as correções acumuladas saem em um lançamento próprio — o
**lançamento cumulativo**, que leva o mínimo à **versão estável atual** do
editor. Sem correções
pendentes, não há lançamento.

**A exceção é segurança.** Uma correção de segurança sai a qualquer momento,
sem esperar mudança no editor nem o prazo acima (ver [`qualidade/SEGURANCA.md`](../qualidade/SEGURANCA.md)).

### Exceção: adaptador de compatibilidade

Só quando se quer um recurso de uma API nova **sem subir o mínimo**. Uma
porta em `aplicacao/portas/` com dois adaptadores em
`adaptadores/vscode/compatibilidade/{capacidade}/` — um para a forma atual,
outro para a anterior —, escolhidos **uma única vez** na composição, por
**presença do recurso** (nunca por número de versão), com os tipos da API
nova declarados localmente (os tipos do projeto ficam no mínimo). Cada
adaptador leva a etiqueta `@removerQuando <versão>`, e o CI falha quando
`engines.vscode` a alcança; no máximo um par por capacidade. A pasta só passa
a existir quando o primeiro caso real aparecer.

---

## Mitigação 2 — Isolamento Arquitetural Completo

Toda chamada à API do editor vive exclusivamente em
`adaptadores/vscode/` (e na composição, que só constrói). Nem `dominio` nem
`aplicacao` importam `vscode` — o lint falha se importarem (ver
[`fundamentos/ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)). Na fronteira, os
tipos do editor são **convertidos** em tipos próprios, uma vez:

| Do editor | Para o domínio | Onde |
|---|---|---|
| `Uri` | `string` normalizada | `normalizarDocumento` |
| `DiagnosticSeverity` (enum numérico) | `Severidade` (união de textos) | `converterSeveridade` |
| `Diagnostic` | `Diagnostico` (formato próprio, `code` já como `string \| undefined`) | `FonteDeDiagnosticosDoEditor` |
| `Position.line` | `Linha` (marca, base zero) | `lerLinha` |
| Valor bruto de configuração | `unknown`, depois tipo próprio | `LeitorDeConfiguracaoDoEditor` + `ler...` |

**Por quê**: se o comportamento do editor mudar (um campo novo, um valor que
passa a vir `undefined`), o ponto de mudança é sempre o mesmo pacote
conhecido — nunca espalhado por lógica que não deveria saber como o editor
representa um diagnóstico.

**Identificadores de comandos embutidos do editor** (abrir a visão de
problemas, mostrar a correção rápida) são, para este fim, **API sem
garantia de estabilidade**: ficam como constantes em **um único arquivo** de
`adaptadores/vscode/`, e cada uma é exercitada por teste de integração nas
duas versões do editor (ver [`qualidade/CICD.md`](../qualidade/CICD.md)). Um
identificador que deixa de existir vira falha de teste, não um botão que não
faz nada em silêncio.

---

## Mitigação 3 — Fail-Fast Diagnosticável, Nunca Captura Genérica

Toda falha de uma chamada à API vira uma **variante específica** de erro
(ver [`qualidade/ERROS.md`](../qualidade/ERROS.md)) ou, para um defeito, um
`Error` com mensagem diagnosticável — nunca um `catch` genérico que trata
"o editor recusou escrever a configuração" da mesma forma que "o documento
foi fechado no meio da operação". Todo callback que o editor chama passa por
`protegerCallbackDoEditor`, que registra a causa original.

Uma resposta da API com formato inesperado (um `code` que não é texto, número
nem objeto reconhecível) é tratada na **conversão da fronteira**, com um
valor seguro definido (o código é considerado ausente) — não propagada como
`unknown` para dentro da aplicação.

---

## Mitigação 4 — Ativação Barata e Ambiente Declarado

- **Ativação só compõe e registra** (ver
  [`qualidade/PERFORMANCE.md`](../qualidade/PERFORMANCE.md)): nenhuma leitura
  de documento ou de diagnóstico durante a ativação; a primeira atualização
  responde a um evento ou a um editor visível.
- **Onde a extensão pode executar é uma decisão do manifesto**, não um
  acidente. Se um recurso exige uma capacidade que um ambiente não tem
  (arquivos locais na versão web), o recurso se **degrada de forma
  declarada** — a opção correspondente é ignorada com aviso — em vez de
  falhar com um erro opaco.
- **Código que não usa API do Node** é a regra (ver
  [`qualidade/SEGURANCA.md`](../qualidade/SEGURANCA.md)): é o que permite um
  único código para os dois destinos de empacotamento.

---

## Mitigação 5 — Configuração: Escopos, Gravação e Reação a Mudança

A API de configuração entrega o valor **já resolvido** entre os escopos
(usuário, espaço de trabalho, pasta), com o tipo que **quem chama diz** que é
— daí o `unknown` na borda (ver [`qualidade/VALIDACAO.md`](../qualidade/VALIDACAO.md)).

- **Gravar é sempre no escopo do usuário** (global), nunca no do espaço de
  trabalho (ver [`SEGURANCA.md`](../qualidade/SEGURANCA.md)).
- **Reagir a mudança** só quando a mudança afeta uma chave que a extensão usa
  (o evento traz um filtro por prefixo): recarregar tudo a cada mudança de
  qualquer configuração do editor desperdiçaria trabalho.
- **Configurações do próprio editor** que a extensão lê (por exemplo, a
  visibilidade global de problemas, o tamanho de fonte do editor) fazem parte
  da superfície de API que pode mudar entre versões — entram no catálogo e
  são lidas pelo mesmo adaptador de configuração, com o mesmo tratamento de
  `unknown`.

---

## Mitigação 6 — Identidade e Posição: Nunca Comparar por Referência

- **`Uri`, `Range`, `Position` são comparados pelo método próprio ou pela
  forma textual**, nunca com `===` (ver
  [`codigo/TYPESCRIPT.md`](../codigo/TYPESCRIPT.md)).
- **Linha é base zero**, e a conversão para exibição acontece em um só lugar
  (ver [`codigo/VALORES.md`](../codigo/VALORES.md)).
- **Posição em uma linha é medida em unidades UTF-16**: um caractere fora do
  plano básico (emoji) ocupa duas. O cálculo de coluna visual considera isso
  e a tabulação (ver `calcularColunaVisual`).

---

## Catálogo de Comportamento Conhecido da API

Tabela viva — toda descoberta nova sobre o comportamento do editor é
adicionada aqui **na mesma mudança que a trata**, nunca depois. Registra
**comportamento de API pública** (e de comando embutido), para que a
investigação seguinte não repita a descoberta.

**Última verificação:** versões **1.142.0** (mínima) e **1.149.1** (estável
mais recente), editor de computador, em Linux. Os testes citados são os de
caracterização de `teste/integracao/suite/api/` (ver
[`qualidade/TESTES.md`](../qualidade/TESTES.md)).

**Testes deste repositório:** todos os citados na tabela existem em
`teste/integracao/suite/api/` e passam nas duas versões acima (com o
`AmbienteDoEditor`, que confere que o executor subiu a versão pedida). As
linhas **A confirmar** e **Documentado** não têm teste, e dizem isso. Uma
linha só passa a valer como verificada na mesma mudança que acrescenta o
teste dela.

**Status:**

- **Confirmado** — o teste de caracterização citado passa nas duas versões.
- **Observado** — fato registrado pelo teste, mas **não contratual**: nunca é
  afirmado, só comparado entre versões.
- **Documentado** — descrito pela documentação da API, mas **não é
  observável** por teste.
- **A confirmar** — ainda sem teste ou observação que o comprove (inspeção
  manual do editor, ou um teste futuro).

| Situação | Mitigação aplicada | Status e teste |
|---|---|---|
| A `Uri` entregue pelo evento de diagnósticos tem a mesma forma textual da `Uri` do documento — mas a **referência** pode ou não ser a mesma: não era diferente na 1.107.0 (abaixo do mínimo), e é diferente na 1.142.0 e na 1.149.0 | Documento identificado por `string` normalizada; nunca comparar por `===` | **Confirmado** (forma textual) · **Observado** (referência) — `UriDoEvento` |
| O `Diagnostic` lido por `getDiagnostics` foi, nas duas versões, **o mesmo objeto** que foi publicado (dentro do mesmo processo do editor) | Não assumir identidade nem cópia: o domínio recebe o formato próprio, nunca o objeto do editor | **Observado** — `UriDoEvento` |
| `Position.character` conta unidades UTF-16: a linha `😀a` tem 3 unidades e 2 pontos de código; um intervalo de 0 a 2 contém o emoji inteiro | O cálculo de coluna trata pares substitutos como duas unidades | **Confirmado** — `PosicaoEmUtf16` |
| `validatePosition` no meio de um par substituto **não** ajusta a posição (devolve a mesma) | O código nunca monta posição no meio de um par | **Observado** — `PosicaoEmUtf16` |
| `Diagnostic.code` pode ser texto, número ou objeto `{ value, target }` (com `target` sendo `Uri`); ausente é `undefined` | `FonteDeDiagnosticosDoEditor` normaliza para `string \| undefined` | **Confirmado** — `CodigoDoDiagnostico` |
| `TextEditor.viewColumn` é a primeira coluna em um editor normal e é `undefined` nos **dois lados** de um editor de diferenças | A opção de habilitar em visão de diferenças decide se o editor é ignorado | **Confirmado** — `ColunaDoEditor` |
| Células de notebook têm `Uri` de esquema `vscode-notebook-cell`, aparecem em `window.visibleTextEditors`, e publicar ou limpar diagnósticos de uma célula dispara o evento | Havendo célula de notebook visível, **todos** os editores visíveis são reavaliados a cada mudança | **Confirmado** — `Notebook` |
| O diagnóstico de uma célula depender de **outra** célula (um servidor de linguagem real) | Sem mitigação conhecida além da reavaliação acima | **A confirmar** — exige um servidor de linguagem de verdade; o teste só prova que a API entrega os eventos |
| Quando um de dois provedores limpa (`clear`) ou é descartado (`dispose`) na mesma `Uri`, **há evento**, e os diagnósticos do outro permanecem | Reavaliar o editor a cada evento de diagnóstico dele | **Confirmado** — `DoisProvedoresNaMesmaUri` |
| Diagnósticos de **tarefas** (problem matcher) que somem sem evento perceptível | Sem mitigação conhecida | **A confirmar** — não testado: o mecanismo difere de uma coleção criada pela extensão |
| O argumento de um link de comando clicado no editor chega como **objeto novo**, com o mesmo conteúdo (ida e volta por JSON). Acionar um `command:` por `env.openExternal` **não** funciona: rejeita com `Invalid scheme 'command'` e não chama o comando | Tratado como `unknown` e validado (ver `VALIDACAO.md`) | **Confirmado** (argumento do link clicado) · **Observado** (`openExternal`) — `ArgumentoDeLinkDeComando` |
| Os valores numéricos de `DiagnosticSeverity` são 0 (erro), 1 (aviso), 2 (informação) e 3 (dica) | `converterSeveridade` assume esses números sem importar `vscode`; severidade desconhecida vira informação | **Confirmado** — `SeveridadeDoDiagnostico` |
| `workspace.getConfiguration().get(secao)` entrega as opções da seção como **grupos aninhados** (uma chave com pontos vira um grupo), já resolvidas entre os escopos e com os padrões do manifesto; uma gravação no escopo do usuário aparece na leitura seguinte; uma seção sem nenhuma opção registrada é `undefined` | `criarLeitorDeConfiguracaoDoEditor` lê a subárvore por `get`, como `unknown`, a cada chamada; o domínio valida | **Confirmado** — `Configuracao` e `LeitorDeConfiguracaoDoEditor` |
| O objeto de `getConfiguration(secao)` mistura as opções com os métodos `has`, `get`, `update` e `inspect` | O leitor não repassa esse objeto | **Observado** — `Configuracao` |
| Gravar uma opção que nenhum manifesto registra **rejeita** a promessa de `update`; já gravar um valor de outro tipo que o do manifesto (texto onde se pede número) é **aceito** pelo editor | A validação do tipo é do domínio, e `criarEscritorDeConfiguracaoDoEditor` converte a rejeição da gravação em `ConfiguracaoRecusadaPeloEditor`, com a mensagem do editor em texto | **Confirmado** — `Configuracao` (rejeição), `LeitorDeConfiguracaoDoEditor` (texto aceito) e `EscritorDeConfiguracaoDoEditor` (conversão) |
| `inspect(opcao).globalValue` devolve o valor gravado no **escopo do usuário**, sem a mescla com os outros escopos, e `undefined` quando o usuário não gravou nada | O escritor relê a lista por aí, a cada operação, e grava só no escopo do usuário: gravar o valor resolvido copiaria para ele o que veio do espaço de trabalho | **Confirmado** — `EscritorDeConfiguracaoDoEditor` (só o escopo do usuário; o de espaço de trabalho não foi exercitado) |
| Os identificadores de comandos embutidos usados (correção rápida, visão de problemas, marcador anterior/próximo/em arquivos, foco do grupo de editores, `vscode.open`, `vscode.diff`) existem na lista pública. Sem garantia de estabilidade futura | Constantes em um arquivo; o teste falha se um sumir | **Confirmado** — `ComandosEmbutidos` |
| O editor **não oferece nenhuma forma de ler** as decorações aplicadas | A correção do que é desenhado é provada na porta, com fake (ver `TESTES.md`) | **Confirmado** — `Decoracoes` |
| `setDecorations` com um tipo de decoração **já liberado** não lança erro — falha em silêncio | Dono único do tipo; ninguém usa o tipo depois do `dispose()` | **Confirmado** — `Decoracoes` e `DesenhistaDeDecoracoesDoEditor` |
| O mesmo documento aberto em duas divisões aparece **duas vezes** em `window.visibleTextEditors`, e `setDecorations` é de cada editor | O desenhista percorre todos os editores visíveis do documento, achados pela forma textual da `Uri` | **Confirmado** — `DesenhistaDeDecoracoesDoEditor` |
| `setDecorations` com um intervalo numa linha **além do fim** do documento não lança | A aplicação não precisa checar o tamanho do documento antes de desenhar | **Confirmado** — `DesenhistaDeDecoracoesDoEditor` (só que não lança; o que o editor mostra não é observável) |
| As cores de tema `editorError`, `editorWarning` e `editorInfo` têm `foreground` e `background`, e `editorHint` só tem `foreground` | `IDS_DE_COR_DO_TEMA` usa só as que existem; a dica fica sem realce de linha | **A confirmar** — só achado por busca de texto no código do editor 1.142.0, sem teste, e não nas demais versões |
| `window.showWarningMessage` e `window.showErrorMessage` devolvem uma promessa que só se resolve quando o usuário **dispensa** a mensagem | Os notificadores não esperam a promessa: notificar volta na hora e não bloqueia quem notifica | **Documentado** (a espera não é observável por teste; o teste de integração só confirma que as duas chamadas do adaptador voltam na hora) |
| Um canal de saída criado com `createOutputChannel(nome, { log: true })` **grava num arquivo** com o nome do canal, em `logs` dentro da pasta de dados do editor; cada linha é rotulada pelo nível (`[info]`, `[warning]`, `[error]`), e os argumentos extras seguem a mensagem, separados por um espaço | Os registradores escrevem uma linha por registro, e o teste lê o arquivo para ver o que foi escrito, já que o canal não oferece leitura | **Confirmado** — `CanalDeLog` e `RegistradoresNoCanalDeSaida` |
| Um `Error` passado como **argumento principal** de `error` é escrito com a pilha (`Error: mensagem` e as linhas `at`); passado **depois da mensagem**, aparece só a mensagem dele, sem pilha | O registrador de erro escreve a linha e, em outra chamada, a causa como argumento principal | **Confirmado** — `CanalDeLog` e `RegistradoresNoCanalDeSaida` |
| No nível padrão, as linhas de `debug` e de `trace` não são escritas | O registrador só escreve nos três níveis das portas; o nível mínimo que o usuário vê é do editor | **Observado** — `CanalDeLog`; o nível é configurável pelo usuário, e a observação é do nível padrão |
| Um documento aberto como o usuário o abre (comando `vscode.open`) **fecha**, e `onDidCloseTextDocument` chega, logo depois de o último editor dele fechar: 18 a 27 ms, nas duas versões | A extensão esquece o documento no fechamento, e não depende do tempo | **Observado** (o tempo) · **Confirmado** (que o evento chega) — `FechamentoDeDocumento` |
| Um documento aberto por `workspace.openTextDocument` **não** fecha, dentro de 5 s, quando o último editor dele fecha: o evento de fechamento não chega | Um documento que outra extensão abriu por API segue "aberto" para a extensão: a memória dele não é esquecida até ele fechar de verdade | **Observado** — `FechamentoDeDocumento`; o limite de 5 s é o do teste, e não se sabe se o documento fecha depois |
| `setDecorations` **substitui** o conjunto inteiro daquele tipo; lista vazia remove | O desenhista sempre envia o conjunto completo, nunca um delta | **Documentado** (não observável: não há leitura de volta) |
| Tipo de decoração criado não é liberado ao descartar a extensão | Dono único libera no `dispose()` | **Documentado** (não observável) |
| Cada combinação distinta de opções de decoração por instância cria um estilo no renderizador; um objeto vazio também | Opções de instância carregam só o indispensável; para remover, a propriedade é **omitida** (ver `PERFORMANCE.md`) | **A confirmar** — só inspecionando o DOM do editor |
| Com uma linha fixada no topo (rolagem fixa), a posição de uma mensagem alinhada em posição fixa não acompanha | Nenhuma conhecida; documentado como limitação | **A confirmar** — só visual |
| Largura de texto em outra família ou tamanho de fonte não é calculável pela extensão | Alinhamento só garantido com a fonte do editor | **A confirmar** — limitação de plataforma, só visual |

> Uma linha só muda de status **na mesma mudança que acrescenta o teste** (ou
> o registro da observação manual). Nenhuma linha é afirmada como verificada
> sem o teste correspondente.

---

## Radar de Compatibilidade e seu Estado

Acompanhar o editor à mão — ler notas de versão a cada lançamento — não
escala: o editor lança versões toda semana, e a imensa maioria não toca na
parte da API que a extensão usa. Um **radar automatizado** (o fluxo está em
[`qualidade/CICD.md`](../qualidade/CICD.md#radar-de-compatibilidade)) responde,
para cada versão estável nova, uma única pergunta: **ela exige ajuste na
extensão?** Se não exige, o radar **não deixa rastro no repositório**. Se
exige, abre uma issue detalhada — o único caso em que alguém precisa agir.

### Fonte das declarações

O radar lê o arquivo de declarações da API (`vscode.d.ts`) **direto do
repositório do editor, na tag da versão**
(`src/vscode-dts/vscode.d.ts`): um único arquivo por versão, sem clonar o
repositório e sem baixar o editor. Conferido para as versões 1.142.0 e
1.149.0: o arquivo da tag tem declarações **idênticas** às do arquivo embutido
no editor e às do pacote de tipos mais próximo. Escolhido em vez do pacote de
tipos porque este tem lacunas (hoje, o editor estável está três versões à
frente do último pacote — ver [`qualidade/BUILD.md`](../qualidade/BUILD.md)),
e uma verificação que dependesse dele ficaria cega justamente para as versões
mais recentes.

Só as versões **estáveis** são verificadas. Insiders e pré-lançamentos não
ganham cobertura: não são o que o usuário tem instalado e mudam sem aviso.

### Dois lugares para dois tipos de estado

| O quê | Onde | Por quê |
|---|---|---|
| **Superfície usada** (`tools/compatibilidade/superficie-usada.json`): os membros da API que a extensão usa (ex.: `Diagnostic.code`, `languages.onDidChangeDiagnostics`), com a versão da extensão e um hash | **No repositório**, versionada | Descreve o **código**: muda junto com ele, em PR, e é revisada. É o que permite verificar só o que a versão nova do editor altera dentro do que usamos |
| **Estado do radar** (o que já foi verificado) e seu **log** | **No runner que executa o radar**, fora do repositório | Descreve o **processo**, não o código: registrar cada verificação no histórico polui o repositório com commits que ninguém precisa revisar |

### Estado do radar (no runner)

Um arquivo pequeno de estado e um log de texto, em um diretório fixo do runner
(`$RADAR_ESTADO`, fora da cópia do repositório):

```json
{
	"esquema": 1,
	"ultimaVersaoVerificada": "1.149.0",
	"declaracoesSha256": "…",
	"ultimaIntegracaoExecutadaEm": "1.149.0"
}
```

Basta **uma versão**, e não uma lista: as versões são ordenadas, e o radar
processa as novas da mais antiga para a mais nova. "Já foi verificada" é
apenas "é menor ou igual a `ultimaVersaoVerificada`" — vale para o resultado
positivo e para o negativo (uma versão com `impacto` também é registrada como
verificada: a issue é o registro do problema, e o radar não a reabre).

O **log** (`radar.log`, apenas acrescenta linhas, com rotação) é o histórico
legível de cada execução: versão, base de comparação, resultado
(`sem-mudanca`, `compativel` ou `impacto`), contagem de mudanças na API,
obsolescências em uso, resultado da integração. É para auditoria e depuração,
nunca lido pelo radar para decidir.

**O estado só avança depois de a verificação inteira terminar** — inclusive a
criação da issue, quando há impacto. Se algo falha no meio (rede, criação da
issue), o estado não muda e a versão é tentada de novo na execução seguinte.

**Perder o estado é seguro.** Sem o arquivo (runner reconstruído, diretório
apagado), o radar parte da **versão mínima** declarada em `engines.vscode` e
reverifica as versões estáveis seguintes — barato, é um arquivo por versão. Não
cria issue duplicada: antes de abrir, procura uma issue existente do radar para
aquela versão. E só abre issue se o **código atual** falhar na compilação contra
as declarações da versão, de modo que um problema já corrigido não reaparece.

> **Premissa:** o runner é **persistente** (o diretório de estado sobrevive
> entre execuções). Um runner efêmero, que começa limpo a cada execução, não
> serve — o estado precisaria de armazenamento durável (por exemplo, uma
> variável do próprio repositório com a última versão verificada) e a verificação
> seguiria igual.

### Como o estado acelera a verificação

1. **Versão já verificada é pulada.** Nenhuma versão nova: o radar termina em
   silêncio, sem rede além da consulta à lista de versões.
2. **A comparação é sempre com a última versão verificada**, não com o mínimo:
   cada relatório mostra só o que é novo desde a última checagem, em vez de
   repetir as mesmas mudanças até o mínimo subir. Várias versões novas de uma
   vez são processadas da mais antiga para a mais nova, cada uma contra a
   anterior.
3. **Hash igual encerra a verificação.** Se o hash das declarações é o da
   versão anterior, nada mudou na API (só o cabeçalho com a versão): registra
   `sem-mudanca` no log e segue.
4. **Só a interseção importa.** Com a diferença de API em mãos, cruza-se com
   `superficie-usada.json`: se nenhum membro usado foi removido ou alterado, é
   `compativel`, sem compilar nada. Só quando há interseção a compilação do
   código contra as declarações novas confirma o impacto.
5. **Quando a extensão muda, só o que é novo nela é conferido.** Se um PR passa
   a usar um membro novo da API, apenas esse membro é conferido contra a última
   versão verificada (ele já foi compilado contra o mínimo); o resto da
   superfície usada não é reexaminado. Atualizar `superficie-usada.json` faz
   parte do PR, como o arquivo de travamento de dependências.

### A issue de impacto

Aberta só quando uma versão estável tem `impacto` (API usada removida ou com
assinatura alterada e a compilação falha) ou quando a integração falha na
versão estável mais recente. Traz o suficiente para agir sem reabrir a
investigação:

- a versão do editor e a versão-base de comparação, com a ligação para a tag;
- cada membro afetado, com a declaração **antes e depois**;
- os **arquivos e linhas** do código da extensão que usam esse membro;
- o resultado da compilação contra a versão nova (os erros);
- o resultado da integração e o trecho do teste de caracterização que falhou,
  quando é o caso;
- um rótulo próprio (`radar-de-compatibilidade`) e a versão no título, que é
  também a chave para não duplicar.

A resolução de uma issue de impacto é, por padrão, **subir o mínimo para a
versão que trouxe a forma nova e adaptar o código** (ver Mitigação 1) — a
extensão anterior continua servindo a quem tem o editor anterior. O adaptador
de compatibilidade é a exceção.

Obsolescência de algo em uso **não abre issue** — fica só no log. (Se isso se
mostrar pouco visível, uma única issue viva que lista as obsolescências em uso
resolve sem criar uma por versão.)

### O que o radar não vê

**Mudança de comportamento não aparece nas declarações.** O caso da `Uri` do
evento mudou entre versões sem nenhuma diferença de assinatura. Isso é papel
dos testes de caracterização e de integração, que rodam contra o editor
estável (ver [`qualidade/TESTES.md`](../qualidade/TESTES.md)). O radar e os
testes se complementam: o primeiro é estático e barato, os segundos são a
única garantia de comportamento.

---

## Processo ao Subir a Versão Mínima do Editor ou Adotar uma API Nova

Acontece em dois casos: quando uma API nova (ou uma mudança de forma de uma
API usada) exige — o mínimo vai para a versão que a trouxe — e no lançamento
cumulativo de 3 meses — o mínimo vai para a estável atual. O motivo fica
registrado no PR:

1. Consultar o log e as issues do radar para o intervalo entre a versão
   mínima atual e a nova: dizem, versão a versão, o que mudou na API e o que
   disso toca a extensão. Ler as notas de versão só para o que o radar não
   vê (mudança de comportamento).
2. Subir `engines.vscode` **e** `@types/vscode` (a maior versão de tipos
   publicada que não passe do novo mínimo) na mesma mudança (ver
   [`BUILD.md`](../qualidade/BUILD.md)).
3. Rodar a integração nas duas versões do editor (a nova mínima e a estável).
4. Atualizar o catálogo com o que mudou ou foi descoberto.
5. **Nunca** habilitar API proposta (`enabledApiProposals`) em código de
   produção sem decisão registrada neste documento: APIs propostas podem mudar ou sumir sem aviso, e não
   podem ser publicadas.
6. Nenhuma API nova é introduzida como efeito colateral de outra mudança.
7. A versão anterior da extensão permanece publicada (loja e release), com o
   seu `engines.vscode` intacto.

---

## Checklist

- [ ] Toda chamada nova à API do editor está em `adaptadores/vscode/`, nunca em `dominio`/`aplicacao`?
- [ ] Os tipos do editor são convertidos em tipos próprios **na fronteira** (nenhum `Uri`, `Diagnostic` ou enum do
  editor vaza)?
- [ ] Toda falha da API vira variante tipada de erro (ou `Error` diagnosticável), nunca captura genérica?
- [ ] Todo callback que o editor chama passa por `protegerCallbackDoEditor`?
- [ ] Nenhum `Uri`/`Range`/`Position` comparado com `===`?
- [ ] Identificador de comando embutido do editor está nas constantes de um arquivo e coberto por integração?
- [ ] Nenhuma verificação de versão do editor foi introduzida sem decisão registrada?
- [ ] Recurso que depende de capacidade que um ambiente não tem se degrada de forma declarada?
- [ ] Toda descoberta nova de comportamento da API foi adicionada ao catálogo nesta mudança?
- [ ] Nenhuma API proposta foi habilitada sem decisão registrada neste documento?
- [ ] O PR que passa a usar um membro novo da API atualizou `superficie-usada.json`?
- [ ] `engines.vscode` continua verdadeiro: é o mínimo técnico (lançamento por impacto) ou a estável atual (lançamento
  cumulativo), e nunca menor que o do lançamento anterior?
- [ ] A versão anterior da extensão continua publicada (loja e release), sem ser despublicada?
- [ ] Uma versão nova do editor com `impacto` virou issue detalhada, e o PR que a resolve a referencia?

---

**Próximo:** [Testes →](../qualidade/TESTES.md)
