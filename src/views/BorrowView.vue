<template>
  <div class="view-container">
    <header class="view-header">
      <h1>📤 借阅</h1>
      <div class="header-actions">
        <div class="tabs">
          <button
            class="tab"
            :class="{ active: activeTab === 'active' }"
            @click="activeTab = 'active'"
          >借出中 ({{ activeCount }})</button>
          <button
            class="tab"
            :class="{ active: activeTab === 'overdue' }"
            @click="activeTab = 'overdue'"
          >已逾期 ({{ overdueCount }})</button>
          <button
            class="tab"
            :class="{ active: activeTab === 'history' }"
            @click="activeTab = 'history'"
          >历史记录</button>
        </div>
        <button class="btn btn-primary" @click="openModal()">
          <span>+</span> 新增借出
        </button>
      </div>
    </header>

    <div v-if="displayRecords.length === 0" class="empty-state">
      <div class="empty-state-icon">{{ activeTab === 'history' ? '📋' : '📚' }}</div>
      <p class="empty-state-text">
        {{ activeTab === 'active' ? '暂无借出中的书籍' : activeTab === 'overdue' ? '没有逾期的书籍，很好！' : '暂无借阅历史' }}
      </p>
    </div>

    <div v-else class="records-list">
      <div
        v-for="record in displayRecords"
        :key="record.id"
        class="record-card"
        :class="{ overdue: isOverdue(record) }"
      >
        <div class="record-status">
          <span v-if="record.returnDate" class="status-returned">✓ 已归还</span>
          <span v-else-if="isOverdue(record)" class="status-overdue">⚠ 已逾期</span>
          <span v-else class="status-active">借出中</span>
        </div>
        <div class="record-content">
          <div class="record-main">
            <h3 class="record-title">{{ getBookTitle(record.bookId) }}</h3>
            <div class="record-meta">
              <span class="meta-item">👤 {{ record.borrower }}</span>
              <span class="meta-item">📅 借出：{{ record.borrowDate }}</span>
              <span class="meta-item">⏰ 应还：{{ record.dueDate }}</span>
              <span v-if="record.returnDate" class="meta-item">✅ 归还：{{ record.returnDate }}</span>
            </div>
            <p v-if="record.notes" class="record-notes">{{ record.notes }}</p>
          </div>
          <div class="record-actions">
            <button
              v-if="!record.returnDate"
              class="btn btn-sm btn-primary"
              @click="returnBook(record)"
            >标记归还</button>
            <button class="btn btn-sm btn-secondary" @click="openModal(record)">编辑</button>
            <button class="btn btn-sm btn-danger" @click="handleDelete(record.id)">删除</button>
          </div>
        </div>
      </div>
    </div>

    <BorrowModal
      v-if="showModal"
      :record="editingRecord"
      :books="books"
      @close="closeModal"
      @save="handleSave"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { BorrowRecord, Book } from '@shared/types'
import BorrowModal from '../components/BorrowModal.vue'

const records = ref<BorrowRecord[]>([])
const overdueRecords = ref<BorrowRecord[]>([])
const books = ref<Book[]>([])
const activeTab = ref<'active' | 'overdue' | 'history'>('active')
const showModal = ref(false)
const editingRecord = ref<BorrowRecord | null>(null)

const activeCount = computed(() =>
  records.value.filter(r => !r.returnDate).length
)

const overdueCount = computed(() => overdueRecords.value.length)

const displayRecords = computed(() => {
  if (activeTab.value === 'overdue') return overdueRecords.value
  if (activeTab.value === 'history') return records.value.filter(r => r.returnDate)
  return records.value.filter(r => !r.returnDate)
})

function isOverdue(record: BorrowRecord): boolean {
  if (record.returnDate) return false
  return new Date(record.dueDate) < new Date(new Date().toDateString())
}

function getBookTitle(bookId: number): string {
  const book = books.value.find(b => b.id === bookId)
  return book ? book.title : '未知书籍'
}

async function loadData() {
  records.value = await window.api.borrows.list()
  overdueRecords.value = await window.api.borrows.overdue()
  books.value = await window.api.books.list()
}

function openModal(record?: BorrowRecord) {
  editingRecord.value = record || null
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingRecord.value = null
}

async function handleSave(data: any) {
  if (editingRecord.value) {
    await window.api.borrows.update(editingRecord.value.id, data)
  } else {
    await window.api.borrows.create(data)
  }
  closeModal()
  await loadData()
}

async function handleDelete(id: number) {
  if (!confirm('确定要删除这条借阅记录吗？')) return
  await window.api.borrows.delete(id)
  await loadData()
}

async function returnBook(record: BorrowRecord) {
  await window.api.borrows.update(record.id, {
    returnDate: new Date().toISOString().slice(0, 10)
  })
  await loadData()
}

onMounted(loadData)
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
  gap: 16px;
  align-items: center;
}

.tabs {
  display: flex;
  background: var(--bg-white);
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: var(--shadow);
}

.tab {
  padding: 8px 16px;
  background: transparent;
  color: var(--text-light);
  font-weight: 500;
  font-size: 13px;
}

.tab.active {
  background: var(--primary);
  color: white;
}

.records-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.record-card {
  background: var(--bg-white);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  overflow: hidden;
  transition: all 0.2s;
}

.record-card:hover {
  box-shadow: var(--shadow-hover);
}

.record-card.overdue {
  border-left: 4px solid var(--warning);
}

.record-status {
  padding: 8px 16px;
  font-size: 12px;
  font-weight: 500;
}

.status-active {
  background: #fff4e5;
  color: #e67e22;
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
}

.status-overdue {
  background: #fde8e8;
  color: #c0392b;
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
}

.status-returned {
  background: #e8f8f0;
  color: #27ae60;
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
}

.record-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 12px 16px 16px;
  gap: 16px;
}

.record-main {
  flex: 1;
}

.record-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
}

.record-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  color: var(--text-light);
  font-size: 13px;
  margin-bottom: 8px;
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.record-notes {
  color: var(--text-light);
  font-size: 13px;
  background: var(--bg);
  padding: 8px 12px;
  border-radius: var(--radius-sm);
}

.record-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}
</style>
