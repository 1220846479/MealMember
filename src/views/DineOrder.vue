<template>
  <div class="dine-order">
    <div class="header">
      <h2 class="page-title">点餐 - {{ tableNumber }}号桌</h2>
      <button class="back-btn" @click="goBack">返回</button>
    </div>

    <div class="main-content">
      <div class="category-panel">
        <div 
          class="category-item" 
          :class="{ active: currentCategory === cat.id }"
          v-for="cat in categories" 
          :key="cat.id"
          @click="switchCategory(cat.id)"
        >
          {{ cat.name }}
        </div>
      </div>

      <div class="food-panel">
        <div class="food-item" v-for="food in currentFoods" :key="food.id">
          <div class="food-image">
            <span class="image-icon">🍽️</span>
          </div>
          <div class="food-info">
            <h4>{{ food.name }}</h4>
            <p>{{ food.description }}</p>
            <span class="price">¥{{ food.price }}</span>
          </div>
          <div class="food-actions">
            <button class="action-btn minus" @click="decreaseFood(food)">-</button>
            <span class="count" v-if="getFoodCount(food.id) > 0">{{ getFoodCount(food.id) }}</span>
            <button class="action-btn plus" @click="increaseFood(food)">+</button>
          </div>
        </div>
      </div>

      <div class="cart-panel">
        <h3>购物车</h3>
        <div v-if="cart.length > 0">
          <div class="cart-item" v-for="item in cart" :key="item.id">
            <span>{{ item.name }} x{{ item.count }}</span>
            <span>¥{{ item.price * item.count }}</span>
          </div>
          <div class="cart-total">
            <span>合计：</span>
            <span class="total-amount">¥{{ totalAmount }}</span>
          </div>
          <textarea class="remark-input" v-model="remark" placeholder="口味备注..."></textarea>
          <button class="submit-btn" @click="submitOrder">提交订单</button>
        </div>
        <div v-else class="empty-cart">
          <span>购物车为空</span>
        </div>
      </div>
    </div>

    <div class="modal-overlay" v-if="showModal" @click="closeModal">
      <div class="modal-content" @click.stop>
        <h3>确认订单</h3>
        <div class="order-summary">
          <div>桌台：{{ tableNumber }}号桌</div>
          <div class="order-items">
            <div v-for="item in cart" :key="item.id">
              {{ item.name }} x{{ item.count }} - ¥{{ item.price * item.count }}
            </div>
          </div>
          <div v-if="remark">备注：{{ remark }}</div>
          <div class="order-total">订单金额：¥{{ totalAmount }}</div>
        </div>
        <div class="modal-actions">
          <button class="modal-btn cancel" @click="closeModal">取消</button>
          <button class="modal-btn confirm" @click="confirmOrder">确认下单</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const tableId = ref(1)
const tableNumber = ref('1')
const currentCategory = ref(1)
const remark = ref('')
const showModal = ref(false)

const categories = ref([
  { id: 1, name: '招牌菜' },
  { id: 2, name: '凉菜' },
  { id: 3, name: '热菜' },
  { id: 4, name: '主食' },
  { id: 5, name: '饮品' }
])

const foods = ref([
  { id: 1, name: '红烧肉', description: '肥而不腻，入口即化', price: 48, categoryId: 1 },
  { id: 2, name: '宫保鸡丁', description: '香辣可口，经典美味', price: 38, categoryId: 1 },
  { id: 3, name: '麻婆豆腐', description: '麻辣鲜香，下饭神器', price: 28, categoryId: 1 },
  { id: 4, name: '凉拌黄瓜', description: '清爽可口，开胃小菜', price: 12, categoryId: 2 },
  { id: 5, name: '凉拌木耳', description: '营养丰富，口感爽脆', price: 15, categoryId: 2 },
  { id: 6, name: '鱼香肉丝', description: '酸甜微辣，下饭首选', price: 32, categoryId: 3 },
  { id: 7, name: '蒜蓉西兰花', description: '健康营养，清淡可口', price: 22, categoryId: 3 },
  { id: 8, name: '蛋炒饭', description: '粒粒分明，香气扑鼻', price: 18, categoryId: 4 },
  { id: 9, name: '葱油拌面', description: '香气四溢，劲道爽滑', price: 15, categoryId: 4 },
  { id: 10, name: '可乐', description: '冰镇可乐', price: 8, categoryId: 5 },
  { id: 11, name: '雪碧', description: '冰镇雪碧', price: 8, categoryId: 5 },
  { id: 12, name: '酸梅汤', description: '酸甜可口，消暑解渴', price: 12, categoryId: 5 }
])

const cart = ref([])

const currentFoods = computed(() => {
  return foods.value.filter(food => food.categoryId === currentCategory.value)
})

const totalAmount = computed(() => {
  return cart.value.reduce((sum, item) => sum + item.price * item.count, 0)
})

onMounted(() => {
  const params = new URLSearchParams(window.location.search)
  tableId.value = parseInt(params.get('tableId')) || 1
  tableNumber.value = params.get('tableNumber') || '1'
})

const switchCategory = (catId) => {
  currentCategory.value = catId
}

const getFoodCount = (foodId) => {
  const item = cart.value.find(item => item.id === foodId)
  return item ? item.count : 0
}

const increaseFood = (food) => {
  const item = cart.value.find(item => item.id === food.id)
  if (item) {
    item.count++
  } else {
    cart.value.push({ ...food, count: 1 })
  }
}

const decreaseFood = (food) => {
  const item = cart.value.find(item => item.id === food.id)
  if (item) {
    item.count--
    if (item.count <= 0) {
      cart.value = cart.value.filter(i => i.id !== food.id)
    }
  }
}

const goBack = () => {
  window.history.back()
}

const submitOrder = () => {
  if (cart.value.length === 0) {
    alert('请先选择菜品')
    return
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

const confirmOrder = () => {
  alert(`订单提交成功！\n桌台：${tableNumber.value}号桌\n金额：¥${totalAmount.value}`)
  showModal.value = false
  cart.value = []
  remark.value = ''
}
</script>

<style scoped>
.dine-order {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: linear-gradient(135deg, #ff6347, #ff8c00);
  color: white;
}

.page-title {
  margin: 0;
  font-size: 24px;
}

.back-btn {
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  border-radius: 8px;
  cursor: pointer;
}

.main-content {
  flex: 1;
  display: flex;
  gap: 20px;
  padding: 20px;
  overflow: hidden;
}

.category-panel {
  width: 150px;
  background: white;
  border-radius: 12px;
  padding: 10px;
  overflow-y: auto;
}

.category-item {
  padding: 15px;
  margin-bottom: 10px;
  border-radius: 8px;
  cursor: pointer;
  text-align: center;
  background: #f5f5f5;
  transition: all 0.2s;
}

.category-item.active {
  background: #ff6347;
  color: white;
}

.food-panel {
  flex: 1;
  background: white;
  border-radius: 12px;
  padding: 20px;
  overflow-y: auto;
}

.food-item {
  display: flex;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.food-image {
  width: 100px;
  height: 100px;
  background: #f5f5f5;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20px;
}

.image-icon {
  font-size: 40px;
}

.food-info {
  flex: 1;
}

.food-info h4 {
  margin: 0 0 8px 0;
  font-size: 18px;
}

.food-info p {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #666;
}

.price {
  font-size: 20px;
  font-weight: bold;
  color: #ff6347;
}

.food-actions {
  display: flex;
  align-items: center;
}

.action-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  font-size: 20px;
  font-weight: bold;
  cursor: pointer;
}

.action-btn.plus {
  background: #ff6347;
  color: white;
}

.action-btn.minus {
  background: #f5f5f5;
  color: #666;
}

.count {
  margin: 0 10px;
  font-size: 18px;
  font-weight: bold;
}

.cart-panel {
  width: 320px;
  background: white;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
}

.cart-panel h3 {
  margin: 0 0 20px 0;
  font-size: 20px;
}

.cart-item {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px dashed #f0f0f0;
}

.cart-total {
  display: flex;
  justify-content: space-between;
  padding: 15px 0;
  font-size: 18px;
  font-weight: bold;
}

.total-amount {
  color: #ff6347;
  font-size: 24px;
}

.remark-input {
  width: 100%;
  height: 80px;
  margin: 15px 0;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
  resize: none;
}

.submit-btn {
  width: 100%;
  height: 50px;
  background: linear-gradient(135deg, #ff6347, #ff8c00);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 18px;
  font-weight: bold;
  cursor: pointer;
}

.empty-cart {
  text-align: center;
  padding: 40px;
  color: #999;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-content {
  background: white;
  border-radius: 16px;
  padding: 30px;
  width: 400px;
}

.modal-content h3 {
  margin: 0 0 20px 0;
  font-size: 22px;
}

.order-summary {
  margin-bottom: 20px;
}

.order-items {
  margin: 15px 0;
}

.order-items div {
  padding: 8px 0;
}

.order-total {
  padding-top: 15px;
  border-top: 1px solid #e0e0e0;
  font-size: 18px;
  font-weight: bold;
  color: #ff6347;
}

.modal-actions {
  display: flex;
  gap: 15px;
}

.modal-btn {
  flex: 1;
  height: 45px;
  border-radius: 8px;
  border: none;
  font-size: 16px;
  cursor: pointer;
}

.modal-btn.cancel {
  background: #f5f5f5;
  color: #666;
}

.modal-btn.confirm {
  background: linear-gradient(135deg, #ff6347, #ff8c00);
  color: white;
}
</style>