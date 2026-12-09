import { describe, expect, it, vi } from 'vitest';

import type { CanalDeAviso } from '@/adaptadores/vscode/log/CanalDeAviso';
import { criarRegistradorDeAviso } from '@/adaptadores/vscode/log/criarRegistradorDeAviso';

/**
 * Prepara o cenário: um canal falso, só com o `warn`.
 *
 * @returns o canal, para entregar à função, e o dublê de `warn`, para conferir as linhas escritas
 */
function preparar(): { readonly canal: CanalDeAviso; readonly warn: ReturnType<typeof vi.fn<CanalDeAviso['warn']>> } {
	const warn = vi.fn<CanalDeAviso['warn']>();

	return { canal: { warn }, warn };
}

/**
 * Verifica `criarRegistradorDeAviso`: uma linha por registro, a mensagem e os metadados, no nível de aviso.
 */
describe('criarRegistradorDeAviso', () => {
	/** Sem contexto, a linha é só a mensagem. */
	it('escreve só a mensagem quando não há contexto', () => {
		const { canal, warn } = preparar();

		criarRegistradorDeAviso(canal).aviso('Opção ignorada');

		expect(warn).toHaveBeenCalledExactlyOnceWith('Opção ignorada');
	});

	/** Com contexto, a linha leva só os metadados, em pares: a variante, e nunca o valor bruto do usuário. */
	it('escreve a mensagem e os metadados em pares', () => {
		const { canal, warn } = preparar();

		criarRegistradorDeAviso(canal).aviso('Valor de configuração ignorado', {
			tipo: 'opcaoInvalida',
			opcao: 'mensagem.margem',
		});

		expect(warn).toHaveBeenCalledExactlyOnceWith(
			'Valor de configuração ignorado tipo="opcaoInvalida" opcao="mensagem.margem"',
		);
	});

	/** Cada registro é uma linha, na ordem, e o registrador não guarda nada entre as chamadas. */
	it('escreve uma linha por registro, na ordem', () => {
		const { canal, warn } = preparar();
		const registrador = criarRegistradorDeAviso(canal);

		registrador.aviso('primeiro');
		registrador.aviso('segundo');

		expect(warn.mock.calls).toStrictEqual([['primeiro'], ['segundo']]);
	});
});
