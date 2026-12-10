import { describe, expect, it } from 'vitest';

import type { Resultado } from '@/dominio/resultado/Resultado';
import { listarValorDoResultado } from '@/dominio/resultado/listarValorDoResultado';

/** Verifica `listarValorDoResultado`: o valor numa lista de um item quando deu certo, e a lista vazia quando falhou. */
describe('listarValorDoResultado', () => {
	/** Um sucesso vira uma lista com o próprio valor, que quem percorre a lista trata. */
	it('devolve uma lista com o valor quando o resultado é um sucesso', () => {
		const resultado: Resultado<number, string> = { tipo: 'sucesso', valor: 42 };

		expect(listarValorDoResultado(resultado)).toEqual([42]);
	});

	/** Uma falha não tem valor, e a lista vazia faz quem a percorre não agir. */
	it('devolve uma lista vazia quando o resultado é uma falha', () => {
		const resultado: Resultado<number, string> = { tipo: 'falha', erro: 'deu errado' };

		expect(listarValorDoResultado(resultado)).toEqual([]);
	});

	/** Um valor que é `undefined` ainda é um valor: a lista tem um item, e não fica vazia. */
	it('mantém o valor ausente como um item da lista', () => {
		const resultado: Resultado<undefined, string> = { tipo: 'sucesso', valor: undefined };

		expect(listarValorDoResultado(resultado)).toEqual([undefined]);
	});
});
