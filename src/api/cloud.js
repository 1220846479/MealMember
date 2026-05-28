// 云函数API封装
class CloudFunctionAPI {
  constructor() {
    this.mockConfig = null
    this.mockFoods = null
    this.initMockData()
  }

  initMockData() {
    // 默认首页配置
    this.mockConfig = {
      banners: [
        {
          id: 1,
          name: '招牌红烧肉',
          desc: '精选五花肉，肥而不腻',
          price: '¥48',
          icon: '🥩',
          image: '',
          bgColor: 'linear-gradient(135deg, #ff6b6b, #ee5a5a)'
        },
        {
          id: 2,
          name: '宫保鸡丁',
          desc: '香辣可口，经典川菜',
          price: '¥38',
          icon: '🍗',
          image: '',
          bgColor: 'linear-gradient(135deg, #ffa502, #ff7f00)'
        },
        {
          id: 3,
          name: '蒜蓉西兰花',
          desc: '清爽健康，营养丰富',
          price: '¥22',
          icon: '🥦',
          image: '',
          bgColor: 'linear-gradient(135deg, #26de81, #20bf6b)'
        }
      ],
      recommendFoods: [
        { id: 101, name: '麻婆豆腐', desc: '麻辣鲜香', price: '¥28', icon: '🧈', image: '', tag: '新品' },
        { id: 102, name: '鱼香肉丝', desc: '酸甜微辣', price: '¥32', icon: '🐟', image: '', tag: '热销' },
        { id: 103, name: '蛋炒饭', desc: '粒粒分明', price: '¥18', icon: '🍳', image: '', tag: '' },
        { id: 104, name: '酸梅汤', desc: '酸甜可口', price: '¥12', icon: '🧃', image: '', tag: '推荐' }
      ],
      activities: [
        { id: 1, title: '开业大酬宾', desc: '全场菜品8折优惠', type: 'discount', icon: '🎉' },
        { id: 2, title: '会员专享', desc: '充值满500送100', type: 'vip', icon: '💎' },
        { id: 3, title: '周末特惠', desc: '周末消费满188减30', type: 'coupon', icon: '💰' }
      ]
    }

    // 模拟菜品数据
    this.mockFoods = [
      { _id: '1', name: '招牌红烧肉', desc: '精选五花肉，肥而不腻', price: 48, category: '招牌菜', icon: '🥩', image: '', isHot: true, status: 'active', sales: 156 },
      { _id: '2', name: '宫保鸡丁', desc: '香辣可口，经典川菜', price: 38, category: '招牌菜', icon: '🍗', image: '', isHot: true, status: 'active', sales: 132 },
      { _id: '3', name: '麻婆豆腐', desc: '麻辣鲜香，下饭神器', price: 28, category: '热菜', icon: '🧈', image: '', isHot: true, status: 'active', sales: 189 },
      { _id: '4', name: '鱼香肉丝', desc: '酸甜微辣，口感丰富', price: 32, category: '热菜', icon: '🐟', image: '', isHot: true, status: 'active', sales: 98 },
      { _id: '5', name: '蒜蓉西兰花', desc: '清爽健康，营养丰富', price: 22, category: '热菜', icon: '🥦', image: '', isHot: false, status: 'active', sales: 67 },
      { _id: '6', name: '凉拌黄瓜', desc: '爽口开胃，夏日必备', price: 12, category: '凉菜', icon: '🥒', image: '', isHot: false, status: 'active', sales: 89 },
      { _id: '7', name: '蛋炒饭', desc: '粒粒分明，香气扑鼻', price: 18, category: '主食', icon: '🍳', image: '', isHot: true, status: 'active', sales: 234 },
      { _id: '8', name: '可乐', desc: '冰镇可口，气泡充足', price: 8, category: '饮品', icon: '🥤', image: '', isHot: false, status: 'active', sales: 312 },
      { _id: '9', name: '酸梅汤', desc: '酸甜可口，消暑解渴', price: 12, category: '饮品', icon: '🧃', image: '', isHot: true, status: 'active', sales: 178 }
    ]
  }

  // 通用云函数调用方法
  async callFunction(name, data = {}) {
    console.log(`[CloudAPI] 调用云函数: ${name}`, data)
    
    // 这里应该调用真实的微信云函数
    // wx.cloud.callFunction({ name, data })
    // 由于是浏览器环境，暂时返回模拟数据
    
    return new Promise((resolve) => {
      setTimeout(() => {
        let result
        
        switch (name) {
          case 'homeConfig':
            result = this.handleHomeConfig(data)
            break
          case 'foods':
            result = this.handleFoods(data)
            break
          default:
            result = { success: false, message: `不支持的云函数: ${name}` }
        }
        
        console.log(`[CloudAPI] 云函数 ${name} 返回:`, result)
        resolve(result)
      }, 300)
    })
  }

  // 处理 homeConfig 云函数
  handleHomeConfig(data) {
    const action = data.action
    
    switch (action) {
      case 'getHomeConfig':
        return { success: true, data: this.mockConfig }
      
      case 'saveHomeConfig':
        if (data.config) {
          this.mockConfig = {
            ...this.mockConfig,
            ...data.config
          }
        }
        return { success: true, data: this.mockConfig, message: '保存成功' }
      
      case 'resetHomeConfig':
        this.initMockData()
        return { success: true, data: this.mockConfig, message: '已重置为默认配置' }
      
      default:
        return { success: false, message: `不支持的操作: ${action}` }
    }
  }

  // 处理 foods 云函数
  handleFoods(data) {
    const action = data.action
    
    switch (action) {
      case 'getList':
        let foods = this.mockFoods
        
        // 分类筛选
        if (data.category) {
          foods = foods.filter(f => f.category === data.category)
        }
        
        return { success: true, data: foods, total: foods.length }
      
      case 'getOne':
        const food = this.mockFoods.find(f => f._id === data.id)
        if (food) {
          return { success: true, data: food }
        } else {
          return { success: false, message: '未找到菜品' }
        }
      
      case 'add':
        if (data.data) {
          const newFood = {
            _id: String(Date.now()),
            ...data.data,
            createTime: new Date(),
            updateTime: new Date()
          }
          this.mockFoods.push(newFood)
          return { success: true, data: newFood, id: newFood._id, message: '添加成功' }
        }
        return { success: false, message: '缺少数据' }
      
      case 'update':
        if (data.id && data.data) {
          const index = this.mockFoods.findIndex(f => f._id === data.id)
          if (index > -1) {
            this.mockFoods[index] = {
              ...this.mockFoods[index],
              ...data.data,
              updateTime: new Date()
            }
            return { success: true, message: '更新成功' }
          }
        }
        return { success: false, message: '未找到菜品' }
      
      case 'delete':
        if (data.id) {
          const index = this.mockFoods.findIndex(f => f._id === data.id)
          if (index > -1) {
            this.mockFoods.splice(index, 1)
            return { success: true, message: '删除成功' }
          }
        }
        return { success: false, message: '未找到菜品' }
      
      case 'toggleStatus':
        if (data.id) {
          const index = this.mockFoods.findIndex(f => f._id === data.id)
          if (index > -1) {
            this.mockFoods[index].status = this.mockFoods[index].status === 'active' ? 'inactive' : 'active'
            return { 
              success: true, 
              message: '状态更新成功', 
              status: this.mockFoods[index].status 
            }
          }
        }
        return { success: false, message: '未找到菜品' }
      
      default:
        return { success: false, message: `不支持的操作: ${action}` }
    }
  }

  // 获取首页配置
  async getHomeConfig() {
    return this.callFunction('homeConfig', { action: 'getHomeConfig' })
  }

  // 保存首页配置
  async saveHomeConfig(config) {
    return this.callFunction('homeConfig', { action: 'saveHomeConfig', config })
  }

  // 重置首页配置
  async resetHomeConfig() {
    return this.callFunction('homeConfig', { action: 'resetHomeConfig' })
  }
}

export const cloudApi = new CloudFunctionAPI()
