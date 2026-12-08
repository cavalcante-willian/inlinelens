import { describe, expect, it } from 'vitest';

import type { Transmutacao } from '@/dominio/transmutacao/Transmutacao';
import { acharPrimeiraTransmutacaoQueCasa } from '@/dominio/transmutacao/acharPrimeiraTransmutacaoQueCasa';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';

/** Transmutação que muda a severidade dos diagnósticos de uma fonte. */
const COMO_AVISO: Transmutacao = { identificador: 'como-aviso', alvo: { fonte: 'eslint' }, severidade: 'aviso' };
/** Transmutação que muda o estilo dos diagnósticos de um código. */
const DESTACADO: Transmutacao = { identificador: 'destacado', alvo: { codigo: 'semi' }, estilo: { color: 'red' } };

/** Verifica que vale a primeira transmutação, na ordem recebida, cujo alvo casa com o diagnóstico. */
describe('acharPrimeiraTransmutacaoQueCasa', () => {
	/**
	 * Devolve a primeira da lista cujo alvo casa. O diagnóstico que as duas atingem recebe a primeira, e o que só
	 * a segunda atinge recebe a segunda.
	 */
	it('devolve a primeira, na ordem recebida, cujo alvo casa', () => {
		const transmutacoes = [COMO_AVISO, DESTACADO];

		expect(
			acharPrimeiraTransmutacaoQueCasa(transmutacoes, construirDiagnostico({ fonte: 'eslint', codigo: 'semi' })),
		).toBe(COMO_AVISO);
		expect(
			acharPrimeiraTransmutacaoQueCasa(transmutacoes, construirDiagnostico({ fonte: 'ts', codigo: 'semi' })),
		).toBe(DESTACADO);
	});

	/** A ordem da lista é a da configuração e decide o resultado: com a lista invertida vale a outra. */
	it('respeita a ordem: invertida a lista, vale a outra', () => {
		const diagnostico = construirDiagnostico({ fonte: 'eslint', codigo: 'semi' });

		expect(acharPrimeiraTransmutacaoQueCasa([DESTACADO, COMO_AVISO], diagnostico)).toBe(DESTACADO);
	});

	/** Sem nenhum alvo que case, ou com a lista vazia, devolve `undefined`. */
	it('devolve undefined quando nenhum alvo casa, e quando a lista é vazia', () => {
		expect(acharPrimeiraTransmutacaoQueCasa([COMO_AVISO], construirDiagnostico())).toBeUndefined();
		expect(acharPrimeiraTransmutacaoQueCasa([], construirDiagnostico())).toBeUndefined();
	});
});
