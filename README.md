# zatca-qr-tlv

Encode and decode **ZATCA (Saudi e-invoicing / FATOORA) QR codes** in JavaScript. Zero dependencies, works in Node.js and the browser.

- Decodes all tags 1–9 (Phase 1 and Phase 2), including long-form TLV lengths used by signature and public-key tags.
- Encodes Phase 1 payloads (tags 1–5) with correct UTF-8 byte lengths, so Arabic seller names work.
- Simple VAT number format check (15 digits, starts and ends with 3).

```js
const { decode, encode } = require('zatca-qr-tlv');

const qr = encode({
  sellerName: 'شركة المثال',
  vatNumber: '310122393500003',
  timestamp: '2027-02-01T10:30:00Z',
  invoiceTotal: '1150.00',
  vatTotal: '150.00'
});

console.log(decode(qr));
// { sellerName: 'شركة المثال', vatNumber: '310122393500003', ..., phase: 1, raw: [...] }
```

| Tag | Field |
| --- | --- |
| 1 | Seller name |
| 2 | VAT registration number |
| 3 | Invoice timestamp (ISO 8601) |
| 4 | Invoice total (with VAT) |
| 5 | VAT total |
| 6 | Invoice hash (Phase 2) |
| 7 | ECDSA signature (Phase 2) |
| 8 | Public key (Phase 2) |
| 9 | ZATCA cryptographic stamp, simplified invoices (Phase 2) |

**Common pitfall:** the length byte must be the UTF-8 *byte* length, not the character count. Arabic names are 2 bytes per letter, so using `string.length` produces QR codes that scanners reject.

Phase 2 note: tags 6–9 are produced by your e-invoicing solution during signing; this library decodes them but does not sign invoices.

Want to inspect a QR without code? Try the free browser tool: **https://rasyah.com/zatca-qr-reader/** (runs locally, nothing is uploaded).

## License
MIT — by the [Rasyah](https://rasyah.com) team. Not affiliated with ZATCA.
