import copy, json, subprocess, sys, unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
from validate_rules import validate  # noqa: E402

RULES = json.loads((ROOT / 'rules' / 'rules.json').read_text())


class Rules(unittest.TestCase):
    def test_current_rules_are_valid(self):
        self.assertEqual(validate(RULES), [])

    def test_code_is_in_sync_with_the_sheet(self):
        r = subprocess.run([sys.executable, str(ROOT / 'tools' / 'build.py'), '--check'], capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout)

    def test_bad_mode(self):
        r = copy.deepcopy(RULES); r['mode'] = 'maybe'
        self.assertTrue(any('mode' in e for e in validate(r)))

    def test_country_without_a_name(self):
        r = copy.deepcopy(RULES); r['countries']['WELCOME10']['XX'] = ['EUR', 50]
        self.assertTrue(any('XX' in e for e in validate(r)))

    def test_active_and_removed(self):
        r = copy.deepcopy(RULES); r['removed']['WELCOME10'].append('PT')
        self.assertTrue(any('both active and removed' in e for e in validate(r)))

    def test_bigger_discount_cannot_be_easier(self):
        r = copy.deepcopy(RULES); r['countries']['WELCOME15']['PT'][1] = 50
        self.assertTrue(any('higher than' in e for e in validate(r)))

    def test_bigger_discount_keeps_exclusions(self):
        r = copy.deepcopy(RULES); r['excluded']['WELCOME10']['brands'].append('Brand Omega')
        self.assertTrue(any('Brand Omega' in e for e in validate(r)))

    def test_negative_minimum(self):
        r = copy.deepcopy(RULES); r['countries']['WELCOME10']['PT'][1] = -5
        self.assertTrue(any('minimum' in e for e in validate(r)))


if __name__ == '__main__':
    unittest.main()
