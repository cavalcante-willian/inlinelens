import assert from 'node:assert/strict';

import { Diagnostic, DiagnosticSeverity, Range, languages, window } from 'vscode';

import { NOME_DO_CANAL_DE_LOG } from '@/composicao/NOME_DO_CANAL_DE_LOG';
import { montarExtensao } from '@/composicao/montarExtensao';

import { abrirDocumentoDoEspaco } from '@teste/integracao/suporte/abrirDocumentoDoEspaco';
import { abrirDocumentoPeloEditor } from '@teste/integracao/suporte/abrirDocumentoPeloEditor';
import { enderecoDaRaizDaExtensao } from '@teste/integracao/suporte/enderecoDaRaizDaExtensao';
import { fecharTodosOsEditores } from '@teste/integracao/suporte/fecharTodosOsEditores';
import { lerLinhasDoLogDoCanal } from '@teste/integracao/suporte/lerLinhasDoLogDoCanal';
import { pausar } from '@teste/integracao/suporte/pausar';

/**
 * Diz se uma linha de log é o aviso de que a seção `inlinelens` não chegou ao leitor. A extensão mínima dos testes não
 * registra essa seção (só o manifesto real a registra), então o editor entrega `undefined` e o leitor ignora o valor.
 *
 * @param linha - a linha do log
 * @returns `true` quando é esse aviso
 */
function ehAvisoDaSecaoAusente(linha: string): boolean {
	return linha.includes('Valor de configuração ignorado') && linha.includes('configuracaoMalFormada');
}

/**
 * Lista as linhas do log da extensão que registram uma falha: todo erro, e todo aviso que não seja o da seção ausente.
 *
 * @returns as linhas de falha, vazia quando o log não registra nenhuma
 */
function listarFalhasDoLog(): readonly string[] {
	return lerLinhasDoLogDoCanal(NOME_DO_CANAL_DE_LOG).filter(
		linha => linha.includes('[error]') || (linha.includes('[warning]') && !ehAvisoDaSecaoAusente(linha)),
	);
}

/**
 * Verifica `montarExtensao` contra o editor de verdade. O editor **não oferece leitura** das decorações, então o que se
 * prova aqui é o que é observável: a montagem cria o canal de log da extensão e registra a carga da configuração, o
 * caminho de uma mudança de diagnósticos até o desenho roda sem registrar falha, e a desmontagem não lança.
 */
describe('MontagemDaExtensao', () => {
	afterEach(fecharTodosOsEditores);

	/** A montagem registra, no canal próprio, a carga da configuração com as contagens. */
	it('registra a carga da configuração no canal de log da extensão', async () => {
		const montagem = montarExtensao(enderecoDaRaizDaExtensao());
		await pausar(600);
		montagem.dispose();

		const linhas = lerLinhasDoLogDoCanal(NOME_DO_CANAL_DE_LOG);

		assert.ok(
			linhas.some(linha => linha.includes('[info] Configuração carregada')),
			`o log tem a carga da configuração: ${linhas.join(' | ')}`,
		);
	});

	/**
	 * Com o idioma padrão, `pt-br`, a montagem carrega o catálogo do TypeScript dos arquivos do pacote e registra a
	 * carga com a contagem de modelos. O log não leva texto do arquivo.
	 */
	it('carrega o catálogo de tradução do TypeScript e registra a carga', async () => {
		const montagem = montarExtensao(enderecoDaRaizDaExtensao());
		await pausar(600);
		montagem.dispose();

		assert.match(
			lerLinhasDoLogDoCanal(NOME_DO_CANAL_DE_LOG).join('\n'),
			/\[info\] Catálogo de tradução carregado.*pt-br/u,
		);
	});

	/**
	 * Um diagnóstico publicado num documento visível percorre a fonte, o atraso e o desenhista. O resultado não é
	 * legível, então se prova só que nenhuma falha foi registrada no caminho.
	 */
	it('atualiza um documento visível, depois de uma mudança de diagnósticos, sem registrar falha', async () => {
		const montagem = montarExtensao(enderecoDaRaizDaExtensao());
		const documento = await abrirDocumentoDoEspaco('a.txt');
		await window.showTextDocument(documento);
		const colecao = languages.createDiagnosticCollection('montagem-da-extensao');
		colecao.set(documento.uri, [
			new Diagnostic(new Range(0, 0, 0, 1), 'problema de teste', DiagnosticSeverity.Error),
		]);
		await pausar(800);
		colecao.dispose();
		montagem.dispose();

		assert.deepEqual(listarFalhasDoLog(), []);
	});

	/**
	 * Abrir um documento, fechá-lo e deixar o conjunto de editores mudar passa pelos observadores de editores visíveis
	 * e de fechamento. O efeito na memória não é legível, então se prova só que nenhuma falha foi registrada.
	 */
	it('reage à mudança dos editores e ao fechamento de um documento sem registrar falha', async () => {
		const montagem = montarExtensao(enderecoDaRaizDaExtensao());
		await abrirDocumentoPeloEditor('fechamento.txt');
		await pausar(400);
		await fecharTodosOsEditores();
		await pausar(800);
		montagem.dispose();

		assert.deepEqual(listarFalhasDoLog(), []);
	});

	/** Desmontar libera tudo sem lançar. */
	it('desmonta sem lançar', async () => {
		const montagem = montarExtensao(enderecoDaRaizDaExtensao());
		await pausar(300);

		assert.doesNotThrow(() => {
			montagem.dispose();
		});
	});
});
