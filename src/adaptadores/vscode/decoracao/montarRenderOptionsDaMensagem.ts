import type { RenderOptionsDaMensagem } from './RenderOptionsDaMensagem';

/**
 * Monta as opções de instância que desenham a mensagem ao fim da linha.
 *
 * Só o texto é indispensável. A margem entra só quando existe, e é **omitida**, e não esvaziada, quando não: o editor
 * cria um estilo para cada combinação distinta de opções de instância, e um valor vazio ainda seria uma combinação.
 *
 * @param texto - a mensagem a mostrar
 * @param margem - a distância entre o fim da linha e a mensagem; ausente quando o padrão basta
 * @returns as opções da mensagem, com `margin` só quando há margem
 */
export function montarRenderOptionsDaMensagem(texto: string, margem: string | undefined): RenderOptionsDaMensagem {
	return { after: { contentText: texto, ...(margem === undefined ? {} : { margin: margem }) } };
}
