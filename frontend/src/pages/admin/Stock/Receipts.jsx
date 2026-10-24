import {
  Button,
  Card,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { stockApi } from '../../../api/admin/stock.api';
import { adminProductApi } from '../../../api/product.api';
import { formatCurrency } from '../../../utils/formatCurrency';

const STATUS_MAP = {
  draft: { color: 'gold', label: 'Chờ duyệt' },
  approved: { color: 'green', label: 'Đã nhập' },
  rejected: { color: 'red', label: 'Từ chối' },
};

export default function ReceiptsPage() {
  const [showForm, setShowForm] = useState(false);
  const [form] = Form.useForm();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['stock-receipts'],
    queryFn: async () => (await stockApi.receipts({ limit: 50 })).data,
  });

  const { data: products } = useQuery({
    queryKey: ['admin-products-options'],
    queryFn: async () => (await adminProductApi.list({ limit: 100 })).data.items,
  });

  const { data: suppliers } = useQuery({
    queryKey: ['suppliers'],
    queryFn: async () => (await stockApi.suppliers()).data,
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['stock-receipts'] });
    qc.invalidateQueries({ queryKey: ['stock-inventory'] });
    qc.invalidateQueries({ queryKey: ['stock-alerts'] });
  };

  const create = useMutation({
    mutationFn: (values) => stockApi.createReceipt(values),
    onSuccess: () => {
      message.success('Đã tạo phiếu nhập');
      setShowForm(false);
      form.resetFields();
      invalidate();
    },
    onError: (e) => message.error(e.message),
  });

  const approve = useMutation({
    mutationFn: (id) => stockApi.approveReceipt(id),
    onSuccess: () => {
      message.success('Đã duyệt — tồn kho đã cộng');
      invalidate();
    },
    onError: (e) => message.error(e.message),
  });

  const reject = useMutation({
    mutationFn: (id) => stockApi.rejectReceipt(id),
    onSuccess: () => {
      message.success('Đã từ chối phiếu');
      invalidate();
    },
    onError: (e) => message.error(e.message),
  });

  const createSupplier = useMutation({
    mutationFn: (name) => stockApi.createSupplier({ name }),
    onSuccess: () => {
      message.success('Đã thêm nhà cung cấp');
      qc.invalidateQueries({ queryKey: ['suppliers'] });
    },
  });

  return (
    <div>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Phiếu nhập kho
        </Typography.Title>
        <Button type="primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Ẩn form' : 'Tạo phiếu nhập'}
        </Button>
      </Space>

      {showForm && (
        <Card style={{ marginBottom: 24 }}>
          <Form
            form={form}
            layout="vertical"
            initialValues={{ items: [{ quantity: 1, unitCost: 0 }] }}
            onFinish={(values) => create.mutate(values)}
          >
            <Form.Item name="supplierId" label="Nhà cung cấp">
              <Select
                allowClear
                options={(suppliers || []).map((s) => ({ value: s.id, label: s.name }))}
                dropdownRender={(menu) => (
                  <>
                    {menu}
                    <Button
                      type="link"
                      onClick={() => {
                        const name = window.prompt('Tên nhà cung cấp');
                        if (name) createSupplier.mutate(name);
                      }}
                    >
                      + Thêm nhà cung cấp
                    </Button>
                  </>
                )}
              />
            </Form.Item>
            <Form.List name="items">
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field) => (
                    <Space key={field.key} align="baseline" wrap>
                      <Form.Item
                        {...field}
                        name={[field.name, 'productId']}
                        rules={[{ required: true, message: 'Chọn SP' }]}
                      >
                        <Select
                          placeholder="Sản phẩm"
                          style={{ width: 280 }}
                          options={(products || []).map((p) => ({
                            value: p.id,
                            label: p.name,
                          }))}
                        />
                      </Form.Item>
                      <Form.Item
                        {...field}
                        name={[field.name, 'quantity']}
                        rules={[{ required: true }]}
                      >
                        <InputNumber min={1} placeholder="SL" />
                      </Form.Item>
                      <Form.Item
                        {...field}
                        name={[field.name, 'unitCost']}
                        rules={[{ required: true }]}
                      >
                        <InputNumber min={0} placeholder="Giá nhập" style={{ width: 140 }} />
                      </Form.Item>
                      <Button danger type="link" onClick={() => remove(field.name)}>
                        Xóa
                      </Button>
                    </Space>
                  ))}
                  <Button type="dashed" onClick={() => add()} block>
                    Thêm dòng
                  </Button>
                </>
              )}
            </Form.List>
            <Form.Item name="note" label="Ghi chú" style={{ marginTop: 16 }}>
              <Input.TextArea rows={2} />
            </Form.Item>
            <Button type="primary" htmlType="submit" loading={create.isPending}>
              Lưu phiếu nhập
            </Button>
          </Form>
        </Card>
      )}

      <Table
        rowKey="id"
        loading={isLoading}
        dataSource={data?.items || []}
        columns={[
          { title: 'Mã', dataIndex: 'code' },
          {
            title: 'Nguồn',
            dataIndex: 'source',
            width: 90,
            render: (v) =>
              v === 'ai' ? <Tag color="purple">AI</Tag> : <Tag>Thủ công</Tag>,
          },
          {
            title: 'Trạng thái',
            dataIndex: 'status',
            width: 120,
            render: (s) => {
              const m = STATUS_MAP[s] || STATUS_MAP.approved;
              return <Tag color={m.color}>{m.label}</Tag>;
            },
          },
          {
            title: 'NCC',
            dataIndex: ['supplier', 'name'],
            render: (v) => v || '—',
          },
          {
            title: 'Tổng tiền',
            dataIndex: 'totalAmount',
            render: formatCurrency,
          },
          {
            title: 'Ngày',
            dataIndex: 'createdAt',
            render: (v) => new Date(v).toLocaleString('vi-VN'),
          },
          {
            title: 'Số dòng',
            render: (_, row) => row.items?.length || 0,
          },
          {
            title: 'Duyệt',
            width: 180,
            render: (_, row) =>
              row.status === 'draft' ? (
                <Space>
                  <Button
                    type="primary"
                    size="small"
                    loading={approve.isPending}
                    onClick={() => approve.mutate(row.id)}
                  >
                    Duyệt nhập
                  </Button>
                  <Popconfirm
                    title="Từ chối phiếu AI này?"
                    onConfirm={() => reject.mutate(row.id)}
                  >
                    <Button size="small" danger loading={reject.isPending}>
                      Từ chối
                    </Button>
                  </Popconfirm>
                </Space>
              ) : (
                '—'
              ),
          },
        ]}
        expandable={{
          expandedRowRender: (row) => (
            <div>
              {row.aiSummary && (
                <Typography.Paragraph type="secondary">
                  AI: {row.aiSummary}
                </Typography.Paragraph>
              )}
              {row.note && (
                <Typography.Paragraph type="secondary">Ghi chú: {row.note}</Typography.Paragraph>
              )}
              <ul>
                {row.items?.map((i) => (
                  <li key={i.id}>
                    {i.product?.name} × {i.quantity} · {formatCurrency(i.unitCost)}
                  </li>
                ))}
              </ul>
            </div>
          ),
        }}
      />
    </div>
  );
}
