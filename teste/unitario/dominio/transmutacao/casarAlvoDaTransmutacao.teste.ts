import { describe, expect, it } from 'vitest';

import type { AlvoDaTransmutacao } from '@/dominio/transmutacao/AlvoDaTransmutacao';
import { casarAlvoDaTransmutacao } from '@/dominio/transmutacao/casarAlvoDaTransmutacao';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';

/**
 * Verifica o casamento do alvo: critério isolado, todos os presentes juntos, alvo vazio que não casa e campo ausente
 * no diagnóstico que não casa.
 */
describe('casarAlvoDaTransmutacao', () => {
	const diagnostico = construirDiagnostico({ fonte: 'eslint', codigo: 'semi', mensagem: 'Faltou o ponto e vírgula' });

	/**
	 * Um alvo sem nenhum critério não casa com nada, para uma transmutação mal escrita não atingir todos os
	 * diagnósticos.
	 */
	it('não casa com nada quando o alvo não tem critério algum', () => {
		expect(casarAlvoDaTransmutacao({}, diagnostico)).toBe(false);
	});

	/**
	 * Cada critério sozinho: fonte e código por igualdade exata, o trecho como texto sem diferenciar maiúsculas, e
	 * a expressão aplicada ao começo da mensagem.
	 */
	it.each<{ alvo: AlvoDaTransmutacao; esperado: boolean }>([
		{ alvo: { fonte: 'eslint' }, esperado: true },
		{ alvo: { fonte: 'ts' }, esperado: false },
		{ alvo: { codigo: 'semi' }, esperado: true },
		{ alvo: { codigo: 'quotes' }, esperado: false },
		{ alvo: { trechoDaMensagem: 'PONTO E VÍRGULA' }, esperado: true },
		{ alvo: { trechoDaMensagem: 'chave' }, esperado: false },
		{ alvo: { expressaoDaMensagem: /^faltou/iu }, esperado: true },
		{ alvo: { expressaoDaMensagem: /^sobrou/iu }, esperado: false },
	])('avalia um critério isolado: $alvo → $esperado', ({ alvo, esperado }) => {
		expect(casarAlvoDaTransmutacao(alvo, diagnostico)).toBe(esperado);
	});

	/** Com vários critérios todos os presentes precisam casar: basta um falhar para o alvo não casar. */
	it.each<{ alvo: AlvoDaTransmutacao; esperado: boolean }>([
		{ alvo: { fonte: 'eslint', codigo: 'semi' }, esperado: true },
		{ alvo: { fonte: 'eslint', codigo: 'quotes' }, esperado: false },
		{ alvo: { fonte: 'ts', codigo: 'semi' }, esperado: false },
		{ alvo: { fonte: 'eslint', trechoDaMensagem: 'vírgula', expressaoDaMensagem: /^faltou/iu }, esperado: true },
		{ alvo: { fonte: 'eslint', trechoDaMensagem: 'vírgula', expressaoDaMensagem: /^sobrou/iu }, esperado: false },
	])('exige que todos os critérios presentes casem: $alvo → $esperado', ({ alvo, esperado }) => {
		expect(casarAlvoDaTransmutacao(alvo, diagnostico)).toBe(esperado);
	});

	/**
	 * Um critério que o diagnóstico não tem como cumprir (a fonte ou o código ausentes) não casa. Ele não é
	 * ignorado, o que faria a transmutação atingir diagnósticos que ela não pediu.
	 */
	it.each<{ alvo: AlvoDaTransmutacao }>([{ alvo: { fonte: 'eslint' } }, { alvo: { codigo: 'semi' } }])(
		'não casa quando o diagnóstico não tem o campo que o critério pede: $alvo',
		({ alvo }) => {
			expect(casarAlvoDaTransmutacao(alvo, construirDiagnostico())).toBe(false);
		},
	);
});
