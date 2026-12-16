import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {STORAGE_KEY, LEGACY_STORAGE_KEY, createLearnerStore} from '../src/app/state.mjs';
import {levelRegistry} from '../src/app/registry.mjs';

const legacy=JSON.parse(readFileSync(new URL('./fixtures/backup-export-2128f87.json',import.meta.url),'utf8')).state;
const L0='level-0', L1='level-1', L2='level-2';
const registry=levelRegistry.map(l=>l.id===L1?{...l,status:'available'}:l);
const rawV1=JSON.stringify(legacy);
function memory(seed={},blocked=false){
 const data=new Map(Object.entries(seed));
 const writes=[];
 return {data,writes,
  set blocked(value){blocked=value;},
  getItem:key=>data.get(key)??null,
  setItem(key,value){
   writes.push([key,value]);
   if(blocked)throw new Error('quota');
   data.set(key,value);
  },
  removeItem(){throw new Error('Old storage must never be removed');}
 };
}
const v2=(levels,activeLevelId=L0)=>({version:2,activeLevelId,preferences:{lang:'kk',theme:'dark',sidebarCollapsed:true},levels});
const draft=(code,input='')=>({code,input});

test('migrate the released fixture once: preferences shared, original bytes untouched',()=>{
 assert.equal(LEGACY_STORAGE_KEY,'java-core-v1');
 assert.equal(STORAGE_KEY,'java-core-v2');
 const storage=memory({[LEGACY_STORAGE_KEY]:rawV1});
 const first=createLearnerStore(()=>storage);
 const snap=first.snapshot();
 assert.equal(snap.version,2);
 assert.equal(snap.activeLevelId,L0);
 const {lang,theme,sidebarCollapsed,...oldScoped}=legacy;
 for(const [key,value] of Object.entries(oldScoped))assert.deepEqual(snap.levels[L0][key],value,key);
 assert.equal(snap.preferences.lang,lang);
 if(theme!==undefined)assert.equal(snap.preferences.theme,theme);
 if(sidebarCollapsed!==undefined)assert.equal(snap.preferences.sidebarCollapsed,sidebarCollapsed);
 assert.ok(['theme','sidebarCollapsed','lang'].every(key=>!Object.hasOwn(snap.levels[L0],key)));
 assert.equal(first.state.lang,lang);
 assert.deepEqual(storage.writes.map(([key])=>key),[STORAGE_KEY]);
 assert.equal(storage.data.get(LEGACY_STORAGE_KEY),rawV1);
 first.state.drafts.added=draft('Сохраняемый код');
 assert.equal(first.save(),true);
 const stored=storage.data.get(STORAGE_KEY),writeCount=storage.writes.length;
 assert.equal(createLearnerStore(storage).state.drafts.added.code,'Сохраняемый код');
 assert.equal(storage.data.get(STORAGE_KEY),stored);
 assert.equal(storage.writes.length,writeCount);
});

test('future available level isolates reused IDs while global preferences survive navigation',()=>{
 const storage=memory();
 const store=createLearnerStore(storage,{registry});
 const stable=store.state;
 stable.drafts.same=draft('L0');stable.progress.same={passedTasks:['old']};
 stable.bookmarks.push('same');stable.quiz.same={done:true};
 stable.lang='en';stable.theme='dark';stable.sidebarCollapsed=true;
 assert.equal(store.selectLevel(L1),true);
 assert.equal(store.activeLevelId,L1);
 assert.equal(store.state,stable);
 assert.equal(stable.drafts.same,undefined);
 assert.equal(stable.progress.same,undefined);
 assert.equal(stable.quiz.same,undefined);
 assert.deepEqual(stable.bookmarks,[]);
 assert.equal(stable.last,'');
 assert.equal(stable.lang,'en');assert.equal(stable.theme,'dark');assert.equal(stable.sidebarCollapsed,true);
 stable.drafts.same=draft('L1');stable.progress.same={passedTasks:['new']};
 stable.lang='kk';assert.equal(store.save(),true);
 const reopened=createLearnerStore(storage,{registry});
 assert.equal(reopened.activeLevelId,L1);
 assert.equal(reopened.state.drafts.same.code,'L1');
 assert.equal(reopened.selectLevel(L0),true);
 assert.equal(reopened.state.drafts.same.code,'L0');
 assert.deepEqual(reopened.state.progress.same.passedTasks,['old']);
 assert.equal(reopened.state.lang,'kk');
 const copy=reopened.snapshot();copy.levels[L0].drafts.same.code='Changed copy';
 assert.equal(reopened.state.drafts.same.code,'L0');
});

test('planned levels cannot be selected but their imported data are retained',()=>{
 const initial=v2({[L0]:{drafts:{same:draft('L0')}},[L2]:{drafts:{same:draft('L2-dormant')}}},L2);
 const storage=memory({[STORAGE_KEY]:JSON.stringify(initial)});
 const store=createLearnerStore(storage);
 assert.equal(store.activeLevelId,L0);
 assert.equal(store.selectLevel(L2),false);
 assert.equal(store.selectLevel('level-999'),false);
 assert.equal(store.snapshot().levels[L2].drafts.same.code,'L2-dormant');
 assert.equal(store.save(),true);
 assert.equal(createLearnerStore(storage,{registry}).snapshot().levels[L2].drafts.same.code,'L2-dormant');
 assert.ok(storage.writes.every(([key])=>key===STORAGE_KEY));
});

test('portfolio merges included level spaces only, and v1 replaces only Level 0',()=>{
 const initial=v2({[L0]:{progress:{removeMe:{read:[1]}},drafts:{same:draft('L0')}},[L1]:{drafts:{same:draft('L1')}},[L2]:{drafts:{same:draft('L2')}}},L1);
 const storage=memory({[STORAGE_KEY]:JSON.stringify(initial),[LEGACY_STORAGE_KEY]:rawV1});
 const store=createLearnerStore(storage,{registry});
 assert.equal(store.restorePortfolio({version:1,preferences:{lang:'ru'},levels:{[L0]:{drafts:{legacy:draft('legacy copy')}}}}),true);
 assert.equal(store.activeLevelId,L1);
 let snap=store.snapshot();
 assert.deepEqual(Object.keys(snap.levels[L0].progress),[]);
 assert.equal(snap.levels[L0].drafts.legacy.code,'legacy copy');
 assert.equal(snap.levels[L2].drafts.same.code,'L2');
 assert.equal(store.state.theme,'dark');
 assert.equal(store.state.lang,'ru');
 assert.equal(store.restorePortfolio({version:2,activeLevelId:L2,preferences:{sidebarCollapsed:false},levels:{[L2]:{drafts:{same:draft('dormant import')}}}}),true);
 snap=store.snapshot();
 assert.equal(snap.activeLevelId,L1);
 assert.equal(snap.levels[L1].drafts.same.code,'L1');
 assert.equal(snap.levels[L0].drafts.legacy.code,'legacy copy');
 assert.equal(snap.levels[L2].drafts.same.code,'dormant import');
 assert.equal(snap.preferences.sidebarCollapsed,false);
 assert.equal(storage.data.get(LEGACY_STORAGE_KEY),rawV1);
});

test('quota and unreadable writes are fail-safe and do not silently fall back over corruption',()=>{
 const blocked=memory({[LEGACY_STORAGE_KEY]:rawV1},true);
 const migration=createLearnerStore(blocked,{registry});
 assert.equal(migration.problem,'unavailable');
 assert.equal(migration.state.lang,legacy.lang);
 assert.equal(blocked.data.has(STORAGE_KEY),false);
 assert.equal(blocked.data.get(LEGACY_STORAGE_KEY),rawV1);
 const initial=migration.snapshot();
 assert.equal(migration.selectLevel(L1),false);
 assert.deepEqual(migration.snapshot(),initial);
 assert.equal(migration.restorePortfolio({version:2,preferences:{lang:'en'},levels:{[L1]:{drafts:{same:draft('do not write')}}}}),false);
 assert.deepEqual(migration.snapshot(),initial);
 blocked.blocked=false;
 assert.equal(migration.save(),true);
 assert.equal(migration.problem,'');
 const damaged=memory({[STORAGE_KEY]:'{corrupt',[LEGACY_STORAGE_KEY]:rawV1});
 const unrecoverable=createLearnerStore(damaged);
 assert.equal(unrecoverable.problem,'unreadable');
 assert.equal(unrecoverable.save(),false);
 assert.equal(damaged.data.get(STORAGE_KEY),'{corrupt');
 assert.equal(unrecoverable.replace(legacy),true);
 assert.equal(unrecoverable.state.lang,legacy.lang);
 assert.equal(damaged.data.get(LEGACY_STORAGE_KEY),rawV1);
});

test('malformed namespaces, polluted records and invalid preference values never replace data',()=>{
 const storage=memory();
 const store=createLearnerStore(storage);
 const original=store.snapshot();
 for(const invalid of [
  {version:1,preferences:{},levels:{[L1]:{}}},
  {version:2,preferences:{lang:'fr'},levels:{[L0]:{}}},
  {version:2,preferences:{},levels:{'../../level-0':{}}},
  {version:2,preferences:{},levels:{[L0]:{drafts:[]}}},
  JSON.parse('{"version":2,"preferences":{},"levels":{"level-0":{"progress":{"__proto__":{"polluted":true}}}}}')
 ]) assert.equal(store.restorePortfolio(invalid),false);
 assert.equal(storage.writes.length,0);
 assert.deepEqual(store.snapshot(),original);
 assert.equal(Object.prototype.polluted,undefined);
});

test('opaque future IDs survive unchanged, but cannot become active; 16-space limits are atomic',()=>{
 const storage=memory();
 const store=createLearnerStore(storage);
 const opaque={'level-next-beta':{cards:[{id:'shared'}],drafts:['future-format']}};
 const restore=levels=>store.restorePortfolio({version:2,preferences:{},levels});
 assert.equal(restore(opaque),true);
 assert.deepEqual(store.snapshot().levels['level-next-beta'],opaque['level-next-beta']);
 assert.equal(store.selectLevel('level-next-beta'),false);
 assert.deepEqual(createLearnerStore(storage).snapshot().levels['level-next-beta'],opaque['level-next-beta']);
 const tooMany=Object.fromEntries(Array.from({length:16},(_,i)=>['level-extra-'+i,{}]));
 const prior=store.snapshot(),before=storage.writes.length;
 assert.equal(restore(tooMany),false);
 assert.equal(storage.writes.length,before);
 assert.deepEqual(store.snapshot(),prior);
});

test('browser read failures do not allow implicit overwrite; an explicit restore can recover',()=>{
 const writes=[];
 const readFail={getItem(){throw new Error('permission');},setItem(key,value){writes.push([key,value]);}};
 const store=createLearnerStore(readFail);
 assert.equal(store.problem,'unavailable');
 assert.equal(store.save(),false);
 assert.deepEqual(writes,[]);
 assert.equal(store.restorePortfolio({version:1,preferences:{lang:'en'},levels:{[L0]:{}}}),true);
 assert.deepEqual(writes.map(([key])=>key),[STORAGE_KEY]);
 assert.equal(store.problem,'');
});
