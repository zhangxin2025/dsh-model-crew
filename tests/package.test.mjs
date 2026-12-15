/**
 * Package integrity tests: manifest/exports/files exist, no install hooks,
 * locale metadata parity, icon constraints, bundle patch wiring, and the
 * client module-load shape. Pure filesystem checks — no host imports.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(ROOT, rel), 'utf8');
const pkg = JSON.parse(read('package.json'));

test('manifest identity, license, module type and entry exist', () => {
  assert.equal(pkg.name, 'dsh-model-crew');
  assert.equal(pkg.license, 'MIT');
  assert.equal(pkg.type, 'module');
  assert.ok(pkg.version, 'version set');
  assert.ok(existsSync(join(ROOT, pkg.main)), `main ${pkg.main} exists`);
  assert.ok(pkg.engines?.node, 'node engine pinned');
});

test('no lifecycle install hooks (supply-chain safe)', () => {
  const scripts = pkg.scripts ?? {};
  for (const hook of ['preinstall', 'install', 'postinstall', 'prepare', 'prepublish', 'prepublishOnly']) {
    assert.equal(scripts[hook], undefined, `no ${hook} script`);
  }
});

test('every exports target and files[] entry exists on disk', () => {
  for (const [key, target] of Object.entries(pkg.exports ?? {})) {
    const rel = typeof target === 'string' ? target : target.default;
    assert.ok(typeof rel === 'string', `export ${key} resolves to a path`);
    assert.ok(existsSync(join(ROOT, rel)), `export ${key} -> ${rel} exists`);
  }
  for (const entry of pkg.files ?? []) {
    assert.ok(existsSync(join(ROOT, entry)), `files entry ${entry} exists`);
  }
  assert.ok(existsSync(join(ROOT, 'LICENSE')), 'LICENSE present');
});

test('bundle patch wires the plugin row and client injects required services', () => {
  assert.equal(pkg.dsh?.bundle?.patch, './cordis.patch.yml');
  const patch = read('cordis.patch.yml');
  assert.match(patch, /name:\s*'dsh-model-crew'/);
  assert.match(patch, /id:\s*model-crew/);
  assert.equal(pkg.dsh?.client?.platform, 'web');
  const inject = pkg.dsh?.client?.inject ?? [];
  assert.ok(inject.includes('@deepseek-ai/dsh-client-locale'));
  assert.ok(inject.includes('@deepseek-ai/dsh-client-ui-sidebar'));
  assert.ok(inject.includes('@deepseek-ai/dsh-client-ui-layout'));
});

test('locale metadata present with EN/ZH parity', () => {
  const en = JSON.parse(read('locale/en.json'));
  const zh = JSON.parse(read('locale/zh.json'));
  for (const dict of [en, zh]) {
    assert.ok(typeof dict.meta?.title === 'string' && dict.meta.title.length > 0);
    assert.ok(typeof dict.meta?.description === 'string' && dict.meta.description.length > 0);
  }
  assert.deepEqual(Object.keys(en).sort(), Object.keys(zh).sort(), 'same top-level locale keys');
});

test('icon meets the 36x36 self-contained SVG constraints', () => {
  const icon = read('icon.svg');
  assert.match(icon, /<svg[^>]*viewBox="0 0 36 36"/);
  assert.match(icon, /width="36"/);
  assert.match(icon, /height="36"/);
  for (const banned of ['<script', '<image', '<foreignObject', '<text', 'xlink:href', 'href="http', "href='http", 'url(http']) {
    assert.ok(!icon.includes(banned), `icon has no ${banned}`);
  }
  assert.match(icon, /xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, 'standard SVG namespace only');
});

test('client uses the native module loader and slots, no iframe', () => {
  const client = read('client.js');
  assert.match(client, /window\.__ModuleLoader__\.load/);
  assert.match(client, /id:\s*'dsh-model-crew'/);
  assert.match(client, /require\('react'\)/);
  assert.match(client, /sidebar\.panellist/);
  assert.match(client, /name:\s*'main'/);
  assert.ok(!client.includes('<iframe'), 'no iframe');
  assert.ok(!client.includes('dsh-client-ui-primitives'), 'no primitives import');
});

test('host entry exports apply/Config/name/inject', () => {
  const index = read('lib/index.js');
  assert.match(index, /export function apply/);
  assert.match(index, /export const Config/);
  assert.match(index, /export const name/);
  assert.match(index, /export const inject/);
});