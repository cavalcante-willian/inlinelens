import { describe, expect, it } from 'vitest';

import { lerGrupo } from '@/dominio/configuracao/lerGrupo';

/**
 * Verifica a leitura do objeto de um grupo: o próprio objeto, o ausente como vazio sem erro e o que não é objeto
 * ignorado com erro.
 */
describe('lerGrupo', () => {
	/** Um grupo que é um objeto é devolvido como está, sem erros. */
	it('devolve o próprio objeto do grupo, sem erros', () => {
		const grupo = { modelo: '$mensagem' };

		expect(lerGrupo(grupo, 'mensagem')).toEqual({ valor: grupo, erros: [] });
	});

	/** Um grupo ausente equivale a um grupo vazio e não é erro: cada opção dele cai no padrão. */
	it('trata um grupo ausente como vazio, sem erro', () => {
		expect(lerGrupo(undefined, 'mensagem')).toEqual({ valor: {}, erros: [] });
	});

	/**
	 * Um grupo que não é objeto (`null`, texto, lista, número) é ignorado inteiro e vira vazio, com um erro que
	 * diz qual grupo. O `null` conta como definido, e não como ausente.
	 */
	it.each<{ bruto: unknown }>([{ bruto: null }, { bruto: 'texto' }, { bruto: [1] }, { bruto: 3 }])(
		'ignora o grupo que não é um objeto, com um erro que diz qual grupo: $bruto',
		({ bruto }) => {
			expect(lerGrupo(bruto, 'mensagem')).toEqual({
				valor: {},
				erros: [{ tipo: 'opcaoInvalida', opcao: 'mensagem', recebido: bruto }],
			});
		},
	);
});
