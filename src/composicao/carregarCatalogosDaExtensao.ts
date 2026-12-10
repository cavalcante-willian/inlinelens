import { listarDocumentosVisiveis } from '@/adaptadores/vscode/visibilidade/listarDocumentosVisiveis';
import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';
import { carregarCatalogosDeTraducao } from '@/aplicacao/traducao/carregarCatalogosDeTraducao';

import type { DependenciasDeCarregarCatalogosDaExtensao } from './DependenciasDeCarregarCatalogosDaExtensao';
import { carregarCatalogosEmSegundoPlano } from './carregarCatalogosEmSegundoPlano';

/**
 * Inicia a carga dos catálogos de tradução do idioma configurado e, quando ela conclui, pede a primeira atualização
 * dos documentos já visíveis.
 *
 * A primeira atualização espera a carga para não desenhar a mensagem em inglês e logo depois em português. Ela passa
 * pelo atraso, como qualquer outra, e vale também quando a carga falha ou o idioma é `original`: sem catálogo, a
 * mensagem aparece como a fonte a publicou. Uma falha inesperada da carga vai ao log de erro, com a causa.
 *
 * @param dependencias - a configuração, o mapa de catálogos, a fonte, o atraso e o log
 * @returns o descartável que cancela o efeito da carga ainda pendente
 */
export function carregarCatalogosDaExtensao(dependencias: DependenciasDeCarregarCatalogosDaExtensao): Descartavel {
	const { carregada, catalogos, fonte, atraso, log } = dependencias;

	return carregarCatalogosEmSegundoPlano({
		carregar: () =>
			carregarCatalogosDeTraducao(
				{ fonte, registradorDeInfo: log.registradorDeInfo, registradorDeAviso: log.registradorDeAviso },
				carregada.configuracao.mensagem.idioma,
			),
		catalogos,
		aoConcluir: () => {
			atraso.estrategia.aoMudarDiagnosticos(listarDocumentosVisiveis(log.registradorDeAviso));
		},
		aoFalhar: causa => {
			log.registradorDeErro.erro('Falha ao carregar os catálogos de tradução', causa);
		},
	});
}
