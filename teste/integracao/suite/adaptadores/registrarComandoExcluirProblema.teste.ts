import assert from 'node:assert/strict';

import { commands } from 'vscode';

import { ID_DO_COMANDO_EXCLUIR_PROBLEMA } from '@/adaptadores/vscode/comandos/ID_DO_COMANDO_EXCLUIR_PROBLEMA';
import { registrarComandoExcluirProblema } from '@/adaptadores/vscode/comandos/registrarComandoExcluirProblema';

import { aguardarAte } from '@teste/integracao/suporte/aguardarAte';

/**
 * Verifica `registrarComandoExcluirProblema` contra o editor de verdade: o comando existe depois de registrado e
 * executa o que foi pedido, a falha de quem executa é registrada sem derrubar o comando, e depois de descartado o
 * comando deixa de existir.
 */
describe('registrarComandoExcluirProblema', () => {
	/** Depois de registrado, o comando está na lista do editor e executá-lo chama `aoExecutar`. */
	it('registra o comando e o executa', async () => {
		let execucoes = 0;
		const registro = registrarComandoExcluirProblema({
			aoExecutar: () => Promise.resolve(void (execucoes += 1)),
			registradorDeErro: { erro: () => undefined },
		});

		const comandos = await commands.getCommands(true);
		await commands.executeCommand(ID_DO_COMANDO_EXCLUIR_PROBLEMA);
		const executou = await aguardarAte(() => execucoes === 1, 3000);
		registro.dispose();

		assert.ok(comandos.includes(ID_DO_COMANDO_EXCLUIR_PROBLEMA), 'o comando está registrado');
		assert.ok(executou, 'o comando chamou o que executar');
	});

	/** O editor chama o comando com argumentos quando o aciona de um atalho ou de um link: o comando os ignora. */
	it('ignora os argumentos com que é chamado', async () => {
		let execucoes = 0;
		const registro = registrarComandoExcluirProblema({
			aoExecutar: () => Promise.resolve(void (execucoes += 1)),
			registradorDeErro: { erro: () => undefined },
		});

		await commands.executeCommand(ID_DO_COMANDO_EXCLUIR_PROBLEMA, { qualquer: 'coisa' }, 42);
		const executou = await aguardarAte(() => execucoes === 1, 3000);
		registro.dispose();

		assert.ok(executou);
	});

	/** Se o que o comando executa falha, a causa vai ao registrador de erro, e o comando segue funcionando. */
	it('registra a falha de quem executa e continua registrado', async () => {
		const falhas: unknown[] = [];
		const registro = registrarComandoExcluirProblema({
			aoExecutar: () => Promise.reject(new Error('falha de teste')),
			registradorDeErro: { erro: (_mensagem, causa) => falhas.push(causa) },
		});

		await commands.executeCommand(ID_DO_COMANDO_EXCLUIR_PROBLEMA);
		await aguardarAte(() => falhas.length === 1, 3000);
		await commands.executeCommand(ID_DO_COMANDO_EXCLUIR_PROBLEMA);
		const continuou = await aguardarAte(() => falhas.length === 2, 3000);
		registro.dispose();

		assert.ok(continuou, 'registrou a falha também da segunda execução');
		assert.ok(falhas[0] instanceof Error);
		assert.equal(falhas[0].message, 'falha de teste');
	});

	/** Depois de descartado, o editor não conhece mais o comando, e executá-lo é rejeitado. */
	it('deixa de existir depois de descartado', async () => {
		const registro = registrarComandoExcluirProblema({
			aoExecutar: () => Promise.resolve(),
			registradorDeErro: { erro: () => undefined },
		});
		registro.dispose();

		const comandos = await commands.getCommands(true);

		assert.equal(comandos.includes(ID_DO_COMANDO_EXCLUIR_PROBLEMA), false);
		await assert.rejects(Promise.resolve(commands.executeCommand(ID_DO_COMANDO_EXCLUIR_PROBLEMA)));
	});
});
