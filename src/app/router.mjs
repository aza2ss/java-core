// Route matching has no dependency on the DOM, localStorage, or mastery rules.
export const trackPath=(module,lesson)=>'track/'+module.id+(lesson?'/'+lesson.id:'');
export const trackId=module=>'track-'+module.id;
export const lessonUrl=(module,number)=>'lesson/'+module.id+'/'+number;
const pages=new Set(['route','setup','syllabus','legacy-syllabus','readiness','bookmarks','settings','progress','practice','sources','glossary','final','repeat','levels']);
const sqlPrefixes=new Map([['postgresql','postgresql-intro'],['types','postgresql-types'],['select','postgresql-select'],['filter','postgresql-filter'],['sorting','postgresql-sorting'],['functions','postgresql-functions'],['relationships','postgresql-relationships'],['joins','postgresql-joins'],['aggregates','postgresql-aggregates'],['grouping','postgresql-grouping'],['subqueries','postgresql-subqueries'],['ddl','postgresql-ddl'],['normalization','postgresql-normalization'],['design','postgresql-design'],['crud','postgresql-crud'],['transactions','postgresql-transactions'],['indexes','postgresql-indexes'],['advanced-git','advanced-git'],['teamwork','teamwork']]);
const sqlGradedModules=new Set(['postgresql-select','postgresql-filter','postgresql-sorting','postgresql-functions','postgresql-relationships','postgresql-joins','postgresql-aggregates','postgresql-grouping','postgresql-subqueries','postgresql-ddl','postgresql-normalization','postgresql-design','postgresql-crud','postgresql-transactions','postgresql-indexes','advanced-git','teamwork']);
const sqlRoots=new Map([['database-intro','sql'],...[...sqlPrefixes].map(([prefix,id])=>[id,'sql/'+prefix])]);
export const sqlCourseRoot=id=>sqlRoots.get(id);
export const sqlNavigation=Object.freeze({syllabus:'sql/program',practice:'sql/course/practice',progress:'sql/progress'});
export const sqlReviewPath='sql/review';
const sqlCoursePages=new Map([...Object.entries(sqlNavigation).map(([nav,path])=>[path,nav]),[sqlReviewPath,'review']]);
const sqlTransitionPath=/^sql(?:\/([a-z-]+))?\/(practice|task\/([a-z0-9-]+))\/transition$/;
export function createCourseRouter({curriculum,modules,workbook,transitionTasks}){
 const tracks=new Map(curriculum.map(module=>[module.id,module]));
 const legacy=new Map(modules.map(module=>[module.id,module]));
 const nextModule=module=>curriculum[curriculum.indexOf(module)+1];
 function trackFrom(path){
  const match=/^track\/([a-z-]+)(?:\/([a-z0-9-]+))?$/.exec(path),m=tracks.get(match?.[1]);
  if(!m)return null;
  return {m,lesson:m.lessons.find(l=>l.id===match[2])};
 }
 function lessonAt(path){
  const match=/^lesson\/([a-z-]+)\/([1-9]\d*)$/.exec(path),m=legacy.get(match?.[1]);
  if(!m)return null;
  const n=Number(match[2]);
  return n<=(workbook[m.id]?.length??0)?{m,n}:null;
 }
 function transitionFrom(path){
  const match=/^transition\/([a-z-]+)\/([a-z-]+)(?:\/([a-z0-9-]+))?(?:\/([a-z0-9-]+))?$/.exec(path);
  if(!match)return null;
  const [,from,to,step,repeatTask]=match,m=tracks.get(from);
  if(!m)return null;
  const next=nextModule(m),repeat=step==='repeat',id=repeat?repeatTask:step;
  if(to!==(next?.id??'final')||repeatTask&&!repeat)return null;
  const task=id?transitionTasks(m).find(t=>t.id===id):null;
  return id&&!task?null:{m,next,repeat,task};
 }
 function activeModule(path){
  return lessonAt(path)?.m??legacy.get(path)??modules.find(m=>path==='quiz/'+m.id||m.tasks.some(t=>path==='task/'+t.id));
 }
 function resolve(hash){
  const path=hash.replace(/^#/,'')||'route';
  const overviewLevel=path==='route/java'?'level-0':path==='route/sql'?'level-1':null;
  if(overviewLevel)return {path,kind:'route',view:'home',nav:'route',overviewLevel};
  const sqlNav=sqlCoursePages.get(path);
  if(sqlNav)return {path,kind:'sql',view:'course',nav:sqlNav,sql:{view:'course-'+sqlNav}};
  const transition=sqlTransitionPath.exec(path);
  if(transition){
   const moduleId=transition[1]?sqlPrefixes.get(transition[1]):'database-intro';
   const taskId=transition[3];
   if(moduleId&&(!taskId||moduleId==='database-intro'||sqlGradedModules.has(moduleId)))
    return {path,kind:'sql',view:'course',nav:'practice',
     sql:{view:taskId?'task':'practice',moduleId,viaTransition:true,...(taskId?{id:taskId}:{})}};
  }
  const chapter=/^sql\/([a-z-]+)(?:\/((lesson|task)\/([a-z0-9-]+)|practice|checkpoint|sources))?$/.exec(path);
  const chapterId=sqlPrefixes.get(chapter?.[1]);
  const moduleId=chapter?.[3]==='task'&&!sqlGradedModules.has(chapterId)?null:chapterId;
  const detail=/^sql\/(lesson|task)\/([a-z0-9-]+)$/.exec(path);
  const sqlPage=/^sql\/(practice|checkpoint|sources)$/.exec(path);
  if(moduleId||path==='sql'||detail||sqlPage){
   const sql=moduleId?{view:chapter[3]??chapter[2]??'module',...(chapter[4]?{id:chapter[4]}:{}),moduleId}:
    detail?{view:detail[1],id:detail[2]}:{view:sqlPage?.[1]??'module'};
   return {path,kind:'sql',view:sql.view==='lesson'?'reading':'course',nav:['task','practice'].includes(sql.view)?'practice':'syllabus',sql};
  }
  const bridge=transitionFrom(path),track=trackFrom(path),reading=lessonAt(path),module=legacy.get(path);
  const taskPath=path.startsWith('task/'),independent=path.startsWith('independent/'),quiz=path.startsWith('quiz/');
  const extension=path==='extension'||path.startsWith('extension/');
  const view=path==='route'?'home':path==='setup'?'setup':bridge?.task||taskPath||independent?'lab':reading||track?.lesson?'reading':'course';
  const nav=track||path==='legacy-syllabus'||(activeModule(path)&&!taskPath)||extension?'syllabus':
   bridge||taskPath?'practice':path==='repeat'||path==='final'||quiz?'progress':path;
  const route={path,view,nav};
  if(bridge)return {...route,kind:'transition',bridge};
  if(track)return {...route,kind:track.lesson?'lesson':'module',track};
  if(reading)return {...route,kind:'legacy-lesson',reading};
  if(module)return {...route,kind:'legacy-module',module};
  if(pages.has(path))return {...route,kind:path};
  if(path==='banking-project'||/^banking\/\d+$/.test(path))return {...route,kind:'banking',stage:Math.max(1,Math.min(14,Number(path.split('/')[1])||1))};
  if(extension)return {...route,kind:'extension',slug:path.slice('extension/'.length)};
  if(quiz)return {...route,kind:'quiz',id:path.split('/')[1]};
  if(taskPath||independent)return {...route,kind:'exercise',id:path.split('/')[1],independent};
  return {...route,kind:'unknown'};
 }
 return {resolve,trackFrom,lessonAt,transitionFrom,activeModule,nextModule};
}
