import React, { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Spin } from 'antd'
import { ShoppingCartOutlined, TeamOutlined } from '@ant-design/icons'
import { deerService, productService, customerService, saleService } from '../services'
import { BRAND_NAME, BRAND_SUBTITLE } from '../brand'

export default function HomePage() {
  const [stats, setStats] = useState({
    deerCount: 0,
    productCount: 0,
    customerCount: 0,
    totalSales: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    setLoading(true)
    try {
      const [deerRes, productRes, customerRes, saleRes] = await Promise.all([
        deerService.getAll(),
        productService.getAll(),
        customerService.getAll(),
        saleService.getAll(),
      ])

      const deerData = deerRes.data.results || deerRes.data
      const productData = productRes.data.results || productRes.data
      const customerData = customerRes.data.results || customerRes.data
      const saleData = saleRes.data.results || saleRes.data

      const totalSales = Array.isArray(saleData)
        ? saleData.reduce((sum, sale) => sum + (parseFloat(sale.total_amount) || 0), 0)
        : 0

      setStats({
        deerCount: Array.isArray(deerData) ? deerData.length : 0,
        productCount: Array.isArray(productData) ? productData.length : 0,
        customerCount: Array.isArray(customerData) ? customerData.length : 0,
        totalSales: totalSales,
      })
    } catch (error) {
      console.error('載入統計數據失敗:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
        </div>
      </Card>
    )
  }

  return (
    <div className="home-page">
      <Card className="hero-card" bordered={false}>
        <div className="hero-copy">
          <div className="hero-kicker">百鶴小鹿日常</div>
          <h1>{BRAND_NAME}</h1>
          <p>{BRAND_SUBTITLE}</p>
          <div className="hero-chips">
            <span>🦌 鹿隻管理</span>
            <span>🌿 採收節奏</span>
            <span>🥕 活潑營運</span>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="deer-face">🦌</div>
          <div className="paw-row">
            <span>𓃗</span>
            <span>𓃗</span>
            <span>𓃗</span>
          </div>
        </div>
      </Card>

      <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card stat-card-deer">
            <Statistic
              title="鹿隻數量"
              value={stats.deerCount}
              prefix="🦌"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card stat-card-product">
            <Statistic
              title="產品種類"
              value={stats.productCount}
              prefix={<ShoppingCartOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card stat-card-customer">
            <Statistic
              title="客戶數量"
              value={stats.customerCount}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card stat-card-sale">
            <Statistic
              title="總銷售額"
              value={stats.totalSales}
              prefix="NT$"
              precision={2}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 8 }}>
        <Col xs={24} lg={12}>
          <Card className="info-card" title="今日牧場提醒" bordered={false}>
            <p>記得先查看新生鹿隻、採收排程與待處理訂單，讓每日作業更順。</p>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card className="info-card" title="可愛小提示" bordered={false}>
            <p>已替日期欄位加入農曆與節氣，輸入國曆後會自動幫你帶出。</p>
          </Card>
        </Col>
      </Row>
    </div>
  )
}
