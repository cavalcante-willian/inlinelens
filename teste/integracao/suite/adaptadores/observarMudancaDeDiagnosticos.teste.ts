import assert from 'node:assert/strict';

import { Diagnostic, DiagnosticSeverity, Range, languages } from 'vscode';

import { observarMudancaDeDiagnosticos } from '@/adaptadores/vscode/eventos/observarMudancaDeDiagnosticos';
import type { Documento } from '@/dominio/valor/Documento';

import { abrirDocumentoDoEspaco } from '@teste/integracao/suporte/abrirDocumentoDoEspaco';
import { documentoDoEditor } from '@teste/integracao/suporte/documentoDoEditor';
import { pausar } from '@teste/integracao/suporte/pausar';

/** As dependências do observador, pelo tipo do parâmetro dele. */
type Dependencias = Parameters<typeof observarMudancaDeDiagnosticos>[0];

/** O que o cenário registrou do que o observador fez, para conferir no fim. */
interface Registro {
	readonly chamadasDaEstrategia: (readonly Documento[])[];
	readonly falhas: { readonly mensagem: string; readonly causa: unknown }[];
}

/**
 * Monta as dependências do observador com dublês que só registram, e a estratégia que o cenário escolher.
 *
 * @param aoMudar - o que a estratégia faz ao ser avisada; por padrão, nada
 * @returns as dependências e o registro do que foi chamado
 */
function preparar(aoMudar: (documentos: readonly Documento[]) => void = () => undefined): {
	readonly dependencias: Dependencias;
	readonly registro: Registro;
} {
	const registro: Registro = { chamadasDaEstrategia: [], falhas: [] };
	const dependencias: Dependencias = {
		estrategia: {
			aoMudarDiagnosticos: documentos => {
				registro.chamadasDaEstrategia.push(documentos);
				aoMudar(documentos);
			},
		},
		registradorDeAviso: { aviso: () => undefined },
		registradorDeErro: {
			erro: (mensagem, causa) => {
				registro.falhas.push({ mensagem, causa });
			},
		},
	};

	return { dependencias, registro };
}

/**
 * Verifica `observarMudancaDeDiagnosticos` contra o editor de verdade: o evento de mudança de diagnósticos chega à
 * estratégia como o `Documento` do domínio, uma falha da estratégia não chega ao editor, e descartar para a observação.
 */
describe('observarMudancaDeDiagnosticos', () => {
	/** Publicar um diagnóstico avisa a estratégia com o documento afetado, na forma que o domínio usa. */
	it('avisa a estratégia com o documento cujos diagnósticos mudaram', async () => {
		const aberto = await abrirDocumentoDoEspaco('a.txt');
		const { dependencias, registro } = preparar();
		const observacao = observarMudancaDeDiagnosticos(dependencias);
		const colecao = languages.createDiagnosticCollection('observador-avisa');

		colecao.set(aberto.uri, [new Diagnostic(new Range(0, 0, 0, 1), 'msg', DiagnosticSeverity.Error)]);
		await pausar(400);
		colecao.dispose();
		observacao.dispose();

		assert.ok(registro.chamadasDaEstrategia.some(documentos => documentos.includes(documentoDoEditor(aberto.uri))));
	});

	/** Depois de descartar a observação, uma mudança de diagnósticos não chega mais à estratégia. */
	it('deixa de avisar a estratégia depois de descartado', async () => {
		const aberto = await abrirDocumentoDoEspaco('a.txt');
		const { dependencias, registro } = preparar();
		observarMudancaDeDiagnosticos(dependencias).dispose();
		const colecao = languages.createDiagnosticCollection('observador-descartado');

		colecao.set(aberto.uri, [new Diagnostic(new Range(0, 0, 0, 1), 'msg', DiagnosticSeverity.Error)]);
		await pausar(400);
		colecao.dispose();

		assert.deepEqual(registro.chamadasDaEstrategia, []);
	});

	/** Uma estratégia que lança tem a causa registrada, sem notificar, e os próximos eventos continuam chegando. */
	it('registra a falha da estratégia com a causa e continua observando', async () => {
		const aberto = await abrirDocumentoDoEspaco('a.txt');
		const causa = new Error('defeito na estratégia');
		const { dependencias, registro } = preparar(() => {
			throw causa;
		});
		const observacao = observarMudancaDeDiagnosticos(dependencias);
		const colecao = languages.createDiagnosticCollection('observador-falha');

		colecao.set(aberto.uri, [new Diagnostic(new Range(0, 0, 0, 1), 'um', DiagnosticSeverity.Error)]);
		await pausar(400);
		const chamadasDepoisDoPrimeiro = registro.chamadasDaEstrategia.length;
		colecao.set(aberto.uri, [new Diagnostic(new Range(0, 0, 0, 1), 'dois', DiagnosticSeverity.Error)]);
		await pausar(400);
		colecao.dispose();
		observacao.dispose();

		assert.ok(registro.falhas.length > 0);
		assert.equal(registro.falhas[0]?.causa, causa);
		assert.equal(registro.falhas[0].mensagem, 'Falha ao tratar a mudança de diagnósticos');
		assert.ok(registro.chamadasDaEstrategia.length > chamadasDepoisDoPrimeiro);
	});
});
