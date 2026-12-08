import type { LeitorDeOpcoes } from './LeitorDeOpcoes';
import type { Registro } from './Registro';
import { lerOpcaoOuPadrao } from './lerOpcaoOuPadrao';

/**
 * Cria o leitor das opções de um grupo, que monta o nome da opção para o erro (`grupo.chave`) a partir da própria
 * chave, para os dois nunca divergirem.
 *
 * @param grupo - o objeto do grupo, já lido
 * @param nomeDoGrupo - o nome do grupo, para o erro
 * @returns a função que lê uma opção do grupo; uma opção ausente cai no padrão sem erro, uma inválida cai com erro
 */
export function criarLeitorDeOpcoes(grupo: Registro, nomeDoGrupo: string): LeitorDeOpcoes {
	return (chave, leitor, padrao) =>
		lerOpcaoOuPadrao(grupo[chave], valor => leitor(valor, `${nomeDoGrupo}.${chave}`), padrao);
}
