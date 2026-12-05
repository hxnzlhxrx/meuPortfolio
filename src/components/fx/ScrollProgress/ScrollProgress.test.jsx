import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ScrollProgress } from './ScrollProgress.jsx';

describe('ScrollProgress', () => {
  it('es decorativo: fuera del árbol de accesibilidad y con la pincelada roja', () => {
    const { container } = render(<ScrollProgress />);
    const track = container.firstElementChild;
    expect(track).toHaveAttribute('aria-hidden', 'true');
    expect(track).toHaveAttribute('data-pop', 'red');
    expect(track.querySelector('svg')).not.toHaveAttribute('data-animate');
  });
});
