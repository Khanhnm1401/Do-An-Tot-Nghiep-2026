import { Button, Form, Input, Modal, Space, Table, Typography, message } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { adminCategoryApi } from '../../../api/category.api';

export default function CategoriesPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [form] = Form.useForm();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => (await adminCategoryApi.list()).data,
  });

  const create = useMutation({
    mutationFn: (values) => adminCategoryApi.create(values),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-categories'] });
      message.success('Đã thêm danh mục');
      setOpen(false);
      form.resetFields();
    },
    onError: (e) => message.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (id) => adminCategoryApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-categories'] });
      message.success('Đã xóa danh mục');
      setDeleting(null);
    },
    onError: (e) => message.error(e.message),
  });

  return (
    <div>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Danh mục
        </Typography.Title>
        <Button type="primary" onClick={() => setOpen(true)}>
          Thêm danh mục
        </Button>
      </Space>
      <Table
        rowKey="id"
        loading={isLoading}
        dataSource={data || []}
        columns={[
          { title: 'Tên', dataIndex: 'name' },
          { title: 'Slug', dataIndex: 'slug' },
          {
            title: 'Danh mục cha',
            dataIndex: 'parent',
            render: (p) => p?.name || '—',
          },
          {
            title: '',
            render: (_, row) => (
              <Button danger type="link" onClick={() => setDeleting(row)}>
                Xóa
              </Button>
            ),
          },
        ]}
      />

      <Modal
        title="Thêm danh mục"
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={create.isPending}
      >
        <Form form={form} layout="vertical" onFinish={(v) => create.mutate(v)}>
          <Form.Item name="name" label="Tên" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="parentId" label="ID danh mục cha (tuỳ chọn)">
            <Input placeholder="Để trống nếu là danh mục gốc" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Xác nhận xóa danh mục"
        open={Boolean(deleting)}
        onCancel={() => setDeleting(null)}
        onOk={() => deleting && remove.mutate(deleting.id)}
        okText="Xóa danh mục"
        cancelText="Hủy"
        okButtonProps={{ danger: true }}
        confirmLoading={remove.isPending}
      >
        <Typography.Paragraph style={{ marginBottom: 0 }}>
          Bạn có chắc muốn xóa danh mục <strong>{deleting?.name}</strong>?
        </Typography.Paragraph>
      </Modal>
    </div>
  );
}
