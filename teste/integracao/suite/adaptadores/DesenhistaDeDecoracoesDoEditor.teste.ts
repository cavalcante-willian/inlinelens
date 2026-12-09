import assert from 'node:assert/strict';

import { ViewColumn, window } from 'vscode';

import * as desenhistaDoEditor from '@/adaptadores/vscode/decoracao/criarDesenhistaDeDecoracoesDoEditor';
import { editoresDoDocumento } from '@/adaptadores/vscode/decoracao/editoresDoDocumento';
import type { DecoracaoDeLinha } from '@/aplicacao/portas/decoracao/DecoracaoDeLinha';
import { lerLinha } from '@/dominio/valor/lerLinha';

import { abrirDocumentoDoEspaco } from '@teste/integracao/suporte/abrirDocumentoDoEspaco';
import { documentoDoEditor } from '@teste/integracao/suporte/documentoDoEditor';
import { fecharTodosOsEditores } from '@teste/integracao/suporte/fecharTodosOsEditores';

/** O nome completo da fábrica, que com o caminho do import passa de 120 colunas, num nome curto. */
const criarDesenhista = desenhistaDoEditor.criarDesenhistaDeDecoracoesDoEditor;

/** Uma decoração de cada severidade, em linhas do `a.txt`, uma com mensagem e margem e as outras só com o realce. */
const DECORACOES: readonly DecoracaoDeLinha[] = [
	{ linha: lerLinhaDoTeste(0), severidade: 'erro', texto: 'erro de teste', margem: '4ch' },
	{ linha: lerLinhaDoTeste(1), severidade: 'aviso', texto: 'aviso de teste' },
	{ linha: lerLinhaDoTeste(2), severidade: 'informacao' },
	{ linha: lerLinhaDoTeste(2), severidade: 'dica', texto: 'dica de teste' },
];

/**
 * Lê uma linha válida para os dados deste arquivo.
 *
 * @param numero - o índice da linha, um inteiro maior ou igual a zero
 * @returns a linha, com a marca do tipo
 */
function lerLinhaDoTeste(numero: number): DecoracaoDeLinha['linha'] {
	const leitura = lerLinha(numero);
	assert.equal(leitura.tipo, 'sucesso');

	return leitura.valor;
}

/**
 * Verifica o desenhista contra o editor de verdade. O editor **não oferece leitura** das decorações aplicadas
 * (`runtime/VSCODE.md`), então o que se prova aqui é o que é observável: o desenhista acha os editores certos do
 * documento, e o editor aceita o que ele envia, sem lançar, inclusive depois de os tipos serem liberados. O conteúdo
 * enviado é provado nas peças puras, com um editor falso, nos testes unitários.
 */
describe('DesenhistaDeDecoracoesDoEditor', () => {
	afterEach(fecharTodosOsEditores);

	/** Um documento aberto num editor visível é achado, e o editor achado mostra aquele documento. */
	it('acha o editor visível de um documento', async () => {
		const documento = await abrirDocumentoDoEspaco('a.txt');
		await window.showTextDocument(documento);

		const editores = editoresDoDocumento(documentoDoEditor(documento.uri));

		assert.equal(editores.length, 1);
		assert.equal(editores[0]?.document.uri.toString(), documento.uri.toString());
	});

	/** O mesmo documento em duas divisões tem dois editores, e `setDecorations` é de cada um: os dois são achados. */
	it('acha todos os editores do mesmo documento, numa divisão', async () => {
		const documento = await abrirDocumentoDoEspaco('a.txt');
		await window.showTextDocument(documento, ViewColumn.One);
		await window.showTextDocument(documento, { viewColumn: ViewColumn.Beside, preview: false });

		const editores = editoresDoDocumento(documentoDoEditor(documento.uri));

		assert.equal(editores.length, 2);
	});

	/** Um documento que existe mas não está visível não tem editor, e uma lista vazia diz isso. */
	it('devolve uma lista vazia para um documento sem editor visível', async () => {
		const outro = await abrirDocumentoDoEspaco('b.txt');
		await window.showTextDocument(await abrirDocumentoDoEspaco('a.txt'));

		assert.deepEqual(editoresDoDocumento(documentoDoEditor(outro.uri)), []);
	});

	/** O editor aceita o conjunto das quatro severidades, e depois a lista vazia que limpa, sem lançar. */
	it('desenha e limpa um documento visível sem lançar', async () => {
		const documento = await abrirDocumentoDoEspaco('a.txt');
		await window.showTextDocument(documento);
		const { desenhista, descartavel } = criarDesenhista();

		assert.doesNotThrow(() => {
			desenhista.desenhar(documentoDoEditor(documento.uri), DECORACOES);
			desenhista.desenhar(documentoDoEditor(documento.uri), []);
		});
		descartavel.dispose();
	});

	/** Uma decoração numa linha além do fim do documento não lança: o editor a ignora ou a ajusta. */
	it('aceita uma decoração numa linha além do fim do documento', async () => {
		const documento = await abrirDocumentoDoEspaco('a.txt');
		await window.showTextDocument(documento);
		const { desenhista, descartavel } = criarDesenhista();

		assert.doesNotThrow(() => {
			desenhista.desenhar(documentoDoEditor(documento.uri), [
				{ linha: lerLinhaDoTeste(9999), severidade: 'erro', texto: 'além do fim' },
			]);
		});
		descartavel.dispose();
	});

	/** Um documento sem editor visível não recebe nada, e a chamada não lança. */
	it('não lança ao desenhar um documento sem editor visível', async () => {
		const outro = await abrirDocumentoDoEspaco('b.txt');
		await window.showTextDocument(await abrirDocumentoDoEspaco('a.txt'));
		const { desenhista, descartavel } = criarDesenhista();

		assert.doesNotThrow(() => {
			desenhista.desenhar(documentoDoEditor(outro.uri), DECORACOES);
		});
		descartavel.dispose();
	});

	/** Depois de os tipos serem liberados, desenhar não lança: o editor falha em silêncio (`VSCODE.md`). */
	it('não lança ao desenhar depois de liberar os tipos', async () => {
		const documento = await abrirDocumentoDoEspaco('a.txt');
		await window.showTextDocument(documento);
		const { desenhista, descartavel } = criarDesenhista();
		descartavel.dispose();

		assert.doesNotThrow(() => {
			desenhista.desenhar(documentoDoEditor(documento.uri), DECORACOES);
		});
	});
});
