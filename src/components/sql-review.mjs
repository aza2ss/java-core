import {gaps,reviewAfter} from '../assessments/schedule.mjs';
import {escapeHtml as esc} from './html.mjs';
import {shuffleOptions,renderSqlChoices} from './database-course.mjs';

const slot='sql-review',revision='sql-review-v1';

const knownQuestions=catalogue=>catalogue.flatMap(({module,root})=>
 module.checkpoint.map(question=>({id:question.id,question,module,root})));
function earlierMiss(state,moduleId,id){
 const archived=state.quizArchive?.[moduleId];
 const attempts=[state.quiz[moduleId],...(Array.isArray(archived)?archived:[archived])];
 return attempts.some(tryout=>tryout?.firstAnswers?.[id]===false||tryout?.answers?.[id]===false);
}
export function sqlReviewEntries(state,catalogue,now=Date.now()){
 return knownQuestions(catalogue).flatMap(item=>{
  const {id,module}=item,current=state.review[id];
  if(Number.isSafeInteger(current?.dueAt)&&current.dueAt>=0&&current.dueAt<=8_640_000_000_000_000&&Number.isInteger(current?.step)&&current.step>=0&&current.step<gaps.length){
   return [{...item,when:current.dueAt,step:current.step}];
  }
  // Old SQL stored only the checkpoint correction queue and first attempts.
  // Reuse those IDs without rewriting any saved checkpoint or moving its date.
  if(!Object.hasOwn(state.seenQuestions,id)&&(state.queue[id]===true||earlierMiss(state,module.id,id))){
   return [{...item,when:null,step:null}];
  }
  return [];
 }).sort((a,b)=>(a.when??now)-(b.when??now)||a.id.localeCompare(b.id));
}
export function retainLegacySqlMisses(state,module,now=Date.now()){
 const previous=state.quiz[module.id];
 if(!previous)return;
 for(const {id} of module.checkpoint){
  if(!Object.hasOwn(state.seenQuestions,id)&&!Object.hasOwn(state.review,id)&&
    (previous.firstAnswers?.[id]===false||previous.answers?.[id]===false)){
   state.review[id]={step:0,dueAt:now,topicId:module.id};
  }
 }
}
export function noteSqlCheckpointMiss(state,id,moduleId,now=Date.now()){
 // A same-attempt correction is independent; don't postpone existing review.
 state.review[id]??=reviewAfter(null,false,now,moduleId);
}
export function answerSqlReview(state,catalogue,id,correct,now=Date.now()){
 const eligible=sqlReviewEntries(state,catalogue,now).find(item=>item.id===id&&(item.when===null||item.when<=now));
 if(!eligible)return false;
 const current=eligible.when===null?null:state.review[id];
 // An undated legacy miss starts the one-day interval on its first spaced answer.
 const next=reviewAfter(current,correct&&current!==null,now,eligible.module.id);
 if(next)state.review[id]=next;else delete state.review[id];
 state.seenQuestions[id]=now;
 // This queue is only the checkpoint's quick-correction hint, not its answers.
 delete state.queue[id];
 return true;
}

export function makeSqlReview({catalogue,document,main,getState,persist,render,ui,txt,inline,pageIntro,goLink}){
 const $=s=>document.querySelector(s);
 const published=new Map(knownQuestions(catalogue).map(item=>[item.id,item]));
 const due=(list,now)=>list.filter(item=>item.when===null||item.when<=now);
 const title=()=>ui('Повторение SQL','SQL тақырыптарын қайталау','SQL review');
 const day=n=>new Intl.DateTimeFormat({ru:'ru-RU',kk:'kk-KZ',en:'en-US'}[getState().lang]??'ru-RU',
  {dateStyle:'medium',timeStyle:'short'}).format(new Date(n));
 const button=(id,label)=>'<button class="primary" type="button" id="'+id+'">'+label+'</button>';
 function activeAttempt(){
  const run=getState().quiz[slot];
  const id=run?.list?.[0],item=published.get(id);
  return run?.revision===revision&&run.done===false&&run.index===0&&run.initial?.[0]===id&&item?{run,item}:null;
 }
 function start(id){
  if(!id)return;
  getState().quiz[slot]={revision,initial:[id],list:[id],index:0,answers:{},stage:0,pick:null,done:false,
   order:{[id]:shuffleOptions(published.get(id).question)}};
 }
 function focusEntry(){
  const node=main.querySelector('[data-sql-review-answer]:not([disabled]),#sql-review-start, #sql-review-heading');
  if(node?.id==='sql-review-heading')node.tabIndex=-1;
  node?.focus();
 }
 function open(){
  const state=getState(),now=Date.now(),list=sqlReviewEntries(state,catalogue,now),available=due(list,now);
  const active=activeAttempt();
  const heading=pageIntro('Level 1 · PostgreSQL 18',title(),ui(
   'Это отдельное повторение по графику: оно не меняет оценки и не заменяет исправления внутри контроля знаний.',
   'Бұл кесте бойынша бөлек қайталау: ол нәтижелерді өзгертпейді және білім тексеруіндегі қателерді түзетуді алмастырмайды.',
   'This is separate spaced practice. It does not change grades or replace corrections within a checkpoint.'))+
   '<p class="quiet">'+ui('После ошибки вопрос вернётся через день. Верные ответы увеличивают интервал: 3, 7, 14 и 30 дней.',
    'Қате жауаптан кейін сұрақ бір күннен соң қайтады. Дұрыс жауаптар аралықты ұзартады: 3, 7, 14 және 30 күн.',
    'A mistake brings the question back in one day. Correct answers lengthen the interval to 3, 7, 14, and 30 days.')+'</p>';
  const upcoming=list.filter(item=>item.when!==null&&item.when>now).slice(0,10);
  const backlog='<section class="card"><h2 id="sql-review-heading">'+ui('Можно повторить сейчас','Қазір қайталауға болады','Ready to review')+': '+available.length+'</h2>'+
   (available.length?button('sql-review-start',ui('Начать повторение','Қайталауды бастау','Start review')):
    '<p>'+(list.length?ui('На сейчас вопросов нет. Ниже дата следующего повтора.','Әзірге қайталайтын сұрақ жоқ. Келесі қайталау күні төменде көрсетілген.','Nothing is due now. The next review date is below.'):
     ui('Здесь появятся вопросы, в которых ты ошибся на контроле SQL.','SQL білімін тексеруде қате жіберген сұрақтар осында шығады.','Missed questions from SQL checkpoints will show up here.'))+'</p>')+
    '</section>';
  const later=upcoming.length?'<section class="card" data-sql-review-next><h2>'+
   ui('Следующие повторы','Келесі қайталаулар','Upcoming reviews')+'</h2><ul>'+upcoming.map(item=>
   '<li>'+txt(item.module.title)+' · <time datetime="'+new Date(item.when).toISOString()+'">'+esc(day(item.when))+'</time></li>').join('')+'</ul></section>':'';
  const ready=active&&(active.run.pick!=null||available.some(item=>item.id===active.item.id));
  const content=ready?'<section class="card quiz-card" data-sql-review-question="'+esc(active.item.id)+'">'+
   '<h2>'+txt(active.item.module.title)+'</h2>'+renderSqlChoices(active.item.question,active.run.pick,{
    ui,txt,inline,key:'data-sql-review-answer',savedOrder:active.run.order?.[active.item.id]})+
   (active.run.pick!=null?button('sql-review-continue',ui('Далее','Келесі','Next')):'')+'</section>':backlog;
  main.innerHTML='<div data-sql-review data-sql-review-due="'+available.length+'">'+heading+content+later+
   goLink('sql/progress',ui('К прогрессу SQL','SQL ілгерілеуіне','Back to SQL progress'),'secondary')+'</div>';
  $('#sql-review-start')?.addEventListener('click',()=>{
   const now=Date.now();
   start(due(sqlReviewEntries(getState(),catalogue,now),now)[0]?.id);
   persist();render();focusEntry();
  });
  for(const b of main.querySelectorAll('[data-sql-review-answer]'))b.addEventListener('click',()=>{
   const active=activeAttempt();if(!active||active.run.pick!=null)return;
   const {run,item}=active,pick=Number(b.dataset.sqlReviewAnswer);
   if(!Object.hasOwn(item.question.options,pick))return;
   const correct=pick===item.question.answer;
   if(!answerSqlReview(getState(),catalogue,item.id,correct)){render();focusEntry();return;}
   run.pick=pick;run.answers[item.id]=correct;
   persist();render();$('#sql-review-continue')?.focus();
  });
  $('#sql-review-continue')?.addEventListener('click',()=>{
   const active=activeAttempt();if(!active||active.run.pick==null)return;
   const now=Date.now();
   active.run.done=true;active.run.pick=null;active.run.index=1;
   start(due(sqlReviewEntries(getState(),catalogue,now),now)[0]?.id);
   persist();render();focusEntry();
  });
 }
 return {open,dueCount:()=>{const now=Date.now();return due(sqlReviewEntries(getState(),catalogue,now),now).length;}};
}
