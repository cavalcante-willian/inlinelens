import { describe, expect, it, vi } from 'vitest';

import type { CanalDeInfo } from '@/adaptadores/vscode/log/CanalDeInfo';
import { criarRegistradorDeInfo } from '@/adaptadores/vscode/log/criarRegistradorDeInfo';

/**
 * Prepara o cenário: um canal falso, só com o `info`.
 *
 * @returns o canal, para entregar à função, e o dublê de `info`, para conferir as linhas escritas
 */
function preparar(): { readonly canal: CanalDeInfo; readonly info: ReturnType<typeof vi.fn<CanalDeInfo['info']>> } {
	const info = vi.fn<CanalDeInfo['info']>();

	return { canal: { info }, info };
}

/**
 * Verifica `criarRegistradorDeInfo`: uma linha por registro, a mensagem e os metadados, no nível de informação.
 */
describe('criarRegistradorDeInfo', () => {
	/** Sem contexto, a linha é só a mensagem. */
	it('escreve só a mensagem quando não há contexto', () => {
		const { canal, info } = preparar();

		criarRegistradorDeInfo(canal).info('Configuração carregada');

		expect(info).toHaveBeenCalledExactlyOnceWith('Configuração carregada');
	});

	/** Com contexto, a linha leva os metadados em pares. */
	it('escreve a mensagem e os metadados em pares', () => {
		const { canal, info } = preparar();

		criarRegistradorDeInfo(canal).info('Configuração carregada', { opcoesIgnoradas: 0, regrasDeExclusao: 3 });

		expect(info).toHaveBeenCalledExactlyOnceWith('Configuração carregada opcoesIgnoradas=0 regrasDeExclusao=3');
	});

	/** Cada registro é uma linha, na ordem, e o registrador não guarda nada entre as chamadas. */
	it('escreve uma linha por registro, na ordem', () => {
		const { canal, info } = preparar();
		const registrador = criarRegistradorDeInfo(canal);

		registrador.info('primeiro');
		registrador.info('segundo');

		expect(info.mock.calls).toStrictEqual([['primeiro'], ['segundo']]);
	});
});
