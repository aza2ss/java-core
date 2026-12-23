export const locales=Object.freeze(['ru','kk','en']);
const statusSet=new Set(['available','development','planned','archived']);
const slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const nonempty=s=>typeof s==='string'&&s.trim().length>0;
const own=(o,k)=>Object.hasOwn(o,k);
const catalog=[
  ['modules','module'],['lessons','lesson'],['tasks','task'],['questions','question'],
  ['projects','project'],['sources','source'],['legacyModules','legacy-module']
];

export function validateRegistry(r){
  const issues=[], records=new Map();
  const fail=(code,at,detail)=>issues.push({code,at,detail});
  const levels=r.levels??{};
  const locale=(v,where)=>{
    for(const lang of locales)
      if(!nonempty(v?.[lang]))fail('locale',where,lang);
  };
  const index=(type,id,node)=>{
    const key=type+':'+id;
    if(records.has(key))fail('duplicate-id',key,id);
    else records.set(key,{node,type});
    if(type!=='source'&&!slug.test(id??''))fail('id',key,id);
    if(!(Number.isInteger(node.revision)&&node.revision>0)&&!nonempty(node.revision))
      fail('revision',key,node.revision);
  };
  for(const [id,l] of Object.entries(levels)){
    index('level',l.id,l);
    if(id!==l.id||!statusSet.has(l.status)) fail('level-id-status',id,l.status);
    locale(l.title,id+'.title');locale(l.description,id+'.description');
  }
  for(const [list,type] of catalog) for(const item of r[list]??[]) index(type,item.id,item);
  function ref(id,where,owner=null){
    const item=records.get(id);
    if(!item){fail('missing-ref',where,id);return;}
    if(owner?.levelId&&item.node.levelId&&item.node.levelId!==owner.levelId)
      fail('level-ref',where,id);
    return item.node;
  }
  function ids(xs,type,where,owner,expectedModule){
    if(!Array.isArray(xs)){fail('reference-list',where,type);return;}
    if(new Set(xs).size!==xs.length)fail('duplicate-ref',where,type);
    for(const id of xs){
      const item=ref(type+':'+id,where,owner);
      if(item&&expectedModule!==undefined&&item.moduleId!==expectedModule)
        fail('module-ref',where,id);
    }
  }
  const moduleOrder=id=>records.get('module:'+id)?.node.order;
  for(const [id,l] of Object.entries(levels)){
    ids(l.moduleIds,'module',id+'.moduleIds',{levelId:id});
    const current=(r.modules??[]).filter(m=>m.levelId===id).map(m=>m.id);
    if(!Array.isArray(l.moduleIds)||current.join()!==l.moduleIds.join()||
      (l.status!=='available'&&current.length))
      fail('level-content',id,current);
  }
  for(const [key,{node:n,type}] of records){
    if(type==='source'){
      if(n.kind==='label'&&(!nonempty(n.title)||n.url!==null))fail('source',key,n.kind);
      else if(n.kind==='url'){
        try{if(new URL(n.url).protocol!=='https:')fail('source',key,n.url);}
        catch{fail('source',key,n.url);}
      }else if(n.kind!=='label')fail('source',key,n.kind);
      continue;
    }
    if(type==='level')continue;
    if(!own(levels,n.levelId)||levels[n.levelId].status!=='available')
      fail('level-content',key,n.levelId);
    if(n.moduleId!==null)ref('module:'+n.moduleId,key+'.moduleId',n);
    else if(['module','lesson','project'].includes(type)||type==='task'&&n.scope!=='assessment'||
      type==='question'&&!['legacy','final'].includes(n.scope))fail('module-ref',key,null);
    for(const kind of ['referenceIds','prerequisiteIds']){
      if(!Array.isArray(n[kind])){fail('reference-list',key,kind);continue;}
      if(new Set(n[kind]).size!==n[kind].length)fail('duplicate-ref',key,kind);
      for(const id of n[kind]){
        const target=ref(id,key+'.'+kind,n);
        if(!target||kind!=='prerequisiteIds')continue;
        const targetType=records.get(id).type;
        const chronological=(targetType===type&&target.order<n.order)||
          (type==='project'&&targetType==='lesson'&&moduleOrder(target.moduleId)<=moduleOrder(n.moduleId));
        if(!chronological||id===key)fail('prerequisite-order',key,id);
      }
    }
    if(type==='module'||type==='legacy-module'){
      locale(n.title,key+'.title');
      ids(n.sourceIds,'source',key+'.sourceIds',n);
      ids(n.taskIds,'task',key+'.taskIds',n,type==='module'?n.id:undefined);
      ids(n.questionIds,'question',key+'.questionIds',n,type==='module'?n.id:undefined);
      if(type==='module'){
        ids(n.lessonIds,'lesson',key+'.lessonIds',n,n.id);
        ids(n.projectIds,'project',key+'.projectIds',n,n.id);
        ids(n.targetedTaskIds,'task',key+'.targetedTaskIds',n,n.id);
        ids(n.activityQuestionIds,'question',key+'.activityQuestionIds',n,n.id);
        if(n.activityIds?.join()!==n.activityQuestionIds?.map(id=>records.get('question:'+id)?.node.storageId).join())
          fail('activity-storage-mapping',key,n.activityIds);
        for(const id of n.activityQuestionIds??[]) if(records.get('question:'+id)?.node.scope!=='lesson')
          fail('activity-scope',key,id);
        const listed=(r.lessons??[]).filter(l=>l.moduleId===n.id&&l.scope==='core').map(l=>l.id);
        if(listed.join()!==n.lessonIds?.join())fail('module-lesson-order',key,listed);
      }else for(const path of n.lessonPaths??[])
        if(!own(r.legacyRoutes??{},path))fail('legacy-route',key,path);
    }
    if(type==='lesson'){
      locale(n.title,key+'.title');locale(n.goal,key+'.goal');locale(n.experiment,key+'.experiment');
      for(const [i,s] of (n.theory??[]).entries()){
        if(s.title!==null)locale(s.title,key+'.theory.'+i+'.title');
        locale(s.text,key+'.theory.'+i+'.text');
      }
      if(!n.theory?.length)fail('theory',key,null);
      for(const [i,s] of (n.mistakes??[]).entries())locale(s.text,key+'.mistakes.'+i);
      for(const field of ['plain','investigate']) if(n[field]!==null)locale(n[field],key+'.'+field);
      if(n.table){
        const cols=n.table.headers?.length??0;
        n.table.headers?.forEach((v,i)=>locale(v,key+'.table.header.'+i));
        if(!cols||!n.table.rows?.length)fail('table',key,cols);
        n.table.rows?.forEach((row,i)=>{
          if(row.length!==cols)fail('table-width',key,i);
          row.forEach((v,j)=>locale(v,key+'.table.'+i+'.'+j));
        });
      }
      ids(n.sourceIds,'source',key+'.sourceIds',n);
      ids(n.taskIds,'task',key+'.taskIds',n,n.moduleId);
      ids(n.questionIds,'question',key+'.questionIds',n,n.moduleId);
      for(const q of n.questionIds??[])if(records.get('question:'+q)?.node.lessonId!==n.id)
        fail('lesson-ref',key,q);
      if(!n.examples?.length)fail('examples',key,null);
      for(const ex of n.examples??[]){
        if(n.levelId==='level-0'){
          if(!['java','shell'].includes(ex.format)||!nonempty(ex.code)||typeof ex.input!=='string'||typeof ex.output!=='string')fail('example',key,ex.format);
        }else if(n.levelId==='level-1'){
          locale(ex.description,key+'.example.description');
          if(!['java','sql','shell','explanation'].includes(ex.format)||ex.format!=='explanation'&&!nonempty(ex.code)||
            !Array.isArray(ex.columns)||!Array.isArray(ex.rows)||ex.rows.some(row=>!Array.isArray(row)||row.length!==ex.columns.length))
            fail('example',key,ex.format);
        }
      }
    }
    if(type==='task'){
      if(n.title!==null)locale(n.title,key+'.title');
      if(n.kind!=='git')locale(n.brief,key+'.brief');
      if(n.kind==='git-manual')locale(n.manualAnswer,key+'.manualAnswer');
      if(n.kind==='sql'&&(n.levelId!=='level-1'||!['any','exact'].includes(n.orderPolicy)||!Array.isArray(n.columns)||!n.columns.length||!n.columns.every(nonempty)||
        !Array.isArray(n.expectedRows)||n.expectedRows.some(row=>!Array.isArray(row)||row.length!==n.columns.length)))fail('sql-task-contract',key,n.orderPolicy);
      if(['schema','teamwork-scenario'].includes(n.kind)){
        const fields=n.fields,solutions=n.solutions;
        if(n.levelId!=='level-1'||!nonempty(n.diagram)||!Array.isArray(fields)||!fields.length||fields.length>8||
           !Array.isArray(solutions)||!solutions.length||solutions.length>8){
          fail(n.kind+'-task-contract',key,null);
        }else{
          const optionIds=new Map();
          for(const f of fields){
            if(!f||!slug.test(f.id??'')||optionIds.has(f.id)||!Array.isArray(f.options)||f.options.length<2||f.options.length>8){
              fail('schema-field',key,f?.id);continue;
            }
            locale(f.label,key+'.field.'+f.id);locale(f.explain,key+'.explain.'+f.id);
            const ids=new Set();
            for(const o of f.options){
              if(!o||!slug.test(o.id??'')||ids.has(o.id)){fail('schema-option',key,o?.id);continue;}
              ids.add(o.id);locale(o.label,key+'.option.'+o.id);
            }
            optionIds.set(f.id,ids);
          }
          for(const solution of solutions)if(!solution||Object.keys(solution).length!==optionIds.size||
             [...optionIds].some(([id,choices])=>!choices.has(solution[id])))fail('schema-solution',key,solution);
        }
      }
      for(const p of n.pointers??[]){
        const t=ref(p,key+'.pointers',n);
        if(t&&(t.moduleId!==n.moduleId||!p.startsWith('lesson:')))fail('module-ref',key,p);
      }
    }
    if(type==='question'){
      locale(n.prompt,key+'.prompt');locale(n.rationale,key+'.rationale');
      for(const [i,o] of (n.options??[]).entries())locale(o,key+'.options.'+i);
      if((n.options?.length??0)<2||!Number.isInteger(n.answer)||!n.options[n.answer])fail('answer',key,n.answer);
      if(n.lessonId){
        const l=ref('lesson:'+n.lessonId,key+'.lessonId',n);
        if(l&&(l.moduleId!==n.moduleId||!l.questionIds.includes(n.id)))fail('lesson-ref',key,n.lessonId);
      }
    }
    if(type==='project'){
      for(const label of ['title','goal','brief','review'])locale(n[label],key+'.'+label);
      if(!['java','git'].includes(n.kind)||n.kind==='java'&&!n.examples?.length)fail('project',key,n.kind);
    }
  }
  for(const [path,route] of Object.entries(r.legacyRoutes??{})){
    if(route.path!==path||!path||path.startsWith('#'))fail('legacy-route',path,route.path);
    ref(route.targetId,path+'.targetId');
    for(const id of route.relatedIds??[]) ref(id,path+'.relatedIds');
  }
  // Cycle detection is independent of position checking: a cycle must fail
  // even if authored order metadata is later edited to hide the bad edge.
  const stack=new Set(),visited=new Set();
  function visit(key){
    if(stack.has(key)){fail('prerequisite-cycle',key,[...stack,key]);return;}
    if(visited.has(key)||!records.has(key))return;
    stack.add(key);
    for(const id of records.get(key).node.prerequisiteIds??[])visit(id);
    stack.delete(key);
    visited.add(key);
  }
  for(const key of records.keys())visit(key);
  return issues;
}
