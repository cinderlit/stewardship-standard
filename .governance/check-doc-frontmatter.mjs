#!/usr/bin/env node
/**
 * check-doc-frontmatter.mjs — lint document front matter against docs/taxonomy/vocabulary.yaml.
 *
 * The rules live in docs/taxonomy/taxonomy.md; the controlled vocabulary in vocabulary.yaml.
 * This script enforces them and nothing else. Zero dependencies (Node 18+, git on PATH).
 *
 * Usage:
 *   node check-doc-frontmatter.mjs [--all] [--strict] [--base <ref>] [--vocab <path>] [--root <dir>] [--json]
 *
 * Scope:
 *   default  every non-exempt .md that HAS front matter is checked (errors); non-exempt files
 *            changed since the merge-base with --base get a "no front matter" warning.
 *   --all    also warns for every non-exempt file lacking front matter, and prints the backlog.
 *   --strict warnings become errors.
 *
 * Exit 1 on any error (or any warning under --strict), else 0.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const KNOWN_KEYS = ['title', 'category', 'tags', 'slug', 'excerpt', 'status', 'owner', 'last-reviewed', 'superseded-by'];
const REQUIRED = ['title', 'category', 'tags', 'slug', 'status', 'owner'];
const EXEMPT_NAMES = new Set(['README', 'AGENTS', 'CLAUDE', 'CHANGELOG', 'CONTRIBUTING', 'GOVERNANCE', 'SECURITY', 'CITATION', 'CODE_OF_CONDUCT']);
const BUCKETS = ['tools', 'domains', 'methods', 'audiences', 'anchors'];
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+){1,5}$/;

// ---------- vocabulary ----------

export function parseVocab(text) {
  const vocab = {};
  let key = null;
  for (const raw of text.split(/\r?\n/)) {
    if (!raw.trim() || /^\s*#/.test(raw)) continue;
    const line = raw.replace(/\s+#.*$/, '');
    const top = line.match(/^([A-Za-z0-9_-]+):\s*$/);
    if (top) { key = top[1]; vocab[key] = key === 'synonyms' ? {} : []; continue; }
    const item = line.match(/^\s+-\s+(.*?)\s*$/);
    if (item && key) {
      if (key === 'synonyms') {
        const m = item[1].match(/^([^:]+):\s*(.+)$/);
        if (m) vocab.synonyms[m[1].trim()] = m[2].trim();
      } else vocab[key].push(item[1]);
    }
  }
  for (const k of ['categories', 'statuses', 'forbidden', ...BUCKETS]) vocab[k] ??= [];
  vocab.synonyms ??= {};
  return vocab;
}

// ---------- front matter ----------

const unquote = (s) => {
  s = s.trim();
  if (s.length >= 2 && ((s[0] === '"' && s.at(-1) === '"') || (s[0] === "'" && s.at(-1) === "'"))) return s.slice(1, -1);
  return s;
};

function splitFlow(inner) {
  const out = [];
  let cur = '', q = null;
  for (const ch of inner) {
    if (q) { cur += ch; if (ch === q) q = null; }
    else if (ch === '"' || ch === "'") { q = ch; cur += ch; }
    else if (ch === ',') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out.map(unquote).filter((s) => s !== '');
}

/** Returns null when the file has no front matter; { fm, error? } otherwise. */
export function parseFrontMatter(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
  if (lines[0] !== '---') return null;
  const end = lines.indexOf('---', 1);
  if (end === -1) return { fm: {}, error: 'front matter is not closed with a --- line' };
  const body = lines.slice(1, end);
  const fm = {};
  for (let i = 0; i < body.length; i++) {
    const line = body[i];
    if (!line.trim() || /^\s*#/.test(line)) continue;
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) continue;
    const [, key, rest] = m;
    const val = rest.replace(/\s+#.*$/, '').trim();
    if (/^[>|][+-]?$/.test(val)) {
      const parts = [];
      while (i + 1 < body.length && (/^\s+/.test(body[i + 1]) || !body[i + 1].trim())) parts.push(body[++i].trim());
      fm[key] = parts.filter(Boolean).join(val[0] === '|' ? '\n' : ' ');
    } else if (val === '') {
      const items = [];
      while (i + 1 < body.length && /^\s*-\s+/.test(body[i + 1])) items.push(unquote(body[++i].replace(/^\s*-\s+/, '')));
      fm[key] = items.length ? items : '';
    } else if (val.startsWith('[') && val.endsWith(']')) {
      fm[key] = splitFlow(val.slice(1, -1));
    } else {
      fm[key] = unquote(val);
    }
  }
  return { fm };
}

// ---------- excerpt ----------

export function countWords(s) { return s.split(/\s+/).filter(Boolean).length; }

export function countSentences(s) {
  const t = s
    .replace(/\bv?\d+(\.\d+)+/gi, (m) => m.replace(/\./g, '_'))
    .replace(/\b(e\.g|i\.e|etc|vs|approx|cf|incl)\./gi, (m) => m.replace(/\./g, '_'));
  return (t.match(/[.!?]+(?=\s|$)/g) || []).length;
}

// ---------- scope ----------

export function isExempt(relPath, text) {
  const segs = relPath.split('/');
  const base = segs.at(-1);
  const stem = base.replace(/\.md$/i, '').toUpperCase();
  if (EXEMPT_NAMES.has(stem) || stem.startsWith('LICENSE')) return true;
  if (segs.slice(0, -1).some((s) => s === 'generated' || s === 'private' || s === '.claude')) return true;
  const head = text.split(/\r?\n/).slice(0, 5).join('\n');
  return /<!--[^]*?GENERATED[^]*?-->/.test(head);
}

const git = (root, args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

function commitExists(root, sha) {
  try { execFileSync('git', ['cat-file', '-e', `${sha}^{commit}`], { cwd: root, stdio: 'ignore' }); return true; } catch { return false; }
}

function changedFiles(root, base) {
  const candidates = base ? [base] : ['origin/main', 'main'];
  for (const ref of candidates) {
    try {
      git(root, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]);
      const mb = git(root, ['merge-base', ref, 'HEAD']).trim();
      return new Set(git(root, ['diff', '--name-only', '--diff-filter=ACMR', mb]).split('\n').filter(Boolean));
    } catch { /* try next */ }
  }
  return null;
}

// ---------- checks ----------

function validDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s ? d : null;
}

const asArray = (v) => (Array.isArray(v) ? v : v === undefined || v === '' ? [] : [v]);

export function checkDoc(fm, vocab) {
  const errors = [], warnings = [];
  const e = (m) => errors.push(m), w = (m) => warnings.push(m);

  for (const k of Object.keys(fm)) if (!KNOWN_KEYS.includes(k)) w(`unknown key "${k}"`);
  for (const k of REQUIRED) {
    const v = fm[k];
    if (v === undefined || v === '' || (Array.isArray(v) && !v.length)) e(`missing required key "${k}"`);
  }

  const cats = asArray(fm.category);
  const knowledge = cats[0] !== 'project';
  if (fm.status === 'current' && knowledge) {
    for (const k of ['excerpt', 'last-reviewed']) if (!fm[k]) e(`missing "${k}" (required for current knowledge documents)`);
  }

  if (cats.length) {
    if (cats.length > 2) e(`category has ${cats.length} values; maximum is 2`);
    if (new Set(cats).size !== cats.length) e('category has duplicate values');
    for (const c of cats) if (!vocab.categories.includes(c)) e(`category "${c}" is not in vocabulary (${vocab.categories.join(', ')})`);
  }

  const tags = asArray(fm.tags);
  if (tags.length) {
    const min = cats.includes('cases') ? 5 : 2;
    if (tags.length < min) e(`tags has ${tags.length} values; minimum is ${min}${min === 5 ? ' for cases' : ''}`);
    if (tags.length > 8) e(`tags has ${tags.length} values; maximum is 8`);
    if (new Set(tags).size !== tags.length) e('tags has duplicate values');
    const known = new Set(BUCKETS.flatMap((b) => vocab[b]));
    for (const t of new Set(tags)) {
      if (Object.hasOwn(vocab.synonyms, t)) e(`tag "${t}" is a rejected synonym; use "${vocab.synonyms[t]}"`);
      else if (vocab.forbidden.includes(t)) e(`tag "${t}" names a format or container; tags describe content`);
      else if (vocab.categories.includes(t)) e(`tag "${t}" duplicates a category name`);
      else if (!known.has(t)) e(`tag "${t}" is not in vocabulary.yaml`);
    }
  }

  if (fm.slug && !SLUG_RE.test(fm.slug)) e(`slug "${fm.slug}" must be 2-6 lowercase words joined by hyphens`);
  if (fm.status && !vocab.statuses.includes(fm.status)) e(`status "${fm.status}" must be one of ${vocab.statuses.join(', ')}`);

  if (fm['last-reviewed']) {
    const d = validDate(fm['last-reviewed']);
    if (!d) e(`last-reviewed "${fm['last-reviewed']}" is not a valid YYYY-MM-DD date`);
    else if (d.getTime() > Date.now()) e(`last-reviewed "${fm['last-reviewed']}" is in the future`);
  }

  if (fm.excerpt) {
    const words = countWords(fm.excerpt), sents = countSentences(fm.excerpt);
    if (words < 35 || words > 60) e(`excerpt is ${words} words; must be 35-60`);
    if (sents < 2 || sents > 3) e(`excerpt is ${sents} sentences; must be 2-3`);
  }

  if (fm.status === 'superseded' && !fm['superseded-by'] && !/-\d{4}-\d{2}-\d{2}$/.test(String(fm.slug ?? ''))) {
    e('status is superseded but "superseded-by" is missing (only a slug ending in -yyyy-mm-dd may omit it)');
  }
  return { errors, warnings };
}

// ---------- main ----------

export function run(argv, cwd = process.cwd()) {
  const opt = { all: false, strict: false, json: false, base: null, vocab: null, root: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--all') opt.all = true;
    else if (a === '--strict') opt.strict = true;
    else if (a === '--json') opt.json = true;
    else if (a === '--base') opt.base = argv[++i];
    else if (a === '--vocab') opt.vocab = argv[++i];
    else if (a === '--root') opt.root = argv[++i];
    else return { code: 2, out: [`unknown argument: ${a}`] };
  }
  const root = path.resolve(opt.root ?? git(cwd, ['rev-parse', '--show-toplevel']).trim());
  const vocabPath = path.resolve(opt.vocab ?? path.join(root, 'docs/taxonomy/vocabulary.yaml'));
  if (!fs.existsSync(vocabPath)) return { code: 2, out: [`vocabulary not found: ${vocabPath}`] };
  const vocab = parseVocab(fs.readFileSync(vocabPath, 'utf8'));

  const files = git(root, ['ls-files', '*.md']).split('\n').filter(Boolean);
  const changed = changedFiles(root, opt.base);
  const findings = []; // {path, level, message}
  const add = (p, level, message) => findings.push({ path: p, level, message });
  const slugs = new Map(); // slug -> first path
  const docs = [];
  let backlog = 0, checked = 0;

  for (const rel of files) {
    const abs = path.join(root, rel);
    if (!fs.existsSync(abs)) continue;
    const text = fs.readFileSync(abs, 'utf8');
    if (isExempt(rel, text)) continue;
    const parsed = parseFrontMatter(text);
    if (!parsed) {
      backlog++;
      if (opt.all || changed?.has(rel)) add(rel, 'warning', 'no front matter');
      continue;
    }
    checked++;
    if (parsed.error) { add(rel, 'error', parsed.error); continue; }
    const { errors, warnings } = checkDoc(parsed.fm, vocab);
    errors.forEach((m) => add(rel, 'error', m));
    warnings.forEach((m) => add(rel, 'warning', m));
    const slug = parsed.fm.slug;
    if (slug) {
      if (slugs.has(slug)) add(rel, 'error', `slug "${slug}" is also used by ${slugs.get(slug)}`);
      else slugs.set(slug, rel);
    }
    docs.push({ rel, fm: parsed.fm });
  }

  for (const { rel, fm } of docs) {
    const sb = fm['superseded-by'];
    if (!sb || typeof sb !== 'string') continue;
    if (sb.includes('/')) continue; // external reference, not resolved
    if (sb.includes(':')) {
      const m = /^commit:(.*)$/.exec(sb);
      if (!m) add(rel, 'error', `superseded-by "${sb}" has an unknown prefix; use a slug, a path containing "/", or commit:<sha>`);
      else if (!/^[0-9a-f]{7,40}$/i.test(m[1])) add(rel, 'error', `superseded-by "${sb}" is not a valid commit reference (commit: plus 7-40 hex characters)`);
      else if (!commitExists(root, m[1])) add(rel, 'error', `superseded-by commit "${m[1]}" does not exist in this repository`);
    } else if (!slugs.has(sb)) {
      add(rel, 'error', `superseded-by "${sb}" does not match any document slug`);
    }
  }

  if (opt.strict) findings.forEach((f) => { if (f.level === 'warning') f.level = 'error'; });
  const nErr = findings.filter((f) => f.level === 'error').length;
  const nWarn = findings.length - nErr;
  const out = [];
  if (opt.json) {
    out.push(JSON.stringify({ checked, backlog, errors: nErr, warnings: nWarn, findings }, null, 2));
  } else {
    for (const f of findings) out.push(`${f.path}: ${f.level}: ${f.message}`);
    if (opt.all) out.push(`backlog: ${backlog} non-exempt file(s) without front matter`);
    out.push(`${checked} file(s) with front matter checked; ${nErr} error(s), ${nWarn} warning(s)`);
  }
  return { code: nErr ? 1 : 0, out, backlog, checked, errors: nErr, warnings: nWarn };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const r = run(process.argv.slice(2));
    console.log(r.out.join('\n'));
    process.exit(r.code);
  } catch (err) {
    console.error(`check-doc-frontmatter: ${err.message}`);
    process.exit(2);
  }
}
