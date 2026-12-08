import { describe, expect, it } from 'vitest';

import type { ValoresDoModelo } from '@/dominio/mensagem/ValoresDoModelo';
import { aplicarModelo } from '@/dominio/mensagem/aplicarModelo';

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
 * Verifica a composição do modelo: variáveis substituídas, ausentes removidas com a pontuação, e a ordem entre as
 * duas etapas.
 */
describe('aplicarModelo', () => {
	/** As variáveis presentes são substituídas pelos valores do diagnóstico. */
	it('substitui as variáveis pelos valores', () => {
		expect(aplicarModelo('[$codigo] $mensagem ($fonte)', COMPLETOS)).toBe(
			'[no-unused-vars] variável não usada (eslint)',
		);
	});

	/** Uma variável ausente é removida junto da pontuação em volta, e as demais continuam sendo substituídas. */
	it('remove a variável ausente com a pontuação dela e substitui o resto', () => {
		expect(aplicarModelo('[$codigo] $mensagem', { ...COMPLETOS, codigo: undefined })).toBe('variável não usada');
	});

	/**
	 * A remoção vale só para o que o usuário escreveu no modelo: um `[$codigo]` que venha dentro da própria
	 * mensagem fica como está, porque a limpeza roda antes da substituição.
	 */
	it('remove só o que está no modelo, e nunca um texto igual que venha dentro da mensagem', () => {
		const valores = { ...COMPLETOS, codigo: undefined, mensagem: 'use [$codigo] aqui' };

		expect(aplicarModelo('$mensagem [$codigo]', valores)).toBe('use [$codigo] aqui');
	});
});
