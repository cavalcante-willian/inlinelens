import assert from 'node:assert/strict';

import { DocumentLink, Range, Selection, Uri, commands, env, languages, window } from 'vscode';

import { abrirDocumentoDoEspaco } from '@teste/integracao/suporte/abrirDocumentoDoEspaco';
import { fecharTodosOsEditores } from '@teste/integracao/suporte/fecharTodosOsEditores';
import { pausar } from '@teste/integracao/suporte/pausar';
import { registrarObservacao } from '@teste/integracao/suporte/registrarObservacao';

/** O argumento enviado pelo link, com aninhamento, para a ida e volta por JSON ficar visível. */
const ENVIADO = { codigo: 'x', linha: 3, aninhado: { a: [1, 2] } };

/**
 * Caracteriza a linha `ArgumentoDeLinkDeComando` do catálogo de `runtime/VSCODE.md`: o argumento de um link de comando
 * clicado no editor chega como objeto novo, com o mesmo conteúdo (ida e volta por JSON). É por isso que o argumento é
 * tratado como `unknown` e validado.
 */
describe('ArgumentoDeLinkDeComando', () => {
	after(fecharTodosOsEditores);

	/** O link clicado chama o comando uma vez, com um objeto de mesmo conteúdo e outra referência. */
	it('entrega ao comando um objeto novo de mesmo conteúdo', async () => {
		const recebidos: unknown[][] = [];
		const comando = commands.registerCommand('inlinelens.caracterizacao.alvo', (...argumentos: unknown[]) => {
			recebidos.push(argumentos);
		});
		const alvo = Uri.parse(
			`command:inlinelens.caracterizacao.alvo?${encodeURIComponent(JSON.stringify([ENVIADO]))}`,
		);
		const provedor = languages.registerDocumentLinkProvider(
			{ language: 'plaintext' },
			{ provideDocumentLinks: () => [new DocumentLink(new Range(0, 0, 0, 5), alvo)] },
		);
		const editor = await window.showTextDocument(await abrirDocumentoDoEspaco('a.txt'));
		editor.selection = new Selection(0, 1, 0, 1);
		await pausar(1000);

		await commands.executeCommand('editor.action.openLink');
		await pausar(1000);
		provedor.dispose();
		comando.dispose();

		assert.equal(recebidos.length, 1);
		assert.deepEqual(recebidos[0]?.[0], ENVIADO);
		assert.notEqual(recebidos[0][0], ENVIADO);
	});

	/**
	 * O observado, não contratual: acionar um `command:` por `env.openExternal` não chama o comando. Só é registrado,
	 * para comparar versões; o produto não depende disso.
	 */
	it('registra o que acontece ao acionar o command: por openExternal', async () => {
		let chamadas = 0;
		const comando = commands.registerCommand('inlinelens.caracterizacao.externo', () => {
			chamadas += 1;
		});
		const resultado = await Promise.resolve(
			env.openExternal(Uri.parse('command:inlinelens.caracterizacao.externo')),
		)
			.then(abriu => ({ abriu }))
			.catch((erro: unknown) => ({ erro: String(erro) }));
		await pausar(800);
		comando.dispose();

		registrarObservacao('ArgumentoDeLinkDeComando.openExternal', { ...resultado, chamadas });
		assert.ok(chamadas >= 0);
	});
});
