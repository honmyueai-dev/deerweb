import React, { useState, useEffect } from 'react'
import { Table, Button, Modal, Form, Input, Select, DatePicker, Space, message, Card, Upload, Image } from 'antd'
import { PlusOutlined, DeleteOutlined, EditOutlined, UploadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { deerService, calendarService } from '../services'
import { toApiList, toMediaUrl } from '../services/utils'

export default function DeerPage() {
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
      const response = await deerService.getAll()
      setData(toApiList(response.data))
    } catch (error) {
      message.error('獲取鹿隻列表失敗')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingId(null)
    form.resetFields()
    form.setFieldsValue({
      birth_lunar: '',
      birth_solar_term: '',
    })
    setIsModalOpen(true)
  }

  const handleEdit = (record) => {
    setEditingId(record.id)
    form.setFieldsValue({
      ...record,
      birth_date: record.birth_date ? dayjs(record.birth_date) : null,
      birth_lunar: record.birth_lunar || '',
      birth_solar_term: record.birth_solar_term || '',
      deer_photo: [],
    })
    setIsModalOpen(true)
  }

  const handleBirthDateChange = async (dateValue) => {
    if (!dateValue) {
      form.setFieldsValue({
        birth_lunar: '',
        birth_solar_term: '',
      })
      return
    }

    try {
      const response = await calendarService.getByDate(dateValue.format('YYYY-MM-DD'))
      form.setFieldsValue({
        birth_lunar: response.data.lunar_date || '',
        birth_solar_term: response.data.solar_term || '',
      })
    } catch (error) {
      form.setFieldsValue({
        birth_lunar: '',
        birth_solar_term: '',
      })
      message.error('日期換算失敗')
    }
  }

  const handleDelete = async (id) => {
    Modal.confirm({
      title: '確認刪除',
      content: '確認刪除此鹿隻記錄嗎？',
      okText: '確認',
      cancelText: '取消',
      onOk: async () => {
        try {
          await deerService.delete(id)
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
      payload.append('deer_no', values.deer_no || '')
      payload.append('name', values.name || '')
      payload.append('farm_name', values.farm_name || '')
      payload.append('gender', values.gender || 'M')
      payload.append('father_no', values.father_no || '')
      payload.append('mother_no', values.mother_no || '')
      payload.append('note', values.note || '')

      if (values.birth_date) {
        payload.append('birth_date', values.birth_date.format('YYYY-MM-DD'))
      }

      const photoFile = values.deer_photo?.[0]?.originFileObj
      if (photoFile) {
        payload.append('deer_photo', photoFile)
      }

      if (editingId) {
        await deerService.update(editingId, payload)
        message.success('更新成功')
      } else {
        await deerService.create(payload)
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
      dataIndex: 'deer_photo',
      key: 'deer_photo',
      width: 90,
      render: (url) => url ? <Image width={48} height={48} src={toMediaUrl(url)} style={{ objectFit: 'cover' }} /> : '-',
    },
    { title: '鹿編號', dataIndex: 'deer_no', key: 'deer_no', width: 100 },
    { title: '名稱', dataIndex: 'name', key: 'name', width: 100 },
    { title: '性別', dataIndex: 'gender', key: 'gender', width: 80, render: (h) => h === 'M' ? '公鹿' : '母鹿' },
    { title: '牧場', dataIndex: 'farm_name', key: 'farm_name', width: 120 },
    { title: '出生日期', dataIndex: 'birth_date', key: 'birth_date', width: 120 },
    { title: '農曆', dataIndex: 'birth_lunar', key: 'birth_lunar', width: 150 },
    { title: '節氣', dataIndex: 'birth_solar_term', key: 'birth_solar_term', width: 100 },
    { title: '年齡', dataIndex: 'age', key: 'age', width: 80 },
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
          新增鹿隻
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
        title={editingId ? '編輯鹿隻' : '新增鹿隻'}
        open={isModalOpen}
        onOk={() => form.submit()}
        onCancel={() => setIsModalOpen(false)}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
        >
          <Form.Item
            label="鹿編號"
            name="deer_no"
            rules={[{ required: true, message: '請輸入鹿編號' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item label="名稱" name="name">
            <Input />
          </Form.Item>

          <Form.Item label="性別" name="gender" initialValue="M">
            <Select
              options={[
                { label: '公鹿', value: 'M' },
                { label: '母鹿', value: 'F' },
              ]}
            />
          </Form.Item>

          <Form.Item label="牧場名稱" name="farm_name">
            <Input />
          </Form.Item>

          <Form.Item label="出生日期" name="birth_date">
            <DatePicker style={{ width: '100%' }} onChange={handleBirthDateChange} />
          </Form.Item>

          <Form.Item label="出生農曆" name="birth_lunar">
            <Input readOnly />
          </Form.Item>

          <Form.Item label="出生節氣" name="birth_solar_term">
            <Input readOnly />
          </Form.Item>

          <Form.Item label="父親編號" name="father_no">
            <Input />
          </Form.Item>

          <Form.Item label="母親編號" name="mother_no">
            <Input />
          </Form.Item>

          <Form.Item label="備註" name="note">
            <Input.TextArea />
          </Form.Item>

          <Form.Item
            label="照片"
            name="deer_photo"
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
