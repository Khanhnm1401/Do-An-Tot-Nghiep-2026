import { Card, Col, DatePicker, Row, Select, Space, Statistic, Table, Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { reportApi } from '../../../api/admin/report.api';
import { formatCurrency } from '../../../utils/formatCurrency';

const { RangePicker } = DatePicker;

export default function ReportsPage() {
  const [period, setPeriod] = useState('month');
  const [range, setRange] = useState([dayjs().subtract(6, 'month'), dayjs()]);

  const params = useMemo(
    () => ({
      period,
      from: range?.[0]?.format('YYYY-MM-DD'),
      to: range?.[1]?.format('YYYY-MM-DD'),
    }),
    [period, range],
  );

  const { data: sales, isLoading } = useQuery({
    queryKey: ['report-sales', params],
    queryFn: async () => (await reportApi.sales(params)).data,
  });

  const { data: products = [] } = useQuery({
    queryKey: ['report-products', params],
    queryFn: async () => (await reportApi.products(params)).data,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['report-categories', params],
    queryFn: async () => (await reportApi.categories(params)).data,
  });

  const chartData = (sales?.series || []).map((s) => ({
    name: dayjs(s.period).format(
      period === 'day' ? 'DD/MM' : period === 'year' ? 'YYYY' : 'MM/YYYY',
    ),
    revenue: s.revenue,
    quantity: s.quantity,
  }));

  return (
    <div>
      <Typography.Title level={3}>Báo cáo bán hàng</Typography.Title>
      <Space wrap style={{ marginBottom: 16 }}>
        <Select
          value={period}
          onChange={setPeriod}
          style={{ width: 160 }}
          options={[
            { value: 'day', label: 'Theo ngày' },
            { value: 'month', label: 'Theo tháng' },
            { value: 'quarter', label: 'Theo quý' },
            { value: 'year', label: 'Theo năm' },
          ]}
        />
        <RangePicker value={range} onChange={setRange} />
      </Space>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} md={6}>
          <Card loading={isLoading}>
            <Statistic title="Doanh thu" value={sales?.totals?.revenue || 0} formatter={(v) => formatCurrency(v)} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card loading={isLoading}>
            <Statistic title="Lợi nhuận" value={sales?.totals?.profit || 0} formatter={(v) => formatCurrency(v)} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card loading={isLoading}>
            <Statistic title="Số lượng bán" value={sales?.totals?.quantity || 0} />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card loading={isLoading}>
            <Statistic title="Số đơn" value={sales?.totals?.orders || 0} />
          </Card>
        </Col>
      </Row>

      <Card title="Biểu đồ doanh thu" style={{ marginBottom: 24 }}>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(v) => formatCurrency(v)} />
              <Bar dataKey="revenue" fill="#2F6B4F" name="Doanh thu" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card title="Theo sản phẩm">
            <Table
              rowKey="productId"
              size="small"
              pagination={false}
              dataSource={products}
              columns={[
                { title: 'Sản phẩm', dataIndex: 'name' },
                { title: 'SL', dataIndex: 'quantity', width: 70 },
                { title: 'Doanh thu', dataIndex: 'revenue', render: formatCurrency },
                { title: 'Lợi nhuận', dataIndex: 'profit', render: formatCurrency },
              ]}
            />
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="Theo danh mục">
            <Table
              rowKey="categoryId"
              size="small"
              pagination={false}
              dataSource={categories}
              columns={[
                { title: 'Danh mục', dataIndex: 'name' },
                { title: 'SL', dataIndex: 'quantity', width: 70 },
                { title: 'Doanh thu', dataIndex: 'revenue', render: formatCurrency },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
