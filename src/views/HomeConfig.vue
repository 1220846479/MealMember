<template>
  <div class="home-config">
    <div class="page-header">
      <h2 class="page-title">首页配置</h2>
      <div class="header-actions">
        <el-button @click="reloadFromCloud" :loading="loading">
          <el-icon><Download /></el-icon>
          从云端刷新
        </el-button>
      </div>
    </div>
    
    <el-tabs v-model="activeTab" type="card" class="config-tabs">
      <!-- 轮播图配置 -->
      <el-tab-pane label="轮播图配置" name="banners">
        <div class="tab-content">
          <div class="action-bar">
            <el-button type="primary" @click="openBannerModal()">
              <el-icon><Plus /></el-icon>
              新增轮播
            </el-button>
            <el-button @click="resetBanners">
              <el-icon><Refresh /></el-icon>
              恢复默认
            </el-button>
          </div>
          
          <div class="banners-list">
            <div v-for="(banner, index) in banners" :key="banner.id" class="banner-item">
              <div class="banner-preview" :style="{ background: banner.bgColor }">
                <div v-if="banner.image" class="banner-image-wrapper">
                  <img :src="banner.image" class="banner-image" alt="banner" />
                </div>
                <span v-else class="banner-icon">{{ banner.icon }}</span>
                <div class="banner-info">
                  <div class="banner-name">{{ banner.name }}</div>
                  <div class="banner-desc">{{ banner.desc }}</div>
                  <div class="banner-price">{{ banner.price }}</div>
                </div>
              </div>
              <div class="banner-actions">
                <el-button size="small" @click="moveBanner(index, -1)" :disabled="index === 0">
                  <el-icon><Top /></el-icon>
                </el-button>
                <el-button size="small" @click="moveBanner(index, 1)" :disabled="index === banners.length - 1">
                  <el-icon><Bottom /></el-icon>
                </el-button>
                <el-button size="small" type="primary" @click="openBannerModal(banner)">
                  <el-icon><Edit /></el-icon>
                </el-button>
                <el-button size="small" type="danger" @click="deleteBanner(index)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>
      
      <!-- 推荐菜品配置 -->
      <el-tab-pane label="推荐菜品" name="foods">
        <div class="tab-content">
          <div class="action-bar">
            <el-button type="primary" @click="openFoodSelector">
              <el-icon><Plus /></el-icon>
              从菜品库选择
            </el-button>
            <el-button type="success" @click="openFoodModal()">
              <el-icon><Plus /></el-icon>
              手动新增
            </el-button>
            <el-button @click="resetFoods">
              <el-icon><Refresh /></el-icon>
              恢复默认
            </el-button>
          </div>
          
          <div class="foods-list">
            <div v-for="(food, index) in recommendFoods" :key="food.id" class="food-item">
              <div class="food-preview">
                <div v-if="food.image" class="food-image-wrapper">
                  <img :src="food.image" class="food-image" alt="food" />
                </div>
                <span v-else class="food-icon">{{ food.icon }}</span>
                <div class="food-info">
                  <div class="food-name">
                    {{ food.name }}
                    <el-tag v-if="food.tag" size="small" type="danger">{{ food.tag }}</el-tag>
                  </div>
                  <div class="food-desc">{{ food.desc }}</div>
                  <div class="food-price">{{ food.price }}</div>
                </div>
              </div>
              <div class="food-actions">
                <el-button size="small" @click="moveFood(index, -1)" :disabled="index === 0">
                  <el-icon><Top /></el-icon>
                </el-button>
                <el-button size="small" @click="moveFood(index, 1)" :disabled="index === recommendFoods.length - 1">
                  <el-icon><Bottom /></el-icon>
                </el-button>
                <el-button size="small" type="primary" @click="openFoodModal(food)">
                  <el-icon><Edit /></el-icon>
                </el-button>
                <el-button size="small" type="danger" @click="deleteFood(index)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
    
    <div class="save-bar">
      <el-button type="primary" size="large" @click="saveConfig" :loading="saving">
        保存配置
      </el-button>
    </div>
    
    <!-- 轮播图编辑弹窗 -->
    <el-dialog :title="isEditBanner ? '编辑轮播' : '新增轮播'" v-model="showBannerModal" width="600px">
      <el-form :model="bannerForm" label-width="100px">
        <el-form-item label="名称">
          <el-input v-model="bannerForm.name" placeholder="请输入名称"></el-input>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="bannerForm.desc" placeholder="请输入描述"></el-input>
        </el-form-item>
        <el-form-item label="价格">
          <el-input v-model="bannerForm.price" placeholder="请输入价格"></el-input>
        </el-form-item>
        <el-form-item label="图片">
          <div class="upload-container">
            <el-upload
              class="avatar-uploader"
              :show-file-list="false"
              :on-success="handleBannerUploadSuccess"
              :before-upload="beforeBannerUpload"
              :http-request="handleBannerUpload"
              accept="image/*"
            >
              <img v-if="bannerForm.image" :src="bannerForm.image" class="banner-preview-image" />
              <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
            </el-upload>
            <div class="upload-tips">
              <el-button v-if="bannerForm.image" size="small" type="danger" @click="clearBannerImage">清除图片</el-button>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="图标">
          <el-input v-model="bannerForm.icon" placeholder="请输入emoji图标（无图片时显示）"></el-input>
        </el-form-item>
        <el-form-item label="背景色">
          <el-color-picker v-model="bannerForm.color1" size="small"></el-color-picker>
          <span style="margin: 0 8px;">→</span>
          <el-color-picker v-model="bannerForm.color2" size="small"></el-color-picker>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showBannerModal = false">取消</el-button>
        <el-button type="primary" @click="saveBanner">保存</el-button>
      </template>
    </el-dialog>
    
    <!-- 菜品编辑弹窗 -->
    <el-dialog :title="isEditFood ? '编辑菜品' : '新增菜品'" v-model="showFoodModal" width="500px">
      <el-form :model="foodForm" label-width="100px">
        <el-form-item label="图片">
          <div class="upload-container">
            <el-upload
              class="avatar-uploader"
              :show-file-list="false"
              :before-upload="beforeFoodUpload"
              :http-request="handleFoodUpload"
              accept="image/*"
            >
              <img v-if="foodForm.image" :src="foodForm.image" class="food-preview-image" />
              <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
            </el-upload>
            <div class="upload-tips">
              <el-button v-if="foodForm.image" size="small" type="danger" @click="clearFoodImage">清除图片</el-button>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="名称">
          <el-input v-model="foodForm.name" placeholder="请输入名称"></el-input>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="foodForm.desc" placeholder="请输入描述"></el-input>
        </el-form-item>
        <el-form-item label="价格">
          <el-input v-model="foodForm.price" placeholder="请输入价格"></el-input>
        </el-form-item>
        <el-form-item label="图标">
          <el-input v-model="foodForm.icon" placeholder="请输入emoji图标"></el-input>
        </el-form-item>
        <el-form-item label="标签">
          <el-select v-model="foodForm.tag" placeholder="请选择标签" clearable>
            <el-option label="热销" value="热销"></el-option>
            <el-option label="新品" value="新品"></el-option>
            <el-option label="推荐" value="推荐"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showFoodModal = false">取消</el-button>
        <el-button type="primary" @click="saveFood">保存</el-button>
      </template>
    </el-dialog>
    
    <!-- 选择菜品弹窗 -->
    <el-dialog title="选择菜品" v-model="showFoodSelector" width="800px">
      <div class="food-selector">
        <div class="filter-bar">
          <el-input v-model="searchFoodKeyword" placeholder="搜索菜品" style="width: 200px;" clearable></el-input>
          <el-select v-model="filterCategory" placeholder="选择分类" clearable style="width: 150px; margin-left: 10px;">
            <el-option v-for="cat in categories" :key="cat" :label="cat" :value="cat"></el-option>
          </el-select>
        </div>
        <div class="food-grid">
          <div 
            v-for="food in filteredFoods" 
            :key="food._id || food.id"
            class="food-card"
            :class="{ selected: isSelected(food) }"
            @click="toggleSelect(food)"
          >
            <div class="food-card-preview">
              <img v-if="food.image" :src="food.image" class="food-card-img" />
              <span v-else class="food-card-icon">{{ food.icon }}</span>
            </div>
            <div class="food-card-info">
              <div class="food-card-name">{{ food.name }}</div>
              <div class="food-card-desc">{{ food.desc }}</div>
              <div class="food-card-price">¥{{ food.price }}</div>
            </div>
            <el-icon class="select-check" v-if="isSelected(food)"><Check /></el-icon>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="showFoodSelector = false">取消</el-button>
        <el-button type="primary" @click="addSelectedFoods">添加选中 ({{ selectedFoods.length }})</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete, Refresh, Top, Bottom, Check, Download } from '@element-plus/icons-vue'
import { getConfig, saveConfig as saveConfigToStorage, defaultConfig } from '../data/config.js'
import { foodsApi, categories } from '../api/foods.js'
import { cloudApi } from '../api/cloud.js'

const activeTab = ref('banners')
const banners = ref([])
const recommendFoods = ref([])
const allFoods = ref([])
const saving = ref(false)
const loading = ref(false)

// 筛选和搜索
const searchFoodKeyword = ref('')
const filterCategory = ref('')
const selectedFoods = ref([])

// 轮播图相关
const showBannerModal = ref(false)
const isEditBanner = ref(false)
const editBannerIndex = ref(-1)
const bannerForm = reactive({
  id: '',
  name: '',
  desc: '',
  price: '',
  icon: '',
  image: '',
  color1: '#ff6b6b',
  color2: '#ee5a5a'
})

// 菜品相关
const showFoodModal = ref(false)
const showFoodSelector = ref(false)
const isEditFood = ref(false)
const editFoodIndex = ref(-1)
const foodForm = reactive({
  id: '',
  name: '',
  desc: '',
  price: '',
  icon: '',
  image: '',
  tag: ''
})

// 计算属性
const filteredFoods = computed(() => {
  let result = allFoods.value
  if (searchFoodKeyword.value) {
    result = result.filter(f => 
      f.name.includes(searchFoodKeyword.value) || 
      f.desc.includes(searchFoodKeyword.value)
    )
  }
  if (filterCategory.value) {
    result = result.filter(f => f.category === filterCategory.value)
  }
  return result
})

onMounted(() => {
  loadConfig()
  loadFoods()
})

const loadConfig = async () => {
  loading.value = true
  try {
    // 先尝试从云函数加载配置
    const cloudResult = await cloudApi.getHomeConfig()
    if (cloudResult.success) {
      const config = cloudResult.data
      banners.value = [...(config.banners || [])]
      recommendFoods.value = [...(config.recommendFoods || [])]
      ElMessage.success('已从云端加载配置')
    } else {
      throw new Error(cloudResult.message)
    }
  } catch (e) {
    console.warn('从云端加载配置失败，使用本地配置:', e)
    // 如果云函数调用失败，回退到本地存储
    const config = getConfig()
    banners.value = [...config.banners]
    recommendFoods.value = [...config.recommendFoods]
    ElMessage.info('使用本地配置')
  } finally {
    loading.value = false
  }
}

// 从云端重新加载配置
const reloadFromCloud = async () => {
  await loadConfig()
}

const loadFoods = async () => {
  const result = await foodsApi.getList({})
  if (result.success) {
    allFoods.value = result.data
  }
}

// 选择器相关
const isSelected = (food) => {
  return selectedFoods.value.some(f => (f._id || f.id) === (food._id || food.id))
}

const toggleSelect = (food) => {
  const index = selectedFoods.value.findIndex(f => (f._id || f.id) === (food._id || food.id))
  if (index > -1) {
    selectedFoods.value.splice(index, 1)
  } else {
    selectedFoods.value.push(food)
  }
}

const openFoodSelector = () => {
  searchFoodKeyword.value = ''
  filterCategory.value = ''
  selectedFoods.value = []
  showFoodSelector.value = true
}

const addSelectedFoods = () => {
  selectedFoods.value.forEach(food => {
    const newFood = {
      id: Date.now() + Math.random(),
      name: food.name,
      desc: food.desc,
      price: food.price ? `¥${food.price}` : '',
      icon: food.icon || '🍽️',
      image: food.image || '',
      tag: food.tag || ''
    }
    recommendFoods.value.push(newFood)
  })
  showFoodSelector.value = false
  ElMessage.success(`已添加 ${selectedFoods.value.length} 个菜品`)
  selectedFoods.value = []
}

// 轮播图操作
const openBannerModal = (banner = null) => {
  if (banner) {
    isEditBanner.value = true
    editBannerIndex.value = banners.value.findIndex(b => b.id === banner.id)
    bannerForm.id = banner.id
    bannerForm.name = banner.name
    bannerForm.desc = banner.desc
    bannerForm.price = banner.price
    bannerForm.icon = banner.icon
    bannerForm.image = banner.image || ''
    const match = banner.bgColor.match(/linear-gradient\(135deg, (#[\da-fA-F]{6}), (#[\da-fA-F]{6})\)/)
    if (match) {
      bannerForm.color1 = match[1]
      bannerForm.color2 = match[2]
    } else {
      bannerForm.color1 = '#ff6b6b'
      bannerForm.color2 = '#ee5a5a'
    }
  } else {
    isEditBanner.value = false
    editBannerIndex.value = -1
    bannerForm.id = Date.now()
    bannerForm.name = ''
    bannerForm.desc = ''
    bannerForm.price = ''
    bannerForm.icon = '🍽️'
    bannerForm.image = ''
    bannerForm.color1 = '#ff6b6b'
    bannerForm.color2 = '#ee5a5a'
  }
  showBannerModal.value = true
}

// 轮播图上传相关
const beforeBannerUpload = (file) => {
  const isJPGOrPNG = file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/jpg' || file.type === 'image/webp'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isJPGOrPNG) {
    ElMessage.error('只支持 JPG/PNG/WebP 格式!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }
  return true
}

const handleBannerUpload = (options) => {
  const { file } = options
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = () => {
    bannerForm.image = reader.result
    ElMessage.success('图片上传成功')
  }
  reader.onerror = () => {
    ElMessage.error('图片上传失败')
  }
}

const handleBannerUploadSuccess = () => {
}

const clearBannerImage = () => {
  bannerForm.image = ''
}

const saveBanner = () => {
  if (!bannerForm.name) {
    ElMessage.warning('请输入名称')
    return
  }
  const newBanner = {
    id: bannerForm.id,
    name: bannerForm.name,
    desc: bannerForm.desc,
    price: bannerForm.price,
    icon: bannerForm.icon,
    image: bannerForm.image,
    bgColor: `linear-gradient(135deg, ${bannerForm.color1}, ${bannerForm.color2})`
  }
  if (isEditBanner.value) {
    banners.value[editBannerIndex.value] = newBanner
  } else {
    banners.value.push(newBanner)
  }
  showBannerModal.value = false
  ElMessage.success(isEditBanner.value ? '编辑成功' : '添加成功')
}

const deleteBanner = (index) => {
  ElMessageBox.confirm('确定删除此轮播图吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    banners.value.splice(index, 1)
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const moveBanner = (index, step) => {
  const newIndex = index + step
  if (newIndex < 0 || newIndex >= banners.value.length) return
  const temp = banners.value[index]
  banners.value[index] = banners.value[newIndex]
  banners.value[newIndex] = temp
}

const resetBanners = () => {
  ElMessageBox.confirm('确定恢复默认轮播图配置吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    banners.value = JSON.parse(JSON.stringify(defaultConfig.banners))
    ElMessage.success('已恢复默认')
  }).catch(() => {})
}

// 菜品操作
const openFoodModal = (food = null) => {
  if (food) {
    isEditFood.value = true
    editFoodIndex.value = recommendFoods.value.findIndex(f => f.id === food.id)
    foodForm.id = food.id
    foodForm.name = food.name
    foodForm.desc = food.desc
    foodForm.price = food.price
    foodForm.icon = food.icon
    foodForm.image = food.image || ''
    foodForm.tag = food.tag || ''
  } else {
    isEditFood.value = false
    editFoodIndex.value = -1
    foodForm.id = Date.now()
    foodForm.name = ''
    foodForm.desc = ''
    foodForm.price = ''
    foodForm.icon = '🍽️'
    foodForm.image = ''
    foodForm.tag = ''
  }
  showFoodModal.value = true
}

// 菜品图片上传
const beforeFoodUpload = (file) => {
  const isJPGOrPNG = file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/jpg' || file.type === 'image/webp'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isJPGOrPNG) {
    ElMessage.error('只支持 JPG/PNG/WebP 格式!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }
  return true
}

const handleFoodUpload = (options) => {
  const { file } = options
  const reader = new FileReader()
  reader.readAsDataURL(file)
  reader.onload = () => {
    foodForm.image = reader.result
    ElMessage.success('图片上传成功')
  }
  reader.onerror = () => {
    ElMessage.error('图片上传失败')
  }
}

const clearFoodImage = () => {
  foodForm.image = ''
}

const saveFood = () => {
  if (!foodForm.name) {
    ElMessage.warning('请输入名称')
    return
  }
  const newFood = {
    id: foodForm.id,
    name: foodForm.name,
    desc: foodForm.desc,
    price: foodForm.price,
    icon: foodForm.icon,
    image: foodForm.image,
    tag: foodForm.tag
  }
  if (isEditFood.value) {
    recommendFoods.value[editFoodIndex.value] = newFood
  } else {
    recommendFoods.value.push(newFood)
  }
  showFoodModal.value = false
  ElMessage.success(isEditFood.value ? '编辑成功' : '添加成功')
}

const deleteFood = (index) => {
  ElMessageBox.confirm('确定删除此菜品吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    recommendFoods.value.splice(index, 1)
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const moveFood = (index, step) => {
  const newIndex = index + step
  if (newIndex < 0 || newIndex >= recommendFoods.value.length) return
  const temp = recommendFoods.value[index]
  recommendFoods.value[index] = recommendFoods.value[newIndex]
  recommendFoods.value[newIndex] = temp
}

const resetFoods = () => {
  ElMessageBox.confirm('确定恢复默认推荐菜品配置吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    recommendFoods.value = JSON.parse(JSON.stringify(defaultConfig.recommendFoods))
    ElMessage.success('已恢复默认')
  }).catch(() => {})
}

const saveConfig = async () => {
  saving.value = true
  try {
    const config = {
      banners: banners.value,
      recommendFoods: recommendFoods.value,
      activities: defaultConfig.activities // 保持默认活动配置
    }

    // 先保存到云函数
    const cloudResult = await cloudApi.saveHomeConfig(config)
    if (cloudResult.success) {
      // 同时也保存到本地存储作为备份
      saveConfigToStorage(config)
      ElMessage.success('配置保存成功（已同步到云端）')
    } else {
      throw new Error(cloudResult.message)
    }
  } catch (e) {
    console.error('保存配置失败:', e)
    // 如果云函数调用失败，只保存到本地存储
    try {
      const config = {
        banners: banners.value,
        recommendFoods: recommendFoods.value
      }
      saveConfigToStorage(config)
      ElMessage.warning('云端保存失败，已保存到本地')
    } catch (localErr) {
      ElMessage.error('保存失败')
    }
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.home-config {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin: 0;
}

.config-tabs {
  background: white;
  border-radius: 12px;
  padding: 20px;
}

.tab-content {
  padding-top: 20px;
}

.action-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.banners-list,
.foods-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}

.banner-item,
.food-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border: 1px solid #e8ecf0;
  border-radius: 12px;
  background: #fafbfc;
}

.banner-preview,
.food-preview {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
}

.banner-image-wrapper,
.food-image-wrapper {
  width: 60px;
  height: 60px;
  flex-shrink: 0;
}

.banner-image,
.food-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.banner-icon,
.food-icon {
  font-size: 40px;
}

.banner-info,
.food-info {
  flex: 1;
}

.banner-name,
.food-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.banner-desc,
.food-desc {
  font-size: 13px;
  color: #666;
  margin-bottom: 4px;
}

.banner-price,
.food-price {
  font-size: 16px;
  font-weight: 600;
  color: #ff6b6b;
}

.banner-actions,
.food-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.save-bar {
  margin-top: 24px;
  text-align: center;
}

/* 上传组件样式 */
.upload-container {
  display: flex;
  align-items: center;
  gap: 16px;
}

.avatar-uploader :deep(.el-upload) {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader :deep(.el-upload:hover) {
  border-color: var(--el-color-primary);
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 120px;
  height: 80px;
  text-align: center;
  line-height: 80px;
}

.banner-preview-image,
.food-preview-image {
  width: 120px;
  height: 80px;
  object-fit: cover;
  display: block;
  border-radius: 4px;
}

.upload-tips {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* 选择菜品样式 */
.food-selector {
  max-height: 500px;
}

.filter-bar {
  margin-bottom: 16px;
}

.food-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
}

.food-card {
  position: relative;
  border: 2px solid #e8ecf0;
  border-radius: 12px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.3s;
}

.food-card:hover {
  border-color: var(--el-color-primary);
}

.food-card.selected {
  border-color: var(--el-color-primary);
  background: rgba(64, 158, 255, 0.1);
}

.food-card-preview {
  width: 100%;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
  border-radius: 8px;
  background: #f5f7fa;
}

.food-card-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.food-card-icon {
  font-size: 40px;
}

.food-card-info {
  text-align: center;
}

.food-card-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.food-card-desc {
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.food-card-price {
  font-size: 14px;
  font-weight: 600;
  color: #ff6b6b;
}

.select-check {
  position: absolute;
  top: 8px;
  right: 8px;
  font-size: 24px;
  color: var(--el-color-primary);
}
</style>
