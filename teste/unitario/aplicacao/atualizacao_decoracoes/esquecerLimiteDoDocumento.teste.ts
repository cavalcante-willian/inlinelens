import { describe, expect, it } from 'vitest';

import type { MemoriaDoLimiteDeMensagens } from '@/aplicacao/atualizacao_decoracoes/MemoriaDoLimiteDeMensagens';
import { esquecerLimiteDoDocumento } from '@/aplicacao/atualizacao_decoracoes/esquecerLimiteDoDocumento';
import { filtrarAvisoDeLimite } from '@/aplicacao/atualizacao_decoracoes/filtrarAvisoDeLimite';

import { documentoDe } from '@teste/fixtures/valor/documentoDe';

/** O documento dos casos. */
const A = documentoDe('file:///a.ts');

/** Outro documento, para conferir que esquecer um não afeta os demais. */
const B = documentoDe('file:///b.ts');

/** Verifica `esquecerLimiteDoDocumento`: libera a memória do limite do documento que fecha, sem mexer nos outros. */
describe('esquecerLimiteDoDocumento', () => {
	/** Ao fechar o documento a memória dele é liberada, e não fica uma entrada por arquivo aberto na sessão. */
	it('tira o documento da memória', () => {
		const memoria: MemoriaDoLimiteDeMensagens = new Map();
		filtrarAvisoDeLimite(memoria, A, 7);

		esquecerLimiteDoDocumento(memoria, A);

		expect(memoria.has(A)).toBe(false);
	});

	/** Depois de esquecido, o limite atingido num documento reaberto volta a ser avisado. */
	it('faz o limite atingido voltar a avisar', () => {
		const memoria: MemoriaDoLimiteDeMensagens = new Map();
		filtrarAvisoDeLimite(memoria, A, 7);

		esquecerLimiteDoDocumento(memoria, A);

		expect(filtrarAvisoDeLimite(memoria, A, 7)).toEqual([7]);
	});

	/** Esquecer um documento não mexe na memória dos outros. */
	it('não afeta os demais documentos', () => {
		const memoria: MemoriaDoLimiteDeMensagens = new Map();
		filtrarAvisoDeLimite(memoria, A, 7);
		filtrarAvisoDeLimite(memoria, B, 7);

		esquecerLimiteDoDocumento(memoria, A);

		expect(filtrarAvisoDeLimite(memoria, B, 7)).toEqual([]);
	});
});
