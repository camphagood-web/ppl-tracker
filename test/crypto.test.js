import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { sealJSON, openJSON, vaultId, VAULT_ITERATIONS } from '../src/crypto.js';
import { WATCH_VAULT } from '../src/vault.js';

test('seal/open round trip; wrong password and tampering are rejected', async () => {
  const data = [{ a: 1 }, { b: 'two' }];
  const v = await sealJSON('correct horse battery', data, { iterations: 1000 });
  assert.deepEqual(Object.keys(v).sort(), ['ct', 'iter', 'iv', 'kdf', 'salt', 'v']);
  assert.deepEqual(await openJSON('correct horse battery', v), data);
  await assert.rejects(openJSON('wrong password', v), /BAD_PASSWORD/);
  const tampered = { ...v, ct: v.ct.slice(0, -4) + (v.ct.endsWith('AAAA') ? 'BBBB' : 'AAAA') };
  await assert.rejects(openJSON('correct horse battery', tampered), /BAD_PASSWORD/);
  const v2 = await sealJSON('correct horse battery', data, { iterations: 1000 });
  assert.notEqual(v.salt, v2.salt);
  assert.notEqual(v.iv, v2.iv);
});

test('committed vault: strong KDF settings and no plaintext', () => {
  assert.equal(WATCH_VAULT.kdf, 'PBKDF2-SHA256');
  assert.equal(WATCH_VAULT.iter, VAULT_ITERATIONS);
  assert.ok(WATCH_VAULT.iter >= 200000);
  assert.equal(Buffer.from(WATCH_VAULT.salt, 'base64').length, 16);
  assert.equal(Buffer.from(WATCH_VAULT.iv, 'base64').length, 12);
  const src = readFileSync(new URL('../src/vault.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /kcal|durationMin|"date"/);
  assert.match(vaultId(WATCH_VAULT), /^1\.\d+\./);
});

const local = existsSync(new URL('../PASSWORD.txt', import.meta.url)) && existsSync(new URL('../private/watch-sessions.json', import.meta.url));
test('committed vault opens with PASSWORD.txt to the private Watch data (local only)', { skip: !local && 'needs PASSWORD.txt + private/' }, async () => {
  const password = readFileSync(new URL('../PASSWORD.txt', import.meta.url), 'utf8').trim();
  const expected = JSON.parse(readFileSync(new URL('../private/watch-sessions.json', import.meta.url), 'utf8'));
  const got = await openJSON(password, WATCH_VAULT);
  assert.equal(got.length, 7);
  assert.deepEqual(got, expected);
});
