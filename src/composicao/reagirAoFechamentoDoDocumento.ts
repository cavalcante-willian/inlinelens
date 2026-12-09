import { esquecerDecoracoesDoDocumento } from '@/aplicacao/atualizacao_decoracoes/esquecerDecoracoesDoDocumento';
import { esquecerLimiteDoDocumento } from '@/aplicacao/atualizacao_decoracoes/esquecerLimiteDoDocumento';
import type { Documento } from '@/dominio/valor/Documento';

import type { DependenciasDeReagirAoFechamento } from './DependenciasDeReagirAoFechamento';

/**
 * Reage ao fechamento de um documento: esquece o que foi desenhado e o limite de mensagens dele.
 *
 * Sem isso as duas memórias crescem a cada documento aberto na sessão. Esquecer o limite também faz o documento, ao
 * ser aberto de novo e passar do limite, ser registrado outra vez, como um documento novo. Não há o que limpar no
 * editor: um documento fechado não tem editor, e os tipos de decoração são liberados com o desenhista.
 *
 * @param dependencias - as duas memórias
 * @param documento - o documento fechado
 */
export function reagirAoFechamentoDoDocumento(
	dependencias: DependenciasDeReagirAoFechamento,
	documento: Documento,
): void {
	esquecerDecoracoesDoDocumento(dependencias.memoria, documento);
	esquecerLimiteDoDocumento(dependencias.memoriaDoLimite, documento);
}
