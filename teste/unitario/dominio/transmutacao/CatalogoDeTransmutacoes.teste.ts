import { describe, expect, it } from 'vitest';

import { CatalogoDeTransmutacoes } from '@/dominio/transmutacao/CatalogoDeTransmutacoes';
import type { Transmutacao } from '@/dominio/transmutacao/Transmutacao';

/** Transmutação que muda a severidade dos diagnósticos de uma fonte. */
const COMO_AVISO: Transmutacao = { identificador: 'como-aviso', alvo: { fonte: 'eslint' }, severidade: 'aviso' };
/** Transmutação que muda o estilo dos diagnósticos de um código. */
const DESTACADO: Transmutacao = { identificador: 'destacado', alvo: { codigo: 'semi' }, estilo: { color: 'red' } };

/**
 * Verifica o índice por identificador: busca exata, `undefined` para nome inexistente (inclusive `constructor`) e a
 * última vence quando o nome se repete.
 */
describe('CatalogoDeTransmutacoes', () => {
	const catalogo = new CatalogoDeTransmutacoes([COMO_AVISO, DESTACADO]);

	/** A busca devolve a transmutação do identificador exato. */
	it('devolve a transmutação do identificador', () => {
		expect(catalogo.buscarPorIdentificador('destacado')).toBe(DESTACADO);
	});

	/**
	 * Nome inexistente devolve `undefined`, inclusive `constructor`, que existiria num objeto literal e é o motivo
	 * de o catálogo usar `Map`.
	 */
	it.each<{ identificador: string }>([{ identificador: 'inexistente' }, { identificador: 'constructor' }])(
		'devolve undefined quando não há transmutação com o nome "$identificador"',
		({ identificador }) => {
			expect(catalogo.buscarPorIdentificador(identificador)).toBeUndefined();
		},
	);

	/** Num catálogo vazio qualquer nome devolve `undefined`. */
	it('devolve undefined para qualquer nome quando o catálogo é vazio', () => {
		expect(new CatalogoDeTransmutacoes([]).buscarPorIdentificador('destacado')).toBeUndefined();
	});

	/**
	 * Com identificador repetido vale o último. É só um comportamento de reserva: a leitura da configuração é quem
	 * deve rejeitar o repetido.
	 */
	it('fica com a última quando o identificador se repete', () => {
		const repetida: Transmutacao = { ...COMO_AVISO, severidade: 'dica' };

		expect(new CatalogoDeTransmutacoes([COMO_AVISO, repetida]).buscarPorIdentificador('como-aviso')).toBe(repetida);
	});
});
