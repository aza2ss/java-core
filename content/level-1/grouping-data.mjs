// One fictional public snapshot. The editor and teaching examples use these same five tables.
export const t = text => {
  const [ru, kk, en] = text.split(' | ');
  return {ru, kk, en};
};

export const groupingTypes = Object.freeze({
  customers: Object.freeze({id: 'integer', name: 'text', city: 'text'}),
  accounts: Object.freeze({id: 'integer', client_id: 'integer', balance: 'numeric(12,2)'}),
  orders: Object.freeze({id: 'integer', client_id: 'integer', ordered_on: 'date', month_start: 'date', status: 'text', amount: 'numeric(12,2)'}),
  products: Object.freeze({id: 'integer', name: 'text'}),
  order_items: Object.freeze({order_id: 'integer', product_id: 'integer', line_total: 'numeric(12,2)'}),
});

const rows = list => Object.freeze(list.map(row => Object.freeze(row)));
export const publicGroupingRows = Object.freeze({
  customers: rows([
    [101, 'Aida', 'Almaty'],
    [102, 'Dias', 'Astana'],
    [103, 'Azamat', 'Almaty'],
    [104, 'Aida', null],
    [105, 'Dana', 'Astana'],
    [106, 'Miras', null],
    [107, 'Nura', 'Semey']
  ]),
  accounts: rows([[1, 101, 10.01], [2, 101, 20], [3, 102, 0], [4, 104, null], [5, 106, 10.01], [6, 106, 10.01]]),
  orders: rows([
    [201, 101, '2025-01-31', '2025-01-01', 'paid', 500],
    [202, 101, '2025-12-31', '2025-12-01', 'paid', 500],
    [203, 102, '2026-01-01', '2026-01-01', 'paid', 1500],
    [204, 104, '2026-01-02', '2026-01-01', 'paid', 100],
    [205, 106, '2026-01-20', '2026-01-01', 'paid', 500],
    [206, 102, '2026-01-31', '2026-01-01', 'cancelled', 5000],
    [207, 105, '2026-02-01', '2026-02-01', 'pending', 600],
    [208, 101, '2026-02-02', '2026-02-01', 'paid', 500],
    [209, 104, '2026-02-03', '2026-02-01', 'paid', 200],
    [210, 106, '2026-02-28', '2026-02-01', 'paid', 400],
    [211, 107, '2026-03-01', '2026-03-01', 'cancelled', 100]
  ]),
  products: rows([[31, 'Pen'], [32, 'Tea'], [33, 'Cup'], [34, 'Bag'], [35, 'Book']]),
  order_items: rows([
    [201, 31, 200],
    [201, 32, 300],
    [202, 33, 500],
    [203, 32, 600],
    [204, 31, 100],
    [205, 33, 500],
    [206, 34, 5000],
    [207, 32, 600],
    [208, 31, 300],
    [208, 32, 200],
    [209, 32, 200],
    [210, 31, 400],
    [211, 31, 100],
    [203, 34, 900]
  ]),
});

const table = (name, pk, nullable = [], references = {}) => ({
  name, columns: Object.keys(groupingTypes[name]), rows: publicGroupingRows[name],
  types: groupingTypes[name], pk, nullable, references,
});

export const groupingTables = [
  table('customers', ['id'], ['city']),
  table('accounts', ['id'], ['balance'], {client_id: 'customers.id'}),
  table('orders', ['id'], [], {client_id: 'customers.id'}),
  table('products', ['id']),
  table('order_items', ['order_id', 'product_id'], [], {order_id: 'orders.id', product_id: 'products.id'}),
];

export const groupingTaskColumns = Object.freeze({
  'pg-group-balances': ['client_id', 'n', 'known'],
  'pg-group-pairs': ['month_start', 'status', 'n'],
  'pg-group-active': ['client_id', 'paid_n', 'total'],
  'pg-group-bank': ['id', 'name', 'accounts_count', 'total_balance'],
  'pg-group-none': ['id', 'name'],
  'pg-group-city': ['city', 'revenue'],
  'pg-group-repair': ['client_id', 'revenue'],
  'pg-group-product': ['product_id', 'revenue'],
  'pg-group-month': ['month_start', 'paid_n', 'revenue'],
});

export const groupingTaskIds = Object.freeze(Object.keys(groupingTaskColumns));

export const groupingExpectedRows = Object.freeze({
  'pg-group-balances': rows([[101, 2, 2], [102, 1, 1], [104, 1, 0], [106, 2, 2]]),
  'pg-group-pairs': rows([
    ['2025-01-01', 'paid', 1],
    ['2025-12-01', 'paid', 1],
    ['2026-01-01', 'paid', 3],
    ['2026-01-01', 'cancelled', 1],
    ['2026-02-01', 'pending', 1],
    ['2026-02-01', 'paid', 3],
    ['2026-03-01', 'cancelled', 1]
  ]),
  'pg-group-active': rows([[101, 3, 1500], [104, 2, 300], [106, 2, 900]]),
  'pg-group-bank': rows([[101, 'Aida', 2, 30.01], [106, 'Miras', 2, 20.02]]),
  'pg-group-none': rows([[103, 'Azamat']]),
  'pg-group-city': rows([['Almaty', 1500], ['Astana', 1500], [null, 1200]]),
  'pg-group-repair': rows([[101, 1500], [102, 1500], [104, 300], [106, 900]]),
  'pg-group-product': rows([[32, 1300], [31, 1000], [33, 1000]]),
  'pg-group-month': rows([['2025-01-01', 1, 500], ['2025-12-01', 1, 500], ['2026-01-01', 3, 2100], ['2026-02-01', 3, 1100]]),
});
