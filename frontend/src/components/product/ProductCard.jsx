import { Card, Tag, Typography, Button, Space } from 'antd';
import { Link } from 'react-router-dom';
import { ShoppingCartOutlined } from '@ant-design/icons';
import { formatCurrency } from '../../utils/formatCurrency';
import { useCartStore } from '../../stores/cartStore';

const { Text, Paragraph } = Typography;

export default function ProductCard({ product }) {
  const addItem = useCartStore((s) => s.addItem);
  const image =
    product.images?.find((i) => i.isMain)?.imageUrl ||
    product.images?.[0]?.imageUrl ||
    'https://placehold.co/400x400?text=GlowSkin';

  const discount =
    product.originalPrice > product.price
      ? Math.round((1 - product.price / product.originalPrice) * 100)
      : 0;

  return (
    <Card
      hoverable
      cover={
        <Link to={`/product/${product.slug}`}>
          <img
            alt={product.name}
            src={image}
            style={{ width: '100%', height: 'clamp(140px, 28vw, 220px)', objectFit: 'cover' }}
          />
        </Link>
      }
      styles={{ body: { padding: 16 } }}
    >
      <Space direction="vertical" size={6} style={{ width: '100%' }}>
        {discount > 0 && <Tag color="red">-{discount}%</Tag>}
        <Link to={`/product/${product.slug}`}>
          <Paragraph ellipsis={{ rows: 2 }} style={{ marginBottom: 0, minHeight: 44 }}>
            {product.name}
          </Paragraph>
        </Link>
        <div>
          <Text strong style={{ color: '#2F6B4F', fontSize: 16 }}>
            {formatCurrency(product.price)}
          </Text>
          {discount > 0 && (
            <Text delete type="secondary" style={{ marginLeft: 8 }}>
              {formatCurrency(product.originalPrice)}
            </Text>
          )}
        </div>
        <Button
          type="primary"
          icon={<ShoppingCartOutlined />}
          block
          onClick={() => addItem(product, 1)}
        >
          Thêm vào giỏ
        </Button>
      </Space>
    </Card>
  );
}
