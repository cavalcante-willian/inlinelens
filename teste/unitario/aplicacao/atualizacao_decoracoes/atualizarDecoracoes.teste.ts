import { describe, expect, it, vi } from 'vitest';

import type { PedidoDeAtualizacao } from '@/aplicacao/atualizacao_decoracoes/PedidoDeAtualizacao';
import { atualizarDecoracoes } from '@/aplicacao/atualizacao_decoracoes/atualizarDecoracoes';
import type { ConfiguracaoCarregada } from '@/aplicacao/configuracao/ConfiguracaoCarregada';
import type { DesenhistaDeDecoracoes } from '@/aplicacao/portas/decoracao/DesenhistaDeDecoracoes';
import type { RegistradorDeInfo } from '@/aplicacao/portas/log/RegistradorDeInfo';
import { CONFIGURACAO_PADRAO } from '@/dominio/configuracao/CONFIGURACAO_PADRAO';
import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import { ExclusaoPorFonte } from '@/dominio/exclusao/ExclusaoPorFonte';
import type { CatalogosDeTraducao } from '@/dominio/traducao/CatalogosDeTraducao';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';
import { construirCatalogo } from '@teste/fixtures/traducao/construirCatalogo';
import { documentoDe } from '@teste/fixtures/valor/documentoDe';
import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/** O documento dos casos. */
const DOCUMENTO = documentoDe('file:///a.ts');

/** A tela dos casos mostra da linha 0 à 20. */
const AREA = { primeiraLinha: linhaDe(0), ultimaLinha: linhaDe(20) };

/**
 * Monta uma configuração carregada a partir da padrão, trocando o que cada caso precisa.
 *
 * @param maximoDeMensagens - o teto de linhas com mensagem; `0` é sem limite
 * @param regrasDeExclusao - as regras de exclusão vigentes
 * @returns a configuração carregada
 */
function carregar(
	maximoDeMensagens = 0,
	regrasDeExclusao: ConfiguracaoCarregada['regrasDeExclusao'] = [],
): ConfiguracaoCarregada {
	return {
		configuracao: {
			...CONFIGURACAO_PADRAO,
			mensagem: { ...CONFIGURACAO_PADRAO.mensagem, maximoDeMensagens },
		},
		regrasDeExclusao,
	};
}

/**
 * Prepara o caso de uso com os diagnósticos informados, memórias novas e as portas de desenho e de log espiãs.
 *
 * @param diagnosticos - o que a fonte devolve para o documento
 * @returns a função que atualiza com um pedido e as espiãs do desenhista e do log
 */
function preparar(
	diagnosticos: () => readonly Diagnostico[],
	catalogos: CatalogosDeTraducao = new Map(),
): {
	readonly atualizar: (carregada?: ConfiguracaoCarregada) => void;
	readonly desenhar: ReturnType<typeof vi.fn<DesenhistaDeDecoracoes['desenhar']>>;
	readonly info: ReturnType<typeof vi.fn<RegistradorDeInfo['info']>>;
} {
	const desenhar = vi.fn<DesenhistaDeDecoracoes['desenhar']>();
	const info = vi.fn<RegistradorDeInfo['info']>();
	const dependencias = {
		fonte: { obter: diagnosticos },
		desenhista: { desenhar },
		memoria: new Map(),
		registradorDeInfo: { info },
		memoriaDoLimite: new Map(),
		catalogos,
	};
	const atualizar = (carregada: ConfiguracaoCarregada = carregar()): void => {
		const pedido: PedidoDeAtualizacao = { documento: DOCUMENTO, areaVisivel: AREA, carregada };
		atualizarDecoracoes(dependencias, pedido);
	};
	return { atualizar, desenhar, info };
}

/** Um erro na linha informada, usado nos casos. */
function erroNaLinha(numero: number, mensagem: string): Diagnostico {
	const linha = linhaDe(numero);
	return construirDiagnostico({ linhaInicial: linha, linhaFinal: linha, mensagem });
}

/**
 * Verifica `atualizarDecoracoes`: lê os diagnósticos, tira os excluídos, agrupa por linha, aplica o limite de
 * mensagens e só desenha quando algo mudou.
 */
describe('atualizarDecoracoes', () => {
	/** O caminho principal: um diagnóstico vira uma decoração, com a linha, a severidade e o texto. */
	it('desenha uma decoração por linha com problema', () => {
		const { atualizar, desenhar } = preparar(() => [erroNaLinha(4, 'sem uso')]);

		atualizar();

		expect(desenhar).toHaveBeenCalledExactlyOnceWith(DOCUMENTO, [
			{ linha: linhaDe(4), severidade: 'erro', texto: 'sem uso', margem: '4ch' },
		]);
	});

	/** Com o catálogo da fonte, o texto desenhado é a mensagem traduzida. */
	it('desenha a mensagem traduzida quando a fonte tem catálogo', () => {
		const catalogos: CatalogosDeTraducao = new Map([
			['ts', construirCatalogo([['1005', "'{0}' expected.", "'{0}' esperado."]])],
		]);
		const original = construirDiagnostico({ fonte: 'ts', codigo: '1005', mensagem: "'}' expected." });
		const { atualizar, desenhar } = preparar(() => [original], catalogos);

		atualizar();

		expect(desenhar).toHaveBeenCalledExactlyOnceWith(DOCUMENTO, [
			{ linha: linhaDe(0), severidade: 'erro', texto: "'}' esperado.", margem: '4ch' },
		]);
	});

	/** Vários diagnósticos na mesma linha viram uma decoração só, com o texto do mais grave. */
	it('junta os diagnósticos da mesma linha numa decoração só, com o texto do mais grave', () => {
		const aviso = construirDiagnostico({ severidade: 'aviso', mensagem: 'aviso leve' });
		const erro = construirDiagnostico({ severidade: 'erro', mensagem: 'erro grave' });
		const { atualizar, desenhar } = preparar(() => [aviso, erro]);

		atualizar();

		expect(desenhar).toHaveBeenCalledExactlyOnceWith(DOCUMENTO, [
			{ linha: linhaDe(0), severidade: 'erro', texto: 'erro grave', margem: '4ch' },
		]);
	});

	/** O diagnóstico que uma regra de exclusão esconde nunca chega a ser desenhado. */
	it('não desenha o diagnóstico que uma regra de exclusão esconde', () => {
		const doEslint = construirDiagnostico({ fonte: 'eslint', mensagem: 'sem uso' });
		const { atualizar, desenhar } = preparar(() => [doEslint]);

		atualizar(carregar(0, [new ExclusaoPorFonte('eslint')]));

		expect(desenhar).not.toHaveBeenCalled();
	});

	/** Acima do teto de mensagens, só as linhas da tela (e da folga) recebem texto; as outras ficam com o realce. */
	it('dá texto só às linhas visíveis quando o teto de mensagens é ultrapassado', () => {
		const { atualizar, desenhar } = preparar(() => [erroNaLinha(5, 'visível'), erroNaLinha(900, 'longe')]);

		atualizar(carregar(1));

		expect(desenhar).toHaveBeenCalledExactlyOnceWith(DOCUMENTO, [
			{ linha: linhaDe(5), severidade: 'erro', texto: 'visível', margem: '4ch' },
			{ linha: linhaDe(900), severidade: 'erro' },
		]);
	});

	/** Atualizar de novo com os mesmos diagnósticos não gera chamada: o editor já tem o que precisa. */
	it('não redesenha quando os diagnósticos não mudaram', () => {
		const { atualizar, desenhar } = preparar(() => [erroNaLinha(4, 'sem uso')]);

		atualizar();
		atualizar();

		expect(desenhar).toHaveBeenCalledTimes(1);
	});

	/** Um diagnóstico novo muda o conjunto, e o documento é redesenhado por inteiro. */
	it('redesenha quando os diagnósticos mudam', () => {
		const diagnosticos = [erroNaLinha(4, 'sem uso')];
		const { atualizar, desenhar } = preparar(() => diagnosticos);

		atualizar();
		diagnosticos.push(erroNaLinha(8, 'outro'));
		atualizar();

		expect(desenhar).toHaveBeenCalledTimes(2);
	});

	/** Quando o último problema é corrigido, a lista vazia chega ao desenhista para limpar o documento. */
	it('limpa o documento quando os problemas somem', () => {
		const diagnosticos = [erroNaLinha(4, 'sem uso')];
		const { atualizar, desenhar } = preparar(() => diagnosticos);

		atualizar();
		diagnosticos.length = 0;
		atualizar();

		expect(desenhar).toHaveBeenLastCalledWith(DOCUMENTO, []);
	});

	/** Um documento sem diagnósticos desde o começo não tem nada a limpar, e não gera chamada. */
	it('não desenha nada para um documento que nunca teve problema', () => {
		const { atualizar, desenhar } = preparar(() => []);

		atualizar();

		expect(desenhar).not.toHaveBeenCalled();
	});

	/** Quando o teto é ultrapassado, o log registra a transição, com a contagem de linhas que ficaram sem texto. */
	it('registra em info que o limite de mensagens foi atingido', () => {
		const { atualizar, info } = preparar(() => [erroNaLinha(5, 'visível'), erroNaLinha(900, 'longe')]);

		atualizar(carregar(1));

		expect(info).toHaveBeenCalledExactlyOnceWith('Limite de mensagens atingido', { linhasSemTexto: 1 });
	});

	/** Atualizar várias vezes com o limite ainda atingido não repete o registro: o canal não pode inundar. */
	it('não repete o registro do limite enquanto ele continua atingido', () => {
		const { atualizar, info } = preparar(() => [erroNaLinha(5, 'visível'), erroNaLinha(900, 'longe')]);

		atualizar(carregar(1));
		atualizar(carregar(1));
		atualizar(carregar(1));

		expect(info).toHaveBeenCalledTimes(1);
	});

	/** Dentro do teto, ou sem teto, nenhuma linha fica sem texto, e não há limite a registrar. */
	it('não registra nada quando todas as linhas recebem texto', () => {
		const { atualizar, info } = preparar(() => [erroNaLinha(5, 'visível'), erroNaLinha(900, 'longe')]);

		atualizar(carregar(0));
		atualizar(carregar(2));

		expect(info).not.toHaveBeenCalled();
	});
});
