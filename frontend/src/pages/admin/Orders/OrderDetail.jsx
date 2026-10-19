import {
  Button,
  Card,
  Descriptions,
  Space,
  Spin,
  Steps,
  Table,
  Tag,
  Typography,
  message,
  Modal,
  Input,
} from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import { adminOrderApi } from '../../../api/order.api';
import { formatCurrency } from '../../../utils/formatCurrency';
import {
  ORDER_STATUS_COLOR,
  ORDER_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_LABEL,
} from '../../../constants/orderStatus';
import { ALLOWED_TRANSITIONS } from './transitions';

export default function AdminOrderDetail() {
  const { id } = useParams();
  const qc = useQueryClient();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const { data: order, isLoading } = useQuery({
    queryKey: ['admin-order', id],
    queryFn: async () => (await adminOrderApi.getById(id)).data,
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['admin-order', id] });
    qc.invalidateQueries({ queryKey: ['admin-orders'] });
  };

  const updateStatus = useMutation({
    mutationFn: (payload) => adminOrderApi.updateStatus(id, payload),
    onSuccess: () => {
      message.success('Đã cập nhật trạng thái');
      setCancelOpen(false);
      refresh();
    },
    onError: (e) => message.error(e.message),
  });

  const confirmPayment = useMutation({
    mutationFn: () => adminOrderApi.confirmPayment(id),
    onSuccess: () => {
      message.success('Đã xác nhận nhận tiền');
      refresh();
    },
    onError: (e) => message.error(e.message),
  });

  if (isLoading) return <Spin />;
  if (!order) return <div>Không tìm thấy đơn</div>;

  const nextStatuses = ALLOWED_TRANSITIONS[order.status] || [];

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Link to="/admin/orders">← Danh sách</Link>
        <Typography.Title level={3} style={{ margin: 0 }}>
          {order.code}
        </Typography.Title>
        <Tag color={ORDER_STATUS_COLOR[order.status]}>{ORDER_STATUS_LABEL[order.status]}</Tag>
      </Space>

      <Card style={{ marginBottom: 16 }}>
        <Descriptions bordered size="small" column={1}>
          <Descriptions.Item label="Khách">
            {order.receiverName} · {order.phone}
          </Descriptions.Item>
          <Descriptions.Item label="Địa chỉ">{order.address}</Descriptions.Item>
          <Descriptions.Item label="Thanh toán">
            {PAYMENT_METHOD_LABEL[order.paymentMethod]} ·{' '}
            {PAYMENT_STATUS_LABEL[order.paymentStatus]}
          </Descriptions.Item>
          <Descriptions.Item label="Tổng">{formatCurrency(order.total)}</Descriptions.Item>
          {order.note && <Descriptions.Item label="Ghi chú">{order.note}</Descriptions.Item>}
        </Descriptions>

        <Space style={{ marginTop: 16 }} wrap>
          {order.paymentMethod === 'bank_transfer' &&
            order.paymentStatus === 'awaiting_payment' && (
              <Button
                type="primary"
                loading={confirmPayment.isPending}
                onClick={() => confirmPayment.mutate()}
              >
                Xác nhận đã nhận tiền
              </Button>
            )}
          {nextStatuses
            .filter((s) => s !== 'cancelled' && s !== 'returned')
            .map((s) => (
              <Button
                key={s}
                loading={updateStatus.isPending}
                onClick={() => updateStatus.mutate({ status: s })}
              >
                → {ORDER_STATUS_LABEL[s]}
              </Button>
            ))}
          {nextStatuses.includes('cancelled') && (
            <Button danger onClick={() => setCancelOpen(true)}>
              Huỷ đơn
            </Button>
          )}
          {nextStatuses.includes('returned') && (
            <Button
              danger
              loading={updateStatus.isPending}
              onClick={() => updateStatus.mutate({ status: 'returned', note: 'Khách không nhận' })}
            >
              Hoàn hàng
            </Button>
          )}
        </Space>
      </Card>

      <Card title="Sản phẩm" style={{ marginBottom: 16 }}>
        <Table
          rowKey="id"
          pagination={false}
          dataSource={order.items}
          columns={[
            { title: 'Sản phẩm', dataIndex: 'productName' },
            { title: 'SL', dataIndex: 'quantity', width: 60 },
            { title: 'Giá', dataIndex: 'price', render: formatCurrency },
            { title: 'Thành tiền', dataIndex: 'lineTotal', render: formatCurrency },
          ]}
        />
      </Card>

      {order.statusHistory?.length > 0 && (
        <Card title="Lịch sử">
          <Steps
            direction="vertical"
            size="small"
            current={order.statusHistory.length - 1}
            items={order.statusHistory.map((h) => ({
              title: ORDER_STATUS_LABEL[h.toStatus] || h.toStatus,
              description: `${new Date(h.createdAt).toLocaleString('vi-VN')}${h.note ? ` · ${h.note}` : ''}`,
            }))}
          />
        </Card>
      )}

      <Modal
        title="Huỷ đơn hàng"
        open={cancelOpen}
        onCancel={() => setCancelOpen(false)}
        onOk={() =>
          updateStatus.mutate({
            status: 'cancelled',
            cancelReason: cancelReason || 'Admin huỷ đơn',
          })
        }
        confirmLoading={updateStatus.isPending}
      >
        <Input.TextArea
          rows={3}
          placeholder="Lý do huỷ"
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
        />
      </Modal>
    </div>
  );
}
