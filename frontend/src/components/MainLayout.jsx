import React from 'react'
import { Layout, Menu, Avatar, Dropdown, Space, message } from 'antd'
import { LogoutOutlined, UserOutlined } from '@ant-design/icons'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import '../assets/styles.css'
import { BRAND_NAME, BRAND_SUBTITLE } from '../brand'
import { authService } from '../services'
import { clearAuthSession, getAuthUser } from '../auth'

const { Header, Sider, Content } = Layout

export default function MainLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const currentUser = getAuthUser()

  const menuItems = [
    { key: '/', label: <Link to="/">首頁</Link> },
    { key: '/deer', label: <Link to="/deer">鹿隻管理</Link> },
    { key: '/products', label: <Link to="/products">產品管理</Link> },
    { key: '/customers', label: <Link to="/customers">客戶管理</Link> },
    { key: '/sales', label: <Link to="/sales">銷售訂單</Link> },
    { key: '/harvests', label: <Link to="/harvests">採收記錄</Link> },
    { key: '/bloodline', label: <Link to="/bloodline">血統查詢</Link> },
    { key: '/accounts', label: <Link to="/accounts">帳號管理</Link> },
  ]

  const userMenu = [
    { key: 'logout', label: '登出', icon: <LogoutOutlined /> },
  ]

  const onUserMenuClick = async ({ key }) => {
    if (key !== 'logout') {
      return
    }

    try {
      await authService.logout()
    } catch {
      // Token may already be expired or invalid; proceed with local logout.
    }

    clearAuthSession()
    message.success('已登出')
    navigate('/login', { replace: true })
  }

  return (
    <Layout className="app-shell">
      <Sider
        className="app-sider"
        width={220}
        breakpoint="lg"
        collapsedWidth={0}
      >
        <div className="brand-block">
          <div className="brand-mark">🦌</div>
          <div>
            <h2>{BRAND_NAME}</h2>
            <p>{BRAND_SUBTITLE}</p>
          </div>
        </div>
        <Menu
          className="app-menu"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
        />
      </Sider>

      <Layout>
        <Header className="app-header">
          <div className="topbar-copy">
            <strong>{BRAND_NAME}</strong>
            <span>小鹿步伐模式啟動中</span>
          </div>
          <div className="topbar-user">
            <Dropdown menu={{ items: userMenu, onClick: onUserMenuClick }}>
              <Space style={{ cursor: 'pointer' }}>
                <Avatar icon={<UserOutlined />} />
                <span>{currentUser?.username || '使用者'}</span>
              </Space>
            </Dropdown>
          </div>
        </Header>

        <Content className="app-content">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
