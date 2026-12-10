# composicao

Camada de composição: o **único lugar que conhece todas as camadas ao mesmo tempo**. Escolhe, uma vez, qual adaptador
cada porta recebe, cria o que tem estado e entrega o conjunto a quem o usa. Não decide nada do que a extensão faz (isso
é da `aplicacao`) nem fala com o editor além de entregar o `window` e as chamadas de criação aos adaptadores. A regra de
dependência está em `docs/padronizacao/fundamentos/ESTRUTURA.md`; esta camada pode importar tudo.

## Propósito

Tirar das outras camadas a pergunta "quem é o outro lado desta porta?". A aplicação define a porta, o adaptador a
implementa, e aqui as duas pontas se encontram, de modo que trocar um adaptador (um atraso diferente, outro canal de
log) é mudar este pacote e nenhum caso de uso.

- **`montarExtensao`**: recebe a pasta da extensão e cria o que vive o tempo todo, o log, o `FiltroDeAvisoRepetido`, o
  `SerializadorDeOperacoes` e a fonte dos catálogos de tradução (sem estado, lê `catalogos/` dessa pasta), monta o que
  depende da configuração e o **monta de novo** quando a configuração muda
  (`observarMudancaDeConfiguracao`, na seção `inlinelens`). O log fica fora da remontagem porque o canal de saída não
  pode ser recriado a cada mudança, o filtro porque existe para lembrar o aviso de uma montagem para a outra, e a fila
  das escritas porque deve ordenar as exclusões pedidas antes e depois de uma recarga. Devolve um só `Descartavel` que
  desmonta tudo, na ordem inversa.
- **`registrarComandosDaExtensao`**: registra os comandos, com o que cada um usa. O de excluir o problema da linha usa a
  fonte de diagnósticos do desenho e as regras de exclusão da configuração vigente, e por isso é registrado de novo a
  cada montagem. Monta, para `excluirProblemaDaLinha`, o escritor da seção `inlinelens`, o leitor do cursor e o
  notificador de erro da janela do editor.
- **`montarAtualizacao`**: o que depende da configuração. Lê a configuração, cria o desenho e o atraso, liga o
  observador de diagnósticos ao atraso e inicia a carga dos catálogos de tradução, que ao concluir pede a primeira
  atualização dos documentos já visíveis (os diagnósticos que o editor já tinha ao montar não geram evento). Montar de
  novo refaz tudo com os valores novos, inclusive o idioma, e o desenho começa do zero: o conjunto de decorações e as
  memórias são novos, e por isso todo documento visível é desenhado outra vez.
- **`carregarCatalogosDaExtensao`**: liga a carga dos catálogos do idioma configurado ao resto da montagem. A carga
  roda em segundo plano (`carregarCatalogosEmSegundoPlano`): a montagem não a espera, e quando ela termina os catálogos
  entram no mapa que quem desenha lê (`preencherCatalogos`) e a primeira atualização é pedida. Ela é pedida também
  quando a carga falha (`carregarCatalogosSemFalhar` registra a causa e devolve nenhum catálogo) ou o idioma é
  `original`, e então a mensagem aparece como a fonte a publicou. Liberar o descartável antes de a carga terminar
  cancela o efeito dela, para uma montagem desfeita não preencher o mapa nem pedir atualização.
- **`observarEditorDaExtensao`**: liga cada evento do editor ao que a extensão faz em resposta. Diagnósticos e rolagem
  pedem a atualização do documento à estratégia de atraso. A mudança dos editores visíveis chama
  `reagirAEditoresVisiveis`: as decorações pertencem ao editor, e não ao documento, então um editor que aparece, é
  dividido ou volta depois de fechado começa sem nenhuma, e a memória, que diz que o documento já recebeu o conjunto
  atual, o impediria de ser desenhado; por isso a memória de todos os documentos é esquecida antes de pedir a
  atualização dos visíveis. O fechamento de um documento chama `reagirAoFechamentoDoDocumento`, que o esquece nas duas
  memórias. As duas reações são puras, recebem a memória e a leitura dos documentos visíveis por parâmetro, e entram
  no gate de 100%.
- **`criarReiniciavel`**: monta um recurso e entrega o meio de montá-lo de novo (`ReiniciavelCriado`). Reiniciar libera
  o atual **antes** de montar o novo, e, se a nova montagem falhar, o que está montado passa a ser nada, para liberar
  depois não liberar o recurso antigo outra vez.
- **Uma fábrica por parte**, cada uma com a razão de mudar da sua parte: `criarLogDaExtensao` (o canal e um
  registrador por nível, com `LogCriado`), `carregarConfiguracaoDaExtensao` (o leitor da seção e o aviso pela janela,
  com o filtro de aviso repetido recebido de fora), `criarDecoracaoDaExtensao` (a fonte, o desenhista e as duas
  memórias, com `DecoracaoCriada`) e `criarAtrasoDaExtensao` (o atraso, cujo callback roda num temporizador e por isso
  é protegido por `protegerCallbackDoEditor`: uma falha vai ao log de erro, em vez de ficar sem dono).
- **`atualizarDocumentosVisiveis`**: o que o atraso chama. Para cada documento, lê a área visível, monta o pedido e chama
  `atualizarDecoracoes`; um documento sem área não está visível e é pulado, sem alterar a memória do que já foi
  desenhado, para ser desenhado por inteiro quando aparecer. A leitura da área entra por parâmetro
  (`DependenciasDeAtualizarDocumentos`), e por isso roda em Node.
- **`juntarDescartaveis`**: junta vários recursos num só, que os libera do último criado para o primeiro.
- **`NOME_DA_SECAO_DE_CONFIGURACAO`** e **`NOME_DO_CANAL_DE_LOG`**: os dois nomes que o usuário vê, um por arquivo.

## Estrutura

Um item público por arquivo, e cada arquivo com uma razão para mudar, como nas outras camadas. Quem chama
`montarExtensao` é `src/extensao.ts`, o ponto de entrada: `activate` guarda o descartável dela em
`contexto.subscriptions`, que o editor libera ao desativar, e por isso a extensão não exporta `deactivate`.

```text
composicao/
├── atualizarDocumentosVisiveis.ts          # atualiza só os documentos que têm área visível
├── carregarCatalogosDaExtensao.ts          # liga a carga dos catálogos à primeira atualização e ao log
├── carregarCatalogosEmSegundoPlano.ts      # carrega sem bloquear, preenche o mapa e avisa que concluiu
├── carregarCatalogosSemFalhar.ts           # a falha inesperada da carga vira nenhum catálogo e um registro
├── carregarConfiguracaoDaExtensao.ts       # o leitor da seção e o aviso pela janela; o filtro vem de fora
├── criarAtrasoDaExtensao.ts                # o atraso, que atualiza os visíveis e protege a falha
├── criarDecoracaoDaExtensao.ts             # fonte, desenhista e as duas memórias
├── criarLogDaExtensao.ts                   # o canal de log e um registrador por nível
├── DecoracaoCriada.ts                      # as dependências da atualização e o descartável do desenho
├── DependenciasDeAtualizarDocumentos.ts    # o caso de uso, a configuração vigente e a leitura da área
├── DependenciasDeCarregarCatalogosDaExtensao.ts  # a configuração, o mapa, a fonte, o atraso e o log
├── criarReiniciavel.ts                     # monta um recurso e o monta de novo, liberando o anterior antes
├── DependenciasDeReagirAEditoresVisiveis.ts  # a memória, a estratégia e a leitura dos visíveis
├── DependenciasDeReagirAoFechamento.ts     # as duas memórias de que o documento fechado é esquecido
├── juntarDescartaveis.ts                   # um descartável que libera vários, do último para o primeiro
├── LogCriado.ts                            # os registradores e o descartável do canal
├── montarAtualizacao.ts                    # o que depende da configuração: desenho, atraso e observadores
├── montarExtensao.ts                       # o log, o filtro, a fila e a fonte dos catálogos; remonta ao mudar a configuração
├── observarEditorDaExtensao.ts             # liga cada evento do editor à reação da extensão
├── reagirAEditoresVisiveis.ts              # esquece o que foi desenhado e pede a atualização dos visíveis
├── reagirAoFechamentoDoDocumento.ts        # esquece o documento fechado nas duas memórias
├── registrarComandosDaExtensao.ts          # registra os comandos, com o que cada um usa
├── PedidoDeCargaEmSegundoPlano.ts          # como carregar, onde guardar e o que fazer depois
├── preencherCatalogos.ts                   # copia os catálogos carregados para o mapa em uso
├── ReiniciavelCriado.ts                    # o reinício e o descartável de um recurso remontável
├── NOME_DA_SECAO_DE_CONFIGURACAO.ts        # `inlinelens`
├── NOME_DO_CANAL_DE_LOG.ts                 # `InlineLens`
└── README.md
```

## Testes

`atualizarDocumentosVisiveis`, `carregarCatalogosEmSegundoPlano`, `carregarCatalogosSemFalhar`,
`preencherCatalogos`, `criarReiniciavel`, `juntarDescartaveis`, `reagirAEditoresVisiveis` e
`reagirAoFechamentoDoDocumento` são puras e entram no gate de 100% (`teste/unitario/composicao/`). `montarExtensao`
importa `vscode` em execução, então fica fora do gate e é verificada dentro do editor
(`teste/integracao/suite/composicao/MontagemDaExtensao.teste.ts`): o canal e a carga da configuração são registrados,
o caminho de uma mudança de diagnósticos até o desenho roda sem registrar falha, abrir e fechar um documento passa
pelos observadores de editores e de fechamento sem registrar falha, a montagem com a configuração padrão carrega o
catálogo do TypeScript em português e registra a carga, e desmontar não lança.
`MontagemDaExtensaoComandos.teste.ts` confere que a montagem registra o comando de excluir e a desmontagem o remove, e
que acioná-lo com um problema na linha do cursor percorre a cadeia inteira até o escritor: como a extensão mínima não
registra a seção `inlinelens`, a gravação é recusada, e o log guarda só a variante do erro. Como esse caso escreve uma
linha de falha no log de propósito, o arquivo tem um nome que o põe depois de `MontagemDaExtensao`, cujos casos
conferem que o log não tem falha. `AtivacaoDaExtensao.teste.ts` chama `activate`, como o editor o chama, e confere
que ele registra um recurso no contexto e monta a extensão. Esses testes rodam a extensão mínima, que não registra a
seção `inlinelens`: carregar a extensão real, com o manifesto e o pacote empacotado, ainda não é automatizado. O
editor não oferece leitura das decorações, então o que aparece na tela **não** é provado por teste. A recarga ao
mudar a configuração também não é provada por teste dentro de `montarExtensao`, porque a extensão mínima não registra
a seção `inlinelens` e o editor rejeita gravar uma opção não registrada: as peças dela são provadas à parte
(`criarReiniciavel` em Node e
`observarMudancaDeConfiguracao` no editor), e a ligação foi conferida à mão com a extensão real. O caminho feliz do
comando de excluir, em que a regra é de fato gravada, também só foi conferido à mão com a extensão real.

### Ainda não existe

- **O `throttle` da rolagem**: a rolagem passa pelo atraso com `debounce`, que só atualiza depois de ela parar.
- **Os outros comandos**: abrir o canal de log, alternar, navegar entre problemas e copiar.

## Evolução

| PR | Mudança no contrato desta camada |
|---|---|
| `#14` | Cria a camada, com `montarExtensao` e as duas peças puras de que ela precisa. |
| `#15` | Sem mudança de código nesta camada: o ponto de entrada (`src/extensao.ts`) passa a chamar `montarExtensao`. |
| `#16` | `montarExtensao` passa a remontar a atualização quando a configuração muda: entram `montarAtualizacao`, `criarReiniciavel` e `ReiniciavelCriado`, e `carregarConfiguracaoDaExtensao` recebe o filtro de aviso de fora. |
| `#17` | `observarEditorDaExtensao` liga diagnósticos, rolagem, mudança dos editores visíveis e fechamento de documento; entram `reagirAEditoresVisiveis` e `reagirAoFechamentoDoDocumento`, e `montarAtualizacao` passa a usá-la. |
| `#19` | `registrarComandosDaExtensao` registra o comando de excluir o problema da linha, e `montarAtualizacao` passa a registrá-lo. `montarExtensao` cria o `SerializadorDeOperacoes` fora da remontagem e o entrega a `montarAtualizacao`. |
| `#24` | A tradução chega à tela: `montarExtensao` passa a receber a pasta da extensão (`activate` entrega `contexto.extensionUri`) e cria a fonte dos catálogos, e `montarAtualizacao` inicia a carga (`carregarCatalogosDaExtensao`, sobre `carregarCatalogosEmSegundoPlano`, `carregarCatalogosSemFalhar` e `preencherCatalogos`). A primeira atualização dos documentos visíveis passa a esperar a carga. |
