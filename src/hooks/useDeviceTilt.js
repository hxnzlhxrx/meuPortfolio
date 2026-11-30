import { useSyncExternalStore } from 'react';
import { getDeviceTiltState, subscribeDeviceTilt } from '@/lib/deviceTilt.js';

/**
 * Estado del parallax por inclinación del móvil (ver `src/lib/deviceTilt.js`).
 * @returns {'idle'|'unsupported'|'waiting'|'active'|'needs-permission'|'denied'}
 */
export function useDeviceTilt() {
  return useSyncExternalStore(subscribeDeviceTilt, getDeviceTiltState, () => 'idle');
}
