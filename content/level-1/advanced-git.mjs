import {intro,lessonPacket,sourceURLs} from './advanced-git-lessons.mjs';
import {predictionsPacket,practicePacket} from './advanced-git-practice.mjs';
import {checkpointPacket} from './advanced-git-checkpoint.mjs';

const tr=(ru,kk,en)=>({ru,kk,en});
const numericId=(kind,n)=>'git-advanced-'+kind+String(n).padStart(2,'0');
export const advancedGitIds=Object.freeze({
 lesson:n=>numericId('l',n),prediction:n=>numericId('p',n),
 task:n=>numericId('t',n),question:n=>numericId('q',n),
});
const stable=id=>'git-advanced-'+id.toLowerCase();
const sourceId=key=>'git-advanced-source-'+key.toLowerCase();
const lessonIds=keys=>keys.map(stable);
const languages=['ru','kk','en'];
function freeze(value){
 if(value&&typeof value==='object'){
  for(const child of Object.values(value))freeze(child);
  Object.freeze(value);
 }
 return value;
}

const sources=Object.entries(sourceURLs).map(([key,url])=>{
 const book=key.startsWith('ProGit');
 const chapter=key.length===8?' §'+key.at(-2)+'.'+key.at(-1):
  key==='ProGit102'?' §10.2':'';
 const optional=key==='LearnGit';
 const title=optional?'Learn Git Branching':book?'Pro Git'+chapter:key==='gitrevisions'?'gitrevisions':'git '+key;
 return {
  id:sourceId(key),url,title:tr(title,title,title),
  relevance:optional?
   tr('Дополнительный визуальный тренажёр; для курса не обязателен.','Қосымша көрнекі жаттықтырғыш; курс үшін міндетті емес.','Optional visual practice; not required for the course.'):
   book?tr('Главы и схемы о ветках, истории и совместной работе.','Тармақтар, тарих және ортақ жұмыс туралы тараулар мен сызбалар.','Chapters and diagrams about branches, history and collaboration.'):
   tr('Официальный справочник Git.','Git ресми анықтамалығы.','Official Git command and syntax reference.'),
  optional,
 };
});

const references=new Map();
const selfCheck='self-check';
const predictions=predictionsPacket.map(({id,src,prompt,key,why})=>{
 const namespaced=stable(id);
 references.set(namespaced,freeze({grading:selfCheck,answer:key,feedback:why}));
 return {id:namespaced,lessonIds:lessonIds(src),prompt,grading:selfCheck,executable:false};
});
const tasks=practicePacket.map(({id,src,title,level,model,fixtures,prompt,hint,solution,answer,feedback})=>{
 const namespaced=stable(id);
 references.set(namespaced,freeze({grading:selfCheck,solution,answer,feedback}));
 return {id:namespaced,lessonIds:lessonIds(src),title,level,model,
  ...(fixtures===undefined?{}:{fixtures}),prompt,starter:'',hints:hint?[hint]:[],
  independent:level==='independent',grading:selfCheck,executable:false};
});

const checkpointKeys=new Map();
const checkpoint=checkpointPacket.map(({id,src,prompt,diagram,key,why,choices})=>{
 const namespaced=stable(id);
 const stableChoices=choices.map(({id,text})=>({id:stable(id),text}));
 checkpointKeys.set(namespaced,freeze({key:stable(key),why,choices:stableChoices}));
 return {id:namespaced,lessonIds:lessonIds(src),prompt,
  ...(diagram===undefined?{}:{diagram}),choices:stableChoices};
});

const linked=(cards,id)=>cards.filter(card=>card.lessonIds.includes(id)).map(card=>card.id);
const lessons=lessonPacket.map(({id,src,title,formal,plain,model,example})=>({
 id:stable(id),title,theory:formal,plain,
 example:{kind:'simulation-text',diagram:true,code:model,description:example},
 sourceIds:src.map(sourceId),taskIds:linked(tasks,stable(id)),predictionIds:linked(predictions,stable(id)),
}));

export const advancedGit=freeze({
 id:'advanced-git',levelId:'level-1',order:19,practiceMode:'simulation-self-check',
 title:intro.title,goal:intro.goal,lens:intro.lens,plainLabel:intro.plainLabel,
 practiceNotice:intro.notice,legend:intro.legend,sourceIds:intro.src.map(sourceId),
 selfCheckLabel:tr('Сверить с разбором','Талдаумен салыстыру','Compare with the walkthrough'),
 selfCheckNotice:tr(
  'Сначала запиши свой план и ожидаемый результат. Потом проверь ветки, родителей коммитов, индекс и файлы по разбору. Другой план тоже верен, если соблюдены условия задачи. Автоматической проверки текста нет.',
  'Алдымен жоспарың мен күтілетін нәтижені жаз. Содан кейін тармақтарды, коммиттердің ата-аналарын, индекс пен файлдарды талдаумен салыстыр. Тапсырма шарттары орындалса, басқа жоспар да дұрыс. Мәтін автоматты тексерілмейді.',
  'Write your plan and expected result first. Then compare your branch tips, commit parents, index and files with the walkthrough. A different plan can also be correct if it satisfies the task. Free-form text is not graded automatically.'
 ),
 lessons,predictions,tasks,checkpoint,sources,
});

// Request only after saving a draft or explicitly choosing self-check. The
// caller owns UI state. This reveals a reference; it never grades learner text.
export function revealAdvancedGitPractice(taskId,reveal){
 return reveal===true?references.get(taskId)??null:null;
}

// The caller keeps presentation order and progress separate from these
// immutable definitions. Call at submission, never to render the options.
export function reviewAdvancedGitChoice(questionId,choiceId,language){
 if(!languages.includes(language))return null;
 const question=checkpointKeys.get(questionId);
 if(!question||!question.choices.some(choice=>choice.id===choiceId))return null;
 const key=question.choices.find(choice=>choice.id===question.key);
 return {correct:choiceId===key.id,correctChoice:{id:key.id,text:key.text[language]},why:question.why[language]};
}
