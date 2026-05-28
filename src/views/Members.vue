<template>
  <div class="members">
    <div class="page-header">
      <h2 class="page-title">会员管理</h2>
      <div class="stats-summary" v-if="stats">
        <div class="stat-card">
          <div class="stat-value">{{ stats.totalMembers }}</div>
          <div class="stat-label">会员总数</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ stats.todayNewMembers }}</div>
          <div class="stat-label">今日新增</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">¥{{ stats.totalBalance.toFixed(2) }}</div>
          <div class="stat-label">总余额</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">¥{{ stats.totalRecharge.toFixed(2) }}</div>
          <div class="stat-label">总充值</div>
        </div>
      </div>
    </div>

    <div class="filter-bar">
      <el-input
        v-model="filterForm.keyword"
        placeholder="搜索会员（昵称/手机号）"
        class="search-input"
        clearable
        @keyup.enter="searchMembers"
      />
      <el-select v-model="filterForm.status" placeholder="会员状态" clearable style="width: 120px" @change="loadMembers">
        <el-option label="正常" value="normal" />
        <el-option label="禁用" value="disabled" />
      </el-select>
      <el-button type="primary" @click="loadMembers">搜索</el-button>
      <el-button @click="resetFilter">重置</el-button>
    </div>

    <div class="table-container">
      <el-table :data="members" border style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="100" />
        <el-table-column label="会员信息" width="180">
          <template #default="scope">
            <div class="member-info">
              <div class="member-avatar">{{ getAvatarChar(scope.row.nickName) }}</div>
              <div class="member-details">
                <div class="member-name">{{ scope.row.nickName }}</div>
                <div class="member-phone">{{ scope.row.phone }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="会员等级" width="120">
          <template #default="scope">
            <el-tag :type="getLevelType(scope.row.level)" size="small">{{ scope.row.level }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="balance" label="余额" width="120">
          <template #default="scope">
            <span class="balance-amount">¥{{ scope.row.balance.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="totalRecharge" label="累计充值" width="120">
          <template #default="scope">
            ¥{{ (scope.row.totalRecharge || 0).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="orderCount" label="订单数" width="80" />
        <el-table-column label="状态" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'normal' ? 'success' : 'danger'" size="small">
              {{ scope.row.status === 'normal' ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="注册时间" width="160" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="viewDetail(scope.row)">详情</el-button>
            <el-button size="small" @click="openEditModal(scope.row)">编辑</el-button>
            <el-button size="small" @click="openAdjustBalanceModal(scope.row)">调余额</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="pagination-container">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
      />
    </div>

    <!-- 编辑会员弹窗 -->
    <el-dialog title="编辑会员" v-model="showEditModal" width="500px">
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="昵称">
          <el-input v-model="editForm.nickName" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="editForm.phone" disabled />
        </el-form-item>
        <el-form-item label="会员等级">
          <el-select v-model="editForm.level" style="width: 100%">
            <el-option label="普通会员" value="普通会员" />
            <el-option label="黄金会员" value="黄金会员" />
            <el-option label="钻石会员" value="钻石会员" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="editForm.status">
            <el-radio label="normal">正常</el-radio>
            <el-radio label="disabled">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEditModal = false">取消</el-button>
        <el-button type="primary" @click="saveMember">保存</el-button>
      </template>
    </el-dialog>

    <!-- 余额调整弹窗 -->
    <el-dialog title="调整余额" v-model="showAdjustBalanceModal" width="450px">
      <div class="member-balance-preview">
        当前余额: <span class="current-balance">¥{{ selectedMemberBalance }}</span>
      </div>
      <el-form :model="adjustForm" label-width="100px">
        <el-form-item label="操作类型">
          <el-radio-group v-model="adjustForm.operator">
            <el-radio label="add">增加余额</el-radio>
            <el-radio label="subtract">扣减余额</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="金额">
          <el-input-number v-model="adjustForm.amount" :min="0.01" :precision="2" :step="10" style="width: 100%" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="adjustForm.remark" type="textarea" :rows="2" placeholder="请输入调整原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAdjustBalanceModal = false">取消</el-button>
        <el-button type="primary" @click="submitAdjustBalance" :loading="adjustLoading">确认</el-button>
      </template>
    </el-dialog>

    <!-- 会员详情弹窗 -->
    <el-dialog title="会员详情" v-model="showDetailModal" width="700px">
      <div v-if="memberDetail" class="member-detail">
        <div class="detail-section">
          <h4>基本信息</h4>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">昵称</span>
              <span class="detail-value">{{ memberDetail.nickName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">手机号</span>
              <span class="detail-value">{{ memberDetail.phone }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">会员等级</span>
              <span class="detail-value">{{ memberDetail.level }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">当前余额</span>
              <span class="detail-value balance">¥{{ memberDetail.balance.toFixed(2) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">累计充值</span>
              <span class="detail-value">¥{{ (memberDetail.totalRecharge || 0).toFixed(2) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">累计消费</span>
              <span class="detail-value">¥{{ (memberDetail.totalConsumption || 0).toFixed(2) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">订单数</span>
              <span class="detail-value">{{ memberDetail.orderCount }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">注册时间</span>
              <span class="detail-value">{{ memberDetail.createTime }}</span>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)

// 计算属性
const selectedMemberBalance = computed(() => {
  if (!selectedMember.value) return '0.00'
  return (selectedMember.value.balance || 0).toFixed(2)
})

// 辅助函数
const getAvatarChar = (nickName) => {
  if (!nickName) return '会'
  return nickName.charAt(0)
}
const adjustLoading = ref(false)
const members = ref([])
const stats = ref(null)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const showEditModal = ref(false)
const showAdjustBalanceModal = ref(false)
const showDetailModal = ref(false)
const selectedMember = ref(null)
const memberDetail = ref(null)

const filterForm = reactive({
  keyword: '',
  status: ''
})

const editForm = reactive({
  id: '',
  nickName: '',
  phone: '',
  level: '普通会员',
  status: 'normal'
})

const adjustForm = reactive({
  amount: 0,
  operator: 'add',
  remark: ''
})

const getLevelType = (level) => {
  const typeMap = {
    '普通会员': 'info',
    '黄金会员': 'warning',
    '钻石会员': 'primary'
  }
  return typeMap[level] || 'info'
}

const loadStats = async () => {
  try {
    // 这里可以调用真实的统计API
    // const res = await api.getMemberStats()
    stats.value = {
      totalMembers: 4,
      todayNewMembers: 2,
      totalBalance: 992.50,
      totalRecharge: 3600,
      totalConsumption: 2607.50
    }
  } catch (error) {
    console.error('加载统计失败', error)
  }
}

const loadMembers = async () => {
  loading.value = true
  try {
    // 这里可以调用真实的API
    // const res = await api.getMembers(filterForm.keyword, currentPage.value, pageSize.value, filterForm.status)
    const mockMembers = [
      { id: 'testuser001', nickName: '测试用户', phone: '138****8888', balance: 128.50, totalRecharge: 1000, orderCount: 5, level: '黄金会员', status: 'normal', createTime: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toLocaleString() },
      { id: 'testuser002', nickName: '张三', phone: '139****6666', balance: 256.00, totalRecharge: 500, orderCount: 3, level: '普通会员', status: 'normal', createTime: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toLocaleString() },
      { id: 'testuser003', nickName: '李四', phone: '137****5555', balance: 88.00, totalRecharge: 100, orderCount: 1, level: '普通会员', status: 'normal', createTime: new Date(Date.now() - 7 * 24 * 60 * 1000).toLocaleString() },
      { id: 'testuser004', nickName: '王五', phone: '136****4444', balance: 520.00, totalRecharge: 2000, orderCount: 12, level: '钻石会员', status: 'normal', createTime: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toLocaleString() }
    ]
    members.value = mockMembers
    total.value = mockMembers.length
  } catch (error) {
    console.error('加载会员列表失败', error)
    ElMessage.error('加载会员列表失败')
  } finally {
    loading.value = false
  }
}

const searchMembers = () => {
  currentPage.value = 1
  loadMembers()
}

const resetFilter = () => {
  filterForm.keyword = ''
  filterForm.status = ''
  currentPage.value = 1
  loadMembers()
}

const viewDetail = async (row) => {
  try {
    // 可以调用真实API获取详细信息
    memberDetail.value = {
      ...row,
      totalConsumption: row.totalRecharge - row.balance,
      lastLoginTime: new Date().toLocaleString(),
      lastConsumptionTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toLocaleString(),
      recentRecharges: [],
      recentOrders: []
    }
    showDetailModal.value = true
  } catch (error) {
    console.error('获取详情失败', error)
  }
}

const openEditModal = (row) => {
  editForm.id = row.id
  editForm.nickName = row.nickName
  editForm.phone = row.phone
  editForm.level = row.level
  editForm.status = row.status
  showEditModal.value = true
}

const saveMember = async () => {
  try {
    // 这里可以调用真实API
    // await api.updateMember(editForm.id, { nickName: editForm.nickName, level: editForm.level, status: editForm.status })
    ElMessage.success('更新成功')
    showEditModal.value = false
    loadMembers()
  } catch (error) {
    console.error('保存失败', error)
    ElMessage.error('保存失败')
  }
}

const openAdjustBalanceModal = (row) => {
  selectedMember.value = row
  adjustForm.amount = 0
  adjustForm.operator = 'add'
  adjustForm.remark = ''
  showAdjustBalanceModal.value = true
}

const submitAdjustBalance = async () => {
  if (adjustForm.amount <= 0) {
    ElMessage.warning('请输入有效金额')
    return
  }
  try {
    adjustLoading.value = true
    // 可以调用真实API
    // await api.adjustMemberBalance(selectedMember.value.id, adjustForm.amount, adjustForm.operator, adjustForm.remark)
    ElMessage.success('余额调整成功')
    showAdjustBalanceModal.value = false
    loadMembers()
  } catch (error) {
    console.error('调整失败', error)
    ElMessage.error('调整失败')
  } finally {
    adjustLoading.value = false
  }
}

const handleSizeChange = (size) => {
  pageSize.value = size
  loadMembers()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadMembers()
}

onMounted(() => {
  loadStats()
  loadMembers()
})
</script>

<style scoped>
.members {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  background: white;
  padding: 20px 30px;
  border-radius: 12px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 20px;
}

.stats-summary {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.stat-card {
  flex: 1;
  min-width: 150px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  border-radius: 10px;
  text-align: center;
  color: white;
}

.stat-card:nth-child(2) {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-card:nth-child(3) {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-card:nth-child(4) {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  opacity: 0.9;
}

.filter-bar {
  background: white;
  padding: 20px 30px;
  border-radius: 12px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.search-input {
  width: 300px;
}

.table-container {
  background: white;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.member-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.member-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff6347, #ff8c00);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 16px;
}

.member-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.member-name {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.member-phone {
  font-size: 12px;
  color: #909399;
}

.balance-amount {
  color: #e6a23c;
  font-weight: bold;
}

.pagination-container {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  display: flex;
  justify-content: flex-end;
}

.member-balance-preview {
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 20px;
  font-size: 14px;
}

.current-balance {
  color: #e6a23c;
  font-weight: bold;
  font-size: 16px;
}

.member-detail {
  padding: 10px;
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section h4 {
  font-size: 16px;
  color: #303133;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e4e7ed;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-label {
  font-size: 14px;
  color: #909399;
}

.detail-value {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.detail-value.balance {
  color: #e6a23c;
  font-weight: bold;
  font-size: 16px;
}
</style>
