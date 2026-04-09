import React, { useState, useEffect } from 'react'
import { Table, Button, Modal, Form, Input, InputNumber, Select, Space, message, Card, Upload, Image } from 'antd'
import { PlusOutlined, DeleteOutlined, EditOutlined, UploadOutlined } from '@ant-design/icons'
import { productService } from '../services'
import { toApiList, toMediaUrl } from '../services/utils'

export default function ProductPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form] = Form.useForm()
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await productService.getAll()
      setData(toApiList(response.data))
    } catch (error) {
      message.error('獲取產品列表失敗')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingId(null)
    form.resetFields()
    setIsModalOpen(true)
  }

  const handleEdit = (record) => {
    setEditingId(record.id)
    form.setFieldsValue({ ...record, product_photo: [] })
    setIsModalOpen(true)
  }

  const handleDelete = async (id) => {
    Modal.confirm({
      title: '確認刪除',
      content: '確認刪除此產品嗎？',
      onOk: async () => {
        try {
          await productService.delete(id)
          message.success('刪除成功')
          fetchData()
        } catch (error) {
          message.error('刪除失敗')
        }
      },
    })
  }

  const onFinish = async (values) => {
    try {
      const payload = new FormData()
      payload.append('product_no', values.product_no || '')
      payload.append('name', values.name || '')
      payload.append('category', values.category || '其他')
      payload.append('specification', values.specification || '')
      payload.append('unit_price', values.unit_price ?? 0)
      payload.append('stock_quantity', values.stock_quantity ?? 0)
      payload.append('note', values.note || '')

      const photoFile = values.product_photo?.[0]?.originFileObj
      if (photoFile) {
        payload.append('product_photo', photoFile)
      }

      if (editingId) {
        await productService.update(editingId, payload)
        message.success('更新成功')
      } else {
        await productService.create(payload)
        message.success('新增成功')
      }
      setIsModalOpen(false)
      form.resetFields()
      fetchData()
    } catch (error) {
      message.error(editingId ? '更新失敗' : '新增失敗')
    }
  }

  const columns = [
    {
      title: '照片',
      dataIndex: 'product_photo',
      key: 'product_photo',
      width: 90,
      render: (url) => url ? <Image width={48} height={48} src={toMediaUrl(url)} style={{ objectFit: 'cover' }} /> : '-',
    },
    { title: '產品編號', dataIndex: 'product_no', key: 'product_no', width: 120 },
    { title: '名稱', dataIndex: 'name', key: 'name', width: 120 },
    { title: '分類', dataIndex: 'category', key: 'category', width: 100 },
    { title: '單價', dataIndex: 'unit_price', key: 'unit_price', width: 100, render: (p) => `NT$${p}` },
    { title: '庫存', dataIndex: 'stock_quantity', key: 'stock_quantity', width: 80 },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Space>
          <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          <Button type="text" icon={<DeleteOutlined />} danger onClick={() => handleDelete(record.id)} />
        </Space>
      ),
    },
  ]

  return (
    <Card>
      <div style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          新增產品
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={data}
        loading={loading}
        rowKey="id"
        scroll={{ x: true }}
      />

      <Modal
        title={editingId ? '編輯產品' : '新增產品'}
        open={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item label="產品編號" name="product_no" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item label="名稱" name="name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item label="分類" name="category">
            <Select
              options={[
                { label: '鹿茸', value: '鹿茸' },
                { label: '鹿血', value: '鹿血' },
                { label: '鹿肉', value: '鹿肉' },
                { label: '鹿副產品', value: '鹿副產品' },
                { label: '其他', value: '其他' },
              ]}
            />
          </Form.Item>
          <Form.Item label="規格" name="specification">
            <Input />
          </Form.Item>
          <Form.Item label="單價" name="unit_price">
            <InputNumber />
          </Form.Item>
          <Form.Item label="庫存量" name="stock_quantity">
            <InputNumber />
          </Form.Item>
          <Form.Item label="備註" name="note">
            <Input.TextArea />
          </Form.Item>
          <Form.Item
            label="照片"
            name="product_photo"
            valuePropName="fileList"
            getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
          >
            <Upload beforeUpload={() => false} maxCount={1} listType="picture">
              <Button icon={<UploadOutlined />}>選擇照片</Button>
            </Upload>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  )
}
