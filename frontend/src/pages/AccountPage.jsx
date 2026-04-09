import React, { useEffect, useState } from 'react'
import { Card, Table, Button, Modal, Form, Input, Switch, Space, message } from 'antd'
import { PlusOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons'
import { accountService } from '../services'
import { getAuthUser } from '../auth'

export default function AccountPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form] = Form.useForm()
  const me = getAuthUser()

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await accountService.getAll()
      setData(response.data || [])
    } catch (error) {
      message.error(error?.response?.data?.detail || '載入帳號失敗')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const openCreate = () => {
    setEditing(null)
    form.resetFields()
    form.setFieldsValue({ is_staff: false, is_active: true })
    setIsModalOpen(true)
  }

  const openEdit = (record) => {
    setEditing(record)
    form.setFieldsValue({
      username: record.username,
      full_name: record.full_name,
      email: record.email,
      is_staff: record.is_staff,
      is_active: record.is_active,
      password: '',
    })
    setIsModalOpen(true)
  }

  const onSubmit = async (values) => {
    try {
      if (editing) {
        const payload = {
          full_name: values.full_name || '',
          email: values.email || '',
          is_staff: Boolean(values.is_staff),
          is_active: Boolean(values.is_active),
        }
        if (values.password) {
          payload.password = values.password
        }
        await accountService.update(editing.id, payload)
        message.success('帳號更新成功')
      } else {
        await accountService.create({
          username: values.username,
          password: values.password,
          full_name: values.full_name || '',
          email: values.email || '',
          is_staff: Boolean(values.is_staff),
          is_active: Boolean(values.is_active),
        })
        message.success('帳號建立成功')
      }
      setIsModalOpen(false)
      form.resetFields()
      fetchData()
    } catch (error) {
      message.error(error?.response?.data?.detail || '帳號操作失敗')
    }
  }

  const deleteAccount = (record) => {
    Modal.confirm({
      title: '確認刪除帳號',
      content: `確定要刪除 ${record.username} 嗎？`,
      onOk: async () => {
        try {
          await accountService.delete(record.id)
          message.success('刪除成功')
          fetchData()
        } catch (error) {
          message.error(error?.response?.data?.detail || '刪除失敗')
        }
      },
    })
  }

  const columns = [
    { title: '帳號', dataIndex: 'username', key: 'username', width: 140 },
    { title: '姓名', dataIndex: 'full_name', key: 'full_name', width: 140 },
    { title: 'Email', dataIndex: 'email', key: 'email', width: 220 },
    { title: '管理員', dataIndex: 'is_staff', key: 'is_staff', width: 90, render: (v) => (v ? '是' : '否') },
    { title: '啟用', dataIndex: 'is_active', key: 'is_active', width: 90, render: (v) => (v ? '是' : '否') },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space>
          <Button type="text" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            disabled={record.id === me?.id}
            onClick={() => deleteAccount(record)}
          />
        </Space>
      ),
    },
  ]

  return (
    <Card>
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>新增帳號</Button>
      </div>

      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: true }} />

      <Modal
        title={editing ? '編輯帳號' : '新增帳號'}
        open={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
      >
        <Form form={form} layout="vertical" onFinish={onSubmit}>
          <Form.Item label="帳號" name="username" rules={[{ required: true, message: '請輸入帳號' }]}>
            <Input disabled={Boolean(editing)} />
          </Form.Item>
          <Form.Item label="姓名" name="full_name">
            <Input />
          </Form.Item>
          <Form.Item label="Email" name="email" rules={[{ type: 'email', message: 'Email 格式錯誤' }]}>
            <Input />
          </Form.Item>
          <Form.Item
            label={editing ? '新密碼（不修改可留空）' : '密碼'}
            name="password"
            rules={editing ? [] : [{ required: true, message: '請輸入密碼' }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item label="管理員" name="is_staff" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item label="啟用" name="is_active" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  )
}
