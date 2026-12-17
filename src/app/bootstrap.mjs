const languages=[['ru','Русский'],['kk','Қазақша'],['en','English']];
/** Coordinates shell UI and route focus; course pages and progress decisions are provided by the caller. */
export function createBrowserShell({document,window,main,render,getState,persist,ui,l,isLabExpanded,levelControls}){
 const $=selector=>document.querySelector(selector);
 function applyChrome(){
  const state=getState();
  if(document.documentElement.dataset)document.documentElement.dataset.theme=state.theme;
  document.body.dataset.sidebarCollapsed=String(state.sidebarCollapsed);
  document.body.dataset.labExpanded=String(isLabExpanded());
  const toggle=$('#toggle-sidebar');
  if(toggle){
   toggle.setAttribute('aria-expanded',String(!state.sidebarCollapsed));
   toggle.setAttribute('aria-label',state.sidebarCollapsed?l('Показать боковую панель','Бүйір панельді көрсету','Show sidebar'):l('Свернуть боковую панель','Бүйір панельді жасыру','Hide sidebar'));
   toggle.onclick=()=>{state.sidebarCollapsed=!state.sidebarCollapsed;persist();applyChrome();};
  }
  $('#header-settings')?.setAttribute('aria-label',l('Настройки','Баптаулар','Settings'));
 }
 function paint(route,targets){
  const state=getState();
  document.documentElement.lang=state.lang;
  applyChrome();
  document.body.dataset.view=route.view;
  const nav=$('#nav');
  nav.setAttribute('aria-label',l('Разделы','Бөлімдер'));
  $('.skip').textContent=l('К содержанию','Мазмұнға');
  const items=[['route',ui('Обзор','Шолу','Overview')],['syllabus',ui('Программа','Бағдарлама','Syllabus')],
   ['practice',ui('Практика','Практика','Practice')],['progress',ui('Прогресс','Ілгерілеу','Progress')]];
  nav.innerHTML=items.map(([id,label])=>'<a href="#'+(targets?.[id]??id)+'" '+(route.nav===id?'aria-current="page" class="active"':'')+'>'+label+'</a>').join('');
  const picker=$('#level-picker');
  if(picker&&levelControls){picker.innerHTML=levelControls.renderPicker();levelControls.bindPicker(picker);}
  const box=$('#languages');
  box.innerHTML=languages.map(([id,label])=>'<button data-lang="'+id+'" lang="'+id+'" aria-label="'+label+'" aria-pressed="'+(state.lang===id)+'">'+id.toUpperCase()+'</button>').join('')+
   '<select id="language-select" aria-label="'+ui('Язык','Тіл','Language')+'">'+languages.map(([id,label])=>'<option value="'+id+'" lang="'+id+'"'+(id===state.lang?' selected':'')+'>'+id.toUpperCase()+' · '+label+'</option>').join('')+'</select>';
  function changeLanguage(id,mobile){
   if(!languages.some(([key])=>id===key))return;
   state.lang=id;persist();const y=window.scrollY;render();
   $(mobile?'#language-select':'#languages [data-lang="'+id+'"]')?.focus({preventScroll:true});window.scrollTo(0,y);
  }
  for(const b of box.querySelectorAll('[data-lang]'))b.onclick=()=>changeLanguage(b.dataset.lang,false);
  $('#language-select')?.addEventListener('change',e=>changeLanguage(e.target.value,true));
 }
 function mount(){
  main.tabIndex=-1;
  const skip=$('.skip');
  if(skip)skip.onclick=e=>{e.preventDefault();main.focus();};
  window.addEventListener('hashchange',()=>{
   render();
   window.scrollTo(0,0);
   const heading=main.querySelector?.('h1');
   if(heading){heading.tabIndex=-1;heading.classList.add('route-heading');heading.focus({preventScroll:true});}
   else main.focus({preventScroll:true});
  });
  render();
 }
 return {mount,paint,applyChrome};
}
