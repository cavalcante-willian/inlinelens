import { ehRegistro } from '@/dominio/configuracao/ehRegistro';
import { garantirPresente } from '@/dominio/invariante/garantirPresente';

import type { ComandoDoManifesto } from './ComandoDoManifesto';
import { lerManifesto } from './lerManifesto';

/**
 * Lê todos os comandos que o manifesto declara, na ordem em que estão no arquivo.
 *
 * @returns os comandos, cada um com o identificador e, quando declarados, o título e a categoria
 * @throws `Error` se o manifesto não declara `contributes.commands` como lista de objetos com `command`: é um defeito
 *   do repositório
 */
export function lerComandosDoManifesto(): readonly ComandoDoManifesto[] {
	const contribuicoes = lerManifesto()['contributes'];
	const comandos = garantirPresente(
		ehRegistro(contribuicoes) && Array.isArray(contribuicoes['commands']) ? contribuicoes['commands'] : undefined,
		'o manifesto declara contributes.commands',
	);

	return comandos.map((declaracao: unknown) => {
		const registro = garantirPresente(ehRegistro(declaracao) ? declaracao : undefined, 'um comando é um objeto');
		const comando = garantirPresente(
			typeof registro['command'] === 'string' ? registro['command'] : undefined,
			'um comando tem o campo command',
		);
		const titulo = registro['title'];
		const categoria = registro['category'];

		return {
			comando,
			...(typeof titulo === 'string' ? { titulo } : {}),
			...(typeof categoria === 'string' ? { categoria } : {}),
		};
	});
}
