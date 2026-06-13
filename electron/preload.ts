import { contextBridge, ipcRenderer } from 'electron'
import type { Book, BorrowRecord, Shelf, WishItem, Statistics, IpcChannels } from '../shared/types'

const api = {
  books: {
    list: (params?: { status?: string; search?: string; tag?: string }): Promise<Book[]> =>
      ipcRenderer.invoke('book:list', params),
    get: (id: number): Promise<Book | null> => ipcRenderer.invoke('book:get', id),
    create: (book: Omit<Book, 'id' | 'createdAt' | 'updatedAt'>): Promise<Book> =>
      ipcRenderer.invoke('book:create', book),
    update: (id: number, book: Partial<Book>): Promise<boolean> =>
      ipcRenderer.invoke('book:update', id, book),
    delete: (id: number): Promise<boolean> => ipcRenderer.invoke('book:delete', id),
    duplicates: (): Promise<Book[]> => ipcRenderer.invoke('book:duplicates')
  },
  borrows: {
    list: (active?: boolean): Promise<BorrowRecord[]> => ipcRenderer.invoke('borrow:list', active),
    get: (id: number): Promise<BorrowRecord | null> => ipcRenderer.invoke('borrow:get', id),
    create: (record: Omit<BorrowRecord, 'id'>): Promise<BorrowRecord> =>
      ipcRenderer.invoke('borrow:create', record),
    update: (id: number, record: Partial<BorrowRecord>): Promise<boolean> =>
      ipcRenderer.invoke('borrow:update', id, record),
    delete: (id: number): Promise<boolean> => ipcRenderer.invoke('borrow:delete', id),
    overdue: (): Promise<BorrowRecord[]> => ipcRenderer.invoke('borrow:overdue')
  },
  shelves: {
    list: (): Promise<Shelf[]> => ipcRenderer.invoke('shelf:list'),
    get: (id: number): Promise<Shelf | null> => ipcRenderer.invoke('shelf:get', id),
    create: (shelf: Omit<Shelf, 'id'>): Promise<Shelf> => ipcRenderer.invoke('shelf:create', shelf),
    update: (id: number, shelf: Partial<Shelf>): Promise<boolean> =>
      ipcRenderer.invoke('shelf:update', id, shelf),
    delete: (id: number): Promise<boolean> => ipcRenderer.invoke('shelf:delete', id)
  },
  wishes: {
    list: (purchased?: boolean): Promise<WishItem[]> => ipcRenderer.invoke('wish:list', purchased),
    get: (id: number): Promise<WishItem | null> => ipcRenderer.invoke('wish:get', id),
    create: (item: Omit<WishItem, 'id'>): Promise<WishItem> =>
      ipcRenderer.invoke('wish:create', item),
    update: (id: number, item: Partial<WishItem>): Promise<boolean> =>
      ipcRenderer.invoke('wish:update', id, item),
    delete: (id: number): Promise<boolean> => ipcRenderer.invoke('wish:delete', id)
  },
  stats: {
    get: (): Promise<Statistics> => ipcRenderer.invoke('stats:get'),
    yearBooks: (year: number): Promise<Book[]> => ipcRenderer.invoke('stats:yearBooks', year)
  },
  data: {
    export: (): Promise<string | null> => ipcRenderer.invoke('data:export'),
    import: (): Promise<number | null> => ipcRenderer.invoke('data:import')
  },
  dialog: {
    openFile: (filters?: { name: string; extensions: string[] }[]): Promise<string | null> =>
      ipcRenderer.invoke('dialog:openFile', filters),
    saveFile: (defaultName: string, filters?: { name: string; extensions: string[] }[]): Promise<string | null> =>
      ipcRenderer.invoke('dialog:saveFile', defaultName, filters)
  },
  file: {
    readAsBase64: (filePath: string): Promise<string | null> =>
      ipcRenderer.invoke('file:readAsBase64', filePath)
  }
}

contextBridge.exposeInMainWorld('api', api)

export type Api = typeof api
