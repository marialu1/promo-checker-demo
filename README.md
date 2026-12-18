# Promo checker (demo)

A short pilot: why didn't a welcome code apply to this order?

Pick the code, country, order history, channel, item and price. The tool checks **every** rule, names the main reason, lists any others, and gives a plain customer message, the next step and the source of the rule.

**Everything here is invented**: the store ("Maison Demo"), the codes, the countries and the rules. No real promotion or company data.

## Files
- `index.html`: the demo, one file, no network requests. Open it in a browser.
- `promo-logic.js`: the rules as one pure function, `diagnose(input, config)`.
- `promo-tests.js`: 17 checks (boundaries, every reason). Run: `node promo-tests.js`

## Limits
- Demo rules only.
- The "manager switch" is an idea, saved in the browser only. A real one needs shared storage and access control.
