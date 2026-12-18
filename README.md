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
  S[(rules/rules.json<br/>one source of truth)] --> V[tools/validate_rules.py<br/>tools/build.py]
  V -->|generated config| R[(Rules in the code)]
  R --> B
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
├── rules/rules.json          the rules sheet: the only place rules are edited
├── tools/validate_rules.py   Python: checks the sheet before it reaches the code
├── tools/build.py            Python: writes the sheet into the code (--check verifies it is in sync)
├── promo-logic.js            one pure function: diagnose(input, config)
├── index.html                the demo: one file, no network requests
├── promo-tests.js            17 behaviour checks (Node)
├── tests/test_rules.py       8 checks on the sheet and the build (Python)
└── docs/preview.png
```

## Why Python and JavaScript
The agent-facing page has to run anywhere with no server, so it is plain JavaScript. The rules change often and a wrong rule gives agents a wrong answer, so they live in one JSON sheet that Python validates and writes into the page. If the sheet and the code ever differ, the build check fails.

Things the validator catches: a country that is both active and removed, a 15% minimum that is easier than the 10% one, an exclusion missing from the bigger discount, a country with no display name, a zero or negative minimum.

## Quality
Run `npm test`: sheet validation, code in sync with the sheet, 8 Python checks and 17 behaviour checks, all passing.
- **Boundaries:** "over the minimum" means strictly over. Exactly at the minimum fails, one cent more passes.
- **Complete:** a test fails if any reason is missing its sentence, next step or source.
- **All reasons reported:** a case with several problems lists all of them.

## Limits
- Demo rules only, invented for this repository.
- The "manager switch" is an idea, saved in the browser only. A real one needs shared storage and access control.
- A short pilot, not a production tool.

## Part of a set
Three small tools built around the same idea, answers people can trust, with the source shown: [Apolo](https://github.com/marialu1/apolo) (decision guide), [Promo Checker](https://github.com/marialu1/promo-checker-demo) and [Reader](https://github.com/marialu1/reader-demo) (read-only side panel). More at [dominatedbycline.github.io](https://dominatedbycline.github.io) · [LinkedIn](https://www.linkedin.com/in/marialuismartins).

## License
MIT, see [LICENSE](LICENSE).
