import { describe, expect, it } from 'vitest';

import type { MemoriaDeDecoracoes } from '@/aplicacao/atualizacao_decoracoes/MemoriaDeDecoracoes';
import { esquecerDecoracoesDoDocumento } from '@/aplicacao/atualizacao_decoracoes/esquecerDecoracoesDoDocumento';
import { filtrarDecoracoesRepetidas } from '@/aplicacao/atualizacao_decoracoes/filtrarDecoracoesRepetidas';
import type { DecoracaoDeLinha } from '@/aplicacao/portas/decoracao/DecoracaoDeLinha';

import { documentoDe } from '@teste/fixtures/valor/documentoDe';
import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/** O documento dos casos. */
const A = documentoDe('file:///a.ts');

/** Outro documento, para conferir que esquecer um não afeta os demais. */
const B = documentoDe('file:///b.ts');

/** Uma decoração qualquer, para o documento ter algo na memória. */
const DECORACAO: DecoracaoDeLinha = { linha: linhaDe(1), severidade: 'erro', texto: 'a' };

/** Verifica `esquecerDecoracoesDoDocumento`: libera a memória do documento que fecha, sem mexer nos outros. */
describe('esquecerDecoracoesDoDocumento', () => {
	/** Ao fechar o documento a memória dele é liberada, e não fica uma entrada por arquivo aberto na sessão. */
	it('tira o documento da memória', () => {
		const memoria: MemoriaDeDecoracoes = new Map();
		filtrarDecoracoesRepetidas(memoria, A, [DECORACAO]);

		esquecerDecoracoesDoDocumento(memoria, A);

		expect(memoria.has(A)).toBe(false);
	});

	/** Depois de esquecido, uma lista igual à antiga volta a ser nova, como num editor recém-aberto. */
	it('faz a lista igual à antiga voltar a passar pelo filtro', () => {
		const memoria: MemoriaDeDecoracoes = new Map();
		filtrarDecoracoesRepetidas(memoria, A, [DECORACAO]);

		esquecerDecoracoesDoDocumento(memoria, A);

		expect(filtrarDecoracoesRepetidas(memoria, A, [DECORACAO])).toEqual([[DECORACAO]]);
	});

	/** Esquecer um documento não mexe na memória dos outros. */
	it('não afeta os demais documentos', () => {
		const memoria: MemoriaDeDecoracoes = new Map();
		filtrarDecoracoesRepetidas(memoria, A, [DECORACAO]);
		filtrarDecoracoesRepetidas(memoria, B, [DECORACAO]);

		esquecerDecoracoesDoDocumento(memoria, A);

		expect(filtrarDecoracoesRepetidas(memoria, B, [DECORACAO])).toEqual([]);
	});

	/** Esquecer um documento que nunca esteve na memória é inofensivo: o fechamento não precisa conferir antes. */
	it('aceita esquecer um documento que não estava na memória', () => {
		const memoria: MemoriaDeDecoracoes = new Map();

		esquecerDecoracoesDoDocumento(memoria, A);

		expect(memoria.size).toBe(0);
	});
});
