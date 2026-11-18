import { Alert, Button, Card, Result, Space, Spin, Tag, Typography, message } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { orderApi } from '../../../api/order.api';
import { formatCurrency } from '../../../utils/formatCurrency';
import {
  ORDER_STATUS_COLOR,
  ORDER_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  displayPaymentStatus,
} from '../../../constants/orderStatus';

export default function OrderSuccessPage() {
  const { code } = useParams();
  const qc = useQueryClient();

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', code],
    queryFn: async () => (await orderApi.getByCode(code)).data,
  });

  const notifyPaid = useMutation({
    mutationFn: () => orderApi.notifyPaid(code),
    onSuccess: () => {
      message.success('Đã gửi thông báo đã chuyển khoản');
      qc.invalidateQueries({ queryKey: ['order', code] });
    },
    onError: (e) => message.error(e.message),
  });

  if (isLoading) return <Spin style={{ display: 'block', margin: '80px auto' }} />;
  if (!order) return <Alert type="error" title="Không tìm thấy đơn hàng" />;

  const isBank = order.paymentMethod === 'bank_transfer';
  const needPay = isBank && order.paymentStatus === 'awaiting_payment';

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <Result
        status="success"
        title="Đặt hàng thành công!"
        subTitle={`Mã đơn: ${order.code}`}
        extra={[
          <Link key="orders" to="/account/orders">
            <Button type="primary">Xem đơn hàng của tôi</Button>
          </Link>,
          <Link key="home" to="/">
            <Button>Về trang chủ</Button>
          </Link>,
        ]}
      />

      <Card>
        <Space wrap style={{ marginBottom: 16 }}>
          <Tag color={ORDER_STATUS_COLOR[order.status]}>{ORDER_STATUS_LABEL[order.status]}</Tag>
          <Tag>{PAYMENT_METHOD_LABEL[order.paymentMethod]}</Tag>
          <Tag
            color={
              order.paymentStatus === 'paid'
                ? 'green'
                : order.status === 'cancelled'
                  ? 'default'
                  : 'orange'
            }
          >
            {displayPaymentStatus(order)}
          </Tag>
        </Space>
        <Typography.Paragraph>
          <strong>Người nhận:</strong> {order.receiverName} · {order.phone}
          <br />
          <strong>Địa chỉ:</strong> {order.address}
          <br />
          <strong>Tổng tiền:</strong>{' '}
          <span style={{ color: '#2F6B4F', fontWeight: 700 }}>{formatCurrency(order.total)}</span>
        </Typography.Paragraph>

        {needPay && order.qrUrl && (
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <Typography.Title level={5}>Quét mã QR để chuyển khoản</Typography.Title>
            <Typography.Text type="secondary">
              Nội dung chuyển khoản: <strong>{order.code}</strong>
            </Typography.Text>
            <div style={{ margin: '16px 0' }}>
              <img src={order.qrUrl} alt="VietQR" style={{ maxWidth: 280, width: '100%' }} />
            </div>
            <Button type="primary" loading={notifyPaid.isPending} onClick={() => notifyPaid.mutate()}>
              Tôi đã chuyển khoản
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
