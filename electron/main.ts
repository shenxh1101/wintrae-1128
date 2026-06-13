import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { Database } from './database'
import type { Book, BorrowRecord, Shelf, WishItem, IpcChannels } from '../shared/types'
import * as XLSX from 'xlsx'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

process.env.APP_ROOT = path.join(__dirname, '..')
export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL
  ? path.join(process.env.APP_ROOT, 'public')
  : RENDERER_DIST

let win: BrowserWindow | null = null
let db: Database

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 680,
    icon: path.join(process.env.VITE_PUBLIC, 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }
}

function setupIpcHandlers() {
  ipcMain.handle('book:list', (_, params?: { status?: string; search?: string; tag?: string }) => {
    return db.getBooks(params)
  })

  ipcMain.handle('book:get', (_, id: number) => {
    return db.getBook(id)
  })

  ipcMain.handle('book:create', (_, book: Omit<Book, 'id' | 'createdAt' | 'updatedAt'>) => {
    return db.createBook(book)
  })

  ipcMain.handle('book:update', (_, id: number, book: Partial<Book>) => {
    return db.updateBook(id, book)
  })

  ipcMain.handle('book:delete', (_, id: number) => {
    return db.deleteBook(id)
  })

  ipcMain.handle('book:duplicates', () => {
    return db.getDuplicateBooks()
  })

  ipcMain.handle('borrow:list', (_, active?: boolean) => {
    return db.getBorrowRecords(active)
  })

  ipcMain.handle('borrow:get', (_, id: number) => {
    return db.getBorrowRecord(id)
  })

  ipcMain.handle('borrow:create', (_, record: Omit<BorrowRecord, 'id'>) => {
    return db.createBorrowRecord(record)
  })

  ipcMain.handle('borrow:update', (_, id: number, record: Partial<BorrowRecord>) => {
    return db.updateBorrowRecord(id, record)
  })

  ipcMain.handle('borrow:delete', (_, id: number) => {
    return db.deleteBorrowRecord(id)
  })

  ipcMain.handle('borrow:overdue', () => {
    return db.getOverdueBorrows()
  })

  ipcMain.handle('shelf:list', () => {
    return db.getShelves()
  })

  ipcMain.handle('shelf:get', (_, id: number) => {
    return db.getShelf(id)
  })

  ipcMain.handle('shelf:create', (_, shelf: Omit<Shelf, 'id'>) => {
    return db.createShelf(shelf)
  })

  ipcMain.handle('shelf:update', (_, id: number, shelf: Partial<Shelf>) => {
    return db.updateShelf(id, shelf)
  })

  ipcMain.handle('shelf:delete', (_, id: number) => {
    return db.deleteShelf(id)
  })

  ipcMain.handle('wish:list', (_, purchased?: boolean) => {
    return db.getWishItems(purchased)
  })

  ipcMain.handle('wish:get', (_, id: number) => {
    return db.getWishItem(id)
  })

  ipcMain.handle('wish:create', (_, item: Omit<WishItem, 'id'>) => {
    return db.createWishItem(item)
  })

  ipcMain.handle('wish:update', (_, id: number, item: Partial<WishItem>) => {
    return db.updateWishItem(id, item)
  })

  ipcMain.handle('wish:delete', (_, id: number) => {
    return db.deleteWishItem(id)
  })

  ipcMain.handle('stats:get', () => {
    return db.getStatistics()
  })

  ipcMain.handle('stats:yearBooks', (_, year: number) => {
    return db.getYearBooks(year)
  })

  ipcMain.handle('data:export', async () => {
    const result = await dialog.showSaveDialog({
      title: '导出数据',
      defaultPath: `library-export-${new Date().toISOString().slice(0, 10)}.xlsx`,
      filters: [{ name: 'Excel 文件', extensions: ['xlsx'] }]
    })

    if (result.canceled || !result.filePath) return null

    const books = db.getBooks()
    const borrows = db.getBorrowRecords()
    const shelves = db.getShelves()
    const wishes = db.getWishItems()

    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(books), '书库')
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(borrows), '借阅')
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(shelves), '书架')
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(wishes), '愿望单')

    XLSX.writeFile(wb, result.filePath)
    return result.filePath
  })

  ipcMain.handle('data:import', async () => {
    const result = await dialog.showOpenDialog({
      title: '导入数据',
      filters: [{ name: 'Excel 文件', extensions: ['xlsx'] }],
      properties: ['openFile']
    })

    if (result.canceled || !result.filePaths[0]) return null

    const filePath = result.filePaths[0]
    const wb = XLSX.readFile(filePath)

    let count = 0
    const booksSheet = wb.Sheets['书库']
    if (booksSheet) {
      const books = XLSX.utils.sheet_to_json<any>(booksSheet)
      for (const b of books) {
        try {
          db.createBook({
            title: b.title || b.书名 || '',
            author: b.author || b.作者 || '',
            publisher: b.publisher || b.出版社 || '',
            price: b.price || b.购买价格 || 0,
            purchaseDate: b.purchaseDate || b.购买日期 || new Date().toISOString().slice(0, 10),
            readingStatus: b.readingStatus || b.阅读状态 || 'unread',
            rating: b.rating || b.评分 || 0,
            notes: b.notes || b.笔记 || '',
            cover: b.cover || b.封面 || '',
            isbn: b.isbn || b.ISBN || '',
            tags: b.tags || b.标签 || ''
          })
          count++
        } catch (e) {
          console.error('导入书籍失败:', e)
        }
      }
    }

    return count
  })

  ipcMain.handle('dialog:openFile', async (_, filters?: { name: string; extensions: string[] }[]) => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: filters || [{ name: '所有文件', extensions: ['*'] }]
    })
    return result.canceled ? null : result.filePaths[0]
  })

  ipcMain.handle('dialog:saveFile', async (_, defaultName: string, filters?: { name: string; extensions: string[] }[]) => {
    const result = await dialog.showSaveDialog({
      defaultPath: defaultName,
      filters: filters || [{ name: '所有文件', extensions: ['*'] }]
    })
    return result.canceled ? null : result.filePath
  })

  ipcMain.handle('file:readAsBase64', async (_, filePath: string) => {
    try {
      const fs = await import('fs/promises')
      const data = await fs.readFile(filePath)
      const ext = filePath.split('.').pop()?.toLowerCase() || 'png'
      const mime = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg'
        : ext === 'png' ? 'image/png'
        : ext === 'gif' ? 'image/gif'
        : ext === 'webp' ? 'image/webp'
        : 'application/octet-stream'
      return `data:${mime};base64,${data.toString('base64')}`
    } catch (e) {
      console.error('读取文件失败:', e)
      return null
    }
  })
}

app.whenReady().then(() => {
  const dbPath = path.join(app.getPath('userData'), 'library.db')
  db = new Database(dbPath)
  db.init()

  setupIpcHandlers()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
