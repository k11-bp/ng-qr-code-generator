import {
  buildMailtoPayload,
  buildPayload,
  buildSmsPayload,
  buildTelPayload,
  buildVCardPayload,
  buildWifiPayload,
  emptyContentModel,
  escapeVCardValue,
  escapeWifiField,
} from './qr-payload';

describe('QR content payloads', () => {
  it('escapes WIFI special characters', () => {
    expect(escapeWifiField('Net;work:1,2\\x"')).toBe('Net\\;work\\:1\\,2\\\\x\\"');
  });

  it('builds a WPA WIFI payload', () => {
    expect(buildWifiPayload({
      ssid: 'Cafe;WiFi',
      password: 'p:ass,word',
      security: 'WPA',
      hidden: false,
    })).toBe('WIFI:T:WPA;S:Cafe\\;WiFi;P:p\\:ass\\,word;H:false;;');
  });

  it('builds a hidden open WIFI payload without a password field', () => {
    expect(buildWifiPayload({
      ssid: 'Guest',
      password: 'ignored',
      security: 'nopass',
      hidden: true,
    })).toBe('WIFI:T:nopass;S:Guest;H:true;;');
  });

  it('builds a WEP WIFI payload', () => {
    expect(buildWifiPayload({
      ssid: 'OldNet',
      password: 'abcde',
      security: 'WEP',
      hidden: false,
    })).toBe('WIFI:T:WEP;S:OldNet;P:abcde;H:false;;');
  });

  it('builds a mailto payload with encoded subject and body', () => {
    expect(buildMailtoPayload({
      to: 'team@example.com',
      subject: 'Hello & hi',
      body: 'Line 1\nLine 2',
    })).toBe('mailto:team@example.com?subject=Hello%20%26%20hi&body=Line%201%0ALine%202');
  });

  it('builds a mailto payload without query when optional fields are empty', () => {
    expect(buildMailtoPayload({to: 'a@b.c', subject: '', body: ''})).toBe('mailto:a@b.c');
  });

  it('builds a tel payload without spaces or punctuation', () => {
    expect(buildTelPayload('+1 (555) 010-0100')).toBe('tel:+15550100100');
  });

  it('builds SMSTO payloads', () => {
    expect(buildSmsPayload({number: '555 0100', message: ''})).toBe('SMSTO:5550100');
    expect(buildSmsPayload({number: '+1-555-0100', message: 'See you; soon'}))
      .toBe('SMSTO:+15550100:See you; soon');
  });

  it('escapes vCard values and builds a contact card', () => {
    expect(escapeVCardValue('A;B,C\\D\nE')).toBe('A\\;B\\,C\\\\D\\nE');
    const card = buildVCardPayload({
      firstName: 'Ada',
      lastName: 'Lovelace',
      organization: 'Math, Inc.',
      title: 'Analyst',
      phone: '+15550100',
      email: 'ada@example.com',
      street: '1 Computation Way',
      city: 'London',
      region: '',
      postalCode: '',
      country: 'UK',
      url: 'https://example.com',
    });
    expect(card).toContain('BEGIN:VCARD');
    expect(card).toContain('VERSION:3.0');
    expect(card).toContain('N:Lovelace;Ada;;;');
    expect(card).toContain('FN:Ada Lovelace');
    expect(card).toContain('ORG:Math\\, Inc.');
    expect(card).toContain('TITLE:Analyst');
    expect(card).toContain('TEL;TYPE=CELL:+15550100');
    expect(card).toContain('EMAIL:ada@example.com');
    expect(card).toContain('ADR;TYPE=HOME:;;1 Computation Way;London;;;UK');
    expect(card).toContain('URL:https://example.com');
    expect(card).toContain('END:VCARD');
  });

  it('builds payloads from the content model for each type', () => {
    const model = emptyContentModel();
    model.text = 'https://k11.example/qr';
    expect(buildPayload(model)).toBe('https://k11.example/qr');

    model.type = 'wifi';
    model.wifi.ssid = 'Office';
    model.wifi.password = 'secret';
    expect(buildPayload(model)).toBe('WIFI:T:WPA;S:Office;P:secret;H:false;;');

    model.type = 'email';
    model.email.to = 'ops@example.com';
    expect(buildPayload(model)).toBe('mailto:ops@example.com');

    model.type = 'phone';
    model.phone = '555';
    expect(buildPayload(model)).toBe('tel:555');

    model.type = 'sms';
    model.sms.number = '555';
    model.sms.message = 'Hi';
    expect(buildPayload(model)).toBe('SMSTO:555:Hi');

    model.type = 'vcard';
    model.vcard.firstName = 'Ada';
    expect(buildPayload(model)).toContain('BEGIN:VCARD');
  });

  it('returns empty payloads when required fields are missing', () => {
    const model = emptyContentModel();
    model.type = 'wifi';
    expect(buildPayload(model)).toBe('');
    model.type = 'email';
    expect(buildPayload(model)).toBe('');
    model.type = 'phone';
    expect(buildPayload(model)).toBe('');
    model.type = 'sms';
    expect(buildPayload(model)).toBe('');
    model.type = 'vcard';
    expect(buildPayload(model)).toBe('');
  });
});
