import { describe, expect, it } from 'vitest';

import { montarContextoDoErroDeConfiguracao } from '@/aplicacao/configuracao/montarContextoDoErroDeConfiguracao';
import type { ErroDeConfiguracao } from '@/dominio/erro/ErroDeConfiguracao';

/**
 * Verifica `montarContextoDoErroDeConfiguracao`: o contexto de log leva só a variante e o nome da opção, e nunca o que
 * o usuário escreveu.
 */
describe('montarContextoDoErroDeConfiguracao', () => {
	/** A opção inválida é a única variante que sabe o nome da opção, e o nome ajuda a achar o problema no log. */
	it('inclui o nome da opção quando o erro é de uma opção', () => {
		const contexto = montarContextoDoErroDeConfiguracao({
			tipo: 'opcaoInvalida',
			opcao: 'mensagem.modelo',
			recebido: '',
		});

		expect(contexto).toEqual({ tipo: 'opcaoInvalida', opcao: 'mensagem.modelo' });
	});

	/** As demais variantes não têm nome de opção, e o contexto fica só com a variante. */
	it.each<{ erro: ErroDeConfiguracao }>([
		{ erro: { tipo: 'configuracaoMalFormada', recebido: 42 } },
		{ erro: { tipo: 'exclusaoSemFonte', origem: '(regra)' } },
		{ erro: { tipo: 'expressaoRegularInvalida', origem: '[' } },
		{ erro: { tipo: 'idiomaInvalido', recebido: 'klingon' } },
		{ erro: { tipo: 'linhaInvalida', recebido: -1 } },
		{ erro: { tipo: 'margemInvalida', recebido: '4' } },
	])('leva só a variante quando o erro é $erro.tipo', ({ erro }) => {
		expect(montarContextoDoErroDeConfiguracao(erro)).toEqual({ tipo: erro.tipo });
	});

	/** O valor cru e o texto das exclusões podem conter caminho ou texto livre, e nenhum deles vai para o log. */
	it('não leva o valor recebido nem o texto escrito pelo usuário', () => {
		const contexto = montarContextoDoErroDeConfiguracao({ tipo: 'exclusaoSemFonte', origem: 'SEGREDO' });

		expect(JSON.stringify(contexto)).not.toContain('SEGREDO');
	});
});
