import {
  Button,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import dayjs from 'dayjs';
import { voucherApi } from '../../../api/admin/voucher.api';
import { formatCurrency } from '../../../utils/formatCurrency';

export default function VouchersPage() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();
  const qc = useQueryClient();

  const { data: vouchers = [], isLoading } = useQuery({
    queryKey: ['admin-vouchers'],
    queryFn: async () => (await voucherApi.list()).data,
  });

  const save = useMutation({
    mutationFn: (values) => {
      const payload = {
        ...values,
        code: values.code?.toUpperCase(),
        startAt: values.range?.[0]?.startOf('day')?.toISOString() || null,
        endAt: values.range?.[1]?.endOf('day')?.toISOString() || null,
      };
      delete payload.range;
      return editing
        ? voucherApi.update(editing.id, payload)
        : voucherApi.create(payload);
    },
    onSuccess: () => {
      message.success(editing ? 'Đã cập nhật' : 'Đã tạo voucher');
      setOpen(false);
      setEditing(null);
      form.resetFields();
      qc.invalidateQueries({ queryKey: ['admin-vouchers'] });
    },
    onError: (e) => message.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (id) => voucherApi.remove(id),
    onSuccess: () => {
      message.success('Đã xóa');
      qc.invalidateQueries({ queryKey: ['admin-vouchers'] });
    },
    onError: (e) => message.error(e.message),
  });

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ type: 'percent', isActive: true, minOrder: 0 });
    setOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    form.setFieldsValue({
      ...row,
      range:
        row.startAt || row.endAt
          ? [row.startAt ? dayjs(row.startAt) : null, row.endAt ? dayjs(row.endAt) : null]
          : undefined,
    });
    setOpen(true);
  };

  return (
    <div>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Voucher / mã giảm giá
        </Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Thêm voucher
        </Button>
      </Space>

      <Table
        rowKey="id"
        loading={isLoading}
        dataSource={vouchers}
        columns={[
          {
            title: 'Mã',
            dataIndex: 'code',
            render: (c) => <Tag color="green">{c}</Tag>,
          },
          {
            title: 'Loại',
            dataIndex: 'type',
            width: 100,
            render: (t) => (t === 'percent' ? '%' : 'Cố định'),
          },
          {
            title: 'Giá trị',
            render: (_, r) =>
              r.type === 'percent' ? `${r.value}%` : formatCurrency(r.value),
          },
          {
            title: 'Đơn tối thiểu',
            dataIndex: 'minOrder',
            render: formatCurrency,
          },
          {
            title: 'Đã dùng',
            render: (_, r) =>
              `${r.usedCount}${r.usageLimit != null ? ` / ${r.usageLimit}` : ''}`,
            width: 100,
          },
          {
            title: 'Hiệu lực',
            render: (_, r) => {
              if (!r.startAt && !r.endAt) return 'Không giới hạn';
              return `${r.startAt ? dayjs(r.startAt).format('DD/MM') : '…'} → ${
                r.endAt ? dayjs(r.endAt).format('DD/MM/YYYY') : '…'
              }`;
            },
          },
          {
            title: 'Active',
            dataIndex: 'isActive',
            width: 80,
            render: (v) => (v ? <Tag color="green">ON</Tag> : <Tag>OFF</Tag>),
          },
          {
            title: '',
            width: 160,
            render: (_, row) => (
              <Space>
                <Button size="small" onClick={() => openEdit(row)}>
                  Sửa
                </Button>
                <Popconfirm title="Xóa voucher?" onConfirm={() => remove.mutate(row.id)}>
                  <Button size="small" danger>
                    Xóa
                  </Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={editing ? 'Sửa voucher' : 'Thêm voucher'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={save.isPending}
        destroyOnHidden
        forceRender
        styles={{ body: { overflow: 'visible' } }}
      >
        <Form form={form} layout="vertical" onFinish={(v) => save.mutate(v)}>
          <Form.Item
            name="code"
            label="Mã"
            rules={[{ required: true }]}
          >
            <Input disabled={!!editing} placeholder="VD: SALE10" style={{ textTransform: 'uppercase' }} />
          </Form.Item>
          <Form.Item name="type" label="Loại" rules={[{ required: true }]}>
            <Select
              options={[
                { value: 'percent', label: 'Phần trăm (%)' },
                { value: 'fixed', label: 'Số tiền cố định' },
              ]}
              getPopupContainer={(node) => node.parentElement || document.body}
            />
          </Form.Item>
          <Form.Item name="value" label="Giá trị" rules={[{ required: true }]}>
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="maxDiscount" label="Giảm tối đa (chỉ % )">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="minOrder" label="Đơn tối thiểu">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="usageLimit" label="Giới hạn lượt dùng">
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="range" label="Thời gian hiệu lực">
            <DatePicker.RangePicker
              style={{ width: '100%' }}
              format="DD/MM/YYYY"
              placeholder={['Ngày bắt đầu', 'Ngày kết thúc']}
              allowEmpty={[true, true]}
              getPopupContainer={(trigger) =>
                trigger.closest('.ant-modal-body') || trigger.parentElement || document.body
              }
              styles={{ popup: { root: { zIndex: 2100 } } }}
            />
          </Form.Item>
          <Form.Item name="isActive" label="Kích hoạt" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
