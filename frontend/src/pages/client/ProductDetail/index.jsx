import {
  Button,
  Col,
  InputNumber,
  Rate,
  Row,
  Space,
  Spin,
  Tag,
  Typography,
  message,
} from 'antd';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { productApi } from '../../../api/product.api';
import { formatCurrency } from '../../../utils/formatCurrency';
import { useCartStore } from '../../../stores/cartStore';
import ProductGrid from '../../../components/product/ProductGrid';

const { Title, Paragraph, Text } = Typography;

export default function ProductDetailPage() {
  const { slug } = useParams();
  const addItem = useCartStore((s) => s.addItem);
  const [qty, setQty] = useState(1);
  const [activeIdx, setActiveIdx] = useState(0);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: async () => (await productApi.getBySlug(slug)).data,
  });

  const images = useMemo(() => {
    if (!product?.images?.length) {
      return ['https://placehold.co/600x600?text=GlowSkin'];
    }
    const sorted = [...product.images].sort((a, b) => {
      if (a.isMain !== b.isMain) return a.isMain ? -1 : 1;
      return (a.sortOrder || 0) - (b.sortOrder || 0);
    });
    return sorted.map((i) => i.imageUrl);
  }, [product]);

  if (isLoading) return <Spin size="large" style={{ display: 'block', margin: '80px auto' }} />;
  if (!product) return <div>Không tìm thấy sản phẩm</div>;

  const image = images[Math.min(activeIdx, images.length - 1)];
  const outOfStock = product.stockQuantity <= 0;

  return (
    <div>
      <Row gutter={[32, 24]}>
        <Col xs={24} md={10}>
          <img
            src={image}
            alt={product.name}
            style={{
              width: '100%',
              borderRadius: 16,
              objectFit: 'cover',
              background: '#fff',
              aspectRatio: '1 / 1',
            }}
          />
          {images.length > 1 && (
            <div
              style={{
                display: 'flex',
                gap: 8,
                marginTop: 12,
                overflowX: 'auto',
                paddingBottom: 4,
              }}
            >
              {images.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  style={{
                    padding: 0,
                    border:
                      idx === activeIdx ? '2px solid #2F6B4F' : '2px solid transparent',
                    borderRadius: 10,
                    cursor: 'pointer',
                    background: 'transparent',
                    flexShrink: 0,
                  }}
                >
                  <img
                    src={src}
                    alt=""
                    width={64}
                    height={64}
                    style={{ objectFit: 'cover', borderRadius: 8, display: 'block' }}
                  />
                </button>
              ))}
            </div>
          )}
        </Col>
        <Col xs={24} md={14}>
          <Tag>{product.brand?.name}</Tag>
          <Title level={2} style={{ marginTop: 8, fontSize: undefined }}>
            {product.name}
          </Title>
          <Space wrap>
            <Rate disabled allowHalf value={Number(product.ratingAvg)} />
            <Text type="secondary">({product.reviewCount} đánh giá)</Text>
            <Text type="secondary">Đã bán {product.soldCount}</Text>
          </Space>
          <div style={{ margin: '16px 0' }}>
            <Text strong style={{ fontSize: 28, color: '#2F6B4F' }}>
              {formatCurrency(product.price)}
            </Text>
            {product.originalPrice > product.price && (
              <Text delete type="secondary" style={{ marginLeft: 12, fontSize: 16 }}>
                {formatCurrency(product.originalPrice)}
              </Text>
            )}
          </div>
          <Paragraph>
            {outOfStock ? (
              <Tag color="red">Hết hàng</Tag>
            ) : product.stockQuantity <= product.lowStockThreshold ? (
              <Tag color="orange">Sắp hết hàng ({product.stockQuantity})</Tag>
            ) : (
              <Tag color="green">Còn hàng</Tag>
            )}
          </Paragraph>
          <Space style={{ marginBottom: 24 }} wrap>
            <InputNumber min={1} max={product.stockQuantity || 1} value={qty} onChange={setQty} />
            <Button
              type="primary"
              size="large"
              disabled={outOfStock}
              onClick={async () => {
                await addItem(product, qty);
                message.success('Đã thêm vào giỏ hàng');
              }}
            >
              Thêm vào giỏ
            </Button>
          </Space>
          <Title level={4}>Mô tả</Title>
          <Paragraph>{product.description}</Paragraph>
          {product.ingredients && (
            <>
              <Title level={5}>Thành phần</Title>
              <Paragraph>{product.ingredients}</Paragraph>
            </>
          )}
          {product.uses && (
            <>
              <Title level={5}>Công dụng</Title>
              <Paragraph>{product.uses}</Paragraph>
            </>
          )}
          {product.skinType && (
            <>
              <Title level={5}>Loại da phù hợp</Title>
              <Paragraph>{product.skinType}</Paragraph>
            </>
          )}
        </Col>
      </Row>

      {product.related?.length > 0 && (
        <section style={{ marginTop: 48 }}>
          <Title level={3}>Sản phẩm liên quan</Title>
          <ProductGrid products={product.related} />
        </section>
      )}
    </div>
  );
}
