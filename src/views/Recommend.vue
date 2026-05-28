<template>
  <div class="recommend-manage">
    <div class="page-header">
      <h2>首页推荐管理</h2>
    </div>

    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane label="轮播图管理" name="banners">
        <div class="section">
          <div class="section-header">
            <h3>轮播图列表</h3>
            <el-button type="primary" @click="addBanner">添加轮播图</el-button>
          </div>
          <el-table :data="banners" border style="width: 100%">
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column label="图标" width="100">
              <template #default="{ row }">
                <span style="font-size: 32px">{{ row.icon }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="菜品名称" />
            <el-table-column prop="desc" label="描述" />
            <el-table-column prop="price" label="价格" width="100" />
            <el-table-column label="背景色" width="200">
              <template #default="{ row }">
                <div class="color-preview" :style="{ background: row.bgColor }"></div>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="{ row, $index }">
                <el-button size="small" @click="editBanner(row)">编辑</el-button>
                <el-button size="small" type="danger" @click="deleteBanner($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <el-tab-pane label="推荐菜品管理" name="recommend">
        <div class="section">
          <div class="section-header">
            <h3>推荐菜品列表</h3>
            <el-button type="primary" @click="addRecommend">添加推荐菜品</el-button>
          </div>
          <el-table :data="recommendFoods" border style="width: 100%">
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column label="图标" width="100">
              <template #default="{ row }">
                <span style="font-size: 32px">{{ row.icon }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="菜品名称" />
            <el-table-column prop="desc" label="描述" />
            <el-table-column prop="price" label="价格" width="100" />
            <el-table-column label="标签" width="100">
              <template #default="{ row }">
                <el-tag v-if="row.tag" :type="getTagType(row.tag)">{{ row.tag }}</el-tag>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150">
              <template #default="{ row, $index }">
                <el-button size="small" @click="editRecommend(row)">编辑</el-button>
                <el-button size="small" type="danger" @click="deleteRecommend($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="图标">
          <el-select v-model="form.icon" placeholder="选择图标" filterable>
            <el-option v-for="icon in icons" :key="icon" :label="icon" :value="icon">
              <span style="font-size: 24px">{{ icon }}</span>
            </el-option>
          </el-select>
          <span class="current-icon" v-if="form.icon">{{ form.icon }}</span>
        </el-form-item>
        <el-form-item label="菜品名称">
          <el-input v-model="form.name" placeholder="请输入菜品名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.desc" placeholder="请输入描述" />
        </el-form-item>
        <el-form-item label="价格">
          <el-input v-model="form.price" placeholder="如：¥48">
            <template #prepend>¥</template>
          </el-input>
        </el-form-item>
        <el-form-item label="标签" v-if="activeTab === 'recommend'">
          <el-select v-model="form.tag" placeholder="选择标签">
            <el-option label="无" value="" />
            <el-option label="新品" value="新品" />
            <el-option label="热销" value="热销" />
            <el-option label="推荐" value="推荐" />
          </el-select>
        </el-form-item>
        <el-form-item label="背景色" v-if="activeTab === 'banners'">
          <el-color-picker v-model="form.bgColor" />
          <span class="color-text">{{ form.bgColor }}</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getConfig, updateBanners, updateRecommendFoods } from '../data/config.js'

const activeTab = ref('banners')
const banners = ref([])
const recommendFoods = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const editingIndex = ref(-1)
const form = ref({
  icon: '',
  name: '',
  desc: '',
  price: '',
  tag: '',
  bgColor: ''
})

const icons = ['🥩', '🍗', '🥦', '🥒', '🥤', '🧈', '🐟', '🍳', '🧃', '🍄', '🍜', '🥘', '🍕', '🍔', '🌮', '🍱', '🥗', '🫖', '🍵', '☕']

const getTagType = (tag) => {
  const map = { '新品': 'success', '热销': 'danger', '推荐': 'warning' }
  return map[tag] || 'info'
}

const loadData = () => {
  const config = getConfig()
  banners.value = [...config.banners]
  recommendFoods.value = [...config.recommendFoods]
}

const addBanner = () => {
  dialogTitle.value = '添加轮播图'
  editingIndex.value = -1
  form.value = {
    icon: '🥩',
    name: '',
    desc: '',
    price: '',
    bgColor: 'linear-gradient(135deg, #ff6b6b, #ee5a5a)'
  }
  dialogVisible.value = true
}

const editBanner = (row) => {
  dialogTitle.value = '编辑轮播图'
  editingIndex.value = banners.value.findIndex(item => item.id === row.id)
  form.value = { ...row }
  dialogVisible.value = true
}

const deleteBanner = (index) => {
  banners.value.splice(index, 1)
  updateBanners(banners.value)
  ElMessage.success('删除成功')
}

const addRecommend = () => {
  dialogTitle.value = '添加推荐菜品'
  editingIndex.value = -1
  form.value = {
    icon: '🧈',
    name: '',
    desc: '',
    price: '',
    tag: ''
  }
  dialogVisible.value = true
}

const editRecommend = (row) => {
  dialogTitle.value = '编辑推荐菜品'
  editingIndex.value = recommendFoods.value.findIndex(item => item.id === row.id)
  form.value = { ...row }
  dialogVisible.value = true
}

const deleteRecommend = (index) => {
  recommendFoods.value.splice(index, 1)
  updateRecommendFoods(recommendFoods.value)
  ElMessage.success('删除成功')
}

const saveForm = () => {
  if (!form.value.name) {
    ElMessage.warning('请输入菜品名称')
    return
  }
  if (!form.value.price) {
    ElMessage.warning('请输入价格')
    return
  }

  if (activeTab.value === 'banners') {
    if (editingIndex.value === -1) {
      form.value.id = Date.now()
      banners.value.push({ ...form.value })
    } else {
      banners.value[editingIndex.value] = { ...form.value }
    }
    updateBanners(banners.value)
    ElMessage.success('保存成功')
  } else {
    if (editingIndex.value === -1) {
      form.value.id = Date.now()
      recommendFoods.value.push({ ...form.value })
    } else {
      recommendFoods.value[editingIndex.value] = { ...form.value }
    }
    updateRecommendFoods(recommendFoods.value)
    ElMessage.success('保存成功')
  }
  dialogVisible.value = false
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.recommend-manage {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

.section {
  padding: 20px 0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.color-preview {
  width: 100px;
  height: 30px;
  border-radius: 4px;
}

.current-icon {
  margin-left: 12px;
  font-size: 32px;
}

.color-text {
  margin-left: 12px;
  color: #666;
}
</style>