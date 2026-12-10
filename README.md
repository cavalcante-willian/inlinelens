<div align="center">

<img src="img/icone.png" alt="Ícone do InlineLens" width="128" height="128">

# InlineLens

**Os erros e avisos do editor na própria linha do código, em português.**

[![Versão](https://img.shields.io/github/v/release/cavalcante-willian/inlinelens?include_prereleases&label=vers%C3%A3o)](https://github.com/cavalcante-willian/inlinelens/releases)
[![Licença](https://img.shields.io/github/license/cavalcante-willian/inlinelens?label=licen%C3%A7a)](LICENSE)
[![VS Code](https://img.shields.io/badge/VS%20Code-%E2%89%A5%201.142.0-007acc)](#compatibilidade)
[![Telemetria](https://img.shields.io/badge/telemetria-nenhuma-2ea44f)](#privacidade-e-segurança)

[Recursos](#recursos) · [Instalação](#instalação) · [Configuração](#configuração) · [Idioma](#idioma-e-tradução) ·
[Perguntas frequentes](#perguntas-frequentes) · [Contribuindo](#contribuindo)

</div>

---

Em vez de passar o mouse sobre o sublinhado ou abrir a aba **Problems**, você lê o problema ao lado do código que o
causou. O InlineLens mostra a mensagem de cada diagnóstico ao fim da linha, nas cores do seu tema, e traduz para o
português do Brasil as mensagens do TypeScript e do JavaScript.

```text
const total: number = "10";    O tipo 'string' não pode ser atribuído ao tipo 'number'.
const usado = leitura();
const resto = soma;            Não é possível encontrar o nome 'soma'.
```

## Recursos

| Recurso                        | Como funciona                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------ |
| **Mensagem na linha**          | O texto aparece ao fim da linha; com vários problemas, mostra o mais grave     |
| **Cores do tema**              | Erro, aviso, informação e dica usam as cores do seu tema                       |
| **Tradução para o português**  | Mais de 2 mil mensagens do TypeScript e do JavaScript, traduzidas na extensão  |
| **Qualquer fonte**             | Mostra o que qualquer extensão publicar, como o ESLint, e não só o TypeScript  |
| **Modelo da mensagem**         | Você escolhe o formato, com fonte, código, severidade, quantidade e linhas     |
| **Esconder o que não importa** | Por fonte, trecho, expressão regular ou arquivo, e um comando para a linha     |
| **Leve**                       | Espera um instante antes de um problema novo e limita as mensagens por arquivo |
| **Privada**                    | Sem requisição de rede e sem telemetria                                        |

## Instalação

Procure por **InlineLens** na aba de extensões do editor, ou instale o arquivo `.vsix` de uma
[release do GitHub](https://github.com/cavalcante-willian/inlinelens/releases) com o comando **Extensions: Install from
VSIX**. Requer o VS Code 1.142.0 ou mais novo.

A extensão ativa sozinha quando o editor termina de abrir. Não há nada a configurar para começar: abra um arquivo
TypeScript ou JavaScript com um erro e a mensagem aparece, em português, ao fim da linha.

## Configuração

Todas as opções ficam na seção `inlinelens` das configurações do editor, em **Settings** ou no `settings.json`:

```jsonc
{
	// Mostra a fonte e o código antes da mensagem: ts(2322): O tipo 'string' não pode ser atribuído...
	"inlinelens.mensagem.modelo": "$fonte($codigo): $mensagem",

	// Esconde uma regra do ESLint em vez de todo o ESLint
	"inlinelens.exclusao.fontes": ["eslint(padded-blocks)"],

	// Volta a mostrar as mensagens como a fonte as publica
	"inlinelens.mensagem.idioma": "original",
}
```

| Opção                                    | Padrão      | O que faz                                                                         |
| ---------------------------------------- | ----------- | --------------------------------------------------------------------------------- |
| `inlinelens.mensagem.modelo`             | `$mensagem` | O formato do texto mostrado. Veja as variáveis abaixo.                            |
| `inlinelens.mensagem.maximoDeCaracteres` | `500`       | O tamanho máximo da mensagem. Acima dele, ela é cortada com reticências.          |
| `inlinelens.mensagem.maximoDeMensagens`  | `1000`      | O máximo de linhas com mensagem num documento. Acima dele, só as linhas visíveis. |
| `inlinelens.mensagem.margem`             | `4ch`       | A distância entre o fim da linha e a mensagem, como medida de CSS.                |
| `inlinelens.mensagem.idioma`             | `pt-br`     | `pt-br` traduz a mensagem; `original` a mostra como a fonte a publicou.           |
| `inlinelens.exclusao.fontes`             | `[]`        | Fontes a esconder, como `eslint` ou `eslint(padded-blocks)`.                      |
| `inlinelens.exclusao.mensagens`          | `[]`        | Trechos de texto: esconde o diagnóstico cuja mensagem os contém.                  |
| `inlinelens.exclusao.expressoes`         | `[]`        | Expressões regulares: esconde o diagnóstico cuja mensagem casa com elas.          |
| `inlinelens.exclusao.padroesDeArquivo`   | `[]`        | Padrões de arquivo (glob) dos documentos em que nada é mostrado.                  |
| `inlinelens.atraso.atrasoEmMs`           | `100`       | Quanto esperar, em milissegundos, antes de mostrar um problema novo.              |

Com `maximoDeMensagens` em `0` não há limite. Com `atrasoEmMs` em `0` o problema aparece de imediato, e um problema
corrigido some na hora em qualquer caso.

<details>
<summary><strong>As variáveis do modelo da mensagem</strong></summary>

<br>

- `$mensagem`: o texto do diagnóstico, já traduzido quando há tradução.
- `$fonte` e `$codigo`: quem publicou o diagnóstico e o código dele, como `ts` e `2322`.
- `$severidade`: a gravidade, como `erro`, `aviso`, `informacao` ou `dica`.
- `$quantidade`: quantos problemas a linha tem.
- `$linhaInicial` e `$linhaFinal`: as linhas, contadas a partir de 1.

`$fonte`, `$codigo` e `$quantidade` somem, com a pontuação em volta, quando não há valor: o diagnóstico sem código não
deixa colchetes vazios, e `$quantidade` só aparece quando a linha tem mais de um problema. Por exemplo,
`[$codigo] $mensagem ($quantidade)` mostra `[2322] O tipo 'string' não pode ser atribuído ao tipo 'number'.` numa linha
com um problema, e acrescenta ` (2)` numa com dois.

</details>

### Comando

**InlineLens: Excluir o problema da linha do cursor** esconde o problema que a linha do cursor mostra. Ele acrescenta
`fonte(codigo)`, ou só `fonte` quando o diagnóstico não tem código, a `inlinelens.exclusao.fontes` nas configurações do
usuário. O comando não tem atalho de teclado: atribua um em **Keyboard Shortcuts**, se quiser.

## Idioma e tradução

Com `inlinelens.mensagem.idioma` em `pt-br`, as mensagens do **TypeScript e do JavaScript** aparecem em português. As
das outras fontes, como o ESLint, aparecem como a fonte as publica. Uma mensagem do TypeScript que não está nos
modelos da extensão também fica como veio.

A tradução não usa serviço nenhum: os modelos das mensagens vêm no pacote, derivados das tabelas oficiais do compilador
do TypeScript, e a extensão os aplica localmente. Os argumentos da mensagem, como o nome de uma variável, são copiados
sem alteração.

A extensão só altera o que desenha ao fim da linha. A aba **Problems**, o texto que aparece ao passar o mouse e as
mensagens de qualquer outra parte do editor continuam como a extensão do TypeScript as publica, porque são dela.

## Compatibilidade

| Item                         | Situação                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------- |
| VS Code                      | 1.142.0 ou mais novo                                                                  |
| Computador e web             | O pacote tem um destino para cada um                                                  |
| Espaços de trabalho virtuais | Suportados                                                                            |
| Espaços não confiáveis       | Suporte limitado: as opções de expressão regular e de padrão de arquivo são ignoradas |
| Fontes de diagnóstico        | Todas as que o editor tem; só o TypeScript e o JavaScript são traduzidos              |

## Privacidade e segurança

O InlineLens não faz requisição de rede e não coleta telemetria: nada sai do seu computador. Ele lê os diagnósticos
que o editor já tem e as suas configurações, e só grava uma configuração quando você aciona o comando de excluir o
problema, e então só a lista `inlinelens.exclusao.fontes`, nas configurações do usuário.

Uma expressão regular escrita à mão pode travar o editor, então ela é ignorada em espaços de trabalho não confiáveis, e
os trechos de texto são a opção recomendada. A postura de segurança do projeto está em
[`docs/padronizacao/qualidade/SEGURANCA.md`](docs/padronizacao/qualidade/SEGURANCA.md).

## Perguntas frequentes

<details>
<summary><strong>A aba Problems continua em inglês. É defeito?</strong></summary>

<br>

Não. Aquela aba mostra os diagnósticos como a extensão do TypeScript os publica, e o InlineLens não altera o que outra
extensão publica. Ele só controla o texto que desenha ao fim da linha.

</details>

<details>
<summary><strong>Funciona com o ESLint e com outras extensões?</strong></summary>

<br>

Mostra, sim: o InlineLens exibe os diagnósticos de qualquer fonte que o editor tenha. A tradução é que só existe para o
TypeScript e o JavaScript; as mensagens das outras fontes aparecem como elas as publicam.

</details>

<details>
<summary><strong>Como escondo um tipo de problema?</strong></summary>

<br>

Ponha a fonte em `inlinelens.exclusao.fontes` (`eslint`, ou `eslint(padded-blocks)` para uma regra só), um trecho do
texto em `inlinelens.exclusao.mensagens`, ou use o comando **InlineLens: Excluir o problema da linha do cursor** sobre
uma linha que mostra o problema.

</details>

<details>
<summary><strong>A mensagem está cortada, ou some em arquivos grandes.</strong></summary>

<br>

Aumente `inlinelens.mensagem.maximoDeCaracteres` para a mensagem cortada, e `inlinelens.mensagem.maximoDeMensagens` (ou
ponha `0`) se um documento tem mais linhas com problema do que o limite. Acima do limite, só as linhas visíveis recebem
a mensagem.

</details>

<details>
<summary><strong>Uma mensagem do TypeScript apareceu em inglês.</strong></summary>

<br>

Os modelos de tradução foram gerados a partir da versão 6.0.3 do compilador. Se o TypeScript do seu editor publica uma
mensagem que não casa com nenhum modelo, ela fica como veio, e não com uma tradução errada. Abra uma
[issue](https://github.com/cavalcante-willian/inlinelens/issues) com a mensagem e a versão do editor.

</details>

## Contribuindo

Requisitos: Node.js 26 (versão em `.nvmrc`) e pnpm 12.24.0 (versão em `packageManager`).

```bash
pnpm install --frozen-lockfile # instala as dependências travadas
pnpm run compilar              # verifica os tipos (modo estrito)
pnpm run lint                  # ESLint: estilo, camadas, documentação, segurança
pnpm run verificar:formato     # Prettier
pnpm run testar:cobertura      # testes unitários, com gate de 100% em dominio e aplicacao
pnpm run testar:integracao     # testes dentro do editor real (aceita a versão: 1.142.0)
pnpm run construir             # empacota os dois destinos (computador e web)
pnpm run empacotar             # gera o .vsix em artefatos/
```

Para depurar, abra a pasta no VS Code e use a configuração **Executar extensão** (F5).

As regras de código, estrutura, testes, segurança e fluxo de commits estão em
[`docs/padronizacao/`](docs/padronizacao/). Os commits e os pull requests são escritos em português, no formato descrito
em [`COMMITS.md`](docs/padronizacao/runtime/COMMITS.md).

## Licença

[GPL-3.0-or-later](LICENSE).

Os catálogos de tradução de `catalogos/typescript/` são derivados das mensagens do compilador TypeScript, de Microsoft
Corporation, sob a licença Apache-2.0. A origem, as alterações e o texto da licença estão em
[`catalogos/typescript/`](catalogos/typescript/AVISO.md).
