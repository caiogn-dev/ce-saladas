/**
 * Volta do Mercado Pago depois de pagar um link avulso (26/12): a tela mostrava
 * "Número do Pedido: #splink:1b649a39…" e o WhatsApp levava o mesmo código.
 */
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

const rota = vi.hoisted(() => ({ query: {}, isReady: true }));
vi.mock('next/router', () => ({ useRouter: () => rota }));
vi.mock('../../services/storeApi', () => ({
  getOrderByToken: vi.fn(),
  getOrderWhatsApp: vi.fn(),
}));

import PaymentSuccess from '../PaymentSuccess';

const linkDoWhatsApp = (container) =>
  decodeURIComponent(container.querySelector('a.whatsapp-button').getAttribute('href'));

describe('PaymentSuccess', () => {
  beforeEach(() => { sessionStorage.clear(); });

  it('link avulso: confirma o pagamento sem número nem promessa de pedido', async () => {
    rota.query = { external_reference: 'splink:1b649a39a1e7478f87bd1375b53bf1e9' };
    const { container } = render(<PaymentSuccess />);

    expect(await screen.findByText('Recebemos seu pagamento. Obrigado!')).toBeTruthy();
    expect(container.textContent).not.toContain('splink');
    expect(container.textContent).not.toMatch(/pedido/i);
    expect(linkDoWhatsApp(container)).toContain('Acabei de pagar pelo link');
    expect(linkDoWhatsApp(container)).not.toContain('splink');
  });

  it('o id interno do pedido também não aparece', async () => {
    rota.query = { order: 'ac83efdc-c91e-4a23-bafa-c88e6b514e3a' };
    const { container } = render(<PaymentSuccess />);

    expect(await screen.findByText('Seu pedido foi processado com sucesso.')).toBeTruthy();
    expect(container.textContent).not.toContain('ac83efdc');
    expect(linkDoWhatsApp(container)).not.toContain('ac83efdc');
  });

  it('pedido de verdade continua mostrando o número', async () => {
    rota.query = { order: 'CE-2608318490' };
    render(<PaymentSuccess />);

    expect(await screen.findByText('#CE-2608318490')).toBeTruthy();
  });
});
