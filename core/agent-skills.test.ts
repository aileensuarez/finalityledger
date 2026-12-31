import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

test('public skill index matches the published Markdown bytes', () => {
  const folder = 'public/.well-known/agent-skills/';
  const index = JSON.parse(readFileSync(folder + 'index.json', 'utf8'));
  assert.equal(index.$schema, 'https://schemas.agentskills.io/discovery/0.2.0/schema.json');
  assert.ok(index.skills.length);
  for (const skill of index.skills) {
    const path = skill.name + '/SKILL.md';
    const body = readFileSync(folder + path);
    assert.equal(skill.url, 'https://finalityledger.codigoai.dev/.well-known/agent-skills/' + path);
    assert.equal(skill.type, 'skill-md');
    assert.ok(body.toString().startsWith('---\nname: ' + skill.name + '\ndescription: ' + skill.description + '\n---\n'));
    assert.equal(skill.digest, 'sha256:' + createHash('sha256').update(body).digest('hex'));
  }
});
