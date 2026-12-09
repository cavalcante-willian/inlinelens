import assert from 'node:assert/strict';

import { Diagnostic, DiagnosticSeverity, Range, languages } from 'vscode';

import { abrirDocumentoDoEspaco } from '@teste/integracao/suporte/abrirDocumentoDoEspaco';
import { escutarDiagnosticos } from '@teste/integracao/suporte/escutarDiagnosticos';
import { pausar } from '@teste/integracao/suporte/pausar';

/**
 * Caracteriza a linha `DoisProvedoresNaMesmaUri` do catálogo de `runtime/VSCODE.md`: quando um de dois provedores
 * limpa (`clear`) ou é descartado (`dispose`) na mesma `Uri`, há evento, e os diagnósticos do outro permanecem. É por
 * isso que o editor é reavaliado a cada evento de diagnósticos dele.
 */
describe('DoisProvedoresNaMesmaUri', () => {
	/**
	 * Publica um diagnóstico em cada um de dois provedores na mesma `Uri`, e devolve o documento e os provedores.
	 *
	 * @returns o documento, os dois provedores e o que `getDiagnostics` lê antes de qualquer limpeza
	 */
	async function preparar(): Promise<{
		readonly documento: Awaited<ReturnType<typeof abrirDocumentoDoEspaco>>;
		readonly primeiro: ReturnType<typeof languages.createDiagnosticCollection>;
		readonly segundo: ReturnType<typeof languages.createDiagnosticCollection>;
	}> {
		const documento = await abrirDocumentoDoEspaco('a.txt');
		const primeiro = languages.createDiagnosticCollection('provedor-1');
		const segundo = languages.createDiagnosticCollection('provedor-2');
		primeiro.set(documento.uri, [new Diagnostic(new Range(0, 0, 0, 1), 'do primeiro', DiagnosticSeverity.Error)]);
		segundo.set(documento.uri, [new Diagnostic(new Range(0, 0, 0, 1), 'do segundo', DiagnosticSeverity.Warning)]);
		await pausar(400);

		return { documento, primeiro, segundo };
	}

	/** Limpar um provedor dispara evento, e o diagnóstico do outro continua. */
	it('dispara evento ao limpar um provedor e preserva o do outro', async () => {
		const { documento, primeiro, segundo } = await preparar();
		const escuta = escutarDiagnosticos();

		segundo.clear();
		await pausar(400);
		const restantes = languages.getDiagnostics(documento.uri).map(diagnostico => diagnostico.message);
		escuta.ouvinte.dispose();
		primeiro.dispose();
		segundo.dispose();

		assert.ok(escuta.eventos.length > 0);
		assert.deepEqual(restantes, ['do primeiro']);
	});

	/** Descartar um provedor sem limpá-lo também dispara evento, e o diagnóstico do outro continua. */
	it('dispara evento ao descartar um provedor e preserva o do outro', async () => {
		const { documento, primeiro, segundo } = await preparar();
		const escuta = escutarDiagnosticos();

		primeiro.dispose();
		await pausar(400);
		const restantes = languages.getDiagnostics(documento.uri).map(diagnostico => diagnostico.message);
		escuta.ouvinte.dispose();
		segundo.dispose();

		assert.ok(escuta.eventos.length > 0);
		assert.deepEqual(restantes, ['do segundo']);
	});
});
