import assert from 'node:assert/strict';

import { workspace } from 'vscode';

import { gravarConfiguracaoDoUsuario } from '@teste/integracao/suporte/gravarConfiguracaoDoUsuario';
import { registrarObservacao } from '@teste/integracao/suporte/registrarObservacao';
import { restaurarConfiguracaoDoUsuario } from '@teste/integracao/suporte/restaurarConfiguracaoDoUsuario';

/**
 * Caracteriza as linhas `Configuracao` do catálogo de `runtime/VSCODE.md`: como o editor entrega as opções de uma
 * seção, e o que acontece ao gravar uma que não está registrada. A seção `caracterizacao` vem do manifesto da extensão
 * mínima, com as mesmas chaves que o domínio lê (`atraso`, `mensagem` e `exclusao`).
 */
describe('Configuracao', () => {
	afterEach(restaurarConfiguracaoDoUsuario);

	/** Uma chave com pontos vira um grupo aninhado, e o valor padrão do manifesto aparece sem ninguém gravar nada. */
	it('entrega a seção como grupos aninhados, com os padrões do manifesto', () => {
		const secao = workspace.getConfiguration().get<unknown>('caracterizacao');

		assert.deepEqual(secao, {
			atraso: { atrasoEmMs: 100 },
			mensagem: { modelo: '$mensagem' },
			exclusao: { fontes: [] },
		});
	});

	/** Uma gravação no escopo do usuário já aparece na leitura seguinte, com o resto da seção intacto. */
	it('reflete na leitura seguinte o que foi gravado no escopo do usuário', async () => {
		await gravarConfiguracaoDoUsuario('caracterizacao.atraso.atrasoEmMs', 250);
		await gravarConfiguracaoDoUsuario('caracterizacao.exclusao.fontes', ['eslint', 'ts(2322)']);

		const secao = workspace.getConfiguration().get<unknown>('caracterizacao');

		assert.deepEqual(secao, {
			atraso: { atrasoEmMs: 250 },
			mensagem: { modelo: '$mensagem' },
			exclusao: { fontes: ['eslint', 'ts(2322)'] },
		});
	});

	/** Uma seção em que nenhuma opção está registrada não existe para o editor: a leitura é `undefined`. */
	it('devolve undefined para uma seção sem nenhuma opção registrada', () => {
		assert.equal(workspace.getConfiguration().get<unknown>('secaoSemOpcoes'), undefined);
	});

	/** O editor recusa gravar uma opção que nenhum manifesto registra, rejeitando a promessa da gravação. */
	it('rejeita a gravação de uma opção que não está registrada', async () => {
		await assert.rejects(gravarConfiguracaoDoUsuario('caracterizacao.naoRegistrada', 1));
	});

	/**
	 * O observado, não contratual: o objeto de `getConfiguration(secao)` mistura as opções com os métodos `has`, `get`,
	 * `update` e `inspect`. Só é registrado, e é o motivo de o leitor pedir a subárvore por `get`, em vez de repassar
	 * o objeto.
	 */
	it('registra as chaves do objeto que getConfiguration devolve para a seção', () => {
		const chaves = Object.keys(workspace.getConfiguration('caracterizacao'));

		registrarObservacao('Configuracao.chavesDoObjetoDaSecao', chaves);

		assert.ok(chaves.includes('atraso'));
	});
});
