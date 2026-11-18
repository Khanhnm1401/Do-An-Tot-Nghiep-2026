import { Typography, Button, message } from 'antd';
import { Link } from 'react-router-dom';
import { ShoppingCartOutlined } from '@ant-design/icons';
import { formatCurrency } from '../../utils/formatCurrency';
import { useCartStore } from '../../stores/cartStore';
import { colors } from '../../theme/tokens';
import { mainProductImage, onMediaError } from '../../utils/mediaUrl';
import StarRating from './StarRating';

const { Text, Paragraph } = Typography;

export default function ProductCard({ product }) {
  const addItem = useCartStore((s) => s.addItem);
  const image = mainProductImage(product);

  const discount =
    product.originalPrice > product.price
      ? Math.round((1 - product.price / product.originalPrice) * 100)
      : 0;

  return (
    <article className="gs-product-card ant-card ant-card-bordered">
      <div style={{ position: 'relative', background: colors.cream, overflow: 'hidden' }}>
        {discount > 0 && <span className="gs-discount-badge">-{discount}%</span>}
        <Link to={`/product/${product.slug}`} aria-label={product.name}>
          <img
            alt=""
            src={image}
            loading="lazy"
            decoding="async"
            onError={onMediaError}
            style={{
              width: '100%',
              height: 'clamp(150px, 30vw, 210px)',
              objectFit: 'cover',
              display: 'block',
              background: colors.cream,
            }}
          />
        </Link>
      </div>
      <div className="ant-card-body">
        {product.brand?.name && (
          <Link
            to={`/brand/${product.brand.id}`}
            style={{
              fontSize: 11,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: colors.textMuted,
              display: 'inline-block',
              marginBottom: 2,
            }}
          >
            {product.brand.name}
          </Link>
        )}
        <Link to={`/product/${product.slug}`}>
          <Paragraph
            ellipsis={{ rows: 2 }}
            style={{
              marginBottom: 6,
              minHeight: 40,
              color: colors.text,
              fontSize: 14,
              fontWeight: 500,
            }}
          >
            {product.name}
          </Paragraph>
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
          <StarRating value={Number(product.ratingAvg) || 0} style={{ fontSize: 12 }} />
          <Text type="secondary" style={{ fontSize: 12 }}>
            ({product.reviewCount || 0})
          </Text>
        </div>
        <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>
          Đã bán {product.soldCount || 0}
        </Text>
        <div style={{ marginBottom: 12 }}>
          <span className="gs-price">{formatCurrency(product.price)}</span>
          {discount > 0 && (
            <Text delete type="secondary" style={{ marginLeft: 8, fontSize: 12 }}>
              {formatCurrency(product.originalPrice)}
            </Text>
          )}
        </div>
        <Button
          type="primary"
          icon={<ShoppingCartOutlined />}
          block
          size="middle"
          style={{ background: colors.dusty, borderColor: colors.dusty }}
          onClick={async () => {
            try {
              await addItem(product, 1);
              message.success('Đã thêm vào giỏ');
            } catch (e) {
              message.error(e.message || 'Không thêm được vào giỏ');
            }
          }}
        >
          Thêm vào giỏ
        </Button>
      </div>
    </article>
  );
}
