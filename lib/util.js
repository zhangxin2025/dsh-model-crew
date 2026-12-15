/** Small shared helpers: filesystem persistence, ids, and sanitization. */
import { mkdirSync, readFileSync, writeFileSync, renameSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { randomUUID, randomBytes } from 'node:crypto';

/** Ensure a directory exists (recursive). */
export function ensureDir(dir) {
  mkdirSync(dir, { recursive: true });
}

/** Read and parse a JSON file; return undefined when missing. Throws on corrupt JSON. */
export function readJson(file) {
  if (!existsSync(file)) return undefined;
  const raw = readFileSync(file, 'utf8');
  if (raw.trim() === '') return undefined;
  return JSON.parse(raw);
}

/** Atomically write JSON (temp file + rename) so a crash never leaves a half file. */
export function writeJsonAtomic(file, value) {
  ensureDir(dirname(file));
  const tmp = `${file}.${randomBytes(6).toString('hex')}.tmp`;
  writeFileSync(tmp, JSON.stringify(value, null, 2) + '\n', 'utf8');
  try {
    renameSync(tmp, file);
  } catch (error) {
    try { rmSync(tmp, { force: true }); } catch { /* ignore */ }
    throw error;
  }
}

/** A short unique id with a prefix, e.g. run_3f9a... */
export function newId(prefix) {
  return `${prefix}_${randomUUID().replace(/-/g, '').slice(0, 16)}`;
}

/** Lowercase slug for profile ids: letters/digits/hyphen, starts with a letter. */
export function slugify(input, fallback = 'profile') {
  const slug = String(input ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  if (slug === '' ) return fallback;
  return /^[a-z]/.test(slug) ? slug : `p-${slug}`.slice(0, 40);
}

/**
 * Sanitize a task id into a valid subagent name:
 * 1-32 chars, lowercase letters/digits/hyphen, must start with a letter,
 * never the reserved root name 'lead'.
 */
export function agentName(input, fallback = 'task') {
  let name = slugify(input, fallback);
  if (name === 'lead') name = 'lead-x';
  return name.slice(0, 32);
}

/** Clamp a string to a max length, appending an ellipsis marker when cut. */
export function clampText(text, max) {
  const s = String(text ?? '');
  if (s.length <= max) return s;
  return s.slice(0, max) + ' …[truncated]';
}

/** Join a state root with relative parts. */
export function statePath(root, ...parts) {
  return join(root, ...parts);
}