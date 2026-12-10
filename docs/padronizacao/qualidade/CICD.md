[← Voltar: BUILD.md](BUILD.md) · [Índice](../../PADRONIZACAO_INDEX.md)

# CI/CD — InlineLens

> **Nota sobre exemplos**: os trechos e nomes de arquivos de fluxo abaixo
> são ilustrativos — a regra normativa é o texto conceitual.

## Sobre Este Documento

Define o pipeline de integração contínua, o critério de gate antes de
mergear, o fluxo de tag e publicação, e os git hooks que impõem localmente a
disciplina de commit e de push.

**Quando consultar**: ao adicionar um passo novo de CI, ao propor pular um
gate existente, ou ao publicar uma versão.

---

## Pipeline

Todo passo chama um **script de `package.json`** (ver
[`BUILD.md`](BUILD.md#scripts)) — nunca uma sequência de comandos reescrita no
fluxo de CI. A ordem vai do mais barato ao mais caro, para falhar cedo:

1. **Instalação travada** (`pnpm install --frozen-lockfile`): usa o arquivo de travamento versionado;
   o Node é o fixado em `.nvmrc`.
2. **Lint** (`lint`): estilo, regras de camada (`dominio`/`aplicacao` não
   importam `vscode`), regras de documentação e de segurança. Como o
   compilador não impede um import indevido entre camadas (ver
   [`BUILD.md`](BUILD.md)), este passo **é** a imposição da arquitetura.
3. **Verificação de tipos** (`compilar`), em modo estrito, sobre `src/` e
   `teste/`.
4. **Testes unitários com cobertura** (`testar:cobertura`): rodam em Node,
   sem o editor, com gate de 100% em `dominio` e `aplicacao` (ver
   [`TESTES.md`](TESTES.md)).
5. **Auditoria de dependências de produção**: falha em vulnerabilidade de
   severidade alta ou crítica (ver [`SEGURANCA.md`](SEGURANCA.md)).
6. **Empacotamento** (`empacotar`): garante que os dois destinos (Node e web)
   constroem e que o instalável é gerado.
7. **Testes de integração** (`testar:integracao`): rodam dentro de um editor
   real, em **duas versões**: a mínima declarada em `engines.vscode` e a
   estável mais recente — a primeira pega uso de API que o mínimo não tem, a
   segunda pega mudança de comportamento do editor. Em Linux sem tela, exigem
   um servidor gráfico virtual.

As trilhas 6 e 7 rodam em todo PR que muda código, como as demais: o job fica
`skipped`, que o gate aceita, só quando o filtro de caminhos não detecta
mudança relevante. A integração não roda no `./push`, porque sobe um editor e
exige tela: fica a cargo do CI remoto. O `./push` roda `empacotar`.

**Passo condicional — tipos do mínimo.** Quando `engines.vscode` ou
`@types/vscode` mudam em um PR, `verificar:tipos` compara as declarações do
arquivo de tipos instalado com as do editor mínimo (lidas na tag do
repositório do editor) e falha se divergirem — o caso de alguém subir o mínimo
e esquecer de subir os tipos, ou o contrário (ver [`BUILD.md`](BUILD.md)).

Os **benchmarks** (`medir`) não fazem parte do pipeline: dependem da máquina
(ver [`PERFORMANCE.md`](PERFORMANCE.md)).

Nenhum passo é pulado por "estar quebrado há um tempo" — um teste quebrado é
corrigido ou removido deliberadamente, com justificativa no commit que o
remove; `it.skip`/`it.todo` não existem (ver [`TESTES.md`](TESTES.md)).

**O próprio CI é código com privilégio.** Os fluxos declaram permissões
mínimas (leitura por padrão; escrita só no passo que precisa), e ações de
terceiros usadas nos fluxos são fixadas por identificador imutável de commit,
não por nome de versão — o mesmo critério de [`SEGURANCA.md`](SEGURANCA.md)
para dependência vale para o que roda no pipeline.

---

## O Runner Próprio Não Instala Nada

O CI roda num _runner_ próprio, em contêiner (`tools/runner/`, local). **Nenhum workflow instala, atualiza ou baixa
ferramenta nessa imagem**: tudo o que o CI precisa existe no `Dockerfile` ou no `docker-compose.yml`, e uma ferramenta
nova muda a imagem no mesmo PR que muda o workflow.

- **Está na imagem:** Node (série do `.nvmrc`), pnpm na versão exata do `packageManager`, `xvfb-run` e as bibliotecas do
  Electron, `editorconfig-checker`, `markdownlint-cli2`, `actionlint`, `gh` e o **editor mínimo** (o `engines.vscode`,
  conferido por SHA-256 na construção). O pnpm da imagem tem o autodownload de versão desligado (sem isso, um
  `packageManager` divergente faria o pnpm baixar outra versão e usá-la, em silêncio) e a verificação de dependências
  antes de cada script em `error` (o padrão do pnpm roda um `pnpm install` sozinho se o `node_modules` divergir do lock).
- **A ação `preparar` confere, não instala.** Ela compara o Node e o pnpm da imagem com o repositório e **falha** na
  divergência, dizendo qual lado tem qual versão. O mesmo vale para o editor embutido contra o `engines.vscode`: subir o
  mínimo exige refazer a imagem no mesmo PR. Só depois roda `pnpm install --frozen-lockfile`, que instala as
  **dependências do projeto** (travadas pelo `pnpm-lock.yaml`, no `_work`), e nenhuma ferramenta do sistema.
- **O que o CI baixa em execução, e só nos volumes:** as dependências do projeto (armazém do pnpm), o editor **estável**
  (no cache do editor; ele muda a cada lançamento e é isso que o teste dele procura) e o código das ações de terceiros,
  que o próprio _runner_ busca. O editor mínimo não é baixado: o `executar.ts` usa o da imagem.
- **Runner do GitHub é outra coisa.** Os jobs em `windows-latest` e `macos-latest` são efêmeros e fora da imagem: lá o
  Node e o pnpm **precisam** ser instalados (`actions/setup-node` e `pnpm/action-setup`, fixadas por commit), nas versões
  do repositório. A ação `preparar` nunca roda neles.
- **Como se prova:** o pipeline inteiro roda na imagem com o sistema de arquivos raiz somente leitura
  (`docker run --read-only`, com `/tmp` e a home do `runner` graváveis); qualquer tentativa de instalar fora dos volumes
  falha.

---

## Radar de Compatibilidade

Um fluxo **separado do pipeline de PR**, agendado (uma vez por dia) e também
acionável à mão. Ele existe porque o editor lança versões sem que nenhum PR
da extensão aconteça, e acompanhar isso manualmente não escala. A pergunta
que responde é uma só: **a versão estável nova do editor exige ajuste na
extensão?** O que ele guarda e como decide estão em
[`runtime/VSCODE.md`](../runtime/VSCODE.md#radar-de-compatibilidade-e-seu-estado).

**Quando não exige, o radar não deixa rastro no repositório**: nenhum commit,
nenhum PR. Quando exige, abre **uma issue detalhada** — o único caso em que
alguém precisa agir.

Para cada execução:

1. **Listar as versões estáveis** do editor (apenas `X.Y.Z`) e descartar as já
   cobertas pelo estado do radar (menores ou iguais a `ultimaVersaoVerificada`).
   Versões Insiders e pré-lançamentos **nunca** entram: não são o que o
   usuário tem instalado e mudam sem aviso. As versões de correção estáveis
   (`X.Y.Z` com Z > 0) entram — quase sempre terminam em `sem-mudanca`, pelo
   hash. Nenhuma versão nova: o fluxo termina em silêncio.
2. Para cada versão nova, **da mais antiga para a mais nova**: buscar o
   arquivo de declarações da API na tag do repositório do editor (um arquivo,
   sem clonar) e calcular o hash das declarações.
3. **Hash igual ao da versão anterior**: `sem-mudanca`, registrar no log e
   passar à seguinte.
4. Senão, **comparar a API com a versão anterior** e cruzar com
   `superficie-usada.json`:
   - nada usado foi removido ou alterado: `compativel`;
   - algo usado foi removido ou alterado: compilar o código contra as
     declarações novas; se falhar, é `impacto`.
5. Na versão **estável mais recente**, rodar a integração (`testar:integracao`)
   — **mudança de comportamento não aparece nas declarações**, então este
   passo não é opcional.
6. **Havendo `impacto` ou integração falhando**, abrir uma issue detalhada
   (conteúdo descrito em `VSCODE.md`). Só depois de a issue existir, avançar o
   estado. Qualquer outro resultado apenas avança o estado e escreve no log.

Regras do fluxo:

- **Estado e log ficam no runner, fora do repositório** — um arquivo de estado
  (a última versão verificada) e um log de texto com a história de cada
  execução. O fluxo exige um **runner persistente** (ver a premissa em
  `VSCODE.md`).
- **Uma execução por vez** (grupo de concorrência do fluxo): duas execuções
  simultâneas não disputam o estado.
- **Idempotente.** Rodar duas vezes seguidas não repete verificação nem abre
  issue duplicada. Antes de abrir, o fluxo procura uma issue do radar para a
  versão (pelo rótulo e pelo título); perder o estado, portanto, só custa
  reverificar — nunca duplica.
- **Falha do próprio fluxo não avança o estado.** Rede fora do ar, arquivo
  ilegível ou falha ao criar a issue fazem o fluxo falhar visivelmente e
  tentar de novo no dia seguinte; nunca registra uma versão como verificada
  sem tê-la verificado.
- **Permissões mínimas, só neste fluxo**: criar issue. O restante do CI
  continua só com leitura (ver "Pipeline"). Como o fluxo não abre PR nem
  escreve no repositório, não há PR do radar para passar pelo gate de merge.
- **A rede é do CI, não da extensão.** O fluxo consulta o repositório do
  editor; a extensão em si continua sem nenhuma requisição de rede (ver
  [`SEGURANCA.md`](SEGURANCA.md)).
- **Obsolescência de algo em uso** não abre issue: fica no log.

Na PR que passa a **usar um membro novo da API**, um passo condicional do
pipeline confere que `superficie-usada.json` foi atualizado e que cada membro
novo existe, sem alteração, na última versão verificada (ver `VSCODE.md`).

---

## Gate de Merge

Um PR só é mergeado com: lint limpo, verificação de tipos limpa, testes
unitários passando com a cobertura exigida, auditoria sem achado alto ou
crítico, empacotamento verde, testes de integração verdes nas duas versões do
editor, o checklist de cada documento de padronização tocado revisado, e — quando
a mudança altera o que é desenhado — a verificação visual manual registrada
no corpo do PR (ver [`runtime/COMMITS.md`](../runtime/COMMITS.md)), porque o
desenho no editor não é verificável por teste automatizado (ver
[`TESTES.md`](TESTES.md)).

---

## Tag e Release

1. Um PR altera `version` em `package.json` (fonte única, ver
   [`BUILD.md`](BUILD.md#versão-da-extensão--fonte-única)).
2. O fluxo de **tag** dispara em todo push na `main` que altera o
   `package.json` (e nunca em fork), mas **só age** quando todas as condições
   valem: há uma versão anterior para comparar, a versão mudou, é uma versão
   **estável** `X.Y.Z`, é **maior** que a anterior e que toda tag estável
   existente, e a tag `vX.Y.Z` ainda não existe. Em **qualquer outro caso o
   fluxo pula, e nunca falha**: a `main` não fica vermelha por causa de uma
   versão. Isso vale para pré-lançamento (`X.Y.Z-beta`, `-alpha`, `-omega`…),
   para qualquer formato diferente de `X.Y.Z`, para versão igual, para tag que
   já existe e para versão que desce (um revert, um valor menor). Quando o
   pulo é uma anomalia (formato inválido, versão que desce), a execução deixa
   um **aviso** com o motivo. O token do app, que pode criar tags e disparar a
   release, só é gerado **depois** da decisão de taggear.
3. Um **pré-lançamento** só ganha tag por **disparo manual** do fluxo de tag,
   sempre a partir da `main`, digitando a versão exatamente como está no
   `package.json`. Esse é o único caso em que o fluxo falha: o pedido foi
   explícito, e quem o fez precisa saber que não foi atendido (versão estável,
   versão diferente da do manifesto ou tag já existente).
4. A tag dispara o fluxo de **release**, que só segue se a tag bate com
   `version` **e** aponta para um commit que está na `main`: uma tag empurrada
   à mão sobre um commit de branch de feature não publica nada. Com a
   verificação prévia aprovada, o pipeline completo roda de novo e o `.vsix` é
   gerado. Tag **estável** publica a release com notas geradas dos
   Conventional Commits (ver [`runtime/COMMITS.md`](../runtime/COMMITS.md)).
   Tag de **pré-lançamento** publica só a release do GitHub, marcada como
   pré-lançamento e com o `.vsix` para instalação manual, e **nunca** vai para
   a loja.

   A **publicação na loja de extensões está desligada por padrão** e só roda
   quando as três condições valem: a variável do repositório
   `PUBLICAR_NA_LOJA` é `true`, o segredo `VSCE_PAT` existe e a tag é estável.
   Faltando qualquer uma, o passo é **pulado**, nunca tentado, com um aviso que
   diz o motivo: uma credencial esquecida, inválida ou vencida não transforma
   uma release em falha. O código da publicação fica no fluxo, só desligado.
   Para ligar: configure primeiro o segredo e só então a variável.
5. Antes de publicar, a integração roda também em **Windows e macOS** — caminho
   de arquivo, fim de linha e identificador de documento se comportam de forma
   diferente por sistema, e nada disso aparece só em Linux.

**Ligar a publicação na loja pela primeira vez.** Tudo, menos o último passo,
acontece fora do repositório e com a conta de quem mantém o projeto:

1. Criar o publicador na página de gerenciamento da loja do VS Code, com o
   identificador igual ao campo `publisher` do `package.json`.
2. Criar um token de acesso pessoal no Azure DevOps, com o escopo de gerenciar
   extensões da loja (`Marketplace` › `Manage`) e acesso a todas as
   organizações, e anotar a validade dele.
3. Gravar o token como o segredo `VSCE_PAT` do repositório.
4. Definir a variável `PUBLICAR_NA_LOJA` do repositório como `true`.
5. Publicar uma tag estável: a primeira versão estável que o fluxo de tag criar
   é a que vai para a loja. Uma tag de pré-lançamento nunca vai.

Faltando o segredo ou a variável, o passo é pulado com um aviso. Com os dois
presentes, o fluxo tenta publicar: um token que venceu ou que perdeu o escopo
faz esse passo falhar, e o token novo substitui o segredo.

O token de publicação existe apenas nos segredos do CI e nunca é impresso em
log. O artefato publicado é sempre gerado pelo CI a partir da tag (ver
[`SEGURANCA.md`](SEGURANCA.md)).

**Versões anteriores nunca são despublicadas**: permanecem na loja de
extensões (o editor serve a versão compatível com cada editor) e como
releases no repositório, que são também o registro histórico do projeto.

**Cadência.** Os lançamentos acompanham o editor: uma correção sai no próximo
lançamento motivado por uma versão do editor (uma issue de impacto do radar,
ou o mínimo que precisa subir). Havendo correções pendentes, o intervalo desde
o último lançamento não passa de **3 meses**: ao fim dele, elas saem em um
lançamento próprio. A exceção é **segurança**, que sai a qualquer momento. Não
há backport para versões anteriores, nem de segurança.

---

## Git Hooks

A disciplina de commit/push descrita em
[`runtime/COMMITS.md`](../runtime/COMMITS.md) não depende só de revisão
humana — é imposta mecanicamente por um binário de hooks (`tools/hooks/`, ver
o `README.md` da pasta), instalado localmente por cada desenvolvedor via
`tools/hooks/build.sh`.

| Gate | Quando roda | O que impede |
|---|---|---|
| `pre-commit` | Antes de cada commit | Branch inválida/protegida, conflitos não resolvidos, segredos, arquivos proibidos (instalável gerado, dados do editor de teste, saída de build), código de debug (`console.*`, `debugger`) e teste desligado (`.only`, `.skip`, `.todo`), comentário em inglês, EditorConfig, formato (Prettier), Markdown, workflows, mensagem fora do padrão e, com código ou configuração de tipos no índice, ESLint e `compilar` |
| `commit-msg` | Depois do `pre-commit` | Mensagem fora do Conventional Commits em português: título, escopo, 72 caracteres no título e no corpo, `!` sem `BREAKING CHANGE:` (e o inverso), coautoria ou atribuição de ferramenta, corpo com tabela, HTML ou link |
| `pre-push` | Dentro de `./push`, antes do `git push` efetivo | Push direto em `main`, branch fora do padrão, branch desatualizada |
| `./commit` | Comando explícito do desenvolvedor | Commit com mensagem fora do padrão (todas as regras do `commit-msg`, antes dos hooks lentos) ou com índice parcial; `--verificar` valida sem commitar |
| `./push` | Comando explícito do desenvolvedor | Pipeline local completo — árvore limpa, verificações do repositório inteiro e os mesmos scripts do CI (`compilar`, `lint`, `verificar:formato`, `testar:cobertura`, `empacotar`) — e só então `git push` |
| `./pr` | Comando explícito do desenvolvedor | Criação de PR com `.pr-msg` fora do formato (título como o de um commit; seções, subtítulos de commits e 72 colunas do corpo) |

O `./push` **não** roda os testes de integração: eles sobem um editor real e
exigem tela (ou servidor gráfico virtual), então ficam a cargo do CI remoto.

Os wrappers `tools/bin/git`/`tools/bin/gh` (ativados via `direnv`) recusam o
`git commit` direto (o commit passa pelo `./commit`), `--no-verify`, `--force*`
em push e `--title`/`--body` em `gh pr create` (o PR passa pelo `./pr`) — o
fluxo de `.commit-msg`/`.pr-msg` não tem bypass disponível enquanto os wrappers
estão ativos. Só o `./commit` e o `./pr` os atravessam, por uma marca de
ambiente interna que protege contra engano, não contra quem a force à mão.

Isso não substitui o CI remoto (que roda a suíte completa, incluindo a
integração em duas versões do editor e em outros sistemas, de forma
reprodutível fora da máquina do desenvolvedor) — é a camada que garante que
problemas óbvios nunca saem da máquina local.

---

## Checklist de CI/CD

- [ ] Todo passo novo de CI chama um script de `package.json`, não comandos soltos?
- [ ] A ordem do pipeline continua do mais barato ao mais caro?
- [ ] O lint continua sendo gate obrigatório (é o que impõe as camadas)?
- [ ] A integração roda na versão mínima **e** na estável do editor?
- [ ] Fluxos com permissão mínima e ações de terceiros fixadas por commit?
- [ ] Nenhum passo de job em `self-hosted` instala ou atualiza ferramenta (`npm -g`, `pnpm dlx`, `curl | sh`, `setup-*`)?
  Se o passo precisa de uma ferramenta nova, ela entrou na imagem no mesmo PR?
- [ ] Nenhum teste foi pulado/ignorado para fazer o pipeline passar?
- [ ] A mudança de versão está só em `package.json`, no padrão `X.Y.Z`?
- [ ] O fluxo de tag **pula**, sem falhar, tudo o que não é uma versão estável nova e maior, e o pré-lançamento só ganha
  tag por disparo manual?
- [ ] A release só publica commit que está na `main`, e o pré-lançamento nunca vai para a loja?
- [ ] A publicação na loja continua desligada (`PUBLICAR_NA_LOJA`) até o segredo `VSCE_PAT` estar configurado, e pula em
  vez de falhar quando falta uma das condições?
- [ ] O token de publicação continua só nos segredos do CI?
- [ ] O `./push` continua chamando os mesmos scripts do CI (sem divergir)?
- [ ] O radar continua pulando versões já verificadas e nunca avança o estado sem ter concluído a verificação (inclusive
  a issue, quando há impacto)?
- [ ] O radar roda em runner persistente, com o estado fora do repositório, e procura issue existente antes de abrir
  outra?
- [ ] Versão com `impacto` ou integração falhando virou issue detalhada, com membro antes e depois, e arquivos e linhas
  afetados?

---

**[Índice →](../../PADRONIZACAO_INDEX.md)**
