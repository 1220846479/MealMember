// 管理后台 API 层 - 云函数版本
// 调用云函数，同时提供本地存储作为降级方案

import { ElMessage } from 'element-plus'
import { cloudApi } from './cloud.js'

// 分类列表
export const categories = ['招牌菜', '凉菜', '热菜', '主食', '饮品', '甜点']

// 本地存储降级方案
const LOCAL_STORAGE_KEY = 'foods_list'

// 初始化本地默认数据
function initLocalData() {
  if (!localStorage.getItem(LOCAL_STORAGE_KEY)) {
    const defaultFoods = [
      { _id: '1', id: 1, name: '招牌红烧肉', desc: '精选五花肉，肥而不腻', price: 48, category: '招牌菜', icon: '🥩', image: '', status: 'active', isHot: true, sales: 156 },
      { _id: '2', id: 2, name: '宫保鸡丁', desc: '香辣可口，经典川菜', price: 38, category: '招牌菜', icon: '🍗', image: '', status: 'active', isHot: true, sales: 132 },
      { _id: '3', id: 3, name: '麻婆豆腐', desc: '麻辣鲜香，下饭神器', price: 28, category: '热菜', icon: '🧈', image: '', status: 'active', isHot: true, sales: 189 },
      { _id: '4', id: 4, name: '凉拌黄瓜', desc: '爽口开胃，夏日必备', price: 12, category: '凉菜', icon: '🥒', image: '', status: 'active', isHot: false, sales: 89 },
      { _id: '5', id: 5, name: '蛋炒饭', desc: '粒粒分明，香气扑鼻', price: 18, category: '主食', icon: '🍳', image: '', status: 'active', isHot: true, sales: 234 }
    ]
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(defaultFoods))
  }
}

// 获取本地数据
function getLocalFoods() {
  initLocalData()
  return JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]')
}

// 保存本地数据
function saveLocalFoods(foods) {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(foods))
}

// 菜品API
export const foodsApi = {
  // 获取菜品列表
  async getList(params = {}) {
    try {
      // 尝试调用云函数
      const cloudResult = await cloudApi.callFunction('foods', { 
        action: 'getList',
        category: params.category
      })
      
      if (cloudResult.success) {
        let result = cloudResult.data
        
        // 搜索
        if (params.search) {
          const keyword = params.search.toLowerCase()
          result = result.filter(f => 
            (f.name && f.name.toLowerCase().includes(keyword)) || 
            (f.desc && f.desc.toLowerCase().includes(keyword))
          )
        }
        
        return {
          success: true,
          data: result,
          total: result.length
        }
      } else {
        throw new Error(cloudResult.message)
      }
    } catch (e) {
      console.warn('从云端获取菜品列表失败，使用本地数据:', e)
      // 回退到本地存储
      try {
        const foods = getLocalFoods()
        let result = foods
        
        // 分类筛选
        if (params.category) {
          result = result.filter(f => f.category === params.category)
        }
        
        // 搜索
        if (params.search) {
          const keyword = params.search.toLowerCase()
          result = result.filter(f => 
            (f.name && f.name.toLowerCase().includes(keyword)) || 
            (f.desc && f.desc.toLowerCase().includes(keyword))
          )
        }
        
        return {
          success: true,
          data: result,
          total: result.length
        }
      } catch (localErr) {
        ElMessage.error('获取菜品列表失败')
        return { success: false, data: [], total: 0 }
      }
    }
  },

  // 获取单个菜品
  async getOne(id) {
    try {
      const cloudResult = await cloudApi.callFunction('foods', { 
        action: 'getOne',
        id: id
      })
      
      if (cloudResult.success) {
        return { success: true, data: cloudResult.data }
      } else {
        throw new Error(cloudResult.message)
      }
    } catch (e) {
      console.warn('从云端获取菜品失败，使用本地数据:', e)
      // 回退到本地存储
      try {
        const foods = getLocalFoods()
        const food = foods.find(f => f._id === id || f.id === id)
        if (food) {
          return { success: true, data: food }
        } else {
          return { success: false, message: '未找到菜品' }
        }
      } catch (localErr) {
        ElMessage.error('获取菜品失败')
        return { success: false }
      }
    }
  },

  // 添加菜品
  async add(data) {
    try {
      const newFood = {
        name: data.name,
        desc: data.desc || '',
        price: data.price,
        originalPrice: data.originalPrice || data.price,
        category: data.category,
        icon: data.icon || '🍽️',
        image: data.image || '',
        status: data.status || 'active',
        isHot: data.isHot || false,
        sales: data.sales || 0
      }
      
      const cloudResult = await cloudApi.callFunction('foods', { 
        action: 'add',
        data: newFood
      })
      
      if (cloudResult.success) {
        // 同时也保存到本地作为备份
        const localFoods = getLocalFoods()
        const localFood = {
          _id: cloudResult.id || Date.now().toString(),
          id: Date.now(),
          ...newFood,
          createTime: new Date().toISOString(),
          updateTime: new Date().toISOString()
        }
        localFoods.unshift(localFood)
        saveLocalFoods(localFoods)
        ElMessage.success('添加成功')
        return { success: true, data: cloudResult.data, id: cloudResult.id }
      } else {
        throw new Error(cloudResult.message)
      }
    } catch (e) {
      console.warn('云端添加菜品失败，尝试本地保存:', e)
      // 回退到本地存储
      try {
        const localFoods = getLocalFoods()
        const newFood = {
          _id: Date.now().toString(),
          id: Date.now(),
          name: data.name,
          desc: data.desc || '',
          price: data.price,
          originalPrice: data.originalPrice || data.price,
          category: data.category,
          icon: data.icon || '🍽️',
          image: data.image || '',
          status: data.status || 'active',
          isHot: data.isHot || false,
          sales: data.sales || 0,
          createTime: new Date().toISOString(),
          updateTime: new Date().toISOString()
        }
        localFoods.unshift(newFood)
        saveLocalFoods(localFoods)
        ElMessage.success('添加成功（本地）')
        return { success: true, data: newFood, id: newFood._id }
      } catch (localErr) {
        ElMessage.error('添加失败')
        return { success: false }
      }
    }
  },

  // 更新菜品
  async update(id, data) {
    try {
      const cloudResult = await cloudApi.callFunction('foods', { 
        action: 'update',
        id: id,
        data: data
      })
      
      if (cloudResult.success) {
        // 同时也更新本地存储
        const localFoods = getLocalFoods()
        const index = localFoods.findIndex(f => f._id === id || f.id === id)
        if (index > -1) {
          localFoods[index] = {
            ...localFoods[index],
            ...data,
            updateTime: new Date().toISOString()
          }
          saveLocalFoods(localFoods)
        }
        ElMessage.success('更新成功')
        return { success: true }
      } else {
        throw new Error(cloudResult.message)
      }
    } catch (e) {
      console.warn('云端更新菜品失败，尝试本地更新:', e)
      // 回退到本地存储
      try {
        const localFoods = getLocalFoods()
        const index = localFoods.findIndex(f => f._id === id || f.id === id)
        if (index > -1) {
          localFoods[index] = {
            ...localFoods[index],
            ...data,
            updateTime: new Date().toISOString()
          }
          saveLocalFoods(localFoods)
        }
        ElMessage.success('更新成功（本地）')
        return { success: true }
      } catch (localErr) {
        ElMessage.error('更新失败')
        return { success: false }
      }
    }
  },

  // 删除菜品
  async delete(id) {
    try {
      const cloudResult = await cloudApi.callFunction('foods', { 
        action: 'delete',
        id: id
      })
      
      if (cloudResult.success) {
        // 同时也从本地删除
        const localFoods = getLocalFoods().filter(f => f._id !== id && f.id !== id)
        saveLocalFoods(localFoods)
        ElMessage.success('删除成功')
        return { success: true }
      } else {
        throw new Error(cloudResult.message)
      }
    } catch (e) {
      console.warn('云端删除菜品失败，尝试本地删除:', e)
      // 回退到本地存储
      try {
        const localFoods = getLocalFoods().filter(f => f._id !== id && f.id !== id)
        saveLocalFoods(localFoods)
        ElMessage.success('删除成功（本地）')
        return { success: true }
      } catch (localErr) {
        ElMessage.error('删除失败')
        return { success: false }
      }
    }
  },

  // 切换菜品状态
  async toggleStatus(id) {
    try {
      const cloudResult = await cloudApi.callFunction('foods', { 
        action: 'toggleStatus',
        id: id
      })
      
      if (cloudResult.success) {
        // 同时也更新本地状态
        const localFoods = getLocalFoods()
        const index = localFoods.findIndex(f => f._id === id || f.id === id)
        if (index > -1) {
          localFoods[index].status = localFoods[index].status === 'active' ? 'inactive' : 'active'
          localFoods[index].updateTime = new Date().toISOString()
          saveLocalFoods(localFoods)
        }
        ElMessage.success('状态更新成功')
        return { success: true, status: cloudResult.status }
      } else {
        throw new Error(cloudResult.message)
      }
    } catch (e) {
      console.warn('云端更新状态失败，尝试本地更新:', e)
      // 回退到本地存储
      try {
        const localFoods = getLocalFoods()
        const index = localFoods.findIndex(f => f._id === id || f.id === id)
        let newStatus = 'active'
        if (index > -1) {
          newStatus = localFoods[index].status === 'active' ? 'inactive' : 'active'
          localFoods[index].status = newStatus
          localFoods[index].updateTime = new Date().toISOString()
          saveLocalFoods(localFoods)
        }
        ElMessage.success('状态更新成功（本地）')
        return { success: true, status: newStatus }
      } catch (localErr) {
        ElMessage.error('状态更新失败')
        return { success: false }
      }
    }
  }
}
