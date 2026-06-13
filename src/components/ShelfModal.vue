<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">{{ shelf ? '编辑位置' : '放置书籍' }}</h3>
        <button class="btn-icon" @click="$emit('close')">✕</button>
      </div>
      <div class="modal-body">
        <form @submit.prevent="handleSubmit">
          <div class="form-group">
            <label class="form-label">书籍 *</label>
            <select v-model="form.bookId" class="form-control" required :disabled="!!shelf">
              <option value="">请选择书籍</option>
              <option v-for="book in availableBooks" :key="book.id" :value="book.id">
                {{ book.title }}{{ book.author ? ' - ' + book.author : '' }}
              </option>
            </select>
            <p v-if="shelf" class="form-hint">书籍不可更改，如需更换请先删除当前位置</p>
          </div>
          <div class="form-group">
            <label class="form-label">房间</label>
            <input v-model="form.room" type="text" class="form-control" list="room-list" placeholder="例如：客厅、书房、卧室" />
            <datalist id="room-list">
              <option v-for="r in existingRooms" :key="r" :value="r" />
            </datalist>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">柜子</label>
              <input v-model="form.cabinet" type="text" class="form-control" list="cabinet-list" placeholder="例如：书柜A、左柜" />
              <datalist id="cabinet-list">
                <option v-for="c in existingCabinets" :key="c" :value="c" />
              </datalist>
            </div>
            <div class="form-group">
              <label class="form-label">层号</label>
              <input v-model="form.shelf" type="text" class="form-control" placeholder="例如：1、2、3" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">位置编号</label>
            <input v-model="form.position" type="text" class="form-control" placeholder="例如：01、A5" />
          </div>
        </form>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="$emit('close')">取消</button>
        <button class="btn btn-primary" @click="handleSubmit">{{ shelf ? '保存' : '放置' }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch, computed } from 'vue'
import type { Shelf, Book } from '@shared/types'

const props = defineProps<{
  shelf: Shelf | null
  books: Book[]
}>()

const emit = defineEmits<{
  close: []
  save: [data: any]
}>()

const defaultForm = () => ({
  bookId: 0,
  room: '',
  cabinet: '',
  shelf: '',
  position: ''
})

const form = reactive(defaultForm())

const existingRooms = computed(() => {
  const set = new Set<string>()
  props.books.forEach(() => {})
  return Array.from(set)
})

const existingCabinets = computed(() => {
  return [] as string[]
})

const availableBooks = computed(() => props.books)

watch(() => props.shelf, (s) => {
  if (s) {
    Object.assign(form, {
      bookId: s.bookId,
      room: s.room,
      cabinet: s.cabinet,
      shelf: s.shelf,
      position: s.position
    })
  } else {
    Object.assign(form, defaultForm())
  }
}, { immediate: true })

function handleSubmit() {
  if (!form.bookId) {
    alert('请选择书籍')
    return
  }
  emit('save', { ...form, bookId: Number(form.bookId) })
}
</script>

<style scoped>
.form-hint {
  color: var(--text-muted);
  font-size: 12px;
  margin-top: 4px;
}
</style>
