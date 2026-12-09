/**
 * Uma opção de configuração como o manifesto a declara: a chave sem a seção, o tipo, o padrão e, quando há, o mínimo.
 *
 * Os valores vêm de um arquivo JSON, então o tipo e o padrão são `unknown` até um teste os conferir.
 */
export interface OpcaoDoManifesto {
	/** A chave sem a seção, como `mensagem.modelo`: é a que o domínio lê. */
	readonly chave: string;
	/** O `type` declarado: `string`, `integer` ou `array`. */
	readonly tipo: unknown;
	/** O valor padrão declarado. */
	readonly padrao: unknown;
	/** O `minimum` declarado, só nas opções numéricas que o têm. */
	readonly minimo?: number;
	/** A descrição mostrada ao usuário, de `description` ou de `markdownDescription`; ausente se faltar. */
	readonly descricao?: string;
}
