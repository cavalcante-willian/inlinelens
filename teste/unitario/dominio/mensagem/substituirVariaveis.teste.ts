import { describe, expect, it } from 'vitest';

import type { ValoresDoModelo } from '@/dominio/mensagem/ValoresDoModelo';
import { substituirVariaveis } from '@/dominio/mensagem/substituirVariaveis';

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
 * Verifica a substituição das variáveis numa só passada: sem interpretar sequências especiais de `replace`, sem
 * reexpandir e sem tocar no que não é variável.
 */
describe('substituirVariaveis', () => {
	/** Cada variável do modelo é trocada pelo seu valor, inclusive a repetida e em qualquer posição. */
	it.each<{ modelo: string; esperado: string }>([
		{ modelo: '$mensagem', esperado: 'variável não usada' },
		{ modelo: '[$codigo] $mensagem', esperado: '[no-unused-vars] variável não usada' },
		{ modelo: '$mensagem ($fonte)', esperado: 'variável não usada (eslint)' },
		{ modelo: '$severidade: $mensagem ($quantidade)', esperado: 'aviso: variável não usada (3)' },
		{ modelo: 'linhas $linhaInicial a $linhaFinal', esperado: 'linhas 12 a 14' },
		{ modelo: '$mensagem / $mensagem', esperado: 'variável não usada / variável não usada' },
	])('substitui as variáveis pelos valores: "$modelo"', ({ modelo, esperado }) => {
		expect(substituirVariaveis(modelo, COMPLETOS)).toBe(esperado);
	});

	/** Fonte ou código ausentes entram como texto vazio; a remoção da pontuação em volta é de outra etapa. */
	it('entra como texto vazio a fonte ou o código ausente', () => {
		expect(substituirVariaveis('[$fonte|$codigo]', { ...COMPLETOS, fonte: undefined, codigo: undefined })).toBe(
			'[|]',
		);
	});

	/**
	 * As sequências `$&`, `$'` e `$$` têm significado especial no texto de substituição de `replace`. A mensagem
	 * as leva como texto comum, e o teste confirma que saem exatamente como chegaram.
	 */
	it.each<{ mensagem: string }>([
		{ mensagem: 'custo é $& aqui' },
		{ mensagem: "antes $' depois" },
		{ mensagem: 'preço $$ 10' },
		{ mensagem: 'trecho $` solto' },
	])('não interpreta as sequências especiais de `replace` dentro da mensagem: "$mensagem"', ({ mensagem }) => {
		expect(substituirVariaveis('$mensagem', { ...COMPLETOS, mensagem })).toBe(mensagem);
	});

	/**
	 * Uma variável escrita dentro da mensagem não é expandida de novo, porque a substituição é feita numa só
	 * passada.
	 */
	it('não expande de novo uma variável escrita dentro da mensagem', () => {
		expect(substituirVariaveis('$mensagem ($fonte)', { ...COMPLETOS, mensagem: 'use $fonte e $codigo' })).toBe(
			'use $fonte e $codigo (eslint)',
		);
	});

	/** O que não é variável (`$mensagemX`, `$desconhecida`, `$5`) fica como está. */
	it.each<{ modelo: string }>([
		{ modelo: '$mensagemX' },
		{ modelo: '$desconhecida $mensagem_' },
		{ modelo: 'custa $5' },
	])('deixa como está o que não é uma variável do modelo: "$modelo"', ({ modelo }) => {
		expect(substituirVariaveis(modelo, COMPLETOS)).toBe(modelo);
	});
});
