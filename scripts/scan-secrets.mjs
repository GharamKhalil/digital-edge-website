// فحص محدود لبصمات عالية الثقة؛ لا يطبع القيم ولا يستبدل مدققًا متخصصًا.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
const patterns=[
  ['AWS access key','AKIA[0-9A-Z]{16}'],
  ['GitHub token','gh[pousr]_[A-Za-z0-9]{36,255}'],
  ['OpenAI project key','sk-proj-[A-Za-z0-9_-]{40,}'],
  ['Slack token','xox[baprs]-[A-Za-z0-9-]{20,}'],
  ['private key','-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----'],
];
// يشمل الملفات الجديدة غير المستبعدة من Git قبل إضافتها، دون فحص مخرجات التقارير المستبعدة.
const files=execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
const commits=execFileSync('git',['rev-list','--all'],{encoding:'utf8'}).trim().split('\n').filter(Boolean);
const hits=[];
for(const file of files){
  let text;
  try{text=readFileSync(file,'utf8')}catch{continue}
  for(const [type,pattern] of patterns)if(new RegExp(pattern).test(text))hits.push({scope:'working tree',file,type});
}
for(const [type,pattern] of patterns){
  if(!commits.length)continue;
  try{
    const matches=execFileSync('git',['grep','-I','-l','-E','-e',pattern,...commits,'--'],{encoding:'utf8',maxBuffer:20_000_000});
    for(const file of matches.trim().split('\n').filter(Boolean))hits.push({scope:'history',file,type});
  }catch(error){if(error.status!==1)throw error}
}
console.log(JSON.stringify({workingFiles:files.length,commits:commits.length,patterns:patterns.length,hits},null,2));
if(hits.length)process.exitCode=1;
