import { IDIOMAS_DA_MENSAGEM } from '@/dominio/configuracao/mensagem/IDIOMAS_DA_MENSAGEM';

/**
 * O texto para o usuário quando o idioma da mensagem não é um dos aceitos.
 *
 * Diz que o padrão foi usado e quais são os idiomas aceitos, que vêm da lista do domínio: um idioma novo aparece no
 * aviso sem mudar este texto. Não repete o valor escrito, que o usuário já viu ao digitá-lo.
 *
 * @returns a mensagem para mostrar ao usuário
 */
export function descreverIdiomaInvalido(): string {
	const aceitos = IDIOMAS_DA_MENSAGEM.map(idioma => `"${idioma}"`).join(', ');

	return `O idioma da mensagem é inválido e o padrão foi usado. Use um destes: ${aceitos}.`;
}
