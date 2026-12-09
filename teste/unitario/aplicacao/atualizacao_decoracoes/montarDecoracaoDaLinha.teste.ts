import { describe, expect, it } from 'vitest';

import { montarDecoracaoDaLinha } from '@/aplicacao/atualizacao_decoracoes/montarDecoracaoDaLinha';
import { CONFIGURACAO_PADRAO } from '@/dominio/configuracao/CONFIGURACAO_PADRAO';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';
import { construirGrupoPorLinha } from '@teste/fixtures/diagnostico/construirGrupoPorLinha';
import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/** A configuração de mensagem padrão, base dos casos. */
const PADRAO = CONFIGURACAO_PADRAO.mensagem;

/**
 * Verifica `montarDecoracaoDaLinha`: o realce na severidade do diagnóstico mais grave, o texto só quando a linha o
 * recebe e o campo omitido, e não vazio, quando não há texto.
 */
describe('montarDecoracaoDaLinha', () => {
	/** Linha que recebe texto: a decoração tem a linha, a severidade do mais grave e o texto montado. */
	it('inclui a linha, a severidade e o texto quando a linha recebe mensagem', () => {
		const grupo = construirGrupoPorLinha(4, [
			construirDiagnostico({ severidade: 'aviso', mensagem: 'sem uso' }),
			construirDiagnostico({ severidade: 'dica', mensagem: 'outra' }),
		]);

		expect(montarDecoracaoDaLinha(grupo, true, PADRAO)).toEqual({
			linha: linhaDe(4),
			severidade: 'aviso',
			texto: 'sem uso',
		});
	});

	/** Acima do limite de mensagens a linha mantém o realce e perde o texto. */
	it('omite o texto quando a linha não o recebe', () => {
		const grupo = construirGrupoPorLinha(4, [construirDiagnostico({ severidade: 'erro', mensagem: 'sem uso' })]);

		const decoracao = montarDecoracaoDaLinha(grupo, false, PADRAO);

		expect(decoracao).toEqual({ linha: linhaDe(4), severidade: 'erro' });
		expect('texto' in decoracao).toBe(false);
	});

	/** O campo é omitido, e não esvaziado: um objeto de opções com `texto` vazio ainda criaria um estilo no editor. */
	it('omite o texto quando o diagnóstico não tem mensagem', () => {
		const grupo = construirGrupoPorLinha(4, [construirDiagnostico({ mensagem: '' })]);

		const decoracao = montarDecoracaoDaLinha(grupo, true, PADRAO);

		expect('texto' in decoracao).toBe(false);
	});

	/** A cor da linha é a do diagnóstico mais grave, e não a do último nem a mais comum. */
	it('usa a severidade do diagnóstico mais grave da linha', () => {
		const grupo = construirGrupoPorLinha(4, [
			construirDiagnostico({ severidade: 'erro' }),
			construirDiagnostico({ severidade: 'informacao' }),
		]);

		expect(montarDecoracaoDaLinha(grupo, false, PADRAO).severidade).toBe('erro');
	});
});
