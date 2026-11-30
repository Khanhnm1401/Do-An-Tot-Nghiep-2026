import { Card, Col, Empty, Row, Statistic, Table, Typography, Spin } from 'antd';
import { useQuery } from '@tanstack/react-query';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import { dashboardApi } from '../../../api/admin/dashboard.api';
import { formatCurrency } from '../../../utils/formatCurrency';

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => (await dashboardApi.get()).data,
  });

  if (isLoading) return <Spin />;

  const chartData = (data?.revenueSeries || []).map((s) => ({
    name: dayjs(s.date).format('DD/MM'),
    revenue: Number(s.revenue) || 0,
  }));
  const hasRevenue = chartData.some((d) => d.revenue > 0);

  return (
    <div>
      <Typography.Title level={3}>Dashboard</Typography.Title>
      <Row gutter={[16, 16]}>
        <Col xs={12} md={6}>
          <Card>
            <Statistic
              title="Doanh thu hôm nay"
              value={data?.today?.revenue || 0}
              formatter={(v) => formatCurrency(v)}
            />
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
        <Col xs={12} md={6}>
          <Card>
            <Statistic title="Khách hàng" value={data?.totalCustomers || 0} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card>
            <Statistic title="Khách mới hôm nay" value={data?.today?.newCustomers || 0} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card>
            <Statistic title="SP bán hôm nay" value={data?.today?.productsSold || 0} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card>
            <Statistic
              title="Cảnh báo tồn thấp"
              value={(data?.lowStock || []).length}
              valueStyle={{ color: (data?.lowStock || []).length ? '#C45C4A' : undefined }}
            />
          </Card>
        </Col>
      </Row>

      <Card title="Doanh thu 14 ngày gần nhất (đơn hoàn thành)" style={{ marginTop: 24 }}>
        {hasRevenue ? (
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(v) => `${Math.round(v / 1000)}k`} width={48} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Doanh thu"
                  stroke="#A67C6D"
                  fill="#E8C7B8"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <Empty
            description="Chưa có đơn hoàn thành trong 14 ngày — biểu đồ sẽ hiện khi có doanh thu"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        )}
      </Card>

      <Card
        title="Cảnh báo tồn kho thấp"
        style={{ marginTop: 24 }}
        extra={<Link to="/admin/stock/inventory">Xem tồn kho</Link>}
      >
        <Table
          rowKey="id"
          pagination={false}
          locale={{ emptyText: 'Không có sản phẩm dưới ngưỡng tồn' }}
          dataSource={data?.lowStock || []}
          columns={[
            { title: 'Sản phẩm', dataIndex: 'name' },
            { title: 'Tồn kho', dataIndex: 'stockQuantity', width: 100 },
            { title: 'Ngưỡng', dataIndex: 'lowStockThreshold', width: 100 },
          ]}
        />
      </Card>
    </div>
  );
}
