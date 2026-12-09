import type { NotificadorDeErro } from '@/aplicacao/portas/notificacao/NotificadorDeErro';

import type { JanelaDeErros } from './JanelaDeErros';

/**
 * Cria o notificador que mostra ao usuário que uma ação que ele pediu não foi feita, como uma mensagem de erro do
 * editor.
 *
 * O texto chega pronto, em português, de quem decidiu informar, e é mostrado como veio, sem pilha nem identificador
 * interno. A promessa que o editor devolve só se resolve quando o usuário dispensa a mensagem, então não é esperada.
 *
 * @param janela - a janela do editor; só `showErrorMessage` é usado
 * @returns o notificador, que não guarda nada entre as chamadas
 */
export function criarNotificadorDeErro(janela: JanelaDeErros): NotificadorDeErro {
	return {
		informarErro: mensagem => {
			void janela.showErrorMessage(mensagem);
		},
	};
}
