<template>
  <div class="dashboard">
    <!-- 顶部欢迎区域 -->
    <div class="welcome-section">
      <div class="welcome-content">
        <div class="greeting">
          <h1 class="greeting-text">👋 欢迎回来，管理员！</h1>
          <p class="greeting-desc">今天是 {{ currentDate }}, 祝您工作愉快~</p>
        </div>
        <div class="quick-actions">
          <button class="action-btn primary" @click="goOrderCreate">
            <span class="btn-icon">➕</span>
            <span class="btn-text">新增订单</span>
          </button>
          <button class="action-btn secondary" @click="refreshData">
            <span class="btn-icon">🔄</span>
            <span class="btn-text">刷新数据</span>
          </button>
        </div>
      </div>
    </div>

    <!-- 统计数据卡片 -->
    <div class="stats-grid">
      <div class="stat-card primary">
        <div class="stat-header">
          <div class="stat-icon">💰</div>
          <div class="stat-trend" v-if="stats.revenue.trend">
            <span class="trend-up" v-if="stats.revenue.trend > 0">↑ {{ stats.revenue.trend }}%</span>
            <span class="trend-down" v-else>↓ {{ Math.abs(stats.revenue.trend) }}%</span>
          </div>
        </div>
        <div class="stat-value">¥{{ stats.revenue.value.toLocaleString() }}</div>
        <div class="stat-label">今日营收</div>
        <div class="stat-subtext">较昨日</div>
      </div>
      
      <div class="stat-card success">
        <div class="stat-header">
          <div class="stat-icon">📋</div>
          <div class="stat-trend" v-if="stats.orders.trend">
            <span class="trend-up" v-if="stats.orders.trend > 0">↑ {{ stats.orders.trend }}%</span>
            <span class="trend-down" v-else>↓ {{ Math.abs(stats.orders.trend) }}%</span>
          </div>
        </div>
        <div class="stat-value">{{ stats.orders.value }}</div>
        <div class="stat-label">今日订单</div>
        <div class="stat-subtext">进行中 {{ stats.orders.processing }}</div>
      </div>
      
      <div class="stat-card warning">
        <div class="stat-header">
          <div class="stat-icon">👥</div>
          <div class="stat-trend" v-if="stats.members.trend">
            <span class="trend-up" v-if="stats.members.trend > 0">↑ {{ stats.members.trend }}%</span>
            <span class="trend-down" v-else>↓ {{ Math.abs(stats.members.trend) }}%</span>
          </div>
        </div>
        <div class="stat-value">{{ stats.members.value }}</div>
        <div class="stat-label">会员总数</div>
        <div class="stat-subtext">今日新增 {{ stats.members.today }}</div>
      </div>
      
      <div class="stat-card info">
        <div class="stat-header">
          <div class="stat-icon">🏪</div>
        </div>
        <div class="stat-value">{{ stats.tables.occupied }} / {{ stats.tables.total }}</div>
        <div class="stat-label">桌台使用率</div>
        <div class="stat-subtext">{{ stats.tables.occupied }} 桌正在使用</div>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="content-area">
      <!-- 左侧图表区域 -->
      <div class="left-section">
        <!-- 营收趋势图 -->
        <div class="chart-card">
          <div class="card-header">
            <h3 class="card-title">营收趋势</h3>
            <div class="time-selector">
              <button 
                v-for="period in periods" 
                :key="period"
                :class="['time-btn', { active: currentPeriod === period }]"
                @click="changePeriod(period)"
              >
                {{ period }}
              </button>
            </div>
          </div>
          <div class="chart-content">
            <div class="line-chart">
              <div class="chart-y-axis">
                <span v-for="y in yAxisLabels" :key="y">{{ y }}</span>
              </div>
              <div class="chart-area">
                <div class="line-bars">
                  <div 
                    v-for="(item, index) in chartData" 
                    :key="index"
                    class="line-bar"
                  >
                    <div 
                      class="bar-fill"
                      :style="{ height: getBarHeight(item.value) + '%' }"
                    ></div>
                    <div class="bar-tooltip">
                      ¥{{ item.value }}
                    </div>
                  </div>
                </div>
                <div class="chart-labels">
                  <span v-for="(item, index) in chartData" :key="index">
                    {{ item.label }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 最新订单 -->
        <div class="orders-section">
          <div class="card-header">
            <h3 class="card-title">最新订单</h3>
            <button class="view-all-btn" @click="goOrders">查看全部 →</button>
          </div>
          <div class="orders-list">
            <div class="order-item" v-for="order in latestOrders" :key="order.id">
              <div class="order-info">
                <div class="order-id">{{ order.orderId }}</div>
                <div class="order-table">{{ order.tableNumber }}号桌</div>
              </div>
              <div class="order-detail">
                <div class="order-amount">¥{{ order.amount }}</div>
                <el-tag :type="order.status === 'processing' ? 'warning' : 'success'" size="small">
                  {{ order.status === 'processing' ? '进行中' : '已完结' }}
                </el-tag>
              </div>
              <div class="order-time">{{ order.time }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧区域 -->
      <div class="right-section">
        <!-- 订单状态分布 -->
        <div class="pie-chart-card">
          <div class="card-header">
            <h3 class="card-title">订单状态</h3>
          </div>
          <div class="pie-content">
            <div class="pie-chart">
              <div class="pie-ring"></div>
              <div class="pie-center">
                <div class="pie-total">{{ totalOrders }}</div>
                <div class="pie-label">总订单</div>
              </div>
            </div>
            <div class="pie-legend">
              <div class="legend-item">
                <span class="legend-color processing"></span>
                <span class="legend-text">进行中</span>
                <span class="legend-value">{{ processingOrders }}</span>
              </div>
              <div class="legend-item">
                <span class="legend-color completed"></span>
                <span class="legend-text">已完结</span>
                <span class="legend-value">{{ completedOrders }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 热销菜品 -->
        <div class="hot-foods-card">
          <div class="card-header">
            <h3 class="card-title">热销菜品 TOP5</h3>
          </div>
          <div class="foods-list">
            <div class="food-item" v-for="(food, index) in hotFoods" :key="food.id">
              <div class="food-rank" :class="'rank-' + (index + 1)">{{ index + 1 }}</div>
              <div class="food-info">
                <div class="food-name">{{ food.name }}</div>
                <div class="food-sales">销量 {{ food.sales }} 份</div>
              </div>
              <div class="food-amount">¥{{ food.price }}</div>
            </div>
          </div>
        </div>

        <!-- 快速导航 -->
        <div class="quick-nav-card">
          <div class="card-header">
            <h3 class="card-title">快捷操作</h3>
          </div>
          <div class="nav-grid">
            <div class="nav-item" @click="goTables">
              <div class="nav-icon tables">🪑</div>
              <span class="nav-text">桌台管理</span>
            </div>
            <div class="nav-item" @click="goMembers">
              <div class="nav-icon members">👤</div>
              <span class="nav-text">会员管理</span>
            </div>
            <div class="nav-item" @click="goFoods">
              <div class="nav-icon foods">🍜</div>
              <span class="nav-text">菜品管理</span>
            </div>
            <div class="nav-item" @click="goOrders">
              <div class="nav-icon orders">📋</div>
              <span class="nav-text">订单管理</span>
            </div>
            <div class="nav-item" @click="goLogs">
              <div class="nav-icon logs">📊</div>
              <span class="nav-text">流水记录</span>
            </div>
            <div class="nav-item" @click="goMarketing">
              <div class="nav-icon marketing">📣</div>
              <span class="nav-text">营销活动</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()

const currentDate = ref('')

// 统计数据
const stats = ref({
  revenue: {
    value: 12580,
    trend: 12.5
  },
  orders: {
    value: 48,
    trend: 8.2,
    processing: 12
  },
  members: {
    value: 328,
    trend: 5.3,
    today: 8
  },
  tables: {
    occupied: 6,
    total: 10
  }
})

// 图表相关
const periods = ['今日', '本周', '本月']
const currentPeriod = ref('今日')

const yAxisLabels = ['¥2500', '¥2000', '¥1500', '¥1000', '¥500', '¥0']

const chartData = ref([
  { label: '周一', value: 1280 },
  { label: '周二', value: 860 },
  { label: '周三', value: 1520 },
  { label: '周四', value: 980 },
  { label: '周五', value: 1880 },
  { label: '周六', value: 2350 },
  { label: '周日', value: 2180 }
])

const maxValue = computed(() => {
  return Math.max(...chartData.value.map(item => item.value))
})

const getBarHeight = (value) => {
  if (maxValue.value === 0) return 0
  const percentage = (value / maxValue.value) * 100
  return Math.min(percentage, 100)
}

// 最新订单
const latestOrders = ref([
  { id: 1, orderId: 'ORD-20260522-001', tableNumber: '3', amount: '156.00', status: 'processing', time: '12:35' },
  { id: 2, orderId: 'ORD-20260522-002', tableNumber: '8', amount: '88.00', status: 'completed', time: '11:50' },
  { id: 3, orderId: 'ORD-20260522-003', tableNumber: '5', amount: '218.00', status: 'processing', time: '11:30' },
  { id: 4, orderId: 'ORD-20260522-004', tableNumber: '1', amount: '98.00', status: 'completed', time: '10:45' },
  { id: 5, orderId: 'ORD-20260522-005', tableNumber: '6', amount: '178.00', status: 'processing', time: '10:15' }
])

// 热销菜品
const hotFoods = ref([
  { id: 1, name: '招牌红烧肉', price: 48, sales: 158 },
  { id: 2, name: '宫保鸡丁', price: 38, sales: 132 },
  { id: 3, name: '麻婆豆腐', price: 28, sales: 115 },
  { id: 4, name: '清炒时蔬', price: 18, sales: 98 },
  { id: 5, name: '蛋炒饭', price: 18, sales: 89 }
])

// 计算属性
const totalOrders = computed(() => stats.value.orders.value)
const processingOrders = computed(() => stats.value.orders.processing)
const completedOrders = computed(() => stats.value.orders.value - stats.value.orders.processing)

// 方法
const updateDate = () => {
  const now = new Date()
  const month = now.getMonth() + 1
  const day = now.getDate()
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  currentDate.value = `${month}月${day}日 ${weekdays[now.getDay()]}`
}

const changePeriod = (period) => {
  currentPeriod.value = period
  // 根据时间段更新数据（模拟）
  const sampleData = {
    '今日': [
      { label: '8:00', value: 420 },
      { label: '10:00', value: 860 },
      { label: '12:00', value: 1520 },
      { label: '14:00', value: 980 },
      { label: '16:00', value: 1280 },
      { label: '18:00', value: 2350 },
      { label: '20:00', value: 2180 }
    ],
    '本周': [
      { label: '周一', value: 1280 },
      { label: '周二', value: 860 },
      { label: '周三', value: 1520 },
      { label: '周四', value: 980 },
      { label: '周五', value: 1880 },
      { label: '周六', value: 2350 },
      { label: '周日', value: 2180 }
    ],
    '本月': [
      { label: '第一周', value: 15800 },
      { label: '第二周', value: 12600 },
      { label: '第三周', value: 18200 },
      { label: '第四周', value: 14500 }
    ]
  }
  chartData.value = sampleData[period] || sampleData['今日']
}

const refreshData = () => {
  console.log('刷新数据...')
  ElMessage.success('数据已刷新')
}

const goTables = () => {
  router.push('/tables')
}

const goMembers = () => {
  router.push('/members')
}

const goFoods = () => {
  router.push('/foods')
}

const goOrders = () => {
  router.push('/orders')
}

const goLogs = () => {
  router.push('/logs')
}

const goMarketing = () => {
  router.push('/marketing')
}

const goOrderCreate = () => {
  router.push('/tables')
}

onMounted(() => {
  updateDate()
})
</script>

<style scoped>
.dashboard {
  padding: 24px;
  background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
  min-height: 100vh;
}

.welcome-section {
  margin-bottom: 28px;
}

.welcome-content {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  padding: 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.2);
}

.greeting-text {
  font-size: 28px;
  font-weight: 700;
  color: white;
  margin: 0 0 8px 0;
}

.greeting-desc {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.85);
  margin: 0;
}

.quick-actions {
  display: flex;
  gap: 16px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 28px;
  border-radius: 12px;
  border: none;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.action-btn.primary {
  background: white;
  color: #667eea;
}

.action-btn.primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

.action-btn.secondary {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  backdrop-filter: blur(10px);
}

.action-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.3);
}

.btn-icon {
  font-size: 18px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 28px;
}

.stat-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  position: relative;
  overflow: hidden;
  transition: transform 0.3s, box-shadow 0.3s;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.stat-card.primary::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #667eea, #764ba2);
}

.stat-card.success::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #10b981, #059669);
}

.stat-card.warning::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #f59e0b, #d97706);
}

.stat-card.info::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #3b82f6, #2563eb);
}

.stat-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  background: #f8fafc;
}

.stat-trend {
  font-size: 13px;
  font-weight: 500;
}

.trend-up {
  color: #10b981;
  background: rgba(16, 185, 129, 0.1);
  padding: 4px 8px;
  border-radius: 6px;
}

.trend-down {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.1);
  padding: 4px 8px;
  border-radius: 6px;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #64748b;
  margin-bottom: 4px;
}

.stat-subtext {
  font-size: 13px;
  color: #94a3b8;
}

.content-area {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
}

.left-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.right-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.chart-card,
.orders-section,
.pie-chart-card,
.hot-foods-card,
.quick-nav-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.card-title {
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.time-selector {
  display: flex;
  gap: 8px;
}

.time-btn {
  padding: 6px 16px;
  border: 1px solid #e2e8f0;
  background: white;
  border-radius: 8px;
  font-size: 14px;
  color: #64748b;
  cursor: pointer;
  transition: all 0.3s;
}

.time-btn.active {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border-color: transparent;
}

.line-chart {
  display: flex;
  height: 240px;
}

.chart-y-axis {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-right: 12px;
  padding-bottom: 28px;
  color: #94a3b8;
  font-size: 12px;
}

.chart-area {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.line-bars {
  flex: 1;
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  padding: 0 10px;
  border-bottom: 1px solid #e2e8f0;
  border-left: 1px solid #e2e8f0;
  position: relative;
}

.line-bar {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 40px;
  height: 100%;
  justify-content: flex-end;
}

.bar-fill {
  width: 36px;
  background: linear-gradient(180deg, #667eea, #764ba2);
  border-radius: 6px 6px 0 0;
  transition: height 0.4s ease;
  position: relative;
  min-height: 4px;
}

.bar-fill:hover {
  background: linear-gradient(180deg, #5a67d8, #6b46c1);
}

.line-bar:hover .bar-tooltip {
  opacity: 1;
  transform: translateY(-8px);
}

.bar-tooltip {
  position: absolute;
  top: -36px;
  background: #1e293b;
  color: white;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 13px;
  white-space: nowrap;
  opacity: 0;
  transition: all 0.3s;
  z-index: 10;
}

.chart-labels {
  display: flex;
  justify-content: space-around;
  padding: 10px 10px 0;
  color: #64748b;
  font-size: 13px;
}

.view-all-btn {
  background: none;
  border: none;
  color: #667eea;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.3s;
}

.view-all-btn:hover {
  color: #5a67d8;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.order-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: #f8fafc;
  border-radius: 12px;
  transition: background 0.3s;
}

.order-item:hover {
  background: #f1f5f9;
}

.order-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.order-id {
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
}

.order-table {
  font-size: 13px;
  color: #64748b;
}

.order-detail {
  display: flex;
  align-items: center;
  gap: 12px;
}

.order-amount {
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
}

.order-time {
  font-size: 13px;
  color: #94a3b8;
}

.pie-content {
  padding: 12px 0;
}

.pie-chart {
  width: 180px;
  height: 180px;
  border-radius: 50%;
  margin: 0 auto 24px;
  position: relative;
  background: conic-gradient(#f59e0b 35%, #10b981 0);
  display: flex;
  align-items: center;
  justify-content: center;
}

.pie-ring {
  position: absolute;
  width: 130px;
  height: 130px;
  border-radius: 50%;
  background: white;
}

.pie-center {
  position: relative;
  z-index: 1;
  text-align: center;
}

.pie-total {
  font-size: 32px;
  font-weight: 700;
  color: #1e293b;
}

.pie-label {
  font-size: 13px;
  color: #64748b;
}

.pie-legend {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.legend-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 4px;
  margin-right: 8px;
}

.legend-color.processing {
  background: #f59e0b;
}

.legend-color.completed {
  background: #10b981;
}

.legend-text {
  flex: 1;
  font-size: 14px;
  color: #475569;
}

.legend-value {
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
}

.foods-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.food-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 10px;
  transition: background 0.3s;
}

.food-item:hover {
  background: #f8fafc;
}

.food-rank {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  color: white;
  background: #94a3b8;
}

.food-rank.rank-1 {
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
}

.food-rank.rank-2 {
  background: linear-gradient(135deg, #94a3b8, #64748b);
}

.food-rank.rank-3 {
  background: linear-gradient(135deg, #fb923c, #f97316);
}

.food-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.food-name {
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
}

.food-sales {
  font-size: 13px;
  color: #64748b;
}

.food-amount {
  font-size: 16px;
  font-weight: 700;
  color: #667eea;
}

.nav-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 12px;
  background: #f8fafc;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.nav-item:hover {
  background: #f1f5f9;
  transform: translateY(-2px);
}

.nav-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.nav-icon.tables {
  background: linear-gradient(135deg, #dbeafe, #bfdbfe);
}

.nav-icon.members {
  background: linear-gradient(135deg, #d1fae5, #a7f3d0);
}

.nav-icon.foods {
  background: linear-gradient(135deg, #fef3c7, #fde68a);
}

.nav-icon.orders {
  background: linear-gradient(135deg, #ede9fe, #ddd6fe);
}

.nav-icon.logs {
  background: linear-gradient(135deg, #dbeafe, #bfdbfe);
}

.nav-icon.marketing {
  background: linear-gradient(135deg, #fce7f3, #fbcfe8);
}

.nav-text {
  font-size: 14px;
  font-weight: 500;
  color: #475569;
}
</style>