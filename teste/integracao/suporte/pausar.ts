/**
 * Espera um tempo, para o editor tratar os eventos que a ação anterior disparou.
 *
 * O editor entrega os eventos de forma assíncrona, e não há como saber quando acabou: o teste espera um intervalo
 * curto e confere o que chegou.
 *
 * @param milissegundos - quanto esperar
 * @returns uma promessa que se resolve depois da espera
 */
export function pausar(milissegundos: number): Promise<void> {
	return new Promise(resolver => {
		setTimeout(resolver, milissegundos);
	});
}
