import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { run, parseFrontMatter, countSentences, countWords } from './check-doc-frontmatter.mjs';

const VOCAB = `categories:
  - standard
  - concepts
  - cases
  - project
statuses:
  - draft
  - current
  - superseded
tools:
  - astro
domains:
  - privacy
  - property
methods:
  - conformance
  - versioning
  - testing
audiences:
  - implementers
anchors:
  - qsm
  - tss
synonyms:
  - a11y: accessibility
  - fai: qsm-fai
forbidden:
  - guide
  - spec
`;

const EXCERPT = 'This document covers privacy practice for property data. It defines a conformance method that implementers follow when they publish records, using versioning rules and tests. The result is that readers can tell which version to use and trust the record they find today.';

function fmBlock(o) {
  const lines = ['---'];
  for (const [k, v] of Object.entries(o)) lines.push(`${k}: ${v}`);
  lines.push('---', '', '# Body', '');
  return lines.join('\n');
}
const good = (over = {}) => fmBlock({
  title: 'A title', category: '[standard]', tags: '[privacy, conformance, qsm]', slug: 'good-doc',
  excerpt: `"${EXCERPT}"`, status: 'current', owner: 'caitlin', 'last-reviewed': '2026-01-02', ...over,
});

function makeRepo(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'docfm-'));
  const g = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...a], { cwd: dir, stdio: 'ignore' });
  g('init', '-q', '-b', 'main');
  fs.mkdirSync(path.join(dir, 'docs/taxonomy'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs/taxonomy/vocabulary.yaml'), VOCAB);
  for (const [p, c] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, p)), { recursive: true });
    fs.writeFileSync(path.join(dir, p), c);
  }
  g('add', '-A'); g('commit', '-q', '-m', 'init');
  return { dir, g };
}
const lint = (dir, ...args) => run(['--root', dir, ...args], dir);
const has = (r, re) => r.out.some((l) => re.test(l));

test('valid doc passes', () => {
  const { dir } = makeRepo({ 'docs/a.md': good() });
  const r = lint(dir);
  assert.equal(r.code, 0, r.out.join('\n'));
  assert.equal(r.checked, 1);
});

test('missing required keys', () => {
  const { dir } = makeRepo({ 'a.md': '---\ntitle: x\n---\n' });
  const r = lint(dir);
  assert.equal(r.code, 1);
  for (const k of ['category', 'tags', 'slug', 'status', 'owner']) assert.ok(has(r, new RegExp(`missing required key "${k}"`)), k);
});

test('current knowledge doc needs excerpt and last-reviewed; project does not', () => {
  const { dir } = makeRepo({
    'k.md': fmBlock({ title: 't', category: '[concepts]', tags: '[privacy, qsm]', slug: 'k-doc', status: 'current', owner: 'c' }),
    'p.md': fmBlock({ title: 't', category: '[project]', tags: '[privacy, qsm]', slug: 'p-doc', status: 'current', owner: 'c' }),
  });
  const r = lint(dir);
  assert.ok(has(r, /^k\.md: error: missing "excerpt"/));
  assert.ok(has(r, /^k\.md: error: missing "last-reviewed"/));
  assert.ok(!has(r, /^p\.md: error/));
});

test('category rules', () => {
  const { dir } = makeRepo({
    'a.md': good({ category: '[standard, concepts, cases]', slug: 'aa-aa' }),
    'b.md': good({ category: '[standard, standard]', slug: 'bb-bb' }),
    'c.md': good({ category: '[nope]', slug: 'cc-cc' }),
  });
  const r = lint(dir);
  assert.ok(has(r, /^a\.md: error: category has 3 values/));
  assert.ok(has(r, /^b\.md: error: category has duplicate/));
  assert.ok(has(r, /^c\.md: error: category "nope"/));
});

test('tag rules: count, synonym, forbidden, category name, unknown, duplicate, cases minimum', () => {
  const { dir } = makeRepo({
    'a.md': good({ tags: '[privacy]', slug: 'aa-aa' }),
    'b.md': good({ tags: '[privacy, a11y]', slug: 'bb-bb' }),
    'c.md': good({ tags: '[privacy, guide]', slug: 'cc-cc' }),
    'd.md': good({ tags: '[privacy, standard]', slug: 'dd-dd' }),
    'e.md': good({ tags: '[privacy, zzz]', slug: 'ee-ee' }),
    'f.md': good({ tags: '[privacy, privacy]', slug: 'ff-ff' }),
    'g.md': good({ category: '[cases]', tags: '[privacy, property, qsm, tss]', slug: 'gg-gg' }),
    'h.md': good({ tags: '[privacy, property, qsm, tss, astro, testing, versioning, conformance, implementers]', slug: 'hh-hh' }),
  });
  const r = lint(dir);
  assert.ok(has(r, /^a\.md: error: tags has 1 values; minimum is 2/));
  assert.ok(has(r, /^b\.md: error: tag "a11y" is a rejected synonym; use "accessibility"/));
  assert.ok(has(r, /^c\.md: error: tag "guide" names a format/));
  assert.ok(has(r, /^d\.md: error: tag "standard" duplicates a category/));
  assert.ok(has(r, /^e\.md: error: tag "zzz" is not in vocabulary/));
  assert.ok(has(r, /^f\.md: error: tags has duplicate/));
  assert.ok(has(r, /^g\.md: error: tags has 4 values; minimum is 5/));
  assert.ok(has(r, /^h\.md: error: tags has 9 values; maximum is 8/));
});

test('slug format and uniqueness reports both paths', () => {
  const { dir } = makeRepo({
    'a.md': good({ slug: 'One_word' }),
    'b.md': good({ slug: 'single' }),
    'c.md': good({ slug: 'a-b-c-d-e-f-g' }),
    'd.md': good({ slug: 'same-slug' }),
    'e.md': good({ slug: 'same-slug' }),
  });
  const r = lint(dir);
  assert.ok(has(r, /^a\.md: error: slug "One_word"/));
  assert.ok(has(r, /^b\.md: error: slug "single"/));
  assert.ok(has(r, /^c\.md: error: slug "a-b-c-d-e-f-g"/));
  assert.ok(has(r, /^e\.md: error: slug "same-slug" is also used by d\.md/));
});

test('status and last-reviewed', () => {
  const { dir } = makeRepo({
    'a.md': good({ status: 'final', slug: 'aa-aa' }),
    'b.md': good({ 'last-reviewed': '2026-13-45', slug: 'bb-bb' }),
    'c.md': good({ 'last-reviewed': '2999-01-01', slug: 'cc-cc' }),
    'd.md': good({ 'last-reviewed': 'yesterday', slug: 'dd-dd' }),
  });
  const r = lint(dir);
  assert.ok(has(r, /^a\.md: error: status "final"/));
  assert.ok(has(r, /^b\.md: error: last-reviewed "2026-13-45" is not a valid/));
  assert.ok(has(r, /^c\.md: error: last-reviewed "2999-01-01" is in the future/));
  assert.ok(has(r, /^d\.md: error: last-reviewed "yesterday"/));
});

test('excerpt word and sentence limits', () => {
  const { dir } = makeRepo({
    'a.md': good({ excerpt: '"Too short. Really."', slug: 'aa-aa' }),
    'b.md': good({ excerpt: `"${EXCERPT} One more. And another. Plus yet another sentence here."`, slug: 'bb-bb' }),
    'c.md': good({ excerpt: `"${Array(40).fill('word').join(' ')}"`, slug: 'cc-cc' }),
  });
  const r = lint(dir);
  assert.ok(has(r, /^a\.md: error: excerpt is 3 words/));
  assert.ok(has(r, /^b\.md: error: excerpt is 6 sentences; must be 2-3/));
  assert.ok(has(r, /^c\.md: error: excerpt is 0 sentences/));
});

test('sentence counting ignores version numbers and abbreviations', () => {
  assert.equal(countSentences('Version v1.3.0 ships today. It follows 2.0 rules, e.g. strict ones, i.e. all of them.'), 2);
  assert.equal(countSentences('One! Two? Three.'), 3);
  assert.equal(countWords('  a  b\nc '), 3);
});

test('superseded-by: required, resolved by slug, external reference left alone', () => {
  const sup = (o) => good({ status: 'superseded', ...o });
  const { dir } = makeRepo({
    'old1.md': sup({ slug: 'old-one' }),
    'old2.md': sup({ slug: 'old-two', 'superseded-by': 'new-doc' }),
    'old3.md': sup({ slug: 'old-three', 'superseded-by': 'missing-doc' }),
    'old4.md': sup({ slug: 'old-four', 'superseded-by': 'doi:10.5281/zenodo.1' }),
    'old5.md': sup({ slug: 'old-five', 'superseded-by': 'specs/new.md' }),
    'new.md': good({ slug: 'new-doc' }),
  });
  const r = lint(dir);
  assert.ok(has(r, /^old1\.md: error: status is superseded but "superseded-by" is missing/));
  assert.ok(!has(r, /^old2\.md/));
  assert.ok(has(r, /^old3\.md: error: superseded-by "missing-doc" does not match/));
  assert.ok(!has(r, /^old4\.md/));
  assert.ok(!has(r, /^old5\.md/));
});

test('superseded-by: commit refs, omission rule, unknown prefixes', () => {
  const sup = (o) => good({ status: 'superseded', ...o });
  const { dir, g } = makeRepo({ 'seed.md': 'x' });
  const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: dir, encoding: 'utf8' }).trim();
  fs.writeFileSync(path.join(dir, 'c1.md'), sup({ slug: 'c-one', 'superseded-by': `commit:${sha.slice(0, 10)}` }));
  fs.writeFileSync(path.join(dir, 'c2.md'), sup({ slug: 'c-two', 'superseded-by': 'commit:xyz1234' }));
  fs.writeFileSync(path.join(dir, 'c3.md'), sup({ slug: 'c-three', 'superseded-by': 'commit:deadbee' }));
  fs.writeFileSync(path.join(dir, 'c4.md'), sup({ slug: 'record-2026-01-02' }));
  fs.writeFileSync(path.join(dir, 'c5.md'), sup({ slug: 'record-undated' }));
  fs.writeFileSync(path.join(dir, 'c6.md'), sup({ slug: 'c-six', 'superseded-by': 'foo:bar' }));
  g('add', '-A'); g('commit', '-q', '-m', 'more');
  const r = lint(dir);
  assert.ok(!has(r, /^c1\.md/), r.out.join('\n'));
  assert.ok(has(r, /^c2\.md: error: .*not a valid commit reference/));
  assert.ok(has(r, /^c3\.md: error: .*does not exist/));
  assert.ok(!has(r, /^c4\.md/));
  assert.ok(has(r, /^c5\.md: error: status is superseded but "superseded-by" is missing/));
  assert.ok(has(r, /^c6\.md: error: .*unknown prefix/));
});

test('exempt files are never checked or warned', () => {
  const bad = '---\ntitle: x\n---\n';
  const { dir } = makeRepo({
    'README.md': bad, 'docs/agents.md': 'plain', 'CLAUDE.md': bad, 'Changelog.md': 'x', 'LICENSE-docs.md': 'x',
    'docs/generated/x.md': bad, 'private/x.md': bad, '.claude/x.md': bad, 'gen.md': '<!-- GENERATED by tool -->\n' + bad,
    'docs/CODE_OF_CONDUCT.md': 'x',
  });
  const r = lint(dir, '--all');
  assert.equal(r.code, 0, r.out.join('\n'));
  assert.equal(r.backlog, 0);
  assert.equal(r.checked, 0);
});

test('no-front-matter warnings: changed files by default, all with --all, errors with --strict', () => {
  const { dir, g } = makeRepo({ 'old.md': '# old\n' });
  g('checkout', '-q', '-b', 'feat');
  fs.writeFileSync(path.join(dir, 'new.md'), '# new\n');
  g('add', '-A'); g('commit', '-q', '-m', 'add');
  let r = lint(dir, '--base', 'main');
  assert.equal(r.code, 0);
  assert.ok(has(r, /^new\.md: warning: no front matter/));
  assert.ok(!has(r, /^old\.md/));
  r = lint(dir, '--base', 'main', '--all');
  assert.ok(has(r, /^old\.md: warning/));
  assert.ok(has(r, /backlog: 2 /));
  r = lint(dir, '--base', 'main', '--strict');
  assert.equal(r.code, 1);
  r = lint(dir, '--base', 'does-not-exist');
  assert.ok(!has(r, /^new\.md/), 'unresolvable base skips changed-file warning');
});

test('unknown key is a warning', () => {
  const { dir } = makeRepo({ 'a.md': good({ author: 'x' }) });
  const r = lint(dir);
  assert.equal(r.code, 0);
  assert.ok(has(r, /^a\.md: warning: unknown key "author"/));
});

test('parses block lists, folded scalars, quoted values and flow lists', () => {
  const text = `---
title: "Quoted: title"
category:
  - standard
tags: ['privacy', "qsm"]
excerpt: >-
  First line
  second line.
notes: |
  a
  b
status: current
---
body`;
  const { fm } = parseFrontMatter(text);
  assert.equal(fm.title, 'Quoted: title');
  assert.deepEqual(fm.category, ['standard']);
  assert.deepEqual(fm.tags, ['privacy', 'qsm']);
  assert.equal(fm.excerpt, 'First line second line.');
  assert.equal(fm.notes, 'a\nb');
  assert.equal(fm.status, 'current');
  assert.equal(parseFrontMatter('# no fm'), null);
  assert.ok(parseFrontMatter('---\ntitle: x\n').error);
});

test('block list and folded excerpt validate end to end', () => {
  const { dir } = makeRepo({
    'a.md': `---
title: T
category:
  - standard
tags:
  - privacy
  - qsm
slug: block-doc
excerpt: >-
  ${EXCERPT}
status: current
owner: caitlin
last-reviewed: 2026-01-02
---
`,
  });
  const r = lint(dir);
  assert.equal(r.code, 0, r.out.join('\n'));
});
