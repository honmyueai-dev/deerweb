import React, { useState, useEffect } from 'react'
import { Table, Button, Modal, Form, Input, Select, InputNumber, DatePicker, Space, message, Card, Typography, Divider, Upload, Image } from 'antd'
import { PlusOutlined, DeleteOutlined, EditOutlined, UploadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { saleService, customerService, productService, calendarService } from '../services'
import { toApiList, toMediaUrl } from '../services/utils'

const { Text } = Typography

export default function SalePage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form] = Form.useForm()
  const [itemForm] = Form.useForm()
  const [editingId, setEditingId] = useState(null)
  const [customers, setCustomers] = useState([])
  const [products, setProducts] = useState([])
  const [items, setItems] = useState([])

  useEffect(() => {
    fetchData()
    fetchCustomers()
    fetchProducts()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await saleService.getAll()
      setData(toApiList(response.data))
    } catch (error) {
      message.error('獲取銷售訂單列表失敗')
    } finally {
      setLoading(false)
    }
  }

  const fetchCustomers = async () => {
    try {
      const response = await customerService.getAll()
      setCustomers(toApiList(response.data))
    } catch (error) {
      console.error('獲取客戶列表失敗')
    }
  }

  const fetchProducts = async () => {
    try {
      const response = await productService.getAll()
      setProducts(toApiList(response.data))
    } catch (error) {
      console.error('獲取產品列表失敗')
    }
  }

  const handleAdd = () => {
    setEditingId(null)
    setItems([])
    form.resetFields()
    itemForm.resetFields()
    form.setFieldsValue({
      status: 'pending',
      sale_date: dayjs(),
      sale_lunar: '',
      sale_solar_term: '',
    })
    setIsModalOpen(true)
  }

  const handleEdit = (record) => {
    setEditingId(record.id)
    form.setFieldsValue({
      customer: record.customer,
      sale_date: record.sale_date ? dayjs(record.sale_date) : null,
      sale_lunar: record.sale_lunar || '',
      sale_solar_term: record.sale_solar_term || '',
      status: record.status,
      note: record.note,
      sale_photo: [],
    })
    setItems(
      (record.items || []).map((item) => ({
        product: item.product,
        product_name: item.product_name,
        quantity: item.quantity,
        unit_price: Number(item.unit_price),
        subtotal: Number(item.subtotal),
      }))
    )
    itemForm.resetFields()
    setIsModalOpen(true)
  }

  const handleSaleDateChange = async (dateValue) => {
    if (!dateValue) {
      form.setFieldsValue({
        sale_lunar: '',
        sale_solar_term: '',
      })
      return
    }

    try {
      const response = await calendarService.getByDate(dateValue.format('YYYY-MM-DD'))
      form.setFieldsValue({
        sale_lunar: response.data.lunar_date || '',
        sale_solar_term: response.data.solar_term || '',
      })
    } catch (error) {
      form.setFieldsValue({
        sale_lunar: '',
        sale_solar_term: '',
      })
      message.error('日期換算失敗')
    }
  }

  const handleDelete = async (id) => {
    Modal.confirm({
      title: '確認刪除',
      content: '確認刪除此銷售訂單嗎？',
      onOk: async () => {
        try {
          await saleService.delete(id)
          message.success('刪除成功')
          fetchData()
        } catch (error) {
          message.error('刪除失敗')
        }
      },
    })
  }

  const addItem = (values) => {
    const product = products.find((p) => p.id === values.product)
    if (!product) {
      message.error('找不到所選商品')
      return
    }

    const quantity = Number(values.quantity || 1)
    const unitPrice = Number(product.unit_price || 0)
    const subtotal = quantity * unitPrice

    const existingIndex = items.findIndex((item) => item.product === product.id)
    if (existingIndex >= 0) {
      const next = [...items]
      const mergedQty = next[existingIndex].quantity + quantity
      next[existingIndex] = {
        ...next[existingIndex],
        quantity: mergedQty,
        subtotal: mergedQty * unitPrice,
      }
      setItems(next)
    } else {
      setItems([
        ...items,
        {
          product: product.id,
          product_name: product.name,
          quantity,
          unit_price: unitPrice,
          subtotal,
        },
      ])
    }

    itemForm.resetFields()
  }

  const removeItem = (productId) => {
    setItems(items.filter((item) => item.product !== productId))
  }

  const totalAmount = items.reduce((sum, item) => sum + Number(item.subtotal || 0), 0)

  const onFinish = async (values) => {
    try {
      if (!items.length) {
        message.warning('請先新增至少一筆商品項目')
        return
      }

      const payload = {
        customer: values.customer,
        sale_date: values.sale_date ? values.sale_date.format('YYYY-MM-DD') : undefined,
        status: values.status,
        note: values.note,
        items: items.map((item) => ({
          product: item.product,
          quantity: item.quantity,
          unit_price: item.unit_price,
        })),
      }

      const photoFile = values.sale_photo?.[0]?.originFileObj
      const requestPayload = photoFile
        ? (() => {
            const fd = new FormData()
            fd.append('customer', payload.customer)
            if (payload.sale_date) {
              fd.append('sale_date', payload.sale_date)
            }
            fd.append('status', payload.status)
            fd.append('note', payload.note || '')
            fd.append('items', JSON.stringify(payload.items))
            fd.append('sale_photo', photoFile)
            return fd
          })()
        : payload

      if (editingId) {
        await saleService.update(editingId, requestPayload)
        message.success('更新成功')
      } else {
        await saleService.create(requestPayload)
        message.success('新增成功')
      }

      setIsModalOpen(false)
      form.resetFields()
      itemForm.resetFields()
      setItems([])
      fetchData()
    } catch (error) {
      message.error(editingId ? '更新失敗' : '新增失敗')
    }
  }

  const columns = [
    {
      title: '照片',
      dataIndex: 'sale_photo',
      key: 'sale_photo',
      width: 90,
      render: (url) => url ? <Image width={48} height={48} src={toMediaUrl(url)} style={{ objectFit: 'cover' }} /> : '-',
    },
    { title: '訂單編號', dataIndex: 'sale_no', key: 'sale_no', width: 120 },
    { title: '客戶', dataIndex: 'customer_name', key: 'customer_name', width: 120 },
    { title: '訂單日期', dataIndex: 'sale_date', key: 'sale_date', width: 120 },
    { title: '農曆', dataIndex: 'sale_lunar', key: 'sale_lunar', width: 150 },
    { title: '節氣', dataIndex: 'sale_solar_term', key: 'sale_solar_term', width: 100 },
    { title: '總金額', dataIndex: 'total_amount', key: 'total_amount', width: 120, render: (p) => `NT$${p}` },
    { title: '項目數', dataIndex: 'items', key: 'items_count', width: 80, render: (v) => (v || []).length },
    { 
      title: '狀態', 
      dataIndex: 'status', 
      key: 'status', 
      width: 80,
      render: (status) => {
        const statusMap = {
          'pending': '待處理',
          'processing': '處理中',
          'completed': '已完成',
          'cancelled': '已取消',
        }
        return statusMap[status] || status
      }
    },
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
          新增訂單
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
        title={editingId ? '編輯訂單' : '新增訂單'}
        open={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
        width={900}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item label="客戶" name="customer" rules={[{ required: true }]}>
            <Select
              placeholder="選擇客戶"
              options={customers.map((c) => ({ label: c.name, value: c.id }))}
            />
          </Form.Item>
          <Form.Item label="訂單日期" name="sale_date" rules={[{ required: true, message: '請選擇訂單日期' }]}>
            <DatePicker style={{ width: '100%' }} onChange={handleSaleDateChange} />
          </Form.Item>
          <Form.Item label="訂單農曆" name="sale_lunar">
            <Input readOnly />
          </Form.Item>
          <Form.Item label="訂單節氣" name="sale_solar_term">
            <Input readOnly />
          </Form.Item>
          <Form.Item label="狀態" name="status" initialValue="pending">
            <Select
              options={[
                { label: '待處理', value: 'pending' },
                { label: '處理中', value: 'processing' },
                { label: '已完成', value: 'completed' },
                { label: '已取消', value: 'cancelled' },
              ]}
            />
          </Form.Item>
          <Form.Item label="備註" name="note">
            <Input.TextArea />
          </Form.Item>
          <Form.Item
            label="照片"
            name="sale_photo"
            valuePropName="fileList"
            getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
          >
            <Upload beforeUpload={() => false} maxCount={1} listType="picture">
              <Button icon={<UploadOutlined />}>選擇照片</Button>
            </Upload>
          </Form.Item>
        </Form>

        <Divider orientation="left">商品項目</Divider>

        <Form form={itemForm} layout="inline" onFinish={addItem} style={{ marginBottom: 12 }}>
          <Form.Item name="product" rules={[{ required: true, message: '請選擇商品' }]}>
            <Select
              style={{ width: 280 }}
              placeholder="選擇商品"
              options={products.map((p) => ({
                label: `${p.product_no} - ${p.name} (NT$${p.unit_price})`,
                value: p.id,
              }))}
            />
          </Form.Item>
          <Form.Item name="quantity" initialValue={1} rules={[{ required: true, message: '數量必填' }]}>
            <InputNumber min={1} placeholder="數量" />
          </Form.Item>
          <Form.Item>
            <Button type="dashed" htmlType="submit" icon={<PlusOutlined />}>
              增加項目
            </Button>
          </Form.Item>
        </Form>

        <Table
          size="small"
          rowKey="product"
          pagination={false}
          dataSource={items}
          columns={[
            { title: '商品', dataIndex: 'product_name', key: 'product_name' },
            { title: '數量', dataIndex: 'quantity', key: 'quantity', width: 80 },
            {
              title: '單價',
              dataIndex: 'unit_price',
              key: 'unit_price',
              width: 120,
              render: (v) => `NT$${v}`,
            },
            {
              title: '小計',
              dataIndex: 'subtotal',
              key: 'subtotal',
              width: 120,
              render: (v) => `NT$${v}`,
            },
            {
              title: '操作',
              key: 'action',
              width: 100,
              render: (_, record) => (
                <Button type="text" danger icon={<DeleteOutlined />} onClick={() => removeItem(record.product)} />
              ),
            },
          ]}
        />

        <div style={{ marginTop: 12, textAlign: 'right' }}>
          <Text strong>訂單總額：NT${totalAmount.toFixed(2)}</Text>
        </div>
      </Modal>
    </Card>
  )
}
