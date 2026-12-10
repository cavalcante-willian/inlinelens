import type { Uri } from 'vscode';

import { observarMudancaDeConfiguracao } from '@/adaptadores/vscode/eventos/observarMudancaDeConfiguracao';
import { criarFonteDeCatalogosDoEditor } from '@/adaptadores/vscode/traducao/criarFonteDeCatalogosDoEditor';
import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';
import { SerializadorDeOperacoes } from '@/aplicacao/concorrencia/SerializadorDeOperacoes';
import { FiltroDeAvisoRepetido } from '@/aplicacao/configuracao/FiltroDeAvisoRepetido';

import { NOME_DA_SECAO_DE_CONFIGURACAO } from './NOME_DA_SECAO_DE_CONFIGURACAO';
import { criarLogDaExtensao } from './criarLogDaExtensao';
import { criarReiniciavel } from './criarReiniciavel';
import { juntarDescartaveis } from './juntarDescartaveis';
import { montarAtualizacao } from './montarAtualizacao';

/**
 * Monta a extensão: cria o que vive o tempo todo, o log, o filtro de aviso e a fila das escritas, monta o que depende
 * da configuração e o monta de novo quando a configuração muda.
 *
 * O log, o filtro e a fila ficam fora do que é remontado: o canal de saída não pode ser recriado a cada mudança, o
 * filtro existe justamente para lembrar o aviso de uma montagem para a outra, e a fila deve ordenar as escritas pedidas
 * antes e depois de uma recarga. A fonte dos catálogos também, por não ter estado.
 *
 * @param raiz - a pasta da extensão, de onde os catálogos de tradução são lidos
 * @returns o descartável que desmonta tudo, na ordem inversa da montagem
 */
export function montarExtensao(raiz: Uri): Descartavel {
	const log = criarLogDaExtensao();
	const filtro = new FiltroDeAvisoRepetido();
	const serializador = new SerializadorDeOperacoes();
	const fonteDeCatalogos = criarFonteDeCatalogosDoEditor(raiz);
	const atualizacao = criarReiniciavel(() => montarAtualizacao(log, filtro, serializador, fonteDeCatalogos));
	const observador = observarMudancaDeConfiguracao({
		secao: NOME_DA_SECAO_DE_CONFIGURACAO,
		aoMudar: atualizacao.reiniciar,
		registradorDeErro: log.registradorDeErro,
	});

	return juntarDescartaveis([log.descartavel, atualizacao.descartavel, observador]);
}
