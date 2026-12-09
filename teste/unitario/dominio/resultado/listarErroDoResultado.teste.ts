import { describe, expect, it } from 'vitest';

import type { Resultado } from '@/dominio/resultado/Resultado';
import { listarErroDoResultado } from '@/dominio/resultado/listarErroDoResultado';

/** Verifica `listarErroDoResultado`: o erro numa lista de um item quando falhou, e a lista vazia quando deu certo. */
describe('listarErroDoResultado', () => {
	/** Uma falha vira uma lista com o próprio erro, que quem percorre a lista trata. */
	it('devolve uma lista com o erro quando o resultado é uma falha', () => {
		const resultado: Resultado<number, string> = { tipo: 'falha', erro: 'deu errado' };

		expect(listarErroDoResultado(resultado)).toEqual(['deu errado']);
	});

	/** Um sucesso não tem erro, e a lista vazia faz quem a percorre não agir. */
	it('devolve uma lista vazia quando o resultado é um sucesso', () => {
		const resultado: Resultado<number, string> = { tipo: 'sucesso', valor: 42 };

		expect(listarErroDoResultado(resultado)).toEqual([]);
	});
});
