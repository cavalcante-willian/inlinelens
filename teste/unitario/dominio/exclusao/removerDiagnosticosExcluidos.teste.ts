import { describe, expect, it } from 'vitest';

import { ExclusaoPorFonte } from '@/dominio/exclusao/ExclusaoPorFonte';
import { ExclusaoPorMensagem } from '@/dominio/exclusao/ExclusaoPorMensagem';
import { removerDiagnosticosExcluidos } from '@/dominio/exclusao/removerDiagnosticosExcluidos';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';

/** Um diagnóstico do ESLint, usado nos casos. */
const DO_ESLINT = construirDiagnostico({ fonte: 'eslint', mensagem: 'variável sem uso' });

/** Um diagnóstico do compilador, usado nos casos. */
const DO_COMPILADOR = construirDiagnostico({ fonte: 'ts', mensagem: 'tipo incompatível' });

/**
 * Verifica `removerDiagnosticosExcluidos`: sai o diagnóstico que alguma regra exclui, fica o resto, na mesma ordem e
 * sem alterar a lista recebida.
 */
describe('removerDiagnosticosExcluidos', () => {
	/** Sem regra nenhuma nada é escondido, e todos os diagnósticos seguem adiante. */
	it('devolve todos os diagnósticos quando não há regras', () => {
		expect(removerDiagnosticosExcluidos([DO_ESLINT, DO_COMPILADOR], [])).toEqual([DO_ESLINT, DO_COMPILADOR]);
	});

	/** Uma regra tira só o que ela exclui: o diagnóstico de outra fonte permanece. */
	it('tira o diagnóstico que a regra exclui e mantém os demais', () => {
		const resultado = removerDiagnosticosExcluidos([DO_ESLINT, DO_COMPILADOR], [new ExclusaoPorFonte('eslint')]);

		expect(resultado).toEqual([DO_COMPILADOR]);
	});

	/** Basta uma regra excluir para o diagnóstico sair: as regras valem por si, sem precisar concordar. */
	it('tira o diagnóstico que qualquer uma das regras exclui', () => {
		const resultado = removerDiagnosticosExcluidos(
			[DO_ESLINT, DO_COMPILADOR],
			[new ExclusaoPorFonte('eslint'), new ExclusaoPorMensagem('incompatível')],
		);

		expect(resultado).toEqual([]);
	});

	/** Os diagnósticos que ficam saem na ordem em que chegaram, porque quem desenha depende dela. */
	it('mantém a ordem dos diagnósticos que ficam', () => {
		const primeiro = construirDiagnostico({ mensagem: 'primeiro' });
		const segundo = construirDiagnostico({ mensagem: 'segundo', fonte: 'eslint' });
		const terceiro = construirDiagnostico({ mensagem: 'terceiro' });

		const resultado = removerDiagnosticosExcluidos([primeiro, segundo, terceiro], [new ExclusaoPorFonte('eslint')]);

		expect(resultado).toEqual([primeiro, terceiro]);
	});

	/** A lista recebida não é alterada: o chamador pode reaproveitá-la sem surpresa. */
	it('não altera a lista recebida', () => {
		const diagnosticos = [DO_ESLINT, DO_COMPILADOR];

		removerDiagnosticosExcluidos(diagnosticos, [new ExclusaoPorFonte('eslint')]);

		expect(diagnosticos).toEqual([DO_ESLINT, DO_COMPILADOR]);
	});

	/** Sem diagnósticos não há o que tirar, com ou sem regras. */
	it('devolve uma lista vazia quando não há diagnósticos', () => {
		expect(removerDiagnosticosExcluidos([], [new ExclusaoPorFonte('eslint')])).toEqual([]);
	});
});
