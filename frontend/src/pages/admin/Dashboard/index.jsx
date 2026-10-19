import { Card, Col, Row, Statistic, Table, Typography, Spin } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../../../api/admin/dashboard.api';
import { formatCurrency } from '../../../utils/formatCurrency';

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => (await dashboardApi.get()).data,
  });

  if (isLoading) return <Spin />;

  return (
    <div>
      <Typography.Title level={3}>Dashboard</Typography.Title>
      <Row gutter={[16, 16]}>
        <Col xs={12} md={6}>
          <Card>
            <Statistic title="Doanh thu hôm nay" value={data?.today?.revenue || 0} formatter={(v) => formatCurrency(v)} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card>
            <Statistic title="Đơn mới hôm nay" value={data?.today?.orders || 0} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card>
            <Statistic title="Sản phẩm đang bán" value={data?.totalProducts || 0} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card>
            <Statistic title="Đơn chờ xử lý" value={data?.pendingOrders || 0} />
          </Card>
        </Col>
      </Row>

      <Card title="Cảnh báo tồn kho thấp" style={{ marginTop: 24 }}>
        <Table
          rowKey="id"
          pagination={false}
          dataSource={data?.lowStock || []}
          columns={[
            { title: 'Sản phẩm', dataIndex: 'name' },
            { title: 'Tồn kho', dataIndex: 'stockQuantity' },
            { title: 'Ngưỡng', dataIndex: 'lowStockThreshold' },
          ]}
        />
      </Card>
    </div>
  );
}
