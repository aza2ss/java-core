import {escapeHtml as esc} from './html.mjs';
import {publicJoinRows} from '../../content/level-1/joins-data.mjs';

const customerIds=[11,12,13];
const leftAccounts=publicJoinRows.accounts.filter(([,id])=>customerIds.includes(id));
export function predictOpenAccountPairs(placement){
 const pairs=customerIds.flatMap(id=>{
  const found=leftAccounts.filter(a=>a[1]===id&&(placement==='where'||a[2]==='open'));
  return found.length?found.map(a=>[id,a[0],a[2]]):[[id,null,null]];
 });
 return (placement==='where'?pairs.filter(row=>row[2]==='open'):pairs).map(row=>row.slice(0,2));
}
const source='customers.id: 11, 12, 13\naccounts.id → customer_id  status\n501 → 11  open\n502 → 11  closed\n503 → 12  closed';
const label=(ui)=>ui('Предскажи пары строк','Жол жұптарын болжа','Predict the row pairs');

export function renderJoinPrediction(ui){
 return '<section class="reading-deep" data-join-prediction><h2>'+label(ui)+'</h2><p>'+ui(
  'Возьми три строки клиентов и три строки счетов. Сравни, что произойдёт с 12 (только закрытый счёт) и 13 (нет счетов).',
  'Үш клиент жолын және үш шот жолын ал. 12-де тек жабық шот, ал 13-те шот жоқ. Екі жағдайды салыстыр.',
  'Use three customer rows and three account rows. Compare customer 12 (closed account only) and customer 13 (no accounts).')+
  '</p><pre><code>'+esc(source)+'</code></pre><div data-join-prediction-controls></div></section>';
}
export function bindJoinPrediction(main,{ui,table}){
 const host=main.querySelector('[data-join-prediction-controls]');
 if(!host)return;
 let placement='on',pick=null;
 const where=()=>placement==='where';
 const modes=()=>['on','where'].map(place=>'<button type="button" class="secondary" data-join-placement="'+place+
  '" aria-pressed="'+(placement===place)+'">'+(place==='on'?ui('Фильтр в ON','Сүзгі ON ішінде','Filter in ON'):
   ui('Фильтр в WHERE','Сүзгі WHERE ішінде','Filter in WHERE'))+'</button>').join('');
 function paint(){
  const pairs=predictOpenAccountPairs(placement);
  const condition=where()?"ON c.id = a.customer_id\nWHERE a.status = 'open'":"ON c.id = a.customer_id AND a.status = 'open'";
  const outcome=pick===null?'': '<div role="status"><p><strong>'+(pick===pairs.length?
   ui('Верно.','Дұрыс.','Correct.'):ui('Вот что получится.','Нәтиже мынадай.','Here is the result.'))+'</strong> '+
   (where()?ui('WHERE оставляет только открытую пару 11–501. У 12 совпал закрытый счёт, а у 13 NULL: оба не проходят фильтр.',
    'WHERE тек 11–501 ашық жұбын қалдырады. 12-де жабық шот сәйкеседі, 13-те NULL: екеуі сүзгіден өтпейді.',
    'WHERE keeps only the open pair 11–501. Customer 12 matched a closed account and 13 is padded with NULL, so both fail the filter.'):
    ui('ON считает подходящим лишь открытый счёт 501. Для 12 и 13 подходящих справа нет, поэтому LEFT добавляет две строки с NULL.',
     'ON тек 501 ашық шотын лайық санайды. 12 мен 13 үшін оң жақта жұп жоқ, сондықтан LEFT екі NULL жолын қосады.',
     'ON matches only open account 501. Customers 12 and 13 have no eligible right match, so LEFT adds two NULL-padded rows.'))+
   '</p>'+table(['customer_id','account_id'],pairs,ui('Получившиеся пары','Шыққан жұптар','Resulting pairs'))+'</div>';
  host.innerHTML='<div class="progress-actions">'+modes()+'</div><pre><code>'+esc(condition)+'</code></pre><p>'+
   ui('Сколько строк вернёт LEFT JOIN с этим условием?','Осы шартпен LEFT JOIN неше жол қайтарады?','How many rows will this LEFT JOIN produce?')+
   '</p><div class="progress-actions">'+[1,2,3,4].map(n=>'<button type="button" class="secondary" data-join-pick="'+n+
    '" aria-pressed="'+(n===pick)+'">'+n+'</button>').join('')+'</div>'+outcome;
  for(const button of host.querySelectorAll('[data-join-placement]'))button.addEventListener('click',()=>{
   placement=button.dataset.joinPlacement;pick=null;paint();
   host.querySelector('[data-join-placement="'+placement+'"]')?.focus();
  });
  for(const button of host.querySelectorAll('[data-join-pick]'))button.addEventListener('click',()=>{
   pick=Number(button.dataset.joinPick);paint();host.querySelector('[data-join-pick="'+pick+'"]')?.focus();
  });
 }
 paint();
}
