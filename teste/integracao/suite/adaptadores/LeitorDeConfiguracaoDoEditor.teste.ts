import assert from 'node:assert/strict';

import { criarLeitorDeConfiguracaoDoEditor } from '@/adaptadores/vscode/configuracao/criarLeitorDeConfiguracaoDoEditor';
import { lerConfiguracaoDaExtensao } from '@/dominio/configuracao/lerConfiguracaoDaExtensao';

import { gravarConfiguracaoDoUsuario } from '@teste/integracao/suporte/gravarConfiguracaoDoUsuario';
import { restaurarConfiguracaoDoUsuario } from '@teste/integracao/suporte/restaurarConfiguracaoDoUsuario';

/**
 * Verifica `criarLeitorDeConfiguracaoDoEditor` contra o editor de verdade, junto do leitor do domínio: o que o editor
 * entrega, o domínio valida, e uma opção inválida cai no padrão sem derrubar as outras.
 */
describe('LeitorDeConfiguracaoDoEditor', () => {
	afterEach(restaurarConfiguracaoDoUsuario);

	/** Sem nada gravado, a leitura do domínio é a configuração padrão, sem nenhum erro. */
	it('lê os padrões do manifesto sem erro', () => {
		const leitura = lerConfiguracaoDaExtensao(criarLeitorDeConfiguracaoDoEditor('caracterizacao').ler());

		assert.deepEqual(leitura.erros, []);
		assert.equal(leitura.configuracao.atraso.atrasoEmMs, 100);
		assert.equal(leitura.configuracao.mensagem.modelo, '$mensagem');
	});

	/** Um valor gravado pelo usuário chega validado, na leitura seguinte, e o leitor não guarda a leitura anterior. */
	it('lê a cada chamada o que o usuário gravou', async () => {
		const leitor = criarLeitorDeConfiguracaoDoEditor('caracterizacao');
		await gravarConfiguracaoDoUsuario('caracterizacao.atraso.atrasoEmMs', 250);
		await gravarConfiguracaoDoUsuario('caracterizacao.exclusao.fontes', ['eslint']);

		const leitura = lerConfiguracaoDaExtensao(leitor.ler());

		assert.deepEqual(leitura.erros, []);
		assert.equal(leitura.configuracao.atraso.atrasoEmMs, 250);
		assert.deepEqual(leitura.configuracao.exclusao.fontes, ['eslint']);
	});

	/** O editor aceita gravar um texto onde o manifesto pede número, e o domínio recusa só essa opção, com o erro. */
	it('devolve o padrão e o erro da opção inválida, sem derrubar as outras', async () => {
		await gravarConfiguracaoDoUsuario('caracterizacao.atraso.atrasoEmMs', 'rápido');
		await gravarConfiguracaoDoUsuario('caracterizacao.mensagem.modelo', 'erro: $mensagem');

		const leitura = lerConfiguracaoDaExtensao(criarLeitorDeConfiguracaoDoEditor('caracterizacao').ler());

		assert.deepEqual(leitura.erros, [{ tipo: 'opcaoInvalida', opcao: 'atraso.atrasoEmMs', recebido: 'rápido' }]);
		assert.equal(leitura.configuracao.atraso.atrasoEmMs, 100);
		assert.equal(leitura.configuracao.mensagem.modelo, 'erro: $mensagem');
	});

	/** Uma seção sem opções registradas é lida como `undefined`, e o domínio a trata como mal formada, com o padrão. */
	it('lê uma seção sem opções registradas como configuração mal formada', () => {
		const leitura = lerConfiguracaoDaExtensao(criarLeitorDeConfiguracaoDoEditor('secaoSemOpcoes').ler());

		assert.deepEqual(leitura.erros, [{ tipo: 'configuracaoMalFormada', recebido: undefined }]);
		assert.equal(leitura.configuracao.atraso.atrasoEmMs, 100);
	});
});
