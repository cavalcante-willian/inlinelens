import { describe, expect, it } from 'vitest';

import { montarMensagemInline } from '@/dominio/mensagem/montarMensagemInline';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';
import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/**
 * Verifica a mensagem inline: `undefined` sem mensagem, linhas em base um e uso dos campos do diagnóstico e da
 * quantidade da linha.
 */
describe('montarMensagemInline', () => {
	/**
	 * Diagnóstico sem mensagem não tem o que mostrar: devolve `undefined`, e não um texto montado só com a
	 * pontuação do modelo.
	 */
	it('devolve undefined quando o diagnóstico não tem mensagem', () => {
		expect(montarMensagemInline('$mensagem', construirDiagnostico({ mensagem: '' }), 1)).toBeUndefined();
	});

	/** As linhas aparecem em base um. */
	it('mostra as linhas em base um, como o usuário as lê', () => {
		const diagnostico = construirDiagnostico({ linhaInicial: linhaDe(0), linhaFinal: linhaDe(2) });

		expect(montarMensagemInline('linhas $linhaInicial a $linhaFinal', diagnostico, 1)).toBe('linhas 1 a 3');
	});

	/** O modelo usa a fonte, o código e a severidade do diagnóstico, e a quantidade de diagnósticos da linha. */
	it('usa a fonte, o código e a quantidade do diagnóstico e da linha', () => {
		const diagnostico = construirDiagnostico({
			mensagem: 'sem uso',
			fonte: 'ts',
			codigo: '6133',
			severidade: 'aviso',
		});

		expect(montarMensagemInline('$severidade [$fonte $codigo] $mensagem ($quantidade)', diagnostico, 4)).toBe(
			'aviso [ts 6133] sem uso (4)',
		);
	});

	/** Sem fonte nem código no diagnóstico, as variáveis e a pontuação em volta somem. */
	it('remove a fonte e o código quando o diagnóstico não os tem', () => {
		expect(montarMensagemInline('[$fonte] $mensagem', construirDiagnostico({ mensagem: 'sem uso' }), 1)).toBe(
			'sem uso',
		);
	});
});
