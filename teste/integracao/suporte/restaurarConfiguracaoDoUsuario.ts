import { OPCOES_DA_EXTENSAO_MINIMA } from './OPCOES_DA_EXTENSAO_MINIMA';
import { gravarConfiguracaoDoUsuario } from './gravarConfiguracaoDoUsuario';

/**
 * Remove do escopo do usuário todas as opções da extensão mínima, para elas voltarem ao padrão do manifesto.
 *
 * @returns uma promessa que se resolve quando o editor removeu todas
 */
export async function restaurarConfiguracaoDoUsuario(): Promise<void> {
	await Promise.all(OPCOES_DA_EXTENSAO_MINIMA.map(opcao => gravarConfiguracaoDoUsuario(opcao, undefined)));
}
