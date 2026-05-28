<template>
  <div class="orders">
    <h2 class="page-title">订单管理</h2>
    
    <div class="filter-bar">
      <el-input placeholder="搜索订单号" v-model="searchKeyword" class="search-input"></el-input>
      <el-select v-model="statusFilter" placeholder="选择状态">
        <el-option label="全部" value="all"></el-option>
        <el-option label="进行中" value="processing"></el-option>
        <el-option label="已完结" value="completed"></el-option>
      </el-select>
      <el-date-picker v-model="dateRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      <el-button type="primary" @click="searchOrders">搜索</el-button>
    </div>

    <div class="orders-table">
      <el-table :data="orders" border style="width: 100%">
        <el-table-column prop="orderId" label="订单号"></el-table-column>
        <el-table-column prop="tableNumber" label="桌台"></el-table-column>
        <el-table-column prop="amount" label="金额">
          <template #default="scope">¥{{ scope.row.amount.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="paymentType" label="支付方式"></el-table-column>
        <el-table-column prop="status" label="status">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'processing' ? 'warning' : 'success'">
              {{ scope.row.status === 'processing' ? '进行中' : '已完结' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isFree" label="免单">
          <template #default="scope">
            <el-tag v-if="scope.row.isFree" type="danger">免单</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="time" label="下单时间"></el-table-column>
        <el-table-column label="操作">
          <template #default="scope">
            <el-button size="small" @click="viewDetail(scope.row)">详情</el-button>
            <el-button size="small" @click="reprintOrder(scope.row)">重打小票</el-button>
            <el-button size="small" type="danger" @click="cancelOrder(scope.row)">作废</el-button>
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

    <el-dialog title="订单详情" :visible.sync="showDetailModal">
      <div class="detail-content">
        <div class="detail-header">
          <span class="detail-orderid">订单号：{{ selectedOrder.orderId }}</span>
          <span class="detail-time">下单时间：{{ selectedOrder.time }}</span>
        </div>
        <div class="detail-info">
          <span>桌台：{{ selectedOrder.tableNumber }}</span>
          <span>支付方式：{{ selectedOrder.paymentType }}</span>
          <span>状态：{{ selectedOrder.status === 'processing' ? '进行中' : '已完结' }}</span>
        </div>
        <div class="detail-items">
          <h4>消费明细</h4>
          <div class="item-row" v-for="(item, index) in selectedOrder.items" :key="index">
            <span>{{ item.name }} x{{ item.count }}</span>
            <span>¥{{ item.price * item.count }}</span>
          </div>
        </div>
        <div class="detail-total">
          <span>订单金额：</span>
          <span class="total-amount">¥{{ selectedOrder.amount.toFixed(2) }}</span>
        </div>
      </div>
      <template #footer>
        <el-button @click="showDetailModal = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

const searchKeyword = ref('')
const statusFilter = ref('all')
const dateRange = ref([])
const orders = ref([
  { 
    id: 1, orderId: '20260427001', tableNumber: '1', amount: 128, paymentType: '微信支付', status: 'processing', isFree: false, time: '2026-04-27 10:30:00',
    items: [{ name: '红烧肉', price: 48, count: 2 }, { name: '可乐', price: 8, count: 2 }]
  },
  { 
    id: 2, orderId: '20260427002', tableNumber: '3', amount: 88, paymentType: '会员余额', status: 'processing', isFree: false, time: '2026-04-27 09:45:00',
    items: [{ name: '宫保鸡丁', price: 38, count: 2 }, { name: '米饭', price: 6, count: 2 }]
  },
  { 
    id: 3, orderId: '20260427003', tableNumber: '5', amount: 156, paymentType: '现金', status: 'completed', isFree: true, time: '2026-04-27 09:20:00',
    items: [{ name: '麻婆豆腐', price: 28, count: 1 }, { name: '鱼香肉丝', price: 32, count: 2 }, { name: '蛋炒饭', price: 18, count: 2 }]
  },
  { 
    id: 4, orderId: '20260426001', tableNumber: '2', amount: 98, paymentType: '微信支付', status: 'completed', isFree: false, time: '2026-04-26 20:15:00',
    items: [{ name: '凉拌黄瓜', price: 12, count: 1 }, { name: '红烧肉', price: 48, count: 1 }, { name: '雪碧', price: 8, count: 2 }]
  }
])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(4)
const showDetailModal = ref(false)
const selectedOrder = reactive({
  orderId: '',
  tableNumber: '',
  paymentType: '',
  status: '',
  amount: 0,
  time: '',
  items: []
})

const searchOrders = () => {}

const viewDetail = (row) => {
  selectedOrder.orderId = row.orderId
  selectedOrder.tableNumber = row.tableNumber
  selectedOrder.paymentType = row.paymentType
  selectedOrder.status = row.status
  selectedOrder.amount = row.amount
  selectedOrder.time = row.time
  selectedOrder.items = row.items
  showDetailModal.value = true
}

const reprintOrder = (row) => {}

const cancelOrder = (row) => {}

const handleSizeChange = (val) => {
  pageSize.value = val
}

const handleCurrentChange = (val) => {
  currentPage.value = val
}
</script>

<style scoped>
.orders {
  padding: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
}

.filter-bar {
  display: flex;
  gap: 15px;
  align-items: center;
  margin-bottom: 20px;
}

.search-input {
  width: 250px;
}

.orders-table {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.el-pagination {
  margin-top: 20px;
  text-align: right;
}

.detail-content {
  padding: 20px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e0e0e0;
}

.detail-orderid {
  font-size: 18px;
  font-weight: bold;
}

.detail-time {
  color: #666;
}

.detail-info {
  display: flex;
  gap: 30px;
  margin-bottom: 20px;
  font-size: 14px;
  color: #666;
}

.detail-items {
  margin-bottom: 20px;
}

.detail-items h4 {
  margin-bottom: 15px;
  font-size: 16px;
}

.item-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px dashed #e0e0e0;
}

.detail-total {
  display: flex;
  justify-content: space-between;
  font-size: 18px;
  font-weight: bold;
  padding-top: 15px;
  border-top: 1px solid #e0e0e0;
}

.total-amount {
  color: #ff6347;
}
</style>