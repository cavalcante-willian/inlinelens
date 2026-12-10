import { describe, expect, it, vi } from 'vitest';

import { SerializadorDeOperacoes } from '@/aplicacao/concorrencia/SerializadorDeOperacoes';
import { descreverSemEditorAtivo } from '@/aplicacao/exclusao_problemas/erro/descreverSemEditorAtivo';
import { descreverSemProblemaNaLinha } from '@/aplicacao/exclusao_problemas/erro/descreverSemProblemaNaLinha';
import { excluirProblemaDaLinha } from '@/aplicacao/exclusao_problemas/excluirProblemaDaLinha';
import type { EscritorDeConfiguracao } from '@/aplicacao/portas/configuracao/EscritorDeConfiguracao';
import type { FonteDeDiagnosticos } from '@/aplicacao/portas/diagnosticos/FonteDeDiagnosticos';
import type { PosicaoDoCursor } from '@/aplicacao/portas/editor/PosicaoDoCursor';
import type { RegistradorDeErro } from '@/aplicacao/portas/log/RegistradorDeErro';
import type { NotificadorDeErro } from '@/aplicacao/portas/notificacao/NotificadorDeErro';
import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import type { RegraDeExclusao } from '@/dominio/exclusao/RegraDeExclusao';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';
import { documentoDe } from '@teste/fixtures/valor/documentoDe';
import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/** O documento do cursor nos casos. */
const DOCUMENTO = documentoDe('file:///a.ts');

/**
 * Prepara o caso de uso com um cursor, os diagnósticos do documento e um escritor que sempre consegue gravar.
 *
 * @param cursor - onde o cursor está; `undefined` para nenhum editor ativo
 * @param diagnosticos - o que a fonte devolve para o documento
 * @param regras - as regras de exclusão vigentes
 * @returns o que excluir a linha, e as espiãs do escritor, do log e da notificação
 */
function preparar(
	cursor: PosicaoDoCursor | undefined,
	diagnosticos: readonly Diagnostico[],
	regras: readonly RegraDeExclusao[] = [],
): {
	readonly excluir: () => Promise<void>;
	readonly gravar: ReturnType<typeof vi.fn<EscritorDeConfiguracao['adicionarExclusaoPorFonte']>>;
	readonly erro: ReturnType<typeof vi.fn<RegistradorDeErro['erro']>>;
	readonly informarErro: ReturnType<typeof vi.fn<NotificadorDeErro['informarErro']>>;
	readonly obter: ReturnType<typeof vi.fn<FonteDeDiagnosticos['obter']>>;
} {
	const gravar = vi
		.fn<EscritorDeConfiguracao['adicionarExclusaoPorFonte']>()
		.mockResolvedValue({ tipo: 'sucesso', valor: undefined });
	const erro = vi.fn<RegistradorDeErro['erro']>();
	const informarErro = vi.fn<NotificadorDeErro['informarErro']>();
	const obter = vi.fn<FonteDeDiagnosticos['obter']>().mockReturnValue(diagnosticos);
	const dependencias = {
		escritor: { adicionarExclusaoPorFonte: gravar },
		serializador: new SerializadorDeOperacoes(),
		registradorDeErro: { erro },
		notificadorDeErro: { informarErro },
		leitorDoCursor: { ler: () => cursor },
		fonte: { obter },
		regrasDeExclusao: regras,
	};

	return { excluir: () => excluirProblemaDaLinha(dependencias), gravar, erro, informarErro, obter };
}

/**
 * Verifica `excluirProblemaDaLinha`: exclui o problema que a linha do cursor mostra, e avisa o usuário, sem registrar
 * falha, quando não há editor ativo ou a linha não mostra problema.
 */
describe('excluirProblemaDaLinha', () => {
	/** Há um problema na linha do cursor: a regra dele é gravada, sem aviso nenhum. */
	it('grava a regra do problema da linha do cursor', async () => {
		const problema = construirDiagnostico({ linhaInicial: linhaDe(4), fonte: 'eslint', codigo: 'semi' });
		const { excluir, gravar, informarErro, obter } = preparar({ documento: DOCUMENTO, linha: linhaDe(4) }, [
			problema,
		]);

		await excluir();

		expect(obter).toHaveBeenCalledExactlyOnceWith(DOCUMENTO);
		expect(gravar).toHaveBeenCalledExactlyOnceWith('eslint(semi)');
		expect(informarErro).not.toHaveBeenCalled();
	});

	/** Com vários problemas na linha, o excluído é o mais grave, o que a linha mostra. */
	it('exclui o mais grave quando a linha tem vários problemas', async () => {
		const aviso = construirDiagnostico({ linhaInicial: linhaDe(4), severidade: 'aviso', fonte: 'tsc' });
		const erroMaisGrave = construirDiagnostico({ linhaInicial: linhaDe(4), severidade: 'erro', fonte: 'eslint' });
		const { excluir, gravar } = preparar({ documento: DOCUMENTO, linha: linhaDe(4) }, [aviso, erroMaisGrave]);

		await excluir();

		expect(gravar).toHaveBeenCalledExactlyOnceWith('eslint');
	});

	/** Sem editor ativo, o usuário é avisado, nada é lido nem gravado, e o log não registra falha. */
	it('avisa o usuário, sem ler nem gravar, quando não há editor ativo', async () => {
		const { excluir, gravar, erro, informarErro, obter } = preparar(undefined, []);

		await excluir();

		expect(informarErro).toHaveBeenCalledExactlyOnceWith(descreverSemEditorAtivo());
		expect(obter).not.toHaveBeenCalled();
		expect(gravar).not.toHaveBeenCalled();
		expect(erro).not.toHaveBeenCalled();
	});

	/** A linha do cursor não mostra problema: o usuário é avisado, nada é gravado, e o log não registra falha. */
	it('avisa o usuário, sem gravar, quando a linha não mostra problema', async () => {
		const outraLinha = construirDiagnostico({ linhaInicial: linhaDe(9), fonte: 'eslint' });
		const { excluir, gravar, erro, informarErro } = preparar({ documento: DOCUMENTO, linha: linhaDe(4) }, [
			outraLinha,
		]);

		await excluir();

		expect(informarErro).toHaveBeenCalledExactlyOnceWith(descreverSemProblemaNaLinha());
		expect(gravar).not.toHaveBeenCalled();
		expect(erro).not.toHaveBeenCalled();
	});

	/** Um problema que uma regra já esconde não é o que a linha mostra: sem outro, a linha não mostra problema. */
	it('avisa que não há problema quando as regras já escondem o da linha', async () => {
		const problema = construirDiagnostico({ linhaInicial: linhaDe(4), fonte: 'eslint' });
		const regraQueEscondeTudo: RegraDeExclusao = { exclui: () => true };
		const { excluir, gravar, informarErro } = preparar(
			{ documento: DOCUMENTO, linha: linhaDe(4) },
			[problema],
			[regraQueEscondeTudo],
		);

		await excluir();

		expect(informarErro).toHaveBeenCalledExactlyOnceWith(descreverSemProblemaNaLinha());
		expect(gravar).not.toHaveBeenCalled();
	});

	/** As falhas da exclusão em si seguem de `excluirProblema`: um problema sem fonte avisa e registra a variante. */
	it('deixa a falha da exclusão a cargo de `excluirProblema`', async () => {
		const semFonte = construirDiagnostico({ linhaInicial: linhaDe(4) });
		const { excluir, gravar, erro, informarErro } = preparar({ documento: DOCUMENTO, linha: linhaDe(4) }, [
			semFonte,
		]);

		await excluir();

		expect(gravar).not.toHaveBeenCalled();
		expect(informarErro).toHaveBeenCalledTimes(1);
		expect(erro).toHaveBeenCalledExactlyOnceWith('Falha ao excluir o problema', undefined, {
			tipo: 'diagnosticoNaoExcluivel',
		});
	});
});
