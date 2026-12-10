import { describe, expect, it } from 'vitest';

import { montarDecoracaoDaLinha } from '@/aplicacao/atualizacao_decoracoes/montarDecoracaoDaLinha';
import { CONFIGURACAO_PADRAO } from '@/dominio/configuracao/CONFIGURACAO_PADRAO';
import type { CatalogosDeTraducao } from '@/dominio/traducao/CatalogosDeTraducao';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';
import { construirGrupoPorLinha } from '@teste/fixtures/diagnostico/construirGrupoPorLinha';
import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/** A configuração de mensagem padrão, base dos casos. */
const PADRAO = CONFIGURACAO_PADRAO.mensagem;

/** Sem catálogos, a mensagem aparece como a fonte a publicou. */
const SEM_CATALOGOS: CatalogosDeTraducao = new Map();

/**
 * Verifica `montarDecoracaoDaLinha`: o realce na severidade do diagnóstico mais grave, o texto só quando a linha o
 * recebe e o campo omitido, e não vazio, quando não há texto.
 */
describe('montarDecoracaoDaLinha', () => {
	/** Linha que recebe texto: a decoração tem a linha, a severidade do mais grave, o texto montado e a margem. */
	it('inclui a linha, a severidade, o texto e a margem quando a linha recebe mensagem', () => {
		const grupo = construirGrupoPorLinha(4, [
			construirDiagnostico({ severidade: 'aviso', mensagem: 'sem uso' }),
			construirDiagnostico({ severidade: 'dica', mensagem: 'outra' }),
		]);

		expect(montarDecoracaoDaLinha(grupo, true, PADRAO, SEM_CATALOGOS)).toEqual({
			linha: linhaDe(4),
			severidade: 'aviso',
			texto: 'sem uso',
			margem: '4ch',
		});
	});

	/** A margem é a configurada pelo usuário, e não uma fixa: é por ela que a mensagem se afasta do fim da linha. */
	it('usa a margem da configuração', () => {
		const grupo = construirGrupoPorLinha(4, [construirDiagnostico({ mensagem: 'sem uso' })]);

		const decoracao = montarDecoracaoDaLinha(grupo, true, { ...PADRAO, margem: '12px' }, SEM_CATALOGOS);

		expect(decoracao.margem).toBe('12px');
	});

	/** Sem texto não há mensagem a afastar do código, e o campo é omitido, e não esvaziado. */
	it('omite a margem quando a linha não recebe texto', () => {
		const grupo = construirGrupoPorLinha(4, [construirDiagnostico({ mensagem: 'sem uso' })]);

		const decoracao = montarDecoracaoDaLinha(grupo, false, PADRAO, SEM_CATALOGOS);

		expect('margem' in decoracao).toBe(false);
	});

	/** Acima do limite de mensagens a linha mantém o realce e perde o texto. */
	it('omite o texto quando a linha não o recebe', () => {
		const grupo = construirGrupoPorLinha(4, [construirDiagnostico({ severidade: 'erro', mensagem: 'sem uso' })]);

		const decoracao = montarDecoracaoDaLinha(grupo, false, PADRAO, SEM_CATALOGOS);

		expect(decoracao).toEqual({ linha: linhaDe(4), severidade: 'erro' });
		expect('texto' in decoracao).toBe(false);
	});

	/** O campo é omitido, e não esvaziado: um objeto de opções com `texto` vazio ainda criaria um estilo no editor. */
	it('omite o texto quando o diagnóstico não tem mensagem', () => {
		const grupo = construirGrupoPorLinha(4, [construirDiagnostico({ mensagem: '' })]);

		const decoracao = montarDecoracaoDaLinha(grupo, true, PADRAO, SEM_CATALOGOS);

		expect('texto' in decoracao).toBe(false);
	});

	/** A cor da linha é a do diagnóstico mais grave, e não a do último nem a mais comum. */
	it('usa a severidade do diagnóstico mais grave da linha', () => {
		const grupo = construirGrupoPorLinha(4, [
			construirDiagnostico({ severidade: 'erro' }),
			construirDiagnostico({ severidade: 'informacao' }),
		]);

		expect(montarDecoracaoDaLinha(grupo, false, PADRAO, SEM_CATALOGOS).severidade).toBe('erro');
	});
});
