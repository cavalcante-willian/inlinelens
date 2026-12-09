import { describe, expect, it, vi } from 'vitest';

import { SerializadorDeOperacoes } from '@/aplicacao/concorrencia/SerializadorDeOperacoes';
import { descreverConfiguracaoRecusada } from '@/aplicacao/exclusao_problemas/erro/descreverConfiguracaoRecusada';
import { descreverDiagnosticoNaoExcluivel } from '@/aplicacao/exclusao_problemas/erro/descreverDiagnosticoNaoExcluivel';
import { excluirProblema } from '@/aplicacao/exclusao_problemas/excluirProblema';
import type { EscritorDeConfiguracao } from '@/aplicacao/portas/configuracao/EscritorDeConfiguracao';
import type { RegistradorDeErro } from '@/aplicacao/portas/log/RegistradorDeErro';
import type { NotificadorDeErro } from '@/aplicacao/portas/notificacao/NotificadorDeErro';
import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import type { ErroDeEscrita } from '@/dominio/erro/ErroDeEscrita';
import type { Resultado } from '@/dominio/resultado/Resultado';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';

/**
 * Prepara o caso de uso com um escritor que devolve o resultado informado e as portas de log e de notificação espiãs.
 *
 * @param resultado - o que o escritor devolve a cada gravação
 * @returns a função que exclui o problema e as espiãs
 */
function preparar(resultado: Resultado<void, ErroDeEscrita>): {
	readonly excluir: (diagnostico: Diagnostico) => Promise<void>;
	readonly gravar: ReturnType<typeof vi.fn<EscritorDeConfiguracao['adicionarExclusaoPorFonte']>>;
	readonly erro: ReturnType<typeof vi.fn<RegistradorDeErro['erro']>>;
	readonly informarErro: ReturnType<typeof vi.fn<NotificadorDeErro['informarErro']>>;
} {
	const gravar = vi.fn<EscritorDeConfiguracao['adicionarExclusaoPorFonte']>().mockResolvedValue(resultado);
	const erro = vi.fn<RegistradorDeErro['erro']>();
	const informarErro = vi.fn<NotificadorDeErro['informarErro']>();
	const dependencias = {
		escritor: { adicionarExclusaoPorFonte: gravar },
		serializador: new SerializadorDeOperacoes(),
		registradorDeErro: { erro },
		notificadorDeErro: { informarErro },
	};
	return { excluir: diagnostico => excluirProblema(dependencias, diagnostico), gravar, erro, informarErro };
}

/**
 * Verifica `excluirProblema`: grava a regra e, quando não consegue, registra a variante do erro no log e avisa o
 * usuário, que foi quem pediu.
 */
describe('excluirProblema', () => {
	/** Deu certo: a regra é gravada e o usuário não recebe aviso nenhum, porque a recarga já faz o problema sumir. */
	it('grava a regra e não avisa nada quando dá certo', async () => {
		const { excluir, gravar, erro, informarErro } = preparar({ tipo: 'sucesso', valor: undefined });

		await excluir(construirDiagnostico({ fonte: 'eslint', codigo: 'semi' }));

		expect(gravar).toHaveBeenCalledExactlyOnceWith('eslint(semi)');
		expect(erro).not.toHaveBeenCalled();
		expect(informarErro).not.toHaveBeenCalled();
	});

	/** O editor recusou a gravação: o usuário pediu algo e precisa saber que não aconteceu, e o log guarda o tipo. */
	it('avisa o usuário e registra a variante quando o editor recusa a gravação', async () => {
		const { excluir, erro, informarErro } = preparar({
			tipo: 'falha',
			erro: { tipo: 'configuracaoRecusadaPeloEditor', motivo: 'somente leitura' },
		});

		await excluir(construirDiagnostico({ fonte: 'eslint' }));

		expect(informarErro).toHaveBeenCalledExactlyOnceWith(descreverConfiguracaoRecusada());
		expect(erro).toHaveBeenCalledExactlyOnceWith('Falha ao excluir o problema', undefined, {
			tipo: 'configuracaoRecusadaPeloEditor',
		});
	});

	/** Um problema sem fonte não dá regra: o usuário é avisado, e nada chega ao escritor. */
	it('avisa o usuário, sem gravar nada, quando o problema não dá uma regra', async () => {
		const { excluir, gravar, erro, informarErro } = preparar({ tipo: 'sucesso', valor: undefined });

		await excluir(construirDiagnostico());

		expect(gravar).not.toHaveBeenCalled();
		expect(informarErro).toHaveBeenCalledExactlyOnceWith(descreverDiagnosticoNaoExcluivel());
		expect(erro).toHaveBeenCalledExactlyOnceWith('Falha ao excluir o problema', undefined, {
			tipo: 'diagnosticoNaoExcluivel',
		});
	});

	/** O motivo que o editor deu pode conter caminho de arquivo, e não vai para o log nem para a mensagem visível. */
	it('não leva o motivo do editor nem para o log nem para o usuário', async () => {
		const { excluir, erro, informarErro } = preparar({
			tipo: 'falha',
			erro: { tipo: 'configuracaoRecusadaPeloEditor', motivo: '/home/usuario/segredo' },
		});

		await excluir(construirDiagnostico({ fonte: 'eslint' }));

		expect(JSON.stringify([erro.mock.calls, informarErro.mock.calls])).not.toContain('segredo');
	});
});
