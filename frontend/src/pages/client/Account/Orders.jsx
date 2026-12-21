import { Button, Empty, Modal, Space, Table, Tabs, Tag, Typography, message } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { orderApi } from '../../../api/order.api';
import { formatCurrency } from '../../../utils/formatCurrency';
import {
  ORDER_STATUS_COLOR,
  ORDER_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
} from '../../../constants/orderStatus';

export default function OrdersPage() {
  const [status, setStatus] = useState('');
  const [cancelling, setCancelling] = useState(null);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['my-orders', status],
    queryFn: async () =>
      (await orderApi.myOrders({ status: status || undefined, limit: 50 })).data,
  });

  const cancel = useMutation({
    mutationFn: (code) => orderApi.cancel(code, 'Khách huỷ đơn'),
    onSuccess: () => {
      message.success('Đã huỷ đơn');
      setCancelling(null);
      qc.invalidateQueries({ queryKey: ['my-orders'] });
    },
    onError: (e) => message.error(e.message),
  });

  const columns = [
    {
      title: 'Mã đơn',
      dataIndex: 'code',
      render: (code) => <Link to={`/account/orders/${code}`}>{code}</Link>,
    },
    {
      title: 'Ngày đặt',
      dataIndex: 'createdAt',
      render: (v) => new Date(v).toLocaleString('vi-VN'),
    },
    {
      title: 'Thanh toán',
      dataIndex: 'paymentMethod',
      render: (v) => PAYMENT_METHOD_LABEL[v],
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      render: (v) => <Tag color={ORDER_STATUS_COLOR[v]}>{ORDER_STATUS_LABEL[v]}</Tag>,
    },
    {
      title: 'Tổng tiền',
      dataIndex: 'total',
      render: (v) => formatCurrency(v),
    },
    {
      title: '',
      render: (_, row) =>
        row.status === 'pending' ? (
          <Button danger size="small" onClick={() => setCancelling(row)}>
            Huỷ
          </Button>
        ) : null,
    },
  ];

  return (
    <div>
      <Typography.Title level={3}>Đơn hàng của tôi</Typography.Title>
      <Tabs
        activeKey={status || 'all'}
        onChange={(key) => setStatus(key === 'all' ? '' : key)}
        items={[
          { key: 'all', label: 'Tất cả' },
          { key: 'pending', label: 'Chờ xác nhận' },
          { key: 'confirmed', label: 'Đã xác nhận' },
          { key: 'shipping', label: 'Đang giao' },
          { key: 'completed', label: 'Hoàn thành' },
          { key: 'cancelled', label: 'Đã huỷ' },
          { key: 'returned', label: 'Hoàn hàng' },
        ]}
      />
      <Table
        rowKey="id"
        loading={isLoading}
        columns={columns}
        dataSource={data?.items || []}
        locale={{ emptyText: <Empty description="Chưa có đơn hàng" /> }}
      />
      <Space style={{ marginTop: 8 }}>
        <Link to="/account/profile">Thông tin tài khoản</Link>
      </Space>

      <Modal
        title="Xác nhận huỷ đơn hàng"
        open={Boolean(cancelling)}
        onCancel={() => setCancelling(null)}
        onOk={() => cancelling && cancel.mutate(cancelling.code)}
        okText="Huỷ đơn"
        cancelText="Đóng"
        okButtonProps={{ danger: true }}
        confirmLoading={cancel.isPending}
      >
        <Typography.Paragraph style={{ marginBottom: 0 }}>
          Bạn có chắc muốn huỷ đơn hàng <strong>{cancelling?.code}</strong>?
        </Typography.Paragraph>
      </Modal>
    </div>
  );
}
