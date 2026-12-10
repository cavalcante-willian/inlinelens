import type { ConfiguracaoDaExtensao } from './ConfiguracaoDaExtensao';

/**
 * O valor padrão de toda opção da extensão.
 *
 * É a representação, em execução, das chaves e dos valores padrão que os tipos de configuração declaram (os tipos não
 * existem em execução). Serve de padrão para a leitura, e é o que o teste de coerência compara com o manifesto, para o
 * `package.json` e o código declararem as mesmas opções com os mesmos valores.
 */
export const CONFIGURACAO_PADRAO: ConfiguracaoDaExtensao = {
	mensagem: {
		modelo: '$mensagem',
		maximoDeCaracteres: 500,
		maximoDeMensagens: 1000,
		margem: '4ch',
		idioma: 'pt-br',
	},
	exclusao: {
		fontes: [],
		mensagens: [],
		expressoes: [],
		padroesDeArquivo: [],
	},
	atraso: {
		atrasoEmMs: 100,
	},
};
