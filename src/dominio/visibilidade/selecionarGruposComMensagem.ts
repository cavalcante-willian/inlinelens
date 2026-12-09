import type { GrupoPorLinha } from '@/dominio/diagnostico/GrupoPorLinha';

import type { AreaVisivel } from './AreaVisivel';
import { FOLGA_DA_AREA_VISIVEL } from './FOLGA_DA_AREA_VISIVEL';
import { estaNaAreaVisivel } from './estaNaAreaVisivel';

/**
 * Escolhe, entre as linhas com problema, as que recebem mensagem.
 *
 * Desenhar uma mensagem por problema, num arquivo com milhares deles, custa memória e tempo desproporcionais, e
 * ninguém lê tudo ao mesmo tempo. Enquanto o número de linhas cabe no teto, todas recebem mensagem. Acima dele, só as
 * da área visível (mais a folga) recebem; as demais mantêm o realce, sem texto. O teto `0` quer dizer sem limite.
 *
 * @param grupos - as linhas com problema, na ordem em que serão desenhadas
 * @param maximoDeMensagens - o teto de linhas com mensagem; `0` é sem limite
 * @param area - o trecho que o usuário está vendo
 * @returns os próprios `grupos` quando o teto não se aplica, ou só os da área visível quando se aplica
 */
export function selecionarGruposComMensagem(
	grupos: readonly GrupoPorLinha[],
	maximoDeMensagens: number,
	area: AreaVisivel,
): readonly GrupoPorLinha[] {
	return maximoDeMensagens === 0 || grupos.length <= maximoDeMensagens
		? grupos
		: grupos.filter(grupo => estaNaAreaVisivel(grupo.linha, area, FOLGA_DA_AREA_VISIVEL));
}
