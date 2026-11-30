import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '@/i18n';
import { MotionPermission } from '@/components/ui/MotionPermission/MotionPermission.jsx';
import { getDeviceTiltState, startDeviceTilt, stopDeviceTilt } from './deviceTilt.js';

function mockMobile(isMobile) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: isMobile, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  );
}

function tilt(beta, gamma) {
  const event = new Event('deviceorientation');
  Object.assign(event, { beta, gamma });
  window.dispatchEvent(event);
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
const rootVar = (name) => document.documentElement.style.getPropertyValue(name);

describe('deviceTilt — parallax por inclinación (solo móvil)', () => {
  afterEach(() => {
    stopDeviceTilt();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('en escritorio (o con movimiento reducido) no se activa', () => {
    mockMobile(false);
    vi.stubGlobal('DeviceOrientationEvent', class {});
    startDeviceTilt();
    expect(getDeviceTiltState()).toBe('unsupported');
  });

  it('en móvil (Android, sin permiso) convierte la inclinación en --gx/--gy relativos a la postura', async () => {
    mockMobile(true);
    vi.stubGlobal('DeviceOrientationEvent', class {});
    startDeviceTilt();
    expect(getDeviceTiltState()).toBe('waiting');

    tilt(45, 0); // postura inicial = cero
    await nextFrame();
    expect(getDeviceTiltState()).toBe('active');
    expect(rootVar('--gx')).toBe('0.000');

    tilt(45, 18); // inclinar a la derecha
    await nextFrame();
    expect(Number(rootVar('--gx'))).toBeGreaterThan(0.9);
    expect(Number(rootVar('--gy'))).toBeCloseTo(0, 1);

    tilt(45, 90); // se limita a ±1
    await nextFrame();
    expect(rootVar('--gx')).toBe('1.000');
  });

  it('en iOS muestra el botón de permiso y, al concederlo, deja de mostrarlo', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    mockMobile(true);
    const requestPermission = vi.fn().mockResolvedValue('granted');
    vi.stubGlobal(
      'DeviceOrientationEvent',
      class {
        static requestPermission = requestPermission;
      },
    );

    render(<MotionPermission />);
    act(() => {
      startDeviceTilt();
      vi.advanceTimersByTime(1000);
    });
    const button = screen.getByRole('button', { name: /3D/ });

    await act(async () => fireEvent.click(button));
    expect(requestPermission).toHaveBeenCalledOnce();
    expect(screen.queryByRole('button', { name: /3D/ })).toBeNull();
  });
});
