import { describe, expect, it } from 'vitest';

import { EmissorDeGeracao } from '@/aplicacao/concorrencia/EmissorDeGeracao';

/**
 * Verifica `EmissorDeGeracao`: o sinal de cada geração só consta como cancelado quando outra é aberta depois dele.
 */
describe('EmissorDeGeracao', () => {
	/** A geração recém-aberta vale até que alguém abra outra: é o que permite aplicar o resultado de um `await`. */
	it('abre a geração sem cancelá-la', () => {
		const emissor = new EmissorDeGeracao();

		const minha = emissor.abrir();

		expect(minha.cancelado).toBe(false);
	});

	/** Abrir uma nova geração invalida o trabalho que guardou o sinal da anterior: é o caso do resultado obsoleto. */
	it('cancela o sinal da geração anterior quando abre outra', () => {
		const emissor = new EmissorDeGeracao();
		const anterior = emissor.abrir();

		const nova = emissor.abrir();

		expect(anterior.cancelado).toBe(true);
		expect(nova.cancelado).toBe(false);
	});

	/** Só a geração vigente vale: todas as anteriores, e não apenas a imediatamente anterior, ficam canceladas. */
	it('cancela todas as gerações anteriores, e só a última continua valendo', () => {
		const emissor = new EmissorDeGeracao();

		const sinais = [emissor.abrir(), emissor.abrir(), emissor.abrir()];

		expect(sinais.map(sinal => sinal.cancelado)).toEqual([true, true, false]);
	});

	/** O cancelamento não volta atrás: depois de substituída, a geração segue cancelada, mesmo relendo o sinal. */
	it('mantém cancelada a geração substituída', () => {
		const emissor = new EmissorDeGeracao();
		const antiga = emissor.abrir();
		emissor.abrir();

		expect([antiga.cancelado, antiga.cancelado]).toEqual([true, true]);
	});

	/** Dois emissores não compartilham estado: cada dono invalida só o próprio trabalho. */
	it('mantém independentes dois emissores', () => {
		const primeiro = new EmissorDeGeracao();
		const segundo = new EmissorDeGeracao();
		const doPrimeiro = primeiro.abrir();

		segundo.abrir();
		segundo.abrir();

		expect(doPrimeiro.cancelado).toBe(false);
	});
});
