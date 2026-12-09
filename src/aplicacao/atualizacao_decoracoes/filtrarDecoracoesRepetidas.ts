import type { DecoracaoDeLinha } from '@/aplicacao/portas/decoracao/DecoracaoDeLinha';
import type { Documento } from '@/dominio/valor/Documento';

import type { MemoriaDeDecoracoes } from './MemoriaDeDecoracoes';

/**
 * Deixa passar as decorações de um documento só quando elas diferem das últimas entregues a ele.
 *
 * Cada chamada de desenho substitui o conjunto inteiro do documento, então reenviar o que não mudou é trabalho
 * desperdiçado: a função compara com a última lista da memória e devolve a nova só quando algo mudou, e a lembra. Um
 * documento que nunca recebeu decoração conta como vazio, de modo que uma lista vazia não gera chamada. A comparação é
 * por uma chave textual das próprias decorações, que são objetos simples.
 *
 * @param memoria - o que cada documento já recebeu; a função a atualiza
 * @param documento - o documento das decorações
 * @param decoracoes - tudo o que deve ficar desenhado nele agora
 * @returns uma lista com `decoracoes` quando mudaram, ou vazia quando repetem as anteriores
 */
export function filtrarDecoracoesRepetidas(
	memoria: MemoriaDeDecoracoes,
	documento: Documento,
	decoracoes: readonly DecoracaoDeLinha[],
): readonly (readonly DecoracaoDeLinha[])[] {
	const chave = JSON.stringify(decoracoes);
	const mudou = chave !== (memoria.get(documento) ?? '[]');
	memoria.set(documento, chave);
	return mudou ? [decoracoes] : [];
}
