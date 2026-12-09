import type { Documento } from '@/dominio/valor/Documento';

import type { AtrasoCriado } from './AtrasoCriado';
import { acumularDocumentosPendentes } from './acumularDocumentosPendentes';
import { criarEstadoDoAtraso } from './criarEstadoDoAtraso';
import { descartarAtraso } from './descartarAtraso';
import { reiniciarTemporizadorDoAtraso } from './reiniciarTemporizadorDoAtraso';

/**
 * Cria um atraso com `debounce`: a atualização só acontece depois de um intervalo sem eventos novos, e entrega de uma
 * vez os documentos de todos os eventos que se acumularam.
 *
 * Com a espera em `0`, é a fusão no mesmo ciclo: os eventos que chegam no mesmo instante viram uma só atualização, no
 * ciclo seguinte. Cada atraso tem o seu estado, e os dois objetos devolvidos o compartilham.
 *
 * @param esperaEmMs - o intervalo, em milissegundos, sem eventos novos antes de atualizar
 * @param aoAtualizar - quem atualiza os documentos acumulados
 * @returns a estratégia, para a aplicação, e o descartável, para quem é dono do atraso
 */
export function criarAtrasoComDebounce(
	esperaEmMs: number,
	aoAtualizar: (documentos: readonly Documento[]) => void,
): AtrasoCriado {
	const estado = criarEstadoDoAtraso();
	return {
		estrategia: {
			aoMudarDiagnosticos: documentos => {
				acumularDocumentosPendentes(estado, documentos);
				reiniciarTemporizadorDoAtraso(estado, esperaEmMs, aoAtualizar);
			},
		},
		descartavel: {
			dispose: () => {
				descartarAtraso(estado);
			},
		},
	};
}
