/** Um comando que o manifesto declara em `contributes.commands`, como o arquivo o escreve. */
export interface ComandoDoManifesto {
	/** O identificador do comando, o mesmo que o código registra. */
	readonly comando: string;
	/** O título que o usuário lê na paleta de comandos; ausente se faltar. */
	readonly titulo?: string;
	/** A categoria que a paleta mostra antes do título; ausente se faltar. */
	readonly categoria?: string;
}
