import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import i18n from '@/i18n';
import { ErrorBoundary } from './ErrorBoundary.jsx';

function Broken() {
  throw new Error('boom');
}

describe('ErrorBoundary (Nielsen #9)', () => {
  it('ante un error de render muestra qué pasó y cómo recuperarse, no una página en blanco', async () => {
    await i18n.changeLanguage('es');
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('heading', { name: 'Algo salió mal' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Recargar página' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Escribir un email' })).toHaveAttribute(
      'href',
      'mailto:hanzlhero@gmail.com',
    );
    spy.mockRestore();
  });

  it('sin errores renderiza a sus hijos', () => {
    render(
      <ErrorBoundary>
        <p>ok</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('ok')).toBeInTheDocument();
  });
});
