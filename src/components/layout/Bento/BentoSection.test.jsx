import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BentoCell } from './BentoCell.jsx';
import { BentoSection } from './BentoSection.jsx';

function renderStack() {
  render(
    <BentoSection id="s" labelledBy="t">
      <BentoCell>uno</BentoCell>
      <BentoCell>dos</BentoCell>
      <BentoCell>tres</BentoCell>
    </BentoSection>,
  );
  return ['uno', 'dos', 'tres'].map((text) => screen.getByText(text).closest('[data-tone]'));
}

describe('BentoSection — mazo apilado (móvil)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('numera las cartas dentro de la sección (--stack-i)', () => {
    const cards = renderStack();
    expect(cards.map((card) => card.style.getPropertyValue('--stack-i'))).toEqual(['0', '1', '2']);
  });

  it('escribe el alto de cada carta (--cell-h) con ResizeObserver', () => {
    let notify;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback) {
          notify = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    const [first] = renderStack();
    notify([{ target: first, borderBoxSize: [{ blockSize: 812.4 }] }]);
    expect(first.style.getPropertyValue('--cell-h')).toBe('812px');
  });

  it('pasa ese alto a la carta siguiente (--prev-h) para que la tape entera', () => {
    let notify;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback) {
          notify = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    const [first, second, third] = renderStack();
    notify([
      { target: first, borderBoxSize: [{ blockSize: 1200 }] },
      { target: third, borderBoxSize: [{ blockSize: 300 }] },
    ]);
    expect(first.style.getPropertyValue('--prev-h')).toBe('');
    expect(second.style.getPropertyValue('--prev-h')).toBe('1200px');
    expect(third.style.getPropertyValue('--cell-h')).toBe('300px');
  });
});
