
import {escapeHtml as esc} from './html.mjs';

export function overviewTotals(entries){
 const published=entries.filter(module=>module.status==='available');
 const lessons=published.flatMap(module=>module.lessons);
 const exercises=published.flatMap(module=>module.tasks).filter(task=>
  !task.optional&&(task.kind==='java'||task.kind==='sql'));
 return {modules:published.length,complete:published.filter(module=>module.complete).length,lessons:lessons.length,
  read:lessons.filter(lesson=>lesson.read).length,code:exercises.length,passed:exercises.filter(task=>task.done).length};
}

export function courseOverview({active,ui,link,meter,java,sql}){
 const heading=ui('Обзор учебных направлений','Оқу бағыттарына шолу','Course overviews');
 const selected=active==='level-1'?sql:java;
 const totals=overviewTotals(selected.modules);
 const paths=[{id:'level-0',path:'route/java',title:'Java Core',level:'Level 0'},
  {id:'level-1',path:'route/sql',title:'SQL / PostgreSQL',level:'Level 1'}];
 const action=selected.started?ui('Продолжить','Жалғастыру','Continue'):
  active==='level-1'?ui('Начать SQL','SQL-ді бастау','Start SQL'):ui('Начать Java','Java-ны бастау','Start Java');
 const courseNav='<nav class="overview-courses" aria-label="'+heading+'">'+paths.map(entry=>
  '<a href="#'+entry.path+'"'+(active===entry.id?' aria-current="page"':'')+
  '><strong>'+entry.title+'</strong><small>'+entry.level+'</small></a>').join('')+'</nav>';
 const example='<div class="hero-code"><div><span aria-hidden="true"></span><b>'+selected.example.label+'</b></div>'+
  '<pre><code>'+selected.example.html+'</code></pre><footer><b aria-hidden="true">›</b> '+selected.example.output+'</footer></div>';
 const counts='<section class="course-summary" data-total-modules="'+totals.modules+'" data-total-lessons="'+totals.lessons+
  '" data-total-code-tasks="'+totals.code+'" data-read-count="'+totals.read+'" data-passed-code="'+totals.passed+'">'+
  '<div><strong>'+ui('Прогресс ','Ілгерілеу: ','Progress: ')+selected.level+'</strong>'+
  meter(totals.complete,totals.modules,ui('Зачтённые модули','Аяқталған модульдер','Modules passed'))+
  '<small>'+totals.complete+' / '+totals.modules+' '+ui('модулей зачтено','модуль аяқталды','modules passed')+'</small></div>'+
  '<dl class="course-facts"><div><dt>'+ui('Уроки','Сабақтар','Lessons')+'</dt><dd>'+totals.read+' / '+totals.lessons+
  '</dd></div><div><dt>'+ui('Обязательные задачи с кодом','Міндетті код есептері','Required coding exercises')+'</dt><dd>'+
  totals.passed+' / '+totals.code+'</dd></div></dl></section>';
 return courseNav+'<section class="course-hero" data-course-overview data-course-level="'+esc(active)+'"><div><p class="course-kicker">'+
  selected.kicker+'</p><h1>'+selected.title+'</h1><p>'+selected.summary+'</p><div class="hero-actions">'+link(selected.resume.path,action)+
  '<span>'+selected.resume.name+'</span></div></div>'+example+'</section>'+selected.setup+
  counts+'<div class="course-overview-grid overview-details"><section><h2>'+ui('Чему ты научишься','Не үйренесің','What you’ll learn')+
  '</h2><ul class="outcomes">'+selected.outcomes.map(item=>'<li><span aria-hidden="true">✓</span>'+item+'</li>').join('')+'</ul>'+
  '</section><section><h2>'+ui('Как устроен курс','Курс қалай құрылған','How it works')+'</h2><p>'+selected.method+'</p>'+
  '<div class="overview-references"><a href="#'+selected.program+'">'+ui('Посмотреть программу','Бағдарламаны көру','View syllabus')+
  '</a><a href="#'+selected.sources+'">'+ui('Источники','Дереккөздер','Sources')+'</a></div></section></div>';
}
