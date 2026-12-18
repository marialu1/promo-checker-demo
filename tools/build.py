#!/usr/bin/env python3
"""Rules sheet -> code.

rules/rules.json is the single place where the rules live (the "sheet").
This script validates it, then writes it into the CFG block of promo-logic.js
and index.html. Run `python3 tools/build.py --check` in CI to make sure the
generated code is in sync with the sheet.
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
from validate_rules import validate  # noqa: E402

TARGETS = ['promo-logic.js', 'index.html']
BLOCK = re.compile(r"(  /\*CFG:begin[^\n]*\*/\n)(.*?)(  /\*CFG:end\*/\n)", re.S)


def render(rules):
    body = json.dumps(rules, indent=2, ensure_ascii=False).replace('\n', '\n  ')
    return '  var CFG = ' + body + ';\n'


def main(check):
    rules = json.loads((ROOT / 'rules' / 'rules.json').read_text())
    errors = validate(rules)
    if errors:
        print('rules.json has problems:')
        for e in errors:
            print(' -', e)
        return 1
    stale = []
    for name in TARGETS:
        path = ROOT / name
        text = path.read_text()
        new = BLOCK.sub(lambda m: m.group(1) + render(rules) + m.group(3), text)
        if new != text:
            stale.append(name)
            if not check:
                path.write_text(new)
    if check and stale:
        print('out of sync with rules/rules.json:', ', '.join(stale), '(run python3 tools/build.py)')
        return 1
    print('rules ok;', 'in sync' if check else 'written to ' + ', '.join(TARGETS))
    return 0


if __name__ == '__main__':
    sys.exit(main('--check' in sys.argv))
