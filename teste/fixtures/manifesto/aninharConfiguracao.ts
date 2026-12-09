import type { Registro } from '@/dominio/configuracao/Registro';

/**
 * Refaz os grupos a partir de chaves de dois níveis: `mensagem.modelo` volta a ser `{ mensagem: { modelo } }`.
 *
 * É a forma em que o editor entrega a configuração (`get(secao)`), e a que `lerConfiguracaoDaExtensao` lê. Faz o
 * caminho inverso de `achatarConfiguracao`, para as chaves de um grupo e uma opção, que são as do manifesto.
 *
 * @param folhas - as folhas, cada uma na chave `grupo.opcao`
 * @returns o objeto de grupos, cada um com as suas opções
 */
export function aninharConfiguracao(folhas: Registro): Registro {
	const grupos = Object.groupBy(Object.entries(folhas), ([chave]) => chave.split('.')[0] ?? '');

	return Object.fromEntries(
		Object.entries(grupos).map(([grupo, opcoes = []]) => [
			grupo,
			Object.fromEntries(opcoes.map(([chave, valor]) => [chave.slice(grupo.length + 1), valor])),
		]),
	);
}
