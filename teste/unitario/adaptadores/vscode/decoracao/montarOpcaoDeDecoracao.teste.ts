import { describe, expect, it } from 'vitest';

import { montarOpcaoDeDecoracao } from '@/adaptadores/vscode/decoracao/montarOpcaoDeDecoracao';

import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/** O intervalo falso de que os casos precisam: um objeto reconhecível, no lugar da classe do editor. */
const INTERVALO = { linha: 3 };

/**
 * Verifica `montarOpcaoDeDecoracao`: o intervalo sempre entra, e `renderOptions` só quando há mensagem, omitido e não
 * vazio, porque um objeto vazio ainda cria um estilo no editor.
 */
describe('montarOpcaoDeDecoracao', () => {
	/** Sem texto, a linha mantém só o realce: a opção tem o intervalo e nenhum `renderOptions`. */
	it('omite renderOptions quando a decoração não tem texto', () => {
		const opcao = montarOpcaoDeDecoracao(INTERVALO, { linha: linhaDe(3), severidade: 'erro' });

		expect(opcao).toStrictEqual({ range: INTERVALO });
	});

	/** Uma margem sem texto não cria `renderOptions`: a margem só faz sentido ao lado da mensagem. */
	it('omite renderOptions quando só há margem, sem texto', () => {
		const opcao = montarOpcaoDeDecoracao(INTERVALO, { linha: linhaDe(3), severidade: 'erro', margem: '4ch' });

		expect(opcao).toStrictEqual({ range: INTERVALO });
	});

	/** Com texto e sem margem, `renderOptions` leva só o texto. */
	it('leva só o texto quando não há margem', () => {
		const opcao = montarOpcaoDeDecoracao(INTERVALO, { linha: linhaDe(3), severidade: 'aviso', texto: 'sem uso' });

		expect(opcao).toStrictEqual({ range: INTERVALO, renderOptions: { after: { contentText: 'sem uso' } } });
	});

	/** Com texto e margem, `renderOptions` leva os dois. */
	it('leva o texto e a margem quando os dois existem', () => {
		const opcao = montarOpcaoDeDecoracao(INTERVALO, {
			linha: linhaDe(3),
			severidade: 'aviso',
			texto: 'sem uso',
			margem: '8ch',
		});

		expect(opcao).toStrictEqual({
			range: INTERVALO,
			renderOptions: { after: { contentText: 'sem uso', margin: '8ch' } },
		});
	});

	/** O intervalo é o mesmo objeto recebido, sem cópia: a função não o interpreta. */
	it('devolve o intervalo recebido, sem copiá-lo', () => {
		const opcao = montarOpcaoDeDecoracao(INTERVALO, { linha: linhaDe(3), severidade: 'dica' });

		expect(opcao.range).toBe(INTERVALO);
	});
});
