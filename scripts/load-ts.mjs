// يحمّل وحدة TypeScript مع استيراداتها النسبية لاختبارات Node دون بناء المشروع.
// الحزم الخارجية غير مسموحة إلا عبر `stubs` صريحة، حتى لا تختبر الوحدة شيئًا غير متوقع.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import ts from 'typescript';

export function loadTs(file, {stubs = {}} = {}) {
  const cache = new Map();
  const load = absolute => {
    if (cache.has(absolute)) return cache.get(absolute).exports;
    const record = {exports: {}};
    cache.set(absolute, record);
    const source = fs.readFileSync(absolute, 'utf8');
    const js = ts.transpileModule(source, {fileName: absolute, compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true}}).outputText;
    const require = specifier => {
      if (Object.hasOwn(stubs, specifier)) return stubs[specifier];
      if (!specifier.startsWith('.')) throw new Error(`Package import "${specifier}" in ${path.relative(process.cwd(), absolute)} needs an explicit stub`);
      const base = path.resolve(path.dirname(absolute), specifier);
      const target = [base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts')].find(candidate => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
      if (!target) throw new Error(`Cannot resolve "${specifier}" from ${absolute}`);
      return load(target);
    };
    // Same realm as the test, so arrays and objects compare with assert.deepStrictEqual.
    vm.runInThisContext(`(function (exports, require, module) {${js}\n})`, {filename: absolute})(record.exports, require, record);
    return record.exports;
  };
  return load(path.resolve(file instanceof URL ? fileURLToPath(file) : file));
}
