'use strict';
// Run with: node --test
// The Linux top-bar icon's label and menu (tray.py), checked through Python. Skipped where Python's GObject bindings are missing.
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const py = (code) => spawnSync('python3', ['-c', `import sys\nsys.path.insert(0, ${JSON.stringify(path.join(__dirname, '..'))})\nimport tray\n${code}`],
  { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
const skip = py('').status !== 0 && 'python3 with gi not available';

test('the label is the active account and its session usage', { skip }, () => {
  const r = py(`
s = {'accounts': [{'name': 'work', 'active': True}, {'name': 'home'}], 'usage': {'work': {'session': {'pct': 42}}}}
assert tray.label_for(s) == 'work · 42%', tray.label_for(s)
assert tray.label_for({'accounts': [{'name': 'work', 'active': True}], 'usage': {'work': {'session': {'pct': 0}}}}) == 'work · 0%'
assert tray.label_for({'accounts': [{'name': 'work', 'active': True}], 'usage': {'work': {'error': 'x'}}}) == 'work'
assert tray.label_for({'accounts': []}) == 'claude-switch'
`);
  assert.equal(r.status, 0, r.stderr);
});

test('the menu marks the active account and types its properties', { skip }, () => {
  const r = py(`
s = {'accounts': [{'name': 'work', 'active': True}, {'name': 'home'}], 'usage': {'work': {'session': {'pct': 42}}}, 'autoSwitch': True}
m = dict(tray.items(s))
assert m[100]['label'] == 'work · 42%' and m[100]['toggle-state'] == 1 and m[101]['toggle-state'] == 0, m
assert m[2]['toggle-state'] == 1 and 4 in m
assert 99 in dict(tray.items({'accounts': []}))
p = tray.props({'enabled': False, 'toggle-state': 1, 'label': 'x'})
assert [p[k].get_type_string() for k in ('enabled', 'toggle-state', 'label')] == ['b', 'i', 's']
`);
  assert.equal(r.status, 0, r.stderr);
});
