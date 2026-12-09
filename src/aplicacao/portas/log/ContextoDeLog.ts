/**
 * Os metadados de um registro de log: só valores primitivos, nunca texto de diagnóstico.
 *
 * O tipo é a primeira barreira de privacidade: aceita `string`, `number`, `boolean` e `undefined`, e não um objeto
 * qualquer, então um `Diagnostico` ou um documento inteiro não compila como contexto. A regra de conteúdo cobre o que
 * o tipo não alcança, como uma `string` com a mensagem do problema: contagens, nomes de opção e a variante de um erro
 * podem ir; o texto de um diagnóstico, o conteúdo de um documento e o valor bruto digitado pelo usuário nunca.
 */
export type ContextoDeLog = Readonly<Record<string, string | number | boolean | undefined>>;
