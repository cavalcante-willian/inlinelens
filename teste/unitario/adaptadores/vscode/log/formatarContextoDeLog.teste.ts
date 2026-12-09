import { describe, expect, it } from 'vitest';

import { formatarContextoDeLog } from '@/adaptadores/vscode/log/formatarContextoDeLog';

/**
 * Verifica `formatarContextoDeLog`: pares `chave=valor` separados por espaço, na ordem do contexto, sem os valores
 * ausentes, e vazio quando não há nada.
 */
describe('formatarContextoDeLog', () => {
	/** Sem contexto, o texto é vazio. */
	it('devolve um texto vazio sem contexto', () => {
		expect(formatarContextoDeLog(undefined)).toBe('');
	});

	/** Um contexto vazio também dá um texto vazio. */
	it('devolve um texto vazio para um contexto vazio', () => {
		expect(formatarContextoDeLog({})).toBe('');
	});

	/** Cada metadado vira um par, na ordem do contexto, com o texto entre aspas e o resto cru. */
	it('escreve os pares na ordem do contexto', () => {
		expect(formatarContextoDeLog({ tipo: 'opcaoInvalida', opcao: 'margem', ignoradas: 2, ativo: true })).toBe(
			'tipo="opcaoInvalida" opcao="margem" ignoradas=2 ativo=true',
		);
	});

	/** Um metadado `undefined` é omitido, e não escrito como `chave=undefined`. */
	it('omite o metadado ausente', () => {
		expect(formatarContextoDeLog({ opcao: undefined, tipo: 'x' })).toBe('tipo="x"');
	});

	/** Se todos os metadados estão ausentes, o texto é vazio, e não um espaço. */
	it('devolve um texto vazio quando todos os metadados estão ausentes', () => {
		expect(formatarContextoDeLog({ a: undefined, b: undefined })).toBe('');
	});

	/** O zero e o texto vazio são valores, e não ausência: entram. */
	it('mantém o zero e o texto vazio, que são valores', () => {
		expect(formatarContextoDeLog({ contagem: 0, nome: '' })).toBe('contagem=0 nome=""');
	});
});
