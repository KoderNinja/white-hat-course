"""Shared lab database (in-memory SQLite, rebuilt every run)."""
import sqlite3


def make_db():
    db = sqlite3.connect(":memory:", check_same_thread=False)
    db.executescript("""
        CREATE TABLE users(id INTEGER PRIMARY KEY, username TEXT, password TEXT, role TEXT);
        INSERT INTO users(username, password, role) VALUES
          ('admin', 'Adm1n-only-n0body-guesses-this', 'admin'),
          ('alex',  'Summer2024!', 'user');
        CREATE TABLE products(id INTEGER PRIMARY KEY, name TEXT, category TEXT);
        INSERT INTO products(name, category) VALUES
          ('Lock pick set (training)', 'tools'), ('USB rubber duck (sealed)', 'tools'),
          ('Hoodie', 'merch');
    """)
    return db
