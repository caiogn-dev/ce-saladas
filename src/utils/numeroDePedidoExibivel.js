/**
 * O que mostrar ao cliente como "número do pedido".
 *
 * A página de sucesso lê `?order=` da URL. Quando o cliente volta do Mercado
 * Pago, esse parâmetro é o **UUID interno** do pedido — a preference é criada
 * com `back_urls.success = /sucesso?order={order.id}`. Sem o token de acesso
 * (ele fica no sessionStorage da aba do checkout, que o redirect do gateway
 * perde), `orderDetails` não carrega e o UUID vazava para a tela e, pior, para
 * a mensagem pronta do WhatsApp:
 *
 *     Olá! Gostaria de confirmar meu pedido #ac83efdc-c91e-4a23-bafa-c88e6b514e3a.
 *
 * Foi assim que a Dênia mandou isso para a Cê Saladas em 31/08. Identificador
 * de banco não é número de pedido: o cliente não reconhece, a atendente não
 * acha, e o bot não casa.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Pagou por um link, e não por um pedido: a volta do Mercado Pago traz só a
 * etiqueta da cobrança (`splink:<hex>`, `carteira:…`). Número de pedido nunca
 * tem dois-pontos.
 */
export function ehPagamentoPorLink(valor) {
  return String(valor || '').includes(':');
}

export function ehIdentificadorInterno(valor) {
  return UUID.test(String(valor || '').trim()) || ehPagamentoPorLink(valor);
}

/**
 * Devolve o número de pedido apresentável, ou null quando só existe o UUID.
 * Quem chama decide o que fazer com o null — nunca exibir o UUID no lugar.
 */
export function numeroDePedidoExibivel(numeroReal, parametroDaUrl) {
  const real = String(numeroReal || '').trim();
  if (real && !ehIdentificadorInterno(real)) return real;
  const daUrl = String(parametroDaUrl || '').trim();
  if (daUrl && !ehIdentificadorInterno(daUrl)) return daUrl;
  return null;
}
