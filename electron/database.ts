import Database from 'better-sqlite3'
import type { Book, BorrowRecord, Shelf, WishItem, Statistics } from '../shared/types'

export class LibraryDatabase {
  private db: Database.Database

  constructor(dbPath: string) {
    this.db = new Database(dbPath)
    this.db.pragma('journal_mode = WAL')
    this.db.pragma('foreign_keys = ON')
  }

  init() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT DEFAULT '',
        publisher TEXT DEFAULT '',
        price REAL DEFAULT 0,
        purchaseDate TEXT DEFAULT '',
        readingStatus TEXT DEFAULT 'unread',
        rating INTEGER DEFAULT 0,
        notes TEXT DEFAULT '',
        cover TEXT DEFAULT '',
        isbn TEXT DEFAULT '',
        tags TEXT DEFAULT '',
        createdAt TEXT DEFAULT (datetime('now', 'localtime')),
        updatedAt TEXT DEFAULT (datetime('now', 'localtime'))
      );

      CREATE TABLE IF NOT EXISTS borrow_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bookId INTEGER NOT NULL,
        borrower TEXT NOT NULL,
        borrowDate TEXT NOT NULL,
        dueDate TEXT NOT NULL,
        returnDate TEXT DEFAULT NULL,
        reminder INTEGER DEFAULT 1,
        notes TEXT DEFAULT '',
        FOREIGN KEY (bookId) REFERENCES books(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS shelves (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        bookId INTEGER NOT NULL UNIQUE,
        room TEXT DEFAULT '',
        cabinet TEXT DEFAULT '',
        shelf TEXT DEFAULT '',
        position TEXT DEFAULT '',
        FOREIGN KEY (bookId) REFERENCES books(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS wish_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT DEFAULT '',
        publisher TEXT DEFAULT '',
        estimatedPrice REAL DEFAULT 0,
        priority TEXT DEFAULT 'medium',
        budget REAL DEFAULT 0,
        notes TEXT DEFAULT '',
        addedDate TEXT DEFAULT (datetime('now', 'localtime')),
        purchased INTEGER DEFAULT 0
      );

      CREATE INDEX IF NOT EXISTS idx_books_title ON books(title);
      CREATE INDEX IF NOT EXISTS idx_books_author ON books(author);
      CREATE INDEX IF NOT EXISTS idx_books_status ON books(readingStatus);
      CREATE INDEX IF NOT EXISTS idx_borrow_book ON borrow_records(bookId);
      CREATE INDEX IF NOT EXISTS idx_borrow_due ON borrow_records(dueDate);
    `)
  }

  getBooks(params?: { status?: string; search?: string; tag?: string }): Book[] {
    let sql = 'SELECT * FROM books WHERE 1=1'
    const args: any[] = []

    if (params?.status && params.status !== 'all') {
      sql += ' AND readingStatus = ?'
      args.push(params.status)
    }
    if (params?.search) {
      sql += ' AND (title LIKE ? OR author LIKE ? OR publisher LIKE ? OR isbn LIKE ?)'
      const s = `%${params.search}%`
      args.push(s, s, s, s)
    }
    if (params?.tag) {
      sql += ' AND tags LIKE ?'
      args.push(`%${params.tag}%`)
    }
    sql += ' ORDER BY updatedAt DESC'

    return this.db.prepare(sql).all(...args) as Book[]
  }

  getBook(id: number): Book | null {
    return this.db.prepare('SELECT * FROM books WHERE id = ?').get(id) as Book | null
  }

  createBook(book: Omit<Book, 'id' | 'createdAt' | 'updatedAt'>): Book {
    const stmt = this.db.prepare(`
      INSERT INTO books (title, author, publisher, price, purchaseDate, readingStatus, rating, notes, cover, isbn, tags)
      VALUES (@title, @author, @publisher, @price, @purchaseDate, @readingStatus, @rating, @notes, @cover, @isbn, @tags)
    `)
    const result = stmt.run(book)
    return this.getBook(result.lastInsertRowid as number)!
  }

  updateBook(id: number, book: Partial<Book>): boolean {
    const fields = Object.keys(book)
      .filter(k => k !== 'id' && k !== 'createdAt')
      .map(k => `${k} = @${k}`)
      .join(', ')
    if (!fields) return false
    const stmt = this.db.prepare(`UPDATE books SET ${fields}, updatedAt = datetime('now', 'localtime') WHERE id = @id`)
    const result = stmt.run({ ...book, id })
    return result.changes > 0
  }

  deleteBook(id: number): boolean {
    const result = this.db.prepare('DELETE FROM books WHERE id = ?').run(id)
    return result.changes > 0
  }

  getDuplicateBooks(): Book[] {
    return this.db.prepare(`
      SELECT b.* FROM books b
      INNER JOIN (
        SELECT title, author FROM books GROUP BY title, author HAVING COUNT(*) > 1
      ) dup ON b.title = dup.title AND b.author = dup.author
      ORDER BY b.title, b.author
    `).all() as Book[]
  }

  getBorrowRecords(active?: boolean): BorrowRecord[] {
    let sql = 'SELECT * FROM borrow_records'
    const args: any[] = []
    if (active === true) {
      sql += ' WHERE returnDate IS NULL'
    } else if (active === false) {
      sql += ' WHERE returnDate IS NOT NULL'
    }
    sql += ' ORDER BY dueDate ASC'
    return this.db.prepare(sql).all(...args) as BorrowRecord[]
  }

  getBorrowRecord(id: number): BorrowRecord | null {
    return this.db.prepare('SELECT * FROM borrow_records WHERE id = ?').get(id) as BorrowRecord | null
  }

  createBorrowRecord(record: Omit<BorrowRecord, 'id'>): BorrowRecord {
    const stmt = this.db.prepare(`
      INSERT INTO borrow_records (bookId, borrower, borrowDate, dueDate, returnDate, reminder, notes)
      VALUES (@bookId, @borrower, @borrowDate, @dueDate, @returnDate, @reminder, @notes)
    `)
    const result = stmt.run({ ...record, reminder: record.reminder ? 1 : 0 })
    return this.getBorrowRecord(result.lastInsertRowid as number)!
  }

  updateBorrowRecord(id: number, record: Partial<BorrowRecord>): boolean {
    const fields = Object.keys(record)
      .filter(k => k !== 'id')
      .map(k => k === 'reminder' ? 'reminder = @reminder' : `${k} = @${k}`)
      .join(', ')
    if (!fields) return false
    const stmt = this.db.prepare(`UPDATE borrow_records SET ${fields} WHERE id = @id`)
    const data: any = { ...record, id }
    if ('reminder' in data) data.reminder = data.reminder ? 1 : 0
    const result = stmt.run(data)
    return result.changes > 0
  }

  deleteBorrowRecord(id: number): boolean {
    const result = this.db.prepare('DELETE FROM borrow_records WHERE id = ?').run(id)
    return result.changes > 0
  }

  getOverdueBorrows(): BorrowRecord[] {
    const today = new Date().toISOString().slice(0, 10)
    return this.db.prepare(`
      SELECT * FROM borrow_records
      WHERE returnDate IS NULL AND dueDate < ?
      ORDER BY dueDate ASC
    `).all(today) as BorrowRecord[]
  }

  getShelves(): Shelf[] {
    return this.db.prepare(`
      SELECT s.*, b.title, b.author FROM shelves s
      LEFT JOIN books b ON s.bookId = b.id
      ORDER BY s.room, s.cabinet, s.shelf, s.position
    `).all() as Shelf[]
  }

  getShelf(id: number): Shelf | null {
    return this.db.prepare('SELECT * FROM shelves WHERE id = ?').get(id) as Shelf | null
  }

  createShelf(shelf: Omit<Shelf, 'id'>): Shelf {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO shelves (bookId, room, cabinet, shelf, position)
      VALUES (@bookId, @room, @cabinet, @shelf, @position)
    `)
    const result = stmt.run(shelf)
    return this.getShelf(result.lastInsertRowid as number)!
  }

  updateShelf(id: number, shelf: Partial<Shelf>): boolean {
    const fields = Object.keys(shelf)
      .filter(k => k !== 'id')
      .map(k => `${k} = @${k}`)
      .join(', ')
    if (!fields) return false
    const stmt = this.db.prepare(`UPDATE shelves SET ${fields} WHERE id = @id`)
    const result = stmt.run({ ...shelf, id })
    return result.changes > 0
  }

  deleteShelf(id: number): boolean {
    const result = this.db.prepare('DELETE FROM shelves WHERE id = ?').run(id)
    return result.changes > 0
  }

  getWishItems(purchased?: boolean): WishItem[] {
    let sql = 'SELECT * FROM wish_items'
    const args: any[] = []
    if (purchased === true) {
      sql += ' WHERE purchased = 1'
    } else if (purchased === false) {
      sql += ' WHERE purchased = 0'
    }
    sql += ' ORDER BY CASE priority WHEN "high" THEN 1 WHEN "medium" THEN 2 ELSE 3 END, addedDate DESC'
    return this.db.prepare(sql).all(...args) as WishItem[]
  }

  getWishItem(id: number): WishItem | null {
    return this.db.prepare('SELECT * FROM wish_items WHERE id = ?').get(id) as WishItem | null
  }

  createWishItem(item: Omit<WishItem, 'id'>): WishItem {
    const stmt = this.db.prepare(`
      INSERT INTO wish_items (title, author, publisher, estimatedPrice, priority, budget, notes, addedDate, purchased)
      VALUES (@title, @author, @publisher, @estimatedPrice, @priority, @budget, @notes, @addedDate, @purchased)
    `)
    const result = stmt.run({ ...item, purchased: item.purchased ? 1 : 0 })
    return this.getWishItem(result.lastInsertRowid as number)!
  }

  updateWishItem(id: number, item: Partial<WishItem>): boolean {
    const fields = Object.keys(item)
      .filter(k => k !== 'id')
      .map(k => k === 'purchased' ? 'purchased = @purchased' : `${k} = @${k}`)
      .join(', ')
    if (!fields) return false
    const stmt = this.db.prepare(`UPDATE wish_items SET ${fields} WHERE id = @id`)
    const data: any = { ...item, id }
    if ('purchased' in data) data.purchased = data.purchased ? 1 : 0
    const result = stmt.run(data)
    return result.changes > 0
  }

  deleteWishItem(id: number): boolean {
    const result = this.db.prepare('DELETE FROM wish_items WHERE id = ?').run(id)
    return result.changes > 0
  }

  getStatistics(): Statistics {
    const totalBooks = (this.db.prepare('SELECT COUNT(*) as c FROM books').get() as any).c
    const readBooks = (this.db.prepare("SELECT COUNT(*) as c FROM books WHERE readingStatus = 'read'").get() as any).c
    const readingBooks = (this.db.prepare("SELECT COUNT(*) as c FROM books WHERE readingStatus = 'reading'").get() as any).c
    const unreadBooks = (this.db.prepare("SELECT COUNT(*) as c FROM books WHERE readingStatus = 'unread'").get() as any).c
    const totalPrice = (this.db.prepare('SELECT COALESCE(SUM(price), 0) as s FROM books').get() as any).s

    const currentYear = new Date().getFullYear()
    const yearPurchase = this.db.prepare(`
      SELECT COUNT(*) as c, COALESCE(SUM(price), 0) as s
      FROM books WHERE substr(purchaseDate, 1, 4) = ?
    `).get(String(currentYear)) as any

    const borrowedCount = (this.db.prepare('SELECT COUNT(*) as c FROM borrow_records WHERE returnDate IS NULL').get() as any).c
    const today = new Date().toISOString().slice(0, 10)
    const overdueCount = (this.db.prepare(`
      SELECT COUNT(*) as c FROM borrow_records WHERE returnDate IS NULL AND dueDate < ?
    `).get(today) as any).c

    const duplicateBooks = this.getDuplicateBooks()

    return {
      totalBooks,
      readBooks,
      readingBooks,
      unreadBooks,
      totalPrice,
      yearPurchaseCount: yearPurchase.c,
      yearPurchasePrice: yearPurchase.s,
      duplicateBooks,
      borrowedCount,
      overdueCount
    }
  }

  getYearBooks(year: number): Book[] {
    return this.db.prepare(`
      SELECT * FROM books WHERE substr(purchaseDate, 1, 4) = ?
      ORDER BY purchaseDate DESC
    `).all(String(year)) as Book[]
  }
}

export { LibraryDatabase as Database }
