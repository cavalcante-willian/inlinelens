import type { RegistradorDeErro } from '@/aplicacao/portas/log/RegistradorDeErro';

import type { CanalDeErro } from './CanalDeErro';
import { listarCausaDaFalha } from './listarCausaDaFalha';
import { montarLinhaDeLog } from './montarLinhaDeLog';

/**
 * Cria o registrador do nível de erro, sobre um canal de saída do editor.
 *
 * Escreve a linha (a mensagem e os metadados) e, quando há causa, uma segunda chamada com ela. A causa vai separada
 * porque o canal só escreve a pilha de um `Error` quando ele é o argumento principal: como argumento extra, mostraria
 * só a mensagem. A causa nunca é engolida. O nível mínimo que o usuário vê é do próprio canal.
 *
 * @param canal - o canal de saída; só o `error` dele é usado
 * @returns o registrador, que não guarda nada entre as chamadas
 */
export function criarRegistradorDeErro(canal: CanalDeErro): RegistradorDeErro {
	return {
		erro: (mensagem, causa, contexto) => {
			canal.error(montarLinhaDeLog(mensagem, contexto));
			listarCausaDaFalha(causa).forEach(causaDaFalha => {
				canal.error(causaDaFalha);
			});
		},
	};
}
