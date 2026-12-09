import { pausar } from './pausar';

/**
 * Espera uma condição ficar verdadeira, conferindo a cada intervalo curto, até um limite.
 *
 * Serve para o que o editor faz num tempo que não se conhece, como fechar um documento depois de o último editor dele
 * fechar. Quem espera que algo **não** aconteça usa {@link pausar}, porque aí não há condição a esperar.
 *
 * @param condicao - o que se espera; conferida a cada intervalo
 * @param limiteEmMs - quanto esperar, no máximo
 * @returns `true` se a condição ficou verdadeira dentro do limite, `false` se o tempo acabou antes
 */
export async function aguardarAte(condicao: () => boolean, limiteEmMs: number): Promise<boolean> {
	const intervaloEmMs = 50;
	let esperado = 0;
	while (!condicao() && esperado < limiteEmMs) {
		await pausar(intervaloEmMs);
		esperado += intervaloEmMs;
	}

	return condicao();
}
