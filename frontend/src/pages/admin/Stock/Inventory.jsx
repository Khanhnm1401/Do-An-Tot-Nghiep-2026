import { Button, Modal, Form, InputNumber, Input, Space, Table, Tag, Typography, message } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { stockApi } from '../../../api/admin/stock.api';
import { formatCurrency } from '../../../utils/formatCurrency';

export default function InventoryPage() {
  const qc = useQueryClient();
  const [adjustRow, setAdjustRow] = useState(null);
  const [form] = Form.useForm();

  const { data, isLoading } = useQuery({
    queryKey: ['stock-inventory'],
    queryFn: async () => (await stockApi.inventory({ limit: 100 })).data,
  });

  const adjust = useMutation({
    mutationFn: (values) => stockApi.adjust(values),
    onSuccess: () => {
      message.success('Đã điều chỉnh tồn kho');
      setAdjustRow(null);
      qc.invalidateQueries({ queryKey: ['stock-inventory'] });
    },
    onError: (e) => message.error(e.message),
  });

  return (
    <div>
      <Typography.Title level={3}>Tồn kho</Typography.Title>
      <Table
        rowKey="id"
        loading={isLoading}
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
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={(values) => adjust.mutate(values)}
        >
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
