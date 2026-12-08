<div align="center">

# Índice de Padronização — InlineLens

**Padrões obrigatórios · base de todo código, teste e ferramenta do projeto**

</div>

---

> **Nota sobre exemplos**: os trechos de código abaixo são ilustrativos — a
> regra normativa é o texto de cada documento linkado, não os nomes exatos
> exibidos aqui.

<!-- -->

> [!IMPORTANT]
> **InlineLens: extensão do VS Code que mostra erros, avisos e demais
> diagnósticos do editor na própria linha do código.**
>
> Stack: **TypeScript** (série 6.0, modo estritíssimo) · **pnpm** · **Vitest** e
> **Mocha** com `@vscode/test-electron` · **webpack** (computador e web) ·
> arquitetura em camadas imposta pelo lint · licença **GPL v3 ou posterior**.
>
> Sem rede, sem telemetria: nada sai do computador de quem usa. A versão mínima
> do editor suportada acompanha o `engines.vscode` do `package.json`.

---

## Sumário

- [Como Ler](#como-ler)
- [Fundamentos](#fundamentos)
- [Código](#código)
- [Runtime](#runtime)
- [Qualidade](#qualidade)
- [Regras de Ouro](#regras-de-ouro)
- [Checklist Pré-Commit](#checklist-pré-commit)
- [Referências Externas](#referências-externas)

---

## Como Ler

Este índice organiza **todos os padrões obrigatórios** do projeto. Cada
documento está interligado e deve ser lido na **ordem apresentada**:
estrutura primeiro, qualidade por último. Cada um termina com um checklist
próprio, que é o que se confere antes de abrir um PR.

> [!TIP]
> Quem está chegando agora: comece por
> [ESTRUTURA.md](padronizacao/fundamentos/ESTRUTURA.md) e siga a ordem
> numerada. Para uma tarefa específica, a coluna "Quando consultar" abaixo
> aponta o documento.

<!-- -->

> Não há registro separado de decisões nem de princípios: a escolha e o motivo
> ficam **no documento que detém o assunto**, e mudar uma regra é um PR que
> altera esse documento.

---

## Fundamentos

| # | Documento | Quando consultar |
|---|---|---|
| 1 | [**Organização Estrutural**](padronizacao/fundamentos/ESTRUTURA.md) | Ao criar ou mover arquivo e pasta; a regra de dependência entre camadas; onde vivem testes, fakes e configuração |

## Código

| # | Documento | Quando consultar |
|---|---|---|
| 2 | [**Nomenclatura e Convenções**](padronizacao/codigo/NOMENCLATURA.md) | Ao nomear qualquer coisa; o glossário fechado de termos em inglês |
| 3 | [**Valores, Tipos e Temporalidade**](padronizacao/codigo/VALORES.md) | Unidades no nome, tipos de marca (`Linha`), constantes, tempo |
| 4 | [**Condicionais e Fluxo de Controle**](padronizacao/codigo/CONDICIONAIS.md) | Antes de escrever um `if`, um `switch` ou um laço |
| 5 | [**Documentação de Código**](padronizacao/codigo/DOCUMENTACAO.md) | TSDoc, o que documentar além do óbvio, `README.md` por camada |
| 6 | [**TypeScript**](padronizacao/codigo/TYPESCRIPT.md) | Restrições da linguagem: tipos, imports e aliases, classes, supressão do lint |

## Runtime

| # | Documento | Quando consultar |
|---|---|---|
| 7 | [**Commits**](padronizacao/runtime/COMMITS.md) | Mensagem de commit e de PR, escopos, branches |
| 8 | [**Observabilidade**](padronizacao/runtime/OBSERVABILIDADE.md) | Log local, canal de saída, sem telemetria |
| 9 | [**Concorrência**](padronizacao/runtime/CONCORRENCIA.md) | Eventos assíncronos do editor, temporizadores, cancelamento, atraso |
| 10 | [**Particularidades da Plataforma VS Code**](padronizacao/runtime/VSCODE.md) | API do editor, compatibilidade pelo mínimo, período de cobertura, radar |

## Qualidade

| # | Documento | Quando consultar |
|---|---|---|
| 11 | [**Testes**](padronizacao/qualidade/TESTES.md) | Unitário, integração no editor real, gate de cobertura, fakes |
| 12 | [**Erros**](padronizacao/qualidade/ERROS.md) | `Resultado<T, E>` contra `undefined`; como cada erro chega ao usuário |
| 13 | [**Validação**](padronizacao/qualidade/VALIDACAO.md) | Entrada externa, funções `ler...`, configuração inválida |
| 14 | [**Segurança**](padronizacao/qualidade/SEGURANCA.md) | Sem rede, espaço de trabalho não confiável, expressão regular do usuário, cadeia de suprimento |
| 15 | [**Performance**](padronizacao/qualidade/PERFORMANCE.md) | Orçamento por evento, trabalho por linha visível, medição |
| 16 | [**Build**](padronizacao/qualidade/BUILD.md) | Scripts, pnpm, dependências, empacotamento, versão, alvo de plataforma |
| 17 | [**CI/CD**](padronizacao/qualidade/CICD.md) | Pipeline, gate de merge, tag e publicação, radar de compatibilidade |

> Todos os documentos são **obrigatórios**. A numeração indica a ordem
> sugerida de leitura.

---

## Regras de Ouro

Resumo executivo das regras que aparecem em mais de um documento.

<details>
<summary><b>Português integral, sem acento nos identificadores</b></summary>

```typescript
// CORRETO
interface ResultadoDaLeitura {
	readonly linha: Linha;
	readonly mensagem: string;
}

// ERRADO
interface ReadResult {
	readonly line: Linha;
	readonly mensagemDaLinha: string; // misturou os idiomas
}
```

Vale para identificadores, comentários, logs, commits, branches e PRs. Os
nomes que a API do editor exige (`activate`, `deactivate`) e o glossário
fechado de [`NOMENCLATURA.md`](padronizacao/codigo/NOMENCLATURA.md) são as
únicas exceções.

</details>

<details>
<summary><b>Um item público por arquivo, com o nome do arquivo</b></summary>

Sem `index.ts`, sem re-exportação, sem `export default`. A documentação de uma
camada é o `README.md` dela, e ele muda no mesmo PR que muda o contrato ou as
subpastas da camada. Ver [`ESTRUTURA.md`](padronizacao/fundamentos/ESTRUTURA.md) e
[`DOCUMENTACAO.md`](padronizacao/codigo/DOCUMENTACAO.md).

</details>

<details>
<summary><b>Camadas impostas pelo lint, e alias no lugar de <code>../</code></b></summary>

`dominio` e `aplicacao` nunca importam `vscode`; só os adaptadores e a
composição o fazem. Os imports usam `@/` (`src/`) e `@teste/` (`teste/`), e
subir de pasta com `../` falha o lint.

```typescript
// CORRETO
import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';

// ERRADO
import type { Diagnostico } from '../diagnostico/Diagnostico';
```

</details>

<details>
<summary><b>Erros tipados; sem valor mágico, sem captura genérica, sem <code>any</code></b></summary>

Função que pode falhar com causa distinta devolve `Resultado<T, E>`; ausência
semântica é `T | undefined`. Dado externo entra como `unknown` e é validado uma
única vez, na borda. Ver [`ERROS.md`](padronizacao/qualidade/ERROS.md) e
[`VALIDACAO.md`](padronizacao/qualidade/VALIDACAO.md).

</details>

<details>
<summary><b>Sem rede e sem telemetria: não é detalhe, é o produto</b></summary>

A extensão não faz requisição de rede nem coleta dado de uso. O lint proíbe
`fetch`, `XMLHttpRequest` e `WebSocket` em `src/`. Ver
[`SEGURANCA.md`](padronizacao/qualidade/SEGURANCA.md) e
[`OBSERVABILIDADE.md`](padronizacao/runtime/OBSERVABILIDADE.md).

</details>

<details>
<summary><b>Compatibilidade pelo mínimo, nunca por ramificação de versão</b></summary>

O `engines.vscode` é o mecanismo: o editor oferece a cada pessoa a última
versão da extensão que ele suporta, e as versões antigas nunca são
despublicadas. O código não decide nada pela versão do editor. Ver
[`VSCODE.md`](padronizacao/runtime/VSCODE.md).

</details>

<details>
<summary><b>Cada ferramenta cuida só da sua parte</b></summary>

`.editorconfig` define o layout, o Prettier o estilo e a ordem dos imports, o
ESLint a semântica, o `tsc` os tipos. Uma ferramenta nunca repete nem
contradiz a outra, e regra nova entra na ferramenta dona do assunto, nunca
como convenção de revisão. Ver [`BUILD.md`](padronizacao/qualidade/BUILD.md).

</details>

<details>
<summary><b>Testes ao lado de <code>src/</code>, nunca dentro, e nunca simulando o <code>vscode</code></b></summary>

Todo teste, fake e fixture mora em `teste/`. O módulo `vscode` só existe dentro
do editor, então a API do editor é testada por integração no editor real, e
nunca por dublê de módulo. Ver [`TESTES.md`](padronizacao/qualidade/TESTES.md).

</details>

---

## Checklist Pré-Commit

Cada documento tem seu próprio checklist detalhado. Resumo mínimo
transversal antes de qualquer commit:

- [ ] Identificadores, comentários e mensagens em português (exceto o glossário fechado)
- [ ] Nenhum arquivo novo exporta mais de um item público, e o nome do arquivo é o do item
- [ ] Nenhum `index.ts`, `export default`, `any`, `!`, `as` ou `enum` foi introduzido
- [ ] Import entre pastas por `@/` ou `@teste/`, nunca por `../`
- [ ] Todo item público tem TSDoc, e o `README.md` da camada afetada descreve o estado atual
- [ ] Toda função falível devolve `Resultado` ou ausência explícita, nunca valor mágico
- [ ] Nenhuma concorrência nova sem descrição em `CONCORRENCIA.md`
- [ ] Nenhuma dependência nova faz chamada de rede, nem roda script de instalação sem decisão
- [ ] Teste espelhando o arquivo novo em `teste/`, e `pnpm run compilar`, `lint` e `testar:cobertura` limpos
- [ ] Mensagem de commit em Conventional Commits português, com escopo da lista do projeto

---

## Referências Externas

| Recurso | Link |
|---|---|
| VS Code Extension API | <https://code.visualstudio.com/api> |
| Extension Capabilities (Virtual Workspaces, Workspace Trust) | <https://code.visualstudio.com/api/extension-guides/virtual-workspaces> |
| TypeScript Handbook | <https://www.typescriptlang.org/docs/handbook/intro.html> |
| TSDoc | <https://tsdoc.org/> |
| Conventional Commits (PT-BR) | <https://www.conventionalcommits.org/pt-br/v1.0.0/> |
| GNU GPL v3 | <https://www.gnu.org/licenses/gpl-3.0.html> |
| Clean Architecture (Uncle Bob) | <https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html> |

---

<div align="center">

**[Organização Estrutural →](padronizacao/fundamentos/ESTRUTURA.md)**

</div>
