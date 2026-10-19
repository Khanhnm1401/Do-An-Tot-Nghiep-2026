import { Input, Space, Switch, Table, Tag, Typography, message } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { customerApi } from '../../../api/admin/customer.api';
import { formatCurrency } from '../../../utils/formatCurrency';
import dayjs from 'dayjs';

export default function CustomersPage() {
  const [q, setQ] = useState('');
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-customers', q],
    queryFn: async () =>
      (await customerApi.list({ q: q || undefined, limit: 50 })).data,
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
            title: 'Khóa',
            width: 90,
            render: (_, row) => (
              <Switch
                checked={row.isActive}
                loading={toggle.isPending}
                onChange={() => toggle.mutate(row.id)}
              />
            ),
          },
        ]}
      />
    </div>
  );
}
