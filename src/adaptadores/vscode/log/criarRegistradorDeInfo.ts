import type { RegistradorDeInfo } from '@/aplicacao/portas/log/RegistradorDeInfo';

import type { CanalDeInfo } from './CanalDeInfo';
import { montarLinhaDeLog } from './montarLinhaDeLog';

/**
 * Cria o registrador do nível de informação, sobre um canal de saída do editor.
 *
 * A linha é a mensagem seguida dos metadados em pares `chave=valor`. O nível mínimo que o usuário vê é do próprio
 * canal, controlado pelo editor: o registrador sempre escreve, e o canal decide se mostra.
 *
 * @param canal - o canal de saída; só o `info` dele é usado
 * @returns o registrador, que não guarda nada entre as chamadas
 */
export function criarRegistradorDeInfo(canal: CanalDeInfo): RegistradorDeInfo {
	return {
		info: (mensagem, contexto) => {
			canal.info(montarLinhaDeLog(mensagem, contexto));
		},
	};
}
