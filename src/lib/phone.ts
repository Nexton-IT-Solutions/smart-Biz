// accepts 0244123456, 233244123456 or +233244123456
const GHANA_PHONE = /^(?:\+233|233|0)[235]\d{8}$/;

// people type numbers with spaces and dashes
export function cleanPhone(value: string) {
  return value.replace(/[\s()-]/g, '');
}

export function isGhanaPhone(value: string) {
  return GHANA_PHONE.test(cleanPhone(value));
}

// a wa.me link: Ghana numbers become 233…, text is prefilled when given
export function whatsappLink(phone: string, message?: string) {
  const cleaned = cleanPhone(phone).replace(/^\+/, '');
  const international = cleaned.startsWith('0') ? `233${cleaned.slice(1)}` : cleaned;
  const link = `https://wa.me/${international}`;

  return message ? `${link}?text=${encodeURIComponent(message)}` : link;
}
