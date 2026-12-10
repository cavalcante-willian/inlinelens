import type { DecoracaoDeLinha } from '@/aplicacao/portas/decoracao/DecoracaoDeLinha';
import type { ConfiguracaoDeMensagem } from '@/dominio/configuracao/mensagem/ConfiguracaoDeMensagem';
import type { GrupoPorLinha } from '@/dominio/diagnostico/GrupoPorLinha';
import type { CatalogosDeTraducao } from '@/dominio/traducao/CatalogosDeTraducao';

import { montarDecoracaoDaLinha } from './montarDecoracaoDaLinha';

/**
 * Monta as decorações de um documento: uma por linha com problema, na ordem das linhas, e só as linhas escolhidas
 * recebem texto.
 *
 * Toda linha com problema ganha o realce; acima do limite de mensagens, só as linhas da área visível, com a folga,
 * ganham também o texto.
 *
 * @param grupos - as linhas com problema, em ordem crescente de linha
 * @param gruposComTexto - o subconjunto de `grupos` que recebe mensagem
 * @param configuracao - o modelo e o máximo de caracteres da mensagem
 * @param catalogos - os catálogos de tradução em uso, por fonte
 * @returns uma decoração por grupo, na mesma ordem
 */
export function montarDecoracoesDoDocumento(
	grupos: readonly GrupoPorLinha[],
	gruposComTexto: readonly GrupoPorLinha[],
	configuracao: ConfiguracaoDeMensagem,
	catalogos: CatalogosDeTraducao,
): readonly DecoracaoDeLinha[] {
	const linhasComTexto = new Set(gruposComTexto.map(grupo => grupo.linha));
	return grupos.map(grupo => montarDecoracaoDaLinha(grupo, linhasComTexto.has(grupo.linha), configuracao, catalogos));
}
