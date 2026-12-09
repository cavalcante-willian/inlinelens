import { describe, expect, it } from 'vitest';

import type { MemoriaDeDecoracoes } from '@/aplicacao/atualizacao_decoracoes/MemoriaDeDecoracoes';
import type { MemoriaDoLimiteDeMensagens } from '@/aplicacao/atualizacao_decoracoes/MemoriaDoLimiteDeMensagens';
import { reagirAoFechamentoDoDocumento } from '@/composicao/reagirAoFechamentoDoDocumento';

import { documentoDe } from '@teste/fixtures/valor/documentoDe';

/** O documento fechado nos casos, e outro, que continua aberto. */
const FECHADO = documentoDe('file:///fechado.ts');

/** O documento que continua aberto nos casos. */
const ABERTO = documentoDe('file:///aberto.ts');

/** Verifica que fechar um documento o esquece nas duas memórias, e só ele. */
describe('reagirAoFechamentoDoDocumento', () => {
	/** As duas memórias deixam de lembrar o documento fechado. */
	it('esquece o documento fechado nas duas memórias', () => {
		const memoria: MemoriaDeDecoracoes = new Map([[FECHADO, 'chave']]);
		const memoriaDoLimite: MemoriaDoLimiteDeMensagens = new Map([[FECHADO, true]]);

		reagirAoFechamentoDoDocumento({ memoria, memoriaDoLimite }, FECHADO);

		expect(memoria.has(FECHADO)).toBe(false);
		expect(memoriaDoLimite.has(FECHADO)).toBe(false);
	});

	/** Os outros documentos mantêm o que as memórias lembram deles. */
	it('mantém a memória dos outros documentos', () => {
		const memoria: MemoriaDeDecoracoes = new Map([
			[FECHADO, 'chave-fechado'],
			[ABERTO, 'chave-aberto'],
		]);
		const memoriaDoLimite: MemoriaDoLimiteDeMensagens = new Map([
			[FECHADO, true],
			[ABERTO, false],
		]);

		reagirAoFechamentoDoDocumento({ memoria, memoriaDoLimite }, FECHADO);

		expect([...memoria]).toStrictEqual([[ABERTO, 'chave-aberto']]);
		expect([...memoriaDoLimite]).toStrictEqual([[ABERTO, false]]);
	});

	/** Fechar um documento que nenhuma memória lembra é inofensivo. */
	it('não falha para um documento que as memórias não lembram', () => {
		expect(() => {
			reagirAoFechamentoDoDocumento({ memoria: new Map(), memoriaDoLimite: new Map() }, FECHADO);
		}).not.toThrow();
	});
});
