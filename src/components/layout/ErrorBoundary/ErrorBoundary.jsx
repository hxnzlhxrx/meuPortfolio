import { Component } from 'react';
import i18n from '@/i18n';
import { contactChannels } from '@/data/contact.js';
import styles from './ErrorBoundary.module.css';

const email = contactChannels.find((channel) => channel.id === 'email');

/**
 * Red de seguridad (Nielsen #9: reconocer el error y recuperarse). Si un componente falla al
 * renderizar, en lugar de una página en blanco se muestra qué pasó, cómo resolverlo
 * (recargar) y una salida alternativa (escribir un email). Es un componente de clase porque
 * React solo captura errores de render con `getDerivedStateFromError`.
 */
export class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;

    const t = i18n.t.bind(i18n);
    return (
      <main className={styles.fallback} role="alert">
        <h1 className={styles.title}>{t('error.title')}</h1>
        <p className={styles.body}>{t('error.body')}</p>
        <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={() => window.location.reload()}>
            {t('error.reload')}
          </button>
          <a className={styles.secondary} href={email.href}>
            {t('error.contact')}
          </a>
        </div>
      </main>
    );
  }
}
