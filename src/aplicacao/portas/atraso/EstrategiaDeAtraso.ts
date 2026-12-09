import type { Documento } from '@/dominio/valor/Documento';

/**
 * A porta que decide quando uma atualização de decorações acontece, depois que os diagnósticos mudam.
 *
 * É a única parte com tempo: a fusão no mesmo ciclo, o `debounce` e o `throttle` são implementações desta mesma
 * interface, e a composição escolhe uma só vez qual usar. O observador do editor só traduz o evento e a chama; o
 * cálculo e o desenho vêm depois, quando a estratégia decidir.
 */
export interface EstrategiaDeAtraso {
	/**
	 * Avisa que os diagnósticos destes documentos mudaram e agenda a atualização.
	 *
	 * @param documentos - os documentos afetados; vários avisos no mesmo instante se fundem
	 */
	aoMudarDiagnosticos(documentos: readonly Documento[]): void;
}
