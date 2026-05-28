<template>
  <div class="transactions">
    <div class="page-header">
      <h2 class="page-title">流水管理</h2>
      <div class="stats-summary" v-if="stats">
        <div class="stat-item">
          <span class="stat-label">总笔数</span>
          <span class="stat-value">{{ stats.totalCount }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">总收入</span>
          <span class="stat-value income">¥{{ stats.incomeAmount.toFixed(2) }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">总支出</span>
          <span class="stat-value expense">¥{{ stats.expenseAmount.toFixed(2) }}</span>
        </div>
      </div>
    </div>

    <div class="filter-bar">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="流水类型">
          <el-select v-model="filterForm.type" placeholder="全部" clearable @change="loadData">
            <el-option label="全部" value=""></el-option>
            <el-option label="充值" value="recharge"></el-option>
            <el-option label="消费" value="consumption"></el-option>
            <el-option label="退款" value="refund"></el-option>
            <el-option label="赠送" value="gift"></el-option>
            <el-option label="充值免单" value="free_order"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="开始时间">
          <el-date-picker
            v-model="filterForm.startTime"
            type="datetime"
            placeholder="选择开始时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            @change="loadData"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="结束时间">
          <el-date-picker
            v-model="filterForm.endTime"
            type="datetime"
            placeholder="选择结束时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            @change="loadData"
          ></el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button @click="resetFilter">重置</el-button>
          <el-button @click="exportData">导出</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="table-container">
      <el-table :data="transactionList" border style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column label="用户信息" width="200">
          <template #default="scope">
            <div class="user-info">
              <span class="user-name">{{ getNickName(scope.row.userInfo) }}</span>
              <span class="user-phone">{{ getUserPhone(scope.row.userInfo) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="typeText" label="类型" width="100">
          <template #default="scope">
            <el-tag :type="getTypeTagType(scope.row.type)">
              {{ scope.row.typeText }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="金额" width="120">
          <template #default="scope">
            <span :class="scope.row.amount >= 0 ? 'amount-income' : 'amount-expense'">
              {{ scope.row.amount >= 0 ? '+' : '' }}¥{{ Math.abs(scope.row.amount).toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="balanceBefore" label="变动前余额" width="120">
          <template #default="scope">
            ¥{{ (scope.row.balanceBefore || 0).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="balanceAfter" label="变动后余额" width="120">
          <template #default="scope">
            ¥{{ (scope.row.balanceAfter || 0).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述"></el-table-column>
        <el-table-column prop="relatedOrderId" label="关联订单" width="150"></el-table-column>
        <el-table-column prop="createTime" label="时间" width="180"></el-table-column>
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
      ></el-pagination>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const loading = ref(false)
const transactionList = ref([])
const stats = ref(null)
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

const filterForm = reactive({
  type: '',
  startTime: '',
  endTime: ''
})

// 模拟数据
const mockTransactions = [
  {
    id: '1',
    userId: 'test_user_1',
    type: 'recharge',
    typeText: '充值',
    amount: 500,
    balanceBefore: 100,
    balanceAfter: 680,
    description: '充值¥500，赠送¥80',
    relatedOrderId: 'RC' + Date.now(),
    createTime: new Date().toLocaleString(),
    userInfo: { nickName: '测试用户', phone: '138****8888' }
  },
  {
    id: '2',
    userId: 'test_user_2',
    type: 'consumption',
    typeText: '消费',
    amount: -128,
    balanceBefore: 680,
    balanceAfter: 552,
    description: '订单消费¥128',
    relatedOrderId: 'OD' + Date.now(),
    createTime: new Date(Date.now() - 3600000).toLocaleString(),
    userInfo: { nickName: '张三', phone: '139****6666' }
  },
  {
    id: '3',
    userId: 'test_user_3',
    type: 'free_order',
    typeText: '充值免单',
    amount: 384,
    balanceBefore: 0,
    balanceAfter: 384,
    description: '三倍充值免单，充值¥384，订单¥128免单',
    relatedOrderId: 'OD' + (Date.now() - 7200000),
    createTime: new Date(Date.now() - 7200000).toLocaleString(),
    userInfo: { nickName: '李四', phone: '137****5555' }
  },
  {
    id: '4',
    userId: 'test_user_1',
    type: 'gift',
    typeText: '赠送',
    amount: 80,
    balanceBefore: 600,
    balanceAfter: 680,
    description: '充值赠送¥80',
    relatedOrderId: 'RC' + Date.now(),
    createTime: new Date(Date.now() - 10800000).toLocaleString(),
    userInfo: { nickName: '测试用户', phone: '138****8888' }
  }
]

const getTypeTagType = (type) => {
  const typeMap = {
    recharge: 'success',
    consumption: 'danger',
    refund: 'warning',
    gift: 'info',
    free_order: 'primary'
  }
  return typeMap[type] || ''
}

// 辅助函数
const getNickName = (userInfo) => {
  if (!userInfo) return '-'
  return userInfo.nickName || '-'
}

const getUserPhone = (userInfo) => {
  if (!userInfo) return '-'
  return userInfo.phone || '-'
}

const loadData = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 500))
    
    let filteredData = [...mockTransactions]
    
    if (filterForm.type) {
      filteredData = filteredData.filter(item => item.type === filterForm.type)
    }
    
    transactionList.value = filteredData
    total.value = filteredData.length
    
    // 计算统计数据
    const income = filteredData
      .filter(item => item.amount > 0)
      .reduce((sum, item) => sum + item.amount, 0)
    const expense = filteredData
      .filter(item => item.amount < 0)
      .reduce((sum, item) => sum + Math.abs(item.amount), 0)
    
    stats.value = {
      totalCount: filteredData.length,
      incomeAmount: income,
      expenseAmount: expense
    }
  } catch (error) {
    console.error('加载流水数据失败:', error)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const resetFilter = () => {
  filterForm.type = ''
  filterForm.startTime = ''
  filterForm.endTime = ''
  loadData()
}

const handleSizeChange = (size) => {
  pageSize.value = size
  loadData()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadData()
}

const exportData = () => {
  ElMessage.info('导出功能开发中')
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.transactions {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  background: white;
  padding: 20px 30px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 16px;
}

.stats-summary {
  display: flex;
  gap: 40px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.stat-value.income {
  color: #67c23a;
}

.stat-value.expense {
  color: #f56c6c;
}

.filter-bar {
  background: white;
  padding: 20px 30px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.table-container {
  background: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user-name {
  font-weight: bold;
  color: #303133;
  font-size: 14px;
}

.user-phone {
  font-size: 12px;
  color: #909399;
}

.amount-income {
  color: #67c23a;
  font-weight: bold;
}

.amount-expense {
  color: #f56c6c;
  font-weight: bold;
}

.pagination-container {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  display: flex;
  justify-content: flex-end;
}
</style>
