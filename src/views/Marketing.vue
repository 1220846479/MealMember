<template>
  <div class="recharge-manage">
    <h2 class="page-title">充值管理</h2>

    <div class="config-card">
      <h3 class="config-title">充值档位设置</h3>
      <div class="config-body">
        <el-table :data="rechargeLevels" border style="width: 100%">
          <el-table-column prop="amount" label="充值金额" width="150">
            <template #default="{ row }">
              ¥{{ row.amount }}
            </template>
          </el-table-column>
          <el-table-column prop="gift" label="赠送金额" width="150">
            <template #default="{ row }">
              ¥{{ row.gift }}
            </template>
          </el-table-column>
          <el-table-column label="实际到账" width="150">
            <template #default="{ row }">
              ¥{{ row.amount + row.gift }}
            </template>
          </el-table-column>
          <el-table-column label="操作">
            <template #default="{ row, $index }">
              <el-button size="small" @click="editLevel(row, $index)">编辑</el-button>
              <el-button size="small" type="danger" @click="deleteLevel($index)" :disabled="rechargeLevels.length <= 1">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-button type="primary" class="add-btn" @click="addLevel">添加档位</el-button>
      </div>
    </div>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="400px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="充值金额">
          <el-input-number v-model="form.amount" :min="100" :max="100000" :step="100" style="width: 100%"></el-input-number>
        </el-form-item>
        <el-form-item label="赠送金额">
          <el-input-number v-model="form.gift" :min="0" :max="50000" :step="100" style="width: 100%"></el-input-number>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveLevel">确定</el-button>
      </template>
    </el-dialog>

    <el-button type="primary" class="save-btn" @click="saveConfig">保存配置</el-button>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const RECHARGE_KEY = 'mini_recharge_config'

const rechargeLevels = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const editingIndex = ref(-1)
const form = ref({
  amount: 1000,
  gift: 200
})

const defaultLevels = [
  { amount: 1000, gift: 200 },
  { amount: 2000, gift: 500 },
  { amount: 5000, gift: 2000 },
  { amount: 10000, gift: 5000 },
  { amount: 20000, gift: 12000 }
]

const loadConfig = () => {
  const stored = localStorage.getItem(RECHARGE_KEY)
  if (stored) {
    rechargeLevels.value = JSON.parse(stored)
  } else {
    rechargeLevels.value = [...defaultLevels]
  }
}

const saveConfig = () => {
  localStorage.setItem(RECHARGE_KEY, JSON.stringify(rechargeLevels.value))
  ElMessage.success('保存成功')
}

const addLevel = () => {
  dialogTitle.value = '添加档位'
  editingIndex.value = -1
  form.value = { amount: 1000, gift: 0 }
  dialogVisible.value = true
}

const editLevel = (row, index) => {
  dialogTitle.value = '编辑档位'
  editingIndex.value = index
  form.value = { ...row }
  dialogVisible.value = true
}

const deleteLevel = (index) => {
  rechargeLevels.value.splice(index, 1)
}

const saveLevel = () => {
  if (editingIndex.value === -1) {
    rechargeLevels.value.push({ ...form.value })
  } else {
    rechargeLevels.value[editingIndex.value] = { ...form.value }
  }
  dialogVisible.value = false
}

onMounted(() => {
  loadConfig()
})
</script>

<style scoped>
.recharge-manage {
  padding: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
}

.config-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.config-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
}

.config-body {
  padding-top: 20px;
  border-top: 1px solid #e0e0e0;
}

.add-btn {
  margin-top: 20px;
  width: 100%;
}

.save-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
}
</style>