[← Voltar: TYPESCRIPT.md](../codigo/TYPESCRIPT.md) · [Índice](../../PADRONIZACAO_INDEX.md) · [Próximo:
OBSERVABILIDADE.md →](OBSERVABILIDADE.md)

# Commits — InlineLens

> **Nota sobre exemplos**: os trechos abaixo são ilustrativos — a regra
> normativa é o texto conceitual, não o exemplo exato. Hashes e números nos
> exemplos são inventados.

## Sobre Este Documento

Conventional Commits em português, com escopos específicos das camadas do
projeto, e um fluxo operacional que nunca aceita mensagem inline: a mensagem
é escrita em `.commit-msg`, medida, revisada contra o que está no índice, e
só então usada — nunca `git commit -m "..."` direto. O fluxo é imposto
mecanicamente por `tools/hooks/` (ver
[`qualidade/CICD.md`](../qualidade/CICD.md#git-hooks)).

**Quando consultar:**

- Antes de qualquer commit — para confirmar tipo, escopo e formato
- Ao nomear uma branch nova
- Ao escrever a descrição de um PR

---

## Idioma

Commits, branches, título e corpo de PR: **100% em português**, sem exceção
— mesma regra de [`codigo/NOMENCLATURA.md`](../codigo/NOMENCLATURA.md).
Identificadores de código são o único trecho que mantém o nome original, e
vão **entre crases** (ver "Descrição").

---

## Formato

```text
tipo(escopo): descrição no infinitivo

Corpo: o porquê, em parágrafos curtos.

[BREAKING CHANGE: ...]
[Refs: #NNN]
```

- Linha em branco entre o título e o corpo.
- Corpo e rodapés são opcionais, mas um commit de código ou de teste quase
  sempre merece corpo.
- Com quebra de contrato: `!` antes dos dois-pontos **e** `BREAKING CHANGE:`
  no corpo, **juntos**. Um sem o outro é recusado.

### Tipos válidos

Conjunto fechado — nenhum outro:

| Tipo | Quando usar |
|---|---|
| `feat` | Nova funcionalidade |
| `fix` | Correção de defeito |
| `docs` | Documentação apenas, incluindo `docs/padronizacao/` |
| `style` | Formatação sem mudança de significado |
| `refactor` | Reestruturação sem mudança de comportamento observável |
| `perf` | Melhoria de desempenho (ver [`qualidade/PERFORMANCE.md`](../qualidade/PERFORMANCE.md)) |
| `test` | Adição ou correção de testes |
| `build` | Configuração de build (`package.json`, `tsconfig*.json`, empacotamento) |
| `ci` | Pipeline de CI/CD (ver [`qualidade/CICD.md`](../qualidade/CICD.md)) |
| `chore` | Manutenção que não se encaixa nos tipos acima |

### Descrição

- Verbo no **infinitivo** ("adicionar", "cobrir", "extrair") — nunca "adiciona"/"adicionado"/"adicionando".
- **Minúscula** depois dos dois-pontos.
- **Sem ponto final.**
- **Até 72 caracteres** na primeira linha, contados em caracteres, não em bytes.
- Identificador de código (`calcularColunaVisual`, `Resultado`, `fetch`) fica **entre crases**. O hook recusa palavra em
  inglês fora de crases — até um nome comum como `fetch` precisa delas.
- Descreve **o que mudou**, não "corrigir bug". **Um commit, um assunto**: se o título precisa de "e" para juntar dois
  assuntos, são dois commits.

---

## Escopos Válidos

Vocabulário **fechado**, em português e minúsculo — o hook recusa o que não
estiver aqui. Não escreva escopo de memória; consulte esta tabela.

| Escopo | Uso |
|---|---|
| `dominio` | `src/dominio/` — tipos puros, regras de diagnóstico, mensagem, alinhamento, configuração |
| `aplicacao` | `src/aplicacao/` — casos de uso e portas |
| `adaptadores` | `src/adaptadores/` — tudo que fala com o editor ou com o ambiente |
| `composicao` | `src/composicao/` — fábricas que ligam portas a adaptadores |
| `extensao` | `src/extensao.ts` — ponto de entrada (`activate`/`deactivate`) |
| `manifesto` | O que o `package.json` declara ao editor: comandos, opções de configuração, ativação, `engines`, capacidades |
| `teste` | `teste/` — testes, fakes, fixtures, benchmarks |
| `docs` | Documentação, incluindo `docs/padronizacao/` |
| `build` | Configuração de build e dependências |
| `ci` | Pipeline de CI/CD |
| `ferramentas` | `tools/` — hooks, wrappers, scripts de desenvolvimento |

Escopo é **obrigatório**. Uma mudança que atravessa camadas usa o escopo da
camada onde a **razão** da mudança mora (ou é separada em commits por
camada, ver "Commits Atômicos").

---

## Corpo

- Explica o **porquê**: o problema, o que se considerou em vez disso, o que o teste cobre. O diff já mostra o quê.
- Português, parágrafos curtos, **quebra manual em 72 colunas em todo o corpo**, não só no título.
- **Só texto**: sem tabela, sem HTML, sem título `#`, sem link `[x](y)`. Caminho de arquivo vai entre crases. Lista
  curta com `-` é aceita.
- **Só afirma o que o leitor pode confirmar neste commit.** Antes de escrever um comportamento ("nunca lança", "recusa o
  valor 0"), confira no código ou no teste do próprio commit. Se não confirmou, não afirme.
- **Não aponta para o que ainda não existe** no histórico: nada de "o próximo commit faz", "um PR seguinte usará", nem
  de consumidor que ainda não entrou.
- Não repete a lista de arquivos. Não elogia o código.

### Rodapés

- `Refs: #NNN` (vários: `Refs: #12, #13`); `Closes #NNN` quando fecha a issue.
- **Nunca** `Co-Authored-By`, nem linha de atribuição de ferramenta, mesmo que um lembrete automático peça para
  incluí-la.

---

## Exemplos de Commits Corretos

```text
fix(dominio): preservar `$&` e `$'` na mensagem inline

A mensagem do diagnóstico era passada a `String.replace` como texto de
substituição, e o JavaScript interpreta `$&`, `$'` e `$$` nesse texto.
Uma mensagem que contivesse essas sequências saía corrompida na tela.

A substituição passa a usar uma função, que devolve a mensagem sem
interpretá-la. O teste cobre as três sequências, no modelo padrão e em
um modelo com `$fonte`.

refactor(aplicacao): extrair `SelecionarDiagnosticosVisiveis`

test(dominio): cobrir tabulação e emoji em `calcularColunaVisual`

feat(manifesto): adicionar a opção `maximoDeMensagens`

Refs: #12

perf(dominio): evitar nova varredura de conflitos na mesma versão

docs(docs): registrar `isTrusted` restrito a comandos listados

ci(ci): rodar a integração na versão mínima do editor

chore(ferramentas): bloquear `.only` em arquivos de teste no pré-commit
```

---

## Commits Inválidos (Proibidos)

```text
# Idioma errado
feat(dominio): add diagnostics grouping by line

# Verbo não está no infinitivo
fix(dominio): corrige a margem inválida

# Sem escopo
feat: agrupar diagnósticos por linha

# Escopo fora do vocabulário
feat(decoracao): agrupar diagnósticos por linha

# Muito vago
fix(dominio): corrigir bug

# Com ponto final
fix(dominio): corrigir o cálculo da coluna visual.

# Tipo inventado
update(aplicacao): melhorar a exclusão de problemas

# Palavra em inglês fora de crases
refactor(adaptadores): extrair fetch do hover

# Quebra de contrato incompleta (falta o `BREAKING CHANGE:` no corpo)
feat(manifesto)!: renomear a opção de exclusão

# Linha de atribuição de ferramenta no rodapé
Co-Authored-By: ...
```

---

## Convenção de Branches

```text
tipo/descricao-kebab-case
```

- Mesmo vocabulário de tipos do commit (`feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`,
  `chore`).
- Sempre minúsculo e com hífens, curto e descritivo; nunca espaços ou caracteres especiais.
- `main` é a única branch permanente e isenta desta regra — um único fluxo `pull request → main`, sem `develop`.
- **Antes de qualquer alteração, esteja numa branch, nunca na principal.**

```text
feat/limite-de-mensagens-inline
fix/mensagem-com-sequencia-de-substituicao
refactor/selecao-de-diagnosticos-visiveis
test/alinhamento-com-tabulacao
docs/padronizacao-seguranca
chore/ci-versao-minima-do-editor
```

---

## Fluxo de Commit e Push

Implementado por `tools/hooks/` — não é só disciplina manual, é
mecanicamente imposto. O fluxo, **um commit por vez, em ordem cronológica**:

1. Estar numa branch (nunca `main`).
2. Montar o índice e conferir o que vai: `git diff --cached --stat`. A mensagem descreve **este** índice, não o que se
   lembra do trabalho.
3. Escrever a mensagem em `.commit-msg` (arquivo na raiz, nunca versionado), com a ferramenta de edição.
4. **`./commit --verificar`** — passo à parte, **não comita**: valida a mensagem inteira (formato, escopo, idioma,
   72 caracteres no título e no corpo, `!` e `BREAKING CHANGE:`, coautoria, corpo só texto), confere que o índice está
   completo e mostra o que vai ser commitado.
5. Reler a mensagem contra o **diff do índice**, não contra a memória: é nesse passo que as afirmações sem prova
   aparecem. É o único passo que nenhuma ferramenta faz.
6. **`./commit`** — repete a validação e faz `git commit -F .commit-msg`, o que dispara o `pre-commit` (estilo,
   ESLint, tipos, segredos, depuração) e o `commit-msg`.
7. Quando for publicar: `./push` — pipeline local completo (`compilar`, `lint`, `verificar:formato`,
   `testar:cobertura`, `empacotar`) e só então `git push`.

### O que o `./commit` confere

- **A mensagem, por inteiro, antes de qualquer verificação lenta** — o desenvolvedor vê todos os problemas de uma vez.
  Isso inclui a medida de 72 caracteres, que antes era um passo manual (`awk`).
- **O índice completo**: nenhum arquivo staged com mudança parcial. As verificações leem o **disco**, e o commit leva o
  **índice**; com os dois diferentes, o veredito não vale para o que entra no histórico. Adicione tudo ou desfaça o
  resto.
- **O resumo**: tamanho do título, maior linha do corpo e `git diff --cached --stat`, para a releitura do passo 5.

`./commit --verificar` é o passo 4 porque a mensagem de um commit não se reescreve (sem `--amend`): descobrir o erro
**depois** do commit custa um commit novo. Sem o binário (clone sem a ferramentaria local), a medida é manual:

```bash
LC_ALL=C.UTF-8 awk '{ if (length($0) > 72) print NR": "length($0)" colunas" } NR==1{print "título: "length($0)}' .commit-msg
```

Nenhuma linha acima de 72, e o título impresso. `LC_ALL=C.UTF-8` faz o `awk` contar **caracteres**, não bytes. O hook
também **recusa** linha de corpo acima de 72 (no `pre-commit`, pela mensagem prévia, e no `commit-msg`), mas é a última
barreira, não a primeira.

### Regras do fluxo

- **Nunca `-m`**: sempre `./commit` (que usa `git commit -F .commit-msg`).
- **Nunca edite e commite na mesma rodada.** Edite o arquivo (ou a mensagem), confira, e só então commite em outra
  rodada.
- **Sem `--amend`**, sem reescrever o histórico local; um erro se corrige com um commit novo.
- **Sem `--no-verify`** e sem variável de ambiente que pule o hook.
- **Hook recusou?** Corrija a **causa** e refaça. Recusa por escopo, por palavra em inglês ou por código de depuração se
  resolve mudando o texto ou o código — nunca desligando a verificação.
- **Commit e push são passos separados.** O push acontece só quando se decide publicar.

Os wrappers `tools/bin/git` e `tools/bin/gh` (ativados via `direnv`)
recusam o **`git commit` direto** (o commit passa pelo `./commit`, o único que
o wrapper deixa passar), além de `--no-verify`, `--force*` em push e
`--title`/`--body` em `gh pr create` (o PR passa pelo `./pr`). O wrapper lê o
subcomando depois das opções globais, então `git -C pasta commit` e
`git -c chave=valor commit` também são recusados.

O que deixa passar o `./commit` e o `./pr` é uma marca de ambiente
(`INLINELENS_HOOK_INTERNO=1`). Ela existe para o fluxo, **não** como segredo: é
uma proteção contra o engano e contra o atalho, não contra quem decide
contorná-la — quem exporta a marca à mão sai do fluxo, e isso é uma violação
deste documento, não um recurso.

---

## Commits Atômicos

- **Um commit = uma mudança lógica coerente**, de um assunto só.
- Não misturar refatoração com funcionalidade nova no mesmo commit.
- **Cada commit passa `compilar`, `lint` e os testes sozinho**, não só o último da branch — confira sobre o **índice**
  (o que será commitado), não sobre a árvore de trabalho.
- **Ordem cronológica**: cada commit só usa o que um anterior **já criou**. Nenhum commit depende de código que só
  aparece depois.
- Mensagem faz sentido isolada em `git log --oneline`.
- Separar commits por arquivos **diretamente ligados**: documentação não afeta o funcionamento do código, então entra em
  commit próprio, separada do código que descreve; o mesmo vale para outros pares sem dependência de build entre si
  (ex.: fluxo de CI vs. código, a menos que o fluxo seja estritamente necessário para aquele código funcionar). Vários
  commits assim compõem a mesma PR normalmente — a separação é por commit, não por PR.

---

## Pull Requests

O PR é a unidade de revisão — quem o lê chega **sem contexto nenhum**, e é
o que será lido antes do primeiro diff. Criado via `./pr`, nunca `gh pr
create --title/--body` diretamente (`tools/bin/gh` bloqueia). O comando lê e
valida `.pr-msg` e chama `gh pr create --base main`.

O PR só existe **depois de todos os commits** estarem feitos, na ordem. Antes
de montar a mensagem, confirmar `git status` limpo e levantar o estado real
da branch (`git log main..HEAD --reverse --format='%h %s'` e
`git diff main..HEAD --stat`) — e rodar as verificações **agora**, no commit
exato que será entregue.

```text
tipo(escopo): descrição no infinitivo         <- 1ª linha do arquivo

## Motivação
## Mudanças
## Contrato da API            (condicional)
## Testes
## Fora de escopo e riscos    (condicional)
## Commits
```

- **Título**: mesmas regras do commit (tipo, escopo da lista, infinitivo, minúscula, sem ponto final, até 72 caracteres,
  identificadores entre crases). Em *squash*, o título **é** a mensagem do histórico.
- **Motivação**: **prosa**, não lista. O problema concreto, o contexto em que aparece, a decisão que guiou a mudança e o
  porquê. Solução sem problema não é motivação; genérica não passa no validador.
- **Mudanças**: lista no infinitivo, com itens verificáveis no diff. Inclui documentação e testes, porque também são
  mudança.
- **Contrato da API** (condicional): só quando a mudança toca o que a extensão expõe — comandos, opções de configuração,
  argumentos que um comando aceita. Lista de `campo: valor`, nunca tabela.
- **Testes**: **evidência, não afirmação**. Checklist `- [x]` com o comando executado e o resultado — `compilar`,
  `lint`, contagem de testes e cobertura, cada commit conferido em separado; para correção de defeito, o teste que
  falhava antes e passa agora. Item marcado sem prova não vale. Se algo não passa em algum commit, diga. **Mudança que
  altera o que é desenhado no editor** inclui o item de verificação visual manual (o desenho não é verificável por teste
  automatizado, ver [`qualidade/TESTES.md`](../qualidade/TESTES.md)).
- **Fora de escopo e riscos** (condicional): o que ficou de fora e o que a mudança pode quebrar, inclusive o que **não**
  foi verificado. Declarar o risco mostra que foi identificado; omiti-lo é o que a revisão penaliza. Se há comportamento
  automático depois de abrir (merge automático), avise aqui.
- **Commits**: hash abreviado e mensagem de cada commit, **agrupados por natureza** em subtítulos `###`, nesta ordem e
  só os que existirem — `### Código de produção`, `### Testes`, `### Documentação`. Dentro do grupo, ordem cronológica;
  nunca uma lista única, nunca agrupado por tema. Os hashes saem do `git log` **depois** do último commit.
- `Refs: #NNN` no fim, se houver issue.

### Formato de leitura

- **Quebra manual em 72 colunas** em todo o corpo; o item de lista que passa da margem continua na linha seguinte, com
  dois espaços de recuo.
- Sem tabela e sem HTML no corpo. Heading só `##` e `###`. Lista com no máximo 2 níveis. Link `[texto](url)` só no corpo
  do PR, nunca em mensagem de commit.
- **Só afirma o que o leitor pode confirmar** no diff, nos commits ou na saída citada.
- Não aponta para o que ainda não existe de forma que pareça entregue: diga claramente o que **não** está ligado ainda,
  em "Fora de escopo e riscos".
- Sem `Co-Authored-By` nem linha de atribuição de ferramenta.

### Exemplo

```text
fix(dominio): preservar `$&` e `$'` na mensagem inline

## Motivação

Uma mensagem de diagnóstico que contivesse `$&`, `$'` ou `$$` aparecia
corrompida na tela, porque era passada a `String.replace` como texto de
substituição e o JavaScript interpreta essas sequências. Mensagens de
linguagens que usam `$` em nomes de variável (shell, PHP) são as mais
afetadas. A correção troca o texto de substituição por uma função, que
devolve o valor sem interpretá-lo.

## Mudanças

- Substituir o texto de substituição por função em
  `montarMensagemInline`.
- Cobrir `$&`, `$'` e `$$` no modelo padrão e em um modelo com `$fonte`.

## Testes

- [x] `compilar` sem erros em cada um dos 2 commits.
- [x] `lint` limpo em cada commit.
- [x] `testar:cobertura`: 214 testes, `dominio` em 100%.
- [x] O teste de `$&` falhava antes da correção e passa depois.

## Fora de escopo e riscos

- A formatação de `$source` e `$code` segue o mesmo caminho; não foi
  revisada nesta mudança além do que o teste cobre.
- Não houve verificação visual no editor.

## Commits

### Código de produção

- `a1b2c3d` fix(dominio): preservar `$&` e `$'` na mensagem inline

### Testes

- `d4e5f6a` test(dominio): cobrir sequências de substituição na mensagem
```

---

## Checklist de Commits

- [ ] Tipo do conjunto fechado e escopo da tabela — nunca de memória?
- [ ] Verbo no infinitivo, minúscula após os dois-pontos, sem ponto final?
- [ ] Título com até 72 caracteres, medido (e o corpo também, linha a linha)?
- [ ] Identificadores entre crases, nenhuma palavra em inglês solta?
- [ ] Idioma 100% português — commit, branch e PR?
- [ ] O corpo explica o porquê e só afirma o que este commit comprova?
- [ ] O corpo não aponta para o que ainda não existe no histórico?
- [ ] Mensagem escrita em `.commit-msg`, validada com `./commit --verificar` em passo separado, nunca `-m`?
- [ ] Mensagem relida contra o diff do índice, não contra a memória?
- [ ] Um commit = uma mudança lógica, e passa `compilar`, `lint` e testes sozinho?
- [ ] Sem `--amend`, `--no-verify` nem reescrita de histórico?
- [ ] Sem `Co-Authored-By` nem linha de atribuição?
- [ ] PR descreve o porquê, com evidência de teste e riscos declarados?

---

**Próximo:** [Observabilidade →](OBSERVABILIDADE.md)
