"""Checks on the rules sheet. Each check exists because a mistake here would
silently give agents a wrong answer."""
import json, sys
from pathlib import Path


def validate(r):
    e = []
    promos = r.get('promos', {})
    if r.get('mode') not in ('over', 'atleast'):
        e.append('mode must be "over" (strictly above the minimum) or "atleast"')
    for code, p in promos.items():
        if not isinstance(p.get('pct'), (int, float)) or not 0 < p['pct'] <= 100:
            e.append(f'{code}: pct must be between 0 and 100')
        if p.get('status') not in ('available', 'unavailable'):
            e.append(f'{code}: status must be available or unavailable')
        for section in ('countries', 'excluded'):
            if code not in r.get(section, {}):
                e.append(f'{code}: missing in "{section}"')
        for key in ('brands', 'categories', 'merchants'):
            if key not in r.get('excluded', {}).get(code, {}):
                e.append(f'{code}: excluded.{key} missing')
    for code, rows in r.get('countries', {}).items():
        if code not in promos:
            e.append(f'countries lists unknown promo {code}')
        for cc, row in rows.items():
            if cc not in r.get('countryNames', {}):
                e.append(f'{code}/{cc}: country has no name in countryNames')
            if not (isinstance(row, list) and len(row) == 2 and isinstance(row[1], (int, float)) and row[1] > 0):
                e.append(f'{code}/{cc}: expected [currency, minimum > 0]')
            elif cc in r.get('removed', {}).get(code, []):
                e.append(f'{code}/{cc}: a country cannot be both active and removed')
    for code, ccs in r.get('removed', {}).items():
        for cc in ccs:
            if cc not in r.get('countryNames', {}):
                e.append(f'{code}/{cc}: removed country has no name in countryNames')
    # a bigger discount must not be easier to get than a smaller one
    c = r.get('countries', {})
    if 'WELCOME10' in c and 'WELCOME15' in c:
        for cc, row in c['WELCOME15'].items():
            low = c['WELCOME10'].get(cc)
            if low and row[1] <= low[1]:
                e.append(f'{cc}: WELCOME15 minimum must be higher than WELCOME10')
        ex = r.get('excluded', {})
        for key in ('brands', 'categories', 'merchants'):
            missing = set(ex.get('WELCOME10', {}).get(key, [])) - set(ex.get('WELCOME15', {}).get(key, []))
            if missing:
                e.append(f'WELCOME15 must exclude everything WELCOME10 excludes ({key}: {sorted(missing)})')
    return e


if __name__ == '__main__':
    errs = validate(json.loads((Path(__file__).resolve().parent.parent / 'rules' / 'rules.json').read_text()))
    print('\n'.join(errs) or 'rules ok')
    sys.exit(1 if errs else 0)
