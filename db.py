import sqlite3
from datetime import datetime

DB_PATH = "expenses.db"

def get_conn():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_conn()
    c = conn.cursor()
    c.execute("""
    CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount REAL NOT NULL CHECK(amount > 0),
        category TEXT NOT NULL,
        description TEXT NOT NULL,
        date TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
    """)
    c.execute("""
    CREATE TABLE IF NOT EXISTS categories (
        name TEXT PRIMARY KEY
    )
    """)
    # Default categories
    default = [
        "Bills & Utilities", "Education", "Entertainment", "Food & Dining",
        "Health & Medical", "Other", "Shopping", "Transportation"
    ]
    for cat in default:
        c.execute("INSERT OR IGNORE INTO categories (name) VALUES (?)", (cat,))
    conn.commit()
    conn.close()

def add_expense(amount, category, description, date_):
    conn = get_conn()
    c = conn.cursor()
    c.execute("""
        INSERT INTO expenses (amount, category, description, date)
        VALUES (?, ?, ?, ?)
    """, (float(amount), category, description, str(date_)))
    conn.commit()
    conn.close()

def get_expenses(category=None, sort="desc"):
    conn = get_conn()
    c = conn.cursor()
    q = "SELECT * FROM expenses"
    params = []
    if category:
        q += " WHERE category = ?"
        params.append(category)
    q += f" ORDER BY date {sort.upper()}, id DESC"
    c.execute(q, params)
    rows = c.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def get_categories():
    conn = get_conn()
    c = conn.cursor()
    c.execute("SELECT name FROM categories ORDER BY name")
    cats = [r[0] for r in c.fetchall()]
    conn.close()
    return cats

def get_stats(category=None):
    conn = get_conn()
    c = conn.cursor()
    if category:
        c.execute("SELECT SUM(amount), AVG(amount) FROM expenses WHERE category = ?", (category,))
    else:
        c.execute("SELECT SUM(amount), AVG(amount) FROM expenses")
    total, avg = c.fetchone()
    conn.close()
    return {"total": total or 0, "average": avg or 0}
