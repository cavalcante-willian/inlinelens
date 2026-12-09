import assert from 'node:assert/strict';

import { Diagnostic, DiagnosticSeverity, Range, Uri, languages } from 'vscode';

import { abrirDocumentoDoEspaco } from '@teste/integracao/suporte/abrirDocumentoDoEspaco';
import { pausar } from '@teste/integracao/suporte/pausar';

/**
 * Publica quatro diagnósticos, um com cada formato de `code` que a API aceita (texto, número, objeto e nenhum), e
 * devolve o que `getDiagnostics` entregou, descartando a coleção ao final.
 *
 * @returns os diagnósticos lidos, na ordem em que foram publicados
 */
async function publicarELer(): Promise<readonly Diagnostic[]> {
	const documento = await abrirDocumentoDoEspaco('a.txt');
	const colecao = languages.createDiagnosticCollection('codigo-do-diagnostico');
	const comTexto = new Diagnostic(new Range(0, 0, 0, 1), 'com texto', DiagnosticSeverity.Error);
	comTexto.code = 'abc';
	comTexto.source = 'fonte-de-exemplo';
	const comNumero = new Diagnostic(new Range(1, 0, 1, 1), 'com número', DiagnosticSeverity.Warning);
	comNumero.code = 42;
	const comObjeto = new Diagnostic(new Range(2, 0, 2, 1), 'com objeto', DiagnosticSeverity.Information);
	comObjeto.code = { value: 'x', target: Uri.parse('https://exemplo.invalido/regra') };
	const semCodigo = new Diagnostic(new Range(2, 2, 2, 3), 'sem código', DiagnosticSeverity.Hint);

	colecao.set(documento.uri, [comTexto, comNumero, comObjeto, semCodigo]);
	await pausar(300);
	const lidos = languages.getDiagnostics(documento.uri);
	colecao.dispose();

	return lidos;
}

/**
 * Caracteriza a linha `CodigoDoDiagnostico` do catálogo de `runtime/VSCODE.md`: `Diagnostic.code` pode ser texto,
 * número ou um objeto `{ value, target }`, e é `undefined` quando ausente. É por isso que
 * `converterCodigoDoDiagnostico` normaliza para `string | undefined`.
 */
describe('CodigoDoDiagnostico', () => {
	/** O código em texto chega como texto, junto da fonte. */
	it('devolve o código em texto como texto', async () => {
		const lido = (await publicarELer()).find(diagnostico => diagnostico.message === 'com texto');

		assert.equal(lido?.code, 'abc');
		assert.equal(lido.source, 'fonte-de-exemplo');
	});

	/** O código numérico chega como número, e não como texto: a conversão para texto é do adaptador. */
	it('devolve o código numérico como número', async () => {
		const lido = (await publicarELer()).find(diagnostico => diagnostico.message === 'com número');

		assert.equal(lido?.code, 42);
	});

	/** O código em objeto chega com o `value` publicado e com um `target` que é uma `Uri`. */
	it('devolve o código em objeto com o value e o target', async () => {
		const codigo = (await publicarELer()).find(diagnostico => diagnostico.message === 'com objeto')?.code;

		assert.ok(typeof codigo === 'object');
		assert.equal(codigo.value, 'x');
		assert.ok(codigo.target instanceof Uri);
	});

	/** Um diagnóstico publicado sem código volta com `code` e `source` ausentes. */
	it('devolve undefined para o diagnóstico sem código', async () => {
		const lido = (await publicarELer()).find(diagnostico => diagnostico.message === 'sem código');

		assert.equal(lido?.code, undefined);
		assert.equal(lido?.source, undefined);
	});
});
