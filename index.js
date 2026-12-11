'use strict';
/**
 * zatca-qr-tlv — encode and decode ZATCA (Saudi e-invoicing / FATOORA) QR codes.
 * Tags 1–5 (Phase 1), 6–9 (Phase 2). Zero dependencies. Works in Node and browsers.
 * MIT License — by the Rasyah team (https://rasyah.com).
 */
const TAGS = {
  1: 'sellerName', 2: 'vatNumber', 3: 'timestamp', 4: 'invoiceTotal', 5: 'vatTotal',
  6: 'invoiceHash', 7: 'signature', 8: 'publicKey', 9: 'zatcaStamp'
};
const TEXT_TAGS = new Set([1, 2, 3, 4, 5, 6, 7]);

function toBytes(b64) {
  if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(b64, 'base64'));
  const s = atob(b64); const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}
function toBase64(bytes) {
  if (typeof Buffer !== 'undefined') return Buffer.from(bytes).toString('base64');
  let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s);
}
const utf8 = new TextEncoder(); const utf8d = new TextDecoder();

/** Decode a Base64 ZATCA QR payload into { sellerName, vatNumber, ..., raw: [{tag,length,value}] }. */
function decode(base64) {
  const bytes = toBytes(String(base64).trim());
  const raw = []; const result = {};
  let i = 0;
  while (i < bytes.length) {
    if (i + 2 > bytes.length) throw new Error('Truncated TLV at byte ' + i);
    const tag = bytes[i]; let len = bytes[i + 1]; let head = 2;
    if (len === 0x81) { len = bytes[i + 2]; head = 3; }           // long-form length (1 byte)
    else if (len === 0x82) { len = (bytes[i + 2] << 8) | bytes[i + 3]; head = 4; } // (2 bytes)
    const start = i + head; const end = start + len;
    if (end > bytes.length) throw new Error('Tag ' + tag + ' length ' + len + ' exceeds payload');
    const valueBytes = bytes.slice(start, end);
    const value = TEXT_TAGS.has(tag) ? utf8d.decode(valueBytes) : toBase64(valueBytes);
    raw.push({ tag, length: len, value });
    if (TAGS[tag]) result[TAGS[tag]] = value;
    i = end;
  }
  result.raw = raw;
  result.phase = raw.some(t => t.tag >= 6) ? 2 : 1;
  return result;
}

/** Encode Phase 1 fields (tags 1–5) into a Base64 QR payload. */
function encode({ sellerName, vatNumber, timestamp, invoiceTotal, vatTotal }) {
  const fields = [sellerName, vatNumber, timestamp, invoiceTotal, vatTotal].map(v => utf8.encode(String(v)));
  const parts = [];
  fields.forEach((v, idx) => {
    if (v.length > 255) throw new Error('Tag ' + (idx + 1) + ' longer than 255 bytes');
    parts.push(idx + 1, v.length, ...v);
  });
  return toBase64(Uint8Array.from(parts));
}

/** Basic format check for a Saudi VAT number (15 digits, starts and ends with 3 — BR-KSA-40). */
function isValidVatNumberFormat(v) { return /^3\d{13}3$/.test(String(v)); }

module.exports = { decode, encode, isValidVatNumberFormat, TAGS };
