import {
  Alert,
  Button,
  List,
  Modal,
  Form,
  InputNumber,
  Input,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  DownloadOutlined,
  RobotOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { stockApi } from '../../../api/admin/stock.api';
import { formatCurrency } from '../../../utils/formatCurrency';

const TAG_COLOR = {
  hot_restock: 'green',
  slow: 'red',
  low: 'orange',
  normal: 'default',
};

const TAG_LABEL = {
  hot_restock: 'Bán chạy / cần nhập',
  slow: 'Bán chậm',
  low: 'Sắp hết',
  normal: 'Ổn định',
};

export default function InventoryPage() {
  const qc = useQueryClient();
  const [adjustRow, setAdjustRow] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [form] = Form.useForm();

  const { data, isLoading } = useQuery({
    queryKey: ['stock-inventory'],
    queryFn: async () => (await stockApi.inventory({ limit: 100 })).data,
  });

  const { data: insights, isLoading: alertsLoading } = useQuery({
    queryKey: ['stock-alerts'],
    queryFn: async () => (await stockApi.inventoryAlerts({ days: 30 })).data,
  });

  const adjust = useMutation({
    mutationFn: (values) => stockApi.adjust(values),
    onSuccess: () => {
      message.success('Đã điều chỉnh tồn kho');
      setAdjustRow(null);
      qc.invalidateQueries({ queryKey: ['stock-inventory'] });
      qc.invalidateQueries({ queryKey: ['stock-alerts'] });
    },
    onError: (e) => message.error(e.message),
  });

  const exportExcel = useMutation({
    mutationFn: () => stockApi.exportInventory(),
    onSuccess: () => message.success('Đã tải Excel tồn kho'),
    onError: (e) => message.error(e.message),
  });

  const aiSuggest = useMutation({
    mutationFn: () => stockApi.aiSuggestImport({ days: 30 }),
    onSuccess: (res) => {
      setAiResult(res.data);
      message.success(
        res.data.receipt
          ? `AI đã tạo phiếu chờ duyệt ${res.data.receipt.code}`
          : 'AI phân tích xong (không có mặt hàng cần nhập)',
      );
      qc.invalidateQueries({ queryKey: ['stock-receipts'] });
      qc.invalidateQueries({ queryKey: ['stock-alerts'] });
    },
    onError: (e) => message.error(e.message),
  });

  const slowAlerts = (insights?.alerts || []).filter((a) => a.tag === 'slow');
  const restockAlerts = (insights?.alerts || []).filter(
    (a) => a.tag === 'hot_restock' || a.tag === 'low',
  );
  const tagById = Object.fromEntries((insights?.items || []).map((i) => [i.productId, i]));

  return (
    <div>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }} wrap>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Tồn kho
        </Typography.Title>
        <Space wrap>
          <Button
            icon={<DownloadOutlined />}
            loading={exportExcel.isPending}
            onClick={() => exportExcel.mutate()}
          >
            Xuất Excel toàn bộ tồn
          </Button>
          <Button
            type="primary"
            icon={<RobotOutlined />}
            loading={aiSuggest.isPending}
            onClick={() => aiSuggest.mutate()}
          >
            AI đề xuất nhập hàng
          </Button>
        </Space>
      </Space>

      {slowAlerts.length > 0 && (
        <Alert
          type="warning"
          showIcon
          icon={<WarningOutlined />}
          style={{ marginBottom: 12 }}
          message={`${slowAlerts.length} mặt hàng bán chậm / không chạy`}
          description={
            <List
              size="small"
              dataSource={slowAlerts.slice(0, 8)}
              renderItem={(a) => (
                <List.Item style={{ padding: '4px 0' }}>{a.message}</List.Item>
              )}
            />
          }
        />
      )}

      {restockAlerts.length > 0 && (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          message={`${restockAlerts.length} mặt hàng bán chạy hoặc sắp hết — nên nhập thêm`}
          description={
            <List
              size="small"
              dataSource={restockAlerts.slice(0, 8)}
              renderItem={(a) => (
                <List.Item style={{ padding: '4px 0' }}>{a.message}</List.Item>
              )}
            />
          }
        />
      )}

      {aiResult && (
        <Alert
          type="success"
          showIcon
          closable
          onClose={() => setAiResult(null)}
          style={{ marginBottom: 16 }}
          message={aiResult.summary || 'Kết quả AI'}
          description={
            <div>
              {aiResult.receipt && (
                <div style={{ marginBottom: 8 }}>
                  Phiếu nháp:{' '}
                  <Link to="/admin/stock/receipts">
                    <strong>{aiResult.receipt.code}</strong>
                  </Link>{' '}
                  (chờ admin duyệt để cộng tồn)
                </div>
              )}
              {aiResult.slowWarnings?.length > 0 && (
                <div>
                  Cảnh báo bán chậm:
                  <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                    {aiResult.slowWarnings.slice(0, 6).map((w) => (
                      <li key={w.productId}>{w.message}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          }
        />
      )}

      <Table
        rowKey="id"
        loading={isLoading || alertsLoading}
        dataSource={data?.items || []}
        columns={[
          { title: 'SKU', dataIndex: 'sku', width: 100 },
          { title: 'Sản phẩm', dataIndex: 'name' },
          {
            title: 'Tồn',
            dataIndex: 'stockQuantity',
            render: (v, row) => (
              <Space>
                {v}
                {row.isLow && <Tag color="orange">Sắp hết</Tag>}
              </Space>
            ),
          },
          {
            title: 'Bán 30 ngày',
            width: 110,
            render: (_, row) => tagById[row.id]?.soldPeriod ?? '—',
          },
          {
            title: 'Gợi ý nhập',
            width: 100,
            render: (_, row) => tagById[row.id]?.suggestQty || 0,
          },
          {
            title: 'AI',
            width: 140,
            render: (_, row) => {
              const tag = tagById[row.id]?.tag || 'normal';
              return <Tag color={TAG_COLOR[tag]}>{TAG_LABEL[tag]}</Tag>;
            },
          },
          { title: 'Ngưỡng', dataIndex: 'lowStockThreshold', width: 90 },
          {
            title: 'Giá vốn',
            dataIndex: 'costPrice',
            render: formatCurrency,
          },
          {
            title: 'Giá trị tồn',
            dataIndex: 'stockValue',
            render: formatCurrency,
          },
          {
            title: '',
            render: (_, row) => (
              <Button
                size="small"
                onClick={() => {
                  setAdjustRow(row);
                  form.setFieldsValue({
                    productId: row.id,
                    actualQuantity: row.stockQuantity,
                    note: '',
                  });
                }}
              >
                Điều chỉnh
              </Button>
            ),
          },
        ]}
      />

      <Modal
        title={`Điều chỉnh: ${adjustRow?.name || ''}`}
        open={Boolean(adjustRow)}
        onCancel={() => setAdjustRow(null)}
        onOk={() => form.submit()}
        confirmLoading={adjust.isPending}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={(v) => adjust.mutate(v)}>
          <Form.Item name="productId" hidden>
            <InputNumber />
          </Form.Item>
          <Form.Item
            name="actualQuantity"
            label="Số lượng thực tế"
            rules={[{ required: true }]}
          >
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="note" label="Lý do" rules={[{ required: true }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
