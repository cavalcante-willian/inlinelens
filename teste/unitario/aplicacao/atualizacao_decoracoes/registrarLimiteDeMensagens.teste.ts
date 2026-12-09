import { describe, expect, it, vi } from 'vitest';

import type { MemoriaDoLimiteDeMensagens } from '@/aplicacao/atualizacao_decoracoes/MemoriaDoLimiteDeMensagens';
import { registrarLimiteDeMensagens } from '@/aplicacao/atualizacao_decoracoes/registrarLimiteDeMensagens';
import type { RegistradorDeInfo } from '@/aplicacao/portas/log/RegistradorDeInfo';

import { documentoDe } from '@teste/fixtures/valor/documentoDe';

/** O documento dos casos. */
const DOCUMENTO = documentoDe('file:///a.ts');

/**
 * Verifica `registrarLimiteDeMensagens`: registra em `info` uma vez, na transição, só com a contagem de linhas sem
 * texto.
 */
describe('registrarLimiteDeMensagens', () => {
	/** Ao atingir o limite, o log recebe uma linha, com a contagem e nada que identifique o documento. */
	it('registra o limite atingido com a contagem de linhas sem texto', () => {
		const info = vi.fn<RegistradorDeInfo['info']>();

		registrarLimiteDeMensagens({ info }, new Map(), DOCUMENTO, 4);

		expect(info).toHaveBeenCalledExactlyOnceWith('Limite de mensagens atingido', { linhasSemTexto: 4 });
	});

	/** O documento e as mensagens dele nunca vão para o log: o registro leva só a contagem. */
	it('não leva o documento para o log', () => {
		const info = vi.fn<RegistradorDeInfo['info']>();

		registrarLimiteDeMensagens({ info }, new Map(), DOCUMENTO, 4);

		expect(JSON.stringify(info.mock.calls)).not.toContain('a.ts');
	});

	/** Sem linhas sem texto o limite não se aplicou, e o log não recebe nada. */
	it('não registra nada quando nenhuma linha ficou sem texto', () => {
		const info = vi.fn<RegistradorDeInfo['info']>();

		registrarLimiteDeMensagens({ info }, new Map(), DOCUMENTO, 0);

		expect(info).not.toHaveBeenCalled();
	});

	/** Repetir a chamada com o limite ainda atingido não repete o registro. */
	it('registra uma vez só enquanto o limite continua atingido', () => {
		const info = vi.fn<RegistradorDeInfo['info']>();
		const memoria: MemoriaDoLimiteDeMensagens = new Map();

		registrarLimiteDeMensagens({ info }, memoria, DOCUMENTO, 4);
		registrarLimiteDeMensagens({ info }, memoria, DOCUMENTO, 4);

		expect(info).toHaveBeenCalledTimes(1);
	});
});
