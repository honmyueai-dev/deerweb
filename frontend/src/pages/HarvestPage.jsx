import React, { useState, useEffect } from 'react'
import { Table, Button, Modal, Form, Input, Select, InputNumber, DatePicker, Space, message, Card, Upload, Image } from 'antd'
import { PlusOutlined, DeleteOutlined, EditOutlined, UploadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { harvestService, deerService, customerService, calendarService } from '../services'
import { toApiList, toMediaUrl } from '../services/utils'

const LIANG_PER_JIN = 16

function formatNumber(value) {
  const numericValue = Number(value || 0)
  return Number.isInteger(numericValue) ? `${numericValue}` : `${numericValue.toFixed(2)}`.replace(/\.00$/, '').replace(/(\.\d*[1-9])0+$/, '$1')
}

function toWeightParts(quantity, unit) {
  const totalLiang = Number(quantity || 0)
  if (unit !== '兩') {
    return { jin: 0, liang: totalLiang, totalLiang }
  }

  const jin = Math.floor(totalLiang / LIANG_PER_JIN)
  const liang = Number((totalLiang - jin * LIANG_PER_JIN).toFixed(2))
  return { jin, liang, totalLiang }
}

function formatWeight(quantity, unit) {
  if (unit !== '兩') {
    return `${formatNumber(quantity)} ${unit}`
  }

  const { jin, liang, totalLiang } = toWeightParts(quantity, unit)
  return `${jin}斤${formatNumber(liang)}兩 (${formatNumber(totalLiang)}兩)`
}

export default function HarvestPage() {
  const [data, setData] = useState([])
  const [deers, setDeers] = useState([])
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form] = Form.useForm()

  useEffect(() => {
    fetchData()
    fetchDeers()
    fetchCustomers()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await harvestService.getAll()
      setData(toApiList(response.data))
    } catch (error) {
      message.error('獲取採收記錄失敗')
    } finally {
      setLoading(false)
    }
  }

  const fetchDeers = async () => {
    try {
      const response = await deerService.getAll()
      setDeers(toApiList(response.data))
    } catch (error) {
      message.error('獲取鹿隻資料失敗')
    }
  }

  const fetchCustomers = async () => {
    try {
      const response = await customerService.getAll()
      setCustomers(toApiList(response.data))
    } catch (error) {
      message.error('獲取客戶資料失敗')
    }
  }

  const handleAdd = () => {
    setEditingId(null)
    form.resetFields()
    form.setFieldsValue({
      harvest_lunar: '',
      harvest_solar_term: '',
      customer_phone: '',
      customer_address: '',
      weight_jin: 0,
      weight_liang: 0,
      total_liang: '0',
    })
    setIsModalOpen(true)
  }

  const handleEdit = (record) => {
    const weightParts = toWeightParts(record.quantity, record.unit)

    setEditingId(record.id)
    form.setFieldsValue({
      ...record,
      harvest_date: record.harvest_date ? dayjs(record.harvest_date) : null,
      harvest_lunar: record.harvest_lunar || '',
      harvest_solar_term: record.harvest_solar_term || '',
      customer: record.customer || undefined,
      customer_phone: record.customer_phone || '',
      customer_address: record.customer_address || '',
      weight_jin: weightParts.jin,
      weight_liang: weightParts.liang,
      total_liang: formatNumber(weightParts.totalLiang),
      unit_price: Number(record.unit_price),
      harvest_photo: [],
    })
    setIsModalOpen(true)
  }

  const updateTotalLiang = (nextJin, nextLiang) => {
    const jin = Number(nextJin || 0)
    const liang = Number(nextLiang || 0)
    const totalLiang = jin * LIANG_PER_JIN + liang
    form.setFieldValue('total_liang', formatNumber(totalLiang))
  }

  const handleCustomerChange = (customerId) => {
    const customer = customers.find((item) => item.id === customerId)
    form.setFieldsValue({
      customer_phone: customer?.phone || '',
      customer_address: customer?.address || '',
    })
  }

  const handleHarvestDateChange = async (dateValue) => {
    if (!dateValue) {
      form.setFieldsValue({
        harvest_lunar: '',
        harvest_solar_term: '',
      })
      return
    }

    try {
      const response = await calendarService.getByDate(dateValue.format('YYYY-MM-DD'))
      form.setFieldsValue({
        harvest_lunar: response.data.lunar_date || '',
        harvest_solar_term: response.data.solar_term || '',
      })
    } catch (error) {
      form.setFieldsValue({
        harvest_lunar: '',
        harvest_solar_term: '',
      })
      message.error('日期換算失敗')
    }
  }

  const handleDelete = async (id) => {
    Modal.confirm({
      title: '確認刪除',
      content: '確認刪除此採收記錄嗎？',
      okText: '確認',
      cancelText: '取消',
      onOk: async () => {
        try {
          await harvestService.delete(id)
          message.success('刪除成功')
          fetchData()
        } catch (error) {
          message.error('刪除失敗')
        }
      },
    })
  }

  const onFinish = async (values) => {
    const totalLiang = Number(values.weight_jin || 0) * LIANG_PER_JIN + Number(values.weight_liang || 0)

    const payload = new FormData()
    payload.append('deer', values.deer)
    payload.append('customer', values.customer)
    payload.append('item_type', values.item_type || 'antler')
    payload.append('quantity', totalLiang)
    payload.append('unit', '兩')
    payload.append('unit_price', values.unit_price ?? 0)
    payload.append('note', values.note || '')
    if (values.harvest_date) {
      payload.append('harvest_date', values.harvest_date.format('YYYY-MM-DD'))
    }

    const photoFile = values.harvest_photo?.[0]?.originFileObj
    if (photoFile) {
      payload.append('harvest_photo', photoFile)
    }

    try {
      if (editingId) {
        await harvestService.update(editingId, payload)
        message.success('更新成功')
      } else {
        await harvestService.create(payload)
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
      dataIndex: 'harvest_photo',
      key: 'harvest_photo',
      width: 90,
      render: (url) => url ? <Image width={48} height={48} src={toMediaUrl(url)} style={{ objectFit: 'cover' }} /> : '-',
    },
    { title: '採收日期', dataIndex: 'harvest_date', key: 'harvest_date', width: 120 },
    { title: '農曆', dataIndex: 'harvest_lunar', key: 'harvest_lunar', width: 150 },
    { title: '節氣', dataIndex: 'harvest_solar_term', key: 'harvest_solar_term', width: 100 },
    { title: '鹿編號', dataIndex: 'deer_no', key: 'deer_no', width: 120 },
    { title: '鹿名', dataIndex: 'deer_name', key: 'deer_name', width: 120 },
    { title: '採收客戶', dataIndex: 'customer_name', key: 'customer_name', width: 140 },
    { title: '聯絡電話', dataIndex: 'customer_phone', key: 'customer_phone', width: 120 },
    { title: '地址', dataIndex: 'customer_address', key: 'customer_address', width: 220 },
    { title: '採收項目', dataIndex: 'item_type_display', key: 'item_type_display', width: 100 },
    { title: '重量', dataIndex: 'quantity', key: 'quantity', width: 180, render: (v, r) => formatWeight(v, r.unit) },
    { title: '每兩單價', dataIndex: 'unit_price', key: 'unit_price', width: 100, render: (v) => `NT$${v}` },
    { title: '總金額', dataIndex: 'total_amount', key: 'total_amount', width: 120, render: (v) => `NT$${v}` },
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
          新增採收記錄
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
        title={editingId ? '編輯採收記錄' : '新增採收記錄'}
        open={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item label="採收日期" name="harvest_date" rules={[{ required: true, message: '請選擇採收日期' }]}>
            <DatePicker style={{ width: '100%' }} onChange={handleHarvestDateChange} />
          </Form.Item>
          <Form.Item label="採收農曆" name="harvest_lunar">
            <Input readOnly />
          </Form.Item>
          <Form.Item label="採收節氣" name="harvest_solar_term">
            <Input readOnly />
          </Form.Item>
          <Form.Item label="鹿隻" name="deer" rules={[{ required: true, message: '請選擇鹿隻' }]}>
            <Select
              placeholder="選擇鹿隻"
              options={deers.map((d) => ({ label: `${d.deer_no} - ${d.name || '未命名'}`, value: d.id }))}
            />
          </Form.Item>
          <Form.Item label="採收客戶" name="customer" rules={[{ required: true, message: '請選擇採收客戶' }]}>
            <Select
              placeholder="選擇採收客戶"
              options={customers.map((customer) => ({ label: `${customer.name}${customer.phone ? ` (${customer.phone})` : ''}`, value: customer.id }))}
              onChange={handleCustomerChange}
            />
          </Form.Item>
          <Form.Item label="客戶電話" name="customer_phone">
            <Input readOnly />
          </Form.Item>
          <Form.Item label="客戶地址" name="customer_address">
            <Input.TextArea readOnly rows={2} />
          </Form.Item>
          <Form.Item label="採收項目" name="item_type" initialValue="antler" rules={[{ required: true }]}>
            <Select
              options={[
                { label: '鹿茸', value: 'antler' },
                { label: '鹿血', value: 'blood' },
                { label: '鹿乳', value: 'milk' },
                { label: '其他', value: 'other' },
              ]}
            />
          </Form.Item>
          <Form.Item label="重量（斤）" name="weight_jin">
            <InputNumber
              min={0}
              step={1}
              precision={0}
              style={{ width: '100%' }}
              onChange={(value) => {
                form.setFieldValue('weight_jin', value ?? 0)
                updateTotalLiang(value ?? 0, form.getFieldValue('weight_liang'))
              }}
            />
          </Form.Item>
          <Form.Item label="重量（兩）" name="weight_liang" rules={[{ required: true, message: '請輸入兩數' }]}>
            <InputNumber
              min={0}
              max={15.99}
              step={0.1}
              style={{ width: '100%' }}
              onChange={(value) => {
                form.setFieldValue('weight_liang', value ?? 0)
                updateTotalLiang(form.getFieldValue('weight_jin'), value ?? 0)
              }}
            />
          </Form.Item>
          <Form.Item label="總兩數" name="total_liang">
            <Input readOnly suffix="兩" />
          </Form.Item>
          <Form.Item label="每兩單價" name="unit_price" rules={[{ required: true, message: '請輸入單價' }]}>
            <InputNumber min={0} step={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="備註" name="note">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item
            label="照片"
            name="harvest_photo"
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
