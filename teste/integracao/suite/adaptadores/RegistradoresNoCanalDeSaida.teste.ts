import assert from 'node:assert/strict';

import { window } from 'vscode';

import { criarRegistradorDeAviso } from '@/adaptadores/vscode/log/criarRegistradorDeAviso';
import { criarRegistradorDeErro } from '@/adaptadores/vscode/log/criarRegistradorDeErro';
import { criarRegistradorDeInfo } from '@/adaptadores/vscode/log/criarRegistradorDeInfo';

import { lerLinhasDoLogDoCanal } from '@teste/integracao/suporte/lerLinhasDoLogDoCanal';
import { pausar } from '@teste/integracao/suporte/pausar';

/**
 * Verifica os três registradores contra um canal de log de verdade, o mesmo que a composição lhes entregará: o canal
 * satisfaz `CanalDeInfo`, `CanalDeAviso` e `CanalDeErro` sem conversão, e o que foi escrito é lido do arquivo do canal.
 */
describe('RegistradoresNoCanalDeSaida', () => {
	/** Cada porta escreve no seu nível, com os metadados em pares depois da mensagem. */
	it('escreve cada registro no nível da sua porta, com os metadados em pares', async () => {
		const canal = window.createOutputChannel('registradores-niveis', { log: true });

		criarRegistradorDeInfo(canal).info('Configuração carregada', { opcoesIgnoradas: 0, regrasDeExclusao: 3 });
		criarRegistradorDeAviso(canal).aviso('Valor de configuração ignorado', {
			tipo: 'opcaoInvalida',
			opcao: 'margem',
		});
		criarRegistradorDeErro(canal).erro('Exclusão recusada', undefined, { tipo: 'configuracaoRecusadaPeloEditor' });
		await pausar(600);
		canal.dispose();
		const linhas = lerLinhasDoLogDoCanal('registradores-niveis');

		assert.ok(
			linhas.some(linha => linha.endsWith('[info] Configuração carregada opcoesIgnoradas=0 regrasDeExclusao=3')),
		);
		assert.ok(
			linhas.some(linha =>
				linha.endsWith('[warning] Valor de configuração ignorado tipo="opcaoInvalida" opcao="margem"'),
			),
		);
		assert.ok(
			linhas.some(linha => linha.endsWith('[error] Exclusão recusada tipo="configuracaoRecusadaPeloEditor"')),
		);
	});

	/** A causa de uma falha inesperada vai escrita com a pilha, logo depois da linha da mensagem. */
	it('escreve a causa de um erro com a pilha, depois da linha da mensagem', async () => {
		const canal = window.createOutputChannel('registradores-causa', { log: true });

		criarRegistradorDeErro(canal).erro('Falha ao tratar a mudança de diagnósticos', new Error('defeito de teste'));
		await pausar(600);
		canal.dispose();
		const linhas = lerLinhasDoLogDoCanal('registradores-causa');
		const posicaoDaMensagem = linhas.findIndex(linha =>
			linha.endsWith('[error] Falha ao tratar a mudança de diagnósticos'),
		);

		assert.ok(posicaoDaMensagem >= 0);
		assert.equal(linhas[posicaoDaMensagem + 1]?.endsWith('[error] Error: defeito de teste'), true);
		assert.equal(linhas[posicaoDaMensagem + 2]?.startsWith('\tat '), true);
	});

	/** Um texto com quebra de linha nos metadados não forja uma linha de log nova: sai escapado, numa linha só. */
	it('não deixa um metadado com quebra de linha forjar uma linha de log', async () => {
		const canal = window.createOutputChannel('registradores-escape', { log: true });

		criarRegistradorDeAviso(canal).aviso('Aviso', { opcao: 'a\n2026-01-01 00:00:00.000 [error] forjada' });
		await pausar(600);
		canal.dispose();
		const linhas = lerLinhasDoLogDoCanal('registradores-escape');

		assert.equal(linhas.filter(linha => linha.includes('[error]')).length, 1);
		assert.equal(linhas.filter(linha => linha.includes('[warning] Aviso')).length, 1);
	});
});
