import {levelRegistry} from '../app/registry.mjs';
import {sqlCatalogue} from '../../content/level-1/catalogue.mjs';
import {curriculum} from '../../content/level-0/curriculum.mjs';
import {targetedPractice} from '../../content/level-0/targeted-practice.mjs';
import {moduleAssessmentBank} from '../../content/level-0/module-assessment.mjs';
import {bankingStages} from '../../content/level-0/banking-project.mjs';
import {bankingBridges} from '../../content/level-0/foundations-plus.mjs';
import {gitActivities} from '../../content/level-0/git-simulator.mjs';
import {extensionLessons} from '../../content/extension/lessons.mjs';
import {modules as legacyModules, questionBank, examQuestions, finalTask, finalDrills, finalPractice, extrasPractice, extensionPractice} from '../../course-runtime.mjs';
import {workbook,workbookReferences,workbookDepth} from '../../workbook.mjs';
import {englishWorkbookDepth} from '../../english-workbook.mjs';
import {FINAL_REVISION} from '../../mastery.mjs';
import {validateRegistry} from './validate.mjs';

const levelId='level-0';
const base=(id,moduleId,scope,order)=>({id,levelId,moduleId,scope,order,revision:1,prerequisiteIds:[],referenceIds:[]});
const lessonQuestionId=(id,kind)=>'lesson-'+kind+'-'+id;
const unique=v=>[...new Set(v)];
const tr=(ru,kk,en)=>({ru,kk,en});

function buildRegistry(){
  const modules=[],lessons=[],tasks=[],questions=[],projects=[];
  const sources=new Map(),legacyRoutes=Object.create(null);
  const routes=new Map(), extensionOwners=new Map();
  const addSource=(kind,key,title=null)=>{
    const id=kind+':'+key;
    const existing=sources.get(id);
    if(!existing || title&&!existing.title) sources.set(id,{
      id,kind,revision:1,title:kind==='label'?key:title,
      url:kind==='url'?key:null
    });
    return id;
  };
  const putRoute=(path,targetId,relatedIds=[])=>{
    if(Object.hasOwn(legacyRoutes,path))throw Error('Duplicate legacy route: '+path);
    legacyRoutes[path]={path,targetId,relatedIds};
  };
  const putQuestion=(q,identity,kind,lessonId=null,storageId=identity.id)=>questions.push({
    ...identity,kind,lessonId,storageId,
    storageScope:identity.scope==='lesson'?'lessonChecks':identity.scope==='extension'?'extension':'quiz',
    prompt:q.prompt??q.question,options:q.options,answer:q.answer,
    rationale:q.why,code:q.code||null,skillId:q.skillId??null
  });
  const javaTasks=new Map([...legacyModules.flatMap(m=>m.tasks),...extrasPractice].map(t=>[t.id,t]));
  const addJava=(t,m,scope)=>{
    if(!t) throw Error('Unresolved Java task for '+m);
    const node={...base(t.id,m,scope,tasks.length+1),kind:'java',title:t.title??null,brief:t.text,
      grade:t.grade??null,optional:t.optional===true,soloOnly:t.soloOnly===true,
      example:t.sample?{input:t.sample[0],output:t.sample[1]}:null,
      pointers:(t.lessons??[]).map(id=>'lesson:'+id),
      grading:t.contract?{id:t.contract,revision:t.contractRevision??null}:null,
      legacyModuleId:legacyModules.find(l=>l.tasks.some(old=>old.id===t.id))?.id??null,
      route:'task/'+t.id};
    tasks.push(node);
    putRoute(node.route,'task:'+t.id);
    return node;
  };
  let previousModule=null,previousLesson=null;
  for(const [i,c] of curriculum.entries()){
    const sourceIds=unique(c.sources.map(label=>addSource('label',label)));
    const moduleQuestionIds=(moduleAssessmentBank[c.id]??[]).map(q=>q.id);
    const m={
      ...base(c.id,c.id,'core',i+1), title:c.title,goal:null,
      route:'track/'+c.id,checkpointRoute:'quiz/track-'+c.id,
      lessonIds:c.lessons.map(l=>l.id), taskIds:[...c.taskIds,...c.gitIds],
      targetedTaskIds:(targetedPractice[c.id]??[]).map(t=>t.id),
      questionIds:moduleQuestionIds, activityIds:[...c.activityIds],
      activityQuestionIds:c.activityIds.map(id=>c.lessons.some(l=>l.id===id)?lessonQuestionId(id,'predict'):
        lessonQuestionId(id.replace(/-check$/,''),'check')),
      sourceIds,
      projectIds:['bank-'+c.bankId], legacyModuleId:c.legacy
    };
    if(previousModule) m.prerequisiteIds.push('module:'+previousModule);
    previousModule=c.id; modules.push(m);
    for(const id of c.taskIds) addJava(javaTasks.get(id),m.id,'core');
    for(const t of targetedPractice[c.id]??[]) addJava(t,m.id,'targeted');
    for(const id of c.gitIds){
      const git=gitActivities.find(x=>x.id===id);
      if(!git) throw Error('Missing Git exercise: '+id);
      tasks.push({...base(id,m.id,'core',tasks.length+1),kind:'git',title:git.title,
        route:m.route,brief:null,grading:null,optional:false,steps:git.steps,pointers:[]});
    }
    for(const q of moduleAssessmentBank[c.id]??[])
      putQuestion(q,base(q.id,m.id,'module',questions.length+1),q.kind);
    for(const l of c.lessons){
      const theory=[{title:null,text:l.theory},...(l.depth??[])];
      const lesson={
        ...base(l.id,m.id,'core',lessons.length+1),title:l.title,goal:l.goal,theory,plain:l.plain,
        examples:[{format:m.id==='workflow'?'shell':'java',code:l.code,input:l.input,output:l.output}],
        experiment:l.modify, investigate:l.investigate, mistakes:[],
        route:m.route+'/'+l.id, table:l.table??null,
        taskIds:unique([...(l.practiceId?[l.practiceId]:[]),...(targetedPractice[c.id]??[])
          .filter(t=>t.lessons?.includes(l.id)).map(t=>t.id)]),
        questionIds:[lessonQuestionId(l.id,'predict'),...(l.check?[lessonQuestionId(l.id,'check')]:[])], sourceIds:[], sourceScope:'module',
        legacyRoute:l.legacy?'lesson/'+l.legacy:null
      };
      if(l.sample)lesson.examples.push({format:'java',...l.sample});
      if(previousLesson)lesson.prerequisiteIds.push('lesson:'+previousLesson);
      previousLesson=l.id;
      if(l.legacy){
        const [old,pos]=l.legacy.split('/');
        const legacy=workbookDepth[old]?.[Number(pos)-1], en=englishWorkbookDepth[old]?.[Number(pos)-1];
        // Older reading material has a labelled common-error block. Do not
        // present it as newly authored, or invent one for unaliased lessons.
        if(legacy?.[2]&&legacy?.[3]&&en?.[1])
          lesson.mistakes.push({scope:'legacy',text:tr(legacy[2],legacy[3],en[1])});
        putRoute(lesson.legacyRoute,'legacy-module:'+old,['lesson:'+l.id]);
      }
      if(l.extension)extensionOwners.set(l.extension,lesson);
      lessons.push(lesson); routes.set(lesson.route,l.id);
      putQuestion(l.predict,base(lessonQuestionId(l.id,'predict'),m.id,'lesson',questions.length+1),'prediction',l.id,l.id);
      if(l.check)putQuestion(l.check,base(lessonQuestionId(l.id,'check'),m.id,'lesson',questions.length+1),'transfer',l.id,l.id+'-check');
    }
  }
  for(const e of extensionLessons){
    const owner=extensionOwners.get(e.id);
    if(!owner)throw Error('No Level 0 cross-reference for extension '+e.id);
    const route='extension/'+e.id;
    const questionId='extension-'+e.id;
    const lesson={...base(e.id,owner.moduleId,'extension',lessons.length+1),
      route,title:e.title,goal:e.goal,theory:e.sections,plain:null,mistakes:[],
      examples:[{format:'java',code:e.code,input:'',output:e.exampleOutput}],
      experiment:e.practice,investigate:null,table:null,
      taskIds:e.id==='streams'?extensionPractice.map(t=>t.id):[],
      questionIds:[questionId],sourceIds:e.sources.map(s=>addSource('url',s.url,s.title)),
      sourceScope:'lesson',legacyRoute:null,referenceIds:['lesson:'+owner.id]};
    owner.referenceIds.push('lesson:'+e.id);
    lessons.push(lesson);
    putQuestion(e.question,base(questionId,owner.moduleId,'extension',questions.length+1),'transfer',e.id,e.id);
    putRoute(route,'lesson:'+e.id,['lesson:'+owner.id]);
  }
  for(const t of extensionPractice) addJava(t,extensionOwners.get('streams').moduleId,'extension');
  for(const t of [finalTask,...finalPractice,...finalDrills]) addJava(t,null,'assessment');
  const examIds=new Set(examQuestions.map(q=>q.id));
  const legacyQuestionOwners=new Map(legacyModules.flatMap(m=>m.questions.map(q=>[q.id,m.id])));
  for(const q of questionBank){
    const final=examIds.has(q.id);
    const node=base(q.id,null,final?'final':'legacy',questions.length+1);
    if(final)node.revision=FINAL_REVISION;
    putQuestion(q,node,q.kind??'multiple-choice');
    questions.at(-1).legacyModuleId=legacyQuestionOwners.get(q.id)??null;
    questions.at(-1).topicId=q.topicId??null;
  }
  const old=legacyModules.map(m=>{
    const relatedIds=modules.filter(n=>n.legacyModuleId===m.id).map(n=>'module:'+n.id);
    const ref='legacy-module:'+m.id;
    putRoute(m.id,ref,relatedIds);
    putRoute('quiz/'+m.id,ref,relatedIds);
    for(const t of m.gitPractice??[]){
      tasks.push({...base(t.id,'workflow','legacy',tasks.length+1),kind:'git-manual',
        title:t.title,brief:t.text,route:m.id,optional:false,grading:null,pointers:[],manualAnswer:t.check});
    }
    const urls=workbookReferences[m.id]??[];
    const sourceIds=urls.map(url=>addSource('url',url));
    return {...base(m.id,null,'legacy',legacyModules.indexOf(m)+1),title:m.title,
      lessonPaths:(workbook[m.id]??[]).map((_,i)=>'lesson/'+m.id+'/'+(i+1)),
      sourceIds,taskIds:[...m.tasks,...(m.gitPractice??[])].map(t=>t.id),
      questionIds:m.questions.map(q=>q.id), referenceIds:relatedIds};
  });
  for(const [i,stage] of bankingStages.entries()){
    const m=curriculum.find(c=>c.bankId===i+1);
    const bridge=bankingBridges[i];
    if(!m||bridge?.stage!==i+1)throw Error('Unmapped Banking stage: '+stage.id);
    const refIds=bridge.refs.map(ref=>{
      const id=routes.get(ref.path);
      if(!id)throw Error('Banking stage points to missing lesson: '+ref.path);
      return 'lesson:'+id;
    });
    projects.push({...base(stage.id,m.id,'project',i+1),title:stage.title,
      goal:bridge.goal,brief:stage.brief,review:stage.review,
      examples:stage.examples,kind:stage.examples.length?'java':'git',
      route:'banking/'+(i+1),prerequisiteIds:[...(i?[('project:'+bankingStages[i-1].id)]:[]),...refIds]
    });
  }
  putRoute('banking-project','project:'+projects[0].id);

  // SQL data is an additional real level, validated without mixing its references with Java.
  for(const {module:db,root:sqlModuleRoute,order} of sqlCatalogue){
  const sqlId=db.levelId,sqlModule=db.id;
  const sqlBase=(id,scope,order)=>({...base(id,sqlModule,scope,order),levelId:sqlId});
  const sourceMap=new Map(db.sources.map(ref=>[ref.id,addSource('url',ref.url,ref.title.ru)]));
  modules.push({...sqlBase(sqlModule,'core',order),title:db.title,goal:db.goal,route:sqlModuleRoute,checkpointRoute:sqlModuleRoute+'/checkpoint',
    lessonIds:db.lessons.map(l=>l.id),taskIds:db.tasks.map(t=>t.id),targetedTaskIds:[],questionIds:db.checkpoint.map(q=>q.id),
    activityIds:[],activityQuestionIds:[],projectIds:[],sourceIds:[...sourceMap.values()],legacyModuleId:null});
  for(const path of [sqlModuleRoute,...['practice','checkpoint','sources'].map(part=>sqlModuleRoute+'/'+part)])putRoute(path,'module:'+sqlModule);
  for(const t of db.tasks){
    const route=sqlModuleRoute+'/task/'+t.id;
    tasks.push({...sqlBase(t.id,'core',tasks.length+1),kind:t.kind??'sql',title:t.title,brief:t.prompt,route,optional:t.optional===true,
      independent:t.independent,...(['schema','teamwork-scenario'].includes(t.kind)?{fields:t.fields,solutions:t.solutions,diagram:t.diagram}:
       {columns:t.columns,expectedRows:t.expectedRows,orderPolicy:t.order}),grading:null,
      pointers:db.lessons.filter(l=>l.taskIds.includes(t.id)).map(l=>'lesson:'+l.id)});
    putRoute(route,'task:'+t.id);
  }
  for(const [index,l] of db.lessons.entries()){
    const route=sqlModuleRoute+'/lesson/'+l.id,ex=l.example;
    const format=['powershell','psql','terminal'].includes(ex?.language)?'shell':ex?.language??'explanation';
    lessons.push({...sqlBase(l.id,'core',index+1),title:l.title,goal:l.goal,theory:[{title:null,text:l.theory}],
      plain:l.plain,mistakes:l.mistake?[{text:l.mistake}]:[],examples:ex?[{format,code:ex.code??null,
        description:ex.description,columns:ex.columns??[],rows:ex.rows??[]}]:[],experiment:l.goal,investigate:null,table:null,route,
      taskIds:l.taskIds,questionIds:l.question?[l.question.id]:[],sourceIds:l.sourceIds.map(id=>sourceMap.get(id)),
      prerequisiteIds:index?['lesson:'+db.lessons[index-1].id]:[],sourceScope:'lesson',legacyRoute:null});
    putRoute(route,'lesson:'+l.id);
    if(l.question)putQuestion(l.question,sqlBase(l.question.id,'lesson',questions.length+1),'transfer',l.id);
  }
  for(const q of db.checkpoint)putQuestion(q,sqlBase(q.id,'module',questions.length+1),'multiple-choice');
  }
  return {
    levels:Object.fromEntries(levelRegistry.map(l=>[l.id,{...l,revision:1,moduleIds:modules.filter(m=>m.levelId===l.id).map(m=>m.id)} ])),
    modules,lessons,tasks,questions,projects,sources:[...sources.values()],legacyModules:old,legacyRoutes
  };
}

export const contentRegistry=buildRegistry();
export const checkContentRegistry=(registry=contentRegistry)=>validateRegistry(registry);
export const getModule=id=>contentRegistry.modules.find(m=>m.id===id);
export const getLesson=id=>contentRegistry.lessons.find(l=>l.id===id);
