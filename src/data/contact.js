/**
 * Canales de contacto públicos. Label traducible en `contact.channels.<id>.label` (F3).
 *
 * @typedef {{ id: string, href: string, value: string, external: boolean }} ContactChannel
 */

/** @type {ContactChannel[]} */
export const contactChannels = [
  { id: 'phone', href: 'tel:+5521984188338', value: '+55 21 98418-8338', external: false },
  {
    id: 'email',
    href: 'mailto:hanzlhero@gmail.com',
    value: 'hanzlhero@gmail.com',
    external: false,
  },
  {
    id: 'linkedin',
    href: 'https://www.linkedin.com/in/hansel-hernandez-34046a84/',
    value: 'Hansel Hernandez',
    external: true,
  },
  { id: 'github', href: 'https://github.com/hxnzlhxrx', value: 'hxnzlhxrx', external: true },
  {
    id: 'behance',
    href: 'https://www.behance.net/hanselhernandez5',
    value: 'Hansel Hernandez',
    external: true,
  },
];

const phone = contactChannels.find((channel) => channel.id === 'phone');
/** Número internacional sin `+` ni separadores, como lo pide wa.me (sale del teléfono). */
export const WHATSAPP_NUMBER = phone.href.replace(/\D/g, '');

/**
 * Enlace de WhatsApp (wa.me) con un primer mensaje ya escrito: en Brasil es el canal con el
 * que más clientes escriben. Fuera de `contactChannels` a propósito: no es un perfil público
 * (`sameAs` del JSON-LD) sino otra forma de escribir al mismo teléfono.
 *
 * @param {string} message Mensaje inicial, ya traducido.
 */
export function whatsappHref(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
