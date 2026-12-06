import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import '@/i18n';
import { DevTag } from './DevTag.jsx';

describe('DevTag', () => {
  it('enlaza al Linktree en una pestaña nueva con nombre accesible traducido', () => {
    render(<DevTag />);
    const link = screen.getByRole('link', { name: /gishikoDev — Linktree/ });
    expect(link).toHaveAttribute('href', 'https://linktr.ee/gishikoDev');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'me noopener noreferrer');
    expect(link.getAttribute('aria-label')).not.toContain('a11y.');
    expect(link).toHaveTextContent('</gishikoDev_>')
    expect(link).not.toHaveTextContent('©');
    expect(link.querySelector('svg')).toBeNull();;
  });

  it('halo y ondas son decorativos', () => {
    const { container } = render(<DevTag />);
    const hidden = container.querySelectorAll('[aria-hidden="true"]');
    expect(hidden).toHaveLength(2); // halo y ondas
  });
});
