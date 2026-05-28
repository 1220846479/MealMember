<template>
  <div class="tables">
    <h2 class="page-title">桌台管理</h2>
    
    <div class="action-bar">
      <el-input placeholder="搜索桌号" v-model="searchKeyword" class="search-input"></el-input>
      <el-button type="primary" @click="showAddModal = true">新增桌台</el-button>
    </div>

    <div class="tables-grid">
      <div 
        class="table-card" 
        :class="{ 'occupied': table.status === 'occupied', 'free': table.status === 'free' }"
        v-for="table in tables" 
        :key="table.id"
      >
        <div class="table-header">
          <span class="table-number">{{ table.number }}</span>
          <el-tag :type="table.status === 'occupied' ? 'warning' : 'success'">
            {{ table.status === 'occupied' ? '占用' : '空闲' }}
          </el-tag>
        </div>
        <div class="table-info">
          <span>座位数：{{ table.seats }}</span>
          <span>区域：{{ table.area }}</span>
        </div>
        <div class="table-actions">
          <el-button size="small" type="primary" @click="goToOrder(table)">点餐</el-button>
          <el-button size="small" type="success" @click="goCheckout(table)" v-if="table.status === 'occupied'">结账</el-button>
          <el-button size="small" @click="editTable(table)">编辑</el-button>
          <el-button size="small" type="danger" @click="deleteTable(table)">删除</el-button>
        </div>
      </div>
    </div>

    <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="currentPage"
      :page-sizes="[10, 20, 50, 100]"
      :page-size="pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total">
    </el-pagination>

    <el-dialog :title="isEdit ? '编辑桌台' : '新增桌台'" :visible.sync="showAddModal">
      <el-form :model="tableForm" label-width="120px">
        <el-form-item label="桌号">
          <el-input v-model="tableForm.number"></el-input>
        </el-form-item>
        <el-form-item label="座位数">
          <el-input v-model="tableForm.seats" type="number"></el-input>
        </el-form-item>
        <el-form-item label="区域">
          <el-select v-model="tableForm.area">
            <el-option label="大厅" value="大厅"></el-option>
            <el-option label="包厢" value="包厢"></el-option>
            <el-option label="露天" value="露天"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="tableForm.status">
            <el-option label="空闲" value="free"></el-option>
            <el-option label="占用" value="occupied"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddModal = false">取消</el-button>
        <el-button type="primary" @click="saveTable">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const searchKeyword = ref('')
const tables = ref([
  { id: 1, number: '1', seats: 4, area: '大厅', status: 'free' },
  { id: 2, number: '2', seats: 4, area: '大厅', status: 'occupied' },
  { id: 3, number: '3', seats: 6, area: '大厅', status: 'free' },
  { id: 4, number: '4', seats: 4, area: '大厅', status: 'free' },
  { id: 5, number: '5', seats: 8, area: '包厢', status: 'occupied' },
  { id: 6, number: '6', seats: 6, area: '大厅', status: 'free' },
  { id: 7, number: '7', seats: 4, area: '露天', status: 'free' },
  { id: 8, number: '8', seats: 4, area: '大厅', status: 'occupied' },
  { id: 9, number: '9', seats: 6, area: '包厢', status: 'free' },
  { id: 10, number: '10', seats: 4, area: '大厅', status: 'free' }
])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(10)
const showAddModal = ref(false)
const isEdit = ref(false)
const tableForm = reactive({
  id: '',
  number: '',
  seats: 4,
  area: '大厅',
  status: 'free'
})

const editTable = (row) => {
  isEdit.value = true
  tableForm.id = row.id
  tableForm.number = row.number
  tableForm.seats = row.seats
  tableForm.area = row.area
  tableForm.status = row.status
  showAddModal.value = true
}

const goToOrder = (table) => {
  window.open(`/order/dine?tableId=${table.id}&tableNumber=${table.number}`, '_blank')
}

const goCheckout = (table) => {
  router.push({
    path: '/checkout',
    query: {
      tableId: table.id,
      tableNumber: table.number
    }
  })
}

const deleteTable = (row) => {}

const saveTable = () => {
  showAddModal.value = false
  isEdit.value = false
}

const handleSizeChange = (val) => {
  pageSize.value = val
}

const handleCurrentChange = (val) => {
  currentPage.value = val
}
</script>

<style scoped>
.tables {
  padding: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
}

.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-input {
  width: 300px;
}

.tables-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.table-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  border: 2px solid #e0e0e0;
}

.table-card.free {
  border-color: #86efac;
}

.table-card.occupied {
  border-color: #fca5a5;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.table-number {
  font-size: 32px;
  font-weight: bold;
  color: #333;
}

.table-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 15px;
  font-size: 14px;
  color: #666;
}

.table-actions {
  display: flex;
  gap: 10px;
}

.el-pagination {
  margin-top: 20px;
  text-align: right;
}
</style>