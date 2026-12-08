import { describe, expect, it } from 'vitest';

import { ehMargemValida } from '@/dominio/configuracao/mensagem/ehMargemValida';

/**
 * Verifica o formato da margem: número não negativo com `ch`, `px`, `em` ou `rem`, e recusa o que tentaria levar
 * outra regra de CSS.
 */
describe('ehMargemValida', () => {
	/** Aceita um número não negativo, inteiro ou decimal (inclusive `.5`), seguido de `ch`, `px`, `em` ou `rem`. */
	it.each<{ valor: string }>([
		{ valor: '4ch' },
		{ valor: '0ch' },
		{ valor: '12px' },
		{ valor: '0.3em' },
		{ valor: '.5rem' },
		{ valor: '10.25px' },
	])('aceita um número não negativo com ch, px, em ou rem: "$valor"', ({ valor }) => {
		expect(ehMargemValida(valor)).toBe(true);
	});

	/**
	 * Recusa a medida sem unidade, a só unidade, a negativa, a com espaço, a de outra unidade, o decimal sem
	 * dígitos (`1.ch`) e o texto que tenta levar outra regra de CSS. A margem é repassada ao editor sem nenhuma
	 * conta, então só o formato é verificado, e com rigor.
	 */
	it.each<{ valor: unknown }>([
		{ valor: '4' },
		{ valor: 'ch' },
		{ valor: '-2ch' },
		{ valor: '4 ch' },
		{ valor: '4vh' },
		{ valor: '4ch; color: red' },
		{ valor: '1.ch' },
		{ valor: 4 },
		{ valor: null },
		{ valor: undefined },
	])(
		'recusa o que não é uma medida aceita, inclusive uma que tenta levar outra regra de CSS: $valor',
		({ valor }) => {
			expect(ehMargemValida(valor)).toBe(false);
		},
	);
});
