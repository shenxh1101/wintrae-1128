<template>
  <div class="view-container">
    <header class="view-header">
      <h1>🗄️ 书架</h1>
      <div class="header-actions">
        <select v-model="roomFilter" @change="updateView">
          <option value="">全部房间</option>
          <option v-for="room in rooms" :key="room" :value="room">{{ room }}</option>
        </select>
        <select v-model="cabinetFilter" @change="updateView">
          <option value="">全部柜子</option>
          <option v-for="cabinet in cabinets" :key="cabinet" :value="cabinet">{{ cabinet }}</option>
        </select>
        <button class="btn btn-primary" @click="openModal()">
          <span>+</span> 放置书籍
        </button>
      </div>
    </header>

    <div v-if="filteredShelves.length === 0" class="empty-state">
      <div class="empty-state-icon">🗄️</div>
      <p class="empty-state-text">书架还是空的，点击"放置书籍"开始整理吧</p>
    </div>

    <div v-else class="shelves-container">
      <div v-for="(group, room) in groupedByRoom" :key="room" class="room-group">
        <h2 class="room-title">🏠 {{ room || '未指定房间' }}</h2>
        <div v-for="(cabinetGroup, cabinet) in group" :key="cabinet" class="cabinet-group">
          <h3 class="cabinet-title">🗄️ {{ cabinet || '未指定柜子' }}</h3>
          <div v-for="(shelfGroup, shelf) in cabinetGroup" :key="shelf" class="shelf-row">
            <div class="shelf-label">第 {{ shelf || '?' }} 层</div>
            <div class="shelf-books">
              <div
                v-for="item in shelfGroup"
                :key="item.id"
                class="book-item"
                :title="`${getBookTitle(item.bookId)}\n位置: ${item.position}`"
                @click="openModal(item)"
              >
                <div class="book-spine">
                  <span class="book-spine-text">{{ getBookTitle(item.bookId) }}</span>
                </div>
                <span v-if="item.position" class="book-position">#{{ item.position }}</span>
                <button class="remove-btn" @click.stop="handleDelete(item.id)">✕</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <ShelfModal
      v-if="showModal"
      :shelf="editingShelf"
      :books="books"
      @close="closeModal"
      @save="handleSave"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { Shelf, Book } from '@shared/types'
import ShelfModal from '../components/ShelfModal.vue'

const shelves = ref<Shelf[]>([])
const books = ref<Book[]>([])
const roomFilter = ref('')
const cabinetFilter = ref('')
const showModal = ref(false)
const editingShelf = ref<Shelf | null>(null)

const rooms = computed(() => {
  const set = new Set(shelves.value.map(s => s.room).filter(Boolean))
  return Array.from(set).sort()
})

const cabinets = computed(() => {
  const set = new Set(shelves.value.map(s => s.cabinet).filter(Boolean))
  return Array.from(set).sort()
})

const filteredShelves = computed(() => {
  return shelves.value.filter(s => {
    if (roomFilter.value && s.room !== roomFilter.value) return false
    if (cabinetFilter.value && s.cabinet !== cabinetFilter.value) return false
    return true
  })
})

const groupedByRoom = computed(() => {
  const result: Record<string, Record<string, Record<string, Shelf[]>>> = {}
  for (const s of filteredShelves.value) {
    const room = s.room || ''
    const cabinet = s.cabinet || ''
    const shelf = s.shelf || ''
    if (!result[room]) result[room] = {}
    if (!result[room][cabinet]) result[room][cabinet] = {}
    if (!result[room][cabinet][shelf]) result[room][cabinet][shelf] = []
    result[room][cabinet][shelf].push(s)
  }
  for (const room in result) {
    for (const cabinet in result[room]) {
      for (const shelf in result[room][cabinet]) {
        result[room][cabinet][shelf].sort((a, b) => {
          const pa = parseInt(a.position) || 0
          const pb = parseInt(b.position) || 0
          return pa - pb
        })
      }
    }
  }
  return result
})

function getBookTitle(bookId: number): string {
  const book = books.value.find(b => b.id === bookId)
  return book ? book.title : '未知'
}

async function loadData() {
  shelves.value = await window.api.shelves.list()
  books.value = await window.api.books.list()
}

function updateView() {}

function openModal(shelf?: Shelf) {
  editingShelf.value = shelf || null
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingShelf.value = null
}

async function handleSave(data: any) {
  if (editingShelf.value) {
    await window.api.shelves.update(editingShelf.value.id, data)
  } else {
    await window.api.shelves.create(data)
  }
  closeModal()
  await loadData()
}

async function handleDelete(id: number) {
  if (!confirm('确定要移除这本书的位置吗？')) return
  await window.api.shelves.delete(id)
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
  gap: 12px;
  align-items: center;
}

.shelves-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.room-group {
  background: var(--bg-white);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 20px;
}

.room-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 2px solid var(--border-light);
}

.cabinet-group {
  margin-bottom: 20px;
}

.cabinet-group:last-child {
  margin-bottom: 0;
}

.cabinet-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-light);
  margin-bottom: 12px;
  margin-left: 12px;
}

.shelf-row {
  display: flex;
  align-items: flex-end;
  margin-bottom: 12px;
}

.shelf-label {
  width: 80px;
  flex-shrink: 0;
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 500;
}

.shelf-books {
  flex: 1;
  display: flex;
  gap: 4px;
  padding: 12px;
  background: linear-gradient(to bottom, transparent 0%, #8B4513 8%, #A0522D 100%);
  border-radius: 0 0 var(--radius-sm) var(--radius-sm);
  min-height: 140px;
  align-items: flex-end;
  border-bottom: 6px solid #654321;
  flex-wrap: wrap;
}

.book-item {
  position: relative;
  cursor: pointer;
  transition: transform 0.2s;
}

.book-item:hover {
  transform: translateY(-4px);
}

.book-spine {
  width: 36px;
  height: 120px;
  background: linear-gradient(90deg, #4a6fa5 0%, #6b8fc7 50%, #4a6fa5 100%);
  border-radius: 2px 2px 0 0;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 1px 0 2px rgba(0, 0, 0, 0.2);
  position: relative;
}

.book-spine::before {
  content: '';
  position: absolute;
  left: 3px;
  top: 4px;
  bottom: 4px;
  width: 1px;
  background: rgba(255, 255, 255, 0.15);
}

.book-spine-text {
  writing-mode: vertical-rl;
  text-orientation: mixed;
  color: white;
  font-size: 11px;
  max-height: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.2;
}

.book-position {
  position: absolute;
  top: -18px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--secondary);
  color: white;
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 8px;
  font-weight: 600;
}

.remove-btn {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 20px;
  height: 20px;
  background: var(--warning);
  color: white;
  border-radius: 50%;
  font-size: 10px;
  display: none;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 1;
}

.book-item:hover .remove-btn {
  display: flex;
}
</style>
