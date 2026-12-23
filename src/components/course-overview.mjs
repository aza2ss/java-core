
import {escapeHtml as esc} from './html.mjs';

export function overviewTotals(entries){
 const published=entries.filter(module=>module.status==='available');
 const lessons=published.flatMap(module=>module.lessons);
 const exercises=published.flatMap(module=>module.tasks).filter(task=>
  !task.optional&&(task.kind==='java'||task.kind==='sql'));
 return {modules:published.length,complete:published.filter(module=>module.complete).length,lessons:lessons.length,
  read:lessons.filter(lesson=>lesson.read).length,code:exercises.length,passed:exercises.filter(task=>task.done).length};
}

const data=t=> ' data-total-modules="'+t.modules+'" data-total-lessons="'+t.lessons+
 '" data-total-code-tasks="'+t.code+'" data-read-count="'+t.read+'" data-passed-code="'+t.passed+'"';

export const sqlPublishedCompletion=ui=>ui('Все опубликованные модули Level 1 зачтены.',
 'Жарияланған Level 1 модульдерінің бәрі аяқталды.','All published Level 1 modules are passed.');

export function courseOverview({active,ui,link,meter,java,sql}){
 const totals=overviewTotals(java.modules),inSql=active==='level-1';
 const sqlTotals=inSql?overviewTotals(sql.modules):null;
 const example='<div class="hero-code"><div><span aria-hidden="true"></span><b>'+java.example.label+'</b></div>'+
  '<pre><code>'+java.example.html+'</code></pre><footer><b aria-hidden="true">›</b> '+java.example.output+'</footer></div>';
 const sqlProgress=sqlTotals?'<small data-sql-overview-progress'+data(sqlTotals)+'>'+
  ui('Модули: ','Модульдер: ','Modules: ')+sqlTotals.complete+'/'+sqlTotals.modules+' · '+
  ui('Уроки: ','Сабақтар: ','Lessons: ')+sqlTotals.read+'/'+sqlTotals.lessons+' · '+
  ui('Задачи с кодом: ','Код есептері: ','Coding exercises: ')+sqlTotals.passed+'/'+sqlTotals.code+'</small>':'';
 const sqlNote='<div class="overview-sql-note" data-sql-overview-next><strong>'+
  (inSql?'':ui('Дальше: ','Келесі: ','Next: '))+'PostgreSQL + Git · Level 1</strong>'+
  '<p>'+(sql.finished?sqlPublishedCompletion(ui):ui('От запросов и схем базы до совместной работы с Git.',
    'Сұраныстар мен дерекқор сызбаларынан Git арқылы командалық жұмысқа дейін.',
    'From queries and database design to teamwork with Git.'))+
  ' <a href="#'+esc(sql.resume.path)+'">'+(sql.finished?
    ui('Посмотреть прогресс','Ілгерілеуді көру','View progress'):
    sql.started?ui('Продолжить Level 1','Level 1-ді жалғастыру','Continue Level 1'):
     ui('Открыть уроки Level 1','Level 1 сабақтарын ашу','Open Level 1 lessons'))+' →</a></p>'+sqlProgress+'</div>';
 const counts='<section class="course-summary"'+data(totals)+'>'+
  '<div><strong>'+ui('Прогресс ','Ілгерілеу: ','Progress: ')+'Level 0</strong>'+
  meter(totals.complete,totals.modules,ui('Зачтённые модули','Аяқталған модульдер','Modules passed'))+
  '<small>'+totals.complete+' / '+totals.modules+' '+ui('модулей зачтено','модуль аяқталды','modules passed')+'</small></div>'+
  '<dl class="course-facts"><div><dt>'+ui('Уроки','Сабақтар','Lessons')+'</dt><dd>'+totals.read+' / '+totals.lessons+
  '</dd></div><div><dt>'+ui('Обязательные задачи с кодом','Міндетті код есептері','Required coding exercises')+'</dt><dd>'+
  totals.passed+' / '+totals.code+'</dd></div></dl></section>';
 return '<section class="course-hero" data-course-overview data-course-level="'+esc(active)+'"><div><p class="course-kicker">'+
  java.kicker+'</p><h1>'+java.title+'</h1><p>'+java.summary+'</p><div class="hero-actions">'+
  link(java.resume.path,ui('Продолжить','Жалғастыру','Continue'))+'<span>'+java.resume.name+'</span></div></div>'+example+'</section>'+
  java.setup+sqlNote+counts+'<div class="course-overview-grid overview-details"><section><h2>'+
  ui('Чему ты научишься','Не үйренесің','What you’ll learn')+'</h2><ul class="outcomes">'+
  java.outcomes.map(item=>'<li><span aria-hidden="true">✓</span>'+item+'</li>').join('')+'</ul>'+
  '</section><section><h2>'+ui('Как устроен курс','Курс қалай құрылған','How it works')+'</h2><p>'+java.method+'</p>'+
  '<div class="overview-references"><a href="#'+java.program+'">'+ui('Посмотреть программу','Бағдарлама','View syllabus')+
  '</a><a href="#'+java.sources+'">'+ui('Источники','Дереккөздер','Sources')+'</a></div></section></div>';
}
