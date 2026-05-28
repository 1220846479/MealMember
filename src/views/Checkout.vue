<template>
  <div class="checkout-container">
    <div class="checkout-card">
      <h2 class="page-title">订单结算</h2>
      
      <div class="order-info">
        <div class="info-row">
          <span class="label">桌台：</span>
          <span class="value">{{ tableNumber }}号桌</span>
        </div>
        <div class="info-row">
          <span class="label">订单号：</span>
          <span class="value">{{ order.orderId || '暂无订单' }}</span>
        </div>
      </div>

      <div class="order-items">
        <h3 class="section-title">订单明细</h3>
        <el-table :data="orderItems" border>
          <el-table-column prop="name" label="菜品名称"></el-table-column>
          <el-table-column prop="count" label="数量" width="80"></el-table-column>
          <el-table-column label="金额" width="100">
            <template #default="scope">
              ¥{{ (scope.row.price * scope.row.count).toFixed(2) }}
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="free-order-promo" v-if="showFreeOrderPromo">
        <div class="promo-banner">
          <div class="promo-icon">🎁</div>
          <div class="promo-content">
            <h4 class="promo-title">三倍充值，本次免单！</h4>
            <p class="promo-desc">充值 ¥{{ rechargeAmount.toFixed(2) }}，本次订单直接免单！</p>
          </div>
        </div>
        <el-button 
          type="warning" 
          class="promo-btn" 
          @click="selectFreeOrder"
          :class="{ 'active': paymentType === 'free-order' }"
        >
          {{ paymentType === 'free-order' ? '已选择' : '立即参与' }}
        </el-button>
      </div>

      <div class="payment-section" v-if="paymentType !== 'free-order'">
        <h3 class="section-title">支付方式</h3>
        <el-radio-group v-model="paymentType" class="payment-options">
          <el-radio label="wechat">
            💳 微信支付
          </el-radio>
          <el-radio label="balance">
            💰 会员余额
          </el-radio>
          <el-radio label="cash">
            💵 现金记账
          </el-radio>
        </el-radio-group>
      </div>

      <div class="member-section" v-if="paymentType === 'balance' || paymentType === 'free-order'">
        <h3 class="section-title">选择会员</h3>
        <el-input
          v-model="memberKeyword"
          placeholder="搜索会员（手机号/昵称）"
          @input="searchMembers"
          class="member-search"
        ></el-input>
        <div class="member-list" v-if="searchResults.length > 0">
          <div
            class="member-item"
            :class="{ 'selected': selectedMember && selectedMember._id === member._id }"
            v-for="member in searchResults"
            :key="member._id"
            @click="selectMember(member)"
          >
            <div class="member-info">
              <span class="member-name">{{ member.nickName }}</span>
              <span class="member-phone">{{ member.phone }}</span>
            </div>
            <div class="member-balance">
              余额: ¥{{ member.balance.toFixed(2) }}
            </div>
          </div>
        </div>
        <div class="no-member" v-if="!selectedMember && searchResults.length === 0 && memberKeyword === ''">
          <el-button type="primary" @click="showMemberSelect = true">
            选择会员
          </el-button>
        </div>
      </div>

      <div class="total-section">
        <div class="total-row" v-if="paymentType !== 'free-order'">
          <span class="total-label">合计：</span>
          <span class="total-amount">¥{{ totalAmount.toFixed(2) }}</span>
        </div>
        <div class="total-row free-order" v-else>
          <div class="free-order-info">
            <span class="total-label">充值金额：</span>
            <span class="recharge-amount">¥{{ rechargeAmount.toFixed(2) }}</span>
          </div>
          <div class="free-tag">本次免单</div>
        </div>
      </div>

      <div class="action-buttons">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleCheckout" :loading="loading">
          {{ paymentType === 'free-order' ? '确认充值免单' : '确认结账' }}
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()

const tableNumber = ref(route.query.tableNumber || '')
const orderId = ref(route.query.orderId || '')
const order = ref({})
const orderItems = ref([])
const paymentType = ref('cash')
const memberKeyword = ref('')
const searchResults = ref([])
const selectedMember = ref(null)
const loading = ref(false)
const showMemberSelect = ref(false)

const totalAmount = computed(() => {
  return orderItems.value.reduce((sum, item) => sum + item.price * item.count, 0)
})

const rechargeAmount = computed(() => {
  return totalAmount.value * 3
})

const showFreeOrderPromo = computed(() => {
  return totalAmount.value > 0
})

const searchMembers = () => {
  if (!memberKeyword.value) {
    searchResults.value = []
    return
  }
  
  searchResults.value = [
    { _id: 'testuser001', nickName: '测试用户', phone: '138****8888', balance: 128.50 },
    { _id: 'testuser002', nickName: '张三', phone: '139****6666', balance: 256.00 }
  ].filter(m => 
    m.nickName.includes(memberKeyword.value) || 
    m.phone.includes(memberKeyword.value)
  )
}

const selectMember = (member) => {
  selectedMember.value = member
  searchResults.value = []
  memberKeyword.value = ''
}

const selectFreeOrder = () => {
  if (paymentType.value === 'free-order') {
    paymentType.value = 'cash'
  } else {
    paymentType.value = 'free-order'
  }
}

const loadOrder = () => {
  if (!tableNumber.value) {
    orderItems.value = []
    return
  }
  
  order.value = {
    orderId: 'OD' + Date.now().toString().slice(-10),
    tableNumber: tableNumber.value
  }
  
  orderItems.value = [
    { id: 1, name: '招牌红烧肉', price: 48, count: 2 },
    { id: 2, name: '可乐', price: 8, count: 2 }
  ]
}

const handleCheckout = async () => {
  if ((paymentType.value === 'balance' || paymentType.value === 'free-order') && !selectedMember.value) {
    ElMessage.warning('请选择会员')
    return
  }

  loading.value = true
  
  try {
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    if (paymentType.value === 'free-order') {
      ElMessage.success(`充值成功！充值 ¥${rechargeAmount.value.toFixed(2)}，本次订单已免单`)
    } else {
      ElMessage.success('结账成功')
    }
    
    setTimeout(() => {
      router.push('/tables')
    }, 1500)
  } catch (error) {
    ElMessage.error('操作失败')
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  router.push('/tables')
}

loadOrder()
</script>

<style scoped>
.checkout-container {
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
}

.checkout-card {
  background: white;
  border-radius: 12px;
  padding: 30px;
  max-width: 800px;
  margin: 0 auto;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
  text-align: center;
}

.order-info {
  background: linear-gradient(135deg, #ff6347, #ff8c00);
  color: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
}

.info-row .label {
  font-weight: bold;
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin: 20px 0 15px 0;
}

.order-items {
  margin-bottom: 20px;
}

.free-order-promo {
  background: linear-gradient(135deg, #fff8e1, #ffe0b2);
  border: 2px dashed #ff9800;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
}

.promo-banner {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
}

.promo-icon {
  font-size: 48px;
}

.promo-title {
  font-size: 20px;
  font-weight: bold;
  color: #e65100;
  margin: 0 0 5px 0;
}

.promo-desc {
  font-size: 16px;
  color: #f57c00;
  margin: 0;
}

.promo-btn {
  width: 100%;
  background: linear-gradient(135deg, #ff9800, #f57c00);
  color: white;
  font-weight: bold;
  border: none;
  height: 50px;
  font-size: 16px;
}

.promo-btn.active {
  background: linear-gradient(135deg, #4caf50, #388e3c);
}

.payment-section {
  margin-bottom: 20px;
}

.payment-options {
  display: flex;
  gap: 20px;
}

.payment-options .el-radio {
  padding: 15px 25px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  flex: 1;
  text-align: center;
}

.payment-options .el-radio.is-checked {
  border-color: #ff6347;
  background: #fff5f3;
}

.member-section {
  margin-bottom: 20px;
}

.member-search {
  margin-bottom: 15px;
}

.member-list {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.member-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #e0e0e0;
  cursor: pointer;
  transition: background 0.3s;
}

.member-item:last-child {
  border-bottom: none;
}

.member-item:hover {
  background: #f5f5f5;
}

.member-item.selected {
  background: #fff5f3;
  border-color: #ff6347;
}

.member-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.member-name {
  font-weight: bold;
  color: #333;
}

.member-phone {
  font-size: 14px;
  color: #666;
}

.member-balance {
  font-weight: bold;
  color: #10b981;
}

.no-member {
  text-align: center;
  padding: 20px;
}

.total-section {
  background: #f5f5f5;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.total-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.total-label {
  font-size: 18px;
  color: #666;
}

.total-amount {
  font-size: 32px;
  font-weight: bold;
  color: #ff6347;
}

.total-row.free-order {
  align-items: center;
  background: linear-gradient(135deg, #e8f5e9, #c8e6c9);
  padding: 15px;
  border-radius: 8px;
}

.free-order-info {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.recharge-amount {
  font-size: 28px;
  font-weight: bold;
  color: #2e7d32;
}

.free-tag {
  background: linear-gradient(135deg, #4caf50, #388e3c);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  font-weight: bold;
  font-size: 16px;
}

.action-buttons {
  display: flex;
  gap: 15px;
  justify-content: flex-end;
}

.action-buttons .el-button {
  padding: 12px 40px;
  font-size: 16px;
}

.action-buttons .el-button--primary {
  background: linear-gradient(135deg, #ff6347, #ff8c00);
  border: none;
}
</style>
