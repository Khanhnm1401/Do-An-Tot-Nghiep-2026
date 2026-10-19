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

const TYPE_LABEL = {
  sale: 'Xuất bán',
  damaged: 'Hủy / hỏng',
  return_supplier: 'Trả NCC',
};

export default function IssuesPage() {
  const [showForm, setShowForm] = useState(false);
  const [form] = Form.useForm();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['stock-issues'],
    queryFn: async () => (await stockApi.issues({ limit: 50 })).data,
  });

  const { data: products } = useQuery({
    queryKey: ['admin-products-options'],
    queryFn: async () => (await adminProductApi.list({ limit: 100 })).data.items,
  });

  const create = useMutation({
    mutationFn: (values) => stockApi.createIssue(values),
    onSuccess: () => {
      message.success('Đã tạo phiếu xuất');
      setShowForm(false);
      form.resetFields();
      qc.invalidateQueries({ queryKey: ['stock-issues'] });
      qc.invalidateQueries({ queryKey: ['stock-inventory'] });
    },
    onError: (e) => message.error(e.message),
  });

  return (
    <div>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Phiếu xuất kho
        </Typography.Title>
        <Button type="primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Ẩn form' : 'Tạo phiếu xuất'}
        </Button>
      </Space>

      {showForm && (
        <Card style={{ marginBottom: 24 }}>
          <Form
            form={form}
            layout="vertical"
            initialValues={{ type: 'damaged', items: [{ quantity: 1 }] }}
            onFinish={(values) => create.mutate(values)}
          >
            <Form.Item name="type" label="Loại xuất" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 'damaged', label: 'Hủy / hỏng' },
                  { value: 'return_supplier', label: 'Trả nhà cung cấp' },
                ]}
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
                        rules={[{ required: true }]}
                      >
                        <Select
                          style={{ width: 280 }}
                          placeholder="Sản phẩm"
                          options={(products || []).map((p) => ({
                            value: p.id,
                            label: `${p.name} (tồn ${p.stockQuantity})`,
                          }))}
                        />
                      </Form.Item>
                      <Form.Item
                        {...field}
                        name={[field.name, 'quantity']}
                        rules={[{ required: true }]}
                      >
                        <InputNumber min={1} />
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
              Lưu phiếu xuất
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
            title: 'Loại',
            dataIndex: 'type',
            render: (v) => TYPE_LABEL[v] || v,
          },
          {
            title: 'Ngày',
            dataIndex: 'createdAt',
            render: (v) => new Date(v).toLocaleString('vi-VN'),
          },
          { title: 'Ghi chú', dataIndex: 'note' },
        ]}
        expandable={{
          expandedRowRender: (row) => (
            <ul>
              {row.items?.map((i) => (
                <li key={i.id}>
                  {i.product?.name} × {i.quantity}
                </li>
              ))}
            </ul>
          ),
        }}
      />
    </div>
  );
}
