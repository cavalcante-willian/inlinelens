[← Voltar: SEGURANCA.md](SEGURANCA.md) · [Índice](../../PADRONIZACAO_INDEX.md) · [Próximo: BUILD.md →](BUILD.md)

# Performance — InlineLens

> **Nota sobre exemplos**: os trechos de código abaixo são ilustrativos —
> a regra normativa é o texto conceitual. Os números do orçamento são
> **alvos iniciais**, confirmados ou corrigidos por medição (ver "Medir,
> Não Supor").

## Sobre Este Documento

Define onde o custo de execução importa e como mantê-lo sob controle. O
ponto de partida é uma restrição do ambiente: uma extensão **não tem
processo próprio** — roda no mesmo processo (e na mesma linha de execução)
de **todas as outras extensões**. Trabalho síncrono demorado aqui não deixa
só esta extensão lenta: trava o editor inteiro, e o editor reclama de
"extensão causando uso alto de CPU" com o nome de quem a causou.

Por isso o problema de performance deste projeto não é o custo de um
cálculo isolado (a formatação de uma mensagem é barata), e sim **quantas
vezes e para quanto trabalho** ele é disparado: eventos de edição, de
cursor e de rolagem chegam muitas vezes por segundo, e um arquivo pode ter
milhares de diagnósticos.

**Quando consultar**: ao tocar o caminho evento → atualização de decorações,
ao adicionar um observador de evento novo, ou ao adicionar qualquer leitura
do documento inteiro ou de todos os diagnósticos.

---

## Trabalho Proporcional ao Que Mudou

A regra central: o custo de tratar um evento é proporcional ao que **mudou**
ou ao que está **visível**, nunca ao tamanho do arquivo ou do projeto.

| Evento | Frequência | O que deve acontecer |
|---|---|---|
| Mudança de diagnósticos | A cada análise de cada servidor, em lote | Atualizar só os documentos cujos diagnósticos mudaram **e** estão visíveis. Eventos do mesmo instante são fundidos em uma única atualização |
| Movimento do cursor | A cada tecla/clique | Nenhum trabalho se a **linha** não mudou; só então recalcular o que depende do cursor |
| Rolagem (mudança da área visível) | Dezenas por segundo | Atualizar só os editores que dependem da área visível, com limitação de frequência (`throttle`, execução imediata na primeira vez e uma final no fim) |
| Mudança do texto | A cada tecla | Não reler o documento inteiro; qualquer informação derivada do texto inteiro é guardada por **versão** do documento |
| Mudança de configuração | Rara | Pode reconstruir tudo — é o único caso em que custo proporcional ao total é aceitável |

```typescript
// EVITAR — a cada movimento do cursor, relê todos os diagnósticos e redesenha tudo
window.onDidChangeTextEditorSelection(evento => {
	atualizarTudo(evento.textEditor);
});

// PREFERÍVEL — só trabalha quando a linha ativa muda
export class ObservadorDaLinhaAtiva {
	private ultimaLinha: Linha | undefined;

	aoMoverCursor(linha: Linha, aoMudarDeLinha: (linha: Linha) => void): void {
		if (linha === this.ultimaLinha) return;
		this.ultimaLinha = linha;
		aoMudarDeLinha(linha);
	}
}
```

Uma informação derivada do texto inteiro (ex.: "o documento tem marcadores
de conflito de mesclagem?") custa uma varredura completa. Ela só é
recalculada quando a **versão** do documento muda; a mesma versão devolve o
resultado guardado. O cache tem dono (uma instância) e libera a entrada
quando o documento fecha (ver [`runtime/CONCORRENCIA.md`](../runtime/CONCORRENCIA.md)):

```typescript
export class CacheDeVarreduras<T> {
	private readonly porDocumento = new Map<string, { readonly versao: number; readonly resultado: T }>();

	obterOuCalcular(documento: string, versao: number, calcular: () => T): T {
		const guardado = this.porDocumento.get(documento);
		if (guardado?.versao === versao) return guardado.resultado;
		const resultado = calcular();
		this.porDocumento.set(documento, { versao, resultado });
		return resultado;
	}

	esquecer(documento: string): void {
		this.porDocumento.delete(documento);
	}
}
```

---

## Muitos Diagnósticos: Limite e Área Visível

Um arquivo gerado ou uma regra de análise mal configurada pode produzir
milhares de problemas. Desenhar uma mensagem para cada um custa memória e
tempo de renderização desproporcionais — ninguém lê mil mensagens ao mesmo
tempo. A regra:

- A opção de limite de mensagens define um teto. **Acima dele, apenas as
  linhas visíveis (mais uma folga de algumas dezenas de linhas de cada lado)
  recebem mensagem.** O resto mantém o realce da linha, sem texto.
- A extensão reage à rolagem só nos editores nessa situação (ver tabela
  acima), e **avisa o usuário uma vez por documento** — nunca a cada
  atualização — de que o limite foi atingido.
- O limite `0` significa "sem limite" (valor válido, não ausente — ver
  [`VALIDACAO.md`](VALIDACAO.md)).

**Custo oculto de estilo por problema.** O editor cria um estilo no
renderizador para cada combinação distinta de opções de decoração de
instância. Colocar dado que varia por problema (uma cor calculada, uma
margem diferente em cada linha) nas opções de instância faz o número de
estilos crescer com o número de problemas. Regra: as opções de instância
carregam **só o que é indispensável** (o texto da mensagem e, quando há
alinhamento, a margem); o resto fica no tipo de decoração, criado uma vez.
Para remover a mensagem de uma linha, a propriedade é **omitida**, não
esvaziada — um objeto de opções vazio ainda cria um estilo. Esse
comportamento da API é registrado no catálogo de
[`runtime/VSCODE.md`](../runtime/VSCODE.md).

---

## Complexidade das Operações no Caminho Quente

O caminho quente é estreito e conhecido: **ler os diagnósticos → agrupar por
linha → formatar a mensagem → entregar ao desenhista**. Nele:

- **Agrupar é linear.** Um mapa por linha, uma passada, ordenação apenas
  dentro de cada grupo — nunca ordenar a lista inteira de novo a cada
  consulta, nem comparar cada diagnóstico com todos os outros.
- **Só os diagnósticos do documento necessário.** Pedir todos os diagnósticos
  do projeto para depois filtrar por documento é custo proporcional ao
  projeto inteiro; a fonte é consultada por documento (ver porta
  `FonteDeDiagnosticos`).
- **Compilar uma vez.** Expressões regulares e modelos de mensagem são
  preparados na leitura da configuração, não por diagnóstico (ver
  [`SEGURANCA.md`](SEGURANCA.md) e [`VALIDACAO.md`](VALIDACAO.md)).
- **Não reenviar o que não mudou.** Cada chamada de desenho substitui o
  conjunto inteiro daquele tipo de decoração. Quando os diagnósticos de um
  documento não mudaram, a atualização não deve produzir uma chamada.

```typescript
// EVITAR — pede todos os diagnósticos do projeto para usar os de um arquivo
const todos = languages.getDiagnostics();
const doDocumento = todos.filter(([uri]) => uri.toString() === alvo);

// PREFERÍVEL — consulta só o documento necessário
const doDocumento = languages.getDiagnostics(uri);
```

---

## Latência Percebida — Orçamento

Os valores abaixo são **alvos iniciais**. A latência percebida pelo usuário
é a soma do atraso configurado e do tempo de trabalho; o trabalho próprio da
extensão precisa ser pequeno o bastante para que só o atraso configurado seja
sentido.

| Etapa | Alvo |
|---|---|
| Evento de cursor sem mudança de linha | Nenhum trabalho além da comparação de linha (≲ 1 ms) |
| Evento de cursor com mudança de linha | ≲ 5 ms de trabalho síncrono |
| Atualização de um editor após mudança de diagnósticos (arquivo com ~1000 linhas com problema) | ≲ 50 ms de trabalho síncrono total |
| Atualização por rolagem, com limite de mensagens atingido | ≲ 16 ms por quadro (limitada a ~10 execuções/s) |
| Ativação da extensão | Só composição e registro de observadores; nenhuma leitura de documento nem de diagnóstico antes do primeiro evento |
| Problema **corrigido** | Some da tela imediatamente, sem esperar o atraso configurado |
| Problema **novo** | Pode esperar o atraso configurado, para não piscar enquanto o usuário digita |

O último par é uma decisão de produto com efeito de desempenho: remover é
barato e deve ser imediato; adicionar durante a digitação gera um
"pisca-pisca" que também é custo de redesenho. O atraso protege contra o
segundo sem atrasar o primeiro.

**Trabalho síncrono acima do orçamento é fatiado**: se uma operação precisar
percorrer uma coleção grande, ela cede o processo entre fatias em vez de
rodar de uma só vez (ver [`runtime/CONCORRENCIA.md`](../runtime/CONCORRENCIA.md)).

---

## Memória e Recursos

- **Todo recurso tem dono e é liberado.** Tipos de decoração, observadores,
  temporizadores e entradas de cache por documento são descartados quando o
  dono é descartado ou o documento fecha (ver
  [`codigo/TYPESCRIPT.md`](../codigo/TYPESCRIPT.md)). Um cache por
  documento que nunca esquece cresce com cada arquivo aberto na sessão.
- **Nenhum estado por problema além do necessário.** Guardar a lista de
  diagnósticos "para depois" duplica memória que o editor já mantém; a
  fonte é consultada de novo quando preciso.

---

## Ativação e Tamanho do Pacote

O pacote distribuído é um único arquivo empacotado e minificado (ver
[`BUILD.md`](BUILD.md)); o tempo de carregamento cresce com o tamanho dele, e
cada dependência de produção entra nele (ver [`SEGURANCA.md`](SEGURANCA.md)).
A ativação não faz trabalho pesado: só compõe as camadas e registra
observadores; a primeira atualização acontece em resposta a um evento ou a
um editor visível, não durante a ativação.

---

## Dispatch Dinâmico Fora do Caminho Quente É Aceitável

Interfaces/portas (`FonteDeDiagnosticos`, `DesenhistaDeDecoracoes`, as portas
de log) usam chamada polimórfica normal — não há necessidade de otimização
de baixo nível fora do caminho quente descrito acima. A fronteira de
performance que importa é estreita e conhecida (agrupar, formatar, entregar,
e a frequência dos eventos), não o código de orquestração em volta dela.

---

## Medir, Não Supor

Os alvos acima são confirmados por **medição**, não por intuição:

- Medições de duração usam `performance.now()` (ver
  [`codigo/VALORES.md`](../codigo/VALORES.md)), nunca `Date.now()`.
- Benchmarks vivem em `teste/desempenho/` e rodam **sob demanda**, com
  entradas sintéticas grandes (um documento com milhares de diagnósticos,
  linhas longas, linhas com tabulação). **Não são gate de merge**: o tempo
  depende da máquina, e um limite fixo geraria falso negativo em CI.
- As garantias **estruturais** são testadas como teste unitário comum, e
  essas sim bloqueiam: o cache devolve o resultado guardado para a mesma
  versão (a função de cálculo é chamada uma vez), o limite de mensagens
  remove as opções de instância fora da área visível, um evento de cursor na
  mesma linha não chega ao caso de uso. São verificáveis contando chamadas em
  um fake, sem depender de relógio.
- Mudar um alvo deste documento é uma decisão registrada aqui, com a medição
  que a justifica — nunca um ajuste silencioso para fazer uma mudança passar.

---

## Checklist de Performance

- [ ] O custo do novo tratamento de evento é proporcional ao que mudou ou ao que está visível, não ao tamanho do
  arquivo/projeto?
- [ ] Evento de cursor/rolagem/texto tem filtro de "mudou?" antes de qualquer trabalho?
- [ ] Informação derivada do texto inteiro é guardada por versão do documento, e a entrada é liberada ao fechar?
- [ ] Os diagnósticos são pedidos só para o documento necessário?
- [ ] Opções de decoração por instância carregam só o indispensável (sem dado variável por problema)?
- [ ] Expressão regular/modelo preparado uma vez, fora do laço por diagnóstico?
- [ ] Atualização sem mudança de diagnósticos não gera chamada de desenho?
- [ ] Todo recurso novo (decoração, observador, temporizador, cache) tem dono e é liberado?
- [ ] A ativação continua só compondo e registrando?
- [ ] Mudança de alvo vem com medição registrada neste documento?

---

**Próximo:** [Build →](BUILD.md)
