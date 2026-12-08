[← Voltar: VALIDACAO.md](VALIDACAO.md) · [Índice](../../PADRONIZACAO_INDEX.md) · [Próximo: PERFORMANCE.md
→](PERFORMANCE.md)

# Segurança — InlineLens

> **Nota sobre exemplos**: os trechos abaixo são ilustrativos — a regra
> normativa é o texto conceitual. Os nomes de campos do manifesto seguem a
> API do editor; os identificadores de comando e de opção são provisórios.

## Sobre Este Documento

Define a postura de segurança e de privacidade do projeto. O escopo é
diferente do de um aplicativo isolado: uma extensão **roda dentro do
processo do editor, com os mesmos privilégios do usuário** — lê e escreve
arquivos, abre endereços, executa comandos de outras extensões. Não há
isolamento entre ela e o resto da máquina. Por isso a segurança aqui não é
"quais permissões pedir" (não há permissões a pedir), e sim **o que a
extensão se recusa a fazer** e **como trata dado que não pode confiar**.

**Quando consultar**: ao adicionar qualquer dependência, comando, opção de
configuração, leitura/escrita de arquivo, link ou conteúdo exibido ao usuário.

---

## Modelo de Ameaça

| O que é | Por que importa |
|---|---|
| **Diagnósticos** vindos de outras extensões e de servidores de linguagem | Campos como mensagem, fonte e código são texto controlado por quem escreveu aquele servidor — e, indiretamente, pelo conteúdo do arquivo analisado. Um arquivo malicioso pode fazer um servidor emitir um diagnóstico com conteúdo escolhido pelo atacante |
| **Configuração do usuário e do espaço de trabalho** | Um repositório clonado pode trazer a sua própria configuração (`.vscode/settings.json`). Ela chega ao editor **antes** de o usuário ler o projeto |
| **Argumentos de comando e de links** | Vêm de `keybindings.json` e de links de comando exibidos em dicas flutuantes — texto serializado, sem garantia de formato |
| **Texto digitado pelo usuário como expressão regular** | Uma expressão mal escrita (ou escrita de propósito) pode travar o processo que o editor divide com todas as outras extensões |

O que é protegido: o conteúdo dos arquivos do usuário (inclusive segredos
que apareçam em mensagens de diagnóstico), a integridade do que está em
disco, a responsividade do editor e a cadeia de dependências distribuída.

---

## Nenhum Dado Sai do Dispositivo

A extensão **não faz nenhuma requisição de rede** e **não tem telemetria**.
Não há analytics, relatório remoto de falhas nem coleta de uso. Conteúdo de
diagnóstico e de documento existe apenas em memória, durante a atualização
das decorações, e é descartado depois. Em particular:

- Mensagem, fonte e código de diagnóstico **nunca** são gravados em log
  persistente nem enviados a lugar algum. O canal de saída do editor é
  efêmero e registra metadados (contagens, nomes de opção, duração), não o
  texto do problema (ver
  [`runtime/OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md)).
- Nenhuma dependência de produção faz chamada de rede — critério de rejeição
  automática ao adicionar uma dependência (ver "Dependências").

**A única saída deliberada** é a busca de um problema no navegador: o
comando de pesquisa monta um endereço com a mensagem do diagnóstico e o
entrega ao navegador padrão. Ele só acontece por **ação explícita do
usuário** (um clique em um botão rotulado como pesquisa), o texto é
codificado como componente de endereço, e a extensão não faz a requisição —
quem faz é o navegador. O modelo do endereço é configurável pelo usuário, e
em espaço de trabalho não confiável essa opção é ignorada (ver "Espaço de
Trabalho Não Confiável").

---

## Conteúdo Exibido em Dicas Flutuantes (Markdown)

A dica flutuante é a superfície mais sensível do projeto: ela renderiza
Markdown com texto de terceiros. Regras:

1. **Confiança mínima, por lista.** `isTrusted` nunca é `true` genérico —
   é sempre `{ enabledCommands: [...] }` com a lista exata dos comandos
   desta extensão que os botões usam. Um `true` permitiria que um link
   forjado executasse **qualquer** comando do editor, inclusive de outras
   extensões.
2. **Todo texto de terceiros é escapado.** Fonte, código e mensagem entram
   no Markdown por `appendText` (que escapa) ou dentro de um bloco de
   código — nunca concatenados em Markdown cru. HTML (`supportHtml`) só é
   ligado se um elemento do desenho exigir, e nenhum texto de terceiros
   entra em HTML.
3. **O argumento de um link de comando é entrada não confiável.** Volta
   como JSON e é validado por uma função `ler...` (ver
   [`VALIDACAO.md`](VALIDACAO.md)); um objeto de diagnóstico não é aceito
   "como está" só porque foi a própria extensão que o enviou.

```typescript
// CORRETO — confiança restrita; texto de terceiros escapado
const markdown = new MarkdownString(undefined, true);
markdown.isTrusted = { enabledCommands: [COMANDO_COPIAR_MENSAGEM, COMANDO_EXCLUIR_PROBLEMA] };
markdown.appendText(diagnostico.fonte ?? 'sem fonte');

// ERRADO — confia em todos os comandos e concatena texto de terceiros como Markdown
markdown.isTrusted = true;
markdown.appendMarkdown(`${diagnostico.fonte}(${diagnostico.codigo})`);
```

---

## Texto de Diagnóstico Nunca Vira Código ou Edição Sem Validação

Alguns comandos escrevem no disco a partir de campos de um diagnóstico — o
comando que desativa uma regra insere um comentário no documento com o
código da regra; o de exclusão grava a fonte e o código na configuração. Um
campo malicioso com quebra de linha ou sintaxe própria viraria **código
inserido no arquivo do usuário** com um clique.

- Todo texto derivado de diagnóstico que será **inserido num documento** ou
  **gravado na configuração** passa por uma função `ler...` que exige o
  formato esperado de identificador de regra (sem quebra de linha, sem
  aspas, sem delimitadores de comentário), e rejeita o resto.
- Escrita só acontece por **comando explícito** do usuário: nunca ao abrir
  um arquivo, ao receber um evento ou ao atualizar decorações.
- A escrita na configuração é sempre na **configuração global do usuário**,
  nunca na do espaço de trabalho (um repositório não pode ser alterado
  silenciosamente).

---

## Expressões Regulares do Usuário

Uma expressão regular com retrocesso catastrófico (`(a+)+$` e variações)
pode ocupar o processo por segundos ou minutos — e o processo é
**compartilhado por todas as extensões**, então o editor inteiro engasga.
JavaScript não oferece como interromper uma expressão regular em execução
nem como executá-la em um motor de tempo linear; por isso a mitigação é
reduzir a exposição, não eliminá-la:

- **Preferir texto simples.** A exclusão por trecho de mensagem é uma
  comparação de texto (sem diferenciar maiúsculas); expressão regular é a
  exceção, escolhida pelo usuário de forma explícita (o formato do objeto
  na configuração).
- **Compilar uma vez**, na leitura da configuração, nunca por diagnóstico
  nem por renderização (ver [`VALIDACAO.md`](VALIDACAO.md)). Expressão
  inválida vira erro tipado, não exceção.
- **Limitar o tamanho do texto de entrada.** A expressão só é aplicada a
  uma mensagem já limitada a um tamanho máximo, nunca ao texto bruto — uma
  mensagem de milhares de caracteres multiplica o custo.
- **Documentar o risco** onde a opção é descrita, em linguagem direta.

---

## Espaço de Trabalho Não Confiável

O editor distingue pastas em que o usuário declarou confiança. O manifesto
declara `capabilities.untrustedWorkspaces` com `supported: 'limited'` e
lista em `restrictedConfigurations` as opções que, vindas de um
espaço de trabalho **não confiável**, são ignoradas:

- as que contêm **expressão regular** (vetor de travamento);
- as que contêm **padrão de arquivo** ou **caminho** (vetor de leitura de arquivo);
- as que definem o **modelo do endereço** de pesquisa (vetor de redirecionamento).

A extensão continua funcionando nesse modo com as opções padrão e a
configuração global do usuário — só não aceita essas três categorias vindas
do repositório. A regra para opção nova: se o valor pode ser lido como
expressão, caminho, endereço ou comando, ela entra na lista.

---

## Arquivos: Só Pela API do Editor, Só no Espaço de Trabalho

- Leitura e escrita de arquivo usam a API de sistema de arquivos do editor
  (`workspace.fs`), **nunca** o módulo `fs` do Node — a API respeita sistemas
  de arquivos virtuais e funciona também na versão web do editor, onde `fs`
  não existe.
- A busca de arquivos de configuração de linter usa a busca do espaço de
  trabalho, com exclusão de `node_modules` e **limite de resultados**.
  Nenhuma opção permite apontar para fora do espaço de trabalho.
- Um arquivo só é lido para ser **exibido** (abrir no editor), nunca
  interpretado: o conteúdo de um arquivo de configuração de linter não é
  avaliado como código nem como expressão.

---

## O Que a Extensão Nunca Faz

Como não há isolamento, estas proibições são o equivalente de uma lista de
permissões negadas — todas verificadas por regra de lint ou revisão:

| Proibido | Por quê | Reforço |
|---|---|---|
| Executar código dinâmico (`eval`, `new Function`, `setTimeout` com texto) | Transforma texto de terceiros em código com privilégios do usuário | `no-eval`, `no-implied-eval`, `no-new-func` |
| Executar processos (`child_process`) | Mesmo motivo, ao nível do sistema operacional | `no-restricted-imports` |
| Usar `fs`/`path` do Node | Quebra a versão web e os sistemas de arquivos virtuais | `no-restricted-imports` |
| Fazer requisição de rede | Contradiz "nenhum dado sai do dispositivo" | revisão de dependência; `no-restricted-imports` de `http`/`https`/`fetch` |
| Ler variável de ambiente ou arquivo fora do espaço de trabalho | Nada no produto precisa disso | revisão |
| Escrever em disco sem comando explícito do usuário | Efeito colateral inesperado | revisão |
| Gravar segredo ou texto de diagnóstico em log | Persistência de dado sensível | revisão; ver `OBSERVABILIDADE.md` |

---

## Dependências

Tudo o que é dependência de produção **entra no artefato distribuído** e
roda com os privilégios do usuário — o custo de uma dependência é o de
código próprio. Antes de adicionar qualquer uma:

1. É genuinamente necessária, ou o problema se resolve com TypeScript e a API do editor?
2. Faz chamada de rede, ou tem coleta embutida? **Rejeitada por padrão se sim.**
3. Tem manutenção ativa e licença compatível com GPL-3.0-or-later?

Regras de manutenção: o arquivo de travamento de versões é versionado e a
instalação em CI usa a versão travada; a auditoria de vulnerabilidades
conhecidas é feita com a ferramenta do próprio gerenciador de pacotes, **sem
custo e sem plano pago**, em CI (falha em vulnerabilidade de severidade alta
ou crítica em dependência de produção). Dependência de desenvolvimento não
entra no artefato, mas também é revisada ao ser adicionada, porque executa
no ambiente de quem desenvolve.

---

## Segredos e Publicação

- Nenhum segredo (token de publicação, chave) vive no repositório. O token
  de publicação existe apenas nos segredos do CI, e o hook de pré-commit
  recusa conteúdo com aparência de segredo (ver
  [`CICD.md`](CICD.md#git-hooks)).
- O artefato publicado é gerado pelo CI a partir de uma tag, nunca da
  máquina de quem desenvolve (ver [`CICD.md`](CICD.md)).

---

## Correções de Segurança Saem Fora da Cadência

Os lançamentos acompanham o editor (ver
[`runtime/VSCODE.md`](../runtime/VSCODE.md)): uma correção comum espera o
próximo lançamento motivado por uma versão do editor. Uma **correção de
segurança não espera**: sai a qualquer momento, mesmo sem nenhuma mudança na
API do editor, pelo mesmo fluxo de tag e release (ver
[`CICD.md`](CICD.md#tag-e-release)).

A correção vale para a **linha atual**: não há backport para versões
anteriores da extensão, nem de segurança. Quem tem um editor abaixo do mínimo
recebe a correção ao atualizar o editor, e manter o editor atualizado é
responsabilidade de quem o usa.

---

## Checklist de Segurança

- [ ] Nenhuma chamada de rede nem telemetria nova?
- [ ] Texto de terceiros (fonte, código, mensagem) entra em Markdown só escapado ou em bloco de código?
- [ ] `isTrusted` é uma lista explícita de comandos, nunca `true`?
- [ ] Argumento de link de comando é validado como `unknown`?
- [ ] Texto de diagnóstico que vai para documento ou configuração passa por validação de formato?
- [ ] Escrita em disco só acontece por comando explícito, e na configuração global?
- [ ] Opção nova que contém expressão, caminho, endereço ou comando está em `restrictedConfigurations`?
- [ ] Expressão regular compilada uma vez, aplicada a texto de tamanho limitado?
- [ ] Arquivo lido/escrito só por `workspace.fs`, dentro do espaço de trabalho?
- [ ] Dependência nova avaliada pelos três critérios, sem rede, com licença compatível?
- [ ] Nenhum `eval`, `child_process`, `fs` ou `fetch` introduzido?
- [ ] Nenhum texto de diagnóstico gravado em log?
- [ ] Uma correção de segurança saiu sem esperar um lançamento motivado pelo editor?

---

**Próximo:** [Performance →](PERFORMANCE.md)
