import {
  Button,
  Card,
  Descriptions,
  Form,
  Input,
  Modal,
  Rate,
  Space,
  Spin,
  Steps,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import { orderApi } from '../../../api/order.api';
import { reviewApi } from '../../../api/review.api';
import { formatCurrency } from '../../../utils/formatCurrency';
import {
  ORDER_STATUS_COLOR,
  ORDER_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  displayPaymentStatus,
} from '../../../constants/orderStatus';

export default function OrderDetailPage() {
  const { code } = useParams();
  const qc = useQueryClient();
  const [reviewItem, setReviewItem] = useState(null);
  const [form] = Form.useForm();

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', code],
    queryFn: async () => (await orderApi.getByCode(code)).data,
  });

  const notifyPaid = useMutation({
    mutationFn: () => orderApi.notifyPaid(code),
    onSuccess: () => {
      message.success('Đã báo đã chuyển khoản');
      qc.invalidateQueries({ queryKey: ['order', code] });
    },
    onError: (e) => message.error(e.message),
  });

  const reviewedIds = new Set(order?.reviewedProductIds || []);

  const submitReview = useMutation({
    mutationFn: (values) =>
      reviewApi.create({
        productId: reviewItem.productId,
        orderCode: code,
        rating: values.rating,
        content: values.content,
      }),
    onSuccess: () => {
      message.success('Đã gửi đánh giá');
      setReviewItem(null);
      form.resetFields();
      qc.invalidateQueries({ queryKey: ['order', code] });
      qc.invalidateQueries({ queryKey: ['product-reviews'] });
      qc.invalidateQueries({ queryKey: ['review-eligibility'] });
    },
    onError: (e) => message.error(e.message),
  });

  if (isLoading) return <Spin />;
  if (!order) return <div>Không tìm thấy đơn</div>;

  const needPay =
    order.paymentMethod === 'bank_transfer' &&
    order.paymentStatus === 'awaiting_payment' &&
    order.status === 'pending';

  return (
    <div>
      <Space style={{ marginBottom: 16 }} wrap>
        <Link to="/account/orders">← Đơn hàng</Link>
        <Typography.Title level={3} style={{ margin: 0 }}>
          {order.code}
        </Typography.Title>
        <Tag color={ORDER_STATUS_COLOR[order.status]}>{ORDER_STATUS_LABEL[order.status]}</Tag>
        <Button
          onClick={async () => {
            try {
              await orderApi.downloadInvoice(code);
            } catch (e) {
              message.error(e.message);
            }
          }}
        >
          Tải hoá đơn PDF
        </Button>
      </Space>

      <Card style={{ marginBottom: 16 }}>
        <Descriptions column={1} bordered size="small">
          <Descriptions.Item label="Người nhận">
            {order.receiverName} · {order.phone}
          </Descriptions.Item>
          <Descriptions.Item label="Địa chỉ">{order.address}</Descriptions.Item>
          <Descriptions.Item label="Thanh toán">
            {PAYMENT_METHOD_LABEL[order.paymentMethod]} · {displayPaymentStatus(order)}
          </Descriptions.Item>
          <Descriptions.Item label="Tổng tiền">{formatCurrency(order.total)}</Descriptions.Item>
        </Descriptions>
      </Card>

      {needPay && order.qrUrl && (
        <Card title="Chuyển khoản" style={{ marginBottom: 16, textAlign: 'center' }}>
          <img src={order.qrUrl} alt="QR" style={{ maxWidth: 240 }} />
          <div style={{ margin: '12px 0' }}>
            Nội dung: <strong>{order.code}</strong>
          </div>
          <Button type="primary" loading={notifyPaid.isPending} onClick={() => notifyPaid.mutate()}>
            Tôi đã chuyển khoản
          </Button>
        </Card>
      )}

      <Card title="Sản phẩm" style={{ marginBottom: 16 }}>
        <Table
          rowKey="id"
          pagination={false}
          dataSource={order.items}
          columns={[
            { title: 'Sản phẩm', dataIndex: 'productName' },
            { title: 'SL', dataIndex: 'quantity', width: 60 },
            { title: 'Đơn giá', dataIndex: 'price', render: formatCurrency },
            { title: 'Thành tiền', dataIndex: 'lineTotal', render: formatCurrency },
            ...(order.status === 'completed'
              ? [
                  {
                    title: 'Đánh giá',
                    width: 120,
                    render: (_, row) =>
                      reviewedIds.has(row.productId) ? (
                        <Tag color="green">Đã đánh giá</Tag>
                      ) : (
                        <Button
                          type="link"
                          onClick={() => {
                            setReviewItem(row);
                            form.setFieldsValue({ rating: 5, content: '' });
                          }}
                        >
                          Viết đánh giá
                        </Button>
                      ),
                  },
                ]
              : []),
          ]}
        />
      </Card>

      {order.statusHistory?.length > 0 && (
        <Card title="Lịch sử trạng thái">
          <Steps
            direction="vertical"
            size="small"
            current={order.statusHistory.length - 1}
            items={order.statusHistory.map((h) => ({
              title: ORDER_STATUS_LABEL[h.toStatus] || h.toStatus,
              description: (
                <span>
                  {new Date(h.createdAt).toLocaleString('vi-VN')}
                  {h.note ? ` · ${h.note}` : ''}
                </span>
              ),
            }))}
          />
        </Card>
      )}

      <Modal
        title={`Đánh giá: ${reviewItem?.productName || ''}`}
        open={Boolean(reviewItem)}
        onCancel={() => setReviewItem(null)}
        onOk={() => form.submit()}
        confirmLoading={submitReview.isPending}
      >
        <Form form={form} layout="vertical" onFinish={(v) => submitReview.mutate(v)}>
          <Form.Item name="rating" label="Chất lượng sản phẩm" rules={[{ required: true }]}>
            <Rate />
          </Form.Item>
          <Form.Item
            name="content"
            label="Nhận xét"
            rules={[{ required: true, min: 5, message: 'Viết ít nhất 5 ký tự' }]}
          >
            <Input.TextArea rows={3} placeholder="Cảm nhận về chất lượng sản phẩm..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
