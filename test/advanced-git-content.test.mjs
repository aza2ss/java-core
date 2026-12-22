import assert from 'node:assert/strict';
import test from 'node:test';
import {advancedGit,advancedGitIds,revealAdvancedGitPractice,reviewAdvancedGitChoice} from '../content/level-1/advanced-git.mjs';

const languages=['ru','kk','en'];
const translated=value=>languages.every(lang=>typeof value?.[lang]==='string'&&value[lang].trim());
const sequence=(kind,size)=>Array.from({length:size},(_,i)=>advancedGitIds[kind](i+1));
const local=v=>assert.ok(translated(v),JSON.stringify(v));
const exactIds=(list,ids)=>assert.deepEqual(list.map(e=>e.id),ids);
const allPermutations=([a,b,c])=>[[a,b,c],[a,c,b],[b,a,c],[b,c,a],[c,a,b],[c,b,a]];

test('19: stable unique IDs and complete original RU/KK/EN content',()=>{
 const {lessons,predictions,tasks,checkpoint,sources}=advancedGit;
 assert.equal(advancedGit.levelId,'level-1');
 assert.equal(advancedGit.order,19);
 exactIds(lessons,sequence('lesson',11));
 exactIds(predictions,sequence('prediction',4));
 exactIds(tasks,sequence('task',9));
 exactIds(checkpoint,sequence('question',12));
 assert.equal(new Set(sources.map(s=>s.id)).size,sources.length);
 const sourceIds=new Set(sources.map(s=>s.id)),lessonIds=new Set(lessons.map(l=>l.id));
 for(const s of sources){
  assert.match(s.url,/^https:\/\/(?:git-scm\.com|learngitbranching\.js\.org)\//);
  local(s.title);local(s.relevance);
 }
 for(const l of lessons){
  for(const val of [l.title,l.theory,l.plain,l.example.description])local(val);
  assert.ok(l.sourceIds.length>0&&l.sourceIds.every(src=>sourceIds.has(src)));
  assert.equal(l.example.diagram,true);
  assert.equal(l.example.kind,'simulation-text');
  assert.ok(l.example.code.trim());
  assert.deepEqual(l.taskIds,tasks.filter(t=>t.lessonIds.includes(l.id)).map(t=>t.id));
  assert.deepEqual(l.predictionIds,predictions.filter(t=>t.lessonIds.includes(l.id)).map(t=>t.id));
 }
 for(const t of [...predictions,...tasks,...checkpoint]){
  assert.ok(t.lessonIds.length>0&&t.lessonIds.every(src=>lessonIds.has(src)));
  local(t.prompt);
 }
 for(const t of tasks){
  local(t.title);
  for(const h of t.hints)local(h);
  assert.equal(t.grading,'self-check');
  assert.equal(t.executable,false);
 }
 for(const value of [advancedGit.title,advancedGit.goal,advancedGit.lens,advancedGit.practiceNotice,advancedGit.legend,advancedGit.plainLabel,advancedGit.selfCheckLabel])local(value);
 assert.equal(new Set([...lessons,...predictions,...tasks,...checkpoint].map(x=>x.id)).size,36);
 assert.ok(Object.isFrozen(advancedGit.tasks[8]));
});

test('19: T02 uses ff-only correctly, Q09 graph diverges, and advanced file/range semantics are explicitly constrained to simulation',()=>{
 const {lessons,tasks,checkpoint}=advancedGit;
 for(const lang of languages){
  assert.match(tasks[1].prompt[lang],/--ff-only/);
  const feedback=revealAdvancedGitPractice(tasks[1].id,true).feedback[lang];
  assert.match(feedback,/--ff\b/);
  assert.match(feedback,/--ff-only/);
  assert.match(lessons[2].theory[lang],/--no-overwrite-ignore/);
  assert.match(lessons[8].theory[lang],/-u\b/);
  assert.match(lessons[9].example.description[lang],/X\.\.Y/);
  assert.match(lessons[9].example.description[lang],/main\.\.lab/);
  assert.match(lessons[9].example.description[lang],/git add[\s\S]*git cherry-pick --continue/);
  assert.match(lessons[10].theory[lang],/--soft[\s\S]*--mixed[\s\S]*--hard/);
 }
 assert.equal(checkpoint[8].diagram,'A──B   HEAD → main → B\n ╲\n  └─C  remote:main → C');
 assert.deepEqual(checkpoint[8].lessonIds,[advancedGitIds.lesson(7),advancedGitIds.lesson(8)]);
 assert.equal(advancedGit.practiceMode,'simulation-self-check');
});

test('19: cards hide self-check content until an attempt; T09 stays blank and unhinted',()=>{
 for(const x of [...advancedGit.predictions,...advancedGit.tasks]){
  for(const key of ['key','answer','solution','feedback','why'])assert.equal(Object.hasOwn(x,key),false);
  assert.equal(revealAdvancedGitPractice(x.id,false),null);
  assert.equal(revealAdvancedGitPractice(x.id,'git status'),null);
  const revealed=revealAdvancedGitPractice(x.id,true);
  assert.ok(revealed.answer);
  local(revealed.feedback);
  assert.equal(revealed.grading,'self-check');
  assert.equal(Object.hasOwn(revealed,'correct'),false);
 }
 const t=advancedGit.tasks.at(-1);
 assert.equal(t.independent,true);
 assert.equal(t.starter,'');
 assert.deepEqual(t.hints,[]);
 assert.ok(t.fixtures);
 assert.equal(revealAdvancedGitPractice('toString',true),null);
 assert.match(revealAdvancedGitPractice(t.id,true).answer,/M\(D,E\); F\(M\); R\(F\)/);
 assert.match(revealAdvancedGitPractice(t.id,true).answer,/remote:main=C/);
 assert.match(revealAdvancedGitPractice(t.id,true).answer,/notes.txt=review \[unstaged\]; stash=\[review\]/);
});

test('19: grading uses question + stable option IDs; permutations and locale do not change outcomes',()=>{
 const {checkpoint}=advancedGit;
 const optionIds=new Set();
 for(const q of checkpoint){
  assert.equal(q.choices.length,3);
  assert.ok(q.choices.every(c=>translated(c.text)));
  for(const c of q.choices){assert.ok(!optionIds.has(c.id));optionIds.add(c.id);}
  let n=0;
  for(const order of allPermutations(q.choices))for(const lang of languages){
   const correct=order.filter(c=>reviewAdvancedGitChoice(q.id,c.id,lang)?.correct);
   assert.equal(correct.length,1);
   const key=reviewAdvancedGitChoice(q.id,correct[0].id,lang);
   for(const c of order){
    const result=reviewAdvancedGitChoice(q.id,c.id,lang);
    assert.equal(result.correct,c.id===correct[0].id);
    assert.equal(result.correctChoice.id,key.correctChoice.id);
    assert.equal(result.correctChoice.text,correct[0].text[lang]);
    assert.ok(result.why.trim());
   }
   n++;
  }
  assert.equal(n,18);
  assert.equal(reviewAdvancedGitChoice(q.id,0,'ru'),null);
  assert.equal(Object.hasOwn(q,'answer'),false);
  assert.equal(Object.hasOwn(q,'why'),false);
 }
 assert.equal(optionIds.size,36);
 assert.equal(reviewAdvancedGitChoice(checkpoint[0].id,checkpoint[1].choices[0].id,'ru'),null);
 assert.equal(reviewAdvancedGitChoice(checkpoint[0].id,checkpoint[0].choices[0].id,'es'),null);
 assert.equal(reviewAdvancedGitChoice('constructor','constructor','en'),null);
});


test('19: fictional ancestry confirms the fast-forward, divergence, selective fix and capstone variants',()=>{
 // Authored witnesses only. This is a test oracle, not a Git command runner
 // or a grader for free-form drafts.
 const base={A:[],B:['A'],C:['A']};
 const reaches=(parents,from,find)=>{
  const seen=new Set(), pending=[from];
  while(pending.length){
   const tip=pending.pop();
   if(tip===find)return true;
   if(!seen.has(tip)){seen.add(tip);pending.push(...(parents[tip]??[]));}
  }
  return false;
 };
 assert.equal(reaches(base,'B','A'),true);  // T02 first update
 assert.equal(reaches(base,'C','B'),false); // T02 second update / Q09 local update
 assert.equal(reaches(base,'B','C'),false); // Q09 remote update
 const range=(parents,from,to)=>Object.keys(parents).filter(id=>reaches(parents,to,id)&&!reaches(parents,from,id));
 const pick={...base,X:['A'],Y:['X']};
 assert.deepEqual(range(pick,'X','Y'),['Y']);
 assert.deepEqual(range(pick,'B','Y'),['X','Y']);
 const initial={A:[],B:['A'],C:['B'],D:['C'],E:['C'],X:['C'],Y:['X']};
 const merges=[
  {main:'R',parents:{...initial,M:['D','E'],F:['M'],R:['F']}},
  {main:'F',parents:{...initial,R:['C'],N:['R','D'],M:['N','E'],F:['M']}},
  {main:'M',parents:{...initial,M:['D','Y']}},  // misses E and leaks X/Y
 ];
 const expected=[true,true,false];
 merges.forEach(({main,parents},i)=>{
  const keep=['B','C','D','E'].every(id=>reaches(parents,main,id));
  const exclude=['X','Y'].every(id=>!reaches(parents,main,id));
  assert.equal(keep&&exclude,expected[i]);
 });
});
