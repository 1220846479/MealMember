<template>
  <div class="foods">
    <h2 class="page-title">菜品管理</h2>
    
    <div class="action-bar">
      <el-select v-model="selectedCategory" placeholder="选择分类" clearable style="width: 150px" @change="loadFoods">
        <el-option v-for="cat in categories" :key="cat" :label="cat" :value="cat" />
      </el-select>
      <el-input placeholder="搜索菜品" v-model="searchKeyword" style="width: 200px; margin-left: 10px" clearable />
      <el-button type="primary" @click="showAddModal = true">
        <el-icon><Plus /></el-icon>
        新增菜品
      </el-button>
    </div>

    <div class="foods-table">
      <el-table :data="filteredFoods" border style="width: 100%">
        <el-table-column label="图片" width="80">
          <template #default="scope">
            <div class="food-thumbnail">
              <img v-if="scope.row.image" :src="scope.row.image" class="thumbnail-img" />
              <span v-else class="thumbnail-icon">{{ scope.row.icon || '🍽️' }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="菜品名称" />
        <el-table-column prop="desc" label="描述" />
        <el-table-column prop="price" label="价格">
          <template #default="scope">
            ¥{{ scope.row.price }}
          </template>
        </el-table-column>
        <el-table-column prop="category" label="分类" />
        <el-table-column prop="tag" label="标签" width="80">
          <template #default="scope">
            <el-tag v-if="scope.row.tag" size="small" type="danger">{{ scope.row.tag }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'active' ? 'success' : 'info'">
              {{ scope.row.status === 'active' ? '上架' : '下架' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250">
          <template #default="scope">
            <el-button size="small" @click="editFood(scope.row)">编辑</el-button>
            <el-button size="small" @click="toggleStatus(scope.row)">
              {{ scope.row.status === 'active' ? '下架' : '上架' }}
            </el-button>
            <el-button size="small" type="danger" @click="deleteFood(scope.row)">删除</el-button>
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
      :total="total"
      style="margin-top: 20px"
    />

    <el-dialog :title="isEdit ? '编辑菜品' : '新增菜品'" :visible.sync="showAddModal" width="600px">
      <el-form :model="foodForm" label-width="100px">
        <el-form-item label="图片">
          <div class="upload-container">
            <el-upload
              class="avatar-uploader"
              :show-file-list="false"
              :before-upload="beforeUpload"
              :http-request="handleUpload"
              accept="image/*"
            >
              <img v-if="foodForm.image" :src="foodForm.image" class="food-preview-image" />
              <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
            </el-upload>
            <div class="upload-tips">
              <el-button v-if="foodForm.image" size="small" type="danger" @click="clearImage">清除图片</el-button>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="菜品名称">
          <el-input v-model="foodForm.name" placeholder="请输入菜品名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="foodForm.desc" placeholder="请输入描述" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="价格">
          <el-input v-model.number="foodForm.price" type="number" placeholder="请输入价格" />
        </el-form-item>
        <el-form-item label="图标">
          <el-input v-model="foodForm.icon" placeholder="请输入emoji图标" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="foodForm.category" placeholder="请选择分类">
            <el-option v-for="cat in categories" :key="cat" :label="cat" :value="cat" />
          </el-select>
        </el-form-item>
        <el-form-item label="标签">
          <el-select v-model="foodForm.tag" placeholder="请选择标签" clearable>
            <el-option label="热销" value="热销" />
            <el-option label="新品" value="新品" />
            <el-option label="推荐" value="推荐" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="foodForm.status">
            <el-option label="上架" value="active" />
            <el-option label="下架" value="inactive" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddModal = false">取消</el-button>
        <el-button type="primary" @click="saveFood">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { foodsApi, categories } from '../api/foods'

const searchKeyword = ref('')
const selectedCategory = ref('')
const foods = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const showAddModal = ref(false)
const isEdit = ref(false)

const foodForm = reactive({
  id: '',
  _id: '',
  name: '',
  desc: '',
  price: 0,
  category: '招牌菜',
  icon: '🍽️',
  image: '',
  tag: '',
  status: 'active'
})

const filteredFoods = computed(() => {
  let result = foods.value
  if (searchKeyword.value) {
    result = result.filter(f => 
      f.name.includes(searchKeyword.value) || 
      f.desc.includes(searchKeyword.value)
    )
  }
  if (selectedCategory.value) {
    result = result.filter(f => f.category === selectedCategory.value)
  }
  return result
})

const loadFoods = async () => {
  const result = await foodsApi.getList({ category: selectedCategory.value || undefined })
  if (result.success) {
    foods.value = result.data
    total.value = result.total
  }
}

const editFood = (row) => {
  isEdit.value = true
  foodForm._id = row._id
  foodForm.id = row.id || row._id
  foodForm.name = row.name
  foodForm.desc = row.desc
  foodForm.price = row.price
  foodForm.category = row.category
  foodForm.icon = row.icon
  foodForm.image = row.image || ''
  foodForm.tag = row.tag || ''
  foodForm.status = row.status
  showAddModal.value = true
}

const toggleStatus = async (row) => {
  await foodsApi.toggleStatus(row._id || row.id)
  loadFoods()
}

const deleteFood = async (row) => {
  ElMessageBox.confirm('确定删除此菜品吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    await foodsApi.delete(row._id || row.id)
    loadFoods()
  }).catch(() => {})
}

const saveFood = async () => {
  if (!foodForm.name) {
    ElMessage.warning('请输入菜品名称')
    return
  }
  if (!foodForm.price) {
    ElMessage.warning('请输入价格')
    return
  }
  
  if (isEdit.value) {
    await foodsApi.update(foodForm._id, {
      name: foodForm.name,
      desc: foodForm.desc,
      price: foodForm.price,
      category: foodForm.category,
      icon: foodForm.icon,
      image: foodForm.image,
      tag: foodForm.tag,
      status: foodForm.status
    })
  } else {
    await foodsApi.add({
      name: foodForm.name,
      desc: foodForm.desc,
      price: foodForm.price,
      category: foodForm.category,
      icon: foodForm.icon,
      image: foodForm.image,
      tag: foodForm.tag,
      status: foodForm.status
    })
  }
  showAddModal.value = false
  isEdit.value = false
  loadFoods()
}

const handleSizeChange = (val) => {
  pageSize.value = val
}

const handleCurrentChange = (val) => {
  currentPage.value = val
}

// 图片上传相关
const beforeUpload = (file) => {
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

const handleUpload = (options) => {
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

const clearImage = () => {
  foodForm.image = ''
}

onMounted(() => {
  loadFoods()
})
</script>

<style scoped>
.foods {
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

.foods-table {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.food-thumbnail {
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.thumbnail-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 4px;
}

.thumbnail-icon {
  font-size: 28px;
}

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
  height: 120px;
  text-align: center;
  line-height: 120px;
}

.food-preview-image {
  width: 120px;
  height: 120px;
  object-fit: cover;
  display: block;
  border-radius: 4px;
}

.upload-tips {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
