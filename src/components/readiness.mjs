export function readinessView(h){
 const {ui,card,link,domain}=h;
 const sections=[
 [ui('Синтаксис и декомпозиция','Синтаксис пен декомпозиция','Syntax and decomposition'),
  ['intro','variables','operators','conditions','loops','functions','vectors','strings'],
  ui('Создать программу, выбрать типы, разложить задачу на методы, проверить границы массивов и строк.','Бағдарлама жасау, тип таңдау, есепті әдістерге бөлу, массив пен жол шектерін тексеру.','Build a program, choose types, split it into methods, and check array and string boundaries.')],
 [ui('ООП и данные','ООП және деректер','Objects and data'),
  ['objects','design','exceptions','containers'],
  ui('Объяснить состояния, ссылки и полиморфизм; обработать исключения; выбрать структуру данных.','Күйді, сілтемені және полиморфизмді түсіндіру; ерекше жағдайды өңдеу; дерек құрылымын таңдау.','Explain state, references, and polymorphism, handle exceptions, and choose data structures.')],
 [ui('Разработка и проверка','Әзірлеу және тексеру','Development and testing'),
  ['extras','workflow'],
  ui('Отлаживать, писать простые проверки, читать документацию и вести историю изменений.','Қатені жөндеу, қарапайым тест жазу, құжаттаманы оқу және өзгеріс тарихын жүргізу.','Debug, write small tests, read documentation, and maintain a change history.')]];
 const items=sections.map(([title,ids,summary])=>{
  const complete=ids.every(id=>domain(id)?.done);
  return card('<h2>'+title+'</h2><p>'+summary+'</p><ul>'+ids.map(id=>{
   const d=domain(id);
   return d?'<li><span aria-hidden="true">'+(d.done?'✓':'○')+'</span> '+link('track/'+id,d.title)+'</li>':'';
  }).join('')+'</ul><p>'+ (complete?ui('Внутренние контрольные точки пройдены.','Ішкі бақылау кезеңдері өтті.','In-app checkpoints passed.'):ui('Ещё есть незавершённые модули.','Аяқталмаған модульдер бар.','Some modules remain.'))+'</p>');
 }).join('');
 return '<div data-readiness><h1>'+ui('Готовность к Level 1','Level 1-ге дайындық','Readiness for Level 1')+'</h1><p>'+
  ui('Следующий уровень: SQL, PostgreSQL и работа в команде. Страница показывает результаты здесь, а не профессиональную сертификацию.','Келесі деңгей: SQL, PostgreSQL және топтық жұмыс. Бұл бет кәсіби сертификат емес, осы жердегі нәтижелерді көрсетеді.','Next: SQL, PostgreSQL, and teamwork. These are course results, not professional certification.')+'</p>'+items+
  card('<h2>'+ui('Самостоятельная работа','Дербес жұмыс','Independent project')+'</h2><p>'+ui('Открой пустой проект в IDE. Собери небольшую программу, проверь её и объясни, почему выбрал такую структуру.','IDE ішінде бос жоба аш. Шағын бағдарлама құрастыр, тексер және құрылымды неге солай таңдағаныңды түсіндір.','Open a blank IDE project. Build a small program, test it, and explain why you chose its structure.')+'</p>'+
  '<p>'+ (h.level?ui('Level 0 зачтён.','Level 0 аяқталды.','Level 0 complete.'):ui('Итоговый зачёт пока не завершён.','Қорытынды тексеру әлі аяқталмады.','The final assessment is not complete yet.'))+'</p>'+
  link('final',ui('Итоговая проверка','Қорытынды тексеру','Final assessment')))+
 '</div>';
}
