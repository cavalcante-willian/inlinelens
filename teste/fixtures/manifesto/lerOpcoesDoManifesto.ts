import { ehRegistro } from '@/dominio/configuracao/ehRegistro';
import { garantirPresente } from '@/dominio/invariante/garantirPresente';

import type { OpcaoDoManifesto } from './OpcaoDoManifesto';
import { lerManifesto } from './lerManifesto';
import { lerOpcaoDoManifesto } from './lerOpcaoDoManifesto';

/**
 * Lê todas as opções de configuração que o manifesto declara, na ordem em que estão no arquivo.
 *
 * @returns as opções, cada uma sem a seção na chave
 * @throws `Error` se o manifesto não declara `contributes.configuration.properties`: é um defeito do repositório
 */
export function lerOpcoesDoManifesto(): readonly OpcaoDoManifesto[] {
	const contribuicoes = lerManifesto()['contributes'];
	const configuracao = ehRegistro(contribuicoes) ? contribuicoes['configuration'] : undefined;
	const propriedades = garantirPresente(
		ehRegistro(configuracao) ? configuracao['properties'] : undefined,
		'o manifesto declara contributes.configuration.properties',
	);

	return Object.entries(ehRegistro(propriedades) ? propriedades : {}).map(([chave, declaracao]) =>
		lerOpcaoDoManifesto(chave, declaracao),
	);
}
