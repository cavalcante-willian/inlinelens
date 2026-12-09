import { ehRegistro } from '@/dominio/configuracao/ehRegistro';
import { garantirPresente } from '@/dominio/invariante/garantirPresente';

import type { OpcaoDoManifesto } from './OpcaoDoManifesto';

/** A seção da extensão, que prefixa toda chave do manifesto. */
const PREFIXO_DA_SECAO = 'inlinelens.';

/**
 * Lê uma opção de `contributes.configuration.properties`, tirando a seção da chave.
 *
 * @param chaveCompleta - a chave como o manifesto a declara, como `inlinelens.atraso.atrasoEmMs`
 * @param declaracao - o que o manifesto declara para a chave
 * @returns a opção, com o mínimo e a descrição só quando existem
 * @throws `Error` se a chave não começa pela seção ou a declaração não é um objeto: é um defeito do manifesto
 */
export function lerOpcaoDoManifesto(chaveCompleta: string, declaracao: unknown): OpcaoDoManifesto {
	const registro = garantirPresente(ehRegistro(declaracao) ? declaracao : undefined, `${chaveCompleta} é um objeto`);
	garantirPresente(chaveCompleta.startsWith(PREFIXO_DA_SECAO) ? true : undefined, `${chaveCompleta} está na seção`);
	const minimo = registro['minimum'];
	const descricao = registro['description'] ?? registro['markdownDescription'];

	return {
		chave: chaveCompleta.slice(PREFIXO_DA_SECAO.length),
		tipo: registro['type'],
		padrao: registro['default'],
		...(typeof minimo === 'number' ? { minimo } : {}),
		...(typeof descricao === 'string' ? { descricao } : {}),
	};
}
