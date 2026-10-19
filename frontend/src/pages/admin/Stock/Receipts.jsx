import {
  Button,
  Card,
  Form,
  Input,
  InputNumber,
  Select,
  Space,
  Table,
  Typography,
  message,
} from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { stockApi } from '../../../api/admin/stock.api';
import { adminProductApi } from '../../../api/product.api';
import { formatCurrency } from '../../../utils/formatCurrency';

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

  const create = useMutation({
    mutationFn: (values) => stockApi.createReceipt(values),
    onSuccess: () => {
      message.success('Đã tạo phiếu nhập');
      setShowForm(false);
      form.resetFields();
      qc.invalidateQueries({ queryKey: ['stock-receipts'] });
      qc.invalidateQueries({ queryKey: ['stock-inventory'] });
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
        ]}
        expandable={{
          expandedRowRender: (row) => (
            <ul>
              {row.items?.map((i) => (
                <li key={i.id}>
                  {i.product?.name} × {i.quantity} · {formatCurrency(i.unitCost)}
                </li>
              ))}
            </ul>
          ),
        }}
      />
    </div>
  );
}
