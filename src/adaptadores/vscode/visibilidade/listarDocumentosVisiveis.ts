import { window } from 'vscode';

import { listarDocumentosDoEvento } from '@/adaptadores/vscode/eventos/listarDocumentosDoEvento';
import type { RegistradorDeAviso } from '@/aplicacao/portas/log/RegistradorDeAviso';
import type { Documento } from '@/dominio/valor/Documento';

/**
 * Lista os documentos que os editores visíveis mostram agora.
 *
 * Um documento em duas divisões aparece duas vezes: quem usa a lista a funde, como funde os eventos de diagnóstico.
 * Um endereço que não vira documento é descartado e registrado, como no evento.
 *
 * @param registrador - onde registrar o endereço descartado
 * @returns os documentos dos editores visíveis, na ordem em que o editor os lista
 */
export function listarDocumentosVisiveis(registrador: RegistradorDeAviso): readonly Documento[] {
	return listarDocumentosDoEvento(
		registrador,
		window.visibleTextEditors.map(editor => editor.document.uri),
	);
}
