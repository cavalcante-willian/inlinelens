import { describe, expect, it } from 'vitest';

import { escolherProblemaDaLinha } from '@/aplicacao/exclusao_problemas/escolherProblemaDaLinha';
import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import { criarExclusaoPorFonte } from '@/dominio/exclusao/criarExclusaoPorFonte';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';
import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/** Um aviso na linha 3, de uma fonte diferente da do erro. */
const AVISO_NA_3 = construirDiagnostico({ linhaInicial: linhaDe(3), severidade: 'aviso', fonte: 'tsc' });

/** Um erro na linha 3, mais grave que o aviso da mesma linha. */
const ERRO_NA_3 = construirDiagnostico({ linhaInicial: linhaDe(3), severidade: 'erro', fonte: 'eslint' });

/** Uma informação na linha 7. */
const INFO_NA_7 = construirDiagnostico({ linhaInicial: linhaDe(7), severidade: 'informacao' });

/**
 * O resultado de um problema escolhido.
 *
 * @param problema - o problema esperado
 * @returns o sucesso com o problema
 */
function escolhido(problema: Diagnostico): ReturnType<typeof escolherProblemaDaLinha> {
	return { tipo: 'sucesso', valor: problema };
}

/** O resultado de a linha não mostrar problema. */
const SEM_PROBLEMA: ReturnType<typeof escolherProblemaDaLinha> = {
	tipo: 'falha',
	erro: { tipo: 'semProblemaNaLinha' },
};

/**
 * Verifica que o problema escolhido é o que a linha mostra: o mais grave dos que as regras não escondem, na linha
 * onde ele começa.
 */
describe('escolherProblemaDaLinha', () => {
	/** Com dois problemas na linha, vale o mais grave, qualquer que seja a ordem em que chegaram. */
	it('escolhe o mais grave da linha, em qualquer ordem de chegada', () => {
		expect(escolherProblemaDaLinha([AVISO_NA_3, ERRO_NA_3, INFO_NA_7], [], linhaDe(3))).toStrictEqual(
			escolhido(ERRO_NA_3),
		);
		expect(escolherProblemaDaLinha([ERRO_NA_3, AVISO_NA_3, INFO_NA_7], [], linhaDe(3))).toStrictEqual(
			escolhido(ERRO_NA_3),
		);
	});

	/** Os problemas de outras linhas não entram na escolha. */
	it('escolhe só entre os problemas da linha pedida', () => {
		expect(escolherProblemaDaLinha([ERRO_NA_3, INFO_NA_7], [], linhaDe(7))).toStrictEqual(escolhido(INFO_NA_7));
	});

	/** Um problema escondido por uma regra não é o que a linha mostra, então o seguinte em gravidade é escolhido. */
	it('ignora o problema que uma regra de exclusão esconde', () => {
		const regras = [criarExclusaoPorFonte('eslint', undefined)];

		expect(escolherProblemaDaLinha([ERRO_NA_3, AVISO_NA_3], regras, linhaDe(3))).toStrictEqual(
			escolhido(AVISO_NA_3),
		);
	});

	/** Se as regras escondem todos os problemas da linha, a linha não mostra nenhum. */
	it('falha com `semProblemaNaLinha` quando as regras escondem todos os problemas da linha', () => {
		const regras = [criarExclusaoPorFonte('eslint', undefined), criarExclusaoPorFonte('tsc', undefined)];

		expect(escolherProblemaDaLinha([ERRO_NA_3, AVISO_NA_3], regras, linhaDe(3))).toStrictEqual(SEM_PROBLEMA);
	});

	/** Uma linha sem problema, ou um documento sem diagnósticos, não tem o que escolher. */
	it('falha com `semProblemaNaLinha` quando a linha não tem problema', () => {
		expect(escolherProblemaDaLinha([ERRO_NA_3], [], linhaDe(5))).toStrictEqual(SEM_PROBLEMA);
		expect(escolherProblemaDaLinha([], [], linhaDe(3))).toStrictEqual(SEM_PROBLEMA);
	});

	/** Um problema que atravessa linhas pertence à linha onde começa, como no desenho. */
	it('atribui o problema de várias linhas à linha onde ele começa', () => {
		const longo = construirDiagnostico({ linhaInicial: linhaDe(2), linhaFinal: linhaDe(6) });

		expect(escolherProblemaDaLinha([longo], [], linhaDe(2))).toStrictEqual(escolhido(longo));
		expect(escolherProblemaDaLinha([longo], [], linhaDe(4))).toStrictEqual(SEM_PROBLEMA);
	});
});
