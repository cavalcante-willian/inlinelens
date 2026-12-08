import { describe, expect, it } from 'vitest';

import { agruparDiagnosticosPorLinha } from '@/dominio/diagnostico/agruparDiagnosticosPorLinha';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';
import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/**
 * Verifica o agrupamento pela linha inicial, a ordem crescente das linhas, a ordenação por gravidade estável e que a
 * lista recebida não é alterada.
 */
describe('agruparDiagnosticosPorLinha', () => {
	/** Sem diagnósticos não há grupos. */
	it('devolve uma lista vazia quando não há diagnósticos', () => {
		expect(agruparDiagnosticosPorLinha([])).toEqual([]);
	});

	/**
	 * Cada diagnóstico vai para a linha em que começa, e os grupos saem em ordem crescente de linha qualquer que
	 * seja a ordem de chegada; dentro do grupo vale a ordem de chegada.
	 */
	it('agrupa pela linha onde o problema começa, em ordem crescente de linha', () => {
		const naLinha5 = construirDiagnostico({ linhaInicial: linhaDe(5), mensagem: 'a' });
		const naLinha2 = construirDiagnostico({ linhaInicial: linhaDe(2), mensagem: 'b' });
		const outroNaLinha5 = construirDiagnostico({ linhaInicial: linhaDe(5), mensagem: 'c' });

		const grupos = agruparDiagnosticosPorLinha([naLinha5, naLinha2, outroNaLinha5]);

		expect(grupos.map(grupo => grupo.linha)).toEqual([2, 5]);
		expect(grupos[1]?.diagnosticos.map(diagnostico => diagnostico.mensagem)).toEqual(['a', 'c']);
	});

	/**
	 * Dentro de cada grupo o erro vem antes do aviso, o aviso antes da informação e a informação antes da dica,
	 * ainda que cheguem na ordem inversa.
	 */
	it('ordena cada grupo do erro para a dica', () => {
		const grupos = agruparDiagnosticosPorLinha([
			construirDiagnostico({ severidade: 'dica' }),
			construirDiagnostico({ severidade: 'erro' }),
			construirDiagnostico({ severidade: 'informacao' }),
			construirDiagnostico({ severidade: 'aviso' }),
		]);

		expect(grupos[0]?.diagnosticos.map(diagnostico => diagnostico.severidade)).toEqual([
			'erro',
			'aviso',
			'informacao',
			'dica',
		]);
	});

	/** A ordenação é estável: diagnósticos da mesma gravidade ficam na ordem em que chegaram. */
	it('mantém a ordem de chegada entre diagnósticos da mesma gravidade', () => {
		const grupos = agruparDiagnosticosPorLinha([
			construirDiagnostico({ severidade: 'aviso', mensagem: 'primeiro' }),
			construirDiagnostico({ severidade: 'aviso', mensagem: 'segundo' }),
			construirDiagnostico({ severidade: 'aviso', mensagem: 'terceiro' }),
		]);

		expect(grupos[0]?.diagnosticos.map(diagnostico => diagnostico.mensagem)).toEqual([
			'primeiro',
			'segundo',
			'terceiro',
		]);
	});

	/** A lista recebida não é alterada nem reordenada, porque pertence a quem chamou. */
	it('não altera a lista recebida', () => {
		const recebidos = [
			construirDiagnostico({ linhaInicial: linhaDe(5), severidade: 'dica' }),
			construirDiagnostico({ linhaInicial: linhaDe(2), severidade: 'erro' }),
		];
		const copia = [...recebidos];

		agruparDiagnosticosPorLinha(recebidos);

		expect(recebidos).toEqual(copia);
	});

	/**
	 * Um problema que se estende por várias linhas conta só na linha onde começa, para a mensagem aparecer uma
	 * vez.
	 */
	it('usa só a linha inicial, mesmo quando o problema se estende por várias linhas', () => {
		const grupos = agruparDiagnosticosPorLinha([
			construirDiagnostico({ linhaInicial: linhaDe(3), linhaFinal: linhaDe(9) }),
		]);

		expect(grupos.map(grupo => grupo.linha)).toEqual([3]);
	});
});
