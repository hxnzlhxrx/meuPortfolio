import { useTranslation } from 'react-i18next';
import { useDeviceTilt } from '@/hooks/useDeviceTilt.js';
import { requestDeviceTilt } from '@/lib/deviceTilt.js';
import styles from './MotionPermission.module.css';

/**
 * Botón para activar el parallax por inclinación. Solo aparece cuando el sistema
 * exige permiso explícito (iOS) y aún no se ha concedido; en Android y escritorio
 * no se renderiza nada.
 */
export function MotionPermission() {
  const { t } = useTranslation();
  const status = useDeviceTilt();

  if (status !== 'needs-permission') return null;

  return (
    <button type="button" className={styles.button} onClick={requestDeviceTilt}>
      <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className={styles.icon}>
        <rect x="7" y="2" width="10" height="20" />
        <path d="M2 9l2 3-2 3M22 9l-2 3 2 3" />
      </svg>
      {t('motion.enable')}
    </button>
  );
}
