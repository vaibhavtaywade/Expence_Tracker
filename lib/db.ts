import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'expenses.db');
let db: Database.Database;

export function getDb() {
  if (!db) {
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    initializeSchema();
  }
  return db;
}

export function initializeSchema() {
  const db = getDb();
  
  db.exec(`
    CREATE TABLE IF NOT EXISTS expenses (
      id TEXT PRIMARY KEY,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      CONSTRAINT amount_positive CHECK (amount > 0)
    );

    CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category);
    CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);
    CREATE INDEX IF NOT EXISTS idx_expenses_created_at ON expenses(created_at);
  `);
}

export interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  created_at: string;
}

export function createExpense(expense: Omit<Expense, 'id' | 'created_at'>): Expense {
  const db = getDb();
  const id = `expense_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const created_at = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO expenses (id, amount, category, description, date, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  stmt.run(id, expense.amount, expense.category, expense.description, expense.date, created_at);

  return { id, ...expense, created_at };
}

export interface GetExpensesFilter {
  category?: string;
  sortByDate?: 'desc' | 'asc';
}

export function getExpenses(filter?: GetExpensesFilter): Expense[] {
  const db = getDb();
  
  let query = 'SELECT * FROM expenses';
  const params: any[] = [];

  if (filter?.category) {
    query += ' WHERE category = ?';
    params.push(filter.category);
  }

  query += ' ORDER BY date ' + (filter?.sortByDate === 'asc' ? 'ASC' : 'DESC');

  const stmt = db.prepare(query);
  return stmt.all(...params) as Expense[];
}

export function getCategories(): string[] {
  const db = getDb();
  const stmt = db.prepare('SELECT DISTINCT category FROM expenses ORDER BY category');
  return stmt.all().map((row: any) => row.category);
}

export function expenseExists(id: string): boolean {
  const db = getDb();
  const stmt = db.prepare('SELECT id FROM expenses WHERE id = ? LIMIT 1');
  return stmt.get(id) !== undefined;
}
