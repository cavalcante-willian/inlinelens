import { describe, expect, it } from 'vitest';

import { acharDiagnosticoMaisGrave } from '@/dominio/diagnostico/acharDiagnosticoMaisGrave';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';
import { construirGrupoPorLinha } from '@teste/fixtures/diagnostico/construirGrupoPorLinha';

/**
 * Verifica `acharDiagnosticoMaisGrave`: devolve o primeiro diagnóstico do grupo, que já vem ordenado por gravidade, e
 * trata o grupo vazio como defeito.
 */
describe('acharDiagnosticoMaisGrave', () => {
	/** O grupo de um só diagnóstico é representado por ele mesmo. */
	it('devolve o único diagnóstico do grupo', () => {
		const unico = construirDiagnostico({ mensagem: 'único' });

		expect(acharDiagnosticoMaisGrave(construirGrupoPorLinha(3, [unico]))).toBe(unico);
	});

	/**
	 * A função não reordena: confia que o grupo veio ordenado do erro para a dica, e por isso devolve o primeiro, mesmo
	 * quando ele é o de menor gravidade.
	 */
	it('devolve o primeiro do grupo, sem reordenar', () => {
		const primeiro = construirDiagnostico({ severidade: 'dica', mensagem: 'primeiro' });
		const segundo = construirDiagnostico({ severidade: 'erro', mensagem: 'segundo' });

		expect(acharDiagnosticoMaisGrave(construirGrupoPorLinha(3, [primeiro, segundo]))).toBe(primeiro);
	});

	/** Um grupo vazio não nasce de um diagnóstico: é um defeito de quem o montou, e falha com invariante violada. */
	it('lança uma invariante violada quando o grupo está vazio', () => {
		expect(() => acharDiagnosticoMaisGrave(construirGrupoPorLinha(3, []))).toThrow(
			'Invariante violada: um grupo por linha tem ao menos um diagnóstico',
		);
	});
});
