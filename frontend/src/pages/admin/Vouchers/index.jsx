import {
  Button,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Radio,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { voucherApi } from '../../../api/admin/voucher.api';
import { formatCurrency } from '../../../utils/formatCurrency';

const toPayload = (values) => {
  const start = values.range?.[0];
  const end = values.range?.[1];
  return {
    code: values.code ? String(values.code).trim().toUpperCase() : undefined,
    type: values.type,
    value: values.value,
    maxDiscount: values.maxDiscount ?? null,
    minOrder: values.minOrder ?? 0,
    usageLimit: values.usageLimit ?? null,
    startAt: start ? start.startOf('day').toISOString() : null,
    endAt: end ? end.endOf('day').toISOString() : null,
    isActive: values.isActive !== false,
  };
};

const formFromRow = (row) => ({
  code: row.code,
  type: row.type,
  value: Number(row.value),
  maxDiscount: row.maxDiscount != null ? Number(row.maxDiscount) : null,
  minOrder: Number(row.minOrder || 0),
  usageLimit: row.usageLimit != null ? Number(row.usageLimit) : null,
  isActive: row.isActive !== false,
  range:
    row.startAt || row.endAt
      ? [row.startAt ? dayjs(row.startAt) : null, row.endAt ? dayjs(row.endAt) : null]
      : undefined,
});

export default function VouchersPage() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [form] = Form.useForm();
  const qc = useQueryClient();

  const { data: vouchers = [], isLoading } = useQuery({
    queryKey: ['admin-vouchers'],
    queryFn: async () => {
      const res = await voucherApi.list();
      return Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
    },
  });

  // Đợi Modal/Form mount xong mới đổ dữ liệu (tránh form trống khi Sửa)
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      if (editing) form.setFieldsValue(formFromRow(editing));
      else {
        form.resetFields();
        form.setFieldsValue({
          type: 'percent',
          isActive: true,
          minOrder: 0,
          range: undefined,
        });
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, [open, editing, form]);

  const save = useMutation({
    mutationFn: (values) => {
      const payload = toPayload(values);
      if (editing?.id) {
        const { code: _code, ...updateBody } = payload;
        return voucherApi.update(editing.id, updateBody);
      }
      return voucherApi.create(payload);
    },
    onSuccess: () => {
      message.success(editing ? 'Đã cập nhật voucher' : 'Đã tạo voucher');
      closeModal();
      qc.invalidateQueries({ queryKey: ['admin-vouchers'] });
    },
    onError: (e) => message.error(e.message || 'Lưu voucher thất bại'),
  });

  const remove = useMutation({
    mutationFn: (id) => voucherApi.remove(id),
    onSuccess: () => {
      message.success('Đã xóa voucher');
      setDeleting(null);
      qc.invalidateQueries({ queryKey: ['admin-vouchers'] });
    },
    onError: (e) => message.error(e.message || 'Xóa voucher thất bại'),
  });

  const toggleActive = useMutation({
    mutationFn: ({ id, isActive }) => voucherApi.update(id, { isActive }),
    onSuccess: (_res, vars) => {
      message.success(vars.isActive ? 'Đã bật voucher' : 'Đã tắt voucher');
      qc.invalidateQueries({ queryKey: ['admin-vouchers'] });
    },
    onError: (e) => message.error(e.message || 'Đổi trạng thái thất bại'),
  });

  const closeModal = () => {
    setOpen(false);
    setEditing(null);
  };

  const openCreate = () => {
    setEditing(null);
    setOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setOpen(true);
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      await save.mutateAsync(values);
    } catch (e) {
      if (e?.errorFields) return;
    }
  };

  return (
    <div>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <Typography.Title level={3} style={{ margin: 0 }}>
            Voucher / mã giảm giá
          </Typography.Title>
          <Typography.Text type="secondary">
            Bật/tắt nhanh ở cột Active · Sửa để gia hạn ngày · Xóa gỡ hẳn mã
          </Typography.Text>
        </div>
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
              const expired = r.endAt && dayjs(r.endAt).isBefore(dayjs());
              const label = `${r.startAt ? dayjs(r.startAt).format('DD/MM') : '…'} → ${
                r.endAt ? dayjs(r.endAt).format('DD/MM/YYYY') : '…'
              }`;
              return expired ? <Tag color="red">Hết hạn · {label}</Tag> : label;
            },
          },
          {
            title: 'Active',
            dataIndex: 'isActive',
            width: 90,
            render: (v, row) => (
              <Switch
                checked={!!v}
                checkedChildren="ON"
                unCheckedChildren="OFF"
                loading={toggleActive.isPending && toggleActive.variables?.id === row.id}
                onChange={(checked) =>
                  toggleActive.mutate({ id: row.id, isActive: checked })
                }
              />
            ),
          },
          {
            title: '',
            width: 170,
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
        title={editing ? `Sửa voucher · ${editing.code}` : 'Thêm voucher'}
        open={open}
        onCancel={closeModal}
        onOk={handleOk}
        okText={editing ? 'Lưu thay đổi' : 'Tạo voucher'}
        cancelText="Hủy"
        confirmLoading={save.isPending}
        destroyOnHidden
        width={560}
        styles={{ body: { overflow: 'visible' } }}
      >
        <Form
          form={form}
          layout="vertical"
          preserve={false}
          onValuesChange={(changed) => {
            if (changed.type === 'fixed') {
              form.setFieldValue('maxDiscount', null);
            }
          }}
        >
          <Form.Item
            name="code"
            label="Mã"
            rules={[{ required: true, message: 'Nhập mã voucher' }]}
          >
            <Input
              disabled={!!editing}
              placeholder="VD: SALE10"
              style={{ textTransform: 'uppercase' }}
            />
          </Form.Item>
          <Form.Item
            name="type"
            label="Loại giảm giá"
            rules={[{ required: true, message: 'Chọn loại' }]}
          >
            <Radio.Group
              optionType="button"
              buttonStyle="solid"
              options={[
                { value: 'percent', label: 'Phần trăm (%)' },
                { value: 'fixed', label: 'Số tiền cố định (đ)' },
              ]}
            />
          </Form.Item>

          <Form.Item noStyle shouldUpdate={(prev, cur) => prev.type !== cur.type}>
            {() => {
              const type = form.getFieldValue('type');
              const isPercent = type !== 'fixed';
              return (
                <>
                  <Form.Item
                    name="value"
                    label={
                      isPercent
                        ? 'Phần trăm giảm (%)'
                        : 'Số tiền giảm (VND)'
                    }
                    rules={[
                      { required: true, message: 'Nhập giá trị giảm' },
                      ...(isPercent
                        ? [
                            {
                              type: 'number',
                              min: 1,
                              max: 100,
                              message: 'Loại % chỉ nhập 1–100',
                            },
                          ]
                        : [{ type: 'number', min: 1000, message: 'Tối thiểu 1.000đ' }]),
                    ]}
                  >
                    <InputNumber
                      min={isPercent ? 1 : 1000}
                      max={isPercent ? 100 : undefined}
                      style={{ width: '100%' }}
                      addonAfter={isPercent ? '%' : 'đ'}
                      placeholder={isPercent ? 'VD: 10' : 'VD: 50000'}
                    />
                  </Form.Item>
                  {isPercent ? (
                    <Form.Item
                      name="maxDiscount"
                      label="Giảm tối đa (VND)"
                    >
                      <InputNumber
                        min={0}
                        style={{ width: '100%' }}
                        addonAfter="đ"
                        placeholder="VD: 50000 (để trống = không giới hạn)"
                      />
                    </Form.Item>
                  ) : (
                    <Form.Item name="maxDiscount" hidden>
                      <InputNumber />
                    </Form.Item>
                  )}
                </>
              );
            }}
          </Form.Item>

          <Form.Item name="minOrder" label="Đơn tối thiểu (VND)">
            <InputNumber min={0} style={{ width: '100%' }} addonAfter="đ" />
          </Form.Item>
          <Form.Item name="usageLimit" label="Giới hạn lượt dùng">
            <InputNumber
              min={1}
              style={{ width: '100%' }}
              placeholder="Để trống = không giới hạn"
            />
          </Form.Item>
          <Form.Item name="range" label="Thời gian hiệu lực">
            <DatePicker.RangePicker
              style={{ width: '100%' }}
              format="DD/MM/YYYY"
              placeholder={['Ngày bắt đầu', 'Ngày kết thúc']}
              allowEmpty={[true, true]}
              getPopupContainer={() => document.body}
              styles={{ popup: { root: { zIndex: 2200 } } }}
            />
          </Form.Item>
          <Form.Item name="isActive" label="Đang hoạt động" valuePropName="checked">
            <Switch checkedChildren="ON" unCheckedChildren="OFF" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Xác nhận xóa voucher"
        open={Boolean(deleting)}
        onCancel={() => setDeleting(null)}
        onOk={() => deleting && remove.mutate(deleting.id)}
        okText="Xóa voucher"
        cancelText="Hủy"
        okButtonProps={{ danger: true }}
        confirmLoading={remove.isPending}
      >
        <Typography.Paragraph style={{ marginBottom: 8 }}>
          Bạn có chắc muốn xóa mã{' '}
          {deleting ? <Tag color="green">{deleting.code}</Tag> : null}?
        </Typography.Paragraph>
        <Typography.Text type="secondary">
          Mã sẽ bị gỡ khỏi hệ thống. Các đơn hàng cũ đã áp dụng mã này vẫn giữ nguyên lịch sử giảm giá.
        </Typography.Text>
      </Modal>
    </div>
  );
}
