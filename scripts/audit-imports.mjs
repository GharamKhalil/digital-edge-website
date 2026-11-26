// فحص الاستيرادات وحالة الأحرف دون تعديل الملفات.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
const roots=['app','features','shared','components','config','content','lib','db'];
const walk=directory=>fs.readdirSync(directory,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(path.join(directory,entry.name)):[path.join(directory,entry.name)]);
const files=roots.flatMap(walk).filter(file=>/\.(tsx?|css)$/.test(file));
let checked=0;
const errors=[];
function exactCase(file){
  let current=process.cwd();
  for(const segment of path.relative(current,file).split(path.sep)){
    if(!fs.readdirSync(current).includes(segment))return false;
    current=path.join(current,segment);
  }
  return true;
}
function verify(from,specifier){
  if(!specifier.startsWith('.'))return;
  const base=path.resolve(path.dirname(from),specifier);
  const mapped=base.endsWith('.mjs')?base.slice(0,-4)+'.mts':base.endsWith('.js')?base.slice(0,-3)+'.ts':base;
  const target=[base,mapped,...['.ts','.tsx','.js','.mjs','.css','/index.ts','/index.tsx'].map(ext=>base+ext)].find(candidate=>fs.existsSync(candidate)&&fs.statSync(candidate).isFile());
  checked++;
  if(!target)errors.push(from+': missing '+specifier);
  else if(!exactCase(target))errors.push(from+': incorrect casing '+specifier);
}
for(const file of files){
  const source=fs.readFileSync(file,'utf8');
  if(file.endsWith('.css')){
    for(const match of source.matchAll(/@import\s+["']([^"']+)["']/g))verify(file,match[1]);
    continue;
  }
  const ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,file.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
  function visit(node){
    if((ts.isImportDeclaration(node)||ts.isExportDeclaration(node))&&node.moduleSpecifier&&ts.isStringLiteral(node.moduleSpecifier))verify(file,node.moduleSpecifier.text);
    if(ts.isCallExpression(node)&&node.expression.kind===ts.SyntaxKind.ImportKeyword&&ts.isStringLiteral(node.arguments[0]))verify(file,node.arguments[0].text);
    ts.forEachChild(node,visit);
  }
  visit(ast);
}
console.log(JSON.stringify({files:files.length,relativeImports:checked,errors},null,2));
if(errors.length)process.exitCode=1;
