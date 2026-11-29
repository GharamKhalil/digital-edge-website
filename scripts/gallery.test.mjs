// المرحلة 09: ترتيب الأعمال، وتجارب مضمنة آمنة من مصادر مسموحة فقط.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {loadTs} from './load-ts.mjs';

const display = loadTs(new URL('../lib/project-display.ts', import.meta.url));
const {safeStaticDemoSrc} = loadTs(new URL('../features/portfolio/demo-source.ts', import.meta.url));

const project = (id, extra) => ({id, slug: id, title: id, description: '', category: 'websites', kind: 'demo', cover: '', published: true, ...extra});

test('featured sort puts featured first, then the admin order, then the title', () => {
  const list = [project('c', {order: 2}), project('a', {featured: true, order: 5}), project('b', {order: 1}), project('d', {featured: true, order: 1})];
  assert.deepEqual(display.sortProjects(list, 'featured').map(item => item.id), ['d', 'a', 'b', 'c']);
});

test('latest sort orders by creation date, undated projects last, and never mutates the input', () => {
  const list = [project('old', {createdAt: '2025-01-01'}), project('none'), project('new', {createdAt: '2026-05-01'})];
  const copy = [...list];
  assert.deepEqual(display.sortProjects(list, 'latest').map(item => item.id), ['new', 'old', 'none']);
  assert.deepEqual(list, copy);
  assert.deepEqual(display.sortProjects(list, 'unknown').map(item => item.id), display.sortProjects(list, 'featured').map(item => item.id));
});

test('only local static demos under /static-demos/<slug>/index.html can be embedded', () => {
  assert.equal(safeStaticDemoSrc('/static-demos/jamalak-factory/index.html'), '/static-demos/jamalak-factory/index.html');
  for (const bad of ['https://evil.example/index.html', '//evil.example/static-demos/a/index.html', '/static-demos/../admin/index.html', 'javascript:alert(1)', '/static-demos/a/index.html?x=<script>', '/other/index.html', ''])
    assert.equal(safeStaticDemoSrc(bad), null, bad);
});

test('the demo iframe is sandboxed, without microphone access, and uses the allowlist', () => {
  const shell = fs.readFileSync('features/portfolio/DemoShell.tsx', 'utf8');
  assert.match(shell, /sandbox="allow-scripts allow-same-origin"/);
  assert.match(shell, /safeStaticDemoSrc/);
  assert.doesNotMatch(shell, /microphone/);
});

test('every registry demo source passes the allowlist', () => {
  const {portfolioProjects} = loadTs(new URL('../content/portfolio/projects.ts', import.meta.url));
  for (const item of portfolioProjects) if (item.demo?.kind === 'static') assert.ok(safeStaticDemoSrc(item.demo.src), item.slug);
});
