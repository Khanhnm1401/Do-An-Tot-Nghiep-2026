import { Col, Empty, Row } from 'antd';
import ProductCard from './ProductCard';

export default function ProductGrid({ products = [] }) {
  if (!products.length) return <Empty description="Chưa có sản phẩm" />;

  return (
    <Row gutter={[16, 16]}>
      {products.map((p) => (
        <Col key={p.id} xs={12} sm={8} md={6}>
          <ProductCard product={p} />
        </Col>
      ))}
    </Row>
  );
}
