import { describe, expect, it, vi } from 'vitest';

import type { MemoriaDeDecoracoes } from '@/aplicacao/atualizacao_decoracoes/MemoriaDeDecoracoes';
import { filtrarDecoracoesRepetidas } from '@/aplicacao/atualizacao_decoracoes/filtrarDecoracoesRepetidas';
import { limparDecoracoes } from '@/aplicacao/atualizacao_decoracoes/limparDecoracoes';
import type { DecoracaoDeLinha } from '@/aplicacao/portas/decoracao/DecoracaoDeLinha';
import type { DesenhistaDeDecoracoes } from '@/aplicacao/portas/decoracao/DesenhistaDeDecoracoes';

import { documentoDe } from '@teste/fixtures/valor/documentoDe';
import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/** O documento dos casos. */
const DOCUMENTO = documentoDe('file:///a.ts');

/** Uma decoração qualquer, para o documento ter algo desenhado. */
const DECORACAO: DecoracaoDeLinha = { linha: linhaDe(1), severidade: 'erro', texto: 'a' };

/**
 * Verifica `limparDecoracoes`: entrega a lista vazia só a quem tinha decorações e faz a memória lembrar o documento
 * como vazio.
 */
describe('limparDecoracoes', () => {
	/** Documento com decorações: a lista vazia chega ao desenhista, que as apaga da tela. */
	it('entrega a lista vazia ao desenhista quando o documento tinha decorações', () => {
		const desenhar = vi.fn<DesenhistaDeDecoracoes['desenhar']>();
		const memoria: MemoriaDeDecoracoes = new Map();
		filtrarDecoracoesRepetidas(memoria, DOCUMENTO, [DECORACAO]);

		limparDecoracoes({ desenhista: { desenhar }, memoria }, DOCUMENTO);

		expect(desenhar).toHaveBeenCalledExactlyOnceWith(DOCUMENTO, []);
	});

	/** Documento que já está limpo não tem o que apagar, e limpar de novo não gera chamada. */
	it('não desenha nada quando o documento já estava limpo', () => {
		const desenhar = vi.fn<DesenhistaDeDecoracoes['desenhar']>();

		limparDecoracoes({ desenhista: { desenhar }, memoria: new Map() }, DOCUMENTO);

		expect(desenhar).not.toHaveBeenCalled();
	});

	/** Limpar duas vezes seguidas só apaga uma: a segunda já encontra o documento vazio. */
	it('só desenha na primeira de duas limpezas seguidas', () => {
		const desenhar = vi.fn<DesenhistaDeDecoracoes['desenhar']>();
		const memoria: MemoriaDeDecoracoes = new Map();
		filtrarDecoracoesRepetidas(memoria, DOCUMENTO, [DECORACAO]);

		limparDecoracoes({ desenhista: { desenhar }, memoria }, DOCUMENTO);
		limparDecoracoes({ desenhista: { desenhar }, memoria }, DOCUMENTO);

		expect(desenhar).toHaveBeenCalledTimes(1);
	});

	/**
	 * Depois de limpar, a memória lembra o documento como vazio. Se não lembrasse, a próxima atualização com os mesmos
	 * diagnósticos seria suprimida por parecer repetida, e o documento ficaria sem decorações para sempre.
	 */
	it('faz a próxima atualização com as mesmas decorações passar pelo filtro', () => {
		const desenhar = vi.fn<DesenhistaDeDecoracoes['desenhar']>();
		const memoria: MemoriaDeDecoracoes = new Map();
		filtrarDecoracoesRepetidas(memoria, DOCUMENTO, [DECORACAO]);

		limparDecoracoes({ desenhista: { desenhar }, memoria }, DOCUMENTO);

		expect(filtrarDecoracoesRepetidas(memoria, DOCUMENTO, [DECORACAO])).toEqual([[DECORACAO]]);
	});
});
