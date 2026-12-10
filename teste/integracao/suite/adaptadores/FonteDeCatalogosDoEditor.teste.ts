import assert from 'node:assert/strict';

import { criarFonteDeCatalogosDoEditor } from '@/adaptadores/vscode/traducao/criarFonteDeCatalogosDoEditor';
import { traduzirLinha } from '@/dominio/traducao/traduzirLinha';

import { enderecoDaRaizDaExtensao } from '@teste/integracao/suporte/enderecoDaRaizDaExtensao';

/**
 * Verifica `criarFonteDeCatalogosDoEditor` contra o editor de verdade: lê os arquivos reais de `catalogos/`, e um
 * arquivo que não existe vira o motivo `naoLido`, em vez de uma rejeição.
 */
describe('FonteDeCatalogosDoEditor', () => {
	/** O catálogo do TypeScript em português é lido dos arquivos do pacote e traduz uma mensagem real. */
	it('carrega o catálogo do TypeScript em português e traduz uma mensagem', async () => {
		const fonte = criarFonteDeCatalogosDoEditor(enderecoDaRaizDaExtensao());

		const carga = await fonte.carregar('typescript', 'pt-br');

		assert.equal(carga.tipo, 'sucesso');
		assert.ok(carga.valor.size > 2000, 'o catálogo tem mais de 2000 modelos');
		assert.equal(traduzirLinha(carga.valor, '1005', "'}' expected."), "'}' esperado.");
	});

	/** Uma pasta de fonte que não existe é um catálogo que não foi lido. */
	it('devolve naoLido para uma fonte sem pasta de catálogo', async () => {
		const fonte = criarFonteDeCatalogosDoEditor(enderecoDaRaizDaExtensao());

		assert.deepEqual(await fonte.carregar('inexistente', 'pt-br'), {
			tipo: 'falha',
			erro: { tipo: 'catalogoDeTraducaoIndisponivel', motivo: 'naoLido' },
		});
	});

	/** Um idioma sem arquivo na pasta da fonte é um catálogo que não foi lido. */
	it('devolve naoLido para um idioma sem arquivo', async () => {
		const fonte = criarFonteDeCatalogosDoEditor(enderecoDaRaizDaExtensao());

		assert.deepEqual(await fonte.carregar('typescript', 'klingon'), {
			tipo: 'falha',
			erro: { tipo: 'catalogoDeTraducaoIndisponivel', motivo: 'naoLido' },
		});
	});
});
