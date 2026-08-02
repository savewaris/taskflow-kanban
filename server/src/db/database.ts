import Database from 'better-sqlite3';
import path from 'path';

// 1. Create or open the SQLite database file 'taskflow.db' in server root
const dbPath = path.resolve(__dirname, '../../taskflow.db');
export const db = new Database(dbPath);

// 2. Enable foreign key constraints in SQLite
db.pragma('foreign_keys = ON');

// 3. Function to initialize tables and seed starter data
export function initDB() {
    try {
        // Create 'boards' table
        db.exec(`
            CREATE TABLE IF NOT EXISTS boards (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS cards (
                id TEXT PRIMARY KEY,
                board_id TEXT NOT NULL,
                title TEXT NOT NULL,
                description TEXT DEFAULT '',
                status TEXT CHECK(status IN ('todo', 'in_progress', 'done')) NOT NULL DEFAULT 'todo',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE CASCADE
            );
        `);

        // Seed default board and starter cards if empty
        const boardCount = db.prepare('SELECT COUNT(*) as count FROM boards').get() as { count : number };
        if (boardCount.count === 0) {
            const defaultBoardId = 'default-board-1';
            db.prepare('INSERT INTO boards (id,title) VALUES (?, ?)').run(defaultBoardId, 'Project Launch Sprint');

            const insertCard = db.prepare('INSERT INTO cards (id, board_id, title, description, status) VALUES (?, ?, ?, ?,?)');

            insertCard.run('card-1', defaultBoardId, 'Setup TypeScript & Express Backend', 'Configure routes and SQLite database', 'done');
            insertCard.run('card-2', defaultBoardId, 'Build React Kanban UI Component', 'Create columns for Todo, In Progress, and Done', 'in_progress');
            insertCard.run('card-3', defaultBoardId, 'Write Unit Tests with Jest', 'Validate card creation and status update endpoints', 'todo');
        }

    } catch (error) {
        // Structured error logging
        console.error('[Database Initialization Error]: Failed to initialize database schema.');
        console.error(error);
        // Re-throw so server doesn't run with broken DB
        throw error;
    }
}