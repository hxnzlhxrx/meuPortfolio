import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { SprayQuote } from './SprayQuote.jsx';
import { SPRAY_COLORS } from './sprayColors.js';

describe('SprayQuote', () => {
  it('es un botón cuyo nombre es la frase + la pista; el SVG es decorativo', () => {
    const { container } = render(
      <SprayQuote text="O futuro se programa hoje." hint="trocar cor" />,
    );
    expect(
      screen.getByRole('button', { name: 'O futuro se programa hoje. (trocar cor)' }),
    ).toBeInTheDocument();
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('cada pulsación alterna los colores de la paleta y vuelve al primero', async () => {
    const user = userEvent.setup();
    render(<SprayQuote text="El futuro se programa hoy." hint="cambiar color" />);
    const button = screen.getByRole('button');

    expect(button).toHaveAttribute('data-color', 'lime');
    for (const color of [...SPRAY_COLORS.slice(1), SPRAY_COLORS[0]]) {
      await user.click(button);
      expect(button).toHaveAttribute('data-color', color);
    }
  });

  it('sin IntersectionObserver (jsdom) la frase queda pintada desde el inicio', () => {
    render(<SprayQuote text="L'avenir se programme aujourd'hui." hint="changer la couleur" />);
    expect(screen.getByRole('button')).toHaveAttribute('data-drawn', 'true');
  });
});
