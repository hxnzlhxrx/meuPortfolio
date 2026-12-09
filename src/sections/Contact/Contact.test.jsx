import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import { Contact } from './Contact.jsx';

describe('Contact (heurísticas de Nielsen)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('#5/#1: "Copiar email" copia la dirección y lo confirma con un aviso', async () => {
    await i18n.changeLanguage('es');
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    render(<Contact />);

    await user.click(screen.getByRole('button', { name: 'Copiar email' }));

    expect(writeText).toHaveBeenCalledWith('hanzlhero@gmail.com');
    expect(await screen.findByRole('status')).toHaveTextContent('¡Email copiado!');
  });

  it('#9: si el portapapeles falla, el aviso muestra el email para copiarlo a mano', async () => {
    await i18n.changeLanguage('es');
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
    render(<Contact />);

    await user.click(screen.getByRole('button', { name: 'Copiar email' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      'No se pudo copiar: hanzlhero@gmail.com',
    );
  });

  it('#4: los enlaces externos lo anuncian y llevan ícono visible', async () => {
    await i18n.changeLanguage('es');
    render(<Contact />);
    const external = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('target') === '_blank');

    expect(external.length).toBeGreaterThan(0);
    for (const link of external) {
      expect(link).toHaveAccessibleName(/se abre en una pestaña nueva/);
      expect(link.querySelector('svg')).not.toBeNull();
    }
  });

  it('WhatsApp: abre wa.me con el número del teléfono y un primer mensaje ya escrito', async () => {
    await i18n.changeLanguage('es');
    render(<Contact />);
    const link = screen.getByRole('link', { name: /^Escríbeme por WhatsApp/ });
    const url = new URL(link.getAttribute('href'));
    expect(url.origin).toBe('https://wa.me');
    expect(url.pathname).toBe('/5521984188338');
    expect(url.searchParams.get('text')).toBe(
      'Hola, Hansel. Vi tu portafolio y quiero hablar de un proyecto.',
    );
    expect(link).toHaveAttribute('target', '_blank');
  });
});
