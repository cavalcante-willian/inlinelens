import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';

/**
 * Junta vários recursos num só, que os libera todos de uma vez, do último criado para o primeiro.
 *
 * A ordem inversa é a de quem desmonta o que montou: um recurso criado depois pode depender de um criado antes, e por
 * isso é liberado antes dele. Quem usa o resultado só guarda um objeto, em vez de um por recurso.
 *
 * @param descartaveis - os recursos, na ordem em que foram criados
 * @returns o descartável que libera todos
 */
export function juntarDescartaveis(descartaveis: readonly Descartavel[]): Descartavel {
	return {
		dispose: () => {
			descartaveis.toReversed().forEach(descartavel => {
				descartavel.dispose();
			});
		},
	};
}
