<template>
  <div class="view-container">
    <header class="view-header">
      <h1>📚 书库</h1>
      <div class="header-actions">
        <div class="search-box">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="搜索书名、作者、出版社或ISBN..."
            @input="loadBooks"
          />
        </div>
        <select v-model="statusFilter" @change="loadBooks">
          <option value="all">全部状态</option>
          <option value="unread">未读</option>
          <option value="reading">在读</option>
          <option value="read">已读</option>
        </select>
        <button class="btn btn-primary" @click="openModal()">
          <span>+</span> 添加书籍
        </button>
      </div>
    </header>

    <div class="tags-filter" v-if="allTags.length">
      <span
        class="tag-filter"
        :class="{ active: !tagFilter }"
        @click="tagFilter = ''; loadBooks()"
      >全部</span>
      <span
        v-for="tag in allTags"
        :key="tag"
        class="tag-filter"
        :class="{ active: tagFilter === tag }"
        @click="tagFilter = tag; loadBooks()"
      >{{ tag }}</span>
    </div>

    <div class="books-grid" v-if="books.length">
      <div v-for="book in books" :key="book.id" class="book-card" @click="openDetail(book)">
        <div class="book-cover">
          <img v-if="book.cover" :src="book.cover" :alt="book.title" />
          <div v-else class="cover-placeholder">
            <span>{{ book.title.charAt(0) }}</span>
          </div>
        </div>
        <div class="book-info">
          <h3 class="book-title" :title="book.title">{{ book.title }}</h3>
          <p class="book-author">{{ book.author || '未知作者' }}</p>
          <div class="book-meta">
            <span class="badge" :class="'badge-' + book.readingStatus">
              {{ statusText[book.readingStatus] }}
            </span>
            <div class="book-rating">
              <span v-for="i in 5" :key="i" class="star-mini" :class="{ filled: i <= book.rating }">★</span>
            </div>
          </div>
          <div class="book-tags" v-if="book.tags">
            <span v-for="tag in parseTags(book.tags).slice(0, 3)" :key="tag" class="tag-mini">{{ tag }}</span>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <div class="empty-state-icon">📚</div>
      <p class="empty-state-text">还没有书籍，点击"添加书籍"开始整理你的藏书吧</p>
    </div>

    <BookModal
      v-if="showModal"
      :book="editingBook"
      @close="closeModal"
      @save="handleSave"
    />

    <BookDetail
      v-if="showDetail"
      :book="detailBook!"
      @close="showDetail = false"
      @edit="editBook"
      @delete="handleDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import type { Book } from '@shared/types'
import BookModal from '../components/BookModal.vue'
import BookDetail from '../components/BookDetail.vue'

const books = ref<Book[]>([])
const searchQuery = ref('')
const statusFilter = ref('all')
const tagFilter = ref('')
const showModal = ref(false)
const editingBook = ref<Book | null>(null)
const showDetail = ref(false)
const detailBook = ref<Book | null>(null)

const statusText: Record<string, string> = {
  unread: '未读',
  reading: '在读',
  read: '已读'
}

const allTags = computed(() => {
  const tags = new Set<string>()
  books.value.forEach(b => {
    parseTags(b.tags).forEach(t => tags.add(t))
  })
  return Array.from(tags).sort()
})

function parseTags(tagsStr: string): string[] {
  return tagsStr ? tagsStr.split(',').map(t => t.trim()).filter(Boolean) : []
}

async function loadBooks() {
  books.value = await window.api.books.list({
    status: statusFilter.value,
    search: searchQuery.value,
    tag: tagFilter.value
  })
}

function openModal(book?: Book) {
  editingBook.value = book || null
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingBook.value = null
}

async function handleSave(data: any) {
  if (editingBook.value) {
    await window.api.books.update(editingBook.value.id, data)
  } else {
    await window.api.books.create(data)
  }
  closeModal()
  await loadBooks()
}

async function handleDelete(id: number) {
  if (!confirm('确定要删除这本书吗？')) return
  await window.api.books.delete(id)
  showDetail.value = false
  await loadBooks()
}

function openDetail(book: Book) {
  detailBook.value = book
  showDetail.value = true
}

function editBook() {
  if (detailBook.value) {
    showDetail.value = false
    openModal(detailBook.value)
  }
}

onMounted(loadBooks)
</script>

<style scoped>
.view-container {
  height: 100%;
  padding: 24px;
  overflow-y: auto;
}

.view-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.view-header h1 {
  font-size: 24px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-box input {
  width: 280px;
}

.tags-filter {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.tag-filter {
  padding: 4px 12px;
  background: var(--bg-white);
  border: 1px solid var(--border);
  border-radius: 16px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.tag-filter:hover {
  border-color: var(--primary);
  color: var(--primary);
}

.tag-filter.active {
  background: var(--primary);
  color: white;
  border-color: var(--primary);
}

.books-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.book-card {
  background: var(--bg-white);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s;
}

.book-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-hover);
}

.book-cover {
  width: 100%;
  height: 180px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.book-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-placeholder {
  color: white;
  font-size: 48px;
  font-weight: bold;
  opacity: 0.8;
}

.book-info {
  padding: 12px;
}

.book-title {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.book-author {
  font-size: 13px;
  color: var(--text-light);
  margin-bottom: 8px;
}

.book-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.book-rating {
  display: flex;
}

.star-mini {
  font-size: 12px;
  color: #ddd;
}

.star-mini.filled {
  color: #f39c12;
}

.tag-mini {
  display: inline-block;
  padding: 1px 6px;
  background: var(--border-light);
  border-radius: 8px;
  font-size: 11px;
  color: var(--text-light);
  margin-right: 4px;
}
</style>
