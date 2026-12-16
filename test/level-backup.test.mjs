import test from 'node:test';
import assert from 'node:assert/strict';
import {backupText, parseBackup, portfolioBackupText, parsePortfolioBackup, MAX_BACKUP_BYTES}
 from '../src/progress/backup.mjs';

const now=new Date('2026-12-16T10:00:00Z');
const preferences={lang:'kk',theme:'dark',sidebarCollapsed:true};
const level=(code,reading)=>({
 last:'start',resume:'lesson/intro/bytecode',
 progress:{start:{read:[reading],passedTasks:['same-task'],quizPassed:true}},
 drafts:{'same-task':{code,input:'1'}},
 quiz:{start:{initial:['same-question'],list:['same-question'],answers:{},index:0,pick:null,stage:0,done:false}},
});
const levels={'level-0':level('// Қазақша',1),'level-qa':level('// independently saved',2),'level-1':{}};
const format='java-core-progress';
const v2=data=>JSON.stringify({format,version:2,preferences,levels,...data});

test('V2 keeps two levels with overlapping local IDs and separates global preferences',()=>{
 const snapshot={preferences,levels,activeLevelId:'level-qa'};
 const before=structuredClone(snapshot);
 const text=portfolioBackupText(snapshot,now);
 const exported=JSON.parse(text);
 assert.equal(exported.format,format);
 assert.equal(exported.version,2);
 assert.equal(exported.exportedAt,now.toISOString());
 assert.deepEqual(exported.preferences,preferences);
 assert.deepEqual(exported.levels,levels);
 const parsed=parsePortfolioBackup(text);
 assert.deepEqual(parsed,{version:2,preferences,levels});
 parsed.levels['level-0'].drafts['same-task'].code='changed';
 assert.equal(parsed.levels['level-qa'].drafts['same-task'].code,levels['level-qa'].drafts['same-task'].code);
 assert.deepEqual(snapshot,before);
});

test('V1 export and parser remain compatible; portfolio parser migrates only explicit fields to level-0',()=>{
 const state={...level('// V1',3),lang:'en',sidebarCollapsed:false};
 const text=backupText(state,now);
 assert.equal(JSON.parse(text).version,1);
 assert.deepEqual(parseBackup(text),state);
 assert.deepEqual(parsePortfolioBackup(text),{version:1,preferences:{lang:'en',sidebarCollapsed:false},
  levels:{'level-0':level('// V1',3)}});
 assert.deepEqual(parsePortfolioBackup(backupText({theme:'dark'},now)),{version:1,preferences:{theme:'dark'},levels:{'level-0':{}}});
 assert.throws(()=>parseBackup(v2({})),/invalid_backup/);
});

test('V2 imported selection never overrides the UI and transient output is not exported',()=>{
 const modified={'level-0':{...levels['level-0'],lang:'en',output:{'same-task':{stdout:'old'}}}};
 const parsed=parsePortfolioBackup(portfolioBackupText({preferences,levels:modified,activeLevelId:'level-0'},now));
 assert.deepEqual(parsed,{version:2,preferences,levels:{'level-0':levels['level-0']}});
 assert.deepEqual(parsePortfolioBackup(v2({activeLevelId:'level-1'})),{version:2,preferences,levels});
});

test('malformed or unsafe portfolios are rejected as a whole without mutation',()=>{
 const original=structuredClone(levels);
 const badTexts=[
  '{broken', v2({format:'other'}), v2({version:0}), v2({version:3}), v2({version:'2'}),
  v2({activeLevelId:'https://example.test'}), v2({preferences:[]}), v2({preferences:{lang:'en'}}),
  v2({preferences:{...preferences,theme:'pink'}}), v2({preferences:{...preferences,sidebarCollapsed:0}}),
  v2({levels:[]}),v2({levels:{'level-0':[], 'level-qa':levels['level-qa']}}),
  v2({levels:{'bad/key':{}}}),v2({levels:{level:{}}}),v2({levels:{'level--1':{}}}),
  v2({levels:{...levels,'level-qa':{...levels['level-qa'],theme:'dark'}}}),
  v2({levels:{...levels,'level-qa':{drafts:{'same-task':{code:42,input:''}}}}}),
  v2({levels:{...levels,'level-qa':{progress:{start:{read:[-1]}}}}}),
  v2({levels:{...levels,'level-qa':{drafts:{'same-task':{code:'x'.repeat(50001),input:''}}}}}),
  v2({levels:Object.fromEntries(Array.from({length:100},(_,i)=>['level-'+i,{}]))}),
  '{"format":"java-core-progress","version":2,"preferences":{"lang":"ru","theme":"light","sidebarCollapsed":false},"levels":{"__proto__":{}}}',
  '{"format":"java-core-progress","version":2,"preferences":{"lang":"ru","theme":"light","sidebarCollapsed":false},"levels":{"level-qa":{"drafts":{"constructor":{"code":"unsafe","input":""}}}}}',
  '{"format":"java-core-progress","version":2,"preferences":{"lang":"ru","theme":"light","sidebarCollapsed":false},"levels":{"level-0":{"ignored":{"prototype":{"polluted":true}}}}}',
  ' '.repeat(MAX_BACKUP_BYTES+1),v2({other:'Қ'.repeat(MAX_BACKUP_BYTES/2)}),
 ];
 for(const text of badTexts)assert.throws(()=>parsePortfolioBackup(text),/invalid_backup/);
 assert.deepEqual(levels,original);
 assert.equal({}.polluted,undefined);
});


test('codec applies a small nesting bound and caps serialized backups by UTF-8 bytes',()=>{
 const deep=Array.from({length:28}).reduceRight(child=>({child}),{});
 assert.throws(()=>parsePortfolioBackup(v2({unknown:deep})),/invalid_backup/);
 const draft={code:'界'.repeat(50_000),input:''};
 const oversized={'level-0':{drafts:Object.fromEntries(Array.from({length:34},(_,i)=>['task-'+i,draft]))}};
 // Each draft stays within its field cap; only aggregate encoded size exceeds the file cap.
 assert.throws(()=>portfolioBackupText({preferences,levels:oversized},now),/invalid_backup/);
 const legacy=JSON.stringify({format,version:1,state:{lang:'en',unknown:deep}});
 assert.throws(()=>parseBackup(legacy),/invalid_backup/);
 assert.throws(()=>parsePortfolioBackup(legacy),/invalid_backup/);
});

test('V2 retains dormant future fields and blank cursors; empty level maps cannot be restored',()=>{
 const scoped={'level-1':{last:'',progress:{},runtime:{checkpoints:[4,null,'да']}},
  'level-next':{last:'',futureFlag:true,output:{scratch:'transient'}}};
 const text=portfolioBackupText({preferences,levels:scoped,activeLevelId:'level-1'},now);
 assert.deepEqual(parsePortfolioBackup(text),{version:2,preferences,levels:{
  'level-1':scoped['level-1'],'level-next':{last:'',futureFlag:true},
 }});
 assert.throws(()=>parsePortfolioBackup(v2({levels:{}})),/invalid_backup/);
 assert.throws(()=>portfolioBackupText({preferences,levels:{}},now),/invalid_backup/);
 assert.throws(()=>parsePortfolioBackup(v2({levels:{'level-next':{futureScore:0}}}).replace('"futureScore":0','"futureScore":1e3000')),/invalid_backup/);
});
