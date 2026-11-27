// ترحيل محلي لمعرّفات الخدمات القديمة في D1 إلى معرّفات الخدمات الثماني (المرحلة 02).
// - محلي فقط: يرفض --remote. ترحيل الإنتاج يتطلب موافقة المالكة ونسخة احتياطية أولًا، ويُنفذ يدويًا وفق docs/SERVICE-MIGRATION-MAP.md.
// - التشغيل الافتراضي معاينة (dry run) تطبع الأعداد وSQL دون تعديل. للتطبيق: node scripts/migrate-service-ids.mjs --apply
// - غير ضروري لعمل الموقع: القراءة تطبّع المعرّفات القديمة أصلًا (normalizeServiceId)؛ هذا يوحّد البيانات المخزنة فقط.
// - --persist-to=<dir> لتجربة الترحيل على قاعدة محلية معزولة (الافتراضي .wrangler/state).
// - السجلات المصنفة تحت "maintenance" لا مقابل واحدًا لها؛ تُعرض للمراجعة ولا تُغيَّر.
import {execFileSync} from 'node:child_process';
import {loadTs} from './load-ts.mjs';

const args = new Set(process.argv.slice(2));
if ([...args].some(arg => arg.startsWith('--remote') || arg === '--env')) {
  console.error('Refused: this script only migrates the local D1 database. Production needs owner approval and a backup first.');
  process.exit(2);
}
const apply = args.has('--apply');
const persistTo = [...args].find(arg => arg.startsWith('--persist-to='))?.slice('--persist-to='.length) || '.wrangler/state';
const {legacyServiceTargets} = loadTs(new URL('../content/catalog/legacy.ts', import.meta.url));

const quote = value => `'${String(value).replaceAll("'", "''")}'`;
const mapped = Object.entries(legacyServiceTargets).filter(([, target]) => target.service);
const unmapped = Object.entries(legacyServiceTargets).filter(([, target]) => !target.service).map(([slug]) => slug);
const wrangler = ['node_modules/wrangler/bin/wrangler.js', 'd1', 'execute', 'DB', '--local', '--config', 'wrangler.local.json', '--persist-to', persistTo, '--json', '--command'];
const run = sql => JSON.parse(execFileSync(process.execPath, [...wrangler, sql], {encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit']}));
const rows = sql => run(sql).flatMap(result => result.results ?? []);

const tables = new Set(rows("SELECT name FROM sqlite_master WHERE type='table'").map(row => row.name));
if (!tables.has('projects') || !tables.has('inquiries')) {
  console.log(`Local database at ${persistTo} has no projects/inquiries tables (migrations not applied). Nothing to migrate.`);
  process.exit(0);
}
const legacyIds = Object.keys(legacyServiceTargets).map(quote).join(',');
const counts = rows(`SELECT 'projects' AS tbl, json_extract(data,'$.category') AS id, COUNT(*) AS n FROM projects WHERE json_extract(data,'$.category') IN (${legacyIds}) GROUP BY id
  UNION ALL SELECT 'inquiries', service, COUNT(*) FROM inquiries WHERE service IN (${legacyIds}) GROUP BY service`);
console.log(counts.length ? counts.map(row => `${row.tbl}: ${row.id} → ${row.n}`).join('\n') : 'No records use a legacy service id.');

const statements = mapped.flatMap(([slug, target]) => [
  `UPDATE projects SET data=json_set(data,'$.category',${quote(target.service)}) WHERE json_extract(data,'$.category')=${quote(slug)};`,
  `UPDATE inquiries SET service=${quote(target.service)} WHERE service=${quote(slug)};`,
]);
const needsReview = counts.filter(row => unmapped.includes(row.id));
if (needsReview.length) console.log(`Needs owner review (no single matching service, left unchanged): ${needsReview.map(row => `${row.tbl}:${row.id}×${row.n}`).join(', ')}`);

if (!apply) {
  console.log('\nDry run. SQL that --apply would execute on the LOCAL database:\n' + statements.join('\n'));
} else if (!counts.some(row => !unmapped.includes(row.id))) {
  console.log('Nothing to migrate.');
} else {
  run(statements.join('\n'));
  console.log('Applied to the local database. Remaining legacy ids:', rows(`SELECT COUNT(*) AS n FROM projects WHERE json_extract(data,'$.category') IN (${mapped.map(([slug]) => quote(slug)).join(',')})`)[0]?.n ?? 0);
}
