/**
 * O catálogo de tradução de uma fonte e de um idioma não pôde ser usado: o arquivo não foi lido, ou o que ele traz não
 * tem o formato de um catálogo.
 *
 * Não é um defeito do usuário nem do código, e a extensão segue funcionando: a mensagem daquela fonte aparece no
 * idioma original. O chamador deve registrar o motivo, sem texto do arquivo, para quem diagnostica.
 */
export interface CatalogoDeTraducaoIndisponivel {
	readonly tipo: 'catalogoDeTraducaoIndisponivel';
	/** `naoLido` quando o arquivo não pôde ser lido, e `invalido` quando o conteúdo não é um catálogo. */
	readonly motivo: 'naoLido' | 'invalido';
}
