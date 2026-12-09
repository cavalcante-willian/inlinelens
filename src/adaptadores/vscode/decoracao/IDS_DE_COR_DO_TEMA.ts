import type { Severidade } from '@/dominio/diagnostico/Severidade';

/**
 * As cores do tema do editor que cada severidade usa: a do texto da mensagem e, quando existe, a do realce da linha.
 *
 * São identificadores de cor do próprio editor, e não valores fixos: o tema do usuário decide o que cada um é. A `dica`
 * não tem cor de realce, porque o editor não define uma. Os valores são provisórios: as cores próprias da extensão, e
 * a escolha do usuário, entram com o manifesto e com o arquivo de estilo.
 */
export const IDS_DE_COR_DO_TEMA: Readonly<Record<Severidade, { readonly texto: string; readonly fundo?: string }>> = {
	erro: { texto: 'editorError.foreground', fundo: 'editorError.background' },
	aviso: { texto: 'editorWarning.foreground', fundo: 'editorWarning.background' },
	informacao: { texto: 'editorInfo.foreground', fundo: 'editorInfo.background' },
	dica: { texto: 'editorHint.foreground' },
};
