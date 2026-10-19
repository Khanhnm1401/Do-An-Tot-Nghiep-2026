import { Input, Select, Space, Table, Tag, Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { adminOrderApi } from '../../../api/order.api';
import { formatCurrency } from '../../../utils/formatCurrency';
import {
  ORDER_STATUS_COLOR,
  ORDER_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_LABEL,
} from '../../../constants/orderStatus';

export default function OrderList() {
  const [status, setStatus] = useState();
  const [q, setQ] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', status, q],
    queryFn: async () =>
      (await adminOrderApi.list({ status, q: q || undefined, limit: 50 })).data,
  });

  return (
    <div>
      <Typography.Title level={3}>Đơn hàng</Typography.Title>
      <Space style={{ marginBottom: 16 }} wrap>
        <Input.Search
          placeholder="Mã đơn / SĐT / tên"
          allowClear
          onSearch={setQ}
          style={{ width: 260 }}
        />
        <Select
          allowClear
          placeholder="Trạng thái"
          style={{ width: 180 }}
          value={status}
          onChange={setStatus}
          options={Object.entries(ORDER_STATUS_LABEL).map(([value, label]) => ({
            value,
            label,
          }))}
        />
      </Space>
      <Table
        rowKey="id"
        loading={isLoading}
        dataSource={data?.items || []}
        columns={[
          {
            title: 'Mã',
            dataIndex: 'code',
            render: (code, row) => <Link to={`/admin/orders/${row.id}`}>{code}</Link>,
          },
          {
            title: 'Khách',
            render: (_, row) => row.receiverName,
          },
          {
            title: 'Thanh toán',
            render: (_, row) => (
              <Space orientation="vertical" size={0}>
                <span>{PAYMENT_METHOD_LABEL[row.paymentMethod]}</span>
                <Tag>{PAYMENT_STATUS_LABEL[row.paymentStatus]}</Tag>
              </Space>
            ),
          },
          {
            title: 'Trạng thái',
            dataIndex: 'status',
            render: (v) => <Tag color={ORDER_STATUS_COLOR[v]}>{ORDER_STATUS_LABEL[v]}</Tag>,
          },
          {
            title: 'Tổng',
            dataIndex: 'total',
            render: formatCurrency,
          },
          {
            title: 'Ngày',
            dataIndex: 'createdAt',
            render: (v) => new Date(v).toLocaleString('vi-VN'),
          },
        ]}
      />
    </div>
  );
}
