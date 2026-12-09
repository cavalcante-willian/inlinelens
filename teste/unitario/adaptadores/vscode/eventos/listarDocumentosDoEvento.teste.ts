import { describe, expect, it, vi } from 'vitest';

import { listarDocumentosDoEvento } from '@/adaptadores/vscode/eventos/listarDocumentosDoEvento';
import type { RegistradorDeAviso } from '@/aplicacao/portas/log/RegistradorDeAviso';

/**
 * Monta um endereço por estrutura, só com o `toString` que a conversão usa.
 *
 * @param texto - a forma textual do endereço
 * @returns o endereço, sem o módulo `vscode`
 */
function endereco(texto: string): { toString(): string } {
	return { toString: () => texto };
}

/**
 * Prepara o cenário: um registrador de aviso falso, tipado pela porta.
 *
 * @returns o registrador, para entregar à função, e o dublê de `aviso`, para conferir
 */
function preparar(): { readonly registrador: RegistradorDeAviso; readonly aviso: ReturnType<typeof vi.fn> } {
	const aviso = vi.fn<RegistradorDeAviso['aviso']>();

	return { registrador: { aviso }, aviso };
}

/**
 * Verifica `listarDocumentosDoEvento`: converte cada endereço do evento em documento, na ordem, e descarta com aviso o
 * que não tem identidade.
 */
describe('listarDocumentosDoEvento', () => {
	/** Sem endereços, a lista é vazia e nada é registrado. */
	it('devolve uma lista vazia, sem aviso, para um evento sem endereços', () => {
		const { registrador, aviso } = preparar();

		expect(listarDocumentosDoEvento(registrador, [])).toStrictEqual([]);
		expect(aviso).not.toHaveBeenCalled();
	});

	/** Cada endereço vira o documento da sua forma textual, na ordem do evento. */
	it('converte cada endereço na sua forma textual, na ordem do evento', () => {
		const { registrador, aviso } = preparar();

		const documentos = listarDocumentosDoEvento(registrador, [
			endereco('file:///b.txt'),
			endereco('file:///a.txt'),
		]);

		expect(documentos).toStrictEqual(['file:///b.txt', 'file:///a.txt']);
		expect(aviso).not.toHaveBeenCalled();
	});

	/** O endereço de forma textual vazia é descartado, e os outros seguem. */
	it('descarta o endereço de forma textual vazia e mantém os outros', () => {
		const { registrador } = preparar();

		const documentos = listarDocumentosDoEvento(registrador, [
			endereco('file:///a.txt'),
			endereco(''),
			endereco('file:///c.txt'),
		]);

		expect(documentos).toStrictEqual(['file:///a.txt', 'file:///c.txt']);
	});

	/** Cada descarte vira um aviso só com a variante: o endereço, que é um caminho do usuário, não vai ao log. */
	it('registra um aviso por descarte, só com a variante do erro', () => {
		const { registrador, aviso } = preparar();

		listarDocumentosDoEvento(registrador, [endereco(''), endereco('')]);

		expect(aviso).toHaveBeenCalledTimes(2);
		expect(aviso).toHaveBeenNthCalledWith(1, 'Documento descartado', { tipo: 'documentoInvalido' });
		expect(aviso).toHaveBeenNthCalledWith(2, 'Documento descartado', { tipo: 'documentoInvalido' });
	});
});
