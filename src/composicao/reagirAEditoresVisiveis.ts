import { esquecerDecoracoesDoDocumento } from '@/aplicacao/atualizacao_decoracoes/esquecerDecoracoesDoDocumento';

import type { DependenciasDeReagirAEditoresVisiveis } from './DependenciasDeReagirAEditoresVisiveis';

/**
 * Reage à mudança dos editores visíveis: esquece o que foi desenhado e pede a atualização dos documentos visíveis.
 *
 * As decorações pertencem ao editor, e não ao documento. Um editor que aparece, que é dividido ou que volta depois de
 * fechado começa sem nenhuma, mas a memória diz que o documento já recebeu o conjunto atual, e o filtro de repetidas
 * não o desenharia de novo. Por isso a memória de todos os documentos é esquecida: os visíveis são desenhados outra
 * vez, e os que deixaram de estar visíveis são desenhados ao voltarem. O custo é reenviar o conjunto de cada documento
 * visível, que é pequeno.
 *
 * @param dependencias - a memória, a estratégia e a leitura dos documentos visíveis
 */
export function reagirAEditoresVisiveis(dependencias: DependenciasDeReagirAEditoresVisiveis): void {
	const { memoria, estrategia, listarDocumentosVisiveis } = dependencias;

	[...memoria.keys()].forEach(documento => {
		esquecerDecoracoesDoDocumento(memoria, documento);
	});
	estrategia.aoMudarDiagnosticos(listarDocumentosVisiveis());
}
