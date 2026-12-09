import assert from 'node:assert/strict';

import { Diagnostic, type DiagnosticCollection, DiagnosticSeverity, Range, Uri, languages } from 'vscode';

import { criarFonteDeDiagnosticosDoEditor } from '@/adaptadores/vscode/diagnosticos/criarFonteDeDiagnosticosDoEditor';
import type { RegistradorDeAviso } from '@/aplicacao/portas/log/RegistradorDeAviso';

import { abrirDocumentoDoEspaco } from '@teste/integracao/suporte/abrirDocumentoDoEspaco';
import { documentoDoEditor } from '@teste/integracao/suporte/documentoDoEditor';
import { pausar } from '@teste/integracao/suporte/pausar';

/** Um registrador que descarta o que recebe: nenhum cenário deste arquivo espera aviso. */
const REGISTRADOR_MUDO: RegistradorDeAviso = {
	aviso: () => undefined,
};

/**
 * Publica um diagnóstico completo (fonte, código em objeto, duas linhas) num endereço.
 *
 * @param endereco - o endereço onde publicar
 * @param nome - o nome da coleção de diagnósticos
 * @returns a coleção criada, que o cenário descarta ao final
 */
async function publicarEm(endereco: Uri, nome: string): Promise<DiagnosticCollection> {
	const colecao = languages.createDiagnosticCollection(nome);
	const diagnostico = new Diagnostic(new Range(0, 0, 1, 3), 'mensagem de teste', DiagnosticSeverity.Warning);
	diagnostico.source = 'fonte-de-teste';
	diagnostico.code = { value: 'regra-x', target: Uri.parse('https://exemplo.invalido/regra') };
	colecao.set(endereco, [diagnostico]);
	await pausar(300);

	return colecao;
}

/**
 * Verifica `criarFonteDeDiagnosticosDoEditor` contra o editor de verdade: o `Documento` (a forma textual da `Uri`)
 * volta a ser a `Uri` que `getDiagnostics` entende, e o diagnóstico chega ao domínio já convertido.
 */
describe('FonteDeDiagnosticosDoEditor', () => {
	/** O diagnóstico publicado chega convertido: linhas, severidade, mensagem, fonte e o código em texto. */
	it('devolve o diagnóstico publicado, convertido para o domínio', async () => {
		const aberto = await abrirDocumentoDoEspaco('a.txt');
		const colecao = await publicarEm(aberto.uri, 'fonte-do-editor');

		const lidos = criarFonteDeDiagnosticosDoEditor(REGISTRADOR_MUDO).obter(documentoDoEditor(aberto.uri));
		colecao.dispose();

		assert.deepEqual(lidos, [
			{
				linhaInicial: 0,
				linhaFinal: 1,
				severidade: 'aviso',
				mensagem: 'mensagem de teste',
				fonte: 'fonte-de-teste',
				codigo: 'regra-x',
			},
		]);
	});

	/** Um documento sem diagnósticos dá uma lista vazia. */
	it('devolve uma lista vazia para um documento sem diagnósticos', async () => {
		const aberto = await abrirDocumentoDoEspaco('b.txt');

		const lidos = criarFonteDeDiagnosticosDoEditor(REGISTRADOR_MUDO).obter(documentoDoEditor(aberto.uri));

		assert.deepEqual(lidos, []);
	});

	/**
	 * O `Documento` carrega a forma textual da `Uri`, e a fonte a lê de volta com `Uri.parse`. Um endereço com espaço
	 * e `#` no nome é o caso em que essa ida e volta poderia falhar, e tem de devolver o mesmo diagnóstico.
	 */
	it('encontra o diagnóstico de um endereço com espaço e # no nome', async () => {
		const endereco = Uri.file('/tmp/pasta com espaco/arquivo #1.txt');
		const colecao = await publicarEm(endereco, 'fonte-do-editor-especial');

		const lidos = criarFonteDeDiagnosticosDoEditor(REGISTRADOR_MUDO).obter(documentoDoEditor(endereco));
		colecao.dispose();

		assert.equal(lidos.length, 1);
	});
});
