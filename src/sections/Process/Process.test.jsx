import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import { faqs, processSteps } from '@/data/services.js';
import { Process } from './Process.jsx';

describe('Process (cómo trabajamos)', () => {
  beforeEach(async () => {
    await act(() => i18n.changeLanguage('es'));
  });

  it('el proceso es una lista ordenada y cada paso dice qué recibe el cliente', () => {
    render(<Process />);
    expect(screen.getByRole('heading', { level: 2 })).toHaveAccessibleName('Así trabajamos');
    const steps = within(screen.getAllByRole('list')[0]).getAllByRole('listitem');
    expect(steps).toHaveLength(processSteps.length);
    expect(steps[0].closest('ol')).not.toBeNull();
    expect(within(steps[0]).getByRole('heading', { level: 3 })).toHaveTextContent('Conversamos');
  });

  it('"¿Por qué conmigo?" es un complemento nombrado', () => {
    render(<Process />);
    expect(screen.getByRole('complementary', { name: '¿Por qué conmigo?' })).toBeInTheDocument();
  });

  it('las preguntas frecuentes son <details> nativos que se abren y terminan en una acción', async () => {
    const user = userEvent.setup();
    const { container } = render(<Process />);
    const questions = container.querySelectorAll('details');
    expect(questions).toHaveLength(faqs.length);
    expect(questions[0]).not.toHaveAttribute('open');

    // <summary> nativo: enfocable y operable con teclado en el navegador sin JS propio
    await user.click(questions[0].querySelector('summary'));
    expect(questions[0]).toHaveAttribute('open');

    // Nunca un callejón sin salida: la sección cierra con un email para preguntar
    const ask = screen.getByRole('link', { name: 'Hacer una pregunta' });
    const url = new URL(ask.getAttribute('href'));
    expect(url.searchParams.get('subject')).toBe('Una pregunta sobre tus servicios');
  });
});
