<template>
  <div class="system">
    <h2 class="page-title">系统权限</h2>
    
    <div class="action-bar">
      <el-input placeholder="搜索账号" v-model="searchKeyword" class="search-input"></el-input>
      <el-button type="primary" @click="showAddModal = true">新增商家账号</el-button>
    </div>

    <div class="account-table">
      <el-table :data="accounts" border style="width: 100%">
        <el-table-column prop="id" label="ID"></el-table-column>
        <el-table-column prop="username" label="账号"></el-table-column>
        <el-table-column prop="name" label="姓名"></el-table-column>
        <el-table-column prop="phone" label="手机号"></el-table-column>
        <el-table-column prop="role" label="role">
          <template #default="scope">
            <el-tag :type="scope.row.role === 'admin' ? 'danger' : scope.row.role === 'business' ? 'warning' : 'info'">
              {{ scope.row.role === 'admin' ? '管理员' : scope.row.role === 'business' ? '商家' : '普通用户' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="status">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'active' ? 'success' : 'warning'">
              {{ scope.row.status === 'active' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间"></el-table-column>
        <el-table-column label="操作">
          <template #default="scope">
            <el-button size="small" @click="editAccount(scope.row)">编辑</el-button>
            <el-button size="small" @click="toggleStatus(scope.row)">
              {{ scope.row.status === 'active' ? '禁用' : '启用' }}
            </el-button>
            <el-button size="small" type="danger" @click="deleteAccount(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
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

    <el-dialog :title="isEdit ? '编辑账号' : '新增商家账号'" :visible.sync="showAddModal">
      <el-form :model="accountForm" label-width="120px">
        <el-form-item label="账号">
          <el-input v-model="accountForm.username"></el-input>
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="accountForm.name"></el-input>
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="accountForm.phone"></el-input>
        </el-form-item>
        <el-form-item label="密码" v-if="!isEdit">
          <el-input v-model="accountForm.password" type="password"></el-input>
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="accountForm.role">
            <el-option label="管理员" value="admin"></el-option>
            <el-option label="商家" value="business"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="accountForm.status">
            <el-option label="启用" value="active"></el-option>
            <el-option label="禁用" value="inactive"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddModal = false">取消</el-button>
        <el-button type="primary" @click="saveAccount">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

const searchKeyword = ref('')
const accounts = ref([
  { id: 1, username: 'admin', name: '管理员', phone: '138****0000', role: 'admin', status: 'active', createTime: '2026-04-01' },
  { id: 2, username: 'business1', name: '商家A', phone: '139****1111', role: 'business', status: 'active', createTime: '2026-04-10' },
  { id: 3, username: 'business2', name: '商家B', phone: '137****2222', role: 'business', status: 'active', createTime: '2026-04-15' },
  { id: 4, username: 'business3', name: '商家C', phone: '136****3333', role: 'business', status: 'inactive', createTime: '2026-04-20' }
])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(4)
const showAddModal = ref(false)
const isEdit = ref(false)
const accountForm = reactive({
  id: '',
  username: '',
  name: '',
  phone: '',
  password: '',
  role: 'business',
  status: 'active'
})

const editAccount = (row) => {
  isEdit.value = true
  accountForm.id = row.id
  accountForm.username = row.username
  accountForm.name = row.name
  accountForm.phone = row.phone
  accountForm.role = row.role
  accountForm.status = row.status
  showAddModal.value = true
}

const toggleStatus = (row) => {
  row.status = row.status === 'active' ? 'inactive' : 'active'
}

const deleteAccount = (row) => {}

const saveAccount = () => {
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
.system {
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

.account-table {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.el-pagination {
  margin-top: 20px;
  text-align: right;
}
</style>