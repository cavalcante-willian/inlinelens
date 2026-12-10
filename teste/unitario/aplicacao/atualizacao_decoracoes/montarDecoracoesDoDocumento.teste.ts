import { describe, expect, it } from 'vitest';

import { montarDecoracoesDoDocumento } from '@/aplicacao/atualizacao_decoracoes/montarDecoracoesDoDocumento';
import { CONFIGURACAO_PADRAO } from '@/dominio/configuracao/CONFIGURACAO_PADRAO';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';
import { construirGrupoPorLinha } from '@teste/fixtures/diagnostico/construirGrupoPorLinha';
import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/** A configuração de mensagem padrão, base dos casos. */
const PADRAO = CONFIGURACAO_PADRAO.mensagem;

/**
 * Verifica `montarDecoracoesDoDocumento`: uma decoração por linha com problema, na ordem recebida, e o texto só nas
 * linhas escolhidas.
 */
describe('montarDecoracoesDoDocumento', () => {
	/** Sem linhas com problema não há o que desenhar. */
	it('devolve uma lista vazia quando não há linhas com problema', () => {
		expect(montarDecoracoesDoDocumento([], [], PADRAO)).toEqual([]);
	});

	/** Quando todas as linhas recebem texto, cada decoração traz o texto do próprio grupo, na ordem das linhas. */
	it('monta uma decoração por linha, com texto, quando todas recebem mensagem', () => {
		const primeiro = construirGrupoPorLinha(1, [construirDiagnostico({ mensagem: 'a' })]);
		const segundo = construirGrupoPorLinha(7, [construirDiagnostico({ severidade: 'aviso', mensagem: 'b' })]);

		expect(montarDecoracoesDoDocumento([primeiro, segundo], [primeiro, segundo], PADRAO)).toEqual([
			{ linha: linhaDe(1), severidade: 'erro', texto: 'a', margem: '4ch' },
			{ linha: linhaDe(7), severidade: 'aviso', texto: 'b', margem: '4ch' },
		]);
	});

	/** Acima do limite, só as linhas escolhidas recebem texto, e as demais mantêm o realce, sem o campo `texto`. */
	it('dá texto só às linhas escolhidas, e deixa as demais só com o realce', () => {
		const comTexto = construirGrupoPorLinha(1, [construirDiagnostico({ mensagem: 'visível' })]);
		const semTexto = construirGrupoPorLinha(500, [construirDiagnostico({ mensagem: 'fora da tela' })]);

		const decoracoes = montarDecoracoesDoDocumento([comTexto, semTexto], [comTexto], PADRAO);

		expect(decoracoes).toEqual([
			{ linha: linhaDe(1), severidade: 'erro', texto: 'visível', margem: '4ch' },
			{ linha: linhaDe(500), severidade: 'erro' },
		]);
		expect('texto' in (decoracoes[1] ?? {})).toBe(false);
	});

	/** A ordem das decorações é a das linhas recebidas, e não a das linhas escolhidas. */
	it('mantém a ordem dos grupos recebidos', () => {
		const a = construirGrupoPorLinha(3);
		const b = construirGrupoPorLinha(9);
		const c = construirGrupoPorLinha(12);

		const decoracoes = montarDecoracoesDoDocumento([a, b, c], [c, a], PADRAO);

		expect(decoracoes.map(decoracao => decoracao.linha)).toEqual([linhaDe(3), linhaDe(9), linhaDe(12)]);
	});
});
