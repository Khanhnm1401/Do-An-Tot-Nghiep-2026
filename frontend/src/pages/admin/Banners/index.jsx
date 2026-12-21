import {
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Space,
  Switch,
  Table,
  Upload,
  Typography,
  message,
} from 'antd';
import { PlusOutlined, UploadOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { bannerApi } from '../../../api/admin/banner.api';
import { uploadApi } from '../../../api/admin/upload.api';
import { onMediaError, resolveMediaUrl } from '../../../utils/mediaUrl';

export default function BannersPage() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [form] = Form.useForm();
  const qc = useQueryClient();

  const { data: banners = [], isLoading } = useQuery({
    queryKey: ['admin-banners'],
    queryFn: async () => (await bannerApi.list()).data,
  });

  const save = useMutation({
    mutationFn: (values) =>
      editing ? bannerApi.update(editing.id, values) : bannerApi.create(values),
    onSuccess: () => {
      message.success(editing ? 'Đã cập nhật' : 'Đã thêm banner');
      setOpen(false);
      setEditing(null);
      form.resetFields();
      qc.invalidateQueries({ queryKey: ['admin-banners'] });
      qc.invalidateQueries({ queryKey: ['home'] });
    },
    onError: (e) => message.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (id) => bannerApi.remove(id),
    onSuccess: () => {
      message.success('Đã xóa banner');
      setDeleting(null);
      qc.invalidateQueries({ queryKey: ['admin-banners'] });
      qc.invalidateQueries({ queryKey: ['home'] });
    },
    onError: (e) => message.error(e.message || 'Không thể xóa banner'),
  });

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ isActive: true, sortOrder: 0 });
    setOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    form.setFieldsValue(row);
    setOpen(true);
  };

  return (
    <div>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Banner trang chủ
        </Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Thêm banner
        </Button>
      </Space>

      <Table
        rowKey="id"
        loading={isLoading}
        dataSource={banners}
        columns={[
          {
            title: 'Ảnh',
            dataIndex: 'imageUrl',
            width: 160,
            render: (url) => (
              <img
                src={resolveMediaUrl(url)}
                alt=""
                onError={onMediaError}
                style={{ width: 140, height: 56, objectFit: 'cover', borderRadius: 8 }}
              />
            ),
          },
          { title: 'Link', dataIndex: 'link', ellipsis: true },
          { title: 'Thứ tự', dataIndex: 'sortOrder', width: 90 },
          {
            title: 'Active',
            dataIndex: 'isActive',
            width: 90,
            render: (v) => (v ? 'ON' : 'OFF'),
          },
          {
            title: '',
            width: 160,
            render: (_, row) => (
              <Space>
                <Button size="small" onClick={() => openEdit(row)}>
                  Sửa
                </Button>
                <Button size="small" danger onClick={() => setDeleting(row)}>
                  Xóa
                </Button>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={editing ? 'Sửa banner' : 'Thêm banner'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={save.isPending}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={(v) => save.mutate(v)}>
          <Form.Item name="imageUrl" label="Ảnh" rules={[{ required: true }]}>
            <Input placeholder="URL ảnh hoặc upload bên dưới" />
          </Form.Item>
          <Upload
            showUploadList={false}
            accept="image/*"
            customRequest={async ({ file, onSuccess, onError }) => {
              try {
                const res = await uploadApi.files(file);
                const url = res.data.url || res.data.urls?.[0];
                form.setFieldsValue({ imageUrl: url });
                message.success('Upload thành công');
                onSuccess(res);
              } catch (e) {
                onError(e);
                message.error(e.message);
              }
            }}
          >
            <Button icon={<UploadOutlined />} style={{ marginBottom: 16 }}>
              Upload ảnh
            </Button>
          </Upload>
          <Form.Item name="link" label="Link khi click">
            <Input placeholder="/search hoặc /category/..." />
          </Form.Item>
          <Form.Item name="sortOrder" label="Thứ tự">
            <InputNumber style={{ width: '100%' }} min={0} />
          </Form.Item>
          <Form.Item name="isActive" label="Hiển thị" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Xác nhận xóa banner"
        open={Boolean(deleting)}
        onCancel={() => setDeleting(null)}
        onOk={() => deleting && remove.mutate(deleting.id)}
        okText="Xóa banner"
        cancelText="Huỷ"
        okButtonProps={{ danger: true }}
        confirmLoading={remove.isPending}
      >
        <Typography.Paragraph>
          Bạn có chắc muốn xóa banner này khỏi trang chủ không?
        </Typography.Paragraph>
        {deleting && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img
              src={resolveMediaUrl(deleting.imageUrl)}
              alt=""
              onError={onMediaError}
              style={{ width: 120, height: 48, objectFit: 'cover', borderRadius: 6 }}
            />
            <Typography.Text type="secondary" ellipsis>
              {deleting.link || '(Không có link)'}
            </Typography.Text>
          </div>
        )}
      </Modal>
    </div>
  );
}
