import { Button, Input, Select, Space, Table, Tag, Typography } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { adminOrderApi } from '../../../api/order.api';
import { formatCurrency } from '../../../utils/formatCurrency';
import {
  ORDER_STATUS_COLOR,
  ORDER_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  displayPaymentStatus,
} from '../../../constants/orderStatus';

export default function OrderList() {
  const navigate = useNavigate();
  const [status, setStatus] = useState();
  const [q, setQ] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', status, q],
    queryFn: async () =>
      (await adminOrderApi.list({ status, q: q || undefined, limit: 50 })).data,
  });

  return (
    <div>
      <Typography.Title level={3} style={{ marginBottom: 4 }}>
        Đơn hàng
      </Typography.Title>
      <Typography.Paragraph type="secondary" style={{ marginBottom: 16 }}>
        Bấm <strong>Chi tiết</strong> (hoặc mã đơn) để xác nhận / đổi trạng thái đơn.
      </Typography.Paragraph>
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
        onRow={(row) => ({
          onClick: () => navigate(`/admin/orders/${row.id}`),
          style: { cursor: 'pointer' },
        })}
        columns={[
          {
            title: 'Mã',
            dataIndex: 'code',
            render: (code, row) => (
              <Link to={`/admin/orders/${row.id}`} onClick={(e) => e.stopPropagation()}>
                {code}
              </Link>
            ),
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
                <Tag>{displayPaymentStatus(row)}</Tag>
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
          {
            title: '',
            width: 120,
            fixed: 'right',
            render: (_, row) => (
              <Button
                type="primary"
                size="small"
                icon={<EyeOutlined />}
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/admin/orders/${row.id}`);
                }}
              >
                Chi tiết
              </Button>
            ),
          },
        ]}
      />
    </div>
  );
}
