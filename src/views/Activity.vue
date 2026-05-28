<template>
  <div class="activity-manage">
    <div class="page-header">
      <h2>活动公告管理</h2>
    </div>

    <div class="section">
      <div class="section-header">
        <h3>活动列表</h3>
        <el-button type="primary" @click="addActivity">添加活动</el-button>
      </div>
      <el-table :data="activities" border style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTagType(row.type)">{{ row.typeText }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="活动标题" />
        <el-table-column prop="desc" label="活动简介" />
        <el-table-column prop="time" label="活动时间" width="200" />
        <el-table-column label="操作" width="150">
          <template #default="{ row, $index }">
            <el-button size="small" @click="editActivity(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteActivity($index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="活动类型">
          <el-select v-model="form.type" placeholder="选择类型" @change="onTypeChange">
            <el-option label="促销" value="promotion" />
            <el-option label="会员" value="member" />
            <el-option label="节日" value="festival" />
          </el-select>
        </el-form-item>
        <el-form-item label="活动标题">
          <el-input v-model="form.title" placeholder="请输入活动标题" />
        </el-form-item>
        <el-form-item label="活动简介">
          <el-input v-model="form.desc" placeholder="请输入活动简介" />
        </el-form-item>
        <el-form-item label="活动时间">
          <el-input v-model="form.time" placeholder="如：2026.05.01 - 2026.05.31" />
        </el-form-item>
        <el-form-item label="活动详情">
          <el-input 
            v-model="form.content" 
            type="textarea" 
            :rows="4"
            placeholder="请输入活动详情内容" 
          />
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

const ACTIVITY_KEY = 'mini_app_activities'

const activities = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const editingIndex = ref(-1)
const form = ref({
  id: null,
  type: 'promotion',
  typeText: '促销',
  title: '',
  desc: '',
  time: '',
  content: ''
})

const typeMap = {
  promotion: '促销',
  member: '会员',
  festival: '节日'
}

const getTagType = (type) => {
  const map = { promotion: 'warning', member: 'primary', festival: 'danger' }
  return map[type] || 'info'
}

const loadActivities = () => {
  const stored = localStorage.getItem(ACTIVITY_KEY)
  if (stored) {
    activities.value = JSON.parse(stored)
  } else {
    activities.value = [
      {
        id: 1,
        title: '新店开业大酬宾',
        desc: '全场菜品8折优惠，充值更有豪礼相送',
        time: '2026.05.01 - 2026.05.31',
        type: 'promotion',
        typeText: '促销',
        content: '为庆祝新店开业，活动期间全场菜品享受8折优惠！充值满1000元赠送200元，满2000元赠送500元，多充多送！'
      },
      {
        id: 2,
        title: '会员专享福利',
        desc: '会员充值享双倍赠送',
        time: '2026.05.10 - 2026.05.20',
        type: 'member',
        typeText: '会员',
        content: '会员专享福利！活动期间充值，赠送金额翻倍！充值1000送400，充值2000送1000，机会难得！'
      },
      {
        id: 3,
        title: '端午节特别活动',
        desc: '消费满100送粽子礼盒',
        time: '2026.05.25 - 2026.06.02',
        type: 'festival',
        typeText: '节日',
        content: '端午节特别活动！活动期间消费满100元即送精美粽子礼盒一份，数量有限，先到先得！'
      }
    ]
    saveActivities()
  }
}

const saveActivities = () => {
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activities.value))
}

const onTypeChange = (type) => {
  form.value.typeText = typeMap[type]
}

const addActivity = () => {
  dialogTitle.value = '添加活动'
  editingIndex.value = -1
  form.value = {
    id: null,
    type: 'promotion',
    typeText: '促销',
    title: '',
    desc: '',
    time: '',
    content: ''
  }
  dialogVisible.value = true
}

const editActivity = (row) => {
  dialogTitle.value = '编辑活动'
  editingIndex.value = activities.value.findIndex(item => item.id === row.id)
  form.value = { ...row }
  dialogVisible.value = true
}

const deleteActivity = (index) => {
  activities.value.splice(index, 1)
  saveActivities()
  ElMessage.success('删除成功')
}

const saveForm = () => {
  if (!form.value.title) {
    ElMessage.warning('请输入活动标题')
    return
  }
  if (!form.value.desc) {
    ElMessage.warning('请输入活动简介')
    return
  }
  if (!form.value.time) {
    ElMessage.warning('请输入活动时间')
    return
  }

  if (editingIndex.value === -1) {
    form.value.id = Date.now()
    activities.value.push({ ...form.value })
  } else {
    activities.value[editingIndex.value] = { ...form.value }
  }
  saveActivities()
  ElMessage.success('保存成功')
  dialogVisible.value = false
}

onMounted(() => {
  loadActivities()
})
</script>

<style scoped>
.activity-manage {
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
  background: white;
  border-radius: 8px;
  padding: 20px;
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
</style>