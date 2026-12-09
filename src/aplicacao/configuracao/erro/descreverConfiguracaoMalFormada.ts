/**
 * O texto para o usuário quando a configuração inteira não é um objeto.
 *
 * Diz o que aconteceu e o que a extensão fez: ignorou a configuração e usou os valores padrão. Não cita o que foi
 * recebido, que pode ser qualquer coisa.
 *
 * @returns a mensagem para mostrar ao usuário
 */
export function descreverConfiguracaoMalFormada(): string {
	return 'A configuração da extensão não é um objeto e foi ignorada; os valores padrão foram usados.';
}
