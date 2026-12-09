import { observarMudancaDeDiagnosticos } from '@/adaptadores/vscode/eventos/observarMudancaDeDiagnosticos';
import { listarDocumentosVisiveis } from '@/adaptadores/vscode/visibilidade/listarDocumentosVisiveis';
import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';

import { carregarConfiguracaoDaExtensao } from './carregarConfiguracaoDaExtensao';
import { criarAtrasoDaExtensao } from './criarAtrasoDaExtensao';
import { criarDecoracaoDaExtensao } from './criarDecoracaoDaExtensao';
import { criarLogDaExtensao } from './criarLogDaExtensao';
import { juntarDescartaveis } from './juntarDescartaveis';

/**
 * Monta a extensão: põe as partes na ordem em que dependem umas das outras, liga o observador dos diagnósticos ao
 * atraso e pede a primeira atualização dos documentos já visíveis.
 *
 * A primeira atualização existe porque os diagnósticos que já estão no editor quando a extensão ativa não geram
 * evento nenhum. Ela passa pelo atraso, como qualquer outra, e por isso só desenha depois da espera. A configuração é
 * lida uma vez, na montagem: o que muda depois dela pede uma nova montagem.
 *
 * @returns o descartável que desmonta tudo, na ordem inversa da montagem
 */
export function montarExtensao(): Descartavel {
	const log = criarLogDaExtensao();
	const carregada = carregarConfiguracaoDaExtensao(log);
	const decoracao = criarDecoracaoDaExtensao(log);
	const atraso = criarAtrasoDaExtensao(carregada, decoracao, log);
	const observador = observarMudancaDeDiagnosticos({
		estrategia: atraso.estrategia,
		registradorDeAviso: log.registradorDeAviso,
		registradorDeErro: log.registradorDeErro,
	});

	atraso.estrategia.aoMudarDiagnosticos(listarDocumentosVisiveis(log.registradorDeAviso));

	return juntarDescartaveis([log.descartavel, decoracao.descartavel, atraso.descartavel, observador]);
}
