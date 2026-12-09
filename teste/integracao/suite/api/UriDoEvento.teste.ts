import assert from 'node:assert/strict';

import { Diagnostic, DiagnosticSeverity, Range, type TextDocument, type Uri, languages } from 'vscode';

import { abrirDocumentoDoEspaco } from '@teste/integracao/suporte/abrirDocumentoDoEspaco';
import { escutarDiagnosticos } from '@teste/integracao/suporte/escutarDiagnosticos';
import { pausar } from '@teste/integracao/suporte/pausar';
import { registrarObservacao } from '@teste/integracao/suporte/registrarObservacao';

/** O que o editor entregou depois de um diagnóstico ser publicado num documento aberto. */
interface Observacao {
	readonly documento: TextDocument;
	readonly publicado: Diagnostic;
	readonly urisDoEvento: readonly Uri[];
	readonly lido: readonly Diagnostic[];
}

/**
 * Publica um diagnóstico num documento aberto e devolve o que o evento de mudança e `getDiagnostics` entregaram,
 * descartando a escuta e a coleção ao final.
 *
 * @returns o documento, o diagnóstico publicado e o que o editor devolveu
 */
async function publicarEObservar(): Promise<Observacao> {
	const documento = await abrirDocumentoDoEspaco('a.txt');
	const colecao = languages.createDiagnosticCollection('uri-do-evento');
	const escuta = escutarDiagnosticos();
	const publicado = new Diagnostic(new Range(0, 0, 0, 4), 'msg', DiagnosticSeverity.Error);

	colecao.set(documento.uri, [publicado]);
	await pausar(500);
	const lido = languages.getDiagnostics(documento.uri);
	escuta.ouvinte.dispose();
	colecao.dispose();

	return { documento, publicado, urisDoEvento: escuta.eventos.flat(), lido };
}

/**
 * Caracteriza a linha `UriDoEvento` do catálogo de `runtime/VSCODE.md`: a `Uri` que o evento de diagnósticos entrega
 * tem a mesma forma textual da `Uri` do documento, mas a referência pode ou não ser a mesma. É por isso que o
 * documento é identificado por texto e nunca se compara `Uri` com `===`.
 */
describe('UriDoEvento', () => {
	/** O contratual: o evento chega para o documento publicado, com a mesma forma textual que o documento tem. */
	it('entrega o evento com a mesma forma textual da Uri do documento', async () => {
		const { documento, urisDoEvento } = await publicarEObservar();

		assert.ok(urisDoEvento.map(uri => uri.toString()).includes(documento.uri.toString()));
	});

	/** O contratual: o que o editor devolve em `getDiagnostics` traz a mensagem que foi publicada, inteira. */
	it('devolve em getDiagnostics a mensagem que foi publicada', async () => {
		const { lido } = await publicarEObservar();

		assert.equal(lido[0]?.message, 'msg');
	});

	/**
	 * O observado, não contratual: se a `Uri` do evento é a mesma referência da do documento, e se o diagnóstico lido é
	 * o mesmo objeto que foi publicado. Mudou entre versões, então só é registrado, para comparar, nunca afirmado.
	 */
	it('registra as identidades observadas, sem afirmá-las', async () => {
		const { documento, publicado, urisDoEvento, lido } = await publicarEObservar();

		registrarObservacao('UriDoEvento.uriDoEventoMesmaReferenciaDoDocumento', urisDoEvento.includes(documento.uri));
		registrarObservacao('UriDoEvento.diagnosticoLidoMesmoObjetoPublicado', lido[0] === publicado);

		assert.ok(urisDoEvento.length > 0);
	});
});
