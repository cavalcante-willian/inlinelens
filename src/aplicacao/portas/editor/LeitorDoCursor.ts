import type { PosicaoDoCursor } from './PosicaoDoCursor';

/**
 * A porta que diz onde o cursor do usuário está.
 *
 * Existe para que o caso de uso que age sobre "o problema da linha do cursor" não saiba o que é um editor ativo: a
 * implementação lê do editor, e os testes entregam uma posição qualquer.
 */
export interface LeitorDoCursor {
	/**
	 * Lê a posição do cursor agora.
	 *
	 * @returns o documento e a linha do cursor, ou `undefined` quando não há editor de texto ativo
	 */
	ler(): PosicaoDoCursor | undefined;
}
