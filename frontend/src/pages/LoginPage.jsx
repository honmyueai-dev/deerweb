import React, { useState } from 'react'
import { Card, Form, Input, Button, Typography, message } from 'antd'
import { useNavigate } from 'react-router-dom'
import { authService } from '../services'
import { setAuthSession } from '../auth'
import { BRAND_NAME } from '../brand'

const { Title, Paragraph } = Typography

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const onFinish = async (values) => {
    setLoading(true)
    try {
      const response = await authService.login(values)
      setAuthSession(response.data.token, response.data.user)
      message.success('登入成功')
      navigate('/', { replace: true })
    } catch (error) {
      message.error(error?.response?.data?.detail || '登入失敗')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 16 }}>
      <Card style={{ width: 360, borderRadius: 18 }}>
        <Title level={3} style={{ marginBottom: 8 }}>{BRAND_NAME}</Title>
        <Paragraph type="secondary">請先登入後再使用系統</Paragraph>
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item label="帳號" name="username" rules={[{ required: true, message: '請輸入帳號' }]}>
            <Input placeholder="輸入帳號" autoFocus />
          </Form.Item>
          <Form.Item label="密碼" name="password" rules={[{ required: true, message: '請輸入密碼' }]}>
            <Input.Password placeholder="輸入密碼" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading}>登入</Button>
        </Form>
      </Card>
    </div>
  )
}
