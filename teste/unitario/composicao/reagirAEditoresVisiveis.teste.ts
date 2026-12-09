import { describe, expect, it, vi } from 'vitest';

import type { MemoriaDeDecoracoes } from '@/aplicacao/atualizacao_decoracoes/MemoriaDeDecoracoes';
import type { EstrategiaDeAtraso } from '@/aplicacao/portas/atraso/EstrategiaDeAtraso';
import { reagirAEditoresVisiveis } from '@/composicao/reagirAEditoresVisiveis';
import type { Documento } from '@/dominio/valor/Documento';

import { documentoDe } from '@teste/fixtures/valor/documentoDe';

/** O documento dos casos que tem memória e está visível. */
const DOCUMENTO_A = documentoDe('file:///a.ts');

/** O documento dos casos que tem memória e não está visível. */
const DOCUMENTO_B = documentoDe('file:///b.ts');

/**
 * Prepara a reação com uma memória que já lembra os dois documentos, uma estratégia espiã e a lista de visíveis dada.
 *
 * @param visiveis - os documentos que os editores mostram
 * @returns a memória, a espiã da estratégia e a função que reage
 */
function preparar(visiveis: readonly Documento[]): {
	readonly memoria: MemoriaDeDecoracoes;
	readonly aoMudarDiagnosticos: ReturnType<typeof vi.fn<EstrategiaDeAtraso['aoMudarDiagnosticos']>>;
	readonly reagir: () => void;
} {
	const memoria: MemoriaDeDecoracoes = new Map([
		[DOCUMENTO_A, 'chave-a'],
		[DOCUMENTO_B, 'chave-b'],
	]);
	const aoMudarDiagnosticos = vi.fn<EstrategiaDeAtraso['aoMudarDiagnosticos']>();

	return {
		memoria,
		aoMudarDiagnosticos,
		reagir: () => {
			reagirAEditoresVisiveis({
				memoria,
				estrategia: { aoMudarDiagnosticos },
				listarDocumentosVisiveis: () => visiveis,
			});
		},
	};
}

/**
 * Verifica que a mudança dos editores visíveis esquece o que foi desenhado, de todos os documentos, e pede a
 * atualização só dos que estão visíveis.
 */
describe('reagirAEditoresVisiveis', () => {
	/** Um editor novo começa sem decorações, então a memória não pode dizer que o documento já as recebeu. */
	it('esquece a memória de todos os documentos', () => {
		const { memoria, reagir } = preparar([DOCUMENTO_A]);

		reagir();

		expect(memoria.size).toBe(0);
	});

	/** Só os documentos que os editores mostram são pedidos à estratégia, e de uma vez. */
	it('pede à estratégia a atualização dos documentos visíveis', () => {
		const { aoMudarDiagnosticos, reagir } = preparar([DOCUMENTO_A]);

		reagir();

		expect(aoMudarDiagnosticos).toHaveBeenCalledTimes(1);
		expect(aoMudarDiagnosticos).toHaveBeenCalledWith([DOCUMENTO_A]);
	});

	/** Sem editor visível, a memória é esquecida e a estratégia é avisada com uma lista vazia. */
	it('esquece a memória e avisa com lista vazia quando não há editor visível', () => {
		const { memoria, aoMudarDiagnosticos, reagir } = preparar([]);

		reagir();

		expect(memoria.size).toBe(0);
		expect(aoMudarDiagnosticos).toHaveBeenCalledWith([]);
	});

	/** A memória é esquecida antes do pedido, para que a atualização a encontre vazia. */
	it('esquece a memória antes de pedir a atualização', () => {
		const memoria: MemoriaDeDecoracoes = new Map([[DOCUMENTO_A, 'chave-a']]);
		const tamanhosNoPedido: number[] = [];

		reagirAEditoresVisiveis({
			memoria,
			estrategia: { aoMudarDiagnosticos: () => tamanhosNoPedido.push(memoria.size) },
			listarDocumentosVisiveis: () => [DOCUMENTO_A],
		});

		expect(tamanhosNoPedido).toStrictEqual([0]);
	});
});
