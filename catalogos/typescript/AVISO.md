# Origem e licença dos catálogos do TypeScript

Os arquivos desta pasta (`original.json` e `pt-br.json`) são derivados das mensagens de diagnóstico do compilador
**TypeScript**, de Microsoft Corporation, distribuído sob a licença **Apache-2.0** (texto em `LICENSE.txt`, cópia do que
acompanha o pacote `typescript`).

- `original.json` reúne os modelos das mensagens em inglês, de `ts.Diagnostics`, e `pt-br.json` reúne os modelos em
  português do Brasil, de `lib/pt-br/diagnosticMessages.generated.json`, ambos do pacote `typescript` instalado como
  dependência de desenvolvimento.
- **Alterações feitas:** os textos dos modelos não foram alterados. Foram reorganizados num objeto JSON de código para
  modelo, em ordem crescente de código, em vez da chave por identificador usada pelo compilador.
- Os arquivos são gerados por `pnpm run gerar:traducao` e conferidos por um teste, que falha se eles diferirem do que o
  `typescript` instalado produz. Não devem ser editados à mão.

A extensão em si é distribuída sob a GPL-3.0-or-later (`LICENSE` na raiz). A Apache-2.0 é compatível com ela, e a
atribuição acima atende ao que a Apache-2.0 exige de quem redistribui material derivado.
