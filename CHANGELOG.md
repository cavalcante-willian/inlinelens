# Changelog

Todas as mudanças relevantes do InlineLens ficam neste arquivo. O formato segue o
[Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/), e as versões seguem o
[Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Não lançado]

## [1.0.0] - 2026-12-10

### Adicionado

- A mensagem de cada diagnóstico aparece ao fim da linha, nas cores do tema para a gravidade. Uma linha com vários
  problemas mostra o mais grave.
- Tradução para o português do Brasil das mensagens do TypeScript e do JavaScript, feita na própria extensão a partir
  dos modelos que vêm no pacote. A opção `inlinelens.mensagem.idioma` escolhe entre `pt-br` e `original`.
- O modelo da mensagem (`inlinelens.mensagem.modelo`), o tamanho máximo (`inlinelens.mensagem.maximoDeCaracteres`), o
  limite de linhas com mensagem (`inlinelens.mensagem.maximoDeMensagens`) e a margem (`inlinelens.mensagem.margem`).
- Exclusão de diagnósticos por fonte, por trecho da mensagem, por expressão regular e por padrão de arquivo, nas opções
  `inlinelens.exclusao.*`.
- O comando **InlineLens: Excluir o problema da linha do cursor**.
- O atraso antes de mostrar um problema novo (`inlinelens.atraso.atrasoEmMs`).
- Pacote para o computador e para o VS Code para a Web, sem requisição de rede e sem telemetria.
