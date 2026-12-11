const assert = require('assert'); const q = require('./index');
const data = { sellerName: 'شركة المثال', vatNumber: '310122393500003', timestamp: '2027-02-01T10:30:00Z', invoiceTotal: '1150.00', vatTotal: '150.00' };
const b64 = q.encode(data); const d = q.decode(b64);
for (const k of Object.keys(data)) assert.strictEqual(d[k], data[k]);
assert.strictEqual(d.phase, 1);
assert.ok(q.isValidVatNumberFormat('310122393500003'));
assert.ok(!q.isValidVatNumberFormat('1010123456'));
console.log('ok', b64);
