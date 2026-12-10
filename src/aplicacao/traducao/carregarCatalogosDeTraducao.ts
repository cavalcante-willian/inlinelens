import type { IdiomaDaMensagem } from '@/dominio/configuracao/mensagem/IdiomaDaMensagem';
import { listarValorDoResultado } from '@/dominio/resultado/listarValorDoResultado';
import type { CatalogoDeTraducao } from '@/dominio/traducao/CatalogoDeTraducao';
import type { CatalogosDeTraducao } from '@/dominio/traducao/CatalogosDeTraducao';
import { PASTA_DO_CATALOGO_POR_FONTE } from '@/dominio/traducao/PASTA_DO_CATALOGO_POR_FONTE';

import type { DependenciasDeCarregarCatalogosDeTraducao } from './DependenciasDeCarregarCatalogosDeTraducao';
import { registrarCarregamentoDoCatalogo } from './registrarCarregamentoDoCatalogo';

/**
 * O caso de uso de carregar os catálogos de tradução do idioma escolhido: um por fonte que tem catálogo.
 *
 * Com o idioma `original` não há o que carregar, e o resultado é vazio. Um catálogo que não pôde ser carregado não é
 * um erro para o usuário: a extensão segue, e as mensagens daquela fonte aparecem no idioma original, com um aviso no
 * log que leva só a fonte, a língua e o motivo. O que deu certo também é registrado, com a contagem de modelos. Nunca
 * falha: um catálogo ruim não derruba os outros.
 *
 * @param dependencias - de onde vêm os catálogos e onde registrar
 * @param idioma - o idioma escolhido na configuração
 * @returns os catálogos que foram carregados, por fonte, que podem ser nenhum
 */
export async function carregarCatalogosDeTraducao(
	dependencias: DependenciasDeCarregarCatalogosDeTraducao,
	idioma: IdiomaDaMensagem,
): Promise<CatalogosDeTraducao> {
	const { fonte } = dependencias;
	const pedidos = idioma === 'original' ? [] : [...PASTA_DO_CATALOGO_POR_FONTE];
	const carregados = await Promise.all(
		pedidos.map(async ([nome, pasta]) => ({ nome, resultado: await fonte.carregar(pasta, idioma) })),
	);

	carregados.forEach(({ nome, resultado }) => {
		registrarCarregamentoDoCatalogo(dependencias, nome, idioma, resultado);
	});

	return new Map(
		carregados.flatMap(({ nome, resultado }) =>
			listarValorDoResultado(resultado).map((catalogo): readonly [string, CatalogoDeTraducao] => [
				nome,
				catalogo,
			]),
		),
	);
}
