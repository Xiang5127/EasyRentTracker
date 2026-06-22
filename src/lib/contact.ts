import { Alert, Linking } from 'react-native';

async function open(url: string, failMessage: string) {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('Could not open', failMessage);
  }
}

export function callPhone(raw: string) {
  const p = raw.replace(/[^\d+]/g, '');
  return open(`tel:${p}`, 'No phone app available.');
}

/** Best-effort international format; assumes Malaysia (60) for local 0-prefixed numbers. */
export function whatsappNumber(raw: string): string {
  let p = raw.replace(/\D/g, '');
  if (p.startsWith('0')) p = `60${p.slice(1)}`;
  return p;
}

export function openWhatsApp(raw: string) {
  return open(`https://wa.me/${whatsappNumber(raw)}`, 'Could not open WhatsApp.');
}

export function openFacebook(handleOrUrl: string) {
  const h = handleOrUrl.trim();
  const url = /^https?:\/\//i.test(h) ? h : `https://facebook.com/${h.replace(/^@/, '')}`;
  return open(url, 'Could not open Facebook.');
}
