import { describe, expect, it, vi } from 'vitest';

import { carregarCatalogosSemFalhar } from '@/composicao/carregarCatalogosSemFalhar';

import { construirCatalogo } from '@teste/fixtures/traducao/construirCatalogo';

/** Verifica `carregarCatalogosSemFalhar`: devolve o que a carga devolve, e a falha vira um mapa vazio e um registro. */
describe('carregarCatalogosSemFalhar', () => {
	/** Uma carga que dá certo entrega os catálogos, sem registrar falha. */
	it('devolve os catálogos da carga e não registra falha', async () => {
		const catalogos = new Map([['ts', construirCatalogo([['1', 'A.', 'a.']])]]);
		const aoFalhar = vi.fn<(causa: unknown) => void>();

		const resultado = await carregarCatalogosSemFalhar(() => Promise.resolve(catalogos), aoFalhar);

		expect(resultado).toBe(catalogos);
		expect(aoFalhar).not.toHaveBeenCalled();
	});

	/** Uma carga que falha registra a causa e devolve um mapa vazio, em vez de rejeitar. */
	it('registra a causa e devolve um mapa vazio quando a carga falha', async () => {
		const causa = new Error('falhou');
		const aoFalhar = vi.fn<(causa: unknown) => void>();

		const resultado = await carregarCatalogosSemFalhar(() => Promise.reject(causa), aoFalhar);

		expect(resultado.size).toBe(0);
		expect(aoFalhar).toHaveBeenCalledExactlyOnceWith(causa);
	});
});
