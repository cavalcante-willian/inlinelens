import { describe, expect, it } from 'vitest';

import { lerOpcaoOuPadrao } from '@/dominio/configuracao/lerOpcaoOuPadrao';
import type { Resultado } from '@/dominio/resultado/Resultado';

/** Leitor de teste: aceita um número e falha com um texto fixo para qualquer outro valor. */
function lerNumero(bruto: unknown): Resultado<number, string> {
	return typeof bruto === 'number' ? { tipo: 'sucesso', valor: bruto } : { tipo: 'falha', erro: 'não é número' };
}

/**
 * Verifica a leitura de uma opção opcional: ausente usa o padrão sem erro, válida vale, inválida cai no padrão com
 * erro e `null` conta como definido.
 */
describe('lerOpcaoOuPadrao', () => {
	/** Opção não definida (`undefined`) vale o padrão e não gera erro. */
	it('usa o padrão, sem erro, quando a opção não foi definida', () => {
		expect(lerOpcaoOuPadrao(undefined, lerNumero, 5)).toEqual({ valor: 5, erros: [] });
	});

	/** Opção definida e válida vale o valor lido, e não o padrão. */
	it('usa o valor quando a opção é válida', () => {
		expect(lerOpcaoOuPadrao(9, lerNumero, 5)).toEqual({ valor: 9, erros: [] });
	});

	/** Opção definida e inválida cai no padrão, mas devolve o erro do leitor. */
	it('usa o padrão e devolve o erro quando a opção está definida e é inválida', () => {
		expect(lerOpcaoOuPadrao('nove', lerNumero, 5)).toEqual({ valor: 5, erros: ['não é número'] });
	});

	/**
	 * O `null` é um valor escrito pelo usuário, e não ausência: passa pelo leitor e, sendo inválido, devolve o
	 * erro. Só `undefined` conta como não definido.
	 */
	it('trata null como valor definido, e não como ausente', () => {
		expect(lerOpcaoOuPadrao(null, lerNumero, 5)).toEqual({ valor: 5, erros: ['não é número'] });
	});
});
