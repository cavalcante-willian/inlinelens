import { describe, expect, it, vi } from 'vitest';

import type { EditorDeDecoracoes } from '@/adaptadores/vscode/decoracao/EditorDeDecoracoes';
import { aplicarDecoracoesNoEditor } from '@/adaptadores/vscode/decoracao/aplicarDecoracoesNoEditor';
import type { Linha } from '@/dominio/valor/Linha';

import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/** O intervalo falso dos casos: só a linha, no lugar da classe do editor. */
interface IntervaloFalso {
	readonly linha: number;
}

/** O tipo de decoração, tirado da assinatura da função, porque o teste unitário não importa `vscode`. */
type TipoDeDecoracao = Parameters<typeof aplicarDecoracoesNoEditor>[1]['erro'];

/**
 * Monta um tipo de decoração falso, reconhecível pela chave.
 *
 * @param chave - o nome do tipo, que aparece nas chamadas conferidas
 * @returns o tipo falso
 */
function tipoDe(chave: string): TipoDeDecoracao {
	return { key: chave, dispose: vi.fn() };
}

/** Os quatro tipos falsos, um por severidade, que o dono do desenhista entregaria. */
const TIPOS = {
	erro: tipoDe('tipo-erro'),
	aviso: tipoDe('tipo-aviso'),
	informacao: tipoDe('tipo-informacao'),
	dica: tipoDe('tipo-dica'),
};

/**
 * Prepara o cenário: um editor falso, só com o `setDecorations`, e uma fábrica de intervalo que devolve a linha.
 *
 * @returns o editor e a fábrica, para entregar à função, e o dublê de `setDecorations`, para conferir as chamadas
 */
function preparar(): {
	readonly editor: EditorDeDecoracoes<IntervaloFalso>;
	readonly setDecorations: ReturnType<typeof vi.fn<EditorDeDecoracoes<IntervaloFalso>['setDecorations']>>;
	readonly criarIntervalo: (linha: Linha) => IntervaloFalso;
} {
	const setDecorations = vi.fn<EditorDeDecoracoes<IntervaloFalso>['setDecorations']>();

	return { editor: { setDecorations }, setDecorations, criarIntervalo: linha => ({ linha }) };
}

/**
 * Verifica `aplicarDecoracoesNoEditor`: uma chamada de `setDecorations` por severidade, sempre as quatro, na ordem da
 * mais grave para a menos grave, com a lista vazia nas que não têm decoração, para limpá-las.
 */
describe('aplicarDecoracoesNoEditor', () => {
	/** Sem decorações, as quatro chamadas existem e todas limpam: é assim que o editor esvazia o que havia. */
	it('limpa os quatro tipos quando não há decorações', () => {
		const { editor, setDecorations, criarIntervalo } = preparar();

		aplicarDecoracoesNoEditor(editor, TIPOS, [], criarIntervalo);

		expect(setDecorations.mock.calls).toStrictEqual([
			[TIPOS.erro, []],
			[TIPOS.aviso, []],
			[TIPOS.informacao, []],
			[TIPOS.dica, []],
		]);
	});

	/** Cada tipo recebe só as decorações da sua severidade, e os outros continuam limpos, na mesma chamada. */
	it('entrega a cada tipo só as decorações da sua severidade', () => {
		const { editor, setDecorations, criarIntervalo } = preparar();

		aplicarDecoracoesNoEditor(
			editor,
			TIPOS,
			[
				{ linha: linhaDe(4), severidade: 'aviso', texto: 'sem uso', margem: '4ch' },
				{ linha: linhaDe(1), severidade: 'erro' },
			],
			criarIntervalo,
		);

		expect(setDecorations.mock.calls).toStrictEqual([
			[TIPOS.erro, [{ range: { linha: 1 } }]],
			[
				TIPOS.aviso,
				[{ range: { linha: 4 }, renderOptions: { after: { contentText: 'sem uso', margin: '4ch' } } }],
			],
			[TIPOS.informacao, []],
			[TIPOS.dica, []],
		]);
	});

	/** A função não guarda nada entre as chamadas: a segunda aplicação só carrega o que recebeu nela. */
	it('não carrega nada de uma aplicação para a seguinte', () => {
		const { editor, setDecorations, criarIntervalo } = preparar();
		aplicarDecoracoesNoEditor(editor, TIPOS, [{ linha: linhaDe(1), severidade: 'erro' }], criarIntervalo);
		setDecorations.mockClear();

		aplicarDecoracoesNoEditor(editor, TIPOS, [], criarIntervalo);

		expect(setDecorations.mock.calls.map(([, opcoes]) => opcoes)).toStrictEqual([[], [], [], []]);
	});
});
