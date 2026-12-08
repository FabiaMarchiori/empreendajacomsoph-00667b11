#!/usr/bin/env python3
"""Manual, read-only verification of the pinned project skill payloads."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys

root = Path(__file__).resolve().parents[2]
manifest = json.loads((root / 'docs/design-skills/versions.lock.json').read_text())
for item in manifest['files']:
    path = root / item['path']
    if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != item['sha256']:
        raise SystemExit('Missing or changed skill resource: ' + item['path'])
for skill in manifest['skills']:
    text = (root / skill['path']).read_text()
    assert text.startswith('---\n') and '\nname: ' + skill['name'] + '\n' in text
    assert '\ndescription:' in text.split('---', 2)[1]
probe = subprocess.run([str(root / '.agents/skills/impeccable/scripts/impeccable'), 'engine-probe'], cwd=root, text=True, capture_output=True, check=True)
assert probe.stdout.strip() == 'impeccable-engine 0.1.35', probe.stdout
search = root / '.agents/skills/ui-ux-pro-max/scripts/search.py'
for args in [('focus contrast mobile', '--domain', 'ux'), ('keyboard navigation', '--stack', 'react')]:
    output = subprocess.run([sys.executable, str(search), *args, '--json'], cwd=root, text=True, capture_output=True, check=True)
    assert json.loads(output.stdout)['count'] > 0
assert json.loads((root / '.impeccable/config.json').read_text())['telemetry'] is False
assert not (root / '.codex/hooks.json').exists(), 'Review independently: Codex hook configuration exists.'
print('PASS: two valid skill entries, all pinned resources intact, engine 0.1.35, UX/React searches and telemetry disabled.')
print('Codex session catalog discovery is separate; reopen the project and check /skills.')
