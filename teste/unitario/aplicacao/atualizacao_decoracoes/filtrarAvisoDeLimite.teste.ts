import { describe, expect, it } from 'vitest';

import type { MemoriaDoLimiteDeMensagens } from '@/aplicacao/atualizacao_decoracoes/MemoriaDoLimiteDeMensagens';
import { filtrarAvisoDeLimite } from '@/aplicacao/atualizacao_decoracoes/filtrarAvisoDeLimite';

import { documentoDe } from '@teste/fixtures/valor/documentoDe';

/** O documento dos casos. */
const A = documentoDe('file:///a.ts');

/** Outro documento, para conferir que a memória é por documento. */
const B = documentoDe('file:///b.ts');

/**
 * Verifica `filtrarAvisoDeLimite`: deixa passar o aviso na transição para o limite atingido, não o repete enquanto ele
 * continua atingido e avisa de novo se o documento sai do limite e volta.
 */
describe('filtrarAvisoDeLimite', () => {
	/** Na primeira atualização que deixa linhas sem texto, o limite acaba de ser atingido, e o aviso passa. */
	it('deixa passar a contagem quando o documento atinge o limite', () => {
		const memoria: MemoriaDoLimiteDeMensagens = new Map();

		expect(filtrarAvisoDeLimite(memoria, A, 7)).toEqual([7]);
	});

	/** Sem linhas sem texto, o limite não se aplicou, e não há o que avisar. */
	it('não deixa passar nada quando nenhuma linha ficou sem texto', () => {
		const memoria: MemoriaDoLimiteDeMensagens = new Map();

		expect(filtrarAvisoDeLimite(memoria, A, 0)).toEqual([]);
	});

	/** Enquanto o limite continua atingido, mesmo com a contagem mudando, o aviso não se repete. */
	it('não repete o aviso enquanto o limite continua atingido', () => {
		const memoria: MemoriaDoLimiteDeMensagens = new Map();
		filtrarAvisoDeLimite(memoria, A, 7);

		expect(filtrarAvisoDeLimite(memoria, A, 7)).toEqual([]);
		expect(filtrarAvisoDeLimite(memoria, A, 12)).toEqual([]);
	});

	/** O documento volta abaixo do teto e o ultrapassa de novo: é uma nova transição, e o aviso passa outra vez. */
	it('avisa de novo quando o documento sai do limite e volta a atingi-lo', () => {
		const memoria: MemoriaDoLimiteDeMensagens = new Map();
		filtrarAvisoDeLimite(memoria, A, 7);
		filtrarAvisoDeLimite(memoria, A, 0);

		expect(filtrarAvisoDeLimite(memoria, A, 3)).toEqual([3]);
	});

	/** Cada documento tem a sua memória: o limite de um não suprime o aviso do outro. */
	it('mantém a memória separada por documento', () => {
		const memoria: MemoriaDoLimiteDeMensagens = new Map();
		filtrarAvisoDeLimite(memoria, A, 7);

		expect(filtrarAvisoDeLimite(memoria, B, 7)).toEqual([7]);
	});

	/** A memória é atualizada a cada chamada, e é nela que a próxima olha. */
	it('guarda na memória se o documento atingiu o limite', () => {
		const memoria: MemoriaDoLimiteDeMensagens = new Map();

		filtrarAvisoDeLimite(memoria, A, 7);
		filtrarAvisoDeLimite(memoria, B, 0);

		expect([memoria.get(A), memoria.get(B)]).toEqual([true, false]);
	});
});
