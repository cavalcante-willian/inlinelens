import type { DecoracaoDeLinha } from '@/aplicacao/portas/decoracao/DecoracaoDeLinha';
import type { ConfiguracaoDeMensagem } from '@/dominio/configuracao/mensagem/ConfiguracaoDeMensagem';
import type { GrupoPorLinha } from '@/dominio/diagnostico/GrupoPorLinha';
import { acharDiagnosticoMaisGrave } from '@/dominio/diagnostico/acharDiagnosticoMaisGrave';

import { montarTextoDaLinha } from './montarTextoDaLinha';

/**
 * Monta a decoração de uma linha com problema: o realce, na severidade do diagnóstico mais grave, e o texto quando a
 * linha o recebe.
 *
 * Sem texto, a decoração fica só com o realce, e o campo `texto` é omitido, e não esvaziado: um objeto de opções
 * vazio ainda cria um estilo no editor.
 *
 * @param grupo - os diagnósticos da linha, já ordenados por gravidade
 * @param comTexto - `true` quando a linha recebe mensagem, o que não acontece acima do limite de mensagens
 * @param configuracao - o modelo e o máximo de caracteres da mensagem
 * @returns a decoração da linha
 */
export function montarDecoracaoDaLinha(
	grupo: GrupoPorLinha,
	comTexto: boolean,
	configuracao: ConfiguracaoDeMensagem,
): DecoracaoDeLinha {
	const texto = comTexto ? montarTextoDaLinha(grupo, configuracao) : undefined;
	return {
		linha: grupo.linha,
		severidade: acharDiagnosticoMaisGrave(grupo).severidade,
		...(texto === undefined ? {} : { texto }),
	};
}
