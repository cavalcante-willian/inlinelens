import assert from 'node:assert/strict';

import { Diagnostic, DiagnosticSeverity, Range, languages, window, workspace } from 'vscode';

import { enderecoDoEspaco } from '@teste/integracao/suporte/enderecoDoEspaco';
import { escutarDiagnosticos } from '@teste/integracao/suporte/escutarDiagnosticos';
import { fecharTodosOsEditores } from '@teste/integracao/suporte/fecharTodosOsEditores';
import { pausar } from '@teste/integracao/suporte/pausar';

/**
 * Caracteriza a linha `Notebook` do catálogo de `runtime/VSCODE.md`: células de notebook têm `Uri` de esquema
 * `vscode-notebook-cell`, aparecem em `window.visibleTextEditors`, e publicar ou limpar diagnósticos de uma célula
 * dispara o evento. É por isso que, havendo célula visível, todos os editores visíveis são reavaliados.
 */
describe('Notebook', () => {
	after(fecharTodosOsEditores);

	/**
	 * Abre o notebook de exemplo e o mostra, esperando o editor montar as células.
	 *
	 * @returns o notebook aberto
	 */
	async function abrirNotebook(): Promise<Awaited<ReturnType<typeof workspace.openNotebookDocument>>> {
		const notebook = await workspace.openNotebookDocument(enderecoDoEspaco('nb.ipynb'));
		await window.showNotebookDocument(notebook);
		await pausar(1500);

		return notebook;
	}

	/** As células têm `Uri` de esquema `vscode-notebook-cell`. */
	it('dá às células uma Uri de esquema vscode-notebook-cell', async () => {
		const notebook = await abrirNotebook();

		const esquemas = notebook.getCells().map(celula => celula.document.uri.scheme);

		assert.deepEqual(esquemas, ['vscode-notebook-cell', 'vscode-notebook-cell']);
	});

	/** As células aparecem entre os editores de texto visíveis. */
	it('lista células entre os editores de texto visíveis', async () => {
		await abrirNotebook();

		const esquemas = window.visibleTextEditors.map(editor => editor.document.uri.scheme);

		assert.ok(esquemas.includes('vscode-notebook-cell'));
	});

	/** Publicar e depois limpar o diagnóstico de uma célula dispara o evento nas duas vezes. */
	it('dispara evento ao publicar e ao limpar o diagnóstico de uma célula', async () => {
		const notebook = await abrirNotebook();
		const colecao = languages.createDiagnosticCollection('notebook');
		const escuta = escutarDiagnosticos();
		const celula = notebook.cellAt(1).document.uri;

		colecao.set(celula, [new Diagnostic(new Range(0, 6, 0, 7), 'y não definido', DiagnosticSeverity.Error)]);
		await pausar(400);
		const aoPublicar = escuta.eventos.length;
		colecao.delete(celula);
		await pausar(400);
		const aoLimpar = escuta.eventos.length;
		const restantes = languages.getDiagnostics(celula).length;
		escuta.ouvinte.dispose();
		colecao.dispose();

		assert.ok(aoPublicar > 0);
		assert.ok(aoLimpar > aoPublicar);
		assert.equal(restantes, 0);
	});
});
