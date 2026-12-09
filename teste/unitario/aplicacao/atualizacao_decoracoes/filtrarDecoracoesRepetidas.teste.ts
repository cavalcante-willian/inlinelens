import { describe, expect, it } from 'vitest';

import type { MemoriaDeDecoracoes } from '@/aplicacao/atualizacao_decoracoes/MemoriaDeDecoracoes';
import { filtrarDecoracoesRepetidas } from '@/aplicacao/atualizacao_decoracoes/filtrarDecoracoesRepetidas';
import type { DecoracaoDeLinha } from '@/aplicacao/portas/decoracao/DecoracaoDeLinha';

import { documentoDe } from '@teste/fixtures/valor/documentoDe';
import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/** O documento dos casos. */
const A = documentoDe('file:///a.ts');

/** Outro documento, para conferir que a memória é por documento. */
const B = documentoDe('file:///b.ts');

/** Uma decoração com texto, usada nos casos. */
const COM_TEXTO: DecoracaoDeLinha = { linha: linhaDe(1), severidade: 'erro', texto: 'a' };

/** Uma decoração só com o realce, usada nos casos. */
const SO_REALCE: DecoracaoDeLinha = { linha: linhaDe(1), severidade: 'erro' };

/**
 * Verifica `filtrarDecoracoesRepetidas`: deixa passar o que mudou por documento, suprime o que se repete e trata o
 * documento novo como vazio.
 */
describe('filtrarDecoracoesRepetidas', () => {
	/** A primeira lista com algo é nova para o documento, e precisa ser desenhada. */
	it('deixa passar a primeira lista com decorações', () => {
		const memoria: MemoriaDeDecoracoes = new Map();

		expect(filtrarDecoracoesRepetidas(memoria, A, [COM_TEXTO])).toEqual([[COM_TEXTO]]);
	});

	/** A mesma lista, igual em conteúdo e em ordem, não precisa ser redesenhada: o editor já a tem. */
	it('suprime a lista igual à anterior do mesmo documento', () => {
		const memoria: MemoriaDeDecoracoes = new Map();
		filtrarDecoracoesRepetidas(memoria, A, [COM_TEXTO]);

		expect(filtrarDecoracoesRepetidas(memoria, A, [{ ...COM_TEXTO }])).toEqual([]);
	});

	/** Mudar o texto, a severidade, a quantidade ou o realce faz da lista algo novo para o editor. */
	it.each<{ depois: readonly DecoracaoDeLinha[] }>([
		{ depois: [{ ...COM_TEXTO, texto: 'b' }] },
		{ depois: [{ ...COM_TEXTO, severidade: 'aviso' }] },
		{ depois: [SO_REALCE] },
		{ depois: [COM_TEXTO, { linha: linhaDe(2), severidade: 'dica' }] },
	])('deixa passar a lista que mudou: $depois', ({ depois }) => {
		const memoria: MemoriaDeDecoracoes = new Map();
		filtrarDecoracoesRepetidas(memoria, A, [COM_TEXTO]);

		expect(filtrarDecoracoesRepetidas(memoria, A, depois)).toEqual([depois]);
	});

	/** O documento nunca desenhado conta como vazio: uma lista vazia não muda nada e não gera chamada. */
	it('suprime a lista vazia de um documento que nunca recebeu decoração', () => {
		const memoria: MemoriaDeDecoracoes = new Map();

		expect(filtrarDecoracoesRepetidas(memoria, A, [])).toEqual([]);
	});

	/** Um problema corrigido faz a lista esvaziar, e essa lista vazia precisa chegar ao editor para limpar a tela. */
	it('deixa passar a lista vazia depois de o documento ter tido decorações', () => {
		const memoria: MemoriaDeDecoracoes = new Map();
		filtrarDecoracoesRepetidas(memoria, A, [COM_TEXTO]);

		expect(filtrarDecoracoesRepetidas(memoria, A, [])).toEqual([[]]);
	});

	/** Cada documento tem a sua memória: o que um recebeu não suprime a lista do outro. */
	it('mantém a memória separada por documento', () => {
		const memoria: MemoriaDeDecoracoes = new Map();
		filtrarDecoracoesRepetidas(memoria, A, [COM_TEXTO]);

		expect(filtrarDecoracoesRepetidas(memoria, B, [COM_TEXTO])).toEqual([[COM_TEXTO]]);
	});

	/** A memória é atualizada a cada chamada, e é nela que o próximo filtro olha. */
	it('guarda na memória a lista que acabou de passar', () => {
		const memoria: MemoriaDeDecoracoes = new Map();

		filtrarDecoracoesRepetidas(memoria, A, [COM_TEXTO]);

		expect(memoria.get(A)).toBe(JSON.stringify([COM_TEXTO]));
	});
});
