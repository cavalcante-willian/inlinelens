import type { Documento } from '@/dominio/valor/Documento';

/**
 * O que cada documento já recebeu em decorações, como uma chave textual da última lista desenhada.
 *
 * É só dado: quem decide se uma lista mudou é `filtrarDecoracoesRepetidas`, e quem libera um documento é
 * `esquecerDecoracoesDoDocumento`. A composição cria uma memória por quem atualiza e a entrega às duas, e é a dona
 * dela. Um documento ausente conta como vazio.
 */
export type MemoriaDeDecoracoes = Map<Documento, string>;
