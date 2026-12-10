[← Voltar: PERFORMANCE.md](PERFORMANCE.md) · [Índice](../../PADRONIZACAO_INDEX.md) · [Próximo: CICD.md →](CICD.md)

# Build — InlineLens

> **Nota sobre exemplos**: os trechos abaixo são ilustrativos — a regra
> normativa é o texto conceitual. Os nomes de scripts são os que os demais
> documentos já citam; este é o lugar onde passam a ser definidos.

## Sobre Este Documento

Define a configuração de build — compilador, empacotamento, scripts,
versões — e a política de toolchain.

**Quando consultar**: ao adicionar uma dependência, um script, ou ao tocar
`package.json`, `tsconfig*.json`, `webpack.config.js` ou `.vscodeignore`.

---

## Pacote Único, Camadas por Pasta

O projeto é **um único pacote**: as camadas (`dominio`, `aplicacao`,
`adaptadores`, `composicao`) são pastas de `src/`, não pacotes separados
(ver [`fundamentos/ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)). Consequência
direta para o build: **o compilador não impede um import indevido entre
camadas** — quem impede é o lint, e por isso `pnpm run lint` é gate
obrigatório tanto no `./push` quanto no CI (ver [`CICD.md`](CICD.md)).

---

## Scripts

Todo comando do ciclo de desenvolvimento é um script de `package.json`. O
`./push` e o CI chamam estes mesmos scripts — nunca uma sequência de
comandos reescrita à mão em outro lugar.

| Script | O que faz |
|---|---|
| `compilar` | Verificação de tipos dos três projetos TypeScript (`tsconfig.build.json`, `tsconfig.json` e `teste/integracao/tsconfig.json`), em modo estrito, sem gerar arquivos |
| `lint` | ESLint em todo o projeto: estilo, regras de camada, de segurança e de documentação |
| `lint:corrigir` | O mesmo, aplicando as correções automáticas |
| `verificar:formato` | Prettier em modo de verificação |
| `formatar` | Prettier gravando a formatação |
| `testar` | Testes unitários (Vitest), em Node, sem o editor |
| `testar:cobertura` | Os mesmos, com gate de 100% em `dominio` e `aplicacao` (ver [`TESTES.md`](TESTES.md)) |
| `testar:integracao` | Compila e roda os testes dentro do editor real (`teste/integracao/`); a versão do editor é um argumento (`pnpm run testar:integracao 1.142.0`; padrão: `stable`) |
| `documentar` | Gera a documentação HTML (TypeDoc) em `documentacao_gerada/`; falha em link inválido |
| `construir` | Empacotamento de produção dos dois destinos (`dist/node/` e `dist/web/`) |
| `observar` | Empacotamento em modo desenvolvimento, reconstruindo a cada alteração (usado pela execução F5 do editor) |
| `empacotar` | Gera o arquivo instalável em `artefatos/` (o `vsce` executa `construir` antes, pelo gancho `vscode:prepublish`) |

Ainda **não implementados**, previstos nos documentos: `medir` (benchmarks de
`teste/desempenho/`, ver [`PERFORMANCE.md`](PERFORMANCE.md)), `verificar:tipos` e
`verificar:compatibilidade` (o radar, ver [`runtime/VSCODE.md`](../runtime/VSCODE.md)).

---

## TypeScript — Dois Arquivos de Configuração

| Arquivo | Escopo | Uso |
|---|---|---|
| `tsconfig.json` | `src/` **e** `teste/` | Verificação de tipos e editor (`compilar`); testes também são checados em modo estrito |
| `tsconfig.build.json` | **só** `src/` | Empacotamento — nada de teste, fake ou fixture é alcançado (ver [`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)) |

Ambos mantêm ligadas as opções estritas listadas em
[`codigo/TYPESCRIPT.md`](../codigo/TYPESCRIPT.md). O **alvo de linguagem**
(`target`) é o menor suportado pela versão mínima do editor declarada em
`engines.vscode` (ver "Alvo de Plataforma") — nunca um alvo mais novo "porque
compila".

---

## Empacotamento (webpack)

O código é empacotado em arquivos únicos e minificados — o tempo de
carregamento da extensão cresce com o que ela carrega (ver
[`PERFORMANCE.md`](PERFORMANCE.md)).

- **Entrada**: `src/extensao.ts` (ponto de entrada; ver `ESTRUTURA.md`).
- **Externo**: o módulo `vscode` nunca é empacotado — o editor o fornece em
  execução.
- **Dois destinos a partir do mesmo código**: um para o processo Node do
  editor (campo `main` do manifesto) e um para o ambiente web (campo
  `browser`). Como o código não usa nenhuma API exclusiva do Node (ver
  [`SEGURANCA.md`](SEGURANCA.md)), a **única** diferença entre os dois é o
  alvo de empacotamento — nenhum código muda por destino.
- **Produção**: minificado, sem mapa de código-fonte dentro do pacote.
- **Desenvolvimento**: com mapa de código-fonte, para a depuração F5.

---

## Dependências e Versões

- **Uma declaração por dependência**, em `package.json`; nenhuma versão
  duplicada ou repetida em outro arquivo.
- **Arquivo de travamento versionado.** A instalação em CI e no `./push` usa
  a versão travada (`pnpm install --frozen-lockfile`), nunca uma resolução nova. Atualizar uma
  dependência é uma mudança deliberada, num commit próprio.
- **Gerenciador: pnpm, versão exata** em `packageManager` (e em `engines.pnpm`,
  que o `engineStrict` torna obrigatório). A ação composta
  `.github/actions/preparar` confere Node (`.nvmrc`) e pnpm (`packageManager`)
  contra o que o runner tem e falha dizendo qual lado diverge; só depois instala
  com `pnpm install --frozen-lockfile`. Duas fontes de versão sem conferência
  seriam duas versões.
- **Política de instalação** em `pnpm-workspace.yaml` (o `.npmrc` fica só para
  autenticação e registro):
  - `allowBuilds`: script de instalação de dependência só roda se estiver
    listado como `true`; pacote novo com script falha a instalação até alguém
    decidir. Hoje nenhum roda.
  - `minimumReleaseAge` (padrão de 1 dia): versão publicada há menos de um dia
    não é resolvida. Versão recente demais se resolve fixando a anterior, e
    não abrindo exceção em `minimumReleaseAgeExclude`.
  - `overrides`: só para peer incompatível de pacote de terceiros que o projeto
    não controla, sempre com o motivo em comentário.
  - Chave desconhecida no arquivo falha o comando: erro de digitação não passa
    em silêncio.
- **Argumentos de script não levam `--`.** O pnpm repassa o `--` literalmente
  (`pnpm run testar:integracao 1.142.0`, e não `-- 1.142.0` como no npm).
- **Tudo que entra no pacote distribuído é `dependencies`**, mesmo sendo
  empacotado — assim a auditoria de produção (ver
  [`SEGURANCA.md`](SEGURANCA.md)) enxerga exatamente o que roda com os
  privilégios do usuário. Ferramenta de desenvolvimento (compilador, lint,
  executor de testes, empacotador) é `devDependencies`.
- **Mínimo necessário.** Nenhuma dependência faz chamada de rede; nova
  dependência é avaliada pelos três critérios de
  [`SEGURANCA.md`](SEGURANCA.md).
- **TypeScript fora da série 7, por enquanto.** O lint e a ferramenta do radar
  dependem da API de análise do compilador, e a série 7 não a oferece de forma
  utilizável hoje. Conferido em dezembro de 2026:
  - na 7.0.2 (a `latest`), o caminho clássico (`createProgram` etc.) não
    existe; há uma API nova apenas sob `typescript/unstable/*`, instável pelo
    próprio nome;
  - o `typescript-eslint` 8.74.0 declara suporte a `typescript >=4.8.4 <6.1.0`,
    ou seja, **não** cobre a 7 (nem a 6.1); só há preparação para a 7.1, ainda
    em beta (`rc`), como dependência opcional separada.

  O projeto usa **uma única versão** do TypeScript — compilador, lint e radar
  — dentro da faixa que o `typescript-eslint` aceita (menor que 6.1.0): a série
  6.0 (conferida a 6.0.3: tem a API de análise e compila o código de teste
  existente em modo estrito; a 5.9.3 também). Reavalia quando o
  `typescript-eslint` passar a suportar uma versão estável da 7.

Uma versão pode precisar ficar **para trás** do que existe: o pacote de
tipos da API do editor (`@types/vscode`) **nunca** é de versão superior ao
mínimo declarado em `engines.vscode` — a ferramenta de empacotamento recusa
o pacote nessa situação, e, mais importante, tipos mais novos que o mínimo
deixariam o código usar uma API que a versão mínima não tem. Subir um sobe o
outro, na mesma mudança.

Os tipos **não são publicados para toda versão do editor**. A regra é a
**maior versão de tipos publicada que não passe do mínimo**: com o mínimo em
1.142.0, os tipos são os da 1.140.0 (não há pacote para a 1.142.0). O código
compila contra esses tipos e roda, na integração, na versão mínima e na
estável (ver [`CICD.md`](CICD.md)).

Esse pacote tem lacunas que não se explicam só pela API: há versões do editor
sem pacote (hoje o editor estável é a 1.149.0 e o último pacote é o da
1.146.0) e há pacotes sem nenhuma mudança de declaração em relação ao
anterior (só o cabeçalho com o número da versão). Por isso "a maior versão
publicada que não passe do mínimo" **não é garantidamente idêntica** à API do
mínimo — foi conferida, nas duas versões testadas, comparando o arquivo de
declarações do editor com o pacote: o da 1.142.0 e o pacote 1.140.0 têm
declarações idênticas (só comentários diferem), e o mesmo vale para a 1.149.0
e o pacote 1.146.0. A conferência se repete ao subir o mínimo (ver
[`CICD.md`](CICD.md)).

---

## Alvo de Plataforma

`engines.vscode` declara **uma única versão mínima** do editor. Ela **sobe
quando for preciso** — para usar uma API nova, ou quando uma API usada mudou
de forma — e no lançamento cumulativo de 3 meses, quando vai para a versão
estável atual do editor (ver [`runtime/VSCODE.md`](../runtime/VSCODE.md)). Quem
tem um editor abaixo do mínimo continua recebendo a versão anterior da
extensão: o editor escolhe a versão compatível, e por isso as versões
anteriores nunca são despublicadas.

Nenhum código novo introduz verificação de versão do editor
(`if (version.startsWith(...))`) para suportar uma versão mais antiga: a
compatibilidade é pelo `engines.vscode`, não por código. O `@types/vscode`
acompanha esse mínimo (seção acima).

---

## Versão da Extensão — Fonte Única

`version` vive no `package.json` — fonte única, lida pelos fluxos de tag e de
publicação (ver [`CICD.md`](CICD.md#tag-e-release)).

- **Versão estável é `X.Y.Z`.** O fluxo automático só tagueia
  `v<maior>.<menor>.<correção>`; qualquer outro formato é **pulado**, sem
  falhar e sem criar tag. Um pré-lançamento usa `X.Y.Z-sufixo` (`0.2.0-beta.1`,
  `0.2.0-alpha`) e só sobe por disparo manual do fluxo de tag, publicando uma
  release do GitHub marcada como pré-lançamento, nunca na loja (ver
  [`CICD.md`](CICD.md#tag-e-release)).
- Alterar a versão = editar `version` nesse arquivo, e só ali. Nenhuma
  constante de versão no código-fonte, nenhuma cópia em README.
- A **licença** declarada em `package.json` é `GPL-3.0-or-later` (identificador
  SPDX), coerente com o arquivo `LICENSE`.

---

## Versão do Node — Fixa, Nunca a do Sistema

O ambiente de desenvolvimento e o CI usam a **mesma versão do Node**, uma
versão de suporte de longo prazo fixada em um arquivo de versão (`.nvmrc`)
lido pelo `.envrc` do repositório (ativado por `direnv`) e pelo CI. Sem esse
pin, o build pode quebrar localmente de um jeito que **não se manifesta no
CI** (ou o contrário) por diferença de versão da ferramenta — exatamente o tipo
de falha que só aparece na máquina de quem desenvolve.

Não confundir com o Node **do editor** em que a extensão roda: esse é o do
`engines.vscode` e determina o `target` da compilação, não a versão usada para
construir.

---

## O Que Vai no Pacote

O arquivo instalável contém **só** o necessário para executar: o código
empacotado, o manifesto, `LICENSE`, `README.md`, os recursos estáticos de
`img/` e os catálogos de tradução de `catalogos/`, com a licença e o aviso de
origem de cada um. O `.vscodeignore` é uma **lista de permissão**, não de
exclusão — ignora tudo e libera apenas o que entra:

```text
**
!dist/**
!package.json
!README.md
!LICENSE
!img/**
!catalogos/**
dist/**/*.map
```

Assim, um arquivo novo de desenvolvimento (configuração, script, documento)
fica de fora por padrão, sem exigir uma nova linha de exclusão que alguém
esqueça. Conferido gerando o pacote: `LICENSE`, `package.json`, `README.md` e os
dois destinos de `dist/`, sem código-fonte, testes nem configuração.

Como o código já está empacotado, a geração do instalável **não** reinstala
dependências (`--no-dependencies`): o pacote leva exatamente o que o
empacotamento embutiu.

---

## Saída de Build

Um único artefato instalável (`.vsix`) gerado pelo CI a partir de uma tag
(ver [`CICD.md`](CICD.md)) — nunca da máquina de quem desenvolve.

---

**Próximo:** [CI/CD →](CICD.md)
