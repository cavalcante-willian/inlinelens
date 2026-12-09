import assert from 'node:assert/strict';

import { Position, Range } from 'vscode';

import { abrirDocumentoDoEspaco } from '@teste/integracao/suporte/abrirDocumentoDoEspaco';
import { registrarObservacao } from '@teste/integracao/suporte/registrarObservacao';

/**
 * Caracteriza a linha `PosicaoEmUtf16` do catálogo de `runtime/VSCODE.md`: `Position.character` conta unidades UTF-16,
 * e não pontos de código. A linha de `emoji.txt` é um emoji seguido de `a`. É por isso que o cálculo de coluna trata
 * os pares substitutos como duas unidades.
 */
describe('PosicaoEmUtf16', () => {
	/** O contratual: o emoji ocupa duas unidades, então a linha tem três unidades e só dois pontos de código. */
	it('conta o emoji como duas unidades e a linha como três', async () => {
		const linha = (await abrirDocumentoDoEspaco('emoji.txt')).lineAt(0);

		assert.equal(linha.text.length, 3);
		assert.equal(Array.from(linha.text).length, 2);
		assert.equal(linha.range.end.character, 3);
	});

	/** O contratual: um intervalo de 0 a 2 contém o emoji inteiro, que é o que o par substituto ocupa. */
	it('devolve o emoji inteiro para o intervalo de 0 a 2', async () => {
		const documento = await abrirDocumentoDoEspaco('emoji.txt');

		assert.equal(documento.getText(new Range(0, 0, 0, 2)), '😀');
	});

	/**
	 * O observado, não contratual: `validatePosition` no meio de um par substituto devolve a mesma posição, sem
	 * ajustá-la. Só é registrado, para comparar versões. O código nunca monta uma posição no meio de um par.
	 */
	it('registra o que validatePosition faz no meio de um par substituto', async () => {
		const documento = await abrirDocumentoDoEspaco('emoji.txt');

		const validada = documento.validatePosition(new Position(0, 1));
		registrarObservacao('PosicaoEmUtf16.validatePositionNoMeioDoPar', validada.character);

		assert.ok(validada.character >= 0);
	});
});
