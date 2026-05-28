const CONFIG_KEY = 'mini_app_home_config'

export const defaultConfig = {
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
    },
    {
      id: 4,
      name: '凉拌黄瓜',
      desc: '爽口开胃，夏日必备',
      price: '¥12',
      icon: '🥒',
      image: '',
      bgColor: 'linear-gradient(135deg, #a55eea, #8854d0)'
    },
    {
      id: 5,
      name: '可乐',
      desc: '冰镇可口，气泡充足',
      price: '¥8',
      icon: '🥤',
      image: '',
      bgColor: 'linear-gradient(135deg, #2d98da, #3867d6)'
    }
  ],
  recommendFoods: [
    { id: 101, name: '麻婆豆腐', desc: '麻辣鲜香', price: '¥28', icon: '🧈', image: '', tag: '新品' },
    { id: 102, name: '鱼香肉丝', desc: '酸甜微辣', price: '¥32', icon: '🐟', image: '', tag: '热销' },
    { id: 103, name: '蛋炒饭', desc: '粒粒分明', price: '¥18', icon: '🍳', image: '', tag: '' },
    { id: 104, name: '酸梅汤', desc: '酸甜可口', price: '¥12', icon: '🧃', image: '', tag: '推荐' },
    { id: 105, name: '凉拌木耳', desc: '口感爽脆', price: '¥15', icon: '🍄', image: '', tag: '' },
    { id: 106, name: '葱油拌面', desc: '香气四溢', price: '¥15', icon: '🍜', image: '', tag: '新品' }
  ]
}

export function getConfig() {
  try {
    const stored = localStorage.getItem(CONFIG_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      // 确保数据完整性
      return {
        banners: parsed.banners || [...defaultConfig.banners],
        recommendFoods: parsed.recommendFoods || [...defaultConfig.recommendFoods]
      }
    }
  } catch (e) {
    console.error('读取配置失败:', e)
  }
  // 返回深拷贝的默认配置
  return JSON.parse(JSON.stringify(defaultConfig))
}

export function saveConfig(config) {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config))
    return true
  } catch (e) {
    console.error('保存配置失败:', e)
    return false
  }
}

export function resetConfig() {
  localStorage.removeItem(CONFIG_KEY)
  return getConfig()
}

export function updateBanners(banners) {
  const config = getConfig()
  config.banners = banners
  return saveConfig(config)
}

export function updateRecommendFoods(foods) {
  const config = getConfig()
  config.recommendFoods = foods
  return saveConfig(config)
}

export function getBanners() {
  return getConfig().banners
}

export function getRecommendFoods() {
  return getConfig().recommendFoods
}

export function getPublicConfig() {
  return getConfig()
}