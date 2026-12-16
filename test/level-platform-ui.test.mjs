import assert from 'node:assert/strict';
import test from 'node:test';
const nodes=new Map(), winListeners={};
function stub(key){
 if(!nodes.has(key))nodes.set(key,{
  innerHTML:'',textContent:'',value:'',dataset:{},events:{},classList:{toggle(){},add(){}},
  setAttribute(){},focus(){},remove(){},querySelector(){return null;},querySelectorAll(){return [];},
  addEventListener(name,fn){this.events[name]=fn;}
 });
 return nodes.get(key);
}
const records={'java-core-v1':JSON.stringify({lang:'ru',drafts:{'start-b':{code:'// old draft',input:'Ada'}}})};
const original=records['java-core-v1'];
globalThis.document={documentElement:stub('html'),body:stub('body'),querySelector:stub};
globalThis.localStorage={getItem:key=>records[key]??null,setItem:(key,value)=>{records[key]=value;}};
globalThis.location={hash:'#track/variables/assignment'};
globalThis.window={addEventListener:(key,fn)=>{winListeners[key]=fn;},scrollTo(){}};
await import('../app.mjs?level-platform-ui');
const page=()=>stub('#main').innerHTML;
const go=hash=>{location.hash=hash;winListeners.hashchange();return page();};
const envelope=()=>JSON.parse(records['java-core-v2']);

test('roadmap separates credit from publication, opens the SQL pilot, and resumes the Java lesson',()=>{
 const html=go('#levels');
 assert.match(html,/<[^>]*data-level-roadmap/);
 assert.equal((html.match(/data-publication="available"/g)??[]).length,2);
 assert.equal((html.match(/data-publication="planned"/g)??[]).length,3);
 assert.match(html,/href="#track\/variables\/assignment"/);
 assert.match(html,/href="#sql"/);
 assert.doesNotMatch(html,/href="#(?:track\/)?level-[1-4]/);
 assert.match(go('#track/variables/assignment'),/data-curriculum-lesson="assignment"/);
});
test('header has a compact native picker and plans are explained without a lesson URL',()=>{
 go('#track/variables/assignment');
 const picker=stub('#level-picker').innerHTML;
 assert.match(picker,/<details[^>]*id="course-level-picker"/);
 assert.match(picker,/<summary[^>]*>[^<]*Level 0/);
 assert.match(picker,/data-select-level="level-0"[^>]*aria-current="true"/);
 assert.equal((picker.match(/aria-disabled="true"/g)??[]).length,3);
 assert.match(picker,/href="#levels"/);
 assert.equal(location.hash,'#track/variables/assignment');
 assert.equal(envelope().levels['level-0'].resume,'track/variables/assignment');
 assert.equal(records['java-core-v1'],original);
});
test('level status copy follows the selected interface language without opening a roadmap plan',()=>{
 go('#levels');
 stub('#language-select').events.change({target:{value:'en'}});
 assert.match(page(),/Course roadmap/);
 assert.match(page(),/Planned/);
 assert.equal(location.hash,'#levels');
 stub('#language-select').events.change({target:{value:'kk'}});
 assert.match(page(),/Курс жол картасы/);
 assert.match(page(),/Жоспарда/);
 assert.equal(envelope().preferences.lang,'kk');
 assert.equal(envelope().levels['level-0'].drafts['start-b'].code,'// old draft');
});

test('the actual progress screen previews V2 by level and a V1 restore leaves the other level byte-for-byte intact',async()=>{
 const {portfolioBackupText}=await import('../src/progress/backup.mjs');
 const {readFileSync}=await import('node:fs');
 const pick=text=>stub('#backup-file').events.change({currentTarget:{files:[{size:Buffer.byteLength(text),text:async()=>text}]}});
 const phase2={drafts:{'start-b':{code:'// unrelated scope',input:'different'}},examTasks:{'same-exam':true},last:'assignment'};
 const v2=portfolioBackupText({version:2,activeLevelId:'level-qa',preferences:{lang:'ru',theme:'dark',sidebarCollapsed:false},levels:{
  'level-0':{drafts:{'start-b':{code:'// first scope',input:'Ada'}}},'level-qa':phase2
 }});
 go('#progress');
 const before=records['java-core-v2'];
 await pick(v2);
 assert.equal(records['java-core-v2'],before);
 assert.match(page(),/data-backup-level="level-0"/);
 assert.match(page(),/data-backup-level="level-qa"/);
 assert.match(page(),/id="restore-backup"[^>]*disabled/);
 stub('#backup-confirm').checked=true;
 stub('#restore-backup').events.click();
 assert.equal(envelope().activeLevelId,'level-0');
 assert.equal(envelope().levels['level-0'].drafts['start-b'].code,'// first scope');
 assert.deepEqual(envelope().levels['level-qa'],phase2);
 const v1=readFileSync(new URL('./fixtures/backup-export-2128f87.json',import.meta.url),'utf8');
 await pick(v1);
 assert.match(page(),/Копия v1 относится только к Level 0/);
 assert.doesNotMatch(page(),/data-backup-level="level-qa"/);
 stub('#backup-confirm').checked=true;
 stub('#restore-backup').events.click();
 assert.deepEqual(envelope().levels['level-qa'],phase2);
 assert.match(envelope().levels['level-0'].drafts['flow-a'].code,/Сақталған нобай/);
 assert.equal(records['java-core-v1'],original);
});
