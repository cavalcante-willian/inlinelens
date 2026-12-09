import assert from 'node:assert/strict';

import { type LogOutputChannel, window } from 'vscode';

import { lerLinhasDoLogDoCanal } from '@teste/integracao/suporte/lerLinhasDoLogDoCanal';
import { pausar } from '@teste/integracao/suporte/pausar';
import { registrarObservacao } from '@teste/integracao/suporte/registrarObservacao';

/**
 * Escreve num canal de log novo o que o cenário disser, espera o editor gravar e devolve as linhas do arquivo dele.
 *
 * @param nome - o nome único do canal, para o arquivo achado ser o dele
 * @param escrever - o que escrever no canal
 * @returns as linhas gravadas
 */
async function escreverELer(nome: string, escrever: (canal: LogOutputChannel) => void): Promise<readonly string[]> {
	const canal = window.createOutputChannel(nome, { log: true });
	escrever(canal);
	await pausar(600);
	canal.dispose();

	return lerLinhasDoLogDoCanal(nome);
}

/**
 * Caracteriza as linhas `CanalDeLog` do catálogo de `runtime/VSCODE.md`: o canal do tipo log do editor, criado com
 * `createOutputChannel(nome, { log: true })`, grava num arquivo, rotula cada linha pelo nível, escreve a pilha de um
 * `Error` só quando ele é o argumento principal e, no nível padrão, não escreve debug nem trace.
 */
describe('CanalDeLog', () => {
	/** Cada nível rotula a sua linha, e os argumentos extras seguem a mensagem, separados por um espaço. */
	it('rotula cada linha pelo nível e acrescenta os argumentos à mensagem', async () => {
		const linhas = await escreverELer('canal-de-log-niveis', canal => {
			canal.info('informacao', 1, 'dois');
			canal.warn('aviso');
			canal.error('erro');
		});

		assert.ok(linhas.some(linha => linha.endsWith('[info] informacao 1 dois')));
		assert.ok(linhas.some(linha => linha.endsWith('[warning] aviso')));
		assert.ok(linhas.some(linha => linha.endsWith('[error] erro')));
	});

	/** Um `Error` como argumento principal é escrito com a pilha: o `Error: mensagem` e as linhas `at`. */
	it('escreve a pilha de um Error passado como argumento principal', async () => {
		const linhas = await escreverELer('canal-de-log-pilha', canal => {
			canal.error(new Error('principal'));
		});

		assert.ok(linhas.some(linha => linha.endsWith('[error] Error: principal')));
		assert.ok(linhas.some(linha => linha.startsWith('\tat ')));
	});

	/** Um `Error` depois da mensagem aparece só como a mensagem dele, sem pilha: por isso a causa vai à parte. */
	it('escreve só a mensagem de um Error passado como argumento extra, sem a pilha', async () => {
		const linhas = await escreverELer('canal-de-log-extra', canal => {
			canal.error('com extra', new Error('mensagem do extra'));
		});

		assert.ok(linhas.some(linha => linha.endsWith('[error] com extra mensagem do extra')));
		assert.ok(!linhas.some(linha => linha.includes('Error: mensagem do extra')));
		assert.ok(!linhas.some(linha => linha.startsWith('\tat ')));
	});

	/**
	 * O observado, não contratual: no nível padrão, as linhas de debug e de trace não são escritas. O nível é do
	 * usuário e do editor, então só é registrado, para comparar versões.
	 */
	it('registra se debug e trace são escritos no nível padrão', async () => {
		const linhas = await escreverELer('canal-de-log-baixo', canal => {
			canal.info('marcador');
			canal.debug('mensagem-debug');
			canal.trace('mensagem-trace');
		});

		registrarObservacao(
			'CanalDeLog.debugEscritoNoNivelPadrao',
			linhas.some(linha => linha.includes('mensagem-debug')),
		);
		registrarObservacao(
			'CanalDeLog.traceEscritoNoNivelPadrao',
			linhas.some(linha => linha.includes('mensagem-trace')),
		);

		assert.ok(linhas.some(linha => linha.endsWith('[info] marcador')));
	});
});
