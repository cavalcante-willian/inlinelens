import type { OpcaoInvalida } from '@/dominio/erro/OpcaoInvalida';

import type { Registro } from './Registro';
import type { ValorComErros } from './ValorComErros';
import { ehRegistro } from './ehRegistro';

/**
 * Lê o objeto de um grupo de opções (`mensagem`, `exclusao`...).
 *
 * Um grupo ausente não é erro: é um grupo sem nenhuma opção definida, e cada opção cai no padrão. Um grupo que não é
 * um objeto é ignorado inteiro, com um erro que diz qual grupo.
 *
 * @param bruto - o valor do grupo como chegou, ou `undefined` quando o usuário não o definiu
 * @param grupo - o nome do grupo, para o erro
 * @returns o objeto do grupo (vazio quando ausente ou inválido) e o erro, se houve
 */
export function lerGrupo(bruto: unknown, grupo: string): ValorComErros<Registro, OpcaoInvalida> {
	const definido = bruto === undefined ? {} : bruto;
	return ehRegistro(definido)
		? { valor: definido, erros: [] }
		: { valor: {}, erros: [{ tipo: 'opcaoInvalida', opcao: grupo, recebido: definido }] };
}
