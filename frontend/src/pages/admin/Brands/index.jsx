import {
  Button,
  Form,
  Input,
  Modal,
  Space,
  Table,
  Typography,
  message,
} from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { adminBrandApi } from '../../../api/brand.api';

export default function BrandsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [form] = Form.useForm();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-brands'],
    queryFn: async () => (await adminBrandApi.list()).data,
  });

  const closeModal = () => {
    setOpen(false);
    setEditing(null);
    form.resetFields();
  };

  const save = useMutation({
    mutationFn: (values) =>
      editing
        ? adminBrandApi.update(editing.id, values)
        : adminBrandApi.create(values),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-brands'] });
      qc.invalidateQueries({ queryKey: ['brands'] });
      message.success(editing ? 'Đã cập nhật thương hiệu' : 'Đã thêm thương hiệu');
      closeModal();
    },
    onError: (e) => message.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (id) => adminBrandApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-brands'] });
      qc.invalidateQueries({ queryKey: ['brands'] });
      message.success('Đã xóa thương hiệu');
      setDeleting(null);
    },
    onError: (e) => message.error(e.message),
  });

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    setOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    form.setFieldsValue({ name: row.name, logoUrl: row.logoUrl || undefined });
    setOpen(true);
  };

  return (
    <div>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Thương hiệu
        </Typography.Title>
        <Button type="primary" onClick={openCreate}>
          Thêm thương hiệu
        </Button>
      </Space>

      <Table
        rowKey="id"
        loading={isLoading}
        dataSource={data || []}
        columns={[
          { title: 'Tên', dataIndex: 'name' },
          {
            title: 'Logo URL',
            dataIndex: 'logoUrl',
            ellipsis: true,
            render: (v) => v || '—',
          },
          {
            title: '',
            width: 160,
            render: (_, row) => (
              <Space>
                <Button type="link" onClick={() => openEdit(row)}>
                  Sửa
                </Button>
                <Button danger type="link" onClick={() => setDeleting(row)}>
                  Xóa
                </Button>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={editing ? 'Sửa thương hiệu' : 'Thêm thương hiệu'}
        open={open}
        onCancel={closeModal}
        onOk={() => form.submit()}
        confirmLoading={save.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={(v) => save.mutate(v)}>
          <Form.Item name="name" label="Tên" rules={[{ required: true, message: 'Nhập tên thương hiệu' }]}>
            <Input placeholder="VD: La Roche-Posay" />
          </Form.Item>
          <Form.Item name="logoUrl" label="Logo URL (tuỳ chọn)">
            <Input placeholder="https://..." />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Xác nhận xóa thương hiệu"
        open={Boolean(deleting)}
        onCancel={() => setDeleting(null)}
        onOk={() => deleting && remove.mutate(deleting.id)}
        okText="Xóa thương hiệu"
        cancelText="Hủy"
        okButtonProps={{ danger: true }}
        confirmLoading={remove.isPending}
      >
        <Typography.Paragraph style={{ marginBottom: 0 }}>
          Bạn có chắc muốn xóa thương hiệu <strong>{deleting?.name}</strong>?
        </Typography.Paragraph>
      </Modal>
    </div>
  );
}
