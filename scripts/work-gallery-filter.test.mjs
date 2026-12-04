import assert from 'node:assert/strict';
import test from 'node:test';
import { loadTs } from './load-ts.mjs';

const { visibleWorkProjects, filterProjects, sortProjects } = loadTs(new URL('../lib/project-display.ts', import.meta.url));

test('work gallery excludes retired covers but preserves searchable published managed records', () => {
  const base = { slug: 'managed', title: 'نظام الإدارة', titleEn: 'Managed system', description: '', category: 'business-systems', kind: 'client', published: true };
  const old = { ...base, id: 'demo-system', cover: '/assets/systems.webp?v=2' };
  const managed = { ...base, id: 'demo-system', cover: '/media/managed.png', featured: true };
  const draft = { ...base, id: 'draft', cover: '/media/draft.png', published: false };
  const archived = { ...base, id: 'archived', cover: '/media/archived.png', archived: true };
  const visible = visibleWorkProjects([old, managed, draft, archived], ['/assets/systems.webp']);
  assert.deepEqual(visible, [managed]);
  assert.deepEqual(filterProjects(visible, 'business-systems', 'MANAGED'), [managed]);
  assert.deepEqual(filterProjects(visible, 'websites', 'MANAGED'), []);
  assert.deepEqual(sortProjects(visible, 'featured'), [managed]);
});
