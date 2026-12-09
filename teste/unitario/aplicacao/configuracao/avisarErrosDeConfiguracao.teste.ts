import { describe, expect, it, vi } from 'vitest';

import { FiltroDeAvisoRepetido } from '@/aplicacao/configuracao/FiltroDeAvisoRepetido';
import { avisarErrosDeConfiguracao } from '@/aplicacao/configuracao/avisarErrosDeConfiguracao';
import { descreverMargemInvalida } from '@/aplicacao/configuracao/erro/descreverMargemInvalida';
import { descreverOpcaoInvalida } from '@/aplicacao/configuracao/erro/descreverOpcaoInvalida';
import type { NotificadorDeAviso } from '@/aplicacao/portas/notificacao/NotificadorDeAviso';
import type { ErroDeConfiguracao } from '@/dominio/erro/ErroDeConfiguracao';
import type { OpcaoInvalida } from '@/dominio/erro/OpcaoInvalida';

/** Um erro de margem inválida, que não tem nome de opção, usado nos casos. */
const ERRO_DA_MARGEM: ErroDeConfiguracao = { tipo: 'margemInvalida', recebido: '4' };

/** Um erro de opção inválida, que cita o nome da opção no texto, usado nos casos. */
const ERRO_DO_ATRASO: OpcaoInvalida = { tipo: 'opcaoInvalida', opcao: 'atraso.atrasoEmMs', recebido: -5 };

/**
 * Prepara quem avisa, com um filtro novo e uma porta de notificação espiã.
 *
 * @returns a função que avisa os erros de uma carga e a espiã que registra cada aviso mostrado
 */
function prepararAviso(): {
	readonly avisar: (erros: readonly ErroDeConfiguracao[]) => void;
	readonly espia: ReturnType<typeof vi.fn<NotificadorDeAviso['avisar']>>;
} {
	const espia = vi.fn<NotificadorDeAviso['avisar']>();
	const filtro = new FiltroDeAvisoRepetido();
	return { avisar: erros => avisarErrosDeConfiguracao({ avisar: espia }, filtro, erros), espia };
}

/**
 * Verifica `avisarErrosDeConfiguracao`: um só aviso por carga, com todos os problemas, e nenhum quando o conjunto se
 * repete ou está vazio.
 */
describe('avisarErrosDeConfiguracao', () => {
	/** Uma configuração correta não incomoda o usuário com aviso nenhum. */
	it('não avisa quando não há erros', () => {
		const { avisar, espia } = prepararAviso();

		avisar([]);

		expect(espia).not.toHaveBeenCalled();
	});

	/** Vários erros viram uma notificação só, com o texto de cada um, na ordem em que foram detectados. */
	it('avisa uma vez, com o texto de todos os erros juntos', () => {
		const { avisar, espia } = prepararAviso();

		avisar([ERRO_DA_MARGEM, ERRO_DO_ATRASO]);

		const esperado = [descreverMargemInvalida(), descreverOpcaoInvalida(ERRO_DO_ATRASO)].join(' ');

		expect(espia.mock.calls).toEqual([[esperado]]);
	});

	/** Salvar a configuração de novo, sem corrigir nada, não repete o aviso: o usuário já viu. */
	it('não repete o aviso quando o mesmo conjunto de erros volta', () => {
		const { avisar, espia } = prepararAviso();

		avisar([ERRO_DA_MARGEM]);
		avisar([ERRO_DA_MARGEM]);

		expect(espia).toHaveBeenCalledTimes(1);
	});

	/** Um erro novo muda o conjunto, e o usuário recebe o aviso do conjunto novo. */
	it('avisa de novo quando o conjunto de erros muda', () => {
		const { avisar, espia } = prepararAviso();

		avisar([ERRO_DA_MARGEM]);
		avisar([ERRO_DA_MARGEM, ERRO_DO_ATRASO]);

		expect(espia).toHaveBeenCalledTimes(2);
	});

	/** Corrigir tudo e voltar a errar é uma situação nova para o usuário, que merece o aviso outra vez. */
	it('avisa de novo um erro que reaparece depois de uma carga sem erros', () => {
		const { avisar, espia } = prepararAviso();

		avisar([ERRO_DA_MARGEM]);
		avisar([]);
		avisar([ERRO_DA_MARGEM]);

		expect(espia).toHaveBeenCalledTimes(2);
	});
});
