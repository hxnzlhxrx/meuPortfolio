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
