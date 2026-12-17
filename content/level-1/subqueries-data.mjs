// Fictional, public teaching data. No private checks or answer queries live here.
export const t = text => {
  const fields = text.split(' | ');
  if (fields.length !== 3 || fields.some(part => !part.trim())) throw TypeError('Expected RU | KK | EN');
  const [ru, kk, en] = fields;
  return {ru, kk, en};
};

export const paragraphs = parts => {
  const lines = parts.map(t);
  return Object.fromEntries(['ru','kk','en'].map(lang => [lang, lines.map(line => line[lang]).join('\n\n')]));
};

export const subqueryTypes = {
  customers: {id:'integer', name:'text'},
  accounts: {id:'integer', customer_id:'integer', balance:'integer'},
  sent: {customer_id:'integer'},
};

export const publicSubqueryRows = {
  customers: [[1,'Aida'], [2,'Dias'], [3,'Azamat'], [4,'Dana'], [5,'Ali']],
  accounts: [
    [101,1,50000], [102,1,20000], [103,2,15000], [104,4,40000],
    [105,2,25000], [106,4,30000], [107,1,40000], [108,5,20000],
  ],
  sent: [[2], [2], [5], [null]],
};

export const subqueryTables = Object.entries(subqueryTypes).map(([name, types]) =>
  ({name, columns:Object.keys(types), rows:publicSubqueryRows[name]}));

export const subqueryTaskIds = [
  'pg-sub-above-mean', 'pg-sub-owners', 'pg-sub-count', 'pg-sub-unsent',
  'pg-sub-benchmark', 'pg-sub-combine', 'pg-sub-report',
];

// Format our own fixed literals only. These strings are never built from user input.
const tuple = row => '(' + row.map(value => {
  if (value === null) return 'NULL';
  return typeof value === 'number' ? value : "'" + value.replaceAll("'", "''") + "'";
}).join(', ') + ')';

// Each self-check is one standalone statement, not a setup script or a connection to live tables.
export function subquerySeed(names) {
  return 'WITH ' + names.map(name => {
    const {columns, rows} = subqueryTables.find(table => table.name === name);
    const lines = [];
    for (let i = 0; i < rows.length; i += 3) lines.push(rows.slice(i, i+3).map(tuple).join(', '));
    return name + '(' + columns.join(', ') + ') AS (\n  VALUES ' + lines.join(',\n         ') + '\n)';
  }).join(',\n');
}

export function example(description, names, sql, columns, rows) {
  const body = sql.startsWith('WITH ') ? ',\n' + sql.slice(5) : '\n' + sql;
  return {
    language:'sql', engine:'native', description:t(description),
    code:subquerySeed(names) + body, columns, rows,
  };
}
