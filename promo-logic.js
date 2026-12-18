/* Promo checker demo: pure rules. All data is fictional. Same pattern as a real rules sheet:
   the rules live in one data object (the "sheet"); the page only reflects it. */
(function (root) {
  'use strict';
  var CFG = {
    store: 'Maison Demo',
    mode: 'over', // "over" = strictly above the minimum, as the (fictional) terms say
    promos: {
      WELCOME10: { pct: 10, status: 'available', note: '' },
      WELCOME15: { pct: 15, status: 'available', note: '' }
    },
    countries: { // promo -> country -> currency and minimum per item
      WELCOME10: { PT: ['EUR', 100], DE: ['EUR', 100], FR: ['EUR', 100], UK: ['GBP', 90], US: ['USD', 110] },
      WELCOME15: { PT: ['EUR', 250], DE: ['EUR', 250], UK: ['GBP', 220], US: ['USD', 275] }
    },
    removed: { WELCOME10: ['BR'], WELCOME15: ['BR', 'FR'] }, // listed once, then removed
    excluded: {
      WELCOME10: { brands: ['Brand Alpha', 'Brand Beta'], categories: ['Gift cards'], merchants: ['Boutique X'] },
      WELCOME15: { brands: ['Brand Alpha', 'Brand Beta', 'Brand Gamma'], categories: ['Gift cards'], merchants: ['Boutique X'] }
    },
    countryNames: { PT: 'Portugal', DE: 'Germany', FR: 'France', UK: 'United Kingdom', US: 'United States', BR: 'Brazil', JP: 'Japan' }
  };

  // Each reason: a short label, what to tell the customer, what to do next, and where it comes from.
  var R = {
    wrong_code: { label: 'The code is not one of the two welcome codes', say: 'Thank you for your patience. The code you used is not one of our welcome codes, so it could not be applied. The valid codes are WELCOME10 and WELCOME15.', next: 'Offer to check the exact code the customer typed.', src: 'Terms: "Use code WELCOME10 or WELCOME15"' },
    promo_off: { label: 'The promotion is switched off right now', say: 'I am sorry for the inconvenience. This offer is paused at the moment, which is why the code did not apply.', next: 'Read the reason the manager left on the switch.', src: 'Switch sheet (promos)' },
    country_removed: { label: 'The country was removed from this promotion', say: 'I understand how frustrating this is. This offer used to include your country but no longer does, so I cannot apply it to your order.', next: 'Do not promise a return of the offer.', src: 'Rules sheet: countries (note "Removed")' },
    country_none: { label: 'The country is not part of this promotion', say: 'Thank you for checking. This offer is not available in your country, so the code could not be applied.', next: 'No further action on the code.', src: 'Rules sheet: countries' },
    not_first_order: { label: 'It is not the first order', say: 'I checked the order and this offer is only for a first order. Your account already has an earlier order, so it could not be applied.', next: 'Explain it kindly. Do not offer a manual discount.', src: 'Terms: once per customer, first order' },
    app_only: { label: 'The order was not placed on the app', say: 'This offer is only valid for orders placed on the app, and this order was placed on the website, which is why it did not apply.', next: 'Suggest the app for a future order.', src: 'Terms: app only' },
    combined: { label: 'Another offer was already applied', say: 'This offer cannot be combined with another one, and the order already had another offer applied.', next: 'Explain which one was applied, if the system shows it.', src: 'Terms: not combinable with another offer' },
    merchant_excluded: { label: 'The merchant is excluded', say: 'The item is sold by a partner boutique that is not part of this offer, so the code could not be applied to it.', next: 'Check the other items in the order.', src: 'Rules sheet: merchants' },
    brand_excluded: { label: 'The brand is excluded', say: 'This brand is not part of the offer, so the code could not be applied to it.', next: 'Check the other items in the order.', src: 'Rules sheet: brands' },
    category_excluded: { label: 'The category is excluded', say: 'This type of item is not included in the offer, so the code could not be applied to it.', next: 'Check the other items in the order.', src: 'Rules sheet: categories' },
    below_min: { label: 'The item is below the minimum for this country', say: 'The offer needs the item to be above a minimum price, and this item is below it, so the code could not be applied.', next: 'Tell the customer the minimum for their country.', src: 'Rules sheet: minimums' }
  };

  // input: {code, country, firstOrder, app, combined, brand, category, merchant, price}
  function diagnose(inp, cfg) {
    cfg = cfg || CFG;
    var out = [], p = cfg.promos[inp.code], list = cfg.countries[inp.code];
    function add(id, extra) { out.push(Object.assign({ id: id }, R[id], extra || {})); }
    if (!p) { add('wrong_code'); return { applies: false, reasons: out, promo: null }; }
    if (p.status !== 'available') add('promo_off', { detail: p.note || '' });
    var row = list && list[inp.country];
    if (!row) {
      if ((cfg.removed[inp.code] || []).indexOf(inp.country) > -1) add('country_removed'); else add('country_none');
    }
    if (!inp.firstOrder) add('not_first_order');
    if (!inp.app) add('app_only');
    if (inp.combined) add('combined');
    var ex = cfg.excluded[inp.code];
    if (ex.merchants.indexOf(inp.merchant) > -1) add('merchant_excluded');
    if (ex.brands.indexOf(inp.brand) > -1) add('brand_excluded');
    if (ex.categories.indexOf(inp.category) > -1) add('category_excluded');
    if (row) {
      var min = row[1], ok = cfg.mode === 'over' ? inp.price > min : inp.price >= min;
      if (!ok) add('below_min', { detail: 'Minimum in ' + row[0] + ': ' + min + ' (' + (cfg.mode === 'over' ? 'strictly over' : 'at least') + ')' });
    }
    return { applies: out.length === 0, reasons: out, promo: p };
  }
  var api = { CFG: CFG, REASONS: R, diagnose: diagnose };
  root.PromoLogic = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
