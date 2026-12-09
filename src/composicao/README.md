# composicao

Camada de composição: o **único lugar que conhece todas as camadas ao mesmo tempo**. Escolhe, uma vez, qual adaptador
cada porta recebe, cria o que tem estado e entrega o conjunto a quem o usa. Não decide nada do que a extensão faz (isso
é da `aplicacao`) nem fala com o editor além de entregar o `window` e as chamadas de criação aos adaptadores. A regra de
dependência está em `docs/padronizacao/fundamentos/ESTRUTURA.md`; esta camada pode importar tudo.

## Propósito

Tirar das outras camadas a pergunta "quem é o outro lado desta porta?". A aplicação define a porta, o adaptador a
implementa, e aqui as duas pontas se encontram, de modo que trocar um adaptador (um atraso diferente, outro canal de
log) é mudar este pacote e nenhum caso de uso.

- **`montarExtensao`**: só a ordem. Chama as partes na sequência em que dependem umas das outras, liga o observador
  de diagnósticos ao atraso e pede a primeira atualização dos documentos já visíveis (os diagnósticos que o editor já
  tinha ao ativar não geram evento). Devolve um só `Descartavel` que desmonta tudo, na ordem inversa. A configuração é
  lida **uma vez**: o que muda depois dela pede uma nova montagem.
- **Uma fábrica por parte**, cada uma com a razão de mudar da sua parte: `criarLogDaExtensao` (o canal e um
  registrador por nível, com `LogCriado`), `carregarConfiguracaoDaExtensao` (o leitor da seção, o aviso pela janela e o
  filtro de aviso repetido), `criarDecoracaoDaExtensao` (a fonte, o desenhista e as duas memórias, com `DecoracaoCriada`)
  e `criarAtrasoDaExtensao` (o atraso, cujo callback roda num temporizador e por isso é protegido por
  `protegerCallbackDoEditor`: uma falha vai ao log de erro, em vez de ficar sem dono).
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
├── carregarConfiguracaoDaExtensao.ts       # o leitor da seção, o aviso pela janela e o filtro novo
├── criarAtrasoDaExtensao.ts                # o atraso, que atualiza os visíveis e protege a falha
├── criarDecoracaoDaExtensao.ts             # fonte, desenhista e as duas memórias
├── criarLogDaExtensao.ts                   # o canal de log e um registrador por nível
├── DecoracaoCriada.ts                      # as dependências da atualização e o descartável do desenho
├── DependenciasDeAtualizarDocumentos.ts    # o caso de uso, a configuração vigente e a leitura da área
├── juntarDescartaveis.ts                   # um descartável que libera vários, do último para o primeiro
├── LogCriado.ts                            # os registradores e o descartável do canal
├── montarExtensao.ts                       # a ordem das partes e a primeira atualização
├── NOME_DA_SECAO_DE_CONFIGURACAO.ts        # `inlinelens`
├── NOME_DO_CANAL_DE_LOG.ts                 # `InlineLens`
└── README.md
```

## Testes

`atualizarDocumentosVisiveis` e `juntarDescartaveis` são puras e entram no gate de 100%
(`teste/unitario/composicao/`). `montarExtensao` importa `vscode` em execução, então fica fora do gate e é verificada
dentro do editor (`teste/integracao/suite/composicao/MontagemDaExtensao.teste.ts`): o canal e a carga da configuração
são registrados, o caminho de uma mudança de diagnósticos até o desenho roda sem registrar falha, e desmontar não
lança. `AtivacaoDaExtensao.teste.ts` chama `activate`, como o editor o chama, e confere que ele registra um recurso no
contexto e monta a extensão. Esses testes rodam a extensão mínima, que não registra a seção `inlinelens`: carregar a
extensão real, com o manifesto e o pacote empacotado, ainda não é automatizado. O editor não oferece leitura das
decorações, então o que aparece na tela **não** é provado por teste.

### Ainda não existe

- **Reação a mudanças**: recarregar a configuração, rolagem, troca de editores e fechamento de documento. A atualização
  só roda quando os diagnósticos mudam, e depois da ativação.
- **O comando de excluir um problema**, que usa o escritor de configuração.

## Evolução

| PR | Mudança no contrato desta camada |
|---|---|
| `#14` | Cria a camada, com `montarExtensao` e as duas peças puras de que ela precisa. |
| `#15` | Sem mudança de código nesta camada: o ponto de entrada (`src/extensao.ts`) passa a chamar `montarExtensao`. |
