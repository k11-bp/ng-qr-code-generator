export type ContentType = 'text' | 'wifi' | 'email' | 'phone' | 'sms' | 'vcard';
export type WifiSecurity = 'WPA' | 'WEP' | 'nopass';

export interface WifiFields {
  ssid: string;
  password: string;
  security: WifiSecurity;
  hidden: boolean;
}

export interface EmailFields {
  to: string;
  subject: string;
  body: string;
}

export interface SmsFields {
  number: string;
  message: string;
}

export interface VCardFields {
  firstName: string;
  lastName: string;
  organization: string;
  title: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  url: string;
}

/** Escape special characters in a WIFI: field (backslash, semicolon, comma, colon, quote). */
export function escapeWifiField(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/:/g, '\\:')
    .replace(/"/g, '\\"');
}

export function buildWifiPayload(fields: WifiFields): string {
  const ssid = escapeWifiField(fields.ssid);
  const hidden = fields.hidden ? 'true' : 'false';
  if (fields.security === 'nopass') {
    return `WIFI:T:nopass;S:${ssid};H:${hidden};;`;
  }
  const password = escapeWifiField(fields.password);
  return `WIFI:T:${fields.security};S:${ssid};P:${password};H:${hidden};;`;
}

export function buildMailtoPayload(fields: EmailFields): string {
  const params: string[] = [];
  if (fields.subject) {
    params.push(`subject=${encodeURIComponent(fields.subject)}`);
  }
  if (fields.body) {
    params.push(`body=${encodeURIComponent(fields.body)}`);
  }
  const query = params.length ? `?${params.join('&')}` : '';
  return `mailto:${fields.to}${query}`;
}

export function buildTelPayload(phone: string): string {
  return `tel:${phone.replace(/[\s()-]/g, '')}`;
}

export function buildSmsPayload(fields: SmsFields): string {
  const number = fields.number.replace(/[\s()-]/g, '');
  if (fields.message) {
    return `SMSTO:${number}:${fields.message}`;
  }
  return `SMSTO:${number}`;
}

/** Escape text for vCard 3.0 values. */
export function escapeVCardValue(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

export function buildVCardPayload(fields: VCardFields): string {
  const first = escapeVCardValue(fields.firstName);
  const last = escapeVCardValue(fields.lastName);
  const fn = [fields.firstName, fields.lastName].filter(Boolean).join(' ').trim();
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${last};${first};;;`,
    `FN:${escapeVCardValue(fn)}`,
  ];
  if (fields.organization) {
    lines.push(`ORG:${escapeVCardValue(fields.organization)}`);
  }
  if (fields.title) {
    lines.push(`TITLE:${escapeVCardValue(fields.title)}`);
  }
  if (fields.phone) {
    lines.push(`TEL;TYPE=CELL:${escapeVCardValue(fields.phone)}`);
  }
  if (fields.email) {
    lines.push(`EMAIL:${escapeVCardValue(fields.email)}`);
  }
  const adrParts = [
    '',
    '',
    escapeVCardValue(fields.street),
    escapeVCardValue(fields.city),
    escapeVCardValue(fields.region),
    escapeVCardValue(fields.postalCode),
    escapeVCardValue(fields.country),
  ];
  if (adrParts.some((part, i) => i >= 2 && part)) {
    lines.push(`ADR;TYPE=HOME:${adrParts.join(';')}`);
  }
  if (fields.url) {
    lines.push(`URL:${escapeVCardValue(fields.url)}`);
  }
  lines.push('END:VCARD');
  return lines.join('\n');
}

export interface ContentModel {
  type: ContentType;
  text: string;
  wifi: WifiFields;
  email: EmailFields;
  phone: string;
  sms: SmsFields;
  vcard: VCardFields;
}

export function emptyContentModel(): ContentModel {
  return {
    type: 'text',
    text: '',
    wifi: {ssid: '', password: '', security: 'WPA', hidden: false},
    email: {to: '', subject: '', body: ''},
    phone: '',
    sms: {number: '', message: ''},
    vcard: {
      firstName: '',
      lastName: '',
      organization: '',
      title: '',
      phone: '',
      email: '',
      street: '',
      city: '',
      region: '',
      postalCode: '',
      country: '',
      url: '',
    },
  };
}

export function buildPayload(model: ContentModel): string {
  switch (model.type) {
    case 'text':
      return model.text;
    case 'wifi':
      return model.wifi.ssid ? buildWifiPayload(model.wifi) : '';
    case 'email':
      return model.email.to ? buildMailtoPayload(model.email) : '';
    case 'phone':
      return model.phone.trim() ? buildTelPayload(model.phone) : '';
    case 'sms':
      return model.sms.number.trim() ? buildSmsPayload(model.sms) : '';
    case 'vcard':
      return (model.vcard.firstName || model.vcard.lastName || model.vcard.phone || model.vcard.email)
        ? buildVCardPayload(model.vcard)
        : '';
  }
}
