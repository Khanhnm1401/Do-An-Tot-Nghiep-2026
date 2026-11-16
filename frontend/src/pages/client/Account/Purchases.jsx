import { Card, Col, Empty, Row, Spin, Statistic, Table, Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { orderApi } from '../../../api/order.api';
import { formatCurrency } from '../../../utils/formatCurrency';
import { colors } from '../../../theme/tokens';

/** Đơn đã thanh toán / hoàn thành — tính vào lịch sử mua */
const PAID_STATUSES = new Set(['confirmed', 'shipping', 'completed']);
const PAID_PAYMENT = new Set(['paid']);

export default function PurchasesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['my-purchases'],
    queryFn: async () => (await orderApi.myOrders({ limit: 100 })).data,
  });

  const orders = (data?.items || []).filter(
    (o) => PAID_STATUSES.has(o.status) || PAID_PAYMENT.has(o.paymentStatus),
  );

  const totalPaid = orders.reduce((s, o) => s + Number(o.total || 0), 0);

  const productMap = new Map();
  for (const order of orders) {
    for (const item of order.items || []) {
      const key = item.productId || item.productName;
      const prev = productMap.get(key) || {
        productId: item.productId,
        name: item.productName || item.name || `SP #${item.productId}`,
        quantity: 0,
        amount: 0,
        imageUrl: item.imageUrl || null,
        slug: item.productSlug || null,
      };
      prev.quantity += Number(item.quantity || 0);
      prev.amount += Number(item.lineTotal ?? item.price * item.quantity ?? 0);
      productMap.set(key, prev);
    }
  }
  const products = [...productMap.values()].sort((a, b) => b.amount - a.amount);

  if (isLoading) {
    return <Spin size="large" style={{ display: 'block', margin: '60px auto' }} />;
  }

  return (
    <div>
      <Typography.Title level={3} style={{ color: colors.text }}>
        Lịch sử mua hàng
      </Typography.Title>
      <Typography.Paragraph type="secondary">
        Tổng hợp đơn đã thanh toán / hoàn thành: số tiền đã trả và sản phẩm đã mua.
      </Typography.Paragraph>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Tổng đã thanh toán" value={totalPaid} formatter={(v) => formatCurrency(v)} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Số đơn đã mua" value={orders.length} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Loại sản phẩm đã mua" value={products.length} />
          </Card>
        </Col>
      </Row>

      <Typography.Title level={4}>Sản phẩm đã mua</Typography.Title>
      {products.length === 0 ? (
        <Empty description="Chưa có đơn đã thanh toán" />
      ) : (
        <Table
          rowKey={(r) => String(r.productId || r.name)}
          dataSource={products}
          pagination={{ pageSize: 10 }}
          columns={[
            {
              title: 'Sản phẩm',
              dataIndex: 'name',
              render: (name, row) =>
                row.slug ? <Link to={`/product/${row.slug}`}>{name}</Link> : name,
            },
            { title: 'Số lượng', dataIndex: 'quantity', width: 100 },
            {
              title: 'Tổng chi',
              dataIndex: 'amount',
              render: (v) => formatCurrency(v),
            },
          ]}
        />
      )}

      <Typography.Title level={4} style={{ marginTop: 32 }}>
        Đơn đã thanh toán
      </Typography.Title>
      {orders.length === 0 ? (
        <Empty description="Chưa có đơn" />
      ) : (
        <Table
          rowKey="id"
          dataSource={orders}
          pagination={{ pageSize: 8 }}
          columns={[
            {
              title: 'Mã đơn',
              dataIndex: 'code',
              render: (code) => <Link to={`/account/orders/${code}`}>{code}</Link>,
            },
            {
              title: 'Ngày',
              dataIndex: 'createdAt',
              render: (v) => new Date(v).toLocaleString('vi-VN'),
            },
            {
              title: 'Số tiền',
              dataIndex: 'total',
              render: (v) => formatCurrency(v),
            },
          ]}
        />
      )}
    </div>
  );
}
