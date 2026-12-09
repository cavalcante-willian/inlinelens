import assert from 'node:assert/strict';

import { workspace } from 'vscode';

import * as escritorDoEditor from '@/adaptadores/vscode/configuracao/criarEscritorDeConfiguracaoDoEditor';

import { gravarConfiguracaoDoUsuario } from '@teste/integracao/suporte/gravarConfiguracaoDoUsuario';
import { restaurarConfiguracaoDoUsuario } from '@teste/integracao/suporte/restaurarConfiguracaoDoUsuario';

/** O nome completo da fábrica, que com o caminho do import passa de 120 colunas, num nome curto. */
const criarEscritor = escritorDoEditor.criarEscritorDeConfiguracaoDoEditor;

/**
 * Lê, direto do editor, o valor que o usuário gravou em `exclusao.fontes`, sem a mescla com os outros escopos.
 *
 * É uma leitura independente de propósito: usar `lerFontesGravadasPeloUsuario`, a de produção, tornaria o teste
 * circular, porque um erro dela seria compartilhado pelo escritor e pela verificação.
 *
 * @returns o valor do escopo do usuário, ou `undefined` quando nada foi gravado
 */
function valorGravadoNoEscopoDoUsuario(): unknown {
	return workspace.getConfiguration('caracterizacao').inspect<unknown>('exclusao.fontes')?.globalValue;
}

/**
 * Verifica `criarEscritorDeConfiguracaoDoEditor` contra o editor de verdade: a regra é gravada no escopo do usuário, a
 * lista atual é relida a cada operação, um valor atual inválido não é sobrescrito e a rejeição do editor vira
 * `ConfiguracaoRecusadaPeloEditor`.
 */
describe('EscritorDeConfiguracaoDoEditor', () => {
	afterEach(restaurarConfiguracaoDoUsuario);

	/** Sem nada gravado, a regra vira a lista inteira do usuário, e a operação dá certo. */
	it('grava a regra no escopo do usuário', async () => {
		const resultado = await criarEscritor('caracterizacao').adicionarExclusaoPorFonte('eslint');

		assert.deepEqual(resultado, { tipo: 'sucesso', valor: undefined });
		assert.deepEqual(valorGravadoNoEscopoDoUsuario(), ['eslint']);
	});

	/** A lista atual é relida a cada operação: o que o usuário gravou entre duas operações não se perde. */
	it('relê a lista atual a cada operação, sem perder o que o usuário gravou', async () => {
		const escritor = criarEscritor('caracterizacao');
		await escritor.adicionarExclusaoPorFonte('eslint');
		await gravarConfiguracaoDoUsuario('caracterizacao.exclusao.fontes', ['eslint', 'escrita-a-mao']);

		await escritor.adicionarExclusaoPorFonte('ts(2322)');

		assert.deepEqual(valorGravadoNoEscopoDoUsuario(), ['eslint', 'escrita-a-mao', 'ts(2322)']);
	});

	/** Um valor atual que não é uma lista de textos recusa a operação, e o que o usuário escreveu continua lá. */
	it('recusa, sem sobrescrever, um valor atual que não é uma lista de textos', async () => {
		await gravarConfiguracaoDoUsuario('caracterizacao.exclusao.fontes', 'um texto, e não uma lista');

		const resultado = await criarEscritor('caracterizacao').adicionarExclusaoPorFonte('eslint');

		assert.equal(resultado.tipo, 'falha');
		assert.equal(valorGravadoNoEscopoDoUsuario(), 'um texto, e não uma lista');
	});

	/** O editor recusa gravar numa seção sem opção registrada, e a rejeição volta como valor, com a causa em texto. */
	it('converte a rejeição do editor em ConfiguracaoRecusadaPeloEditor', async () => {
		const resultado = await criarEscritor('secaoSemOpcoes').adicionarExclusaoPorFonte('eslint');

		assert.equal(resultado.tipo, 'falha');
		assert.equal(resultado.erro.tipo, 'configuracaoRecusadaPeloEditor');
		assert.match(resultado.erro.motivo, /not a registered configuration/);
	});
});
