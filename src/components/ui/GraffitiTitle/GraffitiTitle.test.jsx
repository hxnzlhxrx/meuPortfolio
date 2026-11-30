import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { buildExtrusion } from './extrusion.js';
import { GraffitiTitle } from './GraffitiTitle.jsx';

describe('GraffitiTitle', () => {
  it('expone el texto una sola vez como nombre accesible del heading', () => {
    render(<GraffitiTitle as="h1" lines={['Hansel', 'Hernandez']} size="xl" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Hansel Hernandez' })).toBeInTheDocument();
  });

  it('usa h2 por defecto y acepta children', () => {
    render(<GraffitiTitle>Projetos</GraffitiTitle>);
    expect(screen.getByRole('heading', { level: 2, name: 'Projetos' })).toBeInTheDocument();
  });

  it('aplica tamaño, color e inclinación', () => {
    render(
      <GraffitiTitle size="m" fill="accent" tilt={3}>
        Skill Wall
      </GraffitiTitle>,
    );
    const heading = screen.getByRole('heading');
    expect(heading).toHaveAttribute('data-size', 'm');
    expect(heading).toHaveAttribute('data-fill', 'accent');
    expect(heading.style.getPropertyValue('--title-tilt')).toBe('3deg');
  });

  it('genera N capas de extrusión + 3 de contorno/sombra', () => {
    expect(buildExtrusion(4).split('), ').length).toBe(4 + 3);
    expect(buildExtrusion(4)).toMatch(/var\(--title-drop\)$/);
  });
});
