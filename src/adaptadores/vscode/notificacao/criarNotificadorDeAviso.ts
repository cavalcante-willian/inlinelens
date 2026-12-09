import type { NotificadorDeAviso } from '@/aplicacao/portas/notificacao/NotificadorDeAviso';

import type { JanelaDeAvisos } from './JanelaDeAvisos';

/**
 * Cria o notificador que mostra um aviso ao usuário, como uma mensagem de aviso do editor.
 *
 * O texto chega pronto, em português, de quem decidiu avisar, e é mostrado como veio. A promessa que o editor devolve
 * só se resolve quando o usuário dispensa a mensagem, então não é esperada: a notificação não bloqueia quem avisa.
 *
 * @param janela - a janela do editor; só `showWarningMessage` é usado
 * @returns o notificador, que não guarda nada entre as chamadas
 */
export function criarNotificadorDeAviso(janela: JanelaDeAvisos): NotificadorDeAviso {
	return {
		avisar: mensagem => {
			void janela.showWarningMessage(mensagem);
		},
	};
}
