import { describe, expect, it } from 'vitest';

import { ID_DO_COMANDO_EXCLUIR_PROBLEMA } from '@/adaptadores/vscode/comandos/ID_DO_COMANDO_EXCLUIR_PROBLEMA';
import { CONFIGURACAO_PADRAO } from '@/dominio/configuracao/CONFIGURACAO_PADRAO';
import { lerConfiguracaoDaExtensao } from '@/dominio/configuracao/lerConfiguracaoDaExtensao';

import { achatarConfiguracao } from '@teste/fixtures/manifesto/achatarConfiguracao';
import { aninharConfiguracao } from '@teste/fixtures/manifesto/aninharConfiguracao';
import { lerComandosDoManifesto } from '@teste/fixtures/manifesto/lerComandosDoManifesto';
import { lerConfiguracoesRestritasDoManifesto } from '@teste/fixtures/manifesto/lerConfiguracoesRestritasDoManifesto';
import { lerOpcoesDoManifesto } from '@teste/fixtures/manifesto/lerOpcoesDoManifesto';

/** As opções do manifesto, lidas uma vez: o arquivo não muda durante a execução. */
const OPCOES = lerOpcoesDoManifesto();

/** As opções que o manifesto limita por `minimum`, cada uma com a chave e o mínimo. */
const OPCOES_COM_MINIMO = OPCOES.flatMap(opcao =>
	opcao.minimo === undefined ? [] : [{ chave: opcao.chave, minimo: opcao.minimo }],
);

/**
 * Lê a configuração padrão com uma opção trocada por um valor, e devolve só os erros que o domínio apontou.
 *
 * @param chave - a opção a trocar, como `atraso.atrasoEmMs`
 * @param valor - o valor a pôr nela
 * @returns os erros da leitura, vazia quando o domínio aceita o valor
 */
function lerErrosComValor(chave: string, valor: number): readonly unknown[] {
	const configuracao = aninharConfiguracao({ ...achatarConfiguracao(CONFIGURACAO_PADRAO), [chave]: valor });

	return lerConfiguracaoDaExtensao(configuracao).erros;
}

/** `CONFIGURACAO_PADRAO` achatado em chaves com ponto, a forma em que é comparado com o manifesto. */
const PADROES_DO_DOMINIO = achatarConfiguracao(CONFIGURACAO_PADRAO);

/**
 * Os padrões que o manifesto declara, na forma de grupos aninhados em que o editor os entregaria a
 * `lerConfiguracaoDaExtensao`.
 */
const PADROES_DO_MANIFESTO = aninharConfiguracao(Object.fromEntries(OPCOES.map(opcao => [opcao.chave, opcao.padrao])));

/**
 * Verifica que o manifesto (`package.json`) e o domínio (`CONFIGURACAO_PADRAO`) declaram as mesmas opções com os
 * mesmos padrões. As opções existem nos dois lugares, e este é o teste que falha quando alguém acrescenta uma a um lado
 * e esquece o outro.
 */
describe('CoerenciaDoManifesto', () => {
	/** Toda opção do manifesto existe no domínio, e toda do domínio existe no manifesto: as chaves são as mesmas. */
	it('declara as mesmas chaves que CONFIGURACAO_PADRAO, nem uma a mais nem a menos', () => {
		expect(OPCOES.map(opcao => opcao.chave).toSorted()).toStrictEqual(Object.keys(PADROES_DO_DOMINIO).toSorted());
	});

	/** O valor padrão de cada opção do manifesto é o mesmo de `CONFIGURACAO_PADRAO`. */
	it.each(OPCOES.map(opcao => ({ chave: opcao.chave, padrao: opcao.padrao })))(
		'usa em $chave o mesmo padrão de CONFIGURACAO_PADRAO',
		({ chave, padrao }) => {
			expect(padrao).toStrictEqual(PADROES_DO_DOMINIO[chave]);
		},
	);

	/** O `type` que o manifesto declara combina com o padrão: o editor valida o que o usuário digita por ele. */
	it.each(OPCOES.map(opcao => ({ chave: opcao.chave, tipo: opcao.tipo, padrao: opcao.padrao })))(
		'declara em $chave um type que combina com o padrão',
		({ tipo, padrao }) => {
			const combina: Readonly<Record<string, (valor: unknown) => boolean>> = {
				string: valor => typeof valor === 'string',
				integer: valor => Number.isInteger(valor),
				array: valor => Array.isArray(valor),
			};

			expect(combina[String(tipo)]?.(padrao)).toBe(true);
		},
	);

	/** Os padrões do manifesto são, eles mesmos, entradas válidas: o domínio os lê sem nenhum erro. */
	it('é lido pelo domínio sem erro e dá a própria CONFIGURACAO_PADRAO', () => {
		const leitura = lerConfiguracaoDaExtensao(PADROES_DO_MANIFESTO);

		expect(leitura.erros).toStrictEqual([]);
		expect(leitura.configuracao).toStrictEqual(CONFIGURACAO_PADRAO);
	});

	/** Cada opção que o manifesto limita por `minimum` é aceita no mínimo e recusada logo abaixo, pelo domínio. */
	it.each(OPCOES_COM_MINIMO)('aceita em $chave o mínimo $minimo e recusa logo abaixo', ({ chave, minimo }) => {
		expect(lerErrosComValor(chave, minimo)).toStrictEqual([]);
		expect(lerErrosComValor(chave, minimo - 1)).toStrictEqual([
			{ tipo: 'opcaoInvalida', opcao: chave, recebido: minimo - 1 },
		]);
	});

	/** Toda opção tem uma descrição, que é o que o usuário lê nas configurações do editor. */
	it.each(OPCOES.map(opcao => ({ chave: opcao.chave, descricao: opcao.descricao })))(
		'descreve a opção $chave para o usuário',
		({ descricao }) => {
			expect(descricao?.trim()).not.toBe('');
			expect(descricao).toBeDefined();
		},
	);

	/**
	 * As opções que podem ser lidas como expressão regular ou como padrão de arquivo são ignoradas em espaço de
	 * trabalho não confiável: um repositório não confiável não pode impor uma expressão que trave o editor, nem um
	 * padrão de arquivo.
	 */
	it('restringe, em espaço não confiável, as opções de expressão regular e de padrão de arquivo', () => {
		expect(lerConfiguracoesRestritasDoManifesto().toSorted()).toStrictEqual([
			'inlinelens.exclusao.expressoes',
			'inlinelens.exclusao.padroesDeArquivo',
		]);
	});

	/** Os comandos do manifesto são os que o código registra: um identificador de um lado só não funciona. */
	it('declara os mesmos comandos que o código registra, nem um a mais nem a menos', () => {
		expect(lerComandosDoManifesto().map(comando => comando.comando)).toStrictEqual([
			ID_DO_COMANDO_EXCLUIR_PROBLEMA,
		]);
	});

	/** Todo comando tem título e categoria, que é o que o usuário lê na paleta de comandos. */
	it.each(lerComandosDoManifesto())('descreve o comando $comando com título e categoria', ({ titulo, categoria }) => {
		expect(titulo?.trim()).toBeTruthy();
		expect(categoria?.trim()).toBeTruthy();
	});

	/** Todo comando está na seção da extensão: o prefixo evita colisão com os comandos de outras extensões. */
	it.each(lerComandosDoManifesto())('usa para $comando o prefixo da seção da extensão', ({ comando }) => {
		expect(comando.startsWith('inlinelens.')).toBe(true);
	});

	/** Toda chave restrita existe no manifesto: uma restrição de uma opção que não existe não restringe nada. */
	it('só restringe opções que o manifesto declara', () => {
		const declaradas = OPCOES.map(opcao => `inlinelens.${opcao.chave}`);

		expect(lerConfiguracoesRestritasDoManifesto().filter(chave => !declaradas.includes(chave))).toStrictEqual([]);
	});
});
