import { Breadcrumb, Card, Col, Empty, Row, Spin, Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { brandApi } from '../../../api/brand.api';
import { colors } from '../../../theme/tokens';

export default function BrandsPage() {
  const { data: brands = [], isLoading } = useQuery({
    queryKey: ['brands'],
    queryFn: async () => (await brandApi.list()).data,
  });

  return (
    <div>
      <Breadcrumb
        style={{ marginBottom: 16 }}
        items={[
          { title: <Link to="/">Trang chủ</Link> },
          { title: 'Thương hiệu' },
        ]}
      />
      <Typography.Title level={3} style={{ color: colors.text, marginTop: 0 }}>
        Thương hiệu
      </Typography.Title>
      <Typography.Paragraph type="secondary">
        Chọn thương hiệu để xem sản phẩm GlowSkin đang bán.
      </Typography.Paragraph>

      {isLoading ? (
        <Spin />
      ) : !brands.length ? (
        <Empty description="Chưa có thương hiệu" />
      ) : (
        <Row gutter={[16, 16]}>
          {brands.map((b) => (
            <Col xs={12} sm={8} md={6} key={b.id}>
              <Link to={`/brand/${b.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                <Card
                  hoverable
                  styles={{ body: { textAlign: 'center', minHeight: 120 } }}
                >
                  {b.logoUrl ? (
                    <img
                      src={b.logoUrl}
                      alt=""
                      style={{
                        width: 56,
                        height: 56,
                        objectFit: 'contain',
                        marginBottom: 8,
                      }}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : null}
                  <Typography.Text strong style={{ display: 'block' }}>
                    {b.name}
                  </Typography.Text>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {b.productCount ?? 0} sản phẩm
                  </Typography.Text>
                </Card>
              </Link>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
}
