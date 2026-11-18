import {
  Button,
  Drawer,
  Input,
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
import { customerApi } from '../../../api/admin/customer.api';
import { formatCurrency } from '../../../utils/formatCurrency';
import {
  ORDER_STATUS_COLOR,
  ORDER_STATUS_LABEL,
  displayPaymentStatus,
} from '../../../constants/orderStatus';
import dayjs from 'dayjs';

export default function CustomersPage() {
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(null);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-customers', q],
    queryFn: async () =>
      (await customerApi.list({ q: q || undefined, limit: 50 })).data,
  });

  const { data: orders = [], isLoading: loadingOrders } = useQuery({
    queryKey: ['admin-customer-orders', selected?.id],
    queryFn: async () => (await customerApi.orders(selected.id)).data,
    enabled: Boolean(selected?.id),
  });

  const toggle = useMutation({
    mutationFn: (id) => customerApi.toggleActive(id),
    onSuccess: (res) => {
      message.success(res.data.isActive ? 'Đã mở khóa tài khoản' : 'Đã khóa tài khoản');
      qc.invalidateQueries({ queryKey: ['admin-customers'] });
    },
    onError: (e) => message.error(e.message),
  });

  return (
    <div>
      <Typography.Title level={3}>Khách hàng</Typography.Title>
      <Space style={{ marginBottom: 16 }}>
        <Input.Search
          placeholder="Tên / email / SĐT"
          allowClear
          onSearch={setQ}
          style={{ width: 280 }}
        />
      </Space>
      <Table
        rowKey="id"
        loading={isLoading}
        dataSource={data?.items || []}
        columns={[
          { title: 'Họ tên', dataIndex: 'fullName' },
          { title: 'Email', dataIndex: 'email' },
          { title: 'SĐT', dataIndex: 'phone', width: 120 },
          { title: 'Số đơn', dataIndex: 'orderCount', width: 90 },
          {
            title: 'Đã mua',
            dataIndex: 'totalSpent',
            width: 130,
            render: formatCurrency,
          },
          {
            title: 'Ngày tạo',
            dataIndex: 'createdAt',
            width: 120,
            render: (v) => dayjs(v).format('DD/MM/YYYY'),
          },
          {
            title: 'Trạng thái',
            dataIndex: 'isActive',
            width: 110,
            render: (v) =>
              v ? <Tag color="green">Hoạt động</Tag> : <Tag color="red">Đã khóa</Tag>,
          },
          {
            title: '',
            width: 200,
            render: (_, row) => (
              <Space>
                <Button size="small" onClick={() => setSelected(row)}>
                  Xem đơn
                </Button>
                <Switch
                  checked={row.isActive}
                  loading={toggle.isPending}
                  onChange={() => toggle.mutate(row.id)}
                />
              </Space>
            ),
          },
        ]}
      />

      <Drawer
        title={
          selected
            ? `Đơn của ${selected.fullName || selected.email}`
            : 'Đơn hàng khách'
        }
        width={720}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        destroyOnClose
      >
        <Typography.Paragraph type="secondary" style={{ marginTop: 0 }}>
          {selected?.email}
          {selected?.phone ? ` · ${selected.phone}` : ''}
        </Typography.Paragraph>
        <Table
          rowKey="id"
          size="small"
          loading={loadingOrders}
          dataSource={orders}
          locale={{ emptyText: 'Khách chưa có đơn' }}
          pagination={{ pageSize: 10 }}
          columns={[
            {
              title: 'Mã',
              dataIndex: 'code',
              render: (code, row) => (
                <Link to={`/admin/orders/${row.id}`}>{code}</Link>
              ),
            },
            {
              title: 'Trạng thái',
              dataIndex: 'status',
              render: (v) => (
                <Tag color={ORDER_STATUS_COLOR[v]}>{ORDER_STATUS_LABEL[v]}</Tag>
              ),
            },
            {
              title: 'Thanh toán',
              render: (_, row) => displayPaymentStatus(row),
            },
            {
              title: 'Tổng',
              dataIndex: 'total',
              render: (v) => formatCurrency(Number(v)),
            },
            {
              title: 'Ngày',
              dataIndex: 'createdAt',
              render: (v) => dayjs(v).format('DD/MM/YYYY HH:mm'),
            },
          ]}
        />
      </Drawer>
    </div>
  );
}
