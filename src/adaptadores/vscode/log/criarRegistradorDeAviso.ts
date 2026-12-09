import type { RegistradorDeAviso } from '@/aplicacao/portas/log/RegistradorDeAviso';

import type { CanalDeAviso } from './CanalDeAviso';
import { montarLinhaDeLog } from './montarLinhaDeLog';

/**
 * Cria o registrador do nível de aviso, sobre um canal de saída do editor.
 *
 * A linha é a mensagem seguida dos metadados em pares `chave=valor`. O nível mínimo que o usuário vê é do próprio
 * canal, controlado pelo editor: o registrador sempre escreve, e o canal decide se mostra.
 *
 * @param canal - o canal de saída; só o `warn` dele é usado
 * @returns o registrador, que não guarda nada entre as chamadas
 */
export function criarRegistradorDeAviso(canal: CanalDeAviso): RegistradorDeAviso {
	return {
		aviso: (mensagem, contexto) => {
			canal.warn(montarLinhaDeLog(mensagem, contexto));
		},
	};
}
