import { describe, expect, it } from 'vitest';

import { montarAvisosDeConfiguracao } from '@/aplicacao/configuracao/montarAvisosDeConfiguracao';

/** Verifica `montarAvisosDeConfiguracao`: nenhum aviso sem texto, e um só aviso com todos os textos juntos. */
describe('montarAvisosDeConfiguracao', () => {
	/** Sem texto novo, a lista de avisos é vazia, e quem percorre a lista não mostra nada. */
	it('devolve uma lista vazia quando não há textos', () => {
		expect(montarAvisosDeConfiguracao([])).toEqual([]);
	});

	/** Um texto só vira um aviso com esse mesmo texto. */
	it('devolve o próprio texto quando há um só', () => {
		expect(montarAvisosDeConfiguracao(['A opção "a" é inválida.'])).toEqual(['A opção "a" é inválida.']);
	});

	/** Vários textos viram um único aviso, na ordem recebida: o usuário recebe uma notificação por carga. */
	it('junta vários textos num único aviso, na ordem recebida', () => {
		expect(montarAvisosDeConfiguracao(['Primeiro.', 'Segundo.', 'Terceiro.'])).toEqual([
			'Primeiro. Segundo. Terceiro.',
		]);
	});
});
