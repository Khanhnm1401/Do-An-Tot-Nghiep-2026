import {
  Button,
  Form,
  Input,
  Modal,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { addressApi } from '../../../api/address.api';

export default function AddressesPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [form] = Form.useForm();

  const { data = [], isLoading } = useQuery({
    queryKey: ['addresses'],
    queryFn: async () => (await addressApi.list()).data,
  });

  const save = useMutation({
    mutationFn: (values) =>
      editing
        ? addressApi.update(editing.id, values)
        : addressApi.create(values),
    onSuccess: () => {
      message.success(editing ? 'Đã cập nhật' : 'Đã thêm địa chỉ');
      setOpen(false);
      setEditing(null);
      form.resetFields();
      qc.invalidateQueries({ queryKey: ['addresses'] });
    },
    onError: (e) => message.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (id) => addressApi.remove(id),
    onSuccess: () => {
      message.success('Đã xóa địa chỉ');
      setDeleting(null);
      qc.invalidateQueries({ queryKey: ['addresses'] });
    },
    onError: (e) => message.error(e.message),
  });

  return (
    <div>
      <Space style={{ marginBottom: 16 }} wrap>
        <Link to="/account/profile">Tài khoản</Link>
        <Link to="/account/orders">Đơn hàng</Link>
      </Space>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Sổ địa chỉ
        </Typography.Title>
        <Button
          type="primary"
          onClick={() => {
            setEditing(null);
            form.resetFields();
            form.setFieldsValue({ isDefault: data.length === 0 });
            setOpen(true);
          }}
        >
          Thêm địa chỉ
        </Button>
      </Space>

      <Table
        rowKey="id"
        loading={isLoading}
        dataSource={data}
        columns={[
          {
            title: 'Người nhận',
            render: (_, row) => (
              <span>
                {row.receiverName} · {row.phone}{' '}
                {row.isDefault && <Tag color="green">Mặc định</Tag>}
              </span>
            ),
          },
          {
            title: 'Địa chỉ',
            render: (_, row) =>
              `${row.street}, ${row.ward}, ${row.district}, ${row.province}`,
          },
          {
            title: '',
            render: (_, row) => (
              <Space>
                <Button
                  type="link"
                  onClick={() => {
                    setEditing(row);
                    form.setFieldsValue(row);
                    setOpen(true);
                  }}
                >
                  Sửa
                </Button>
                <Button type="link" danger onClick={() => setDeleting(row)}>
                  Xóa
                </Button>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={editing ? 'Sửa địa chỉ' : 'Thêm địa chỉ'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={save.isPending}
      >
        <Form form={form} layout="vertical" onFinish={(v) => save.mutate(v)}>
          <Form.Item name="receiverName" label="Họ tên" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="SĐT" rules={[{ required: true, min: 9 }]}>
            <Input />
          </Form.Item>
          <Form.Item name="province" label="Tỉnh/TP" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="district" label="Quận/Huyện" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="ward" label="Phường/Xã" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="street" label="Địa chỉ cụ thể" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="isDefault" label="Đặt làm mặc định" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Xác nhận xóa địa chỉ"
        open={Boolean(deleting)}
        onCancel={() => setDeleting(null)}
        onOk={() => deleting && remove.mutate(deleting.id)}
        okText="Xóa"
        cancelText="Hủy"
        okButtonProps={{ danger: true }}
        confirmLoading={remove.isPending}
      >
        <Typography.Paragraph style={{ marginBottom: 0 }}>
          Bạn có chắc muốn xóa địa chỉ của <strong>{deleting?.receiverName}</strong>?
        </Typography.Paragraph>
      </Modal>
    </div>
  );
}
