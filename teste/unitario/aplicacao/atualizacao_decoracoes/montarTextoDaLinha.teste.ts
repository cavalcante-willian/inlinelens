import { describe, expect, it } from 'vitest';

import { montarTextoDaLinha } from '@/aplicacao/atualizacao_decoracoes/montarTextoDaLinha';
import { CONFIGURACAO_PADRAO } from '@/dominio/configuracao/CONFIGURACAO_PADRAO';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';
import { construirGrupoPorLinha } from '@teste/fixtures/diagnostico/construirGrupoPorLinha';

/** A configuração de mensagem padrão, base dos casos. */
const PADRAO = CONFIGURACAO_PADRAO.mensagem;

/**
 * Verifica `montarTextoDaLinha`: o texto é o do diagnóstico mais grave, passa pelo modelo, é cortado no máximo e some
 * quando não há mensagem.
 */
describe('montarTextoDaLinha', () => {
	/** Com o modelo padrão, o texto é a própria mensagem do diagnóstico. */
	it('usa a mensagem do diagnóstico com o modelo padrão', () => {
		const grupo = construirGrupoPorLinha(2, [construirDiagnostico({ mensagem: 'variável sem uso' })]);

		expect(montarTextoDaLinha(grupo, PADRAO)).toBe('variável sem uso');
	});

	/** A linha mostra um só texto, o do diagnóstico mais grave, e os demais entram só na contagem. */
	it('usa o diagnóstico mais grave da linha, e conta os demais', () => {
		const grupo = construirGrupoPorLinha(2, [
			construirDiagnostico({ severidade: 'erro', mensagem: 'erro grave' }),
			construirDiagnostico({ severidade: 'dica', mensagem: 'dica leve' }),
		]);

		expect(montarTextoDaLinha(grupo, { ...PADRAO, modelo: '$mensagem ($quantidade)' })).toBe('erro grave (2)');
	});

	/** O modelo configurado decide o formato: aqui, a fonte e o código aparecem antes da mensagem. */
	it('aplica o modelo configurado', () => {
		const grupo = construirGrupoPorLinha(2, [
			construirDiagnostico({ fonte: 'ts', codigo: '2322', mensagem: 'tipo incompatível' }),
		]);

		expect(montarTextoDaLinha(grupo, { ...PADRAO, modelo: '$fonte($codigo): $mensagem' })).toBe(
			'ts(2322): tipo incompatível',
		);
	});

	/** Acima do máximo de caracteres, o texto é cortado e termina em reticências, e o máximo inclui as reticências. */
	it('corta o texto no máximo de caracteres, com reticências', () => {
		const grupo = construirGrupoPorLinha(2, [construirDiagnostico({ mensagem: 'abcdefgh' })]);

		expect(montarTextoDaLinha(grupo, { ...PADRAO, maximoDeCaracteres: 5 })).toBe('abcd…');
	});

	/** O corte vale para o texto já montado pelo modelo, e não só para a mensagem. */
	it('corta o texto depois de aplicar o modelo', () => {
		const grupo = construirGrupoPorLinha(2, [construirDiagnostico({ fonte: 'eslint', mensagem: 'abc' })]);

		expect(montarTextoDaLinha(grupo, { ...PADRAO, modelo: '$fonte: $mensagem', maximoDeCaracteres: 8 })).toBe(
			'eslint:…',
		);
	});

	/** Um diagnóstico sem mensagem não tem o que mostrar, e a linha fica sem texto. */
	it('devolve undefined quando o diagnóstico mais grave não tem mensagem', () => {
		const grupo = construirGrupoPorLinha(2, [construirDiagnostico({ mensagem: '' })]);

		expect(montarTextoDaLinha(grupo, PADRAO)).toBeUndefined();
	});
});
