<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">{{ record ? '编辑借阅' : '新增借出' }}</h3>
        <button class="btn-icon" @click="$emit('close')">✕</button>
      </div>
      <div class="modal-body">
        <form @submit.prevent="handleSubmit">
          <div class="form-group">
            <label class="form-label">书籍 *</label>
            <select v-model="form.bookId" class="form-control" required>
              <option value="">请选择书籍</option>
              <option v-for="book in availableBooks" :key="book.id" :value="book.id">
                {{ book.title }}{{ book.author ? ' - ' + book.author : '' }}
              </option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">借出对象 *</label>
            <input v-model="form.borrower" type="text" class="form-control" placeholder="借书人姓名" required />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">借出日期</label>
              <input v-model="form.borrowDate" type="date" class="form-control" />
            </div>
            <div class="form-group">
              <label class="form-label">应还日期</label>
              <input v-model="form.dueDate" type="date" class="form-control" />
            </div>
          </div>
          <div class="form-group" v-if="record">
            <label class="form-label">实际归还日期</label>
            <input v-model="form.returnDate" type="date" class="form-control" />
          </div>
          <div class="form-group">
            <label class="form-check">
              <input v-model="form.reminder" type="checkbox" />
              <span>启用归还提醒</span>
            </label>
          </div>
          <div class="form-group">
            <label class="form-label">备注</label>
            <textarea v-model="form.notes" class="form-control" rows="3" placeholder="备注信息..."></textarea>
          </div>
        </form>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="$emit('close')">取消</button>
        <button class="btn btn-primary" @click="handleSubmit">{{ record ? '保存' : '添加' }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch, computed } from 'vue'
import type { BorrowRecord, Book } from '@shared/types'

const props = defineProps<{
  record: BorrowRecord | null
  books: Book[]
}>()

const emit = defineEmits<{
  close: []
  save: [data: any]
}>()

const today = new Date().toISOString().slice(0, 10)
const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

const defaultForm = () => ({
  bookId: 0,
  borrower: '',
  borrowDate: today,
  dueDate: nextMonth,
  returnDate: null as string | null,
  reminder: true,
  notes: ''
})

const form = reactive(defaultForm())

const availableBooks = computed(() => {
  if (props.record) return props.books
  return props.books
})

watch(() => props.record, (r) => {
  if (r) {
    Object.assign(form, {
      bookId: r.bookId,
      borrower: r.borrower,
      borrowDate: r.borrowDate,
      dueDate: r.dueDate,
      returnDate: r.returnDate,
      reminder: r.reminder,
      notes: r.notes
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
  if (!form.borrower.trim()) {
    alert('请输入借出对象')
    return
  }
  emit('save', { ...form, bookId: Number(form.bookId) })
}
</script>

<style scoped>
.form-check {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: normal;
}

.form-check input[type="checkbox"] {
  width: auto;
  padding: 0;
}
</style>
