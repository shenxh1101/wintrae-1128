export interface Book {
  id: number
  title: string
  author: string
  publisher: string
  price: number
  purchaseDate: string
  readingStatus: 'unread' | 'reading' | 'read'
  rating: number
  notes: string
  cover: string
  isbn: string
  tags: string
  createdAt: string
  updatedAt: string
}

export interface BorrowRecord {
  id: number
  bookId: number
  borrower: string
  borrowDate: string
  dueDate: string
  returnDate: string | null
  reminder: boolean
  notes: string
}

export interface Shelf {
  id: number
  bookId: number
  room: string
  cabinet: string
  shelf: string
  position: string
}

export interface WishItem {
  id: number
  title: string
  author: string
  publisher: string
  estimatedPrice: number
  priority: 'low' | 'medium' | 'high'
  budget: number
  notes: string
  addedDate: string
  purchased: boolean
}

export interface Statistics {
  totalBooks: number
  readBooks: number
  readingBooks: number
  unreadBooks: number
  totalPrice: number
  yearPurchaseCount: number
  yearPurchasePrice: number
  duplicateBooks: Book[]
  borrowedCount: number
  overdueCount: number
}

export type IpcChannels =
  | 'book:list'
  | 'book:get'
  | 'book:create'
  | 'book:update'
  | 'book:delete'
  | 'book:search'
  | 'book:duplicates'
  | 'borrow:list'
  | 'borrow:get'
  | 'borrow:create'
  | 'borrow:update'
  | 'borrow:delete'
  | 'borrow:overdue'
  | 'shelf:list'
  | 'shelf:get'
  | 'shelf:create'
  | 'shelf:update'
  | 'shelf:delete'
  | 'wish:list'
  | 'wish:get'
  | 'wish:create'
  | 'wish:update'
  | 'wish:delete'
  | 'stats:get'
  | 'stats:yearBooks'
  | 'data:export'
  | 'data:import'
  | 'dialog:openFile'
  | 'dialog:saveFile'
