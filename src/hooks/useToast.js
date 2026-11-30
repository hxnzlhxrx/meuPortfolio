import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Estado de un aviso breve (`<Toast>`): `notify(message)` lo muestra y lo oculta tras `ms`.
 * `seq` cambia con cada aviso para reiniciar la animación aunque el texto se repita.
 *
 * @param {number} [ms=2000]
 * @returns {[{ message: string, seq: number }, (message: string) => void]}
 */
export function useToast(ms = 2000) {
  const [toast, setToast] = useState({ message: '', seq: 0 });
  const timer = useRef(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const notify = useCallback(
    (message) => {
      setToast((prev) => ({ message, seq: prev.seq + 1 }));
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setToast((prev) => ({ ...prev, message: '' })), ms);
    },
    [ms],
  );

  return [toast, notify];
}
