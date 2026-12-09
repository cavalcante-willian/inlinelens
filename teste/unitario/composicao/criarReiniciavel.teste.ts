import { describe, expect, it, vi } from 'vitest';

import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';
import { criarReiniciavel } from '@/composicao/criarReiniciavel';

/**
 * Prepara um recurso montável: cada montagem devolve um descartável novo, e o registro diz, na ordem, o que aconteceu.
 *
 * @returns a função de montar, o registro dos acontecimentos e os descartáveis criados
 */
function preparar(): {
	readonly montar: () => Descartavel;
	readonly registro: string[];
	readonly criados: readonly Descartavel[];
} {
	const registro: string[] = [];
	const criados: Descartavel[] = [];
	const montar = (): Descartavel => {
		const numero = criados.length + 1;
		registro.push(`montou ${numero}`);
		const descartavel = { dispose: () => registro.push(`liberou ${numero}`) };
		criados.push(descartavel);

		return descartavel;
	};

	return { montar, registro, criados };
}

/** Verifica que o recurso é montado ao criar, remontado a cada reinício sem conviver com o anterior, e liberado. */
describe('criarReiniciavel', () => {
	/** Criar monta na hora, e uma só vez. */
	it('monta o recurso ao criar', () => {
		const { montar, registro } = preparar();

		criarReiniciavel(montar);

		expect(registro).toStrictEqual(['montou 1']);
	});

	/** Reiniciar libera o atual antes de montar o novo: os dois nunca existem ao mesmo tempo. */
	it('libera o recurso atual antes de montar o novo ao reiniciar', () => {
		const { montar, registro } = preparar();

		criarReiniciavel(montar).reiniciar();

		expect(registro).toStrictEqual(['montou 1', 'liberou 1', 'montou 2']);
	});

	/** Liberar depois de reiniciar libera só o recurso que está montado, e nunca o anterior de novo. */
	it('libera só o recurso montado agora', () => {
		const { montar, registro } = preparar();
		const reiniciavel = criarReiniciavel(montar);
		reiniciavel.reiniciar();

		reiniciavel.descartavel.dispose();

		expect(registro).toStrictEqual(['montou 1', 'liberou 1', 'montou 2', 'liberou 2']);
	});

	/** Se a nova montagem falha, a falha sobe, e liberar depois não libera de novo o recurso antigo. */
	it('não libera de novo o recurso antigo quando a nova montagem falha', () => {
		const registro: string[] = [];
		const montar = vi
			.fn<() => Descartavel>()
			.mockReturnValueOnce({ dispose: () => registro.push('liberou 1') })
			.mockImplementationOnce(() => {
				throw new Error('falha ao montar');
			});
		const reiniciavel = criarReiniciavel(montar);

		expect(() => {
			reiniciavel.reiniciar();
		}).toThrow('falha ao montar');
		reiniciavel.descartavel.dispose();

		expect(registro).toStrictEqual(['liberou 1']);
	});

	/** Depois de uma montagem que falhou, reiniciar de novo monta normalmente. */
	it('volta a montar no reinício seguinte a uma falha', () => {
		const montar = vi
			.fn<() => Descartavel>()
			.mockReturnValueOnce({ dispose: vi.fn() })
			.mockImplementationOnce(() => {
				throw new Error('falha ao montar');
			})
			.mockReturnValueOnce({ dispose: vi.fn() });
		const reiniciavel = criarReiniciavel(montar);

		expect(() => {
			reiniciavel.reiniciar();
		}).toThrow('falha ao montar');
		reiniciavel.reiniciar();

		expect(montar).toHaveBeenCalledTimes(3);
	});
});
