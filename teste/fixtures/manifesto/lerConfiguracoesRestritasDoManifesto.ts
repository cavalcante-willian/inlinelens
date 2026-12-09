import { ehRegistro } from '@/dominio/configuracao/ehRegistro';

import { lerManifesto } from './lerManifesto';

/**
 * Lê as opções que o manifesto restringe em espaço de trabalho não confiável (`restrictedConfigurations`).
 *
 * @returns as chaves completas, como o manifesto as lista; vazia quando não há lista
 */
export function lerConfiguracoesRestritasDoManifesto(): readonly string[] {
	const capacidades = lerManifesto()['capabilities'];
	const naoConfiavel = ehRegistro(capacidades) ? capacidades['untrustedWorkspaces'] : undefined;
	const restritas = ehRegistro(naoConfiavel) ? naoConfiavel['restrictedConfigurations'] : undefined;

	return Array.isArray(restritas) ? restritas.filter((chave): chave is string => typeof chave === 'string') : [];
}
