import assert from 'node:assert/strict';

import { Diagnostic, DiagnosticSeverity, Range, Selection, commands, languages, window } from 'vscode';

import { ID_DO_COMANDO_EXCLUIR_PROBLEMA } from '@/adaptadores/vscode/comandos/ID_DO_COMANDO_EXCLUIR_PROBLEMA';
import { NOME_DO_CANAL_DE_LOG } from '@/composicao/NOME_DO_CANAL_DE_LOG';
import { montarExtensao } from '@/composicao/montarExtensao';

import { abrirDocumentoDoEspaco } from '@teste/integracao/suporte/abrirDocumentoDoEspaco';
import { aguardarAte } from '@teste/integracao/suporte/aguardarAte';
import { enderecoDaRaizDaExtensao } from '@teste/integracao/suporte/enderecoDaRaizDaExtensao';
import { fecharTodosOsEditores } from '@teste/integracao/suporte/fecharTodosOsEditores';
import { lerLinhasDoLogDoCanal } from '@teste/integracao/suporte/lerLinhasDoLogDoCanal';
import { pausar } from '@teste/integracao/suporte/pausar';

/**
 * Lista as linhas do log da extensão em que o caso de uso registrou a falha de uma exclusão.
 *
 * @returns as linhas, na ordem em que foram escritas
 */
function listarFalhasDeExclusaoDoLog(): readonly string[] {
	return lerLinhasDoLogDoCanal(NOME_DO_CANAL_DE_LOG).filter(linha => linha.includes('Falha ao excluir o problema'));
}

/**
 * Verifica o comando de excluir o problema dentro de `montarExtensao`, com o editor de verdade: a montagem registra o
 * comando, a desmontagem o remove, e acioná-lo percorre a cadeia inteira, do cursor ao escritor de configuração.
 *
 * A extensão mínima dos testes não registra a seção `inlinelens`, e o editor rejeita gravar uma opção que nenhum
 * manifesto registra. Por isso o caso que exclui um problema termina na recusa da gravação, que o log registra com a
 * variante do erro; que a gravação funciona é provado à parte, no teste do escritor. Este arquivo escreve no log uma
 * linha de falha de propósito, e por isso tem um nome que o põe depois de `MontagemDaExtensao`, cujos casos conferem
 * que o log não tem falha.
 */
describe('MontagemDaExtensaoComandos', () => {
	afterEach(fecharTodosOsEditores);

	/** A montagem registra o comando, e a desmontagem o remove: o editor só o conhece com a extensão montada. */
	it('registra o comando ao montar e o remove ao desmontar', async () => {
		const montagem = montarExtensao(enderecoDaRaizDaExtensao());
		const durante = await commands.getCommands(true);
		montagem.dispose();
		const depois = await commands.getCommands(true);

		assert.ok(durante.includes(ID_DO_COMANDO_EXCLUIR_PROBLEMA), 'registrado enquanto montada');
		assert.equal(depois.includes(ID_DO_COMANDO_EXCLUIR_PROBLEMA), false);
	});

	/**
	 * Um problema publicado na linha do cursor percorre o cursor, a fonte, a escolha do problema e o escritor. A
	 * gravação é recusada pela seção não registrada, e o log guarda a variante do erro e nunca o motivo do editor.
	 */
	it('exclui o problema da linha do cursor até o escritor, e registra a recusa da gravação', async () => {
		const antes = listarFalhasDeExclusaoDoLog().length;
		const montagem = montarExtensao(enderecoDaRaizDaExtensao());
		const documento = await abrirDocumentoDoEspaco('a.txt');
		const editor = await window.showTextDocument(documento);
		editor.selection = new Selection(0, 0, 0, 0);
		const colecao = languages.createDiagnosticCollection('montagem-da-extensao-comandos');
		const problema = new Diagnostic(new Range(0, 0, 0, 1), 'problema de teste', DiagnosticSeverity.Error);
		problema.source = 'fonte-de-teste';
		problema.code = 'regra-de-teste';
		colecao.set(documento.uri, [problema]);
		await pausar(300);

		await commands.executeCommand(ID_DO_COMANDO_EXCLUIR_PROBLEMA);
		const registrou = await aguardarAte(() => listarFalhasDeExclusaoDoLog().length > antes, 5000);
		colecao.dispose();
		montagem.dispose();

		assert.ok(registrou, 'o log registrou a falha da exclusão');
		const linha = listarFalhasDeExclusaoDoLog().at(-1) ?? '';
		assert.ok(linha.includes('[error]'), linha);
		assert.ok(linha.includes('tipo="configuracaoRecusadaPeloEditor"'), linha);
	});

	/** Sem problema na linha do cursor, o usuário é avisado e nada é gravado: o log não registra falha nenhuma. */
	it('não registra falha quando a linha do cursor não mostra problema', async () => {
		const antes = listarFalhasDeExclusaoDoLog().length;
		const montagem = montarExtensao(enderecoDaRaizDaExtensao());
		const editor = await window.showTextDocument(await abrirDocumentoDoEspaco('a.txt'));
		editor.selection = new Selection(1, 0, 1, 0);

		await commands.executeCommand(ID_DO_COMANDO_EXCLUIR_PROBLEMA);
		await pausar(500);
		montagem.dispose();

		assert.equal(listarFalhasDeExclusaoDoLog().length, antes);
	});
});
