import type { SinalDeCancelamento } from './SinalDeCancelamento';

/**
 * Emite as gerações de um trabalho, de modo que abrir uma nova cancela a anterior.
 *
 * O dono abre uma geração a cada evento que invalida o que está em andamento (mudança de configuração, desativação).
 * Quem começa um trabalho guarda o sinal recebido e o confere depois de cada `await`: se a geração dele foi
 * substituída, o sinal passa a constar como cancelado, e o resultado é descartado em vez de aplicado a um mundo que
 * já não é o dele. Quem confere só conhece o `SinalDeCancelamento`, nunca este emissor.
 */
export class EmissorDeGeracao {
	private readonly estado = { vigente: 0 };

	/**
	 * Abre uma nova geração, o que cancela o sinal de toda geração aberta antes.
	 *
	 * @returns o sinal da nova geração, cancelado assim que outra for aberta
	 */
	abrir(): SinalDeCancelamento {
		const estado = this.estado;
		estado.vigente += 1;
		const minha = estado.vigente;
		return {
			get cancelado(): boolean {
				return minha !== estado.vigente;
			},
		};
	}
}
