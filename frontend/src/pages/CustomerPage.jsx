import React, { useState, useEffect } from 'react'
import { Table, Button, Modal, Form, Input, Select, Space, message, Card, Upload, Image } from 'antd'
import { PlusOutlined, DeleteOutlined, EditOutlined, UploadOutlined } from '@ant-design/icons'
import { customerService } from '../services'
import { toApiList, toMediaUrl } from '../services/utils'
import { TAIWAN_ADDRESS_OPTIONS, getDistrictOptions, buildTaiwanAddress, splitTaiwanAddress } from '../addressData'

export default function CustomerPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form] = Form.useForm()
  const [editingId, setEditingId] = useState(null)
  const [districtOptions, setDistrictOptions] = useState([])

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await customerService.getAll()
      setData(toApiList(response.data))
    } catch (error) {
      message.error('獲取客戶列表失敗')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingId(null)
    form.resetFields()
    setDistrictOptions([])
    setIsModalOpen(true)
  }

  const handleEdit = (record) => {
    const addressParts = splitTaiwanAddress(record.address)
    setDistrictOptions(getDistrictOptions(addressParts.city))
    setEditingId(record.id)
    form.setFieldsValue({
      ...record,
      city: addressParts.city,
      district: addressParts.district,
      address_detail: addressParts.detail,
      customer_photo: [],
    })
    setIsModalOpen(true)
  }

  const handleCityChange = (city) => {
    const nextDistrictOptions = getDistrictOptions(city)
    setDistrictOptions(nextDistrictOptions)
    form.setFieldsValue({ district: undefined })
  }

  const handleDelete = async (id) => {
    Modal.confirm({
      title: '確認刪除',
      content: '確認刪除此客戶嗎？',
      onOk: async () => {
        try {
          await customerService.delete(id)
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
      payload.append('name', values.name || '')
      payload.append('phone', values.phone || '')
      payload.append('email', values.email || '')
      payload.append('line_id', values.line_id || '')
      payload.append('address', buildTaiwanAddress(values.city, values.district, values.address_detail))
      payload.append('notice', values.notice || '')

      const photoFile = values.customer_photo?.[0]?.originFileObj
      if (photoFile) {
        payload.append('customer_photo', photoFile)
      }

      if (editingId) {
        await customerService.update(editingId, payload)
        message.success('更新成功')
      } else {
        await customerService.create(payload)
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
      dataIndex: 'customer_photo',
      key: 'customer_photo',
      width: 90,
      render: (url) => url ? <Image width={48} height={48} src={toMediaUrl(url)} style={{ objectFit: 'cover' }} /> : '-',
    },
    { title: '客戶名稱', dataIndex: 'name', key: 'name', width: 150 },
    { title: '聯絡電話', dataIndex: 'phone', key: 'phone', width: 120 },
    { title: 'Email', dataIndex: 'email', key: 'email', width: 200 },
    { title: 'LINE ID', dataIndex: 'line_id', key: 'line_id', width: 140 },
    { title: '地址', dataIndex: 'address', key: 'address', width: 200 },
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
          新增客戶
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
        title={editingId ? '編輯客戶' : '新增客戶'}
        open={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item label="客戶名稱" name="name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item label="聯絡電話" name="phone">
            <Input />
          </Form.Item>
          <Form.Item label="Email" name="email" rules={[{ type: 'email', message: 'Email 格式不正確' }]}>
            <Input placeholder="example@email.com" />
          </Form.Item>
          <Form.Item label="LINE ID" name="line_id">
            <Input placeholder="請輸入 LINE ID" />
          </Form.Item>
          <Form.Item label="縣市" name="city" rules={[{ required: true, message: '請選擇縣市' }]}>
            <Select
              placeholder="選擇縣市"
              options={TAIWAN_ADDRESS_OPTIONS.map((item) => ({ label: item.city, value: item.city }))}
              onChange={handleCityChange}
            />
          </Form.Item>
          <Form.Item label="鄉鎮市區" name="district" rules={[{ required: true, message: '請選擇鄉鎮市區' }]}>
            <Select
              placeholder="選擇鄉鎮市區"
              options={districtOptions.map((district) => ({ label: district, value: district }))}
            />
          </Form.Item>
          <Form.Item label="詳細地址" name="address_detail">
            <Input.TextArea rows={2} placeholder="輸入路名、門牌、樓層等資訊" />
          </Form.Item>
          <Form.Item label="備註" name="notice">
            <Input.TextArea />
          </Form.Item>
          <Form.Item
            label="照片"
            name="customer_photo"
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
