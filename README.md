# Promo checker (demo)

**Why didn't this welcome code apply to this order?** A short pilot that answers the question agents get asked again and again, and shows its working.

![Promo checker: result screen](docs/preview.png)

**[Open the live demo](https://marialu1.github.io/promo-checker-demo/)** · everything in it is invented: the store ("Maison Demo"), the codes, the countries and the rules. No real promotion or company data.

## The problem
The answer depends on country, order history, channel, item, brand and price, and the rules sit in several places. Checking them by hand while a customer waits is slow and easy to get wrong.

## How it thinks
It does not stop at the first rule that fails. It checks **every** rule, then reports the main reason and the others.

```mermaid
flowchart LR
  A[Inputs<br/>code, country, history,<br/>channel, item, price] --> B[Evaluate every rule]
  R[(Rules sheet<br/>one source of truth)] --> B
  B --> C{Any reason?}
  C -- no --> D[Applies]
  C -- yes --> E[Main reason + other reasons]
  E --> F[Customer sentence<br/>next step<br/>source of the rule]
```

```text
diagnose(input, rules):
  reasons = []
  if code unknown            -> add wrong_code ; stop
  if promo switched off      -> add promo_off
  if country not listed      -> add country_removed OR country_none
  if not first order         -> add not_first_order
  if not placed on the app   -> add app_only
  if combined with an offer  -> add combined
  if merchant/brand/category excluded -> add each one
  if price is not strictly over the country minimum -> add below_min
  return { applies: reasons is empty, reasons }
```

Every reason carries three things: a plain sentence for the customer, the next step for the agent, and where the rule comes from.

## Structure
```text
promo-checker-demo/
├── index.html        the demo: one file, no network requests
├── promo-logic.js    the rules as one pure function: diagnose(input, config)
├── promo-tests.js    17 checks
└── docs/preview.png
```

## Quality
Run `node promo-tests.js` (17 checks, all pass).
- **Boundaries:** "over the minimum" means strictly over. Exactly at the minimum fails, one cent more passes.
- **Complete:** a test fails if any reason is missing its sentence, next step or source.
- **All reasons reported:** a case with several problems lists all of them.

## Limits
- Demo rules only, invented for this repository.
- The "manager switch" is an idea, saved in the browser only. A real one needs shared storage and access control.
- A short pilot, not a production tool.
