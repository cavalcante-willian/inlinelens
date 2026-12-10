import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';

import type { CatalogosDeTraducao } from './CatalogosDeTraducao';
import { traduzirMensagem } from './traduzirMensagem';

/**
 * Traduz a mensagem de um diagnóstico com o catálogo da fonte dele.
 *
 * Só a mensagem muda: a fonte, o código, a severidade e as linhas ficam como estão, porque a exclusão e o desenho
 * decidem por eles. Um diagnóstico sem fonte, ou de uma fonte sem catálogo, volta o mesmo objeto.
 *
 * @param catalogos - os catálogos em uso, por fonte
 * @param diagnostico - o diagnóstico, com a mensagem como a fonte a publicou
 * @returns o diagnóstico com a mensagem traduzida, ou o próprio diagnóstico quando não há catálogo para a fonte
 */
export function traduzirDiagnostico(catalogos: CatalogosDeTraducao, diagnostico: Diagnostico): Diagnostico {
	const catalogo = diagnostico.fonte === undefined ? undefined : catalogos.get(diagnostico.fonte);

	return catalogo === undefined
		? diagnostico
		: { ...diagnostico, mensagem: traduzirMensagem(catalogo, diagnostico.codigo, diagnostico.mensagem) };
}
