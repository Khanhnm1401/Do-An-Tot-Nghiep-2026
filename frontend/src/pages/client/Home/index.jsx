import { Carousel, Col, Grid, Row, Spin } from 'antd';
import {
  SafetyCertificateOutlined,
  ThunderboltOutlined,
  RetweetOutlined,
  SmileOutlined,
  ArrowRightOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { homeApi } from '../../../api/home.api';
import ProductGrid from '../../../components/product/ProductGrid';
import { colors } from '../../../theme/tokens';
import { formatCurrency } from '../../../utils/formatCurrency';
import { mainProductImage, onMediaError, resolveMediaUrl } from '../../../utils/mediaUrl';

const { useBreakpoint } = Grid;

function Section({ title, children, extra }) {
  return (
    <section className="gs-fade-up" style={{ marginBottom: 48 }}>
      <div className="gs-section-head">
        <div>
          <div className="gs-section-eyebrow">GlowSkin Collection</div>
          <h2 className="gs-section-title" style={{ margin: 0 }}>
            {title}
          </h2>
        </div>
        {extra}
      </div>
      {children}
    </section>
  );
}

export default function HomePage() {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const { data, isLoading } = useQuery({
    queryKey: ['home'],
    queryFn: async () => (await homeApi.get()).data,
  });

  if (isLoading) {
    return <Spin size="large" style={{ display: 'block', margin: '80px auto' }} />;
  }

  const bannerHeight = isMobile ? 200 : 360;
  const brands = (() => {
    const map = new Map();
    for (const p of data?.featured || []) {
      if (p.brand?.id && p.brand?.name && !map.has(p.brand.id)) {
        map.set(p.brand.id, p.brand);
      }
    }
    return [...map.values()];
  })();
  const spotlight = data?.featured?.[0];
  const spotlightImg = mainProductImage(spotlight);

  return (
    <div>
      {/* Full-bleed hero — khác rõ so với block nhỏ trước đây */}
      <section className="gs-hero-bleed" aria-label="Giới thiệu GlowSkin">
        <div className="gs-container gs-hero-inner">
          <div className="gs-hero-copy gs-fade-up">
            <p className="gs-hero-kicker">Chăm sóc da · Chọn lọc</p>
            <h1 className="gs-hero-brand">
              GlowSkin
              <span className="gs-hero-amp">&</span>
              Beauty
            </h1>
            <p className="gs-hero-lead">
              Routine dịu nhẹ cho làn da Việt — serum, chống nắng, dưỡng ẩm chính hãng, minh bạch
              thành phần.
            </p>
            <div className="gs-hero-actions">
              <Link to="/search" className="gs-hero-cta">
                Khám phá sản phẩm <ArrowRightOutlined />
              </Link>
              <Link to="/category/serum" className="gs-hero-cta-ghost">
                Xem Serum
              </Link>
            </div>
            <div className="gs-hero-stats" aria-hidden>
              <div>
                <strong>COD</strong>
                <span>Thanh toán khi nhận</span>
              </div>
              <div>
                <strong>7 ngày</strong>
                <span>Đổi trả linh hoạt</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>Hàng chính hãng</span>
              </div>
            </div>
          </div>

          <div className="gs-hero-visual gs-fade-up gs-fade-up-delay-1">
            {spotlight ? (
              <Link to={`/product/${spotlight.slug}`} className="gs-hero-spotlight">
                <img src={spotlightImg} alt={spotlight.name} onError={onMediaError} />
                <div className="gs-hero-spotlight-meta">
                  <span className="gs-hero-spotlight-tag">Nổi bật</span>
                  <strong>{spotlight.name}</strong>
                  <em>{formatCurrency(spotlight.price)}</em>
                </div>
              </Link>
            ) : (
              <div className="gs-hero-spotlight gs-hero-spotlight--empty">
                <span>GlowSkin</span>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="gs-container" style={{ paddingTop: 28 }}>
        {data?.banners?.length > 0 && (
          <div className="gs-banner-wrap gs-fade-up">
            <Carousel autoplay>
              {data.banners.map((b) => {
                const img = (
                  <img
                    src={resolveMediaUrl(b.imageUrl)}
                    alt={b.title || 'Banner GlowSkin'}
                    onError={onMediaError}
                    style={{
                      width: '100%',
                      height: bannerHeight,
                      objectFit: 'cover',
                      display: 'block',
                    }}
                  />
                );
                return <div key={b.id}>{b.link ? <Link to={b.link}>{img}</Link> : img}</div>;
              })}
            </Carousel>
          </div>
        )}

        {brands.length > 0 && (
          <div className="gs-brand-strip" aria-label="Thương hiệu nổi bật">
            {brands.map((b) => (
              <Link key={b.id} to={`/brand/${b.id}`} className="gs-brand-chip">
                {b.name}
              </Link>
            ))}
            <Link to="/brands" className="gs-brand-chip gs-brand-chip--more">
              Xem tất cả →
            </Link>
          </div>
        )}

        <Row gutter={[14, 14]} className="gs-trust-row gs-fade-up" style={{ marginBottom: 40 }}>
          {[
            { icon: <SmileOutlined />, t: 'Thanh toán khi nhận', d: 'COD tiện lợi' },
            { icon: <ThunderboltOutlined />, t: 'Giao hàng nhanh', d: 'Toàn quốc' },
            { icon: <RetweetOutlined />, t: 'Đổi trả 7 ngày', d: 'Theo chính sách' },
            { icon: <SafetyCertificateOutlined />, t: 'Chính hãng', d: 'Nguồn uy tín' },
          ].map((item) => (
            <Col xs={12} md={6} key={item.t}>
              <div className="gs-trust-item">
                <div className="gs-trust-icon" aria-hidden>
                  {item.icon}
                </div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{item.t}</div>
                <div style={{ fontSize: 12, color: colors.textMuted, marginTop: 4 }}>{item.d}</div>
              </div>
            </Col>
          ))}
        </Row>

        <Section
          title="Sản phẩm nổi bật"
          extra={
            <Link to="/search" className="gs-link-more">
              Xem tất cả <ArrowRightOutlined />
            </Link>
          }
        >
          <ProductGrid products={data?.featured || []} />
        </Section>
        <Section title="Bán chạy">
          <ProductGrid products={data?.bestSellers || []} />
        </Section>
        <Section title="Hàng mới">
          <ProductGrid products={data?.newest || []} />
        </Section>
      </div>
    </div>
  );
}
