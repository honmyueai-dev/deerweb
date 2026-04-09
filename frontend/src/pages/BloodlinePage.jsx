import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Card, Input, InputNumber, Button, Space, message, Empty, Tree, Tag, Divider, Alert } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import mermaid from 'mermaid'
import { deerService } from '../services'

function nodeTitle(node) {
  const deer = node.deer || {}
  const relationMap = {
    father: '父系',
    mother: '母系',
    'father/mother': '父母系',
    unknown: '未知關係',
  }
  const relationText = relationMap[node.relation] || node.relation || '根節點'
  const nameText = deer.name ? `${deer.deer_no} (${deer.name})` : deer.deer_no

  return (
    <Space size={6} wrap>
      <Tag color="brown">第 {node.depth || 0} 代</Tag>
      <Tag color="gold">{relationText}</Tag>
      <span>{nameText}</span>
      {deer.cycle ? <Tag color="red">循環</Tag> : null}
      {deer.missing ? <Tag color="default">未建檔</Tag> : null}
    </Space>
  )
}

function toTreeData(nodes, prefix = 'node') {
  return (nodes || []).map((item, index) => {
    const key = `${prefix}-${index}-${item.deer?.deer_no || 'unknown'}`
    return {
      key,
      title: nodeTitle(item),
      children: toTreeData(item.children || [], key),
    }
  })
}

function escapeLabel(text) {
  return String(text || '').replace(/"/g, '\\"')
}

function buildGraphDefinition(result) {
  if (!result?.root) {
    return ''
  }

  const lines = ['flowchart TD']
  const nodeClassLines = []
  const addedNodes = new Set()

  const relationMap = {
    father: '父系',
    mother: '母系',
    'father/mother': '父母系',
    unknown: '未知關係',
  }

  const addNode = (nodeId, deer, role) => {
    if (!addedNodes.has(nodeId)) {
      const deerNo = deer?.deer_no || '未建檔'
      const deerName = deer?.name ? `\\n${deer.name}` : ''
      lines.push(`  ${nodeId}["${escapeLabel(deerNo + deerName)}"]`)
      addedNodes.add(nodeId)
    }

    let className = role
    if (deer?.cycle) {
      className = 'cycle'
    }
    if (deer?.missing) {
      className = 'missing'
    }
    nodeClassLines.push(`  class ${nodeId} ${className}`)
  }

  const rootId = `root_${String(result.root.deer_no || 'root').replace(/[^a-zA-Z0-9_]/g, '_')}`
  addNode(rootId, result.root, 'root')

  const walkAncestors = (nodes, childId, path) => {
    ;(nodes || []).forEach((node, index) => {
      const currentId = `a_${path}_${index}_${String(node.deer?.deer_no || 'unknown').replace(/[^a-zA-Z0-9_]/g, '_')}`
      addNode(currentId, node.deer, 'ancestor')
      const relationText = relationMap[node.relation] || node.relation || '上代'
      lines.push(`  ${currentId} -->|${escapeLabel(relationText)}| ${childId}`)
      walkAncestors(node.children || [], currentId, `${path}_${index}`)
    })
  }

  const walkDescendants = (nodes, parentId, path) => {
    ;(nodes || []).forEach((node, index) => {
      const currentId = `d_${path}_${index}_${String(node.deer?.deer_no || 'unknown').replace(/[^a-zA-Z0-9_]/g, '_')}`
      addNode(currentId, node.deer, 'descendant')
      const relationText = relationMap[node.relation] || node.relation || '下代'
      lines.push(`  ${parentId} -->|${escapeLabel(relationText)}| ${currentId}`)
      walkDescendants(node.children || [], currentId, `${path}_${index}`)
    })
  }

  walkAncestors(result.ancestors || [], rootId, 'root')
  walkDescendants(result.descendants || [], rootId, 'root')

  lines.push('  classDef root fill:#ffe0b2,stroke:#c97a2b,stroke-width:2px,color:#5d3b23')
  lines.push('  classDef ancestor fill:#e8f5e9,stroke:#4f8a54,stroke-width:1px,color:#1f4a2a')
  lines.push('  classDef descendant fill:#e3f2fd,stroke:#3f78a8,stroke-width:1px,color:#204868')
  lines.push('  classDef missing fill:#f5f5f5,stroke:#9e9e9e,stroke-dasharray:5 3,color:#616161')
  lines.push('  classDef cycle fill:#ffebee,stroke:#b71c1c,stroke-width:2px,color:#7f0000')

  return [...lines, ...nodeClassLines].join('\n')
}

export default function BloodlinePage() {
  const [deerNo, setDeerNo] = useState('')
  const [maxDepth, setMaxDepth] = useState(5)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [graphError, setGraphError] = useState('')
  const graphRef = useRef(null)

  const ancestorTreeData = useMemo(() => toTreeData(result?.ancestors || [], 'ancestor'), [result])
  const descendantTreeData = useMemo(() => toTreeData(result?.descendants || [], 'descendant'), [result])
  const graphDefinition = useMemo(() => buildGraphDefinition(result), [result])

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'default',
      flowchart: { htmlLabels: false, curve: 'basis' },
    })
  }, [])

  useEffect(() => {
    if (!graphRef.current) {
      return
    }

    if (!graphDefinition) {
      graphRef.current.innerHTML = ''
      setGraphError('')
      return
    }

    const renderId = `bloodline_graph_${Date.now()}`
    mermaid
      .render(renderId, graphDefinition)
      .then(({ svg }) => {
        if (!graphRef.current) {
          return
        }
        graphRef.current.innerHTML = svg
        setGraphError('')
      })
      .catch(() => {
        if (!graphRef.current) {
          return
        }
        graphRef.current.innerHTML = ''
        setGraphError('關係圖生成失敗，請確認資料後重試。')
      })
  }, [graphDefinition])

  const runQuery = async () => {
    const target = deerNo.trim()
    if (!target) {
      message.warning('請輸入鹿隻編號')
      return
    }

    setLoading(true)
    try {
      const response = await deerService.bloodlineQuery(target, maxDepth)
      setResult(response.data)
      setGraphError('')
      if (!(response.data.ancestors?.length || response.data.descendants?.length)) {
        message.info('查無多層血統資料，僅顯示根節點')
      }
    } catch (error) {
      setResult(null)
      setGraphError('')
      message.error(error?.response?.data?.detail || '血統查詢失敗')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card title="血統查詢">
      <Space wrap style={{ marginBottom: 16 }}>
        <Input
          style={{ width: 260 }}
          placeholder="輸入鹿隻編號，例如 DEER001"
          value={deerNo}
          onChange={(e) => setDeerNo(e.target.value)}
          onPressEnter={runQuery}
        />
        <span>代數</span>
        <InputNumber
          min={1}
          max={10}
          value={maxDepth}
          onChange={(value) => setMaxDepth(value || 5)}
        />
        <Button type="primary" icon={<SearchOutlined />} loading={loading} onClick={runQuery}>
          查詢血統
        </Button>
      </Space>

      {!result ? (
        <Empty description="請輸入鹿隻編號開始查詢" />
      ) : (
        <>
          <Card size="small" style={{ marginBottom: 16 }}>
            <Space wrap>
              <Tag color="green">查詢目標</Tag>
              <strong>{result.root?.deer_no || '-'}</strong>
              <span>{result.root?.name || ''}</span>
              <Tag>{result.root?.gender === 'M' ? '公鹿' : result.root?.gender === 'F' ? '母鹿' : '-'}</Tag>
              <span>{result.root?.farm_name || ''}</span>
            </Space>
          </Card>

          <Divider orientation="left">圖形化關係圖</Divider>
          {graphError ? <Alert type="warning" message={graphError} showIcon style={{ marginBottom: 12 }} /> : null}
          <Card size="small" style={{ marginBottom: 16, overflowX: 'auto' }}>
            <div ref={graphRef} style={{ minWidth: 720 }} />
          </Card>

          <Divider orientation="left">上一代（祖先）</Divider>
          {ancestorTreeData.length ? <Tree defaultExpandAll treeData={ancestorTreeData} /> : <Empty description="無上一代資料" />}

          <Divider orientation="left">下一代（後代）</Divider>
          {descendantTreeData.length ? <Tree defaultExpandAll treeData={descendantTreeData} /> : <Empty description="無下一代資料" />}
        </>
      )}
    </Card>
  )
}
