import { describe, expect, it } from 'vitest';

import { montarLinhaDeLog } from '@/adaptadores/vscode/log/montarLinhaDeLog';

/**
 * Verifica `montarLinhaDeLog`: a mensagem, e os metadados depois dela, separados por um espaço, só quando há.
 */
describe('montarLinhaDeLog', () => {
	/** Sem contexto, a linha é só a mensagem, sem espaço no fim. */
	it('devolve só a mensagem quando não há contexto', () => {
		expect(montarLinhaDeLog('Configuração carregada', undefined)).toBe('Configuração carregada');
	});

	/** Com um contexto sem nenhum valor presente, a linha também é só a mensagem. */
	it('devolve só a mensagem quando o contexto não tem valor presente', () => {
		expect(montarLinhaDeLog('Configuração carregada', { opcao: undefined })).toBe('Configuração carregada');
	});

	/** Com metadados, a linha é a mensagem, um espaço e os pares. */
	it('acrescenta os metadados à mensagem', () => {
		expect(montarLinhaDeLog('Valor de configuração ignorado', { tipo: 'opcaoInvalida', opcao: 'margem' })).toBe(
			'Valor de configuração ignorado tipo="opcaoInvalida" opcao="margem"',
		);
	});
});
