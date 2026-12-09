/**
 * A porta de onde vem a configuração do usuário, como o editor a entrega.
 *
 * O valor chega como `unknown`: o editor devolve o que está nas configurações com o tipo que quem chama diz que é, e
 * nada garante que seja o que se espera. Quem o valida é o domínio (`lerConfiguracaoDaExtensao`), e não o adaptador.
 * Leitura e escrita são portas separadas, porque mudam por motivos diferentes.
 */
export interface LeitorDeConfiguracao {
	/**
	 * Lê toda a configuração da extensão, já resolvida entre os escopos do editor.
	 *
	 * @returns o valor cru, ainda por validar
	 */
	ler(): unknown;
}
