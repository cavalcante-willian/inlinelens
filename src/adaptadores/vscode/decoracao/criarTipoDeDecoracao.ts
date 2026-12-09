import { type TextEditorDecorationType, ThemeColor, window } from 'vscode';

import type { Severidade } from '@/dominio/diagnostico/Severidade';

import { IDS_DE_COR_DO_TEMA } from './IDS_DE_COR_DO_TEMA';

/**
 * Cria o tipo de decoração de uma severidade: a linha inteira realçada e a mensagem ao fim dela, nas cores do tema.
 *
 * Tudo o que não varia de problema para problema está aqui, no tipo, criado uma vez. As opções por instância só
 * carregam o texto e a margem, porque o editor cria um estilo para cada combinação distinta delas. O tipo criado não é
 * liberado sozinho: quem o cria é o dono, e responde por chamar `dispose`.
 *
 * @param severidade - a severidade que o tipo desenha
 * @returns o tipo de decoração, que o chamador passa a possuir
 */
export function criarTipoDeDecoracao(severidade: Severidade): TextEditorDecorationType {
	const cores = IDS_DE_COR_DO_TEMA[severidade];

	return window.createTextEditorDecorationType({
		isWholeLine: true,
		...(cores.fundo === undefined ? {} : { backgroundColor: new ThemeColor(cores.fundo) }),
		after: { color: new ThemeColor(cores.texto) },
	});
}
