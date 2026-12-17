// All rows are fictional. Decimal strings preserve the printed KZT scale
// until PostgreSQL loads the snapshots as numeric(12,2).
export const t=text=>{
 const [ru,kk,en]=text.split(' | ');
 return {ru,kk,en};
};
export const aggregateTypes=Object.freeze({
 client_registry:{id:'integer',account_count:'integer'},
 accounts:{id:'integer',client_id:'integer',balance:'numeric(12,2)'},
 payments:{id:'integer',kind:'text',client_id:'integer',amount:'numeric(12,2)'},
});
export const publicAggregateRows={
 client_registry:[[101,2],[102,1],[103,0],[104,1],[105,0],[106,1]],
 accounts:[[1,101,'10.01'],[2,101,'20.00'],[3,102,'0.00'],[4,104,null],[5,106,'10.01']],
 payments:[
  [1,'transfer',101,'12.30'],[2,'transfer',101,'12.30'],[3,'transfer',102,null],
  [4,'transfer',104,'0.00'],[5,'transfer',null,'5.40'],[6,'transfer',104,null],
  [7,'purchase',101,'19.95'],[8,'purchase',106,'29.95'],[9,'purchase',106,'29.95'],
 ],
};
const definitions={
 client_registry:t('Одна строка на клиента. account_count учитывает все его счета, даже без известного баланса. | Әр клиентке бір жол. account_count барлық шотты, тіпті балансы белгісіз шоттарды да қамтиды. | One row per client. account_count includes every account, even those with no recorded balance.'),
 accounts:t('Одна строка на счёт. Баланс в тенге (KZT). NULL означает неизвестную сумму, а не ноль. | Әр шотқа бір жол. Баланс теңгемен (KZT) берілген. NULL нөл емес, сома белгісіз. | One row per account. Balances are in tenge (KZT). NULL means an unknown amount, not zero.'),
 payments:t('Одна строка на операцию. transfer — перевод, purchase — покупка, refund — возврат. amount в тенге (KZT). Номер клиента и сумма могут быть неизвестны независимо друг от друга. | Әр операцияға бір жол. transfer — аударым, purchase — сатып алу, refund — қайтарым. amount теңгемен (KZT) берілген. Клиент нөмірі мен сома бір-біріне тәуелсіз белгісіз болуы мүмкін. | One row per transaction: transfer, purchase or refund. The amount is in tenge (KZT). Client ID and amount may each be missing independently.'),
};
export const aggregateTables=Object.entries(publicAggregateRows).map(([name,rows])=>({
 name,columns:Object.keys(aggregateTypes[name]),types:aggregateTypes[name],description:definitions[name],rows,
}));
export const aggregateOutputs={
 'pg-agg-users':{relation:'client_registry',columns:['users'],row:[6]},
 'pg-agg-coverage':{relation:'accounts',columns:['accounts_total','known'],row:[5,4]},
 'pg-agg-purchase-range':{relation:'payments',columns:['low','high'],row:[19.95,29.95]},
 'pg-agg-transfer-sum':{relation:'payments',columns:['known','subtotal'],row:[4,30.00]},
 'pg-agg-identities':{relation:'payments',columns:['n','identified','clients'],row:[6,5,3]},
 'pg-agg-fix-mean':{relation:'accounts',columns:['mean_balance'],row:[10.01]},
 'pg-agg-no-accounts':{relation:'client_registry',columns:['without_accounts'],row:[2]},
 'pg-agg-empty':{relation:'payments',columns:['n','known','subtotal','mean_amount','low','high'],row:[0,0,null,null,null,null]},
 'pg-agg-audit':{relation:'payments',columns:['n','clients','total','mean_amount'],row:[2,1,24.60,12.30]},
};
