import { describe, expect, it, vi } from 'vitest';

import type { CanalDeErro } from '@/adaptadores/vscode/log/CanalDeErro';
import { criarRegistradorDeErro } from '@/adaptadores/vscode/log/criarRegistradorDeErro';

/**
 * Prepara o cenário: um canal falso, só com o `error`.
 *
 * @returns o canal, para entregar à função, e o dublê de `error`, para conferir o que foi escrito
 */
function preparar(): { readonly canal: CanalDeErro; readonly error: ReturnType<typeof vi.fn<CanalDeErro['error']>> } {
	const error = vi.fn<CanalDeErro['error']>();

	return { canal: { error }, error };
}

/**
 * Verifica `criarRegistradorDeErro`: a linha (mensagem e metadados) e, quando há causa, uma segunda chamada só com
 * ela, porque o canal só escreve a pilha de um `Error` como argumento principal.
 */
describe('criarRegistradorDeErro', () => {
	/** Sem causa, é uma chamada só, com a linha: o erro tipado não tem causa a escrever. */
	it('escreve só a linha quando não há causa', () => {
		const { canal, error } = preparar();

		criarRegistradorDeErro(canal).erro('Exclusão recusada', undefined, { tipo: 'configuracaoRecusadaPeloEditor' });

		expect(error).toHaveBeenCalledExactlyOnceWith('Exclusão recusada tipo="configuracaoRecusadaPeloEditor"');
	});

	/** Com um `Error`, a linha vem primeiro e o mesmo `Error` depois, sozinho, para o canal escrevê-lo com a pilha. */
	it('escreve a linha e, depois, o próprio Error como causa', () => {
		const { canal, error } = preparar();
		const causa = new Error('defeito na estratégia');

		criarRegistradorDeErro(canal).erro('Falha ao tratar a mudança', causa);

		expect(error.mock.calls).toStrictEqual([['Falha ao tratar a mudança'], [causa]]);
		expect(error.mock.calls[1]?.[0]).toBe(causa);
	});

	/** Uma causa que não é `Error` vai em texto, na segunda chamada, e não se perde. */
	it('escreve em texto uma causa que não é um Error', () => {
		const { canal, error } = preparar();

		criarRegistradorDeErro(canal).erro('Falha', 'recusado pelo editor');

		expect(error.mock.calls).toStrictEqual([['Falha'], ['recusado pelo editor']]);
	});

	/** Com causa e contexto, a linha leva os metadados, e a causa segue separada, sem entrar na linha. */
	it('mantém a causa fora da linha dos metadados', () => {
		const { canal, error } = preparar();
		const causa = new Error('x');

		criarRegistradorDeErro(canal).erro('Falha', causa, { comando: 'alternar' });

		expect(error.mock.calls).toStrictEqual([['Falha comando="alternar"'], [causa]]);
	});

	/** Cada registro é independente: o segundo não repete a causa do primeiro. */
	it('não carrega a causa de um registro para o seguinte', () => {
		const { canal, error } = preparar();
		const registrador = criarRegistradorDeErro(canal);

		registrador.erro('primeiro', new Error('a'));
		error.mockClear();
		registrador.erro('segundo');

		expect(error.mock.calls).toStrictEqual([['segundo']]);
	});
});
