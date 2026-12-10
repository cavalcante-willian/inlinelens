import type { DecoracaoDeLinha } from '@/aplicacao/portas/decoracao/DecoracaoDeLinha';
import type { ConfiguracaoDeMensagem } from '@/dominio/configuracao/mensagem/ConfiguracaoDeMensagem';
import type { GrupoPorLinha } from '@/dominio/diagnostico/GrupoPorLinha';
import { acharDiagnosticoMaisGrave } from '@/dominio/diagnostico/acharDiagnosticoMaisGrave';
import type { CatalogosDeTraducao } from '@/dominio/traducao/CatalogosDeTraducao';

import { montarTextoDaLinha } from './montarTextoDaLinha';

/**
 * Monta a decoração de uma linha com problema: o realce, na severidade do diagnóstico mais grave, e o texto, com a
 * margem que o separa do fim da linha, quando a linha o recebe.
 *
 * Sem texto, a decoração fica só com o realce, e os campos `texto` e `margem` são omitidos, e não esvaziados: um
 * objeto de opções vazio ainda cria um estilo no editor, e a margem só existe para separar a mensagem do código.
 *
 * @param grupo - os diagnósticos da linha, já ordenados por gravidade
 * @param comTexto - `true` quando a linha recebe mensagem, o que não acontece acima do limite de mensagens
 * @param configuracao - o modelo, o máximo de caracteres e a margem da mensagem
 * @param catalogos - os catálogos de tradução em uso, por fonte
 * @returns a decoração da linha
 */
export function montarDecoracaoDaLinha(
	grupo: GrupoPorLinha,
	comTexto: boolean,
	configuracao: ConfiguracaoDeMensagem,
	catalogos: CatalogosDeTraducao,
): DecoracaoDeLinha {
	const texto = comTexto ? montarTextoDaLinha(grupo, configuracao, catalogos) : undefined;
	return {
		linha: grupo.linha,
		severidade: acharDiagnosticoMaisGrave(grupo).severidade,
		...(texto === undefined ? {} : { texto, margem: configuracao.margem }),
	};
}
