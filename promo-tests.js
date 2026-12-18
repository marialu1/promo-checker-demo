const L = require('./promo-logic.js');
const base = { code: 'WELCOME10', country: 'PT', firstOrder: true, app: true, combined: false, brand: 'Brand Delta', category: 'Clothing', merchant: 'Maison Demo', price: 150 };
const T = [
  ['clean order applies', {}, []],
  ['unknown code', { code: 'SOMETHING' }, ['wrong_code']],
  ['country removed', { country: 'BR' }, ['country_removed']],
  ['country never listed', { country: 'JP' }, ['country_none']],
  ['not first order', { firstOrder: false }, ['not_first_order']],
  ['website, not app', { app: false }, ['app_only']],
  ['combined with another offer', { combined: true }, ['combined']],
  ['excluded merchant', { merchant: 'Boutique X' }, ['merchant_excluded']],
  ['excluded brand', { brand: 'Brand Alpha' }, ['brand_excluded']],
  ['excluded category', { category: 'Gift cards' }, ['category_excluded']],
  ['exactly at the minimum is NOT over', { price: 100 }, ['below_min']],
  ['one cent over the minimum applies', { price: 100.01 }, []],
  ['WELCOME15 higher minimum', { code: 'WELCOME15', price: 200 }, ['below_min']],
  ['WELCOME15 not in France (removed)', { code: 'WELCOME15', country: 'FR', price: 300 }, ['country_removed']],
  ['WELCOME15 extra excluded brand', { code: 'WELCOME15', brand: 'Brand Gamma', price: 300 }, ['brand_excluded']],
  ['several reasons are all reported', { app: false, firstOrder: false, brand: 'Brand Beta' }, ['not_first_order', 'app_only', 'brand_excluded']]
];
let fail = 0;
T.forEach(([name, patch, want]) => {
  const got = L.diagnose(Object.assign({}, base, patch)).reasons.map(r => r.id);
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) fail++;
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  got ' + JSON.stringify(got) + ' want ' + JSON.stringify(want)));
});
// switch off
const cfg = JSON.parse(JSON.stringify(L.CFG)); cfg.promos.WELCOME10.status = 'unavailable'; cfg.promos.WELCOME10.note = 'paused until the sale ends';
const sw = L.diagnose(base, cfg).reasons.map(r => r.id);
const ok = JSON.stringify(sw) === JSON.stringify(['promo_off']); if (!ok) fail++;
console.log((ok ? 'PASS ' : 'FAIL ') + 'manager switch off');
// every reason has a customer sentence, a next step and a source
Object.keys(L.REASONS).forEach(k => { const r = L.REASONS[k]; const good = r.say && r.next && r.src && !/[\u{1F300}-\u{1FAFF}]/u.test(r.say); if (!good) { fail++; console.log('FAIL reason incomplete: ' + k); } });
console.log(fail ? fail + ' FAILED' : 'ALL PASSED');
process.exit(fail ? 1 : 0);
