import { observarMudancaDeDiagnosticos } from '@/adaptadores/vscode/eventos/observarMudancaDeDiagnosticos';
import { listarDocumentosVisiveis } from '@/adaptadores/vscode/visibilidade/listarDocumentosVisiveis';
import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';
import type { FiltroDeAvisoRepetido } from '@/aplicacao/configuracao/FiltroDeAvisoRepetido';

import type { LogCriado } from './LogCriado';
import { carregarConfiguracaoDaExtensao } from './carregarConfiguracaoDaExtensao';
import { criarAtrasoDaExtensao } from './criarAtrasoDaExtensao';
import { criarDecoracaoDaExtensao } from './criarDecoracaoDaExtensao';
import { juntarDescartaveis } from './juntarDescartaveis';

/**
 * Monta o que depende da configuração: lê a configuração, cria o desenho e o atraso, liga o observador dos
 * diagnósticos ao atraso e pede a primeira atualização dos documentos já visíveis.
 *
 * A primeira atualização existe porque os diagnósticos que já estão no editor quando isto é montado não geram evento
 * nenhum. Ela passa pelo atraso, como qualquer outra, e por isso só desenha depois da espera. Montar de novo, depois de
 * a configuração mudar, refaz tudo com os valores novos, e o desenho começa do zero: o conjunto de decorações é novo, e
 * por isso todo documento visível é desenhado outra vez.
 *
 * @param log - onde registrar; vive mais que esta montagem
 * @param filtro - lembra o último aviso de configuração mostrado; vive mais que esta montagem, para o mesmo erro não
 *   ser avisado de novo a cada mudança de configuração
 * @returns o descartável que desmonta tudo, na ordem inversa da montagem
 */
export function montarAtualizacao(log: LogCriado, filtro: FiltroDeAvisoRepetido): Descartavel {
	const carregada = carregarConfiguracaoDaExtensao(log, filtro);
	const decoracao = criarDecoracaoDaExtensao(log);
	const atraso = criarAtrasoDaExtensao(carregada, decoracao, log);
	const observador = observarMudancaDeDiagnosticos({
		estrategia: atraso.estrategia,
		registradorDeAviso: log.registradorDeAviso,
		registradorDeErro: log.registradorDeErro,
	});

	atraso.estrategia.aoMudarDiagnosticos(listarDocumentosVisiveis(log.registradorDeAviso));

	return juntarDescartaveis([decoracao.descartavel, atraso.descartavel, observador]);
}
