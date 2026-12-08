import type { ValoresDoModelo } from './ValoresDoModelo';
import { removerVariaveisAusentes } from './removerVariaveisAusentes';
import { substituirVariaveis } from './substituirVariaveis';

/**
 * Aplica um modelo de mensagem aos valores de um diagnóstico.
 *
 * Primeiro remove do modelo as variáveis sem valor (`removerVariaveisAusentes`), depois substitui as demais pelos
 * valores (`substituirVariaveis`). A ordem importa: removendo antes, só o que o usuário escreveu no modelo é removido,
 * e nunca um texto igual que venha dentro de uma mensagem.
 *
 * @param modelo - o texto do modelo, como o usuário o escreveu
 * @param valores - os valores a substituir
 * @returns o texto montado
 */
export function aplicarModelo(modelo: string, valores: ValoresDoModelo): string {
	return substituirVariaveis(removerVariaveisAusentes(modelo, valores), valores);
}
