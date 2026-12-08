import { describe, expect, it } from 'vitest';

import type { ValoresDoModelo } from '@/dominio/mensagem/ValoresDoModelo';
import { removerVariaveisAusentes } from '@/dominio/mensagem/removerVariaveisAusentes';

/** Valores de um diagnóstico com tudo presente, base que cada teste sobrescreve só no que importa. */
const COMPLETOS: ValoresDoModelo = {
	mensagem: 'variável não usada',
	fonte: 'eslint',
	codigo: 'no-unused-vars',
	quantidade: 3,
	severidade: 'aviso',
	linhaInicial: 12,
	linhaFinal: 14,
};

/**
 * Verifica a remoção de `$fonte`, `$codigo` e `$quantidade` ausentes com a pontuação em volta, e que o modelo sem
 * ausentes fica intacto.
 */
describe('removerVariaveisAusentes', () => {
	/**
	 * Remove `$fonte`, `$codigo` ou `$quantidade` sem valor, com a pontuação colada nelas e o espaço anterior, e
	 * deixa o resto do modelo. Vazio e `undefined` são ausência, e a quantidade 1 (ou 0) também.
	 */
	it.each<{ modelo: string; valores: Partial<ValoresDoModelo>; esperado: string }>([
		{ modelo: '[$codigo] $mensagem', valores: { codigo: undefined }, esperado: '$mensagem' },
		{ modelo: '[$codigo] $mensagem', valores: { codigo: '' }, esperado: '$mensagem' },
		{ modelo: '$mensagem ($fonte)', valores: { fonte: undefined }, esperado: '$mensagem' },
		{ modelo: '$mensagem ($fonte)', valores: { fonte: '' }, esperado: '$mensagem' },
		{ modelo: '$mensagem ($quantidade)', valores: { quantidade: 1 }, esperado: '$mensagem' },
		{ modelo: '$mensagem ($quantidade)', valores: { quantidade: 0 }, esperado: '$mensagem' },
		{ modelo: '[$fonte] [$codigo] $mensagem', valores: { codigo: undefined }, esperado: '[$fonte] $mensagem' },
		{ modelo: '«$codigo» $mensagem', valores: { codigo: undefined }, esperado: '$mensagem' },
	])('remove a variável ausente junto da pontuação em volta: "$modelo"', ({ modelo, valores, esperado }) => {
		expect(removerVariaveisAusentes(modelo, { ...COMPLETOS, ...valores })).toBe(esperado);
	});

	/** A variável que tem valor, e as que nunca ficam ausentes (como `$severidade`), permanecem no modelo. */
	it.each<{ modelo: string }>([{ modelo: '[$codigo] $mensagem ($fonte) ($quantidade)' }, { modelo: '$severidade' }])(
		'mantém a variável que tem valor, e as que nunca ficam ausentes: "$modelo"',
		({ modelo }) => {
			expect(removerVariaveisAusentes(modelo, COMPLETOS)).toBe(modelo);
		},
	);

	/** A quantidade só aparece quando há mais de um diagnóstico na linha. */
	it('só mostra a quantidade quando há mais de um diagnóstico na linha', () => {
		expect(removerVariaveisAusentes('$mensagem ($quantidade)', { ...COMPLETOS, quantidade: 2 })).toBe(
			'$mensagem ($quantidade)',
		);
	});

	/** O que não é variável (`$codigoX`) não é removido, mesmo parecendo uma variável ausente. */
	it('não remove o que não é uma variável, mesmo parecido com uma ausente', () => {
		expect(removerVariaveisAusentes('$codigoX $mensagem', { ...COMPLETOS, codigo: undefined })).toBe(
			'$codigoX $mensagem',
		);
	});

	/** Quando nada é removido o modelo volta idêntico, sem `trim` nos espaços escritos pelo usuário. */
	it('não mexe nos espaços do modelo quando nada foi removido', () => {
		expect(removerVariaveisAusentes('  $mensagem  ', COMPLETOS)).toBe('  $mensagem  ');
	});
});
